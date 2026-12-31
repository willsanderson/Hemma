"""Hemma's helpers, the smart light toggle and the restart buttons, with nothing to add to configuration.yaml."""

from __future__ import annotations

import asyncio
import inspect
import json
import logging
import os
import re
import time
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState, Event, HomeAssistant, ServiceCall, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
from homeassistant.util.yaml import load_yaml

from .const import ASSETS_URL_BASE, DOMAIN, SCRIPTS_URL_BASE
from .theme import async_repair_theme, theme_offered

_LOGGER = logging.getLogger(__name__)

HELPER_DOMAINS = ("input_boolean", "input_text", "input_select", "input_datetime")
RESTART_DONE = ("input_boolean.hemma_restart_done_1", "input_boolean.hemma_restart_done_2")
SPEC = os.path.join(os.path.dirname(__file__), "helpers.yaml")


def _collection(hass: HomeAssistant, domain: str):
    """The storage collection behind Settings > Helpers for one helper type, or None.

    Home Assistant has no public API for creating UI helpers, so this reaches the
    collection through the websocket command the helper dialog itself uses (the
    approach Casora takes). Any change in that layout lands in the fallback below.
    """
    try:
        handler = hass.data["websocket_api"][f"{domain}/create"][0]
        return inspect.unwrap(handler).__self__.storage_collection
    except Exception:  # noqa: BLE001
        return None


def _status(hass: HomeAssistant, domain: str, key: str, coll) -> str:
    """"ok" when the helper is there, "create" when Hemma can add it, "blocked" when its entity_id is held by something else."""
    if coll is not None and key in (getattr(coll, "data", None) or {}):
        return "ok"
    entity_id = f"{domain}.{key}"
    st = hass.states.get(entity_id)
    if st is not None and not st.attributes.get("restored"):
        return "ok"
    ent = er.async_get(hass).async_get(entity_id)
    if ent is None:
        return "create"
    if ent.disabled_by is not None:
        return "ok"
    # A 2.3 package removed from YAML leaves this entry behind; a UI helper with the same id takes it over.
    if ent.platform == domain and ent.unique_id == key and not ent.config_entry_id:
        return "create"
    return "blocked"


def _conf(domain: str, conf: dict) -> dict:
    conf = dict(conf)
    if domain == "input_text":
        conf.setdefault("max", 255)
    if domain == "input_boolean" and "initial" in conf:
        conf["initial"] = bool(conf["initial"])
    return conf


async def _add_options(coll, key: str, want: list) -> bool:
    item = (getattr(coll, "data", None) or {}).get(key)
    if not item:
        return False
    have = list(item.get("options") or [])
    add = [o for o in want if o not in have]
    if not add:
        return False
    await coll.async_update_item(key, {**{k: v for k, v in item.items() if k != "id"}, "options": have + add})
    return True


async def _ensure(hass: HomeAssistant, dry_run: bool = False) -> dict:
    lock = hass.data.setdefault(f"{DOMAIN}_helpers_lock", asyncio.Lock())
    async with lock:
        return await _ensure_locked(hass, dry_run)


async def _ensure_locked(hass: HomeAssistant, dry_run: bool) -> dict:
    spec: dict[str, Any] = await hass.async_add_executor_job(load_yaml, SPEC)
    created: list[str] = []
    failed: list[str] = []
    updated: list[str] = []
    for domain in HELPER_DOMAINS:
        coll = _collection(hass, domain)
        for key, conf in (spec.get(domain) or {}).items():
            entity_id = f"{domain}.{key}"
            status = _status(hass, domain, key, coll)
            if status == "ok":
                # A dropdown made by an older Hemma gets the options added since; a YAML one is the user's to edit.
                if domain == "input_select" and coll is not None:
                    item = (getattr(coll, "data", None) or {}).get(key) or {}
                    if item and [o for o in conf.get("options") or [] if o not in (item.get("options") or [])]:
                        if dry_run:
                            updated.append(entity_id)
                            continue
                        try:
                            if await _add_options(coll, key, list(conf.get("options") or [])):
                                updated.append(entity_id)
                        except Exception:  # noqa: BLE001
                            _LOGGER.exception("Hemma: could not add the new options of %s", entity_id)
                continue
            if status == "blocked" or coll is None:
                failed.append(entity_id)
                continue
            if dry_run:
                failed.append(entity_id)
                continue
            conf = _conf(domain, conf)
            try:
                # The entity_id comes from the name, so create under the key and then give it its readable name.
                item = await coll.async_create_item({**conf, "name": key})
                await coll.async_update_item(item["id"], {**conf, "name": conf.get("name", key)})
                created.append(entity_id)
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Hemma: could not create %s", entity_id)
                failed.append(entity_id)
    if dry_run:
        return {"missing": failed, "outdated": updated}
    if created:
        _LOGGER.info("Hemma: created %d helper(s): %s", len(created), ", ".join(created))
    if updated:
        _LOGGER.info("Hemma: added new options to %s", ", ".join(updated))
    if failed:
        ir.async_create_issue(
            hass, DOMAIN, "helpers_missing",
            is_fixable=False, severity=ir.IssueSeverity.WARNING,
            translation_key="helpers_missing",
            translation_placeholders={"helpers": ", ".join(failed)},
        )
    else:
        ir.async_delete_issue(hass, DOMAIN, "helpers_missing")
    return {"created": created, "missing": failed, "updated": updated}


async def _smart_toggle(call: ServiceCall) -> None:
    """Off remembers which lights were on; on brings back exactly those, or turns the light on."""
    hass = call.hass
    raw = call.data["light_entity"]
    ids = [raw] if isinstance(raw, str) else [x for x in raw if isinstance(x, str)]
    if not ids:
        return
    key = call.data.get("key") or ("_".join(ids) if len(ids) > 1 else ids[0])
    scene_id = "hemma_restore_" + re.sub(r"[^a-z0-9_]+", "_", key.lower())[:80]
    states = [hass.states.get(i) for i in ids]
    if any(st is not None and st.state == "on" for st in states):
        members = [m for i, st in zip(ids, states) for m in ((st.attributes.get("entity_id") if st is not None else None) or [i])]
        await hass.services.async_call("scene", "create", {"scene_id": scene_id, "snapshot_entities": list(dict.fromkeys(members))}, blocking=True)
        try:
            await hass.services.async_call("light", "turn_off", {"entity_id": ids}, blocking=True)
        except Exception:  # noqa: BLE001 - as the script's continue_on_error
            _LOGGER.exception("Hemma: could not turn off %s", ids)
    elif hass.states.get("scene." + scene_id) is not None:
        await hass.services.async_call("scene", "turn_on", {"entity_id": "scene." + scene_id}, blocking=True)
    else:
        await hass.services.async_call("light", "turn_on", {"entity_id": ids}, blocking=True)


@websocket_api.websocket_command({
    vol.Required("type"): "hemma/helpers/select_options",
    vol.Required("entity_id"): str,
    vol.Required("options"): [str],
})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_select_options(hass: HomeAssistant, connection, msg: dict) -> None:
    """Keep a Hemma dropdown's options through a restart: stored for a UI helper, set for the session otherwise."""
    eid, options = msg["entity_id"], msg["options"]
    key = eid.partition(".")[2]
    coll = _collection(hass, "input_select") if eid.startswith("input_select.hemma_") else None
    item = (getattr(coll, "data", None) or {}).get(key) if coll else None
    stored = False
    if item:
        try:
            await coll.async_update_item(key, {**{k: v for k, v in item.items() if k != "id"}, "options": options})
            stored = True
        except Exception:  # noqa: BLE001
            _LOGGER.exception("Hemma: could not store the options of %s", eid)
    if not stored:
        await hass.services.async_call("input_select", "set_options", {"entity_id": eid, "options": options}, blocking=True)
    connection.send_result(msg["id"], {"stored": stored})


@websocket_api.websocket_command({vol.Required("type"): "hemma/setup/check"})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_setup_check(hass: HomeAssistant, connection, msg: dict) -> None:
    """The helpers Hemma needs that are not there, without changing anything."""
    res = await _ensure(hass, dry_run=True)
    connection.send_result(msg["id"], {**res, "theme": theme_offered(hass)})


@websocket_api.websocket_command({vol.Required("type"): "hemma/setup/repair"})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_setup_repair(hass: HomeAssistant, connection, msg: dict) -> None:
    """Run the setup steps again: the theme back in the list, then any missing helper."""
    theme = await async_repair_theme(hass)
    try:
        res = await _ensure(hass)
    except Exception as err:  # noqa: BLE001
        _LOGGER.exception("Hemma: setup repair failed")
        connection.send_error(msg["id"], "repair_failed", str(err))
        return
    connection.send_result(msg["id"], {**res, "theme": theme})


async def async_setup_helpers(hass: HomeAssistant, entry: ConfigEntry) -> None:
    if not hass.services.has_service(DOMAIN, "light_smart_toggle"):
        hass.services.async_register(DOMAIN, "light_smart_toggle", _smart_toggle, vol.Schema({vol.Required("light_entity"): vol.Any(str, [str]), vol.Optional("key"): str}))
    if not hass.data.get(f"{DOMAIN}_helpers_ws"):
        websocket_api.async_register_command(hass, _ws_select_options)
        websocket_api.async_register_command(hass, _ws_setup_check)
        websocket_api.async_register_command(hass, _ws_setup_repair)
        hass.data[f"{DOMAIN}_helpers_ws"] = True

    @callback
    def _restart_done(event: Event) -> None:
        new = event.data.get("new_state")
        if new is None or new.state != "on":
            return
        eid = event.data["entity_id"]

        async def _clear(_now) -> None:
            await hass.services.async_call("input_boolean", "turn_off", {"entity_id": eid})

        async_call_later(hass, 3, _clear)

    entry.async_on_unload(async_track_state_change_event(hass, list(RESTART_DONE), _restart_done))

    async def _run(_event: Event | None = None) -> None:
        try:
            await _ensure(hass)
        except Exception:  # noqa: BLE001 - never block setup over helpers
            _LOGGER.exception("Hemma: could not set up its helpers")

    if hass.state is CoreState.running:
        hass.async_create_task(_run())
    else:
        entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _run))


async def _remove_helpers(hass: HomeAssistant) -> int:
    spec: dict[str, Any] = await hass.async_add_executor_job(load_yaml, SPEC)
    gone = 0
    for domain in HELPER_DOMAINS:
        coll = _collection(hass, domain)
        for key in spec.get(domain) or {}:
            if key in (getattr(coll, "data", None) or {}):
                await coll.async_delete_item(key)
                gone += 1
    return gone


async def _remove_resources(hass: HomeAssistant) -> int:
    res = getattr(hass.data.get("lovelace"), "resources", None)
    if not hasattr(res, "async_delete_item"):
        return 0
    if not res.loaded:
        await res.async_load()
        res.loaded = True
    mine = [i["id"] for i in res.async_items() if str(i.get("url", "")).startswith((SCRIPTS_URL_BASE + "/", ASSETS_URL_BASE + "/"))]
    for item_id in mine:
        await res.async_delete_item(item_id)
    return len(mine)


async def _remove_dashboards(hass: HomeAssistant) -> int:
    """Delete the dashboards Hemma made, after a backup; its own layout stays on disk, so adding Hemma again brings it back."""
    from .layout import _data, _hero_of, _store, _write_backup

    ll = hass.data.get("lovelace")
    boards = getattr(ll, "dashboards", None) or {}
    data = await _data(hass)
    layout = data.get("layout")
    urls = [str(i.get("url", "")) for i in (ll.resources.async_items() if hasattr(ll.resources, "async_items") else [])]
    if not layout and any("button-card" in u for u in urls):
        return 0
    coll = inspect.unwrap(hass.data["websocket_api"]["lovelace/dashboards/create"][0]).__self__.storage_collection
    found: dict[str, tuple[str, dict]] = {}
    for item in coll.async_items():
        board = boards.get(item.get("url_path"))
        if board is None or getattr(board, "mode", None) != "storage":
            continue
        try:
            cfg = await board.async_load(False)
        except Exception:  # noqa: BLE001 - an empty dashboard is not Hemma's
            continue
        if not any(k.startswith("hemma_") for k in cfg.get("button_card_templates") or {}):
            continue
        views = cfg.get("views") or []
        if any(_hero_of(v) for v in views) or any(f'"{k}"' in json.dumps(views) for k in ("hemma_mobile_bg", "hemma_mobile_header")):
            found[item["url_path"]] = (item["id"], cfg)
    if not found:
        return 0
    stamp = time.strftime("%Y%m%d-%H%M%S") + "-uninstalled"
    await hass.async_add_executor_job(_write_backup, hass.config.path(), stamp, {url: cfg for url, (_, cfg) in found.items()})
    if layout and (layout.get("source") or {}).get("mirror", True):
        await _store(hass).async_save({**data, "layout": {**layout, "source": {**(layout.get("source") or {}), "mirror": False}}})
    for item_id, _ in found.values():
        await coll.async_delete_item(item_id)
    return len(found)


async def async_remove_setup(hass: HomeAssistant) -> None:
    """Take back what setup added to Home Assistant when the integration is deleted."""
    for what, fn in (("dashboards", _remove_dashboards), ("helpers", _remove_helpers), ("resources", _remove_resources)):
        try:
            _LOGGER.info("Hemma: removed %d %s", await fn(hass), what)
        except Exception:  # noqa: BLE001 - one failed step must not keep the rest behind
            _LOGGER.exception("Hemma: could not remove its %s", what)
    ir.async_delete_issue(hass, DOMAIN, "helpers_missing")

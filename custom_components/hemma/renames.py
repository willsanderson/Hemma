"""Follow entity ID changes made in Home Assistant into Hemma's dashboards and its own stores."""

from __future__ import annotations

import copy
import logging
from collections import Counter
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_call_later

from .const import DOMAIN
from .home import DATA_KEY as HOME_KEY
from .native import _load as native_load, _store as native_store
from .plant_ai import DATA_KEY as PLANT_KEY
from .template_refresh import (
    BACKUPS,
    FILTER_OVERLAY,
    FINGERPRINT_KEY,
    NAV,
    SCENE_KEYS,
    SCENE_LIST_KEYS,
    backup,
    hash_str,
    run_lock,
    stable,
)

_LOGGER = logging.getLogger(__name__)

DELAY = 2.0
SKIP_KEYS = frozenset({"service", "perform_action", "action"})
SKIP_TOP = frozenset({"button_card_templates", FINGERPRINT_KEY})
MOBILE_SHELL = "hemma_mobile_bg"
SCENE_ROW = "hemma_scene_row"


def compose(mapping: dict[str, str], old: str, new: str) -> dict[str, str]:
    out = {k: (new if v == old else v) for k, v in mapping.items()}
    if old not in mapping.values():
        out.setdefault(old, new)
    return {k: v for k, v in out.items() if k != v}


def replace(obj: Any, mapping: dict[str, str], hits: Counter, skip: frozenset = frozenset()) -> Any:
    if isinstance(obj, str):
        if obj in mapping:
            hits[obj] += 1
            return mapping[obj]
        return obj
    if isinstance(obj, list):
        out = [replace(x, mapping, hits) for x in obj]
        if all(a is b for a, b in zip(out, obj)):
            return obj
        fresh = [isinstance(x, str) and x in mapping for x in obj]
        kept = {y for y, f in zip(out, fresh) if not f and isinstance(y, str)}
        seen: set = set()
        res = []
        for y, f in zip(out, fresh):
            if f:
                if y in kept or y in seen:
                    continue
                seen.add(y)
            res.append(y)
        return res
    if isinstance(obj, dict):
        vals = {k: v if k in SKIP_KEYS or k in skip else replace(v, mapping, hits) for k, v in obj.items()}
        target = {k: mapping.get(k, k) if isinstance(k, str) else k for k in vals}
        while True:
            count = Counter(target.values())
            clash = [k for k in target if target[k] != k and count[target[k]] > 1]
            if not clash:
                break
            for k in clash:
                target[k] = k
        moved = [k for k in target if target[k] != k]
        for k in moved:
            hits[k] += 1
        if not moved and all(vals[k] is obj[k] for k in obj):
            return obj
        return {target[k]: v for k, v in vals.items()}
    return obj


def _carried(tpl: Any, name: str, mapping: dict[str, str], hits: Counter) -> Any:
    """Only the parts of a Hemma template that Studio writes per dashboard: room routes and scene picks."""
    t = copy.deepcopy(tpl)
    before = sum(hits.values())

    def put(o: dict, keys) -> None:
        for k in keys:
            if k in o:
                o[k] = replace(o[k], mapping, hits)

    def walk(o: Any) -> None:
        if isinstance(o, list):
            for v in o:
                walk(v)
            return
        if not isinstance(o, dict):
            return
        if isinstance(o.get("routes"), list):
            put(o, ("routes",))
        if o.get("type") == NAV:
            put(o, SCENE_KEYS)
        elif o.get("type") == FILTER_OVERLAY and o.get("room"):
            put(o, SCENE_LIST_KEYS)
        for k, v in o.items():
            if k != "routes":
                walk(v)

    if name == SCENE_ROW and isinstance(t, dict) and isinstance(t.get("variables"), dict):
        put(t["variables"], SCENE_KEYS)
    walk(t)
    return t if sum(hits.values()) > before else tpl


def replace_dashboard(cfg: dict, mapping: dict[str, str], hits: Counter) -> dict:
    out = replace(cfg, mapping, hits, SKIP_TOP)
    templates = cfg.get("button_card_templates")
    if not isinstance(templates, dict):
        return out
    prints = cfg.get(FINGERPRINT_KEY)
    new_prints = dict(prints) if isinstance(prints, dict) else prints
    new_templates = dict(templates)
    for name, tpl in templates.items():
        if isinstance(name, str) and name.startswith("hemma_"):
            t = _carried(tpl, name, mapping, hits)
            if t is not tpl and isinstance(new_prints, dict) and new_prints.get(name) == hash_str(stable(tpl)):
                new_prints[name] = hash_str(stable(t))
        else:
            t = replace(tpl, mapping, hits)
        new_templates[name] = t
    if all(new_templates[k] is templates[k] for k in templates):
        return out
    out = {**out, "button_card_templates": new_templates}
    if isinstance(new_prints, dict):
        out[FINGERPRINT_KEY] = new_prints
    return out


def is_hemma_dashboard(cfg: Any) -> bool:
    if not isinstance(cfg, dict):
        return False
    if cfg.get(FINGERPRINT_KEY):
        return True
    views = [v for v in cfg.get("views") or [] if isinstance(v, dict)]

    def first(v: dict) -> list:
        return [c for c in v.get("cards") or [] if isinstance(c, dict)]

    if views and any(c.get("template") == MOBILE_SHELL for c in first(views[0])):
        return True
    return any(first(v)[:1] and first(v)[0].get("template") == "hemma_room" for v in views)


async def follow_renames(hass: HomeAssistant, mapping: dict[str, str]) -> None:
    places: dict[str, list[str]] = {old: [] for old in mapping}

    async def keep(name: str, data: Any) -> None:
        await hass.async_add_executor_job(backup, hass.config.config_dir, name, data, "rename")

    def tally(name: str, hits: Counter) -> None:
        for old, n in hits.items():
            places.setdefault(old, []).append(f"{name} {n}")

    async with run_lock(hass):
        boards = getattr(hass.data.get("lovelace"), "dashboards", None) or {}
        for url_path, board in list(boards.items()):
            if getattr(board, "mode", None) != "storage":
                continue
            try:
                cfg = await board.async_load(False)
            except Exception:  # noqa: BLE001
                continue
            if not is_hemma_dashboard(cfg):
                continue
            name = url_path or "lovelace"
            hits: Counter = Counter()
            nxt = replace_dashboard(cfg, mapping, hits)
            if nxt is cfg:
                continue
            try:
                await keep(name, cfg)
                await board.async_save(nxt)
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Hemma: could not move %s to the new entity IDs", name)
                continue
            tally(name, hits)

        try:
            data = await native_load(hass)
            hits = Counter()
            layout = replace(data.get("layout"), mapping, hits)
            if layout is not data.get("layout"):
                await keep("hemma.native", data)
                await native_store(hass).async_save({**data, "layout": layout})
                tally("Home layout", hits)
        except Exception:  # noqa: BLE001
            _LOGGER.exception("Hemma: could not move the Home layout to the new entity IDs")

        try:
            from .layout import async_follow_renames

            hits = Counter()
            if await async_follow_renames(hass, mapping, hits, keep):
                tally("Hemma layout", hits)
        except Exception:  # noqa: BLE001
            _LOGGER.exception("Hemma: could not move Hemma's layout to the new entity IDs")

        home = hass.data.get(HOME_KEY)
        if home is not None:
            try:
                hits = Counter()
                nxt = replace(home.data, mapping, hits)
                if nxt is not home.data:
                    await keep("hemma.home", home.snapshot())
                    home.data = nxt
                    home._changed()
                    tally("home settings", hits)
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Hemma: could not move the home settings to the new entity IDs")

        plants = hass.data.get(PLANT_KEY)
        if plants is not None:
            try:
                hits = Counter()
                nxt = replace(plants.plants, mapping, hits)
                if nxt is not plants.plants:
                    await keep("hemma.plant_ai", plants.snapshot())
                    plants.plants = nxt
                    plants._store.async_delay_save(plants.snapshot, 1)
                    for send in list(plants._subs):
                        send()
                    tally("plant assessments", hits)
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Hemma: could not move the plant assessments to the new entity IDs")

    for old, new in mapping.items():
        if places.get(old):
            _LOGGER.info(
                "Hemma: entity ID %s is now %s; updated %s (previous copies in %s)",
                old, new, ", ".join(places[old]), BACKUPS,
            )
        else:
            _LOGGER.debug("Hemma: entity ID %s is now %s; nothing of Hemma's used it", old, new)


async def async_setup_renames(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Follow entity ID changes from Home Assistant's entity registry, batched."""
    pending: dict[str, str] = {}
    timer: list = [None]

    async def flush() -> None:
        mapping = dict(pending)
        pending.clear()
        if mapping:
            await follow_renames(hass, mapping)

    @callback
    def fire(_now: Any) -> None:
        timer[0] = None
        hass.async_create_task(flush())

    @callback
    def changed(event: Event) -> None:
        data = event.data
        old, new = data.get("old_entity_id"), data.get("entity_id")
        if data.get("action") != "update" or not old or not new or old == new:
            return
        moved = compose(pending, old, new)
        pending.clear()
        pending.update(moved)
        if timer[0]:
            timer[0]()
        timer[0] = async_call_later(hass, DELAY, fire)

    @callback
    def stop() -> None:
        if timer[0]:
            timer[0]()
            timer[0] = None
        if pending:
            hass.async_create_task(flush())

    entry.async_on_unload(hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, changed))
    entry.async_on_unload(stop)

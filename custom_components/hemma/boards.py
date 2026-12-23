"""More than one dashboard: each has its own layout, and people or devices open theirs."""

from __future__ import annotations

import json
import re
import time
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .layout import (
    BOARD_ID, EVENT, MAIN, LayoutError, _bundle, _check, _data, _lock, _read_boards, _store, _vstore, _write_backup,
    from_dashboards, new_id, validate,
)

KEY = f"{DOMAIN}.boards"
MAX_BOARDS = 20
DEVICE_DAYS = 120
_DEVICE = re.compile(r"^[A-Za-z0-9_-]{8,40}$")
_NAME = vol.All(str, vol.Strip, vol.Length(min=1, max=60))
_ICON = vol.All(str, vol.Match(r"^[a-z0-9:_-]{0,60}$"))


def _reg(hass: HomeAssistant) -> Store[dict]:
    key = f"{DOMAIN}_boards_store"
    if key not in hass.data:
        hass.data[key] = Store(hass, 1, KEY, atomic_writes=True)
    return hass.data[key]


async def _load(hass: HomeAssistant) -> dict:
    d = await _reg(hass).async_load()
    d = d if isinstance(d, dict) else {}
    return {"main": dict(d.get("main") or {}), "boards": [dict(b) for b in d.get("boards") or []], "devices": dict(d.get("devices") or {})}


async def _save(hass: HomeAssistant, reg: dict) -> None:
    await _reg(hass).async_save(reg)
    hass.bus.async_fire(EVENT, {"boards": True})


def assign(boards: list[dict], board_id: str, users: list[str]) -> None:
    """A person opens one dashboard, so choosing them here takes them off the others."""
    for b in boards:
        if b["id"] == board_id:
            b["users"] = list(dict.fromkeys(users))
        else:
            b["users"] = [u for u in b.get("users") or [] if u not in users]


def resolve(reg: dict, user: str | None, want: str | None) -> str | None:
    ids = {b["id"] for b in reg["boards"]}
    if want == MAIN:
        return None
    if want in ids:
        return want
    return next((b["id"] for b in reg["boards"] if user and user in (b.get("users") or [])), None)


def live_devices(devices: dict, now: float) -> dict:
    return {k: v for k, v in devices.items() if now - (v.get("at") or 0) < DEVICE_DAYS * 86400}


def listing(reg: dict, user: str | None, now: float | None = None) -> dict:
    devices = live_devices(reg["devices"], now if now is not None else time.time())
    count = lambda i: sum(1 for d in devices.values() if d.get("board") == i)  # noqa: E731
    out = [{"id": MAIN, "name": reg["main"].get("name") or "", "icon": reg["main"].get("icon") or "", "users": [], "devices": count(MAIN)}]
    out += [{"id": b["id"], "name": b.get("name") or "", "icon": b.get("icon") or "", "users": list(b.get("users") or []), "devices": count(b["id"])} for b in reg["boards"]]
    return {"boards": out, "mine": resolve(reg, user, None) or MAIN}


async def board_ids(hass: HomeAssistant) -> list[str]:
    return [b["id"] for b in (await _load(hass))["boards"]]


async def pick_board(hass: HomeAssistant, user: str | None, want: str | None) -> str | None:
    return resolve(await _load(hass), user, want)


def shown(reg: dict, user: Any) -> dict:
    out = listing(reg, user.id if user else None)
    if not (user and user.is_admin):
        for b in out["boards"]:
            b.pop("users")
            b.pop("devices")
    return out


async def brief(hass: HomeAssistant, user: Any) -> dict:
    return shown(await _load(hass), user)


def _user(connection: Any) -> str | None:
    return connection.user.id if connection.user else None


@websocket_api.websocket_command({vol.Required("type"): "hemma/boards/list"})
@websocket_api.async_response
async def _ws_list(hass: HomeAssistant, connection, msg: dict) -> None:
    connection.send_result(msg["id"], await brief(hass, connection.user))


@websocket_api.websocket_command({vol.Required("type"): "hemma/boards/people"})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_people(hass: HomeAssistant, connection, msg: dict) -> None:
    people = {s.attributes.get("user_id"): s for s in hass.states.async_all("person") if s.attributes.get("user_id")}
    out = []
    for u in await hass.auth.async_get_users():
        if u.system_generated or not u.is_active:
            continue
        p = people.get(u.id)
        out.append({"id": u.id, "name": (p.name if p else None) or u.name or "", "picture": p.attributes.get("entity_picture") if p else None})
    connection.send_result(msg["id"], {"people": sorted(out, key=lambda x: x["name"].lower())})


async def _source_layout(hass: HomeAssistant, src: str) -> dict:
    layout = (await _data(hass, None if src == MAIN else src)).get("layout")
    if layout:
        return json.loads(json.dumps(layout))
    if src != MAIN:
        raise LayoutError("not_found", "No such dashboard")
    desk, mob, _ = await _read_boards(hass)
    layout, _ = from_dashboards(desk, mob, None, await _bundle(hass))
    same = _check(layout, desk, mob)
    if not all(same.values()):
        raise LayoutError("unstorable", "This dashboard can't be copied exactly; nothing was created")
    return layout


@websocket_api.websocket_command({
    vol.Required("type"): "hemma/boards/create",
    vol.Required("name"): _NAME,
    vol.Optional("icon", default=""): _ICON,
    vol.Optional("users", default=[]): [str],
    vol.Optional("source"): BOARD_ID,
    vol.Optional("desktop"): dict,
    vol.Optional("mobile"): vol.Any(dict, None),
})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_create(hass: HomeAssistant, connection, msg: dict) -> None:
    try:
        if msg.get("desktop") is not None:
            desk, mob = msg["desktop"], msg.get("mobile")
            layout, _ = from_dashboards(desk, mob, None, await _bundle(hass))
            if not all(_check(layout, desk, mob).values()):
                raise LayoutError("unstorable", "This dashboard can't be stored exactly; nothing was created")
        else:
            layout = await _source_layout(hass, msg.get("source") or MAIN)
        layout["source"] = {"mirror": False}
        validate(layout)
        async with _lock(hass):
            reg = await _load(hass)
            if len(reg["boards"]) >= MAX_BOARDS:
                raise LayoutError("too_many", f"At most {MAX_BOARDS} dashboards can be added")
            board = {"id": new_id("b"), "name": msg["name"], "icon": msg["icon"], "users": [], "at": int(time.time())}
            await _store(hass, board["id"]).async_save({"rev": 1, "at": board["at"], "note": "Created", "by": _user(connection), "layout": layout})
            reg["boards"].append(board)
            assign(reg["boards"], board["id"], msg["users"])
            await _save(hass, reg)
    except LayoutError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"id": board["id"], **shown(reg, connection.user)})


@websocket_api.websocket_command({
    vol.Required("type"): "hemma/boards/update",
    vol.Required("board"): BOARD_ID,
    vol.Optional("name"): vol.Any("", _NAME),
    vol.Optional("icon"): _ICON,
    vol.Optional("users"): [str],
})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_update(hass: HomeAssistant, connection, msg: dict) -> None:
    async with _lock(hass):
        reg = await _load(hass)
        hit = reg["main"] if msg["board"] == MAIN else next((b for b in reg["boards"] if b["id"] == msg["board"]), None)
        if hit is None:
            connection.send_error(msg["id"], "not_found", "No such dashboard")
            return
        for k in ("name", "icon"):
            if k in msg and (msg[k] or k == "icon" or msg["board"] == MAIN):
                hit[k] = msg[k]
        if "users" in msg and msg["board"] != MAIN:
            assign(reg["boards"], msg["board"], msg["users"])
        await _save(hass, reg)
    connection.send_result(msg["id"], shown(reg, connection.user))


@websocket_api.websocket_command({vol.Required("type"): "hemma/boards/delete", vol.Required("board"): BOARD_ID})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_delete(hass: HomeAssistant, connection, msg: dict) -> None:
    from .native import _hload, _hstore

    async with _lock(hass):
        reg = await _load(hass)
        hit = next((b for b in reg["boards"] if b["id"] == msg["board"]), None)
        if hit is None:
            connection.send_error(msg["id"], "not_found", "No such dashboard")
            return
        data = await _data(hass, hit["id"])
        stamp = time.strftime("%Y%m%d-%H%M%S") + "-deleted-dashboard"
        await hass.async_add_executor_job(_write_backup, hass.config.path(), stamp, {hit.get("name") or hit["id"]: {"board": hit, **data}})
        reg["boards"].remove(hit)
        reg["devices"] = {k: v for k, v in reg["devices"].items() if v.get("board") != hit["id"]}
        await _store(hass, hit["id"]).async_remove()
        await _vstore(hass, hit["id"]).async_remove()
        items = await _hload(hass)
        keep = [i for i in items if i.get("dash") != f"board:{hit['id']}"]
        if len(keep) != len(items):
            await _hstore(hass).async_save({"items": keep})
        await _save(hass, reg)
    connection.send_result(msg["id"], shown(reg, connection.user))


@websocket_api.websocket_command({vol.Required("type"): "hemma/boards/device", vol.Required("device"): str, vol.Required("board"): vol.Any(BOARD_ID, None)})
@websocket_api.async_response
async def _ws_device(hass: HomeAssistant, connection, msg: dict) -> None:
    if not _DEVICE.match(msg["device"]):
        connection.send_error(msg["id"], "invalid", "Not a device id")
        return
    async with _lock(hass):
        reg = await _load(hass)
        now = time.time()
        was = (reg["devices"].get(msg["device"]) or {}).get("board")
        devices = live_devices(reg["devices"], now)
        devices.pop(msg["device"], None)
        if msg["board"] is not None and (msg["board"] == MAIN or any(b["id"] == msg["board"] for b in reg["boards"])):
            devices[msg["device"]] = {"board": msg["board"], "at": int(now)}
        if len(devices) > 200:
            devices = dict(sorted(devices.items(), key=lambda kv: kv[1].get("at") or 0)[-200:])
        reg["devices"] = devices
        if was != msg["board"]:
            await _save(hass, reg)
        else:
            await _reg(hass).async_save(reg)
    connection.send_result(msg["id"], shown(reg, connection.user))


def async_setup_boards(hass: HomeAssistant) -> None:
    if hass.data.get(f"{DOMAIN}_boards_ws"):
        return
    for cmd in (_ws_list, _ws_people, _ws_create, _ws_update, _ws_delete, _ws_device):
        websocket_api.async_register_command(hass, cmd)
    hass.data[f"{DOMAIN}_boards_ws"] = True

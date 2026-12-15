"""Hemma's own layout store: rooms, tiles, Favorites and dashboard settings, the one source every device reads."""

from __future__ import annotations

import json
import os
import re
import secrets
import time
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN

STORE_KEY = f"{DOMAIN}.layout"
VERSIONS_KEY = f"{DOMAIN}.layout_versions"
STORE_VERSION = 1
SCHEMA = 1
KEEP = 30
KEEP_PINNED = 20
MAX_BYTES = 2_000_000
EVENT = f"{DOMAIN}_layout_updated"
BACKUP_DIR = "hemma_backups"
_ID = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


class LayoutError(Exception):
    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def new_id(prefix: str) -> str:
    return f"{prefix}_{secrets.token_hex(4)}"


def validate(layout: Any) -> dict:
    if not isinstance(layout, dict):
        raise LayoutError("invalid", "Layout must be an object")
    rooms = layout.get("rooms", [])
    if not isinstance(rooms, list):
        raise LayoutError("invalid", "rooms must be a list")
    home = layout.get("home") or {}
    if not isinstance(home, dict):
        raise LayoutError("invalid", "home must be an object")
    room_ids: set[str] = set()
    tile_ids: set[str] = set()

    def tiles_of(owner: str, tiles: Any) -> None:
        if not isinstance(tiles, list):
            raise LayoutError("invalid", f"{owner}: tiles must be a list")
        for t in tiles:
            if not isinstance(t, dict):
                raise LayoutError("invalid", f"{owner}: every tile must be an object")
            tid = t.get("id")
            if not isinstance(tid, str) or not _ID.match(tid):
                raise LayoutError("invalid", f"{owner}: tile without a valid id")
            if tid in tile_ids:
                raise LayoutError("invalid", f"Tile id {tid} is used twice")
            tile_ids.add(tid)

    for r in rooms:
        if not isinstance(r, dict):
            raise LayoutError("invalid", "Every room must be an object")
        rid = r.get("id")
        if not isinstance(rid, str) or not _ID.match(rid):
            raise LayoutError("invalid", "Room without a valid id")
        if rid in room_ids:
            raise LayoutError("invalid", f"Room id {rid} is used twice")
        room_ids.add(rid)
        tiles_of(f"room {rid}", r.get("tiles", []))
    tiles_of("home", home.get("tiles", []))
    favs = layout.get("favorites", [])
    if not isinstance(favs, list) or any(not isinstance(f, str) for f in favs):
        raise LayoutError("invalid", "favorites must be a list of tile ids")
    missing = [f for f in favs if f not in tile_ids]
    if missing:
        raise LayoutError("invalid", f"Favorites point at missing tiles: {', '.join(missing[:5])}")
    if len(set(favs)) != len(favs):
        raise LayoutError("invalid", "A tile is in Favorites twice")
    size = len(json.dumps(layout, separators=(",", ":")))
    if size > MAX_BYTES:
        raise LayoutError("too_large", f"Layout is {size} bytes; the limit is {MAX_BYTES}")
    return layout


def keep_unknown(incoming: dict, previous: dict | None) -> dict:
    """A newer Hemma may have written top-level keys this one does not send; a save never drops them."""
    if not previous:
        return incoming
    out = dict(incoming)
    for k, v in previous.items():
        if k not in out:
            out[k] = v
    return out


def apply_save(data: dict, layout: dict, base_rev: int | None, force: bool, note: str, by: str | None, now: float | None = None) -> tuple[dict, dict | None]:
    rev = int(data.get("rev") or 0)
    prev = data.get("layout")
    if prev is not None and not force and base_rev != rev:
        raise LayoutError("conflict", f"The layout was saved elsewhere (now at {rev}, this edit started at {base_rev})")
    merged = validate(keep_unknown(layout, prev))
    merged["schema"] = SCHEMA
    at = int(now if now is not None else time.time())
    snap = None if prev is None else {"id": new_id("v"), "at": int(data.get("at") or at), "rev": rev, "note": data.get("note") or "", "by": data.get("by"), "layout": prev}
    return {"rev": rev + 1, "at": at, "note": note, "by": by, "layout": merged}, snap


def add_version(versions: list, snap: dict) -> list:
    out = list(versions) + [snap]
    pinned = [v for v in out if v.get("pinned")]
    loose = [v for v in out if not v.get("pinned")]
    return pinned[-KEEP_PINNED:] + loose[-KEEP:]


def _store(hass: HomeAssistant) -> Store[dict]:
    key = f"{DOMAIN}_layout_store"
    if key not in hass.data:
        hass.data[key] = Store(hass, STORE_VERSION, STORE_KEY, atomic_writes=True)
    return hass.data[key]


def _vstore(hass: HomeAssistant) -> Store[dict]:
    key = f"{DOMAIN}_layout_vstore"
    if key not in hass.data:
        hass.data[key] = Store(hass, STORE_VERSION, VERSIONS_KEY, atomic_writes=True)
    return hass.data[key]


async def _data(hass: HomeAssistant) -> dict:
    d = await _store(hass).async_load()
    return d if isinstance(d, dict) else {"rev": 0, "layout": None}


async def _versions(hass: HomeAssistant) -> list:
    d = await _vstore(hass).async_load()
    return list((d or {}).get("items") or [])


def _lock(hass: HomeAssistant):
    import asyncio

    key = f"{DOMAIN}_layout_lock"
    if key not in hass.data:
        hass.data[key] = asyncio.Lock()
    return hass.data[key]


async def _commit(hass: HomeAssistant, layout: dict, base_rev: int | None, force: bool, note: str, by: str | None) -> dict:
    async with _lock(hass):
        data = await _data(hass)
        new, snap = apply_save(data, layout, base_rev, force, note, by)
        if snap is not None:
            await _vstore(hass).async_save({"items": add_version(await _versions(hass), snap)})
        await _store(hass).async_save(new)
    hass.bus.async_fire(EVENT, {"rev": new["rev"]})
    return new


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/get"})
@websocket_api.async_response
async def _ws_get(hass: HomeAssistant, connection, msg: dict) -> None:
    d = await _data(hass)
    connection.send_result(msg["id"], {"rev": int(d.get("rev") or 0), "at": d.get("at"), "layout": d.get("layout")})


@websocket_api.websocket_command({
    vol.Required("type"): "hemma/layout/save",
    vol.Required("layout"): dict,
    vol.Optional("base_rev"): vol.Any(int, None),
    vol.Optional("force", default=False): bool,
    vol.Optional("note", default=""): vol.All(str, vol.Length(max=200)),
})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_save(hass: HomeAssistant, connection, msg: dict) -> None:
    try:
        new = await _commit(hass, msg["layout"], msg.get("base_rev"), msg["force"], msg["note"], connection.user.id if connection.user else None)
    except LayoutError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"rev": new["rev"], "at": new["at"]})


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/versions"})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_versions(hass: HomeAssistant, connection, msg: dict) -> None:
    items = await _versions(hass)
    out = [{k: v.get(k) for k in ("id", "at", "rev", "note", "by", "pinned")} for v in reversed(items)]
    connection.send_result(msg["id"], {"versions": out})


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/version/get", vol.Required("id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_version_get(hass: HomeAssistant, connection, msg: dict) -> None:
    hit = next((v for v in await _versions(hass) if v.get("id") == msg["id"]), None)
    if hit is None:
        connection.send_error(msg["id"], "not_found", "No such version")
        return
    connection.send_result(msg["id"], hit)


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/version/pin", vol.Required("id"): str, vol.Required("pinned"): bool})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_version_pin(hass: HomeAssistant, connection, msg: dict) -> None:
    async with _lock(hass):
        items = await _versions(hass)
        hit = next((v for v in items if v.get("id") == msg["id"]), None)
        if hit is None:
            connection.send_error(msg["id"], "not_found", "No such version")
            return
        if msg["pinned"] and not hit.get("pinned") and sum(1 for v in items if v.get("pinned")) >= KEEP_PINNED:
            connection.send_error(msg["id"], "too_many_pinned", f"At most {KEEP_PINNED} versions can be pinned")
            return
        hit["pinned"] = msg["pinned"]
        await _vstore(hass).async_save({"items": items})
    connection.send_result(msg["id"], {"ok": True})


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/restore", vol.Required("id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_restore(hass: HomeAssistant, connection, msg: dict) -> None:
    hit = next((v for v in await _versions(hass) if v.get("id") == msg["id"]), None)
    if hit is None:
        connection.send_error(msg["id"], "not_found", "No such version")
        return
    try:
        new = await _commit(hass, hit["layout"], None, True, "Restored", connection.user.id if connection.user else None)
    except LayoutError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"rev": new["rev"], "layout": new["layout"]})


def _write_backup(base: str, stamp: str, files: dict[str, Any]) -> str:
    folder = os.path.join(base, BACKUP_DIR, stamp)
    os.makedirs(folder, exist_ok=True)
    for name, cfg in files.items():
        safe = re.sub(r"[^A-Za-z0-9_.-]+", "_", name)
        tmp = os.path.join(folder, f".{safe}.json.tmp")
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(cfg, fh, ensure_ascii=False, indent=1)
        os.replace(tmp, os.path.join(folder, f"{safe}.json"))
    return folder


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/backup_dashboards", vol.Required("urls"): [str], vol.Optional("label", default="backup"): vol.All(str, vol.Match(r"^[A-Za-z0-9_.-]{1,40}$"))})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_backup(hass: HomeAssistant, connection, msg: dict) -> None:
    boards = getattr(hass.data.get("lovelace"), "dashboards", None) or {}
    files: dict[str, Any] = {}
    for url in msg["urls"]:
        board = boards.get(url)
        if board is None:
            connection.send_error(msg["id"], "not_found", f"No dashboard {url}")
            return
        files[url] = await board.async_load(False)
    stamp = time.strftime("%Y%m%d-%H%M%S") + "-" + msg["label"]
    folder = await hass.async_add_executor_job(_write_backup, hass.config.path(), stamp, files)
    connection.send_result(msg["id"], {"folder": os.path.relpath(folder, hass.config.path()), "files": sorted(files)})


def async_setup_layout(hass: HomeAssistant) -> None:
    if hass.data.get(f"{DOMAIN}_layout_ws"):
        return
    for cmd in (_ws_get, _ws_save, _ws_versions, _ws_version_get, _ws_version_pin, _ws_restore, _ws_backup):
        websocket_api.async_register_command(hass, cmd)
    hass.data[f"{DOMAIN}_layout_ws"] = True

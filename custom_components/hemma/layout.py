"""Hemma's own layout store: rooms, tiles, Favorites and dashboard settings, the one source every device reads."""

from __future__ import annotations

import json
import logging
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

_LOGGER = logging.getLogger(__name__)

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
ID_KEY = "hemma_id"
MAIN = "main"
BOARD_ID = vol.All(str, vol.Match(_ID))


def _bare(card: Any) -> Any:
    return {k: v for k, v in card.items() if k != ID_KEY} if isinstance(card, dict) and ID_KEY in card else card


def strip_ids(x: Any) -> Any:
    if isinstance(x, list):
        return [strip_ids(v) for v in x]
    if isinstance(x, dict):
        return {k: strip_ids(v) for k, v in x.items() if k != ID_KEY}
    return x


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


def _side_store(hass: HomeAssistant, base: str, board: str | None) -> Store[dict]:
    name = f"{base}.{board}" if board else base
    stores = hass.data.setdefault(f"{DOMAIN}_layout_stores", {})
    if name not in stores:
        stores[name] = Store(hass, STORE_VERSION, name, atomic_writes=True)
    return stores[name]


def _store(hass: HomeAssistant, board: str | None = None) -> Store[dict]:
    return _side_store(hass, STORE_KEY, board)


def _vstore(hass: HomeAssistant, board: str | None = None) -> Store[dict]:
    return _side_store(hass, VERSIONS_KEY, board)


async def _data(hass: HomeAssistant, board: str | None = None) -> dict:
    d = await _store(hass, board).async_load()
    return d if isinstance(d, dict) else {"rev": 0, "layout": None}


async def _versions(hass: HomeAssistant, board: str | None = None) -> list:
    d = await _vstore(hass, board).async_load()
    return list((d or {}).get("items") or [])


def _lock(hass: HomeAssistant):
    import asyncio

    key = f"{DOMAIN}_layout_lock"
    if key not in hass.data:
        hass.data[key] = asyncio.Lock()
    return hass.data[key]


async def _commit(hass: HomeAssistant, layout: dict, base_rev: int | None, force: bool, note: str, by: str | None, board: str | None = None) -> dict:
    async with _lock(hass):
        data = await _data(hass, board)
        if board and data.get("layout") is None:
            raise LayoutError("not_found", "This dashboard was deleted")
        new, snap = apply_save(data, layout, base_rev, force, note, by)
        if snap is not None:
            await _vstore(hass, board).async_save({"items": add_version(await _versions(hass, board), snap)})
        await _store(hass, board).async_save(new)
    hass.bus.async_fire(EVENT, {"rev": new["rev"], "board": board or MAIN})
    if not board:
        await _keep_boards_current(hass, new["layout"])
    return new


def _boards(hass: HomeAssistant, src: dict) -> tuple[Any, Any]:
    boards = getattr(hass.data.get("lovelace"), "dashboards", None) or {}
    pick = lambda url: boards.get(url) if url and getattr(boards.get(url), "mode", None) == "storage" else None  # noqa: E731
    return pick(src.get("desktop")), pick(src.get("mobile"))


async def _write_boards(desk_board: Any, mob_board: Any, desk: dict, mob: dict | None) -> None:
    await desk_board.async_save(strip_ids(desk))
    if mob_board is not None and mob is not None:
        await mob_board.async_save(strip_ids(mob))


async def _keep_boards_current(hass: HomeAssistant, layout: dict) -> None:
    src = layout.get("source") or {}
    if src.get("mirror", True):
        return
    db, mb = _boards(hass, src)
    if db is None:
        return
    try:
        ship = await _bundle(hass)
        desk, mob = to_dashboards(layout, {**ship, **((layout.get("desktop") or {}).get("templates") or {})}, {**ship, **((layout.get("phone") or {}).get("templates") or {})} if layout.get("phone") else None)
        await _write_boards(db, mb, desk, mob)
    except Exception:  # noqa: BLE001 - the old dashboards are only a copy
        _LOGGER.debug("Hemma: couldn't update the old dashboards from the layout", exc_info=True)


def _side(msg: dict) -> str | None:
    b = msg.get("board")
    return None if not b or b == MAIN else b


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


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/versions", vol.Optional("board"): BOARD_ID})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_versions(hass: HomeAssistant, connection, msg: dict) -> None:
    items = await _versions(hass, _side(msg))
    out = [{k: v.get(k) for k in ("id", "at", "rev", "note", "by", "pinned")} for v in reversed(items)]
    connection.send_result(msg["id"], {"versions": out})


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/version/get", vol.Required("version_id"): str, vol.Optional("board"): BOARD_ID})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_version_get(hass: HomeAssistant, connection, msg: dict) -> None:
    hit = next((v for v in await _versions(hass, _side(msg)) if v.get("id") == msg["version_id"]), None)
    if hit is None:
        connection.send_error(msg["id"], "not_found", "No such version")
        return
    connection.send_result(msg["id"], hit)


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/version/pin", vol.Required("version_id"): str, vol.Required("pinned"): bool, vol.Optional("board"): BOARD_ID})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_version_pin(hass: HomeAssistant, connection, msg: dict) -> None:
    async with _lock(hass):
        items = await _versions(hass, _side(msg))
        hit = next((v for v in items if v.get("id") == msg["version_id"]), None)
        if hit is None:
            connection.send_error(msg["id"], "not_found", "No such version")
            return
        if msg["pinned"] and not hit.get("pinned") and sum(1 for v in items if v.get("pinned")) >= KEEP_PINNED:
            connection.send_error(msg["id"], "too_many_pinned", f"At most {KEEP_PINNED} versions can be pinned")
            return
        hit["pinned"] = msg["pinned"]
        await _vstore(hass, _side(msg)).async_save({"items": items})
    connection.send_result(msg["id"], {"ok": True})


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/restore", vol.Required("version_id"): str, vol.Optional("board"): BOARD_ID})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_restore(hass: HomeAssistant, connection, msg: dict) -> None:
    hit = next((v for v in await _versions(hass, _side(msg)) if v.get("id") == msg["version_id"]), None)
    if hit is None:
        connection.send_error(msg["id"], "not_found", "No such version")
        return
    lay = json.loads(json.dumps(hit["layout"]))
    board = _side(msg)
    cur = (await _data(hass, board)).get("layout") or {}
    lay["source"] = {**(cur.get("source") or lay.get("source") or {}), "mirror": False}
    try:
        new = await _commit(hass, lay, None, True, "Restored", connection.user.id if connection.user else None, board)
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
    for cmd in (_ws_get, _ws_save, _ws_versions, _ws_version_get, _ws_version_pin, _ws_restore, _ws_backup, _ws_preview, _ws_migrate, _ws_dashboards, _ws_subscribe, _ws_save_dashboards):
        websocket_api.async_register_command(hass, cmd)
    hass.data[f"{DOMAIN}_layout_ws"] = True
    _mirror(hass)
    from homeassistant.helpers.start import async_at_started

    async def _started(_hass: HomeAssistant) -> None:
        try:
            await _refresh_on_start(hass)
        except Exception:  # noqa: BLE001 - never block startup over the layout
            _LOGGER.exception("Hemma: the layout startup check failed")

    async_at_started(hass, _started)


def _tpl(card: Any) -> list:
    t = card.get("template") if isinstance(card, dict) else None
    return [t] if isinstance(t, str) else list(t or [])


def twin_key(card: dict) -> str:
    from .template_refresh import stable

    if card.get("template") == "hemma_custom":
        c = (card.get("custom_fields") or {}).get("card") or {}
        return stable([card["template"], card.get("name") or "", c.get("type") or "", c.get("entity") or ""])
    return stable([card.get("template") or card.get("type"), card.get("entity") or ""])


def _norm(s: Any) -> str:
    return str(s or "").strip().lower()


def _row_of(view: dict) -> dict | None:
    return next((c for c in view.get("cards") or [] if isinstance(c, dict) and c.get("type") == "custom:hemma-smart-row"), None)


def _hero_of(view: dict) -> dict | None:
    return next((c for c in view.get("cards") or [] if isinstance(c, dict) and "hemma_room" in _tpl(c)), None)


def _strip_tiles(view: dict) -> tuple[dict, list]:
    v = json.loads(json.dumps(view))
    row = _row_of(v)
    tiles = list(row.pop("cards", []) or []) if row is not None else []
    return v, tiles


def _custom_templates(cfg: dict, ship: dict | None = None) -> dict:
    from .template_refresh import FINGERPRINT_KEY, hash_str, stable

    have = cfg.get("button_card_templates") or {}
    if ship is not None:
        return {k: v for k, v in have.items() if ship.get(k) != v}
    prints = cfg.get(FINGERPRINT_KEY) or {}
    return {k: v for k, v in have.items() if prints.get(k) != hash_str(stable(v))}


def from_dashboards(desk: dict, mob: dict | None, prev: dict | None = None, ship: dict | None = None) -> tuple[dict, list[str]]:
    notes: list[str] = []
    used: set[str] = set()
    old: dict[str, list[tuple[str, str]]] = {}
    for owner in ([prev.get("home") or {}] + list(prev.get("rooms") or [])) if prev else []:
        key = "home" if owner is prev.get("home") else str(owner.get("path") or owner.get("id"))
        old[key] = [(twin_key(t["card"]), t["id"]) for t in owner.get("tiles") or [] if isinstance(t, dict) and "card" in t and "id" in t]

    def tid(owner: str, card: dict) -> str:
        want = card.get(ID_KEY) if isinstance(card, dict) else None
        if isinstance(want, str) and _ID.match(want) and want not in used:
            used.add(want)
            old[owner] = [(ok, oid) for ok, oid in old.get(owner, []) if oid != want]
            return want
        k = twin_key(card)
        for i, (ok, oid) in enumerate(old.get(owner, [])):
            if ok == k and oid not in used:
                old[owner].pop(i)
                used.add(oid)
                return oid
        return nid("t")

    def nid(prefix: str, want: str | None = None) -> str:
        if want and _ID.match(want) and want not in used:
            used.add(want)
            return want
        while True:
            i = new_id(prefix)
            if i not in used:
                used.add(i)
                return i

    rooms: list[dict] = []
    home: dict = {"tiles": []}
    order: list[str] = []
    for v in desk.get("views") or []:
        view, cards = _strip_tiles(v)
        hero = _hero_of(v) or {}
        is_home = v.get("path") == "home"
        tiles = [{"id": tid("home" if is_home else str(v.get("path")), c), "card": _bare(c)} for c in cards]
        if is_home:
            home = {"view": view, "tiles": tiles}
            order.append("home")
            continue
        name = hero.get("name") if isinstance(hero.get("name"), str) and "[[[" not in hero.get("name") else (v.get("title") or v.get("path"))
        rid = nid("r", str(v.get("path") or ""))
        rooms.append({"id": rid, "path": v.get("path"), "name": name, "view": view, "tiles": tiles})
        order.append(rid)
        if not _row_of(v):
            notes.append(f"View {v.get('path')} has no tile row")

    phone: dict = {}
    favorites: list[str] = []
    if mob:
        mviews = mob.get("views") or []
        mview = json.loads(json.dumps(mviews[0])) if mviews else {}
        box = _row_of(mview)
        kids = list(box.pop("cards", []) or []) if box is not None else []
        items: list[dict] = []
        sections: list[dict] = []
        i = 0
        while i < len(kids):
            c = kids[i]
            nxt = kids[i + 1] if i + 1 < len(kids) else None
            if "hemma_mobile_header" in _tpl(c) and isinstance(nxt, dict) and nxt.get("type") == "custom:hemma-smart-row":
                items.append({"section": len(sections)})
                sections.append({"header": c, "row": {k: x for k, x in nxt.items() if k != "cards"}, "cards": list(nxt.get("cards") or [])})
                i += 2
                continue
            items.append({"card": c})
            i += 1
        by_name = {_norm(r["name"]): r for r in rooms}
        out_sections = []
        for s in sections:
            hv = s["header"].get("variables") or {}
            fav = bool(hv.get("favorites")) or _norm(s["header"].get("name")) in ("favorites", "favourites")
            owner = home if fav else by_name.get(_norm(s["header"].get("name")))
            if owner is None:
                notes.append(f"Phone section {s['header'].get('name')!r} matches no room; kept as its own phone-only room")
                was = next((r for r in (prev or {}).get("rooms") or [] if r.get("phone_only") and _norm(r.get("name")) == _norm(s["header"].get("name"))), None)
                owner = {"id": nid("r", was["id"] if was else None), "path": None, "name": s["header"].get("name"), "view": None, "tiles": [], "phone_only": True}
                rooms.append(owner)
            pool = list(owner["tiles"])
            if fav:
                pool += [t for r in rooms for t in r["tiles"]]
            taken: set[str] = set()
            ids = []
            for c in s["cards"]:
                k = twin_key(c)
                want = c.get(ID_KEY) if isinstance(c, dict) else None
                hit = next((t for t in pool if want and t["id"] == want and t["id"] not in taken), None) or next((t for t in pool if t["id"] not in taken and twin_key(t["card"]) == k), None)
                if hit is None:
                    t = {"id": tid("home" if fav else str(owner.get("path") or owner["id"]), c), "card": _bare(c), "only": "phone"}
                    owner["tiles"].append(t)
                    ids.append(t["id"])
                    taken.add(t["id"])
                    continue
                taken.add(hit["id"])
                ids.append(hit["id"])
                bc = _bare(c)
                if bc != hit["card"]:
                    if fav and hit not in home["tiles"]:
                        hit.setdefault("fav_card", bc)
                    else:
                        hit["phone"] = bc
            if not fav:
                for t in owner["tiles"]:
                    if t["id"] not in taken and t.get("only") != "phone":
                        t["only"] = "desktop"
            sec = {"room": "favorites" if fav else owner["id"], "header": s["header"], "row": s["row"], "order": ids}
            out_sections.append(sec)
            if fav:
                favorites = ids
        phone = {"top": {k: x for k, x in mob.items() if k not in ("views", "button_card_templates")}, "views_extra": mviews[1:], "view": mview, "items": items, "sections": out_sections, "templates": _custom_templates(mob, ship)}
    layout = {
        "schema": SCHEMA,
        "rooms": rooms,
        "home": home,
        "favorites": favorites,
        "desktop": {"top": {k: x for k, x in desk.items() if k not in ("views", "button_card_templates")}, "order": order, "templates": _custom_templates(desk, ship)},
        "phone": phone,
    }
    return layout, notes


def to_dashboards(layout: dict, desk_templates: dict, mob_templates: dict | None, ids: bool = False) -> tuple[dict, dict | None]:
    tag = (lambda t, card: {**card, ID_KEY: t["id"]} if isinstance(card, dict) else card) if ids else (lambda t, card: card)
    rooms = {r["id"]: r for r in layout["rooms"]}
    views = []
    for rid in layout["desktop"]["order"]:
        owner = layout["home"] if rid == "home" else rooms[rid]
        v = json.loads(json.dumps(owner["view"]))
        row = _row_of(v)
        if row is not None:
            row["cards"] = [tag(t, t["card"]) for t in owner["tiles"] if t.get("only") != "phone"]
        views.append(v)
    desk = dict(layout["desktop"]["top"], button_card_templates=desk_templates, views=views)
    ph = layout.get("phone") or {}
    if not ph:
        return desk, None
    tiles = {t["id"]: (r, t) for r in [layout["home"], *layout["rooms"]] for t in r["tiles"]}
    built = []
    for s in ph["sections"]:
        cards = []
        for i in s["order"]:
            owner, t = tiles[i]
            if s["room"] == "favorites" and owner is not layout["home"]:
                cards.append(tag(t, t.get("fav_card") or t.get("phone") or t["card"]))
            else:
                cards.append(tag(t, t.get("phone") or t["card"]))
        built.append([s["header"], dict(s["row"], cards=cards)])
    if "items" in ph:
        kids = []
        for it in ph["items"]:
            kids += built[it["section"]] if "section" in it else [it["card"]]
    else:
        kids = list(ph.get("page") or []) + [c for pair in built for c in pair]
    mview = json.loads(json.dumps(ph["view"]))
    box = _row_of(mview)
    if box is not None:
        box["cards"] = kids
    mob = dict(ph["top"], button_card_templates=mob_templates, views=[mview, *ph.get("views_extra", [])])
    return desk, mob


BUNDLE = os.path.join(os.path.dirname(__file__), "panel", "hemma-templates.json")


async def _bundle(hass: HomeAssistant) -> dict:
    key = f"{DOMAIN}_layout_bundle"
    if key not in hass.data:
        def _read() -> dict:
            with open(BUNDLE, encoding="utf-8") as fh:
                return json.load(fh).get("templates") or {}
        hass.data[key] = await hass.async_add_executor_job(_read)
    return hass.data[key]


async def _urls(hass: HomeAssistant) -> dict:
    from .native import _load as native_load

    dash = (await native_load(hass)).get("dash") or {}
    return {"desktop": dash.get("desktop"), "mobile": dash.get("mobile")}


async def _read_boards(hass: HomeAssistant) -> tuple[dict, dict | None, dict]:
    urls = await _urls(hass)
    boards = getattr(hass.data.get("lovelace"), "dashboards", None) or {}
    if not urls["desktop"] or urls["desktop"] not in boards:
        raise LayoutError("not_found", "Hemma's dashboard was not found")
    desk = await boards[urls["desktop"]].async_load(False)
    mob = await boards[urls["mobile"]].async_load(False) if urls["mobile"] in boards else None
    return desk, mob, urls


def _check(layout: dict, desk: dict, mob: dict | None) -> dict:
    d2, m2 = to_dashboards(layout, desk.get("button_card_templates") or {}, (mob or {}).get("button_card_templates") if mob else None)
    return {"desktop": d2 == strip_ids(desk), "phone": (m2 == strip_ids(mob)) if mob else True}


def _summary(layout: dict, notes: list, same: dict) -> dict:
    return {
        "notes": notes, "identical": same,
        "bytes": len(json.dumps(layout, separators=(",", ":"))),
        "rooms": [{"id": r["id"], "name": r.get("name"), "tiles": len(r["tiles"])} for r in layout["rooms"]],
        "home_tiles": len(layout["home"]["tiles"]), "favorites": len(layout["favorites"]),
    }


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/preview"})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_preview(hass: HomeAssistant, connection, msg: dict) -> None:
    try:
        desk, mob, _ = await _read_boards(hass)
    except LayoutError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    layout, notes = from_dashboards(desk, mob, (await _data(hass)).get("layout"), await _bundle(hass))
    connection.send_result(msg["id"], _summary(layout, notes, _check(layout, desk, mob)))


async def _import(hass: HomeAssistant, note: str, by: str | None, backup: bool) -> dict:
    desk, mob, urls = await _read_boards(hass)
    data = await _data(hass)
    layout, notes = from_dashboards(desk, mob, data.get("layout"), await _bundle(hass))
    same = _check(layout, desk, mob)
    if not all(same.values()):
        raise LayoutError("mismatch", f"The converted layout does not rebuild the dashboards exactly ({same}); nothing was saved")
    if backup:
        files = {u: c for u, c in ((urls["desktop"], desk), (urls["mobile"], mob)) if u and c is not None}
        await hass.async_add_executor_job(_write_backup, hass.config.path(), time.strftime("%Y%m%d-%H%M%S") + "-before-layout", files)
    layout["source"] = {"desktop": urls["desktop"], "mobile": urls["mobile"], "mirror": True}
    prev = data.get("layout")
    if prev is not None:
        a = {k: v for k, v in prev.items() if k not in ("schema",)}
        b = {k: v for k, v in layout.items() if k not in ("schema",)}
        if a == b:
            return {"rev": int(data.get("rev") or 0), "changed": False, **_summary(layout, notes, same)}
    new = await _commit(hass, layout, int(data.get("rev") or 0), False, note, by)
    return {"rev": new["rev"], "changed": True, **_summary(layout, notes, same)}


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/migrate"})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_migrate(hass: HomeAssistant, connection, msg: dict) -> None:
    try:
        out = await _import(hass, "Imported from the dashboards", connection.user.id if connection.user else None, True)
    except LayoutError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], out)


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/dashboards", vol.Optional("board"): BOARD_ID})
@websocket_api.async_response
async def _ws_dashboards(hass: HomeAssistant, connection, msg: dict) -> None:
    from .boards import brief, pick_board

    extra: dict = {}
    board = None
    if "board" in msg:
        board = await pick_board(hass, connection.user.id if connection.user else None, msg["board"])
        extra = {"board": board or MAIN, **await brief(hass, connection.user)}
    data = await _data(hass, board)
    layout = data.get("layout")
    if not layout:
        connection.send_result(msg["id"], {"rev": 0, "desktop": None, "mobile": None, **extra})
        return
    ship = await _bundle(hass)
    desk, mob = to_dashboards(layout, {**ship, **((layout.get("desktop") or {}).get("templates") or {})}, {**ship, **((layout.get("phone") or {}).get("templates") or {})} if layout.get("phone") else None, ids=True)
    connection.send_result(msg["id"], {"rev": int(data.get("rev") or 0), "owned": not ((layout.get("source") or {}).get("mirror", True)), "source": layout.get("source"), "desktop": desk, "mobile": mob, **extra})


@websocket_api.websocket_command({vol.Required("type"): "hemma/layout/subscribe"})
@websocket_api.async_response
async def _ws_subscribe(hass: HomeAssistant, connection, msg: dict) -> None:
    from homeassistant.core import Event, callback

    @callback
    def fwd(ev: Event) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], {k: v for k, v in (ev.data or {}).items() if k in ("rev", "board", "boards")}))

    connection.subscriptions[msg["id"]] = hass.bus.async_listen(EVENT, fwd)
    connection.send_result(msg["id"])


async def auto_migrate(hass: HomeAssistant, url: str | None = None) -> str:
    if (await _data(hass)).get("layout"):
        return "exists"
    urls = await _urls(hass)
    if url and url not in (urls["desktop"], urls["mobile"]):
        return "other"
    boards = getattr(hass.data.get("lovelace"), "dashboards", None) or {}
    board = boards.get(urls["desktop"]) if urls["desktop"] else None
    if board is None:
        return "no_dashboard"
    if getattr(board, "mode", None) != "storage":
        return "yaml"
    try:
        desk = await board.async_load(False)
    except Exception:  # noqa: BLE001 - an empty or unreadable dashboard is not migrated
        return "unreadable"
    if not any(_hero_of(v) for v in (desk or {}).get("views") or []):
        return "not_hemma"
    try:
        out = await _import(hass, "Imported automatically", None, True)
    except LayoutError as err:
        _LOGGER.warning("Hemma: kept reading the dashboards; the layout could not be imported exactly (%s)", err)
        return err.code
    _LOGGER.info("Hemma: imported the dashboards into Hemma's layout (rev %s); a copy of both is in %s", out.get("rev"), BACKUP_DIR)
    return "migrated"


def _mirror(hass: HomeAssistant) -> None:
    from homeassistant.core import Event, callback

    pending: dict = {}

    async def run(url: str) -> None:
        data = await _data(hass)
        if not data.get("layout"):
            await auto_migrate(hass, url)
            return
        src = ((data.get("layout") or {}).get("source") or {})
        if not src.get("mirror") or url not in (src.get("desktop"), src.get("mobile")):
            return
        try:
            await _import(hass, "Synced from the dashboards", None, False)
        except LayoutError:
            pass

    @callback
    def on(ev: Event) -> None:
        u = (ev.data or {}).get("url_path")
        if not u:
            return
        h = pending.get("h")
        if h:
            h.cancel()
        pending["h"] = hass.loop.call_later(1.5, lambda: hass.async_create_task(run(u)))

    hass.data[f"{DOMAIN}_layout_mirror"] = hass.bus.async_listen("lovelace_updated", on)


async def save_from_dashboards(hass: HomeAssistant, desk: dict, mob: dict | None, base_rev: int | None, force: bool, note: str, by: str | None, board: str | None = None) -> tuple[dict, list]:
    data = await _data(hass, board)
    prev = data.get("layout")
    layout, notes = from_dashboards(desk, mob, prev, await _bundle(hass))
    same = _check(layout, desk, mob)
    if not all(same.values()):
        if board:
            _LOGGER.warning("Hemma: a save to dashboard %s couldn't be stored exactly (%s); nothing was changed", board, same)
            raise LayoutError("unstorable", "This change can't be stored yet; nothing was changed")
        if prev is not None and not ((prev.get("source") or {}).get("mirror", True)):
            db, mb = _boards(hass, prev.get("source") or {})
            if db is None or (mob is not None and mb is None):
                _LOGGER.warning("Hemma: a save couldn't be stored in Hemma's layout exactly (%s) and the old dashboards are gone; nothing was changed", same)
                raise LayoutError("unstorable", "This change can't be stored yet; nothing was changed")
            await _write_boards(db, mb, desk, mob)
            back = json.loads(json.dumps(prev))
            back["source"] = {**(back.get("source") or {}), "mirror": True}
            await _commit(hass, back, None, True, "Back to the dashboards: a save couldn't be stored exactly", by)
        _LOGGER.warning("Hemma: a save couldn't be stored in Hemma's layout exactly (%s); it goes to the dashboards instead", same)
        raise LayoutError("mismatch", "This layout can't be stored exactly yet; save it to the dashboards instead")
    src = dict((prev or {}).get("source") or {})
    src["mirror"] = False
    layout["source"] = src
    return await _commit(hass, layout, base_rev, force, note, by, board), notes


@websocket_api.websocket_command({
    vol.Required("type"): "hemma/layout/save_dashboards",
    vol.Required("desktop"): dict,
    vol.Optional("mobile"): vol.Any(dict, None),
    vol.Optional("base_rev"): vol.Any(int, None),
    vol.Optional("force", default=False): bool,
    vol.Optional("note", default="Saved in Studio"): vol.All(str, vol.Length(max=200)),
    vol.Optional("board"): BOARD_ID,
})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_save_dashboards(hass: HomeAssistant, connection, msg: dict) -> None:
    try:
        new, notes = await save_from_dashboards(hass, msg["desktop"], msg.get("mobile"), msg.get("base_rev"), msg["force"], msg["note"], connection.user.id if connection.user else None, _side(msg))
    except LayoutError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"rev": new["rev"], "notes": notes})


def rename_layout(layout: dict, mapping: dict, hits: Any) -> dict:
    from .renames import SKIP_TOP, replace, replace_dashboard

    out = replace({k: v for k, v in layout.items() if k not in ("desktop", "phone")}, mapping, hits)
    out = dict(out)
    for side in ("desktop", "phone"):
        sd = layout.get(side)
        if not sd:
            if side in layout:
                out[side] = sd
            continue
        pseudo = {**(sd.get("top") or {}), "button_card_templates": sd.get("templates") or {}}
        nx = replace_dashboard(pseudo, mapping, hits)
        rest = replace({k: v for k, v in sd.items() if k not in ("top", "templates")}, mapping, hits)
        out[side] = {**rest, "top": replace({k: v for k, v in nx.items() if k != "button_card_templates"}, mapping, hits, SKIP_TOP), "templates": nx.get("button_card_templates") or {}}
    return out


def refresh_layout_templates(layout: dict, ship: dict) -> bool:
    from .template_refresh import FINGERPRINT_KEY, refresh

    changed = False
    for side in ("desktop", "phone"):
        sd = layout.get(side)
        if not sd:
            continue
        top = sd.setdefault("top", {})
        seen = top.get(FINGERPRINT_KEY)
        if not isinstance(seen, dict):
            continue
        before = {**ship, **(sd.get("templates") or {})}
        nxt, prints, _ = refresh(before, ship, seen)
        if nxt != before or prints != seen:
            sd["templates"], top[FINGERPRINT_KEY] = {k: v for k, v in nxt.items() if ship.get(k) != v}, prints
            changed = True
    return changed


async def async_follow_renames(hass: HomeAssistant, mapping: dict, hits: Any, keep) -> bool:
    from .boards import board_ids

    moved = False
    for board in (None, *await board_ids(hass)):
        data = await _data(hass, board)
        layout = data.get("layout")
        if not layout:
            continue
        nxt = rename_layout(layout, mapping, hits)
        if nxt == layout:
            continue
        await keep(f"hemma.layout.{board}" if board else "hemma.layout", data)
        await _commit(hass, nxt, None, True, "Entity IDs renamed", None, board)
        moved = True
    return moved


async def _refresh_on_start(hass: HomeAssistant) -> None:
    from .boards import board_ids

    await auto_migrate(hass)
    for board in (None, *await board_ids(hass)):
        data = await _data(hass, board)
        layout = data.get("layout")
        if not layout or (layout.get("source") or {}).get("mirror", True):
            continue
        nxt = json.loads(json.dumps(layout))
        if refresh_layout_templates(nxt, await _bundle(hass)):
            await _commit(hass, nxt, int(data.get("rev") or 0), False, "Hemma templates updated", None, board)

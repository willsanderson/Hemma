"""Diagnostics for the Hemma entry, with personal data redacted."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
from collections import Counter
from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from . import _lovelace_resources
from .helpers import _ensure
from .boards import _load as load_boards
from .layout import _data as layout_data
from .native import _hload, _load
from .template_refresh import hash_str, stable
from .theme import THEME_NAME, theme_offered
from .const import (
    ASSETS_DIR,
    ASSETS_URL_BASE,
    DOMAIN,
    FONT_CSS,
    LEGACY_PANEL_URL,
    PANEL_URL,
    PHOTOS_DIR,
    SCRIPTS_DIR,
    SCRIPTS_URL_BASE,
    SHARED_SCRIPTS,
    VERSION,
)

_LOGGER = logging.getLogger(__name__)

REDACTED = "**REDACTED**"
TIMEOUT = 10
MAX_LIST = 25

TO_REDACT = {
    "access_token", "token", "api_key", "apikey", "password", "secret", "username", "user", "users",
    "email", "latitude", "longitude", "lat", "lon", "lng", "location", "address", "name", "friendly_name",
    "title", "greeting", "message", "note", "stream_source", "stream_url", "webhook_id", "target", "targets",
}

PRIVATE_KEY = re.compile(
    r"(name|greeting|title|label|message|caption|note|address|location|latitude|longitude|^lat$|^lon$|"
    r"url|link|href|token|secret|password|api_?key|user|email|phone|stream|webhook|target|image|photo|"
    r"picture|wallpaper|text_custom|custom_text)",
    re.I,
)
SAFE_VALUE = re.compile(
    r"^(#[0-9a-fA-F]{3,8}|rgba?\([\d.,\s%]+\)|hsla?\([\d.,\s%deg]+\)|-?\d+(\.\d+)?(px|%|s|ms|em|rem|vh|vw|dvh|svh)?"
    r"|[a-z0-9_-]{1,40}|[A-Z]|\d{1,2}:\d{2}(:\d{2})?)$"
)
ENTITY_ID = re.compile(r"^[a-z0-9_]+\.[a-z0-9_]+$")

FINGERPRINT_KEY = "hemma_template_fingerprint"
BUNDLE = f"custom_components/{DOMAIN}/panel/hemma-templates.json"
NATIVE_URLS = ("hemma", "hemma-native")
CHROME_PREFIXES = (
    "hemma_popup", "hemma_mobile", "hemma_badge", "hemma_room", "hemma_scene", "hemma_menu", "hemma_settings",
    "hemma_notifications", "hemma_assist", "hemma_time", "hemma_weather", "hemma_now_playing_", "hemma_shared",
)
SMART_ROW = "custom:hemma-smart-row"

REQUIRED = ("http", "frontend", "lovelace", "websocket_api", "recorder")
OPTIONAL = (
    "uix", "card_mod", "hacs", "browser_mod", "ai_task", "conversation", "assist_pipeline", "energy", "plant",
    "weather", "calendar", "camera", "plex", "spotify", "cast", "unraid", "playstation_network",
)


def _masked_entity(value: str) -> str:
    return f"{value.partition('.')[0]}.{REDACTED}"


def _scrub(value: Any, key: str = "") -> Any:
    if value is None or isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return REDACTED if key and PRIVATE_KEY.search(key) else value
    if isinstance(value, str):
        if not value:
            return value
        if "[[[" in value:
            return "<template>"
        if ENTITY_ID.match(value):
            return _masked_entity(value)
        if key and PRIVATE_KEY.search(key):
            return REDACTED
        return value if SAFE_VALUE.match(value) else REDACTED
    if isinstance(value, dict):
        return {str(k): _scrub(v, str(k)) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        out = [_scrub(v, key) for v in list(value)[:MAX_LIST]]
        if len(value) > MAX_LIST:
            out.append(f"... {len(value) - MAX_LIST} more")
        return out
    return REDACTED


def _templates_of(card: dict) -> list[str]:
    tpl = card.get("template")
    return [t for t in (tpl if isinstance(tpl, list) else [tpl]) if isinstance(t, str)]


def _is_tile(card: dict) -> bool:
    if card.get("type") != "custom:button-card":
        return False
    names = _templates_of(card)
    return bool(names) and not any(t.startswith(CHROME_PREFIXES) for t in names)


def _walk(node: Any, out: dict) -> None:
    if isinstance(node, list):
        for x in node:
            _walk(x, out)
        return
    if not isinstance(node, dict):
        return
    typ = node.get("type")
    if _is_tile(node):
        out["tiles"] += 1
        out["by_template"][_templates_of(node)[0]] += 1
        if (node.get("variables") or {}).get("enabled") is False:
            out["hidden"] += 1
    elif isinstance(typ, str):
        out["other"][typ if len(typ) <= 60 else "long"] += 1
    if typ == SMART_ROW:
        row = _count([node.get("cards")])
        out["rows"].append(row["tiles"])
        for k in ("tiles", "hidden"):
            out[k] += row[k]
        out["by_template"].update(row["by_template"])
        out["other"].update(row["other"])
        return
    for k in ("cards", "card", "sections", "elements"):
        if k in node:
            _walk(node[k], out)


def _count(nodes: list) -> dict:
    out = {"tiles": 0, "hidden": 0, "by_template": Counter(), "other": Counter(), "rows": []}
    _walk(nodes, out)
    return out


def _room_card(view: dict) -> dict | None:
    for c in view.get("cards") or []:
        if isinstance(c, dict) and "hemma_room" in _templates_of(c):
            return c
    return None


def _fingerprints(cfg: dict, shipped: dict) -> dict:
    have = cfg.get("button_card_templates") if isinstance(cfg.get("button_card_templates"), dict) else {}
    seen = cfg.get(FINGERPRINT_KEY) if isinstance(cfg.get(FINGERPRINT_KEY), dict) else {}
    hemma = [k for k in have if k.startswith("hemma_")]
    same = edited = unknown = 0
    for k in hemma:
        if k not in seen:
            unknown += 1
        elif seen[k] == hash_str(stable(have[k])):
            same += 1
        else:
            edited += 1
    return {
        "templates": len(have),
        "hemma_templates": len(hemma),
        "user_templates": len(have) - len(hemma),
        "matching_fingerprint": same,
        "edited_or_carried": edited,
        "no_fingerprint": unknown,
        "missing_shipped": sorted(k for k in shipped if k not in have)[:MAX_LIST],
        "not_shipped": len([k for k in hemma if shipped and k not in shipped]),
    }


def _summarize_dashboard(cfg: dict, shipped: dict) -> dict | None:
    text = json.dumps(cfg.get("views") or [], default=str)
    if FINGERPRINT_KEY not in cfg and '"hemma_' not in text and "custom:hemma-" not in text:
        return None
    views = [v for v in cfg.get("views") or [] if isinstance(v, dict)]
    rooms = []
    room_vars: list[dict] = []
    totals = Counter()
    others = Counter()
    for v in views:
        c = _count([v.get("cards"), v.get("sections"), v.get("badges")])
        room = _room_card(v)
        if room is not None and isinstance(room.get("variables"), dict):
            room_vars.append(room["variables"])
        rooms.append({
            "path": str(v.get("path") or ""),
            "room": room is not None,
            "view_type": v.get("type") if isinstance(v.get("type"), str) else None,
            "tiles": c["tiles"],
            "hidden_tiles": c["hidden"],
            "rows": c["rows"][:MAX_LIST] or None,
            "by_template": dict(sorted(c["by_template"].items())),
        })
        totals.update(c["by_template"])
        others.update(c["other"])
    home = next((r for r, v in zip(rooms, views) if r["path"] == "home" and _room_card(v)), None)
    home_view = next((v for v in views if v.get("path") == "home"), None)
    settings = (_room_card(home_view) or {}).get("variables") if home_view else None
    if not isinstance(settings, dict):
        settings = room_vars[0] if room_vars else {}
    drift = sorted({
        k for k in {k for rv in room_vars for k in rv}
        if len({json.dumps(rv.get(k), sort_keys=True, default=str) for rv in room_vars if rv.get(k) not in (None, "")}) > 1
    })
    return {
        "views": len(views),
        "rooms": len([r for r in rooms if r["room"]]),
        "has_home_room": home is not None,
        "tiles": sum(totals.values()),
        "tiles_by_template": dict(sorted(totals.items())),
        "card_types": sorted([t, n] for t, n in others.items()),
        "views_detail": rooms,
        "settings": _scrub(settings),
        "settings_differing_between_rooms": drift[:60],
        "root_keys": sorted(k for k in cfg if isinstance(k, str) and k != "views")[:40],
        "template_state": _fingerprints(cfg, shipped),
    }


def _read_bundle(config_dir: str) -> dict:
    try:
        with open(os.path.join(config_dir, BUNDLE), encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


async def _dashboards(hass: HomeAssistant, shipped: dict) -> dict:
    data = hass.data.get("lovelace")
    boards = getattr(data, "dashboards", None)
    if boards is None and isinstance(data, dict):
        boards = data.get("dashboards")
    out: dict[str, Any] = {"hemma": {}, "other": 0, "unreadable": 0}
    for url_path, board in list((boards or {}).items()):
        name = url_path or "lovelace"
        try:
            cfg = await asyncio.wait_for(board.async_load(False), TIMEOUT)
        except Exception:  # noqa: BLE001
            out["unreadable"] += 1
            continue
        if not isinstance(cfg, dict):
            out["other"] += 1
            continue
        try:
            summary = await hass.async_add_executor_job(_summarize_dashboard, cfg, shipped)
        except Exception as err:  # noqa: BLE001
            summary = {"error": type(err).__name__}
        if summary is None:
            out["other"] += 1
            continue
        summary["mode"] = getattr(board, "mode", None)
        out["hemma"][name] = summary
    return out


def _file_stamps(config_dir: str) -> dict:
    scripts = os.path.join(config_dir, SCRIPTS_DIR)
    panel = os.path.join(config_dir, f"custom_components/{DOMAIN}/panel")

    def stamp(path: str) -> int | None:
        try:
            return int(os.path.getmtime(path))
        except OSError:
            return None

    def count(path: str, limit: int = 5000) -> int:
        n = 0
        for _root, _dirs, files in os.walk(path):
            n += len(files)
            if n >= limit:
                break
        return n

    manifest = None
    try:
        with open(os.path.join(config_dir, f"custom_components/{DOMAIN}/manifest.json"), encoding="utf-8") as f:
            manifest = json.load(f).get("version")
    except (OSError, ValueError):
        pass
    return {
        "manifest_version_on_disk": manifest,
        "scripts": {n: stamp(os.path.join(scripts, n)) for n in (*SHARED_SCRIPTS, "hemma-theme.js")},
        "panel": {n: stamp(os.path.join(panel, n)) for n in ("hemma-panel.js", "hemma-native.js", "hemma-templates.json")},
        "font_css": stamp(os.path.join(config_dir, ASSETS_DIR, FONT_CSS)),
        "photo_files": count(os.path.join(config_dir, PHOTOS_DIR)),
        "user_asset_files": count(os.path.join(config_dir, "www", "hemma")),
        "backup_files": count(os.path.join(config_dir, "hemma_backups")),
    }


def _stamp_of(url: str) -> str | None:
    q = url.partition("?")[2]
    for part in q.split("&"):
        if part.startswith("v="):
            return part[2:]
    return None


def _resources(hass: HomeAssistant, files: dict) -> dict:
    res = _lovelace_resources(hass)
    if res is None:
        return {"available": False}
    out: dict[str, Any] = {"available": True, "writable": hasattr(res, "async_create_item"),
                           "loaded": bool(getattr(res, "loaded", True))}
    try:
        items = list(res.async_items())
    except Exception as err:  # noqa: BLE001
        return {**out, "error": type(err).__name__}
    hemma: list[dict] = []
    button_card: list[str] = []
    other = 0
    for i in items:
        url = str(i.get("url", ""))
        kind = i.get("res_type") or i.get("type")
        if url.startswith((SCRIPTS_URL_BASE + "/", ASSETS_URL_BASE + "/", "/local/hemma/")):
            hemma.append({"url": url, "type": kind})
        elif "button-card" in url:
            button_card.append(url.partition("?")[0] if "://" not in url else REDACTED)
        else:
            other += 1
    status = {}
    for n in SHARED_SCRIPTS:
        hits = [h for h in hemma if h["url"].partition("?")[0].endswith("/" + n)]
        if not hits:
            status[n] = "missing"
        elif len(hits) > 1:
            status[n] = "duplicate"
        elif not hits[0]["url"].startswith(SCRIPTS_URL_BASE + "/"):
            status[n] = "legacy_path"
        elif _stamp_of(hits[0]["url"]) != str(files.get("scripts", {}).get(n)):
            status[n] = "stale_stamp"
        else:
            status[n] = "ok"
    return {**out, "hemma": hemma, "script_status": status, "button_card": button_card, "other_count": other}


def _panels(hass: HomeAssistant) -> dict:
    panels = hass.data.get("frontend_panels") or {}
    out = {}
    for url in (PANEL_URL, LEGACY_PANEL_URL, *NATIVE_URLS):
        p = panels.get(url)
        if p is None:
            out[url] = None
            continue
        cfg = getattr(p, "config", None) or {}
        custom = cfg.get("_panel_custom") or {}
        out[url] = {
            "module_url": custom.get("module_url"),
            "in_sidebar": bool(getattr(p, "sidebar_title", None)),
            "require_admin": getattr(p, "require_admin", None),
            "native": cfg.get("hemma"),
        }
    return out


async def _native(hass: HomeAssistant) -> dict:
    data = await _load(hass)
    layout = data.get("layout") if isinstance(data.get("layout"), dict) else None
    rooms = []
    for r in (layout or {}).get("rooms") or []:
        if not isinstance(r, dict):
            continue
        tiles = [t for t in r.get("tiles") or [] if isinstance(t, dict)]
        cards = [c for c in r.get("cards") or [] if isinstance(c, dict)]
        tpl = Counter(str((c.get("tpl") or ["none"])[0]) for c in cards if isinstance(c.get("tpl"), list))
        rooms.append({
            "tiles": len(tiles),
            "tiles_by_domain": dict(sorted(Counter(str(t.get("entity", "")).partition(".")[0] for t in tiles).items())),
            "cards_by_template": dict(sorted(tpl.items())),
            "has_area": bool(r.get("area")),
            "has_image": bool(r.get("image")),
        })
    history = await _hload(hass)
    extra = await load_boards(hass)
    return {
        "dash": _scrub(data.get("dash") or {}),
        "layout_version": (layout or {}).get("version"),
        "extra_dashboards": [{"people": len(b.get("users") or []), "tiles": sum(len(r.get("tiles") or []) for r in ((await layout_data(hass, b["id"])).get("layout") or {}).get("rooms") or [])} for b in extra["boards"]],
        "devices_with_own_dashboard": len(extra["devices"]),
        "layout_keys": sorted(k for k in (layout or {}) if isinstance(k, str))[:40],
        "rooms": len(rooms),
        "rooms_detail": rooms,
        "saved_versions": len(data.get("versions") or []),
        "history_items": len(history),
        "history_pinned": len([i for i in history if isinstance(i, dict) and i.get("pinned")]),
        "history_by_dash": dict(Counter(str(i.get("dash")) for i in history if isinstance(i, dict))),
    }


def _stores(hass: HomeAssistant) -> dict:
    out: dict[str, Any] = {}
    home = hass.data.get(f"{DOMAIN}_home")
    if home is not None:
        d = getattr(home, "data", {}) or {}
        badges = d.get("status_badges") or []
        out["home"] = {
            "status_badges": len(badges),
            "badge_domains": dict(Counter(str(b.get("entity", "")).partition(".")[0] for b in badges)),
            "entity_options": len(d.get("entities") or {}),
            "entity_tap_modes": dict(Counter(str(o.get("tap")) for o in (d.get("entities") or {}).values())),
            "ai_entity": _scrub(d.get("ai_entity") or ""),
        }
    notify = hass.data.get(f"{DOMAIN}_notify")
    if notify is not None:
        out["notifications"] = {"cleared_ids": len(getattr(notify, "ids", {}) or {}),
                                "cleared_all_at": getattr(notify, "cleared_at", None) or None}
    plant = hass.data.get(f"{DOMAIN}_plant_ai")
    if plant is not None:
        plants = getattr(plant, "plants", {}) or {}
        out["plant_ai"] = {"plants": len(plants),
                           "by_status": dict(Counter(str(p.get("status")) for p in plants.values() if isinstance(p, dict)))}
    return out


def _runtime(hass: HomeAssistant) -> dict:
    keys = ("files_view", "views", "native_ws", "helpers_ws", "theme_ws", "home", "notify", "plant_ai")
    flags = {k: f"{DOMAIN}_{k}" in hass.data for k in keys}
    return {
        "registered": flags,
        "native_stamp": hass.data.get(f"{DOMAIN}_native_stamp"),
        "theme_js": hass.data.get(f"{DOMAIN}_theme_js"),
        "theme_offered": theme_offered(hass),
        "theme_default": hass.data.get("frontend_default_theme") == THEME_NAME,
        "theme_default_dark": hass.data.get("frontend_default_dark_theme") == THEME_NAME,
        "services": sorted(hass.services.async_services().get(DOMAIN, {})),
    }


def _integrations(hass: HomeAssistant) -> dict:
    loaded = hass.config.components
    return {
        "required": {d: d in loaded for d in REQUIRED},
        "optional": {d: d in loaded for d in OPTIONAL},
    }


def _helpers(hass: HomeAssistant) -> dict:
    ids = [e for d in ("input_boolean", "input_text", "input_select", "input_datetime")
           for e in hass.states.async_entity_ids(d) if e.partition(".")[2].startswith("hemma_")]
    return {"count": len(ids), "by_domain": dict(Counter(e.partition(".")[0] for e in ids))}


def _issues(hass: HomeAssistant) -> list[str]:
    return sorted(issue_id for (domain, issue_id) in ir.async_get(hass).issues if domain == DOMAIN)


async def _part(name: str, coro) -> Any:
    try:
        return await asyncio.wait_for(coro, TIMEOUT)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Hemma diagnostics: %s failed", name, exc_info=True)
        return {"error": type(err).__name__}


def _sync_part(name: str, fn, *args) -> Any:
    try:
        return fn(*args)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Hemma diagnostics: %s failed", name, exc_info=True)
        return {"error": type(err).__name__}


async def _helper_check(hass: HomeAssistant) -> dict:
    res = await _ensure(hass, dry_run=True)
    return {"missing": res.get("missing") or [], "outdated": res.get("outdated") or []}


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    """Return Hemma's diagnostics with personal data redacted."""
    config_dir = hass.config.config_dir
    files = await _part("files", hass.async_add_executor_job(_file_stamps, config_dir))
    bundle = await _part("bundle", hass.async_add_executor_job(_read_bundle, config_dir))
    shipped = bundle.get("templates") if isinstance(bundle.get("templates"), dict) else {}

    result = {
        "hemma_version": VERSION,
        "ha_version": HA_VERSION,
        "language": str(hass.config.language or "")[:10],
        "units": getattr(hass.config.units, "_name", None),
        "entry": {
            "version": entry.version,
            "minor_version": getattr(entry, "minor_version", None),
            "state": str(entry.state),
            "source": entry.source,
            "disabled_by": str(entry.disabled_by) if entry.disabled_by else None,
            "data": _scrub(dict(entry.data)),
            "options": _scrub(dict(entry.options)),
        },
        "integrations": _sync_part("integrations", _integrations, hass),
        "runtime": _sync_part("runtime", _runtime, hass),
        "panels": _sync_part("panels", _panels, hass),
        "files": files,
        "template_bundle": {"version": bundle.get("version"), "templates": len(shipped)},
        "resources": _sync_part("resources", _resources, hass, files if isinstance(files, dict) else {}),
        "stores": _sync_part("stores", _stores, hass),
        "native": await _part("native", _native(hass)),
        "dashboards": await _part("dashboards", _dashboards(hass, shipped)),
        "helpers": _sync_part("helpers", _helpers, hass),
        "helper_check": await _part("helper_check", _helper_check(hass)),
        "repair_issues": _sync_part("issues", _issues, hass),
    }
    return async_redact_data(result, TO_REDACT)

"""Release notes for Home Assistant's own updates, which only link to a blog post."""

from __future__ import annotations

import asyncio
import logging
import re
import time
from typing import Any
from urllib.parse import unquote

import voluptuous as vol
from awesomeversion import AwesomeVersion
from awesomeversion.exceptions import AwesomeVersionException

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers.aiohttp_client import async_get_clientsession

_LOGGER = logging.getLogger(__name__)

DATA_KEY = "hemma_update_notes"
REPOS = {
    "Home Assistant Core": "home-assistant/core",
    "Home Assistant Supervisor": "home-assistant/supervisor",
    "Home Assistant Operating System": "home-assistant/operating-system",
}
_GITHUB = re.compile(r"^https://github\.com/([\w.-]+/[\w.-]+)(?:/releases(?:/(?:tag/([^/?#]+)|latest))?)?/?$")
KEEP_S = 3600
RETRY_S = 300
MAX_CHARS = 40000

_DOCS = re.compile(r"\[([a-z0-9_]+) docs\]")
_CORE_TAIL = re.compile(r"\s*\((?:\[[a-z0-9_]+ docs\](?:\([^)]*\))?[\s,]*)+\)|\s*\(dependency\)|\s*\(\[?@[^)]*\)")
_LINK_REF = re.compile(r"^\[[^\]\n]+\]:\s*\S+\s*$", re.M)
_CREDIT = re.compile(
    r"\s*@\[[^\]]+\[bot\]\]\([^)]*\)|\s*\((?:#\d+(?:,\s*)?)+\)|(?<=[-*] )#\d+\s+"
    r"|(?:,?\s+@(?:\w[\w-]*)(?:\[bot\])?)+;?[ \t]*$",
    re.M,
)
_EMOJI = re.compile(r":[a-z_]+:\s*")
_ALERT = re.compile(r"^>\s*\[!(\w+)\]\s*$", re.M)
_DETAILS = re.compile(r"</?details>|<summary>.*?</summary>", re.S)
_COMMENT = re.compile(r"<!--.*?-->", re.S)
_DEPS = re.compile(r"^#+\s*(?:dependency updates|dependencies)\s*$.*?(?=^#+\s|\Z)", re.M | re.S | re.I)


def _version(value: Any) -> AwesomeVersion | None:
    try:
        v = AwesomeVersion(str(value or ""))
        return v if v.valid else None
    except AwesomeVersionException:
        return None


def github(url: Any) -> tuple[str, str] | None:
    """The repository, and the release tag if there is one, of a GitHub release link."""
    m = _GITHUB.match(str(url or ""))
    return (m[1], unquote(m[2] or "")) if m else None


def between(releases: list[dict], installed: Any, latest: Any, tagged: str = "") -> list[dict]:
    """The releases after `installed` up to `latest`, newest first."""
    names = {str(latest), f"v{latest}", tagged} - {""}
    to, since = _version(latest), _version(installed)
    out = []
    for r in releases:
        tag = str(r.get("tag_name") or "")
        v = _version(tag)
        if v is None or r.get("draft") or (r.get("prerelease") and tag not in names):
            continue
        try:
            if tag not in names and (to is None or since is None or v > to or v <= since):
                continue
        except AwesomeVersionException:
            continue
        out.append((v, r))
    out.sort(key=lambda x: x[0], reverse=True)
    return [r for _, r in out]


def tidy(text: Any) -> str:
    s = _COMMENT.sub("", str(text or "").replace("\r\n", "\n"))
    s = _DETAILS.sub("", _EMOJI.sub("", _LINK_REF.sub("", s)))
    s = _DEPS.sub("", _ALERT.sub("", s))
    s = _CREDIT.sub("", _CORE_TAIL.sub("", s))
    s = re.sub(r"^#+\s*changes[ \t]*$", "", s, flags=re.M | re.I)
    s = re.sub(r"^#+[ \t]+", "#### ", s, flags=re.M)
    return re.sub(r"\n{3,}", "\n\n", s).strip()


def compose(releases: list[dict], domains: set[str], core: bool = True) -> dict[str, str]:
    """Notes as Markdown: `mine` names an integration in use, `more` is the rest under each version."""
    mine: list[str] = []
    more: list[str] = []
    for r in releases:
        rest = []
        for line in str(r.get("body") or "").replace("\r\n", "\n").split("\n"):
            if core and re.match(r"[-*] (?:Bump \S+ |(?:Bump|Update|Upgrade) \S+ (?:from \S+ )?to v?\d)", line.lstrip()):
                continue
            found = set(_DOCS.findall(line)) if line.lstrip().startswith(("- ", "* ")) else set()
            if found & domains:
                mine.append(tidy(line))
            elif "(dependency)" not in line:
                rest.append(line)
        body = tidy("\n".join(rest))
        if body:
            more.append(f"### {r.get('tag_name')}\n\n{body}" if len(releases) > 1 else body)
    return {"mine": "\n".join(x for x in mine if x)[:MAX_CHARS], "more": "\n\n".join(more)[:MAX_CHARS]}


async def _releases(hass: HomeAssistant, repo: str) -> list[dict]:
    store = hass.data.setdefault(DATA_KEY, {"lock": asyncio.Lock(), "repos": {}})
    async with store["lock"]:
        at, rows = store["repos"].get(repo, (0.0, []))
        if time.monotonic() - at < (KEEP_S if rows else RETRY_S) and at:
            return rows
        try:
            async with asyncio.timeout(20):
                resp = await async_get_clientsession(hass).get(
                    f"https://api.github.com/repos/{repo}/releases",
                    params={"per_page": "40"},
                    headers={"Accept": "application/vnd.github+json"},
                )
                resp.raise_for_status()
                data = await resp.json()
            keep = ("tag_name", "body", "draft", "prerelease", "html_url")
            rows = [{k: r.get(k) for k in keep} for r in data if isinstance(r, dict)]
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Release notes for %s not available: %s", repo, err)
        store["repos"][repo] = (time.monotonic(), rows)
        return rows


@websocket_api.websocket_command(
    {vol.Required("type"): "hemma/updates/notes", vol.Required("entity_id"): vol.All(str, vol.Match(r"^update\.[a-z0-9_]+$"))}
)
@websocket_api.async_response
async def ws_notes(hass: HomeAssistant, connection, msg: dict) -> None:
    entity_id = msg["entity_id"]
    if not connection.user.permissions.check_entity(entity_id, POLICY_READ):
        raise Unauthorized(entity_id=entity_id)
    state = hass.states.get(entity_id)
    core = REPOS.get(str(state.attributes.get("title") or "")) if state else None
    link = github(state.attributes.get("release_url")) if state else None
    if not (core or link):
        connection.send_result(msg["id"], {"mine": "", "more": "", "url": None})
        return
    a = state.attributes
    repo, tagged = (core, "") if core else link
    rows = between(await _releases(hass, repo), a.get("installed_version"), a.get("latest_version"), tagged)
    domains = {e.domain for e in hass.config_entries.async_entries()} | set(hass.config.components)
    out: dict[str, Any] = compose(rows, domains if core else set(), bool(core))
    out["url"] = rows[0].get("html_url") if rows else None
    connection.send_result(msg["id"], out)


@websocket_api.websocket_command({vol.Required("type"): "hemma/updates/running"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_running(hass: HomeAssistant, connection, msg: dict) -> None:
    """What the version of Home Assistant that is running now brought."""
    rows = [r for r in await _releases(hass, REPOS["Home Assistant Core"]) if r.get("tag_name") == HA_VERSION][:1]
    out: dict[str, Any] = compose(rows, {e.domain for e in hass.config_entries.async_entries()} | set(hass.config.components))
    out["url"] = rows[0].get("html_url") if rows else None
    connection.send_result(msg["id"], out)


async def async_setup_update_notes(hass: HomeAssistant) -> None:
    if DATA_KEY + "_ws" in hass.data:
        return
    hass.data[DATA_KEY + "_ws"] = True
    websocket_api.async_register_command(hass, ws_notes)
    websocket_api.async_register_command(hass, ws_running)

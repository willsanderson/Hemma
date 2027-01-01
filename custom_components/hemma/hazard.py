"""Smoke, gas, CO, water, tamper and alarm-panel episodes: kept for the bell, pushed to chosen phones (tamper as a normal alert)."""

from __future__ import annotations

import re
import time
from datetime import datetime
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.const import EVENT_STATE_CHANGED
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

STORE_KEY = f"{DOMAIN}.hazard"
DATA_KEY = f"{DOMAIN}_hazard"
CLASSES = {"smoke", "gas", "carbon_monoxide", "moisture", "safety", "tamper"}
CLEAR_AFTER = 60
KEEP_DAYS = 30
MAX_ENDED = 100
REPEAT_EVERY = 120
REPEAT_MAX = 30
ACK = "HEMMA_HAZARD_ACK"
ACK_EVENT = "mobile_app_notification_action"

TEXT = {
    "en": {"smoke": ("Smoke detected", "Smoke cleared"), "gas": ("Gas detected", "Gas cleared"),
           "carbon_monoxide": ("Carbon monoxide detected", "Carbon monoxide cleared"), "moisture": ("Water detected", "Water cleared"),
           "safety": ("Safety alert", "Safety alert cleared"), "alarm": ("Alarm triggered", "Alarm ended"),
           "tamper": ("Tampering detected", "Tampering ended"), "span": "{a} to {b}", "seen": "Seen", "test": ("Hemma test alert", "This is how a smoke or leak alarm will arrive.")},
    "sv": {"smoke": ("Rök upptäckt", "Röken har försvunnit"), "gas": ("Gas upptäckt", "Gasen har försvunnit"),
           "carbon_monoxide": ("Kolmonoxid upptäckt", "Kolmonoxiden har försvunnit"), "moisture": ("Vatten upptäckt", "Vattnet är borta"),
           "safety": ("Säkerhetslarm", "Säkerhetslarmet är över"), "alarm": ("Larmet har utlösts", "Larmet är över"),
           "tamper": ("Manipulation upptäckt", "Manipulationen är över"), "span": "{a} till {b}", "seen": "Sett", "test": ("Hemma testlarm", "Så här kommer ett rök- eller läckagelarm fram.")},
    "de": {"smoke": ("Rauch erkannt", "Rauch vorbei"), "gas": ("Gas erkannt", "Gas vorbei"),
           "carbon_monoxide": ("Kohlenmonoxid erkannt", "Kohlenmonoxid vorbei"), "moisture": ("Wasser erkannt", "Wasser vorbei"),
           "safety": ("Sicherheitsalarm", "Sicherheitsalarm vorbei"), "alarm": ("Alarm ausgelöst", "Alarm beendet"),
           "tamper": ("Manipulation erkannt", "Manipulation vorbei"), "span": "{a} bis {b}", "seen": "Gesehen", "test": ("Hemma Testalarm", "So kommt ein Rauch- oder Wasseralarm an.")},
    "fr": {"smoke": ("Fumée détectée", "Fumée dissipée"), "gas": ("Gaz détecté", "Gaz dissipé"),
           "carbon_monoxide": ("Monoxyde de carbone détecté", "Monoxyde de carbone dissipé"), "moisture": ("Eau détectée", "Eau disparue"),
           "safety": ("Alerte de sécurité", "Alerte de sécurité terminée"), "alarm": ("Alarme déclenchée", "Alarme terminée"),
           "tamper": ("Tentative de manipulation détectée", "Manipulation terminée"), "span": "{a} à {b}", "seen": "Vu", "test": ("Alerte de test Hemma", "Voici comment arrivera une alarme fumée ou fuite.")},
    "zh-Hans": {"smoke": ("检测到烟雾", "烟雾已消除"), "gas": ("检测到燃气", "燃气已消除"),
                "carbon_monoxide": ("检测到一氧化碳", "一氧化碳已消除"), "moisture": ("检测到漏水", "漏水已消除"),
                "safety": ("安全警报", "安全警报已解除"), "alarm": ("警报已触发", "警报已结束"),
                "tamper": ("检测到拆动", "拆动已结束"), "span": "{a} 至 {b}", "seen": "已知晓", "test": ("Hemma 测试警报", "烟雾或漏水警报会这样送达。")},
    "es": {"smoke": ("Humo detectado", "Ya no hay humo"), "gas": ("Gas detectado", "Ya no hay gas"),
           "carbon_monoxide": ("Monóxido de carbono detectado", "Ya no hay monóxido de carbono"), "moisture": ("Agua detectada", "Ya no hay agua"),
           "safety": ("Alerta de seguridad", "Alerta de seguridad finalizada"), "alarm": ("Alarma activada", "Alarma finalizada"),
           "tamper": ("Manipulación detectada", "Manipulación finalizada"), "span": "de {a} a {b}", "seen": "Visto",
           "test": ("Alerta de prueba de Hemma", "Así llegará una alarma de humo o fuga.")},
    "eu": {"smoke": ("Kea detektatu da", "Kerik ez jada"), "gas": ("Gasa detektatu da", "Gasik ez jada"),
           "carbon_monoxide": ("Karbono monoxidoa detektatu da", "Karbono monoxidorik ez jada"), "moisture": ("Ura detektatu da", "Urik ez jada"),
           "safety": ("Segurtasun-alerta", "Segurtasun-alerta amaituta"), "alarm": ("Alarma aktibatu da", "Alarma amaituta"),
           "tamper": ("Manipulazioa detektatu da", "Manipulazioa amaituta"), "span": "{a}–{b}", "seen": "Ikusita",
           "test": ("Hemmaren proba-alerta", "Horrela iritsiko da ke- edo ihes-alarma bat.")},
}


def _text(hass: HomeAssistant) -> dict[str, Any]:
    lang = hass.config.language or "en"
    return TEXT.get(lang) or TEXT.get(lang.split("-")[0]) or TEXT["en"]


def _kind(state) -> str | None:
    if state is None:
        return None
    domain = state.entity_id.split(".")[0]
    if domain == "alarm_control_panel":
        return "alarm"
    if domain == "binary_sensor" and state.attributes.get("device_class") in CLASSES:
        return state.attributes["device_class"]
    return None


def _active(state) -> bool | None:
    if state is None or state.state in ("unavailable", "unknown"):
        return None
    if state.entity_id.startswith("alarm_control_panel."):
        return state.state == "triggered"
    return state.state == "on"


class HazardWatch:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(hass, 1, STORE_KEY)
        self.phones: list[str] = []
        self.repeat: bool = False
        self.last: dict[str, bool] = {}
        self.open: dict[str, dict[str, Any]] = {}
        self.ended: list[dict[str, Any]] = []
        self._clear: dict[str, Any] = {}
        self._repeat: dict[str, Any] = {}
        self._subs: set = set()

    async def async_load(self) -> None:
        data = await self._store.async_load() or {}
        self.phones = list(data.get("phones") or [])
        self.repeat = bool(data.get("repeat"))
        self.last = dict(data.get("last") or {})
        self.open = dict(data.get("open") or {})
        self.ended = list(data.get("ended") or [])
        self._trim()

    def _save(self) -> None:
        self._store.async_delay_save(lambda: {"phones": self.phones, "repeat": self.repeat, "last": self.last, "open": self.open, "ended": self.ended}, 1)

    def _trim(self) -> None:
        horizon = time.time() * 1000 - KEEP_DAYS * 864e5
        self.ended = [e for e in self.ended if e.get("end", 0) >= horizon][-MAX_ENDED:]

    def snapshot(self) -> dict[str, Any]:
        return {"open": self.open, "ended": self.ended}

    def _changed(self) -> None:
        self._save()
        for send in list(self._subs):
            send()

    @callback
    def subscribe(self, send) -> callback:
        self._subs.add(send)

        @callback
        def _unsub() -> None:
            self._subs.discard(send)

        return _unsub

    def _where(self, entity_id: str, state) -> str:
        ent = er.async_get(self.hass).async_get(entity_id)
        area_id = ent.area_id if ent else None
        if not area_id and ent and ent.device_id:
            dev = dr.async_get(self.hass).async_get(ent.device_id)
            area_id = dev.area_id if dev else None
        area = ar.async_get(self.hass).async_get_area(area_id) if area_id else None
        return area.name if area else str(state.attributes.get("friendly_name") or entity_id)

    def _clock(self, ms: float) -> str:
        t = dt_util.as_local(datetime.fromtimestamp(ms / 1000, tz=dt_util.UTC))
        if (self.hass.config.language or "en").split("-")[0] == "en":
            return t.strftime("%I:%M %p").lstrip("0")
        return t.strftime("%H:%M")

    def _alert_text(self, kind: str, room: str, name: str) -> str:
        return f"{_text(self.hass)[kind][0]}: {name if kind == 'tamper' else room}"

    @callback
    def _cancel_repeat(self, entity_id: str) -> None:
        unsub = self._repeat.pop(entity_id, None)
        if unsub:
            unsub()

    def _schedule_repeat(self, entity_id: str, start: float) -> None:
        self._cancel_repeat(entity_id)

        @callback
        def _later(_now) -> None:
            self._repeat.pop(entity_id, None)
            if self._tick(entity_id, start):
                self._schedule_repeat(entity_id, start)

        self._repeat[entity_id] = async_call_later(self.hass, REPEAT_EVERY, _later)

    @callback
    def _alert(self, entity_id: str, ep: dict[str, Any]) -> None:
        critical = ep["kind"] != "tamper"
        ack = f"{ACK}::{entity_id}::{int(ep['start'])}" if critical and self.repeat else None
        ep["alerted"] = True
        self.hass.async_create_task(self._push(entity_id, self._alert_text(ep["kind"], ep["room"], ep["name"]), critical, ack))

    @callback
    def _tick(self, entity_id: str, start: float) -> bool:
        ep = self.open.get(entity_id)
        if (
            not self.repeat
            or ep is None
            or ep.get("start") != start
            or ep.get("acked")
            or ep.get("repeats", 0) >= REPEAT_MAX
        ):
            return False
        if self.last.get(entity_id) is True and self.hass.states.get(entity_id) is not None:
            self._alert(entity_id, ep)
            ep["repeats"] = ep.get("repeats", 0) + 1
            self._save()
        return True

    @callback
    def resume(self) -> None:
        if not self.repeat:
            return
        for entity_id, ep in self.open.items():
            # A sensor that was already on when Hemma first saw it never sent an alert, so there is nothing to repeat.
            if ep.get("alerted") and ep.get("kind") != "tamper" and not ep.get("acked"):
                self._schedule_repeat(entity_id, ep["start"])

    @callback
    def on_ack(self, event: Event) -> None:
        try:
            action = event.data.get("action")
            if not isinstance(action, str):
                return
            parts = action.split("::")
            if len(parts) != 3 or parts[0] != ACK:
                return
            entity_id, start = parts[1], int(parts[2])
            ep = self.open.get(entity_id)
            if not ep or int(ep["start"]) != start or ep.get("acked"):
                return
            ep["acked"] = time.time() * 1000
            self._cancel_repeat(entity_id)
            self._changed()
            self.hass.async_create_task(self._push(entity_id, f"{self._alert_text(ep['kind'], ep['room'], ep['name'])} · {_text(self.hass)['seen']}", False))
        except Exception:  # noqa: BLE001 - a malformed notification action must never break the bus
            return

    async def _push(self, entity_id: str, message: str, critical: bool, ack: str | None = None) -> None:
        tag = "hemma-hazard-" + entity_id.replace(".", "-")
        data: dict[str, Any] = {"tag": tag, "url": "/hemma/home", "clickAction": "/hemma/home", "ttl": 0, "priority": "high"}
        if critical:
            data["push"] = {"sound": {"name": "default", "critical": 1, "volume": 1.0}, "interruption-level": "critical"}
            data["channel"] = "alarm_stream"
        else:
            data["push"] = {"interruption-level": "active"}
        if ack:
            data["actions"] = [{"action": ack, "title": _text(self.hass)["seen"]}]
        for svc in self.phones:
            if self.hass.services.has_service("notify", svc):
                try:
                    await self.hass.services.async_call("notify", svc, {"message": message, "data": data}, blocking=False)
                except Exception:  # noqa: BLE001 - one phone failing must not stop the others
                    continue

    @callback
    def on_state(self, event: Event) -> None:
        entity_id = event.data["entity_id"]
        new, old = event.data.get("new_state"), event.data.get("old_state")
        kind = _kind(new) or _kind(old)
        if not kind:
            return
        now_on = _active(new)
        if now_on is None:
            return
        was_on = _active(old)
        if was_on is None:
            was_on = self.last.get(entity_id)
        self.last[entity_id] = now_on
        if now_on and not was_on:
            pending = self._clear.pop(entity_id, None)
            if pending:
                pending()
            # Only a retrigger inside the clear window belongs to the same episode; one left open by a restart must not mute a new alert.
            if pending and entity_id in self.open:
                self._save()
                return
            start = time.time() * 1000
            where = self._where(entity_id, new)
            name = str(new.attributes.get("friendly_name") or entity_id)
            if kind == "tamper":
                name = re.sub(r"\s+tamper(ing)?( detection| alarm)?$", "", name, flags=re.I)
            self.open[entity_id] = {"kind": kind, "start": start, "room": where, "name": name}
            self._changed()
            if old is not None or was_on is False:
                self._alert(entity_id, self.open[entity_id])
                if kind != "tamper" and self.repeat:
                    self._schedule_repeat(entity_id, start)
        elif not now_on and entity_id in self.open and entity_id not in self._clear:
            # Not tied to was_on: a restart inside the clear window loses the timer after "off" was already stored.
            off_at = time.time() * 1000

            @callback
            def _close(_now) -> None:
                self._clear.pop(entity_id, None)
                self._cancel_repeat(entity_id)
                ep = self.open.pop(entity_id, None)
                if not ep:
                    return
                ep = dict(ep, end=off_at, entity=entity_id, id=f"{entity_id}@{int(ep['start'])}")
                self.ended.append(ep)
                self._trim()
                self._changed()
                tx = _text(self.hass)
                span = tx["span"].format(a=self._clock(ep["start"]), b=self._clock(off_at))
                self.hass.async_create_task(self._push(entity_id, f"{tx[ep['kind']][1]}: {ep["name"] if ep["kind"] == "tamper" else ep["room"]}, {span}", False))

            self._clear[entity_id] = async_call_later(self.hass, CLEAR_AFTER, _close)
        else:
            self._save()

    def phone_list(self) -> list[dict[str, str]]:
        out = []
        for entry in self.hass.config_entries.async_entries("mobile_app"):
            name = str(entry.data.get("device_name") or entry.title or "")
            svc = "mobile_app_" + _slug(name)
            if self.hass.services.has_service("notify", svc):
                out.append({"service": svc, "name": name})
        return sorted(out, key=lambda p: p["name"].lower())


def _slug(name: str) -> str:
    from homeassistant.util import slugify

    return slugify(name)


@websocket_api.websocket_command({vol.Required("type"): "hemma/hazard/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection, msg: dict) -> None:
    watch: HazardWatch = hass.data[DATA_KEY]
    msg_id = msg["id"]

    @callback
    def _send() -> None:
        connection.send_message(websocket_api.event_message(msg_id, watch.snapshot()))

    connection.subscriptions[msg_id] = watch.subscribe(_send)
    connection.send_result(msg_id)
    _send()


@websocket_api.websocket_command({vol.Required("type"): "hemma/hazard/get"})
@websocket_api.require_admin
@callback
def ws_get(hass: HomeAssistant, connection, msg: dict) -> None:
    watch: HazardWatch = hass.data[DATA_KEY]
    connection.send_result(msg["id"], {"phones": watch.phone_list(), "selected": watch.phones, "repeat": watch.repeat})


@websocket_api.websocket_command({vol.Required("type"): "hemma/hazard/set", vol.Required("phones"): [str], vol.Optional("repeat"): bool})
@websocket_api.require_admin
@callback
def ws_set(hass: HomeAssistant, connection, msg: dict) -> None:
    watch: HazardWatch = hass.data[DATA_KEY]
    watch.phones = [p for p in msg["phones"] if p.startswith("mobile_app_")]
    if "repeat" in msg:
        watch.repeat = msg["repeat"]
        if watch.repeat:
            watch.resume()
        else:
            for entity_id in list(watch._repeat):
                watch._cancel_repeat(entity_id)
    watch._save()
    connection.send_result(msg["id"], {"selected": watch.phones, "repeat": watch.repeat})


@websocket_api.websocket_command({vol.Required("type"): "hemma/hazard/test", vol.Required("phones"): [str]})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_test(hass: HomeAssistant, connection, msg: dict) -> None:
    title, body = _text(hass)["test"]
    data = {"tag": "hemma-hazard-test", "url": "/hemma/home", "clickAction": "/hemma/home", "ttl": 0, "priority": "high",
            "channel": "alarm_stream", "push": {"sound": {"name": "default", "critical": 1, "volume": 0.3}, "interruption-level": "critical"}}
    sent = []
    for svc in msg["phones"]:
        if svc.startswith("mobile_app_") and hass.services.has_service("notify", svc):
            await hass.services.async_call("notify", svc, {"title": title, "message": body, "data": data}, blocking=True)
            sent.append(svc)
    connection.send_result(msg["id"], {"sent": sent})


async def async_setup_hazard(hass: HomeAssistant) -> None:
    if DATA_KEY in hass.data:
        return
    watch = HazardWatch(hass)
    await watch.async_load()
    hass.data[DATA_KEY] = watch
    hass.bus.async_listen(EVENT_STATE_CHANGED, watch.on_state)
    hass.bus.async_listen(ACK_EVENT, watch.on_ack)
    watch.resume()
    for cmd in (ws_subscribe, ws_get, ws_set, ws_test):
        websocket_api.async_register_command(hass, cmd)

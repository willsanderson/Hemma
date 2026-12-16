import copy
import json
import os
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "custom_components"))
from hemma import layout as L  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SHIP = json.load(open(os.path.join(HERE, "..", "custom_components", "hemma", "panel", "hemma-templates.json")))["templates"]
rows = []


def ids_of(lay):
    return sorted(t["id"] for t in [*lay["home"]["tiles"], *[x for r in lay["rooms"] for x in r["tiles"]]])


def flow(D, M):
    try:
        lay, notes = L.from_dashboards(copy.deepcopy(D), copy.deepcopy(M) if M else None, None, SHIP)
    except Exception as e:  # noqa: BLE001
        return "CRASH convert", repr(e)[:160]
    try:
        L.validate(lay)
    except L.LayoutError as e:
        return "INVALID", str(e)[:160]
    try:
        same = L._check(lay, D, M)
    except Exception as e:  # noqa: BLE001
        return "CRASH check", repr(e)[:160]
    if not all(same.values()):
        return "fallback", json.dumps(same)
    try:
        dt = {**SHIP, **((lay.get("desktop") or {}).get("templates") or {})}
        mt = {**SHIP, **((lay.get("phone") or {}).get("templates") or {})} if lay.get("phone") else None
        sd, sm = L.to_dashboards(lay, dt, mt, ids=True)
        lay2, _ = L.from_dashboards(sd, sm, lay, SHIP)
        L.validate(lay2)
        ok2 = all(L._check(lay2, sd, sm).values())
        keep = ids_of(lay2) == ids_of(lay)
    except Exception as e:  # noqa: BLE001
        return "CRASH resave", repr(e)[:160]
    if not ok2:
        return "fallback on 2nd save", ""
    if not keep:
        return "IDS CHANGED", f"{len(ids_of(lay))} -> {len(ids_of(lay2))}"
    return "ok", f"{len(ids_of(lay))} tiles, {len(json.dumps(lay)) // 1024} KB"


def case(group, name, D, M):
    t = time.time()
    res, info = flow(D, M)
    rows.append((group, name, res, info, round((time.time() - t) * 1000)))


def views(D):
    return D["views"]


def room_row(v):
    return L._row_of(v)


def mob_kids(M):
    return L._row_of(M["views"][0])["cards"]


def btn(t, **k):
    return dict({"type": "custom:button-card", "template": t}, **k)


def mutations(D0, M0):
    out = []

    def m(name, fn):
        D, M = copy.deepcopy(D0), copy.deepcopy(M0)
        r = fn(D, M)
        if isinstance(r, tuple) and len(r) == 2 and isinstance(r[0], dict):
            D, M = r
        out.append((name, D, M))

    def first_room(D):
        return next(v for v in views(D) if v.get("path") != "home")

    m("unchanged", lambda D, M: None)
    m("phone dashboard missing", lambda D, M: (D, None))
    m("third-party card in a room", lambda D, M: room_row(first_room(D))["cards"].append({"type": "custom:mushroom-light-card", "entity": "light.x"}))
    m("vertical-stack in a room", lambda D, M: room_row(first_room(D))["cards"].append({"type": "vertical-stack", "cards": [btn("hemma_light", entity="light.a"), btn("hemma_light", entity="light.b")]}))
    m("conditional card in a room", lambda D, M: room_row(first_room(D))["cards"].append({"type": "conditional", "conditions": [{"condition": "state", "entity": "sun.sun", "state": "above_horizon"}], "card": btn("hemma_light", entity="light.c")}))
    m("tile with card_mod, uix and visibility", lambda D, M: room_row(first_room(D))["cards"].append(btn("hemma_light", entity="light.d", card_mod={"style": "ha-card{color:red}"}, uix={"style": "x"}, visibility=[{"condition": "user", "users": ["abc"]}])))
    m("same entity twice in one room", lambda D, M: room_row(first_room(D))["cards"].extend([btn("hemma_light", entity="light.twin"), btn("hemma_light", entity="light.twin")]))
    m("room emptied", lambda D, M: room_row(first_room(D)).__setitem__("cards", []))

    def add_rooms(D, M, names):
        tpl = copy.deepcopy(first_room(D))
        for i, nm in enumerate(names):
            v = copy.deepcopy(tpl)
            v["path"] = v["title"] = f"room-x{i}"
            v["cards"][0]["name"] = nm
            room_row(v)["cards"] = [btn("hemma_light", entity=f"light.x{i}_{j}", name=f"Lamp {j}") for j in range(3)]
            D["views"].append(v)
            k = mob_kids(M) if M else None
            if k is not None:
                k += [btn("hemma_mobile_header", name=nm), {"type": "custom:hemma-smart-row", "cards": copy.deepcopy(room_row(v)["cards"])}]

    m("Cyrillic, Greek, Swedish, emoji room names", lambda D, M: add_rooms(D, M, ["Гостиная", "Σαλόνι", "Kök & Vardagsrum", "🛋 Lounge"]))
    m("two rooms with the same name", lambda D, M: add_rooms(D, M, ["Bedroom", "Bedroom"]))
    m("very long room and tile names", lambda D, M: add_rooms(D, M, ["R" * 300]))
    m("extra non-Hemma view", lambda D, M: D["views"].append({"title": "Energy", "path": "energy", "type": "masonry", "cards": [{"type": "energy-distribution"}]}))
    m("subview", lambda D, M: D["views"].append({"title": "Sub", "path": "sub", "subview": True, "cards": [{"type": "markdown", "content": "x"}]}))
    m("views reordered, home not first", lambda D, M: D["views"].append(D["views"].pop(0)))
    m("duplicate view path", lambda D, M: D["views"].append(copy.deepcopy(first_room(D))))
    m("unknown top-level keys", lambda D, M: D.update(title="My Home", background="var(--x)"))
    m("custom template override", lambda D, M: D["button_card_templates"].__setitem__("hemma_light", {"styles": {"card": [{"color": "red"}]}}))
    m("user's own template", lambda D, M: D["button_card_templates"].__setitem__("my_tile", {"template": "hemma_light"}))
    m("template removed", lambda D, M: D["button_card_templates"].pop(next(iter(D["button_card_templates"]))))
    m("no fingerprint", lambda D, M: D.pop("hemma_template_fingerprint", None))
    if M0:
        m("phone: Favorites section removed", lambda D, M: _drop_section(M, "Favorites"))
        m("phone: Scenes section removed", lambda D, M: _drop_section(M, "Scenes"))
        m("phone: raw card between sections", lambda D, M: mob_kids(M).insert(len(mob_kids(M)) - 2, {"type": "markdown", "content": "hi"}))
        m("phone: card before everything", lambda D, M: mob_kids(M).insert(0, {"type": "markdown", "content": "top"}))
        m("phone: header with no row at the end", lambda D, M: mob_kids(M).append(btn("hemma_mobile_header", name="Empty")))
        m("phone: two headers in a row", lambda D, M: mob_kids(M).insert(len(mob_kids(M)) - 2, btn("hemma_mobile_header", name="Lonely")))
        m("phone: sections reversed", lambda D, M: _reverse_sections(M))
        m("phone: second view", lambda D, M: M["views"].append({"path": "more", "cards": [{"type": "markdown"}]}))
        m("phone: tile only on the phone", lambda D, M: _last_row(M)["cards"].append(btn("hemma_light", entity="light.phoneonly")))
        m("phone: room section with no desktop room", lambda D, M: mob_kids(M).extend([btn("hemma_mobile_header", name="Garage"), {"type": "custom:hemma-smart-row", "cards": [btn("hemma_light", entity="light.garage")]}]))
        m("phone: view has no smart-row", lambda D, M: M["views"][0].__setitem__("cards", [{"type": "markdown"}]))
    return out


def _drop_section(M, name):
    k = mob_kids(M)
    for i, c in enumerate(k):
        if c.get("template") == "hemma_mobile_header" and c.get("name") == name:
            del k[i:i + 2]
            return


def _reverse_sections(M):
    k = mob_kids(M)
    i = next(i for i, c in enumerate(k) if c.get("template") == "hemma_mobile_header")
    pairs = [k[j:j + 2] for j in range(i, len(k), 2)]
    k[i:] = [c for p in reversed(pairs) for c in p]


def _last_row(M):
    return [c for c in mob_kids(M) if c.get("type") == "custom:hemma-smart-row"][-1]


def big_home(D0, M0, rooms, per):
    D, M = copy.deepcopy(D0), copy.deepcopy(M0)
    tpl = copy.deepcopy(next(v for v in D["views"] if v.get("path") != "home"))
    k = mob_kids(M)
    for i in range(rooms):
        v = copy.deepcopy(tpl)
        v["path"] = v["title"] = f"big-{i}"
        v["cards"][0]["name"] = f"Room {i}"
        tiles = [btn(["hemma_light", "hemma_fan", "hemma_lock", "hemma_thermostat"][j % 4], entity=f"light.big_{i}_{j}", name=f"Device {i}.{j}", variables={"x": "y" * 40}) for j in range(per)]
        room_row(v)["cards"] = tiles
        D["views"].append(v)
        k += [btn("hemma_mobile_header", name=f"Room {i}"), {"type": "custom:hemma-smart-row", "cards": copy.deepcopy(tiles)}]
    return D, M


sets = []
clean = sys.argv[1] if len(sys.argv) > 1 else None
if clean and os.path.exists(clean):
    CD, CM = json.load(open(clean))
    sets.append(("fresh install", CD, CM))
real = "/Volumes/config/.storage/lovelace.hemma_dashboard"
if os.path.exists(real):
    RD = json.load(open(real))["data"]["config"]
    RM = json.load(open(real + "_mobile"))["data"]["config"]
    sets.append(("Will's install", RD, RM))

for group, D0, M0 in sets:
    for name, D, M in mutations(D0, M0):
        case(group, name, D, M)
if sets:
    g, D0, M0 = sets[0]
    for r, p in ((20, 10), (40, 12), (80, 15)):
        D, M = big_home(D0, M0, r, p)
        case(g, f"big home: {r} rooms x {p} tiles", D, M)

w = max(len(r[1]) for r in rows)
for g, n, res, info, ms in rows:
    print(f"{g:15} {n:{w}}  {res:22} {ms:5}ms  {info}")
bad = [r for r in rows if r[2].startswith(("CRASH", "INVALID", "IDS"))]
fb = [r for r in rows if r[2].startswith("fallback")]
print(f"\n{len(rows)} cases: {len(rows) - len(bad) - len(fb)} stored exactly, {len(fb)} fall back to the dashboards, {len(bad)} broken")
sys.exit(1 if bad else 0)

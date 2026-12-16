import asyncio
import json
import os
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "custom_components"))
from hemma import layout as L  # noqa: E402

fails = []


def check(name, cond):
    print(("ok    " if cond else "FAIL  ") + name)
    if not cond:
        fails.append(name)


def raises(fn, code):
    try:
        fn()
    except L.LayoutError as e:
        return e.code == code
    return False


def sample():
    return {
        "rooms": [
            {"id": "r_living", "name": "Living Room", "light_group": "light.living_room",
             "tiles": [{"id": "t_lock", "template": "hemma_lock", "entity": "lock.front_door", "name": "Front Door"},
                       {"id": "t_lights", "template": "hemma_light", "entity": "light.living_room"}]},
            {"id": "r_kitchen", "name": "Kitchen", "tiles": []},
        ],
        "home": {"tiles": [{"id": "t_doors", "template": ["hemma_lock", "hemma_popup_lock"], "entity": "lock.front_door", "name": "Doors"}]},
        "favorites": ["t_doors", "t_lock"],
        "settings": {"style": "glass"},
    }


check("valid layout passes", L.validate(sample()) is not None)
d = sample(); d["rooms"][1]["id"] = "r_living"
check("duplicate room id rejected", raises(lambda: L.validate(d), "invalid"))
d = sample(); d["home"]["tiles"][0]["id"] = "t_lock"
check("tile id shared by a room and home rejected", raises(lambda: L.validate(d), "invalid"))
d = sample(); d["rooms"][0]["tiles"][0]["id"] = "bad id!"
check("tile id with spaces rejected", raises(lambda: L.validate(d), "invalid"))
d = sample(); del d["rooms"][0]["tiles"][0]["id"]
check("tile without id rejected", raises(lambda: L.validate(d), "invalid"))
d = sample(); d["favorites"].append("t_gone")
check("favorite pointing at a missing tile rejected", raises(lambda: L.validate(d), "invalid"))
d = sample(); d["favorites"].append("t_lock")
check("tile in favorites twice rejected", raises(lambda: L.validate(d), "invalid"))
d = sample(); d["rooms"] = {"x": 1}
check("rooms not a list rejected", raises(lambda: L.validate(d), "invalid"))
check("layout not an object rejected", raises(lambda: L.validate([1]), "invalid"))
d = sample(); d["settings"]["blob"] = "x" * (L.MAX_BYTES + 10)
check("oversized layout rejected", raises(lambda: L.validate(d), "too_large"))

prev = dict(sample(), extras={"np": {"a": 1}}, future_key=[1, 2])
inc = sample(); inc["settings"] = {"style": "minimal"}
m = L.keep_unknown(inc, prev)
check("unknown top-level keys kept", m.get("future_key") == [1, 2] and m.get("extras") == {"np": {"a": 1}})
check("sent keys still win", m["settings"] == {"style": "minimal"})

data0 = {"rev": 0, "layout": None}
d1, s1 = L.apply_save(data0, sample(), None, False, "first", "u1", now=1000)
check("first save gives rev 1 and no snapshot", d1["rev"] == 1 and s1 is None and d1["layout"]["schema"] == L.SCHEMA)
d2, s2 = L.apply_save(d1, sample(), 1, False, "second", "u1", now=2000)
check("second save gives rev 2 and snapshots rev 1", d2["rev"] == 2 and s2["rev"] == 1 and s2["note"] == "first" and s2["at"] == 1000)
check("stale edit is a conflict", raises(lambda: L.apply_save(d2, sample(), 1, False, "x", "u2"), "conflict"))
check("edit with no base on an existing layout is a conflict", raises(lambda: L.apply_save(d2, sample(), None, False, "x", "u2"), "conflict"))
d3, _ = L.apply_save(d2, sample(), 1, True, "forced", "u2", now=3000)
check("force overrides a conflict", d3["rev"] == 3)
bad = sample(); bad["favorites"] = ["nope"]
check("invalid layout never saves", raises(lambda: L.apply_save(d3, bad, 3, False, "x", "u"), "invalid"))

vs = []
for i in range(40):
    vs = L.add_version(vs, {"id": f"v{i}", "pinned": i in (2, 5)})
ids = [v["id"] for v in vs]
check("history keeps 30 plus pinned", len(vs) == 32 and "v2" in ids and "v5" in ids and "v0" not in ids and "v39" in ids)
check("new ids look right", L._ID.match(L.new_id("t")) is not None and L.new_id("t") != L.new_id("t"))


def hero(name):
    return {"type": "custom:button-card", "template": "hemma_room", "name": name, "variables": {"light_group_entity": "light.x"}}


def desk_cfg(rooms, home_tiles):
    views = [{"path": "home", "cards": [hero("[[[ x ]]]"), {"type": "vertical-stack", "cards": []}, {"type": "custom:hemma-smart-row", "cards": home_tiles}]}]
    for path, nm, tiles in rooms:
        views.append({"path": path, "title": path, "cards": [hero(nm), {"type": "vertical-stack", "cards": []}, {"type": "custom:hemma-smart-row", "cards": tiles}]})
    return {"button_card_templates": {"hemma_room": {"a": 1}}, "hemma_template_fingerprint": {}, "views": views}


def mob_cfg(sections):
    kids = [{"type": "custom:button-card", "template": "hemma_mobile_weather"}]
    for nm, tiles, fav in sections:
        kids += [{"type": "custom:button-card", "template": "hemma_mobile_header", "name": nm, "variables": {"favorites": True} if fav else {}}, {"type": "custom:hemma-smart-row", "cards": tiles}]
    return {"button_card_templates": {}, "views": [{"path": "home", "cards": [{"type": "custom:button-card", "template": "hemma_mobile_bg"}, {"type": "custom:hemma-smart-row", "cards": kids}]}]}


tl = lambda e, **k: dict({"type": "custom:button-card", "template": "hemma_light", "entity": e}, **k)
lamp, desk_only, plex = tl("light.lamp"), tl("light.desk", variables={"surfaces": "desktop"}), {"type": "custom:button-card", "template": "hemma_plex"}
D = desk_cfg([("living-room", "Living Room", [lamp, desk_only])], [plex])
M = mob_cfg([("Favorites", [plex, tl("light.lamp", name="Lamp fav")], True), ("Living Room", [tl("light.lamp", variables={"hemma_from_room": True}), tl("light.strip")], False), ("Garage", [tl("light.garage")], False)])
lay, notes = L.from_dashboards(D, M)
L.validate(lay)
d2, m2 = L.to_dashboards(lay, D["button_card_templates"], M["button_card_templates"])
lr = next(r for r in lay["rooms"] if r["id"] == "living-room")
lamp_t = next(t for t in lr["tiles"] if t["card"]["entity"] == "light.lamp")
check("messy case round-trips both dashboards", d2 == D and m2 == M)
check("favorite copy of a room tile is the room tile's id", lamp_t["id"] in lay["favorites"] and lamp_t.get("fav_card", {}).get("name") == "Lamp fav")
check("phone variant of a room tile kept on the tile", lamp_t.get("phone", {}).get("variables") == {"hemma_from_room": True})
check("phone-only and desktop-only tiles marked", any(t.get("only") == "phone" and t["card"]["entity"] == "light.strip" for t in lr["tiles"]) and any(t.get("only") == "desktop" and t["card"]["entity"] == "light.desk" for t in lr["tiles"]))
check("unmatched phone section kept as a phone-only room, with a note", any(r.get("phone_only") and r["name"] == "Garage" for r in lay["rooms"]) and any("Garage" in n for n in notes))
check("room keeps its path as its id", lr["path"] == "living-room")
D2 = desk_cfg([("living-room", "Living Room", [lamp])], [])
from hemma.template_refresh import hash_str, stable  # noqa: E402
D2["button_card_templates"] = {"hemma_room": {"a": 1}, "hemma_light": {"b": 2}}
D2["hemma_template_fingerprint"] = {"hemma_room": hash_str(stable({"a": 1})), "hemma_light": "old-print"}
lay2, _ = L.from_dashboards(D2, None)
check("only customized templates are kept", sorted(lay2["desktop"]["templates"]) == ["hemma_light"])
ship = {"hemma_room": {"a": 1}, "hemma_light": {"b": 1}}
lay3, _ = L.from_dashboards(D2, None, None, ship)
check("with the bundle, every template that differs from it is kept", sorted(lay3["desktop"]["templates"]) == ["hemma_light"] and lay3["desktop"]["templates"]["hemma_light"] == {"b": 2})
check("desktop-only install round-trips", L.to_dashboards(lay2, D2["button_card_templates"], None)[0] == D2)


re1, _ = L.from_dashboards(D, M, lay)
ids0 = sorted(t["id"] for r in [lay["home"], *lay["rooms"]] for t in r["tiles"])
ids1 = sorted(t["id"] for r in [re1["home"], *re1["rooms"]] for t in r["tiles"])
check("re-converting keeps every tile id", ids0 == ids1 and re1["favorites"] == lay["favorites"])
D3 = json.loads(json.dumps(D)); D3["views"][1]["cards"][2]["cards"].insert(0, tl("light.new"))
re2, _ = L.from_dashboards(D3, M, lay)
lr2 = next(r for r in re2["rooms"] if r["id"] == "living-room")
check("a new tile gets a new id and the others keep theirs", next(t for t in lr2["tiles"] if t["card"]["entity"] == "light.lamp")["id"] == lamp_t["id"] and next(t for t in lr2["tiles"] if t["card"]["entity"] == "light.new")["id"] not in ids0)


from collections import Counter  # noqa: E402
hits = Counter()
rn = L.rename_layout(lay, {"light.lamp": "light.lamp_2"}, hits)
lr3 = next(r for r in rn["rooms"] if r["id"] == "living-room")
lamp3 = next(t for t in lr3["tiles"] if t["id"] == lamp_t["id"])
check("rename reaches tile, phone variant and Favorites copy, ids kept", lamp3["card"]["entity"] == "light.lamp_2" and lamp3["phone"]["entity"] == "light.lamp_2" and lamp3["fav_card"]["entity"] == "light.lamp_2" and rn["favorites"] == lay["favorites"])
check("rename leaves the original layout untouched", lamp_t["card"]["entity"] == "light.lamp")
from hemma.template_refresh import FINGERPRINT_KEY  # noqa: E402
old_ship = {"hemma_room": {"code": 1, "routes": ["/default"]}, "hemma_x": {"v": 1}}
mine = {"code": 1, "routes": ["/hemma-dashboard/home", "/hemma-dashboard/kitchen"]}
tl_lay = {"rooms": [], "home": {"tiles": []}, "favorites": [], "desktop": {"top": {FINGERPRINT_KEY: {"hemma_room": hash_str(stable(mine)), "hemma_x": hash_str(stable(old_ship["hemma_x"]))}}, "templates": {"hemma_room": mine}}}
new_ship = {"hemma_room": {"code": 2, "routes": ["/default"]}, "hemma_x": {"v": 2}}
ch = L.refresh_layout_templates(tl_lay, new_ship)
got = tl_lay["desktop"]["templates"].get("hemma_room", {})
check("template refresh brings new Hemma code into a personal template and keeps its routes", ch and got.get("code") == 2 and got.get("routes") == mine["routes"])
check("template refresh does not invent differences", "hemma_x" not in tl_lay["desktop"]["templates"])
ch2 = L.refresh_layout_templates(tl_lay, new_ship)
check("template refresh is quiet when nothing changed", ch2 is False)


ship0 = {}
dI, mI = L.to_dashboards(lay, D["button_card_templates"], M["button_card_templates"], ids=True)
check("served configs carry each tile's id", all(c.get(L.ID_KEY) for v in dI["views"] for c in (L._row_of(v) or {}).get("cards", [])))
back, _ = L.from_dashboards(dI, mI, None)
check("ids sent back are kept exactly, even without the old layout", sorted(t["id"] for r in [back["home"], *back["rooms"]] for t in r["tiles"]) == ids0)
check("stored cards never keep the id key", all(L.ID_KEY not in t["card"] and L.ID_KEY not in t.get("phone", {}) for r in [back["home"], *back["rooms"]] for t in r["tiles"]))
check("round trip ignores ids", L._check(back, dI, mI) == {"desktop": True, "phone": True})
dup = json.loads(json.dumps(dI)); row = L._row_of(dup["views"][1]); row["cards"].append(dict(row["cards"][0]))
back2, _ = L.from_dashboards(dup, mI, lay)
lr4 = next(r for r in back2["rooms"] if r["id"] == "living-room")
check("a duplicated tile carrying a copied id gets its own id", len({t["id"] for t in lr4["tiles"]}) == len(lr4["tiles"]))
sw = json.loads(json.dumps(dI)); r2 = L._row_of(sw["views"][1])["cards"]; r2[0]["entity"] = "light.renamed_lamp"
back3, _ = L.from_dashboards(sw, mI, lay)
lr5 = next(r for r in back3["rooms"] if r["id"] == "living-room")
check("a tile whose entity changed keeps its id", any(t["id"] == r2[0][L.ID_KEY] and t["card"]["entity"] == "light.renamed_lamp" for t in lr5["tiles"]))


Msc = mob_cfg([("Favorites", [plex], True), ("Living Room", [tl("light.lamp")], False)])
kids_sc = L._row_of(Msc["views"][0])["cards"]
kids_sc.insert(1, {"type": "custom:button-card", "template": "hemma_mobile_header", "name": "Scenes"})
kids_sc.insert(2, {"type": "custom:button-card", "template": "hemma_scene_row", "variables": {"scenes": ["scene.movie"]}})
kids_sc.append({"type": "custom:button-card", "template": "hemma_mobile_header", "name": "Trailing"})
kids_sc.insert(1, {"type": "custom:button-card", "template": "hemma_mobile_header", "name": "Lonely"})
Dsc = desk_cfg([("living-room", "Living Room", [lamp])], [plex])
lsc, nsc = L.from_dashboards(Dsc, Msc)
check("Scenes header with a scene row, a lone header and a trailing header round-trip", L._check(lsc, Dsc, Msc) == {"desktop": True, "phone": True})
check("tile sections still found around them", [s["header"]["name"] for s in lsc["phone"]["sections"]] == ["Favorites", "Living Room"])


async def live():
    from homeassistant.core import HomeAssistant

    tmp = tempfile.mkdtemp(prefix="hemma-layout-")
    hass = HomeAssistant(tmp)
    events = []
    hass.bus.async_listen(L.EVENT, lambda e: events.append(e.data.get("rev")))
    n1 = await L._commit(hass, sample(), None, False, "migrated", "owner")
    lay = sample(); lay["rooms"][1]["name"] = "Kitchen 2"
    n2 = await L._commit(hass, lay, n1["rev"], False, "rename", "owner")
    try:
        await L._commit(hass, sample(), n1["rev"], False, "stale", "owner")
        stale = False
    except L.LayoutError as e:
        stale = e.code == "conflict"
    await hass.async_block_till_done()
    for k in (f"{L.DOMAIN}_layout_store", f"{L.DOMAIN}_layout_vstore"):
        hass.data.pop(k)
    again = await L._data(hass)
    versions = await L._versions(hass)
    check("saves reach disk and reload", again["rev"] == 2 and again["layout"]["rooms"][1]["name"] == "Kitchen 2")
    check("stale save on disk is refused", stale)
    check("update event fired per save", events == [1, 2])
    check("history holds the replaced version", len(versions) == 1 and versions[0]["rev"] == 1 and versions[0]["layout"]["rooms"][1]["name"] == "Kitchen")
    n3 = await L._commit(hass, versions[0]["layout"], None, True, "Restored", "owner")
    after = await L._versions(hass)
    check("restore saves the old layout and keeps the one it replaced", n3["layout"]["rooms"][1]["name"] == "Kitchen" and after[-1]["layout"]["rooms"][1]["name"] == "Kitchen 2")
    files = sorted(os.listdir(os.path.join(tmp, ".storage")))
    check("two store files, nothing else", files == ["hemma.layout", "hemma.layout_versions"])
    folder = L._write_backup(tmp, "20261215-test", {"hemma-dashboard": {"views": [1]}, "hemma-dashboard-mobile": {"views": [2]}})
    back = json.load(open(os.path.join(folder, "hemma-dashboard-mobile.json")))
    check("dashboard backup written and readable", back == {"views": [2]} and sorted(os.listdir(folder)) == ["hemma-dashboard-mobile.json", "hemma-dashboard.json"])
    await hass.async_stop(force=True)



class FakeBoard:
    def __init__(self, cfg, mode="storage"):
        self.cfg, self.mode = cfg, mode

    async def async_load(self, force):
        return json.loads(json.dumps(self.cfg))

    async def async_save(self, cfg):
        self.cfg = json.loads(json.dumps(cfg))
        self.saves = getattr(self, "saves", 0) + 1


async def migrate_case(boards, dash=("hemma-dashboard", "hemma-dashboard-mobile"), url=None):
    from types import SimpleNamespace

    from homeassistant.core import HomeAssistant

    from hemma import native as N

    tmp = tempfile.mkdtemp(prefix="hemma-auto-")
    hass = HomeAssistant(tmp)
    hass.data["lovelace"] = SimpleNamespace(dashboards=boards)
    await N._store(hass).async_save({"layout": None, "versions": [], "dash": {"desktop": dash[0], "mobile": dash[1]}})
    res = await L.auto_migrate(hass, url)
    data = await L._data(hass)
    again = await L.auto_migrate(hass)
    back = os.path.join(tmp, L.BACKUP_DIR)
    files = sorted(f for d in (os.listdir(back) if os.path.isdir(back) else []) for f in os.listdir(os.path.join(back, d)))
    await hass.async_stop(force=True)
    return res, data, again, files


async def auto():
    r, data, again, files = await migrate_case({"hemma-dashboard": FakeBoard(D), "hemma-dashboard-mobile": FakeBoard(M)})
    check("auto migration imports Hemma's storage dashboards", r == "migrated" and data["rev"] == 1 and data["layout"]["source"]["mirror"] is True)
    check("auto migration backs up both dashboards first", files == ["hemma-dashboard-mobile.json", "hemma-dashboard.json"])
    check("auto migration never runs twice", again == "exists")
    r, data, _, _ = await migrate_case({"hemma-dashboard": FakeBoard(D, "yaml")})
    check("YAML-mode dashboards are left alone", r == "yaml" and data.get("layout") is None)
    r, data, _, _ = await migrate_case({"hemma-dashboard": FakeBoard({"views": [{"path": "x", "cards": [{"type": "markdown"}]}]})})
    check("a dashboard that isn't Hemma's is not migrated", r == "not_hemma" and data.get("layout") is None)
    r, data, _, _ = await migrate_case({})
    check("no dashboard yet means nothing to migrate", r == "no_dashboard" and data.get("layout") is None)
    r, _, _, _ = await migrate_case({"hemma-dashboard": FakeBoard(D)}, url="someone-elses-dashboard")
    check("saving another dashboard doesn't trigger it", r == "other")
    r, data, _, _ = await migrate_case({"my-home": FakeBoard(D), "my-home-mobile": FakeBoard(M)}, dash=("my-home", "my-home-mobile"))
    check("a renamed Hemma dashboard is found through Hemma's stored address", r == "migrated" and data["layout"]["source"]["desktop"] == "my-home")
    real = "/Volumes/config/.storage/lovelace.hemma_dashboard"
    if os.path.exists(real):
        RD = json.load(open(real))["data"]["config"]
        RM = json.load(open(real + "_mobile"))["data"]["config"]
        r, data, _, files = await migrate_case({"hemma-dashboard": FakeBoard(RD), "hemma-dashboard-mobile": FakeBoard(RM)})
        n = sum(len(x["tiles"]) for x in [data["layout"]["home"], *data["layout"]["rooms"]]) if data.get("layout") else 0
        check(f"Will's real dashboards migrate automatically and exactly ({n} tiles)", r == "migrated" and n > 0 and L._check(data["layout"], RD, RM) == {"desktop": True, "phone": True})


async def crash():
    from types import SimpleNamespace

    from homeassistant.core import HomeAssistant

    from hemma import native as N

    tmp = tempfile.mkdtemp(prefix="hemma-crash-")
    hass = HomeAssistant(tmp)
    hass.data["lovelace"] = SimpleNamespace(dashboards={"hemma-dashboard": FakeBoard(D), "hemma-dashboard-mobile": FakeBoard(M)})
    await N._store(hass).async_save({"layout": None, "versions": [], "dash": {"desktop": "hemma-dashboard", "mobile": "hemma-dashboard-mobile"}})
    real = L._store

    class Boom:
        async def async_save(self, d):
            raise OSError("power cut")

        async def async_load(self):
            return None

    L._store = lambda h: Boom()
    try:
        await L.auto_migrate(hass)
        died = False
    except OSError:
        died = True
    L._store = real
    hass.data.pop(f"{L.DOMAIN}_layout_store", None)
    r = await L.auto_migrate(hass)
    d = await L._data(hass)
    check("a migration cut off mid-save runs again cleanly on the next start", died and r == "migrated" and d["rev"] == 1 and L._check(d["layout"], D, M) == {"desktop": True, "phone": True})
    await hass.async_stop(force=True)


asyncio.run(live())
asyncio.run(auto())
asyncio.run(crash())

async def net():
    from homeassistant.core import HomeAssistant

    from types import SimpleNamespace

    hass = HomeAssistant(tempfile.mkdtemp(prefix="hemma-net-"))
    hass.data[f"{L.DOMAIN}_layout_bundle"] = {}
    bd, bm = FakeBoard({"views": []}), FakeBoard({"views": []})
    hass.data["lovelace"] = SimpleNamespace(dashboards={"hemma-dashboard": bd, "hemma-dashboard-mobile": bm})
    first, _ = L.from_dashboards(D, M)
    first["source"] = {"desktop": "hemma-dashboard", "mobile": "hemma-dashboard-mobile", "mirror": True}
    await L._commit(hass, first, None, False, "imported", None)
    check("a layout the dashboards are in charge of never writes them", not hasattr(bd, "saves"))
    new, _ = await L.save_from_dashboards(hass, D, M, 1, False, "first", "owner")
    owned = not (await L._data(hass))["layout"]["source"]["mirror"]
    check("once Hemma's layout is in charge, every save keeps the old dashboards current", owned and bd.cfg == D and bm.cfg == M)
    D9 = json.loads(json.dumps(D)); D9["views"][1]["cards"][0]["name"] = "Edited in 2.7"
    new, _ = await L.save_from_dashboards(hass, D9, M, new["rev"], False, "edit", "owner")
    check("an edit reaches the old dashboards too, without tile ids", bd.cfg["views"][1]["cards"][0]["name"] == "Edited in 2.7" and L.ID_KEY not in json.dumps(bd.cfg))
    bad = M
    real_check = L._check
    L._check = lambda lay, d, m: {"desktop": True, "phone": False}
    try:
        await L.save_from_dashboards(hass, D, bad, new["rev"], False, "odd", "owner")
        refused = False
    except L.LayoutError as e:
        refused = e.code == "mismatch"
    after = await L._data(hass)
    check("a save that can't be stored exactly is refused with mismatch", owned and refused)
    check("its content goes to the old dashboards before they take over", bd.cfg == D)
    check("then the dashboards are back in charge, layout content untouched", after["layout"]["source"]["mirror"] is True and after["layout"]["rooms"] == (await L._versions(hass))[-1]["layout"]["rooms"])
    try:
        await L.save_from_dashboards(hass, D, bad, after["rev"], False, "odd again", "owner")
    except L.LayoutError:
        pass
    check("a second refused save doesn't pile up versions", (await L._data(hass))["rev"] == after["rev"])
    L._check = real_check
    ok2, _ = await L.save_from_dashboards(hass, D, M, after["rev"], False, "fine again", "owner")
    check("a later exact save puts Hemma's layout back in charge", (await L._data(hass))["layout"]["source"]["mirror"] is False)
    hass.data["lovelace"] = SimpleNamespace(dashboards={})
    before = await L._data(hass)
    L._check = lambda lay, d, m: {"desktop": True, "phone": False}
    try:
        await L.save_from_dashboards(hass, D9, M, before["rev"], False, "odd, no dashboards", "owner")
        code = None
    except L.LayoutError as e:
        code = e.code
    L._check = real_check
    after2 = await L._data(hass)
    check("with the old dashboards deleted, such a save changes nothing and says so", code == "unstorable" and after2["rev"] == before["rev"] and after2["layout"]["source"]["mirror"] is False)
    ok3, _ = await L.save_from_dashboards(hass, D9, M, before["rev"], False, "fine without dashboards", "owner")
    check("exact saves keep working with the old dashboards deleted", (await L._data(hass))["rev"] == before["rev"] + 1)
    await hass.async_stop(force=True)

asyncio.run(net())
print(f"\n{len(fails)} failed" if fails else "\nall passed")
sys.exit(1 if fails else 0)

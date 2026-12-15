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


asyncio.run(live())
print(f"\n{len(fails)} failed" if fails else "\nall passed")
sys.exit(1 if fails else 0)

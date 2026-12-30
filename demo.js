(() => {
  const BASE = document.currentScript.dataset.base;
  const inFrame = (() => { try { return !!(window.frameElement && window.frameElement.dataset.hemmaPv); } catch (e) { return false; } })();

  const loc = window.__loc = { pathname: location.hash.startsWith("#/") ? location.hash.slice(1).split("?")[0] : "/hemma/home" };
  for (const f of ["pushState", "replaceState"]) {
    const real = history[f].bind(history);
    history[f] = (s, t, u) => {
      if (u === undefined || u === null) return real(s, t);
      const x = new URL(String(u), location.href);
      if (x.pathname === location.pathname) return real(s, t, u);
      loc.pathname = x.pathname;
      return real(s, t, location.pathname + location.search + "#" + x.pathname);
    };
  }
  window.addEventListener("popstate", () => { if (location.hash.startsWith("#/")) loc.pathname = location.hash.slice(1).split("?")[0]; }, true);

  const note = (text) => {
    const n = document.getElementById("demo-note");
    if (!n) return;
    n.textContent = text;
    n.classList.add("on");
    clearTimeout(note.t);
    note.t = setTimeout(() => n.classList.remove("on"), 3200);
  };

  const iso = (t) => new Date(t).toISOString();
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const fail = (code, message) => Promise.reject({ code, message: message || code });
  const seedOf = (id) => [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
  const wave = (id, t, base, swing) => {
    const s = seedOf(id) % 1000, h = t / 36e5;
    return base + swing * (0.55 * Math.sin((h + s) * 0.26) + 0.3 * Math.sin((h * 1.7 + s) * 0.9) + 0.15 * Math.sin(h * 7.3 + s));
  };

  // Kilowatt-hours for each hour of the day, midnight first.
  const DAILY = {
    "sensor.energy_heat_pump": [.3, .3, .3, .32, .4, .62, .7, .52, .34, .25, .2, .18, .16, .16, .18, .24, .36, .5, .56, .52, .46, .4, .34, .3],
    "sensor.energy_water_heater": [0, 0, 0, 0, 0, .1, .72, .58, .2, 0, 0, 0, .06, 0, 0, 0, 0, .1, .3, .36, .24, .1, 0, 0],
    "sensor.energy_fridge": Array(24).fill(.055),
    "sensor.energy_oven": [0, 0, 0, 0, 0, 0, 0, .16, .1, 0, 0, 0, .14, 0, 0, 0, 0, .3, .8, .34, 0, 0, 0, 0],
    "sensor.energy_dishwasher": [0, 0, 0, 0, 0, 0, 0, 0, .3, .42, .08, 0, 0, 0, 0, 0, 0, 0, 0, 0, .34, .4, .06, 0],
    "sensor.energy_lights": [.02, .01, .01, .01, .01, .02, .07, .08, .04, .02, .02, .02, .02, .02, .02, .03, .06, .1, .13, .14, .14, .12, .08, .04],
    "sensor.energy_tv": [.01, .01, .01, .01, .01, .01, .01, .03, .02, .01, .01, .01, .01, .01, .01, .01, .03, .07, .1, .13, .14, .12, .06, .01],
  };
  const used = (id, from, to) => {
    let sum = 0;
    for (let t = Math.floor(from / 36e5) * 36e5; t < to; t += 36e5) {
      const d = new Date(t), h = DAILY[id][d.getHours()], day = seedOf(id + d.toDateString()) % 100 / 100, hour = seedOf(id + t) % 100 / 100;
      sum += h * (0.7 + 0.6 * day) * (0.8 + 0.4 * hour) * (Math.min(to, t + 36e5) - Math.max(from, t)) / 36e5;
    }
    return sum;
  };

  const SONGS = [["Slow Burn", "June Atlas", "Slow Burn", 214, "ember"], ["Undertow", "The Tidelines", "Open Water", 187, "tide"], ["Split Light", "Marlow & Fern", "Prism", 241, "prism"]];

  class Home {
    constructor(d) {
      this.d = d;
      this.states = {};
      this.subs = [];
      this.home = { status_badges: [], entities: {}, ai_entity: "" };
      this.cleared = { cleared_at: 0, ids: {} };
      this.boards = clone(d.boards);
      this.reg = [{ id: "main", name: "", icon: "", users: [], devices: 0 }, { id: "b_sam", name: "Sam", icon: "person", users: ["sam"], devices: 0 }];
      this.history = [];
      this.user = {};
      d.states.forEach((s) => this.put(s.entity_id, s.state, s.attributes, 36e5 * (1 + (seedOf(s.entity_id) % 5))));
      this.dress();
    }

    put(id, state, attributes, ago) {
      const was = this.states[id], at = iso(Date.now() - (ago || 0));
      const same = was && was.state === state;
      this.states = { ...this.states, [id]: { entity_id: id, state, attributes: attributes || (was && was.attributes) || {}, last_changed: same ? was.last_changed : at, last_updated: at, context: { id: "demo", user_id: null, parent_id: null } } };
    }

    set(id, state, more) {
      const s = this.states[id];
      if (s) this.put(id, state === null ? s.state : state, { ...s.attributes, ...(more || {}) });
    }

    dress() {
      const light = { "light.floor_lamp": 140, "light.table_lamp": 110, "light.pendants": 190, "light.counter_lights": 150, "light.bedside_lamp": 90 };
      const effects = {
        "light.floor_lamp": ["effect_stop", "effect_colorloop", "effect_flame", "effect_pulse", "effect_morph", "effect_sky"],
        "light.table_lamp": ["off", ..."Aurora,Autumn Leaves,Blossom,Breathe,Bubbles,Campfire,Candle,Chase,Cherry,Christmas,City Lights,Clouds,Comet,Coral Reef,Crossing,Daybreak,Deep Sea,Desert,Dusk,Fairy Lights,Fall,Fireflies,Fireworks,Flow,Forest,Galaxy,Glacier,Halloween,Harvest,Heartbeat,Ice,Lagoon,Lava,Lightning,Meadow,Meteor,Midnight,Milky Way,Mist,Moonlight,Morning,Northern Lights,Ocean,Party,Pastel,Rainbow,Rainfall,Reading,Ripple,River,Romance,Snow,Sparkle,Spring,Starry Night,Stream,Summer,Sunrise,Sunset,Thunder,Twinkle,Volcano,Waterfall,Waves,Winter".split(",")],
      };
      Object.keys(this.states).forEach((id) => {
        const dom = id.split(".")[0];
        if (dom === "light" && !this.states[id].attributes.entity_id) {
          const b = light[id], on = this.states[id].state === "on";
          this.last = this.last || {};
          this.last[id] = { brightness: b || 128, color_mode: "color_temp", color_temp_kelvin: 2900 };
          this.set(id, null, { supported_color_modes: ["color_temp", "hs"], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500, ...(effects[id] ? { effect_list: effects[id], effect: null, supported_features: 4 } : {}), ...(on ? this.last[id] : { brightness: null, color_mode: null }) });
        }
        if (dom === "climate") this.set(id, null, { hvac_modes: ["off", "heat", "cool"], fan_modes: ["auto", "low", "high"], min_temp: 50, max_temp: 90, target_temp_step: 1, supported_features: 393 });
        if (dom === "cover") this.set(id, null, { supported_features: 15 });
        if (dom === "fan") this.set(id, null, { supported_features: 49 });
        if (dom === "media_player") this.set(id, null, { supported_features: 1 | 2 | 4 | 8 | 16 | 32 | 4096 | 16384 | 32768 | 262144 | 524288 });
      });
      this.groups();
      this.song = 0;
      this.playing("media_player.living_room_speaker", 41);
      this.set("sensor.dishwasher_program_finish_time", iso(Date.now() + 38 * 6e4));
      ["alex", "sam"].forEach((n) => this.set("person." + n, null, { user_id: n, id: n }));
      this.set("weather.home", null, { supported_features: 3, humidity: 48, wind_bearing: 290, pressure: 30.02, apparent_temperature: 57 });
      const now = new Date(), h = now.getHours() + now.getMinutes() / 60, at = (d, x) => { const t = new Date(now); t.setDate(t.getDate() + d); t.setHours(Math.floor(x), (x % 1) * 60, 0, 0); return t; };
      const up = h >= 7.3 && h < 17.2, rise = at(h < 7.3 ? 0 : 1, 7.3), set = at(h < 17.2 ? 0 : 1, 17.2);
      this.set("sun.sun", up ? "above_horizon" : "below_horizon", { elevation: up ? 28 : -30, azimuth: 180, rising: h < 12, next_rising: rise.toISOString(), next_setting: set.toISOString(), next_dawn: new Date(+rise - 18e5).toISOString(), next_dusk: new Date(+set + 18e5).toISOString(), next_noon: at(h < 12.2 ? 0 : 1, 12.2).toISOString(), next_midnight: at(1, 0.2).toISOString() });
      if (!up) this.set("weather.home", "clear-night");
    }

    groups() {
      Object.values(this.states).filter((g) => g.entity_id.startsWith("light.") && g.attributes.entity_id).forEach((g) => {
        const all = g.attributes.entity_id.map((id) => this.states[id]), on = all.filter((s) => s.state === "on"), A = (on[0] || all[0]).attributes, pick = {};
        ["supported_color_modes", "min_color_temp_kelvin", "max_color_temp_kelvin", "color_mode", "color_temp_kelvin", "hs_color", "rgb_color"].forEach((k) => { pick[k] = A[k]; });
        const list = [...new Set(all.flatMap((s) => s.attributes.effect_list || []))];
        const next = { ...g.attributes, ...pick, brightness: on.length ? Math.round(on.reduce((n, s) => n + s.attributes.brightness, 0) / on.length) : null, ...(list.length ? { effect_list: list, effect: on.length ? on[0].attributes.effect || null : null, supported_features: 4 } : {}) };
        const state = on.length ? "on" : "off";
        if (state !== g.state || JSON.stringify(next) !== JSON.stringify(g.attributes)) this.put(g.entity_id, state, next);
      });
    }

    playing(id, pos, state) {
      const [t, a, al, d, pic] = SONGS[this.song % SONGS.length];
      this.set(id, state || "playing", { media_title: t, media_artist: a, media_album_name: al, media_duration: d, media_position: pos, media_position_updated_at: iso(Date.now()), media_content_type: "music", entity_picture: `${BASE}local/art/${pic}.jpg` });
    }

    pos(id) {
      const a = this.states[id].attributes, run = this.states[id].state === "playing" ? (Date.now() - Date.parse(a.media_position_updated_at)) / 1000 : 0;
      return Math.max(0, Math.min(a.media_duration || 0, (a.media_position || 0) + run));
    }

    forecast(type) {
      const hourly = type === "hourly", out = [], sky = ["sunny", "partlycloudy", "cloudy", "rainy", "partlycloudy", "sunny", "sunny"], t0 = new Date();
      t0.setMinutes(0, 0, 0);
      if (!hourly) t0.setHours(12);
      for (let i = 0; i < (hourly ? 24 : 7); i++) {
        const t = new Date(+t0 + i * (hourly ? 36e5 : 864e5)), h = t.getHours(), dark = h < 7 || h > 17;
        out.push(hourly ? { datetime: t.toISOString(), condition: dark ? "clear-night" : sky[Math.floor(i / 8)], temperature: Math.round(54 + 7 * Math.sin(((h - 9) / 24) * 6.28)), precipitation_probability: 5, is_daytime: !dark }
          : { datetime: t.toISOString(), condition: sky[i], temperature: [61, 60, 58, 55, 57, 60, 62][i], templow: [48, 47, 47, 46, 45, 46, 48][i], precipitation_probability: [0, 10, 20, 70, 20, 0, 0][i] });
      }
      return out;
    }

    range(id) {
      const s = this.states[id], v = s && parseFloat(s.state), dc = s && s.attributes.device_class;
      if (!s || !Number.isFinite(v) || !/^sensor\./.test(id)) return null;
      return [v, dc === "power" ? 210 : dc === "humidity" ? 4 : dc === "temperature" ? 2.2 : v * 0.05];
    }

    past(q) {
      const from = Date.parse(q.start_time), to = Math.min(Date.now(), q.end_time ? Date.parse(q.end_time) : Date.now()), out = {};
      (q.entity_ids || []).forEach((id) => {
        const s = this.states[id];
        if (!s) return;
        const row = (st, t, a) => ({ s: String(st), lu: t / 1000, ...(q.no_attributes ? {} : { a: a || s.attributes }) }), r = this.range(id);
        const rows = [];
        if (DAILY[id]) {
          const step = Math.max(3e5, (to - from) / 240);
          let v = Number(s.state) - used(id, from, Date.now());
          for (let t = from; t < to - step; t += step) { rows.push(row(v.toFixed(2), t)); v += used(id, t, t + step); }
        } else if (r) {
          const step = Math.max(3e5, (to - from) / 240), dp = (String(s.state).split(".")[1] || "").length;
          for (let t = from; t < to - step; t += step) rows.push(row(Math.max(0, wave(id, t, r[0], r[1])).toFixed(dp), t));
        } else if (/^(light|lock|fan|media_player|person)\./.test(id)) {
          const pair = { light: ["on", "off"], fan: ["on", "off"], lock: ["locked", "unlocked"], media_player: ["idle", "playing"], person: ["home", "not_home"] }[id.split(".")[0]];
          let k = 0;
          for (let t = from + (seedOf(id) % 90) * 6e4; t < Date.parse(s.last_changed); t += (2 + ((seedOf(id) + k) % 6)) * 36e5) rows.push(row(pair[k++ % 2], t));
        }
        if (!rows.length) rows.push(row(s.state, from));
        rows.push(row(s.state, r ? to : Math.max(from, Math.min(to, Date.parse(s.last_changed)))));
        out[id] = rows.sort((a, b) => a.lu - b.lu);
      });
      return out;
    }

    stats(q) {
      const step = { "5minute": 3e5, hour: 36e5, day: 864e5, week: 6048e5, month: 2592e6 }[q.period || "hour"], to = q.end_time ? Date.parse(q.end_time) : Date.now(), out = {};
      (q.statistic_ids || []).forEach((id) => {
        const r = this.range(id);
        if (!r) return;
        out[id] = [];
        if (DAILY[id]) {
          const next = (t) => (step < 864e5 ? t + step : new Date(t).setDate(new Date(t).getDate() + Math.round(step / 864e5)));
          const t0 = Date.parse(q.start_time);
          for (let t = step < 864e5 ? Math.floor(t0 / step) * step : t0; t < to; t = next(t)) out[id].push({ start: t, end: next(t), change: used(id, t, Math.min(to, next(t))) });
          return;
        }
        for (let t = Math.floor(Date.parse(q.start_time) / step) * step; t < to; t += step) {
          const m = Math.max(0, wave(id, t, r[0], r[1]));
          out[id].push({ start: t, end: t + step, mean: m, min: m - r[1] * 0.2, max: m + r[1] * 0.2, change: (m / 1000) * (step / 36e5) });
        }
      });
      return out;
    }

    serve(dom, svc, data) {
      this.handle(dom, svc, data);
      this.groups();
    }

    handle(dom, svc, data) {
      const ids = [].concat((data || {}).entity_id || []).filter((id) => this.states[id]);
      if (dom === "homeassistant" && /^(toggle|turn_on|turn_off)$/.test(svc)) { ids.forEach((id) => this.act(id.split(".")[0], svc, id, data)); return; }
      if (dom === "homeassistant" || dom === "update" || dom === "calendar") { note("Not available in the demo"); return; }
      if (dom === "hemma" && svc === "light_smart_toggle") { const on = ids.some((id) => this.states[id].state === "on"); ids.forEach((id) => this.act("light", on ? "turn_off" : "turn_on", id, {})); return; }
      if (dom === "music_assistant") { this.move([].concat(data.source_player || [])[0], ids[0]); return; }
      ids.forEach((id) => this.act(dom === "group" ? id.split(".")[0] : dom, svc, id, data || {}));
    }

    move(from, to) {
      if (!this.states[from] || !this.states[to]) return;
      const p = this.pos(from);
      this.set(from, "idle", { media_title: null, media_artist: null, entity_picture: null });
      this.playing(to, p);
    }

    act(dom, svc, id, data) {
      const s = this.states[id], a = s.attributes, flip = (on, off) => (svc === "toggle" ? (s.state === on ? off : on) : svc === "turn_on" ? on : off);
      if (dom === "light" && a.entity_id) { const to = flip("turn_on", "turn_off"); a.entity_id.forEach((m) => this.act("light", to, m, data)); return; }
      if (dom === "light") {
        const on = flip("on", "off") === "on";
        if (on) {
          const L = { ...this.last[id] };
          if (data.brightness_pct !== undefined) L.brightness = Math.round(data.brightness_pct * 2.55);
          if (data.brightness !== undefined) L.brightness = data.brightness;
          if (data.color_temp_kelvin) { L.color_mode = "color_temp"; L.color_temp_kelvin = data.color_temp_kelvin; L.hs_color = L.rgb_color = null; }
          if (data.hs_color) { L.color_mode = "hs"; L.hs_color = data.hs_color; L.rgb_color = this.rgb(data.hs_color); L.color_temp_kelvin = null; }
          if (data.rgb_color) { L.color_mode = "hs"; L.rgb_color = data.rgb_color; L.hs_color = this.hs(data.rgb_color); L.color_temp_kelvin = null; }
          if (data.effect !== undefined) L.effect = /^(off|effect_stop)$/.test(data.effect) ? null : data.effect;
          else if (data.color_temp_kelvin || data.hs_color || data.rgb_color) L.effect = null;
          this.last[id] = L;
          if (!L.brightness) this.set(id, "off", { brightness: null }); else this.set(id, "on", L);
        } else this.set(id, "off", { brightness: null, color_mode: null });
      } else if (dom === "climate") {
        const m = svc === "set_hvac_mode" ? data.hvac_mode : svc === "turn_off" ? "off" : svc === "turn_on" ? "heat" : data.hvac_mode || s.state;
        const x = { ...(data.temperature !== undefined ? { temperature: data.temperature } : {}), ...(data.fan_mode ? { fan_mode: data.fan_mode } : {}) }, want = x.temperature || a.temperature, cur = a.current_temperature;
        this.set(id, m, { ...x, hvac_action: m === "off" ? "off" : m === "heat" ? (want > cur ? "heating" : "idle") : want < cur ? "cooling" : "idle" });
      } else if (dom === "cover") {
        const to = svc === "open_cover" ? 100 : svc === "close_cover" ? 0 : svc === "set_cover_position" ? data.position : svc === "toggle" ? (a.current_position > 0 ? 0 : 100) : a.current_position;
        this.set(id, to > 0 ? "open" : "closed", { current_position: to, is_closed: to === 0 });
      } else if (dom === "fan") {
        const p = data.percentage;
        if (svc === "set_percentage") this.set(id, p ? "on" : "off", { percentage: p }); else { const n = flip("on", "off"); this.set(id, n, { percentage: n === "on" ? p || a.percentage || 50 : 0 }); }
      } else if (dom === "lock") this.set(id, svc === "lock" ? "locked" : "unlocked");
      else if (dom === "media_player") this.media(svc, id, data);
      else if (dom === "input_boolean" || dom === "switch") this.set(id, flip("on", "off"));
      else if (svc === "select_option") this.set(id, data.option);
      else if (svc === "set_value") this.set(id, String(data.value));
      else if (svc === "set_datetime") this.set(id, data.datetime || (data.timestamp ? iso(data.timestamp * 1000).slice(0, 19).replace("T", " ") : s.state));
      else if (dom === "button") {
        const run = id.includes("resume");
        this.set("sensor.dishwasher_operation_state", run ? "run" : "pause");
        this.set("button.dishwasher_pause_program", run ? "unknown" : "unavailable");
        this.set("button.dishwasher_resume_program", run ? "unavailable" : "unknown");
      }
    }

    media(svc, id, data) {
      const s = this.states[id], a = s.attributes, live = s.state === "playing";
      if (svc === "media_play_pause") svc = live ? "media_pause" : "media_play";
      if (svc === "media_pause") this.set(id, "paused", { media_position: this.pos(id), media_position_updated_at: iso(Date.now()) });
      else if (svc === "media_play" || svc === "turn_on") this.playing(id, a.media_title ? a.media_position || 0 : 0);
      else if (svc === "media_stop" || svc === "turn_off") this.set(id, "idle", { media_title: null, media_artist: null, entity_picture: null });
      else if (svc === "media_next_track") { this.song++; this.playing(id, 0); }
      else if (svc === "media_previous_track") { if (this.pos(id) < 4) this.song += SONGS.length - 1; this.playing(id, 0); }
      else if (svc === "media_seek") this.playing(id, data.seek_position, s.state);
      else if (svc === "volume_set") this.set(id, null, { volume_level: data.volume_level });
      else if (svc === "volume_up" || svc === "volume_down") this.set(id, null, { volume_level: Math.max(0, Math.min(1, (a.volume_level || 0) + (svc === "volume_up" ? 0.05 : -0.05))) });
      else if (svc === "volume_mute") this.set(id, null, { is_volume_muted: data.is_volume_muted });
      else if (svc === "shuffle_set") this.set(id, null, { shuffle: data.shuffle });
      else if (svc === "repeat_set") this.set(id, null, { repeat: data.repeat });
      else if (svc === "join" || svc === "unjoin") {
        const all = svc === "join" ? [...new Set([id, ...(a.group_members || []), ...(data.group_members || [])])] : (a.group_members || []).filter((x) => x !== id);
        const p = live ? this.pos(id) : 0;
        if (svc === "unjoin") this.set(id, "idle", { group_members: [id], media_title: null, media_artist: null, entity_picture: null });
        all.filter((x) => this.states[x]).forEach((x) => { this.set(x, null, { group_members: all }); if (svc === "join" && live && x !== id) this.playing(x, p); });
      }
    }

    rgb([h, s]) { const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; }

    hs([r, g, b]) { const x = Math.max(r, g, b), d = x - Math.min(r, g, b), h = !d ? 0 : x === r ? ((g - b) / d) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [Math.round((h * 60 + 360) % 360), x ? Math.round((d / x) * 100) : 0]; }

    tell(type, data) { this.subs.filter((s) => s.type === type).forEach((s) => setTimeout(() => s.cb(clone(data)), 0)); }

    list() { return { boards: clone(this.reg), mine: "main" }; }

    changed() { this.tell("hemma/layout/subscribe", { boards: true }); return this.list(); }

    ws(m) {
      const t = m.type, board = m.board && m.board !== "auto" && this.boards[m.board] ? m.board : "main";
      switch (t) {
        case "lovelace/resources": return ["hemma-i18n", "hemma-core", "hemma-icons", "hemma-cards"].map((n) => ({ id: n, type: "module", url: `${BASE}hemma_scripts/${n}.js` }));
        case "lovelace/dashboards/list": return [{ id: "a", url_path: "hemma-dashboard", title: "Hemma", mode: "storage", show_in_sidebar: false }, { id: "b", url_path: "hemma-dashboard-mobile", title: "Hemma Mobile", mode: "storage", show_in_sidebar: false }];
        case "lovelace/config": return clone(this.boards.main[/mobile$/.test(m.url_path || "") ? "mobile" : "desktop"]);
        case "lovelace/config/save": this.boards.main[/mobile$/.test(m.url_path || "") ? "mobile" : "desktop"] = clone(m.config); return null;
        case "hemma/native/get": return { layout: clone(this.d.native), versions: 0 };
        case "hemma/native/save": this.d.native = clone(m.layout); return { versions: 0 };
        case "hemma/native/dash": return { dash: m.dash };
        case "hemma/native/history/list": return { items: this.history.filter((i) => !m.dash || i.dash === m.dash).map(({ snap, ...i }) => i) };
        case "hemma/native/history/get": { const i = this.history.find((x) => x.id === m.item); return i ? { item: clone(i) } : fail("not_found"); }
        case "hemma/native/history/add": { const i = { id: String(Date.now()), at: Math.floor(Date.now() / 1000), dash: m.dash, name: m.name || "", pinned: false, user: "Alex", n: m.n || 0, lines: m.lines || [], snap: clone(m.snap) }; this.history.push(i); const { snap, ...b } = i; return { item: b }; }
        case "hemma/native/history/update": { const i = this.history.find((x) => x.id === m.item); if (!i) return fail("not_found"); if (m.delete) this.history = this.history.filter((x) => x !== i); else Object.assign(i, m.name !== undefined ? { name: m.name } : {}, m.pinned !== undefined ? { pinned: m.pinned } : {}); return { ok: true }; }
        case "hemma/layout/dashboards": return { ...clone(this.boards[board]), owned: true, ...("board" in m ? { board, ...this.list() } : {}) };
        case "hemma/layout/save_dashboards": { const b = this.boards[board]; Object.assign(b, { rev: b.rev + 1, desktop: clone(m.desktop) }, m.mobile ? { mobile: clone(m.mobile) } : {}); this.tell("hemma/layout/subscribe", { rev: b.rev, board }); return { rev: b.rev, notes: [] }; }
        case "hemma/layout/versions": return { versions: [] };
        case "hemma/boards/list": return this.list();
        case "hemma/boards/people": return { people: [{ id: "alex", name: "Alex", picture: null }, { id: "sam", name: "Sam", picture: null }] };
        case "hemma/boards/create": { const id = "b_" + Math.random().toString(16).slice(2, 10); this.boards[id] = clone(this.boards[m.source] || (m.desktop ? { rev: 1, desktop: m.desktop, mobile: m.mobile } : this.boards.main)); this.reg.push({ id, name: m.name || "", icon: m.icon || "", users: [], devices: 0 }); this.assign(id, m.users); return { id, ...this.changed() }; }
        case "hemma/boards/update": { const b = this.reg.find((x) => x.id === m.board); if (!b) return fail("not_found"); ["name", "icon"].forEach((k) => { if (m[k] !== undefined) b[k] = m[k]; }); this.assign(b.id, m.users); return this.changed(); }
        case "hemma/boards/delete": this.reg = this.reg.filter((x) => x.id !== m.board || x.id === "main"); delete this.boards[m.board]; return this.changed();
        case "hemma/boards/device": return this.list();
        case "hemma/photos/sign": return { names: [], signed: {}, days: 7 };
        case "hemma/home/set_status_badge": { const L = this.home.status_badges, at = L.findIndex((b) => b.id === m.badge.id); if (at >= 0) L[at] = m.badge; else L.push(m.badge); this.tell("hemma/home/subscribe", this.home); return null; }
        case "hemma/home/remove_status_badge": this.home.status_badges = this.home.status_badges.filter((b) => b.id !== m.badge_id); this.tell("hemma/home/subscribe", this.home); return null;
        case "hemma/home/set_entity": this.home.entities[m.entity_id] = { ...this.home.entities[m.entity_id], ...m.options }; this.tell("hemma/home/subscribe", this.home); return null;
        case "hemma/notify/clear": this.cleared = { cleared_at: m.all ? Date.now() : this.cleared.cleared_at, ids: { ...this.cleared.ids, ...m.ids } }; this.tell("hemma/notify/subscribe", this.cleared); return null;
        case "hemma/vacuum/areas": return {};
        case "hemma/theme/get": return { all: false };
        case "hemma/hazard/get": return { on: false };
        case "hemma/setup/check": return { ok: true, issues: [] };
        case "hemma/helpers/select_options": return {};
        case "history/history_during_period": return this.past(m);
        case "recorder/statistics_during_period": return this.stats(m);
        case "logbook/get_events": return [];
        case "repairs/list_issues": return { issues: [] };
        case "energy/get_prefs": return { energy_sources: [], device_consumption: Object.keys(DAILY).map((id) => ({ stat_consumption: id, name: this.states[id].attributes.friendly_name.replace(" Energy", "") })) };
        case "assist_pipeline/pipeline/list": return { pipelines: [], preferred_pipeline: null };
        case "frontend/get_user_data": return { value: m.key === "hemma_welcome" ? { seen: "99.0.0" } : this.user[m.key] || null };
        case "frontend/set_user_data": this.user[m.key] = m.value; return null;
        case "frontend/get_system_data": return { value: null };
        case "frontend/get_icons": return { resources: {} };
        case "config/area_registry/list": return Object.values(clone(this.d.areas));
        case "config/device_registry/list": return Object.values(clone(this.d.devices));
        case "config/entity_registry/list": return Object.values(clone(this.d.entities));
        case "config/entity_registry/get": { const e = this.d.entities[m.entity_id]; return e ? { ...clone(e), options: {}, aliases: [] } : fail("not_found"); }
        case "config/auth/list": return [{ id: "alex", name: "Alex", username: "alex" }, { id: "sam", name: "Sam", username: "sam" }];
        case "config_entries/get": return [];
        case "manifest/get": return { domain: m.integration, name: title(m.integration), documentation: "" };
        case "call_service": this.serve(m.domain, m.service, { ...m.service_data, ...m.target }); if (m.service === "get_forecasts") return { context: {}, response: { [[].concat((m.target || {}).entity_id)[0]]: { forecast: this.forecast((m.service_data || {}).type) } } }; return { context: {}, response: null };
        default: console.debug("demo: no answer for", t); return fail("unknown_command", "Not available in the demo");
      }
    }

    assign(id, users) { if (users) this.reg.forEach((b) => { b.users = b.id === id ? [...users] : b.users.filter((u) => !users.includes(u)); }); }

    subscribe(cb, m) {
      const s = { type: m.type, cb };
      this.subs.push(s);
      const first = { "hemma/home/subscribe": this.home, "hemma/notify/subscribe": this.cleared, "hemma/hazard/subscribe": { open: {}, ended: [] }, "weather/subscribe_forecast": { type: m.forecast_type, forecast: this.forecast(m.forecast_type) }, "calendar/event/subscribe": { events: [] } }[m.type];
      if (first) setTimeout(() => cb(clone(first)), 0);
      return Promise.resolve(() => { this.subs = this.subs.filter((x) => x !== s); return Promise.resolve(); });
    }
  }

  const words = { not_home: "Away", heat_cool: "Heat/Cool", partlycloudy: "Partly Cloudy", "clear-night": "Clear, Night" };
  const title = (s) => words[s] || String(s).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  const num = (v, dp) => { const n = Number(v); return n.toLocaleString(undefined, dp === undefined ? { maximumFractionDigits: 2 } : { minimumFractionDigits: dp, maximumFractionDigits: dp }); };

  function makeHass(home) {
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const hass = {
      states: home.states, entities: home.d.entities, devices: home.d.devices, areas: home.d.areas, floors: {},
      user: { id: "alex", name: "Alex", is_admin: true, is_owner: true, credentials: [], mfa_modules: [] },
      language: "en", selectedLanguage: null, translationMetadata: { translations: {} },
      locale: { language: "en", number_format: "language", time_format: "language", date_format: "language", first_weekday: "language", time_zone: "local" },
      config: { location_name: "Home", latitude: 37.77, longitude: -122.42, elevation: 20, time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone, currency: "USD", country: "US", language: "en", version: "2026.12.3", state: "RUNNING", components: ["hemma", "history", "recorder", "light", "climate", "cover", "fan", "lock", "media_player", "sensor", "weather", "person", "sun", "sonos", "home_connect"], unit_system: { length: "mi", temperature: "°F", mass: "lb", volume: "gal", pressure: "psi", wind_speed: "mph", accumulated_precipitation: "in" } },
      themes: { default_theme: "default", default_dark_theme: null, themes: home.d.themes, darkMode: dark.matches, theme: "default" }, selectedTheme: null,
      panels: { hemma: { component_name: "custom", url_path: "hemma", title: "Home", config: { hemma: { dash: "hemma-dashboard", mobile: "hemma-dashboard-mobile", migrated: true } } }, "hemma-studio": { component_name: "custom", url_path: "hemma-studio", config: { _panel_custom: { name: "hemma-panel", module_url: `${BASE}hemma_panel/hemma-panel.js` } } } },
      services: {}, panelUrl: "hemma", dockedSidebar: "always_hidden", connected: true, enableShortcuts: false, vibrate: false, suspendWhenHidden: false, resources: {},
      auth: { data: { hassUrl: "" }, external: null }, localize: () => "", loadBackendTranslation: async () => () => "", loadFragmentTranslation: async () => () => "",
      hassUrl: (p) => p || "",
      callWS: async (m) => home.ws(m),
      callService: async (d, s, data, target) => { home.serve(d, s, { ...data, ...target }); home.push(); return { context: { id: "demo" } }; },
      callApi: async (method, path) => (/^calendars/.test(path) ? [] : fail("not_found")),
      fetchWithAuth: async (path) => {
        const json = (o) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });
        if (path.includes("/api/hemma/templates")) return fetch(`${BASE}hemma_panel/hemma-templates.json`);
        if (path.includes("/api/hemma/images")) return json({ images: home.d.rooms.map((n) => ({ name: n, url: `${BASE}hemma_assets/rooms/${n}.jpg`, file: n + ".jpg" })), directory: "" });
        return path.startsWith("/api/") ? new Response("", { status: 404 }) : fetch(path);
      },
      sendWS: () => {},
      formatEntityState: (o, st) => {
        const s = st === undefined ? o && o.state : st, a = (o && o.attributes) || {}, e = home.d.entities[o && o.entity_id] || {};
        if (s === "unavailable" || s === "unknown") return title(s);
        if (a.device_class === "timestamp" && !Number.isNaN(Date.parse(s))) return new Date(s).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
        if (s !== "" && Number.isFinite(Number(s))) return num(s, e.display_precision) + (a.unit_of_measurement ? (/^(%|°)/.test(a.unit_of_measurement) ? "" : " ") + a.unit_of_measurement : "");
        return title(s);
      },
      formatEntityAttributeValue: (o, k, v) => { const x = v === undefined ? ((o && o.attributes) || {})[k] : v; return x === null || x === undefined ? "" : typeof x === "number" ? num(x) + (/temp/.test(k) ? "°" : /percentage|position|humidity/.test(k) ? "%" : "") : title(x); },
      formatEntityAttributeName: (o, k) => title(k),
      formatEntityName: (o) => ((o && o.attributes) || {}).friendly_name || "",
    };
    hass.connection = {
      connected: true, haVersion: "2026.12.3", options: {},
      sendMessagePromise: async (m) => { const r = await home.ws(m); if (m.type === "call_service") home.push(); return r; },
      subscribeMessage: (cb, m) => home.subscribe(cb, m), subscribeEvents: () => Promise.resolve(() => Promise.resolve()),
      addEventListener: () => {}, removeEventListener: () => {},
    };
    return hass;
  }

  const nest = (tag) => { const e = document.createElement(tag); if (!e.shadowRoot) e.attachShadow({ mode: "open" }); return e; };
  class Plain extends HTMLElement {}
  ["home-assistant-main", "partial-panel-resolver", "notification-manager"].forEach((n) => customElements.define(n, class extends Plain {}));

  customElements.define("ha-icon", class extends HTMLElement {
    static get observedAttributes() { return ["icon"]; }
    set icon(v) { this.setAttribute("icon", v || ""); }
    get icon() { return this.getAttribute("icon"); }
    connectedCallback() { this.attributeChangedCallback(); }
    async attributeChangedCallback() {
      const id = this.getAttribute("icon") || "", n = id.replace(/^mdi:/, "");
      if (!this.isConnected || !n || n === this._n) return;
      this._n = n;
      const R = this.shadowRoot || this.attachShadow({ mode: "open" }), get = (f) => (icons[f] = icons[f] || fetch(`${BASE}static/mdi/${f}.json`).then((r) => r.json()));
      try {
        const parts = (await get("iconMetadata")).parts;
        const p = parts.filter((x) => x.start === undefined || n >= x.start).pop(), d = (await get(p.file))[n];
        if (d && this._n === n) R.innerHTML = `<style>:host{display:inline-flex;align-items:center;justify-content:center;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);vertical-align:middle;fill:currentcolor}svg{width:100%;height:100%}</style><svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
      } catch (e) {}
    }
  });
  const icons = {}, DOMAIN = { light: "lightbulb", sensor: "eye", binary_sensor: "radiobox-blank", switch: "toggle-switch", person: "account", lock: "lock", camera: "video", weather: "weather-partly-cloudy", update: "package-up", button: "gesture-tap-button", input_boolean: "toggle-switch" };
  customElements.define("ha-state-icon", class extends HTMLElement {
    set stateObj(s) {
      const i = this.firstElementChild || this.appendChild(document.createElement("ha-icon"));
      i.icon = this.icon || s.attributes.icon || "mdi:" + (DOMAIN[s.entity_id.split(".")[0]] || "eye");
    }
  });

  window.loadCardHelpers = async () => ({
    createCardElement: (c) => {
      const e = document.createElement(String(c.type).replace(/^custom:/, ""));
      if (e.setConfig) e.setConfig(c);
      return e;
    },
  });

  window.__demo = { Home, makeHass };

  customElements.define("home-assistant", class extends HTMLElement {
    provideHass(el) {
      (this._fed = this._fed || new Set()).add(el);
      el.hass = this.hass;
    }
    async connectedCallback() {
      if (this._on) return;
      this._on = true;
      const root = this.attachShadow({ mode: "open" });
      let home;
      if (inFrame) home = window.parent.__demoHome;
      else {
        const data = await fetch(`${BASE}data.json`).then((r) => r.json());
        home = window.__demoHome = new Home(data);
        home.views = [];
        home.push = () => home.views.forEach((f) => f());
      }
      const hass = makeHass(home), main = nest("home-assistant-main"), page = document.createElement("partial-panel-resolver");
      this.hass = hass;
      main.shadowRoot.appendChild(page);
      root.append(main, nest("notification-manager"));
      root.addEventListener("hass-notification", (e) => note((e.detail || {}).message || ""));
      this.addEventListener("hass-notification", (e) => note((e.detail || {}).message || ""));
      window.addEventListener("hass-more-info", () => note("This opens the Home Assistant details, which aren't in the demo"));
      window.addEventListener("hass-toggle-menu", () => note("This opens the Home Assistant sidebar, which isn't in the demo"));
      window.addEventListener("hass-action", () => note("Not available in the demo"));
      await import(`${BASE}hemma_scripts/hemma-theme.js`).catch((e) => console.warn(e));
      for (const n of ["hemma-i18n", "hemma-core", "hemma-icons", "hemma-cards"]) await import(`${BASE}hemma_scripts/${n}.js`).catch((e) => console.error("demo:", n, e));
      await import(`${BASE}hemma_panel/hemma-native.js`);
      const app = document.createElement("hemma-native-panel");
      app.panel = hass.panels.hemma;
      app.hass = hass;
      page.appendChild(app);
      const draw = () => { this.hass = app.hass = { ...this.hass, states: home.states }; (this._fed || []).forEach((el) => { el.hass = this.hass; }); if (window.hemmaTheme) window.hemmaTheme.apply(); };
      home.views.push(draw);
      if (inFrame) window.addEventListener("pagehide", () => { home.views = home.views.filter((f) => f !== draw); });
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => { this.hass = { ...this.hass, themes: { ...this.hass.themes, darkMode: e.matches } }; draw(); });
      if (!inFrame) setInterval(() => {
        Object.keys(home.states).forEach((id) => { if (home.states[id].state === "playing" && home.pos(id) >= home.states[id].attributes.media_duration) home.media("media_next_track", id, {}); });
        const w = home.states["sensor.home_power"];
        if (w) home.set("sensor.home_power", String(Math.round(wave("sensor.home_power", Date.now() * 20, 640, 60))));
        home.push();
      }, 15000);
    }
  });
})();

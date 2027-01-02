const BUILD = (import.meta.url.match(/[?&]v=(\d+)/) || [])[1] || "";
let PVD = "";
const HA_LOGO = "data:image/svg+xml,%3Csvg width=%22240%22 height=%22240%22 viewBox=%220 0 240 240%22 fill=%22none%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M229.39 109.153L130.61 10.3725C124.78 4.5425 115.23 4.5425 109.4 10.3725L10.61 109.153C4.78 114.983 0 126.512 0 134.762V224.762C0 233.012 6.75 239.762 15 239.762H107.27L66.64 199.132C64.55 199.852 62.32 200.262 60 200.262C48.7 200.262 39.5 191.062 39.5 179.762C39.5 168.462 48.7 159.262 60 159.262C71.3 159.262 80.5 168.462 80.5 179.762C80.5 182.092 80.09 184.322 79.37 186.412L111 218.042V102.162C104.2 98.8225 99.5 91.8425 99.5 83.7725C99.5 72.4725 108.7 63.2725 120 63.2725C131.3 63.2725 140.5 72.4725 140.5 83.7725C140.5 91.8425 135.8 98.8225 129 102.162V183.432L160.46 151.972C159.84 150.012 159.5 147.932 159.5 145.772C159.5 134.472 168.7 125.272 180 125.272C191.3 125.272 200.5 134.472 200.5 145.772C200.5 157.072 191.3 166.272 180 166.272C177.5 166.272 175.12 165.802 172.91 164.982L129 208.892V239.772H225C233.25 239.772 240 233.022 240 224.772V134.772C240 126.522 235.23 115.002 229.39 109.162V109.153Z%22 fill=%22%231D2126%22/%3E%3C/svg%3E";
const WXVB = {"clear-day":[25.7,25.44],"clear-night":[27.19,26.24],"cloudy":[28.27,23.5],"fog":[27.6,26.85],"lightning-rainy":[29.42,29.42],"partly-cloudy-day":[35.93,28.14],"rain":[27.6,27.02],"rain-heavy":[27.6,27.02],"snow":[29.17,29.17],"thunder":[29.42,29.42],"weather-mixed":[30.74,30.74],"wind":[24.45,24.45]};
const PV = (() => { try { const f = window.frameElement; return (f && f.dataset && f.dataset.hemmaPv) || ""; } catch (e) { return ""; } })();
const EMBED_C = `
  :host { --el-card: var(--edc, #424941) !important; --hv-panel: var(--edc, #424941) !important; --card-tint: var(--edc, #424941) !important; --pane: none !important; --g-blur: none !important; --g-rim: none !important; --ink: #fff !important; --ink-2: rgba(235,235,245,.6) !important; color-scheme: dark; }
  section.card { background: var(--edc, #424941) !important; border-radius: 14px !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
  section.card .row { min-height: 50px !important; }
  .band.detail .card.grouped > .subtitle.subtitle { text-transform: none !important; font-size: 15px !important; font-weight: 600 !important; letter-spacing: -.01em !important; color: rgba(235,235,245,.62) !important; }
  .sidehead.phonehead { text-transform: none !important; font-size: 15px !important; font-weight: 600 !important; letter-spacing: -.01em !important; color: rgba(235,235,245,.62) !important; }
  section.card .row > label { font-size: 16px !important; color: #fff !important; }
  section.card .row > input, section.card .combo input { font-size: 16px !important; color: rgba(235,235,245,.6) !important; }
  .band.detail .card .row > .combo.combo, .band.detail .card .row > div:not(.combo) > .combo.combo { background: transparent !important; box-shadow: none !important; }
  .detailbar { display: grid !important; grid-template-columns: 1fr auto 1fr !important; grid-template-rows: 44px !important; align-items: center !important; justify-items: stretch !important; height: auto !important; margin-bottom: 10px !important; column-gap: 8px; }
  .detailbar > .back { grid-column: 1 !important; grid-row: 1 !important; justify-self: start !important; height: 44px !important; }
  .detailbar > h3 { grid-column: 2 !important; grid-row: 1 !important; justify-self: center !important; }
  .detailbar > :not(.back):not(h3) { grid-column: 3 !important; grid-row: 1 !important; justify-self: end !important; }
  .detailbar .back { background: none !important; box-shadow: none !important; padding-left: 2px !important; height: 30px !important; color: rgba(235,235,245,.6) !important; font-weight: 500 !important; }
  .detailbar h3 { position: static !important; transform: none !important; width: auto !important; max-width: none !important; min-width: max-content !important; overflow: visible !important; text-overflow: clip !important; white-space: nowrap !important; flex: none !important; margin: 0 !important; text-align: center !important; font-size: 17px !important; line-height: 22px !important; font-weight: 600 !important; letter-spacing: -.01em !important; }
  :host(.is-light) { --el-card: #fff !important; --hv-panel: #fff !important; --card-tint: #fff !important; --ink: #000 !important; --ink-2: rgba(60,60,67,.6) !important; --ink-3: rgba(60,60,67,.3) !important; --hair: rgba(60,60,67,.18) !important; color-scheme: light; }
  :host(.is-light) section.card { background: #fff !important; }
  :host(.is-light) .band.detail .card.grouped > .subtitle.subtitle, :host(.is-light) .sidehead.phonehead { color: rgba(60,60,67,.6) !important; }
  :host(.is-light) section.card .row > label, :host(.is-light) .detailbar h3 { color: #000 !important; }
  :host(.is-light) section.card .row > input, :host(.is-light) section.card .combo input, :host(.is-light) .detailbar .back { color: rgba(60,60,67,.6) !important; }
`;
const NP_MIN = "input_boolean.hemma_now_playing_minimized";
const PV_DEV = { desktop: [1440, 900, 22], tablet: [1180, 820, 18], phone: [393, 852, 55] };
const SECTIONS = [
  ["climate", "Climate", ["climate", "fan", "humidifier", "cover", "water_heater"]],
  ["lights", "Lights", ["light"]],
  ["media", "Media", ["media_player"]],
  ["security", "Security", ["camera", "lock", "alarm_control_panel"]],
  ["other", "Other", []],
];
const CAT_ORDER = ["climate", "lights", "people", "media", "security", "energy", "status"];
const CATS = [["climate", "Climate", "fan"], ["lights", "Lights", "light"], ["people", "People", "person"], ["media", "Media", "media"], ["security", "Security", "lock-fill"], ["energy", "Energy", "energy"]];
const T = (k, en, v) => window._hemmaT ? window._hemmaT(k, en, v) : String(en).replace(/\{(\w+)\}/g, (m, p) => (v && p in v ? String(v[p]) : m));
const categoryLabel = (key, label) => key === "people" ? T("filter.presence", "People") : T("filter." + key, label);
// Focus sizes the camera row from a tile, so a row without one gets an invisible stand-in.
const FGHOST = '<div class="fgrp" style="visibility:hidden;pointer-events:none" aria-hidden="true"><div class="fgl">&nbsp;</div><div class="grid"><div class="t"></div></div></div>';
const DTF = new Map();
const dtf = (lang, o) => {
  const k = JSON.stringify(lang) + "|" + JSON.stringify(o);
  let f = DTF.get(k);
  if (!f) { if (DTF.size > 64) DTF.clear(); f = new Intl.DateTimeFormat(lang, o); DTF.set(k, f); }
  return f;
};
const fmtDT = (d, lang, o) => (isNaN(d) ? "Invalid Date" : dtf(lang, o).format(d));
const NPG = {
  pause: [14.6484, 19.3945, "M1.55859 19.3828L4.23047 19.3828C5.25 19.3828 5.78906 18.8438 5.78906 17.8125L5.78906 1.55859C5.78906 0.480469 5.25 0 4.23047 0L1.55859 0C0.539062 0 0 0.527344 0 1.55859L0 17.8125C0 18.8438 0.539062 19.3828 1.55859 19.3828ZM10.0781 19.3828L12.7383 19.3828C13.7695 19.3828 14.2969 18.8438 14.2969 17.8125L14.2969 1.55859C14.2969 0.480469 13.7695 0 12.7383 0L10.0781 0C9.04688 0 8.50781 0.527344 8.50781 1.55859L8.50781 17.8125C8.50781 18.8438 9.04688 19.3828 10.0781 19.3828Z"],
  play: [19.6289, 19.6992, "M2.13281 17.9766C2.13281 19.1367 2.80078 19.6875 3.59766 19.6875C3.94922 19.6875 4.3125 19.5703 4.67578 19.3828L18.3281 11.4023C19.3008 10.8398 19.6289 10.4531 19.6289 9.84375C19.6289 9.22266 19.3008 8.84766 18.3281 8.28516L4.67578 0.304688C4.3125 0.105469 3.94922 0 3.59766 0C2.80078 0 2.13281 0.550781 2.13281 1.71094Z"],
  next: [30.91, 17.43, "M3.253 2.324L3.253 15.105Q3.253 16.964 4.86 16.028L15.822 9.65Q17.429 8.714 15.822 7.779L4.86 1.4Q3.253 0.465 3.253 2.324ZM16.267 2.324L16.267 15.105Q16.267 16.964 17.874 16.028L28.835 9.65Q30.442 8.714 28.835 7.779L17.874 1.4Q16.267 0.465 16.267 2.324Z"],
  prev: [30.91, 17.43, "M27.653 2.324L27.653 15.105Q27.653 16.964 26.046 16.028L15.085 9.65Q13.478 8.714 15.085 7.779L26.046 1.4Q27.653 0.465 27.653 2.324ZM14.64 2.324L14.64 15.105Q14.64 16.964 13.033 16.028L2.072 9.65Q0.465 8.714 2.072 7.779L13.033 1.4Q14.64 0.465 14.64 2.324Z"],
};
const npg = (k) => { const [w, h, d] = NPG[k]; return `<svg viewBox="0 0 ${w} ${h}" style="height:${k === "prev" || k === "next" ? 14.4 : (20 * h / 19.3945).toFixed(2)}px;aspect-ratio:${w}/${h}" aria-hidden="true"><path d="${d}"/></svg>`; };
const ELIST = `
:host { --el-card: rgba(255,255,255,.09); --el-sep: rgba(255,255,255,.12); --el-2: rgba(235,235,245,.6); --el-1: #fff; --el-acc: #5ad8e6; }
:host(.is-light) { --el-card: rgba(255,255,255,.42); --el-sep: rgba(60,60,67,.16); --el-2: rgba(60,60,67,.6); --el-1: #000; --el-acc: #0a84b0; }
:host(.hvbg) { --el-card: var(--hv-panel, rgba(255,255,255,.1)); --el-acc: color-mix(in oklab, #5ad8e6 55%, #fff); }
.band.detail .card .row .combo.hasdot > input { padding-left: 22px !important; }
.band.detail .card .row .combo.hasdot2 > input { padding-left: 42px !important; }
.band.detail .card .row .combo.hasdot > .cdot.lead { left: 0 !important; }
.band.detail .card .row .combo.hasdot2 > .cdot.lead.dk { left: 20px !important; }
.band.detail :is(.col, .tilegrid) { background: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: none !important; padding: 0 !important; clip-path: none !important; border-radius: 0 !important; }
.band.detail :is(.col, .tilegrid)::before, .band.detail :is(.col, .tilegrid)::after { display: none !important; }
.col.badgecol > section.card:not([data-bid]) { order: 1; }
.band.detail .card .adv { margin: 0 !important; padding: 0 !important; position: relative; }
.band.detail .card .adv::before { content: ""; position: absolute; top: 0; left: 10px; right: 10px; height: .5px; background: var(--el-sep); }
.band.detail .card .advsum { display: flex !important; align-items: center; gap: 6px; width: 100%; min-height: 44px; padding: 0 10px !important; margin: 0 !important; box-sizing: border-box; font-size: 14px !important; font-weight: 400 !important; color: var(--el-2) !important; background: none !important; }
.band.detail .card .advsum .advplus { margin-left: auto !important; width: 26px !important; height: 26px !important; flex: none !important; }
.band.detail .card.grouped > .adv { margin-top: 10px !important; background: var(--el-card); border-radius: 12px; overflow: hidden; }
.band.detail .card.grouped > .adv::before { display: none; }
.band.detail .card.sel { background: none !important; padding: 0 !important; box-shadow: none !important; border: 0 !important; transition: none !important; }
.band.detail .card.sel:not(.grouped) { background: var(--el-card) !important; border-radius: 22px !important; overflow: hidden; }
.band.detail .card.grouped > .subcard { background: var(--el-card) !important; border: 0 !important; box-shadow: none !important; border-radius: 22px !important; margin: 0 !important; padding: 0 !important; overflow: hidden; }
.band.detail .card.grouped > .subtitle { margin: 22px 16px 7px !important; padding: 0 !important; font-size: 12px !important; font-weight: 600 !important; letter-spacing: .04em; text-transform: uppercase; color: var(--el-2) !important; }
.band.detail .card .row { position: relative; display: flex !important; align-items: center !important; gap: 12px; min-height: 48px; padding: 0 16px !important; margin: 0 !important; border: 0 !important; box-sizing: border-box; }
.band.detail .card .fieldwarn { padding: 0 16px 14px !important; margin-top: -6px; font-size: 13px !important; line-height: 1.35; }
.band.detail .card .row::before { display: none; }
.band.detail .card .row[style*="display: none"], .band.detail .card .row[style*="display:none"] { display: none !important; }
:host(.is-light) .gmenu.mac:not(.hv) { background: rgba(255,255,255,.62); box-shadow: 0 0 0 .5px rgba(0,0,0,.18), 0 10px 30px -8px rgba(0,0,0,.25); }
:host(.is-light) .gmenu.mac:not(.hv) button { color: #1c1c1e; }
:host(.is-light) .gmenu.mac:not(.hv) button.on::before { background: currentColor; }
.gmenu.mac:not(.hv) button.hl { color: #fff; }
.band.detail .card .row + .row::before, .band.detail .card .row + .shots + .row::before { display: block; content: ""; position: absolute; top: 0; left: 16px; right: 0; height: .5px; background: var(--el-sep); }
.band.detail .card .row > label { flex: 1 1 auto; min-width: 0; margin: 0 !important; align-self: center !important; padding: 0 !important; font-size: 15px !important; font-weight: 400 !important; color: var(--el-1) !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.band.detail .card .row > .drop { display: none !important; }
.band.detail .card .row > .combo, .band.detail .card .row > div:not(.combo):has(> .combo), .band.detail .card .row > input { flex: 0 1 56%; min-width: 0; width: auto !important; }
.band.detail .card .row > input.numf { flex: 0 0 76px; }
.band.detail .card .row .combo > input, .band.detail .card .row > input { height: 40px !important; min-height: 0 !important; background-color: transparent !important; border: 0 !important; box-shadow: none !important; border-radius: 0 !important; text-align: right; font-size: 15px !important; color: var(--el-2) !important; padding: 0 19px 0 0 !important; }
.band.detail .card .row .combo::after, .band.detail .card .row .colorfield::after { right: 0 !important; }
.band.detail .card .row > input { padding-right: 0 !important; }
.band.detail .card .row > input.tfield { flex: none; width: auto !important; margin-left: auto !important; text-align: right; }
.band.detail .card .row > input.tfield::-webkit-date-and-time-value { text-align: right; }
.band.detail .card .row > .combo:not(.hasent), .band.detail .card .row > div:not(.combo):not(.chipwrap):has(> .combo) { flex: 0 1 auto; max-width: 64%; }
.band.detail .card .row > div:not(.combo) > .combo { width: auto !important; }
.band.detail .card .row > div.chipwrap.chipwrap.chipwrap { flex: 1 1 100%; max-width: none; width: 100% !important; margin: 0 !important; }
.band.detail .card .row > .chipwrap .chips { margin: 8px 0 2px; gap: 8px; }
.band.detail .card .row > .chipwrap .chip { font-size: 15px; padding: 6px 6px 6px 14px; gap: 8px; color: var(--el-1); }
.band.detail .card .row > .chipwrap .chip button { width: 22px; height: 22px; flex-basis: 22px; font-size: 14px; }
.band.detail .card .row > .chipwrap > .combo { width: 100% !important; margin: 0 !important; padding: 0 !important; }
.band.detail .card .row > .chipwrap > .combo::after, .band.detail .card .row > .chipwrap > .combo > .entglyph { display: none !important; }
.band.detail .card .row > div.chipwrap.chipwrap.chipwrap > .combo.combo.combo > input { text-align: left !important; padding: 0 !important; color: var(--hemma-color-blue, #0a84ff) !important; cursor: pointer; }
.band.detail .card .row > .chipwrap > .combo > input::placeholder { color: var(--hemma-color-blue, #0a84ff); opacity: 1; }
.band.detail .card .row.lrow > label { flex: 1 1 auto; min-width: 0; }
.band.detail .card .row.lsubrow { padding-left: 52px !important; }
.band.detail .card .row.lrow { gap: 12px; align-items: center; }
.band.detail .card .row.lrow > .sicon { --sicon: 30px; flex: 0 0 30px; }
.band.detail .card .subhead.lhead { border-top: 0 !important; padding-top: 18px !important; }
.band.detail .card .row.lrow > .drop { display: grid !important; place-items: center; flex: none; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 50%; opacity: 1; background: #ff453a; color: #fff; box-shadow: none; cursor: pointer; }
.band.detail .card .row.lrow > .drop svg { width: 12px; height: 12px; }
.band.detail .card .row.laddrow > .combo { flex: 1 1 100%; max-width: none; width: 100% !important; margin: 0 !important; padding: 0 !important; }
.band.detail .card .row.laddrow > .combo::after, .band.detail .card .row.laddrow > .combo > .entglyph { display: none !important; }
.band.detail .card .row.laddrow > .combo.combo.combo > input { text-align: left !important; padding: 0 !important; color: var(--hemma-color-blue, #0a84ff) !important; cursor: pointer; }
.band.detail .card .row.laddrow > .combo > input::placeholder { color: var(--hemma-color-blue, #0a84ff); opacity: 1; }
.band.detail .card .row > .chipwrap .none { font-size: 13px; color: var(--el-2); margin: 0 0 8px; }
.band.detail .card .row .combo:not(.hasent) > input { field-sizing: content; width: auto !important; min-width: 48px; max-width: 100%; }
.band.detail .card .row.lst > label { display: none; }
.band.detail .card .row.lst > .combo.hasent { flex: 1 1 auto; }
.band.detail .card .row:not(.lst) > .combo.hasent { flex: 0 1 60%; }
.band.detail .card .row.entrow:not(.lst) > label { flex: none; max-width: 44%; }
.band.detail .card .row.entrow:not(.lst) > .combo.hasent { flex: 1 1 auto; min-width: 0; max-width: none; }
.band.detail .card .row:not(.lst) > .combo.hasent > .entglyph { display: none !important; }
.band.detail .card .row:not(.lst) > .combo.hasent > input { padding-left: 0 !important; text-align: right !important; color: var(--el-2) !important; }
.band.detail .card .row.lst > .combo.hasent > input { text-align: left; color: var(--el-1) !important; padding-left: 36px !important; }
.band.detail .card .row > .combo.hasent > .entglyph { left: 0 !important; }
.band.detail .card .row > .sw { flex: none; margin: 0 !important; }
.band.detail .card .colorfield { background: transparent !important; box-shadow: none !important; border: 0 !important; color: var(--el-1) !important; font-size: 15px !important; padding-right: 19px !important; }
.band.detail :is(.card, .tile) .addrow { all: unset; box-sizing: border-box; position: relative; display: flex !important; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 0 16px; font-size: 15px; color: var(--el-acc); cursor: pointer; }
.band.detail :is(.card, .tile) .addrow i { flex: none; width: 20px; height: 20px; background: currentColor; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M10 1a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm1 4.5v3.5h3.5v2H11v3.5H9V11H5.5V9H9V5.5z' fill='black'/%3E%3C/svg%3E") center/contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M10 1a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm1 4.5v3.5h3.5v2H11v3.5H9V11H5.5V9H9V5.5z' fill='black'/%3E%3C/svg%3E") center/contain no-repeat; }
.band.detail :is(.card, .tile) .addrow:hover { background: rgba(127,127,127,.08); }
.band.detail :is(.card, .tile) .addrow::before { content: ""; position: absolute; top: 0; left: 16px; right: 0; height: .5px; background: var(--el-sep); }
.band.detail .card .shots { padding: 14px 16px 6px !important; margin: 0 !important; }
.band.detail .card .shot .cap { color: var(--el-2) !important; font-size: 12.5px !important; }
.phonepanel .chead h2, .grouprow .chead h2, .badgecol .card .chead h2 { font-size: 15px !important; font-weight: 400 !important; }
.tilegrid .tile .thead .grow, .sortstrip .bandtog { font-size: 15px !important; font-weight: 400 !important; }
.band.detail .card .row:has(> .chipwrap) { flex-wrap: wrap; row-gap: 8px; padding: 12px 16px !important; }
.band.detail .card .row:has(> .chipwrap) > label { flex: 1 1 100%; }
.phonelist.phtop > h2.sidehead { color: rgba(235,235,245,.62) !important; }
.phonelist.phtop > h2.sidehead.sidehead { font-size: 15px !important; font-weight: 600 !important; line-height: 1.3 !important; letter-spacing: -.01em !important; padding: 0 !important; margin: 26px var(--card-pad-h, 16px) 8px !important; }
.phonelist.phtop > h2.sidehead.sidehead:first-of-type { margin-top: 18px !important; }
:host(.tileonly) .detailbar, :host(.tileonly) .phback { display: none !important; }
:host .band .card:not(.shut) .row.scenecolors.scenecolors.scenecolors { display: grid !important; grid-template-columns: minmax(0,1fr) !important; align-items: stretch !important; gap: 0 !important; }
.row.scenecolors > .schead > label { font-size: 17px !important; font-weight: 400 !important; }
.phonelist > .col.phonepanel:has(> .phred) { margin-top: 26px; }
.phonelist > h2.sidehead:not(:first-of-type), .phonelist.phtop > h2.sidehead { font-size: 12px !important; font-weight: 600 !important; letter-spacing: .04em; text-transform: uppercase; }
.detailbar .back { font-size: 15px !important; }
.detailbar > h3 { font-size: 16px !important; }
.col.phonepanel, .band.detail .card.sel:not(.grouped), .band.detail .card.grouped > .subcard { border-radius: 12px !important; }
.col.phonepanel { clip-path: inset(0 round 12px) !important; }
.band.detail .col.phonepanel { clip-path: none !important; }
.band.detail .card.grouped > :is(.subcard, .gfoot, .camnote) + .subcard { margin-top: 20px !important; }
.band.detail .card.grouped > :is(.gfoot, .camnote) { padding-left: 10px !important; padding-right: 10px !important; }
.band.detail .card.grouped > .subtitle { margin: 20px 10px 8px !important; font-size: 13px !important; font-weight: 700 !important; letter-spacing: 0; text-transform: none; color: var(--el-1) !important; }
.band.detail .card .row { min-height: 50px; padding: 0 10px !important; gap: 10px; }
.band.detail .card :is(.empty-note, .cdesc, .subhead) { padding-left: 10px !important; padding-right: 10px !important; }
.band.detail .card .row + .row::before, .band.detail .card .row + .shots + .row::before, .band.detail :is(.card, .tile) .addrow::before { left: 10px !important; right: 10px !important; }
.band.detail .card .row > label, .band.detail .card .colorfield, .band.detail .card .colorfield .clabel { font-size: 14px !important; }
.band.detail .card .row .combo > input, .band.detail .card .row > input { height: 30px !important; font-size: 14px !important; color: var(--el-1) !important; }
@media (hover: hover) and (pointer: fine) {
  :host { --el-btn: rgba(255,255,255,.13); }
  :host(.is-light) { --el-btn: rgba(0,0,0,.06); }
  .band.detail .card .row > .combo:not(.hasent), .band.detail .card .row > div:not(.combo) > .combo { height: 26px; border-radius: 7px; background: var(--el-btn) !important; }
  .band.detail .card .row > .combo:not(.hasent) > input, .band.detail .card .row > div:not(.combo) > .combo > input { height: 26px !important; padding: 0 24px 0 10px !important; text-align: left; }
  .band.detail .card .row > .combo:not(.hasent)::after, .band.detail .card .row > div:not(.combo) > .combo::after, .band.detail .card .row .colorfield::after { right: 0 !important; }
  .band.detail .card .row > .combo:not(.hasent) > input, .band.detail .card .row > div:not(.combo) > .combo > input { padding-right: 19px !important; }
  .band.detail .card .row .combo.hasdot > input { padding-left: 30px !important; }
  .band.detail .card .row .combo.hasdot2 > input { padding-left: 50px !important; }
  .band.detail .card .row .combo.hasdot > .cdot.lead { left: 8px !important; }
  .band.detail .card .row .combo.hasdot2 > .cdot.lead.dk { left: 28px !important; }
}
.band.detail .card .row.lst > .combo.hasent > input { padding-left: 30px !important; }
.band.detail .card .row > .combo.hasent > .entglyph { top: 50% !important; bottom: auto !important; margin: 0 !important; transform: translateY(-50%) scale(.85) !important; transform-origin: left center; }
.band.detail :is(.card, .tile) .addrow { min-height: 44px; padding: 0 10px; font-size: 14px; gap: 13px; }
.band.detail :is(.card, .tile) .addrow i { width: 17px; height: 17px; }
.band.detail .card .row:has(> .chipwrap) { padding: 11px 10px !important; }
.band.detail .card .shots { padding: 12px 10px 34px !important; }
.sw { box-sizing: border-box; width: 38px !important; height: 22px !important; flex: 0 0 38px !important; }
.sw::after { top: 2px !important; left: 2px !important; width: 22px !important; height: 18px !important; }
.sw[aria-checked="true"]::after { transform: translateX(12px) !important; }
.phonepanel .chead h2, .grouprow .chead h2, .badgecol .card .chead h2, .tilegrid .tile .thead .grow, .sortstrip .bandtog { font-size: 14px !important; }
@media (pointer: coarse) {
  .col.phonepanel, .band.detail .card.sel:not(.grouped), .band.detail .card.grouped > .subcard { border-radius: 14px !important; }
  .col.phonepanel { clip-path: inset(0 round 14px) !important; }
  .band.detail .col.phonepanel { clip-path: none !important; }
  .band.detail .card .row, .band.detail :is(.card, .tile) .addrow { padding: 0 14px !important; }
  .band.detail .card .row + .row::before, .band.detail .card .row + .shots + .row::before, .band.detail :is(.card, .tile) .addrow::before { left: 14px !important; right: 14px !important; }
  .band.detail .card .row > label, .band.detail .card .row .combo > input, .band.detail .card .row > input, .band.detail .card .colorfield, .band.detail :is(.card, .tile) .addrow, .band.detail .card.grouped > .subtitle { font-size: 15px !important; }
  .band.detail .card.grouped > .subtitle { margin: 20px 14px 8px !important; }
  .band.detail .card.grouped > :is(.gfoot, .camnote) { padding-left: 14px !important; padding-right: 14px !important; }
  .sw { width: 50px !important; height: 30px !important; flex: 0 0 50px !important; }
  .sw::after { width: 32px !important; height: 26px !important; }
  .sw[aria-checked="true"]::after { transform: translateX(14px) !important; }
  .phonepanel .chead h2, .grouprow .chead h2, .badgecol .card .chead h2, .tilegrid .tile .thead .grow, .sortstrip .bandtog { font-size: 15px !important; }
}
`;
const TILE_ROWS = `
.band.detail .tile.tnew .tbody .row > .combo.hasicon.hasicon > input { padding-left: 40px !important; text-align: right !important; }
.band.detail .tile.tnew .tbody .row > .combo > .eidline { position: absolute; top: calc(50% + 4px); right: 19px; max-width: calc(100% - 19px); font-size: 11.5px; line-height: 1.2; color: var(--el-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none; }
.band.detail .tile.tnew .tbody .row.hasid > .combo > input { transform: translateY(-8px); }
.band.detail .tile.tnew .tilehero { border-radius: 12px; }
@media (pointer: coarse) { .band.detail .tile.tnew .tilehero { border-radius: 14px; } }
`;
// One set of rules: whatever styles a settings page also styles a tile's page.
const asTile = (css) => css.replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, body) => {
  const t = sel.split(/,(?![^(]*\))/).filter((x) => x.includes(".band.detail .card")).map((x) => x.trim()
    .replace(".card.grouped >", ".tile.tnew.grouped .tbody >").replace(".card.sel", ".tile.tnew.sel").replace(".detail .card ", ".detail .tile.tnew .tbody "));
  return t.length ? `${m}\n${t.join(", ")} {${body}}` : m;
});
const TAB_SVG = '<svg viewBox="0 0 24 19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.2" y="1.2" width="21.6" height="16.6" rx="4.5"/><path d="M8.6 1.2v16.6"/></svg>';
const EN_WIDE = `
  :host { padding: 0 !important; }
  .cat-cards.en-row { grid-template-columns: repeat(auto-fit, minmax(min(100%, 430px), 1fr)); gap: 10px; align-items: stretch; max-width: 1250px; }
  .cat-cards.en-row > .cat-en:first-child { border-radius: 26px; padding-bottom: 16px; }
  .cat-cards.en-row > .cat-en:first-child .lgs { display: var(--lgd, grid); }
  .cat-cards.en-row > .cat-en + .cat-en { border-radius: 26px; padding-top: 18px; }
  .cat-cards.en-row > .cat-en + .cat-en > .k { display: flex; }
  .cat-cards.en-row > .cat-en + .cat-en > .sub { display: block; }
  .cat-cards.en-row > .cat-en + .cat-en > :is(.split, .foot) { display: flex; }
  .cat-cards.en-row > .cat-en + .cat-en .dvs { overflow-y: auto; }
`;
const HPIN = `url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M12.6 2.4a1 1 0 0 1 1.5 0l3.5 3.5a1 1 0 0 1 0 1.5l-2.3 1.2-2.6 2.6.3 3.2a1 1 0 0 1-1.7.8l-2.6-2.6-4.2 4.2a.7.7 0 0 1-1-1l4.2-4.2-2.6-2.6a1 1 0 0 1 .8-1.7l3.2.3 2.6-2.6z"/></svg>')}')`;
const HCLK = `url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="black" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.2"/><path d="M10 5.8V10l2.8 1.8"/></svg>')}')`;
const CHEV = `url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 15"><path d="M1.5 1.5 7.5 7.5 1.5 13.5" fill="none" stroke="black" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>')}')`;
const PLUS = `url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><path d="M9 3v12M3 9h12" fill="none" stroke="black" stroke-width="2.2" stroke-linecap="round"/></svg>')}')`;
const TOGGLE = ["light", "switch", "fan", "input_boolean", "humidifier", "cover", "lock"];
const PANELS = { light: "light", cover: "cover", fan: "fan", climate: "thermostat", humidifier: "humidifier", lock: "lock", plant: "plant", media_player: "media", vacuum: "vacuum", timer: "timer", person: "person" };
const TEAL = "var(--hemma-color-teal, #00C3D0)", YEL = "var(--hemma-color-yellow, #FFCC00)";
const FALLBACK_C = "var(--hemma-icon-fallback-color, rgba(255,255,255,0.95))";
const ON_COLOR = { light: YEL, fan: TEAL, humidifier: TEAL, climate: TEAL, vacuum: "var(--hemma-badge-vacuum-color, var(--hemma-color-orange, #FF9230))", cover: TEAL, media_player: TEAL, lock: TEAL, plant: YEL, timer: "var(--hemma-color-orange, #FF9230)", person: "var(--hemma-color-blue, #0A84FF)" };
const domainOf = (id) => String(id).split(".")[0];
let NATIVE_NBK = false;
let NATIVE_NPC = false;
const CSS_ESC = (v) => (window.CSS && window.CSS.escape ? window.CSS.escape(String(v)) : String(v).replace(/["\\]/g, "\\$&"));
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PH = (u) => (window.hemmaPhotoUrl ? window.hemmaPhotoUrl(u) : u);
const escU = (t) => esc(String(t == null ? "" : t).replace(/['"()\\]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()));

const LOFF = `<svg width="20" height="20" viewBox="0 0 20.7836 24.0727" fill="currentColor" aria-hidden="true" style="display:block"><path d="M10.3918 23.0848C8.86755 23.0848 7.59522 22.3519 7.52257 21.2266L13.2528 21.2266C13.1698 22.3519 11.9057 23.0848 10.3918 23.0848ZM14.0476 19.6907C14.0476 20.006 13.8028 20.2612 13.4792 20.2612L7.29616 20.2612C6.98082 20.2612 6.72567 20.006 6.72567 19.6907C6.72567 19.3671 6.98082 19.1223 7.29616 19.1223L13.4792 19.1223C13.8028 19.1223 14.0476 19.3671 14.0476 19.6907ZM5.70096 8.39137C6.28337 10.0214 7.4353 11.7314 8.0803 16.6793L12.7054 16.6793C12.7568 16.2842 12.8114 15.9097 12.8694 15.5589L14.1443 16.8336C14.1107 17.0609 14.0834 17.3109 14.0587 17.5697C14.0235 17.9266 13.8243 18.1465 13.4443 18.1465L7.33927 18.1465C6.95931 18.1465 6.76225 17.9266 6.72698 17.5697C6.11551 11.1586 3.92417 10.1693 3.86341 6.55406ZM16.9263 6.39355C16.9263 8.84002 15.9685 10.0817 15.1317 12.4682L13.9286 11.2643C14.7016 9.08271 15.4487 8.16778 15.4487 6.39355C15.4487 3.75756 13.1384 1.85366 10.3918 1.85366C8.74411 1.85366 7.25345 2.53882 6.32874 3.65957L5.28194 2.61209C6.46903 1.24017 8.30465 0.37612 10.3918 0.37612C14.0463 0.37612 16.9263 3.02206 16.9263 6.39355Z"/><path d="M17.4666 18.5334C17.7712 18.838 18.2333 18.8277 18.5276 18.5334C18.8218 18.2495 18.8239 17.7667 18.5276 17.4703L2.42655 1.35893C2.12407 1.05645 1.63909 1.07293 1.35309 1.35893C1.0692 1.64282 1.07955 2.14639 1.35309 2.41993Z"/></svg>`;
const LON = `<svg width="20" height="20" viewBox="0 0 13.0689 23.3205" fill="currentColor" aria-hidden="true" style="display:block"><path d="M0 6.01743C0 9.76446 2.2489 10.6853 2.86964 17.1936C2.90491 17.5505 3.10197 17.7704 3.48193 17.7704L9.58699 17.7704C9.96695 17.7704 10.1661 17.5505 10.2014 17.1936C10.8221 10.6853 13.0689 9.76446 13.0689 6.01743C13.0689 2.64594 10.1889 0 6.53446 0C2.8821 0 0 2.64594 0 6.01743ZM1.47754 6.01743C1.47754 3.38144 3.78783 1.47754 6.53446 1.47754C9.28109 1.47754 11.5914 3.38144 11.5914 6.01743C11.5914 8.8133 9.73601 9.47533 8.84807 16.3032L4.22296 16.3032C3.33291 9.47533 1.47754 8.8133 1.47754 6.01743ZM3.43882 19.8851L9.62186 19.8851C9.94544 19.8851 10.1902 19.6299 10.1902 19.3146C10.1902 18.991 9.94544 18.7462 9.62186 18.7462L3.43882 18.7462C3.12347 18.7462 2.86833 18.991 2.86833 19.3146C2.86833 19.6299 3.12347 19.8851 3.43882 19.8851ZM6.53446 22.7087C8.04836 22.7087 9.31245 21.9758 9.39545 20.8505L3.66523 20.8505C3.73788 21.9758 5.01021 22.7087 6.53446 22.7087Z"/></svg>`;
const GRID4 = `<svg width="20" height="20" viewBox="0 0 17.972 17.9906" fill="currentColor" aria-hidden="true"><path d="M11.6645 17.9906L16.1028 17.9906C17.3474 17.9906 17.972 17.3705 17.972 16.0799L17.972 11.7141C17.972 10.4257 17.3474 9.80345 16.1028 9.80345L11.6645 9.80345C10.4198 9.80345 9.79521 10.4257 9.79521 11.7141L9.79521 16.0799C9.79521 17.3705 10.4198 17.9906 11.6645 17.9906ZM11.6894 16.6062C11.3418 16.6062 11.1692 16.4337 11.1692 16.0861L11.1692 11.7183C11.1692 11.3604 11.3418 11.1878 11.6894 11.1878L16.0882 11.1878C16.4358 11.1878 16.598 11.3604 16.598 11.7183L16.598 16.0861C16.598 16.4337 16.4358 16.6062 16.0882 16.6062Z"/><path d="M1.86925 17.9906L6.30754 17.9906C7.55224 17.9906 8.17679 17.3705 8.17679 16.0799L8.17679 11.7141C8.17679 10.4257 7.55224 9.80345 6.30754 9.80345L1.86925 9.80345C0.624556 9.80345 0 10.4257 0 11.7141L0 16.0799C0 17.3705 0.624556 17.9906 1.86925 17.9906ZM1.88382 16.6062C1.54657 16.6062 1.37403 16.4337 1.37403 16.0861L1.37403 11.7183C1.37403 11.3604 1.54657 11.1878 1.88382 11.1878L6.28262 11.1878C6.63022 11.1878 6.80276 11.3604 6.80276 11.7183L6.80276 16.0861C6.80276 16.4337 6.63022 16.6062 6.28262 16.6062Z"/><path d="M11.6645 8.18503L16.1028 8.18503C17.3474 8.18503 17.972 7.57314 17.972 6.28473L17.972 1.91889C17.972 0.628376 17.3474 0.00824052 16.1028 0.00824052L11.6645 0.00824052C10.4198 0.00824052 9.79521 0.628376 9.79521 1.91889L9.79521 6.28473C9.79521 7.57314 10.4198 8.18503 11.6645 8.18503ZM11.6894 6.811C11.3418 6.811 11.1692 6.63846 11.1692 6.28051L11.1692 1.91276C11.1692 1.56516 11.3418 1.39262 11.6894 1.39262L16.0882 1.39262C16.4358 1.39262 16.598 1.56516 16.598 1.91276L16.598 6.28051C16.598 6.63846 16.4358 6.811 16.0882 6.811Z"/><path d="M1.86925 8.18503L6.30754 8.18503C7.55224 8.18503 8.17679 7.57314 8.17679 6.28473L8.17679 1.91889C8.17679 0.628376 7.55224 0.00824052 6.30754 0.00824052L1.86925 0.00824052C0.624556 0.00824052 0 0.628376 0 1.91889L0 6.28473C0 7.57314 0.624556 8.18503 1.86925 8.18503ZM1.88382 6.811C1.54657 6.811 1.37403 6.63846 1.37403 6.28051L1.37403 1.91276C1.37403 1.56516 1.54657 1.39262 1.88382 1.39262L6.28262 1.39262C6.63022 1.39262 6.80276 1.56516 6.80276 1.91276L6.80276 6.28051C6.80276 6.63846 6.63022 6.811 6.28262 6.811Z"/></svg>`;
const NAVU = '<u class="hl"></u><u class="k0"></u><u class="k1"></u>';
const VBL = [[1, 72, 100], [2, 58, 88], [4, 44, 76], [8, 30, 64], [14, 16, 52], [22, 0, 40]].map(([b, a, z], i) => `<i class="vb v${i + 1}" style="--vb:blur(${b}px)${b > 8 ? " saturate(1.2)" : ""};--vm:linear-gradient(to bottom, #000 ${a}%, transparent ${z}%)"></i>`).join("");
const FEN_BASE = ".cat-cards.en-row > .cat-en { height: auto !important; min-height: 0 !important; } .cat-cards.en-row > .cat-en + .cat-en { contain: size; }";
const DOTS = `url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><circle cx="3.5" cy="9" r="1.7"/><circle cx="9" cy="9" r="1.7"/><circle cx="14.5" cy="9" r="1.7"/></svg>')}')`;
const BNC = "linear(0, 0.023, 0.081, 0.162, 0.255, 0.355, 0.453, 0.548, 0.634, 0.712, 0.781, 0.839, 0.888, 0.927, 0.959, 0.983, 1.002, 1.015, 1.023, 1.028, 1.031, 1.032, 1.031, 1.028, 1.026, 1.023, 1.02, 1.017, 1.014, 1.011, 1.009, 1.006, 1.005, 1.003, 1.002, 1.001, 1, 1, 0.999, 0.999, 1)";
const SPR = "linear(0, 0.03, 0.103, 0.195, 0.294, 0.391, 0.482, 0.565, 0.637, 0.7, 0.753, 0.799, 0.837, 0.868, 0.894, 0.915, 0.933, 0.947, 0.958, 0.968, 0.975, 0.981, 0.986, 0.99, 0.993, 0.995, 0.997, 0.999, 1)";
const CSS = `
  :host { position: fixed; inset: 0; z-index: 50; display: block; color: #fff; font: 15px/1.25 var(--nfont, -apple-system, BlinkMacSystemFont, system-ui, sans-serif); -webkit-font-smoothing: antialiased; }
  :host(.perf.gbd) .page *:not(.nav, .pill, .tg, .back, .npm, .veil, .vb, .nav *, .pill *, .back *, .npm *), :host(.perf.gbd) .page *:not(.nav, .pill, .tg, .back, .npm, .veil, .vb, .nav *, .pill *, .back *, .npm *)::before, :host(.perf.gbd) .page *:not(.nav, .pill, .tg, .back, .npm, .veil, .vb, .nav *, .pill *, .back *, .npm *)::after { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
  .page { position: absolute; inset: 0; display: grid; grid-template-columns: var(--sw, 264px) 1fr; }
  .bdl { position: absolute; inset: 0; pointer-events: none; background-color: var(--hvbg); background-image: var(--bd); background-size: 100% 100%; }
  :host(.glass.night) .bdl { filter: contrast(.961) brightness(1.02); }
  :host(.glass.night.ph) .bdl { filter: contrast(.852) brightness(1.08); }
  :host { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  input, textarea, [contenteditable] { -webkit-user-select: text; user-select: text; }
  :host(.mini.mph) .bdl { background-image: var(--mph); background-size: cover; background-position: 50% 50%; background-repeat: no-repeat; }
  :host(.mini.mph.inkw:not(.night)) .bdl::before { background-image: radial-gradient(38% 24% at 0% 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 30%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 0%, transparent) 100%), radial-gradient(58% 52% at 0% 42%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 44%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 18%, transparent) 55%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 0%, transparent) 100%), linear-gradient(to top, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 8%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 0%, transparent) 70%), linear-gradient(color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 6%, transparent), color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 6%, transparent)) !important; }
  :host(.mini.mph) .bdl::before { content: ""; position: absolute; inset: 0; background-image: var(--hv-photo-wash, none); background-size: 100% 100%; opacity: .8; pointer-events: none; }
  :host(.glass) .bdl { overflow: hidden; background-image: none; background-color: #2c2a27; isolation: isolate; z-index: 0; }
  :host(.glass.gd) .bdl { background-color: #d8d3ca; }
  :host(.glass:not(.night)) { --gdim: .35; }
  :host(.glass) .bdl::before { content: ""; position: absolute; inset: -4%; background-image: linear-gradient(rgba(55,55,55,var(--gdim,.5)), rgba(55,55,55,var(--gdim,.5))), var(--gph, none); background-size: 100% 100%, cover; background-position: 0 0, 50% 50%; background-repeat: no-repeat; filter: saturate(1.02) brightness(.985); }
  :host(.glass) .bdl::after { display: block; content: ""; position: absolute; inset: 0; background-image: linear-gradient(rgba(55,55,55,var(--gdim,.5)), rgba(55,55,55,var(--gdim,.5))), var(--gpg, none); background-size: 100% 100%, cover; background-position: 0 0, 50% 50%; background-repeat: no-repeat; filter: blur(7px) saturate(1.02) brightness(.985); z-index: 0; }
  :host(.glass) .bdl::before { z-index: 1; clip-path: inset(0 0 0 calc(var(--sw, 264px) + 3.7037%)); }
  :host(.glass.gd) .bdl::after { background-image: linear-gradient(rgba(251,248,242,.48) 0%, rgba(251,248,242,.40) 40%, rgba(251,248,242,.51) 75%, rgba(251,248,242,.63) 100%), var(--gpg, none); }
  :host(.grain) .bdl::after { content: ""; position: absolute; inset: 0; background-image: url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%222%22 stitchTiles=%22stitch%22/%3E%3CfeColorMatrix values=%221 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 0.03%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E"); background-size: 160px 160px; }
  .side { padding: 46px 10px 24px; background: var(--solid); overflow-y: auto; }
  .side .clock { padding: 0 12px; margin-bottom: 22px; font-size: 22px; font-weight: 600; letter-spacing: -0.01em; }
  .side .hd { display: flex; align-items: center; justify-content: space-between; height: 39px; padding: 0 12px; font-size: 14px; font-weight: 600; color: rgba(235,235,245,0.74); }
  .side .hd i { width: 12px; height: 12px; opacity: .8; background: currentColor; -webkit-mask: var(--chev) center/contain no-repeat; mask: var(--chev) center/contain no-repeat; }
  .side .hd { cursor: pointer; -webkit-user-select: none; user-select: none; }
  .side .hd i { transition: transform .28s cubic-bezier(.32,.72,0,1); }
  .side .hd.shut i { transform: rotate(-90deg); }
  :host(:not(.tab):not(.ph)) .page .side .sgrip { display: block; }
  .side button { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 12px; width: 100%; height: 44px; padding: 0 12px; border-radius: 22px; font-size: 16px; font-weight: 600; cursor: pointer; }
  .side button.on { background: rgba(255,255,255,0.14); }
  .side button + button { margin-top: 4px; }
  .side button > span:not(.sm) { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .side .sm { flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: rgba(0,0,0,0.35); opacity: 0; transform: scale(.5); transition: opacity .4s cubic-bezier(.34,1.56,.64,1), transform .4s cubic-bezier(.34,1.56,.64,1); }
  .side .sm.on { opacity: 1; transform: none; }
  .side .sm img { height: 14px; }
  .side button i, .bd i, .back i, .pill i { flex: none; width: 26px; height: 26px; background: currentColor; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .col { position: relative; min-width: 0; overflow: hidden; }
  .main { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 38px 22px 60px 15px; }
  .hdr .vb { display: none; }
  .hdr { position: absolute; left: 0; right: 0; top: 0; height: 125px; pointer-events: none; z-index: 4; }
  .hdr .veil { position: absolute; inset: 0; background: var(--veil); opacity: 0; transition: opacity .22s ease-in-out; }
  :host(.glass) .hdr .veil { background: none; box-sizing: border-box; border-bottom: .5px solid rgba(255,255,255,.1); -webkit-backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)) brightness(.97); backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)) brightness(.97); }
  :host(.glass) .hdr .veil::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: 11px; background: linear-gradient(rgba(18,20,26,.025), rgba(18,20,26,0)); }
  :host(.glass.gd) .hdr .veil { border-bottom-color: rgba(0,0,0,.08); }
  :host(.glass:not(.ph):not(.tab)) .hdr .veil { bottom: auto; height: 100px; }
  .bdx { pointer-events: none; }
  .main.prev { pointer-events: none; }
  .ovblur { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: var(--hv-ov-bg, rgba(0,0,0,0.22)); -webkit-backdrop-filter: var(--hv-ov-bf, blur(40px)); backdrop-filter: var(--hv-ov-bf, blur(40px)); }
  .t { transition: background-color .4s ease; }
  .t .ic { transition: background-color .3s ease; }
  .t b, .t .tx > span { transition: color .18s ease; }
  .sc { transition: background-color .45s ease, color .45s ease; }
  .sc i { transition: background-color .45s ease; }
  .chip { transition: background-color .2s ease; }
  .chip b, .chip span { transition: color .2s ease; }
  .chip i { transition: background-color .2s ease; }
  .hdr .back { position: absolute; left: 15px; top: 38px; pointer-events: auto; }
  .hdr .pill { position: absolute; right: 9px; top: 38px; pointer-events: auto; }
  .hdr .mini { position: absolute; left: 73px; top: 45px; font-size: 22px; font-weight: 600; line-height: 30px; opacity: 0; transition: opacity .2s ease; white-space: nowrap; }
  .col.scrolled .veil, .col.scrolled .mini { opacity: 1; }
  .top h1 { margin-left: 58px; min-height: 44px; display: flex; align-items: center; }
  .top { display: flex; align-items: center; gap: 14px; }
  .back { all: unset; flex: none; width: 44px; height: 44px; border-radius: 22px; display: grid; place-items: center; background: rgba(255,255,255,0.2); cursor: pointer; }
  .back svg { width: 12px; height: 20px; display: block; margin-right: 3px; }
  h1 { flex: 1; margin: 0; font-size: 40px; font-weight: 700; letter-spacing: 0.4px; }
  .pill { display: flex; align-items: center; height: 44px; border-radius: 22px; background: rgba(255,255,255,0.2); }
  .pill button { all: unset; width: 44px; height: 44px; display: grid; place-items: center; cursor: pointer; }
  .pill i { width: 20px; height: 20px; }
  .pill s { width: 1px; height: 22px; background: rgba(255,255,255,0.3); }
  .pill .nb { position: relative; }
  .pill .nb i { width: 17px; height: 17px; }
  .pill .nb i.bdg { width: 16.2px; height: 19.9px; }
  .pill .as i { width: 16px; height: 16px; }
  .pill .as i.mic { width: 13px; height: 17.5px; }
  :host(:not(.tab):not(.ph)) .hdr .pill { padding: 0 4px; }
  :host(:not(.tab):not(.ph)) .hdr .pill > button { width: 40px; }
  .hdr .pill > button { position: relative; z-index: 1; }
  .pill .bc { position: absolute; left: 23px; top: 7px; display: none; place-items: center; min-width: 13px; height: 13px; padding: 0 3px; box-sizing: border-box; border-radius: 999px; background: var(--hemma-color-red, #ff4245); color: var(--hemma-bell-badge-ink, #fff); font: 600 9px/9px -apple-system, system-ui, sans-serif; letter-spacing: -0.09px; font-variant-numeric: tabular-nums; box-shadow: var(--hemma-bell-badge-ring, none); }
  .pill .bc.on { display: grid; }
  :host(:not(.glass)) .pill .bc { color: inherit; background: currentColor; -webkit-text-fill-color: #1c1c1e; box-shadow: var(--hemma-bell-badge-ring, none); min-width: var(--hemma-bell-count-size, 13px); height: var(--hemma-bell-count-size, 13px); padding: 0 var(--hemma-bell-count-pad, 3px); font-size: var(--hemma-bell-count-font, 9px); }
  :host(.mini.lt) .pill .bc { -webkit-text-fill-color: #fff; }
  :host(.mini) .pill .bc { box-shadow: none; }
  .pill .bcw { display: flex; flex: none; }
  :host(.mini.fd:not(.tab):not(.ph)) .hdr .pill .bc { left: 21.5px; top: 7px; }
  :host(.mini.tab) .hdr .pill .bc { left: 21.5px; top: 2px; }
  :host(.fd:not(.tab):not(.ph)) .hdr .pill .bc { left: 18px; top: 9px; }
  .bd[data-ent], .bd[data-mi], .bd[data-lt], .bd[data-vac] { cursor: pointer; }
  .bd[data-lt] { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
  .bd[data-ent]:focus-visible, .bd[data-mi]:focus-visible, .bd[data-lt]:focus-visible, .bd[data-vac]:focus-visible { outline: 2px solid rgba(255,255,255,.6); outline-offset: 3px; border-radius: 12px; }
  .mwrap { position: fixed; inset: 0; z-index: 70; pointer-events: none; }
  :host(.edit) .side .hd i { display: none; }
  .side button i.hai, .sghost i.hai { display: grid; place-items: center; background: none; -webkit-mask: none; mask: none; --mdc-icon-size: 24px; }
  .side .hd .hp { all: unset; box-sizing: border-box; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,.16); cursor: pointer; }
  .side .sgrip { position: absolute; top: 0; bottom: 0; right: 0; width: 14px; z-index: 3; cursor: col-resize; touch-action: none; display: none; }
  :host(.tab) .side .sgrip { width: 24px; }
  :host(.fd) .page.sideon .side .sgrip, :host(.tab) .page.sideon .side .sgrip { display: block; }
  :host(.edit) .side .sgrip { display: none !important; }
  @media (orientation: portrait) { :host(.tab) .side .sgrip { display: none !important; } :host(.tab) { --sw: 264px !important; } }
  .side .hd { box-sizing: border-box; width: calc(var(--sw, 264px) - 20px) !important; margin-left: 10px; margin-right: 10px; }
  .side .hd .hp::before { content: ""; width: 11px; height: 11px; background: #fff; -webkit-mask: ${PLUS} center/contain no-repeat; mask: ${PLUS} center/contain no-repeat; }
  .side .hd .hp:focus-visible, .side .rd:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.6); }
  :host(.edit) .side .sm { display: none; }
  .side button[data-room] .rd { flex: none; margin-left: auto; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: rgba(255,255,255,.16); opacity: 0; transition: opacity .18s ease; }
  .side button[data-room] .rd::before { content: ""; width: 15px; height: 15px; background: #fff; -webkit-mask: ${DOTS} center/contain no-repeat; mask: ${DOTS} center/contain no-repeat; }
  .side button[data-room]:hover .rd, .side button[data-room]:focus-visible .rd, .side .rd:focus-visible, .side .rd.open { opacity: 1; }
  :host(.tab) .side button[data-room] .rd { opacity: 1; }
  @media (hover: none) { .side button[data-room] .rd { opacity: 1; } }
  .side button[data-room] .rn { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .side button.renaming .rn { visibility: hidden; }
  :host(.edit) .side button[data-room]:not(.slot):not(.renaming) { animation: sjig .3s ease-in-out infinite alternate; }
  :host(.edit) .side button[data-room]:nth-of-type(2n) { animation-delay: -.15s; animation-direction: alternate-reverse; }
  @keyframes sjig { from { rotate: -0.35deg; } to { rotate: 0.35deg; } }
  @media (prefers-reduced-motion: reduce) { :host(.edit) .side button[data-room] { animation: none !important; } }
  .side button.slot { opacity: .32; }
  .sghost { position: fixed; z-index: 60; margin: 0; border: 0; outline: 0; -webkit-appearance: none; appearance: none; font-family: inherit; text-align: left; pointer-events: none; display: flex; align-items: center; gap: 12px; height: 44px; padding: 0 12px; border-radius: 22px; box-sizing: border-box; font-size: 16px; font-weight: 600; color: #fff; background: linear-gradient(rgba(255,255,255,.16), rgba(255,255,255,.16)), var(--hvbg); box-shadow: 0 14px 32px rgba(0,0,0,.3); animation: none !important; }
  .sghost .rd, .sghost .sm { display: none; }
  .sghost i { flex: none; width: 26px; height: 26px; background: currentColor; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .ren { position: fixed; z-index: 70; box-sizing: border-box; height: 32px; padding: 0 9px; border: 0; border-radius: 9px; outline: none; background: rgba(0,0,0,.25); box-shadow: inset 0 0 0 1.5px var(--hemma-color-orange, #FF9230); color: #fff; letter-spacing: -0.01em; }
  .mnu hr { border: 0; height: .5px; margin: 5px 8px; background: rgba(255,255,255,.16); }
  .mnu button.red { color: #FF6961; }
  .mnu.pop2 { position: fixed; z-index: 75; }
  .mnu.ricp { width: 292px; padding: 12px; }
  .mnu.inpane { background: rgba(62,62,65,.97); }
  .mnu.ricp .pt { display: block; margin: 0 2px 10px; font-size: 14px; font-weight: 600; }
  .mnu .icg { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; max-height: 260px; overflow-y: auto; }
  .mnu .ic2 { all: unset; box-sizing: border-box; aspect-ratio: 1; border-radius: 10px; display: grid; place-items: center; background: rgba(255,255,255,.1); cursor: pointer; }
  .mnu .ic2 i { width: 22px; height: 22px; background: #fff; -webkit-mask: var(--g) center/contain no-repeat; mask: var(--g) center/contain no-repeat; }
  .mnu .ic2:hover, .mnu .ic2:focus-visible { background: rgba(255,255,255,.2); }
  .mnu .ic2.on { background: #fff; }
  .mnu .ic2.on i { background: #1c1c1e; }
  .mnu { position: fixed; z-index: 71; min-width: 190px; padding: 5px; border-radius: 14px; display: flex; flex-direction: column; color: #fff; background: rgba(118,118,128,.34); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); box-shadow: 0 10px 30px rgba(0,0,0,.24), inset 0 0 0 .5px rgba(255,255,255,.22); }
  .mnu.flat { background: color-mix(in oklab, var(--hvbg) 80%, #fff); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 8px 24px rgba(0,0,0,.18), inset 0 0 0 .5px rgba(255,255,255,.12); }
  .mnu button { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 10px; height: 32px; padding: 0 12px 0 10px; border-radius: 9px; font-size: 15px; font-weight: 400; letter-spacing: -.1px; white-space: nowrap; cursor: default; }
  .mnu button:hover, .mnu button:focus-visible { background: rgba(255,255,255,.14); }
  .tsh.rsh .tsh-h { display: flex; justify-content: space-between; }
  .tsh .rsx, .tsh .rsok { all: unset; box-sizing: border-box; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; color: #fff; background: rgba(255,255,255,.14); }
  .tsh .rsok { background: var(--hemma-color-orange, #FF9230); }
  .tsh .rsr { justify-content: space-between; transition: transform .25s cubic-bezier(.32,.72,0,1); background: inherit; }
  .tsh .rsr.drag { transition: none; position: relative; z-index: 2; box-shadow: 0 8px 24px rgba(0,0,0,.35); border-radius: 12px; }
  .tsh .rsg { display: grid; place-items: center; width: 44px; height: 44px; margin: -10px -10px -10px 0; color: rgba(235,235,245,.45); cursor: grab; touch-action: none; }
  .tsh { overflow: hidden; }
  .tsh .tpk { background: inherit; }
  .tsh .tgf { margin: 7px 20px 0; font-size: 13px; line-height: 17px; color: rgba(235,235,245,.6); }
  .tsh .tgf + .tgp { margin-top: 22px; }
  .tsh .tsbk { all: unset; display: inline-flex; align-items: center; gap: 5px; cursor: pointer; color: var(--hemma-color-orange, #FF9230); font-size: 17px; }
  .tsh .tsbk svg { width: 11px; height: 18px; }
  .tsh .tpk .tr .tck { width: 14px; height: 12px; margin-left: auto; color: var(--hemma-color-orange, #FF9230); flex: none; }
  .tsh .tpk .tid { display: block; font-size: 13px; opacity: .55; margin-top: 2px; }
  .tsh .tpk .tsq { all: unset; box-sizing: border-box; display: block; width: 100%; height: 38px; padding: 0 14px; margin: 0 0 12px; border-radius: 12px; background: rgba(118,118,128,.24); font-size: 16px; }
  :host(.glass) .mnu.hold { background: rgba(246,244,240,.72); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); color: #1c1c1e; box-shadow: 0 18px 50px rgba(0,0,0,.28), inset 0 .5px 0 rgba(255,255,255,.7); }
  :host(.glass) .mnu.hold button { color: #1c1c1e; }
  :host(.glass) .mnu.hold button:hover, :host(.glass) .mnu.hold button:focus-visible { background: rgba(0,0,0,.06); }
  :host(.glass) .mnu.hold .msep { background: rgba(60,60,67,.22); }
  :host(.glass) .mnu.hold ha-icon { color: #1c1c1e; }
  .mnu.lmen, .mnu.lmen button, .mnu.lmen ha-icon { color: #1c1c1e; }
  .mnu.lmen .msep { background: rgba(60,60,67,.22); }
  .mnu.lmen button:hover, .mnu.lmen button:focus-visible { background: rgba(0,0,0,.06); }
  .mnu button.cur .mi, .mnu button.cur .mi * { color: var(--acc, var(--hemma-color-orange, #FF9230)) !important; }
  .mnu button.cur .mi i { background: var(--acc, var(--hemma-color-orange, #FF9230)) !important; }
  .mnu button.cur > span:not(.mi) { font-weight: 600; }
  .mnu.mnavm button.cur > span:not(.mi) { font-weight: inherit; }
  .mnu.mm.mnavm, .mnu.mm.hold { padding: 6px; }
  .mnu.scrl { overscroll-behavior: contain; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
  .mnu.scrl::-webkit-scrollbar { display: none; }
  .mnu.mm.mnavm button, .mnu.mm.hold button { border-radius: 18px; }
  .mnu.mm.hold .msep { margin-left: 18px; margin-right: 18px; }
  @media (hover: none) { .mnu button:hover:not(:focus-visible) { background: none !important; } }
  .mnu button > * { transition: opacity .12s ease; }
  @media (hover: hover) { .mnu button:active > * { opacity: .35; transition: none; } }
  .mnu::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: #fff; opacity: 0; transition: opacity .08s ease-out; pointer-events: none; }
  .mnu.prs::before { opacity: .2; }
  .mnu button.pr { background: rgba(255,255,255,.1); }
  .mnu.lmen button.pr, :host(.glass) .mnu.hold button.pr { background: rgba(0,0,0,.05); }
  .mnu .ck { width: 14px; height: 12px; margin-left: auto; padding-left: 14px; flex: none; }
  .sblr { position: absolute; inset: 0; z-index: 1; pointer-events: none; -webkit-backdrop-filter: var(--hv-ov-bf, blur(40px)); backdrop-filter: var(--hv-ov-bf, blur(40px)); background: var(--hv-ov-bg, rgba(0,0,0,.22)); }
  .mnav { display: none; }
  :host(.glass.ph) .hdr .back.back.back.back.prs::before { background: none; -webkit-backdrop-filter: blur(14px) brightness(1.55) saturate(2.4); backdrop-filter: blur(14px) brightness(1.55) saturate(2.4); }
  .ntop { display: none; }
  :host(.ph.phl) { --sat: 22px; --phx: calc(var(--sal, env(safe-area-inset-left, 0px)) + 16px); --phxr: calc(var(--sar, env(safe-area-inset-right, 0px)) + 16px); }
  :host(.phl) .main, :host(.phl) .main.main { padding-left: var(--phx); padding-right: var(--phxr); }
  :host(.ph.phl) .main.main { padding-top: 69px; }
  :host(.ph.phl) .main .grid.grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  :host(.ph.phl) .top.top { display: none; }
  :host(.ph.phl) .hdr { height: calc(var(--sat, env(safe-area-inset-top, 0px)) + 56px); }
  :host(.ph.phl) .hdr .pill.pill { right: calc(var(--sar, env(safe-area-inset-right, 0px)) * .6); }
  :host(.ph.phl) .hdr .back.back, :host(.ph.phl) .hdr .edplus.edplus { left: calc(var(--sal, env(safe-area-inset-left, 0px)) * .6); }
  :host(.ph.phl) .hdr .mini.mini { display: block; left: 0; right: 0; padding: 0 140px; box-sizing: border-box; text-align: center; font-size: 19px; font-weight: 600; letter-spacing: -.3px; opacity: 1 !important; transform: none !important; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  :host(.ph.phl) .main > .sveil i { height: calc(var(--svb) + 24px); }
  :host(.ph.tbar.phl) .mnav { left: 50%; right: auto; width: 307px; height: 44px; padding: 3px; border-radius: 22px; bottom: 20px; transform: translateX(-50%); }
  :host(.ph.tbar.phl) .mnav button { flex-direction: row; gap: 7px; font-size: 13px; font-weight: 600; letter-spacing: -.1px; border-radius: 19px; }
  :host(.ph.tbar.phl) .mnav button i { width: 20px; height: 18px; }
  :host(.ph.tbar) .mnav { display: flex; position: fixed; left: 50px; right: 50px; bottom: max(21px, calc(var(--sab, env(safe-area-inset-bottom, 0px)) - 13px)); height: 62px; z-index: 9; border-radius: 31px; align-items: stretch; padding: 4px; box-sizing: border-box; isolation: isolate; color: #fff; }
  :host(.ph.tbar:not(.glass)) .mnav { background: color-mix(in oklab, var(--hvbg) 45%, rgb(14 14 16)); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 4px 14px rgba(0,0,0,.12), inset 0 0 0 .5px rgba(255,255,255,.1); color: #fff; }
  :host(.ph.tbar.mini.lt:not(.glass)) .mnav.mnav { background: rgba(255,255,255,.62); -webkit-backdrop-filter: blur(30px) saturate(1.9) brightness(1.04); backdrop-filter: blur(30px) saturate(1.9) brightness(1.04); color: #1c1c1e; box-shadow: 0 10px 30px rgba(0,0,0,.26), 0 2px 6px rgba(0,0,0,.12), inset 0 0 0 .5px rgba(0,0,0,.12), inset 0 1px 0 rgba(255,255,255,.7); }
  :host(.ph.tbar.mini.lt:not(.glass)) .mnav.mnav::after { display: none; }
  :host(.ph.tbar.mini.lt:not(.glass)) .mnav.mnav::before { display: none; }
  :host(.ph.mini.lt:not(.glass)) .mnav button.on { background: rgba(0,0,0,.08); color: oklch(from var(--acc0, var(--hemma-color-orange, #FF9230)) .62 min(c, .17) h); }

  .mnav > button > .tglow { position: absolute; inset: -14px -10px; border-radius: 0; pointer-events: none; }
  .mnav.lensing button.on { background: transparent !important; }
  :host(.glass) .mnu.mnavm { background: rgba(246,244,240,.72); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); color: #1c1c1e; box-shadow: 0 18px 50px rgba(0,0,0,.28), inset 0 .5px 0 rgba(255,255,255,.7); }
  :host(.glass) .mnu.mnavm button { color: #1c1c1e; }
  :host(.glass) .mnu.mnavm button:hover, :host(.glass) .mnu.mnavm button:focus-visible { background: rgba(0,0,0,.06); }
  :host(.glass) .mnu.mnavm .ck { color: var(--hemma-color-orange, #FF9230); }
  .mnav button { all: unset; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; border-radius: 27px; font-size: 10.5px; font-weight: 600; letter-spacing: .1px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  :is(.mnav > button, .side button) { transition: opacity .12s ease; }
  :is(.mnav > button, .side button):active { opacity: .35; transition: none; }
  .mnav > button { position: relative; z-index: 1; }
  .mnav button i { width: 27px; height: 25px; background: currentColor; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .mnav button.on { color: var(--acc, var(--hemma-color-orange, #FF9230)); }
  :host(.acc) .side button i { color: var(--acc); }
  :host(.glass) .mnav button.on { background: rgba(0,0,0,.26); }
  :host(:not(.glass)) .mnav button.on { background: rgba(0,0,0,.22); }
  :host(.ph) .mnav button.on { color: oklch(from var(--acc0, var(--hemma-color-orange, #FF9230)) .845 min(c, .19) calc(h + 14)); }
  :host(.ph.gbd) .mnav button.on, :host(.ph.mini:not(.mph)) .mnav button.on { color: oklch(from var(--acc, var(--acc0, var(--hemma-color-orange, #FF9230))) .845 min(c, .19) calc(h + 14)); }
  .mnav button:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.55); }
  :host(.ph.tbar) .main { padding-bottom: calc(var(--sab, env(safe-area-inset-bottom, 0px)) + 104px); }
  :host(.ph.tbar) .tst { bottom: calc(var(--sab, env(safe-area-inset-bottom, 0px)) + 96px); }
  .mnu.mnavm { min-width: 230px; }
  .mnu .msep { display: block; height: .5px; margin: 5px 14px; background: rgba(255,255,255,.2); }
  :host(.lt) .mnu .msep, :host(.gd) .mnu .msep { background: rgba(60,60,67,.22); }
  .mnu .mi { display: grid; place-items: center; width: 18px; height: 18px; flex: none; }
  .mnu .mi svg { width: 16px; height: 16px; }
  .mnu.mm { min-width: 0; width: max-content; padding: 6px; border-radius: 16px; }
  .mnu.mm button { gap: 14px; height: 38px; padding: 0 18px 0 12px; }
  .mnu.mm .mi { width: 20px; height: 20px; }
  :host(.ph) .mnu.mm:not(.hold):not(.mnavm), :host(.tab) .mnu.mm:not(.hold):not(.mnavm) { border-radius: 26px; padding: 8px; }
  :host(.ph) .mnu.mm:not(.hold):not(.mnavm) button, :host(.tab) .mnu.mm:not(.hold):not(.mnavm) button { border-radius: 18px; }
  .mnu.mm.mnavm { min-width: 0; padding: 6px 0; border-radius: 28px; }
  .mnu.mm.mnavm button { height: auto; min-height: 44px; padding: 11px 24px 11px 20px; gap: 13px; border-radius: 0; font-size: 16px; line-height: 20px; }
  .mnu.mm.mnavm .mi { width: 20px; height: 20px; }
  .mnu.mm.mnavm .mi > * { width: 18px !important; height: 18px !important; }
  .mnu.mnavm button.cur .mi i { background: var(--acc0, var(--hemma-color-orange, #FF9230)) !important; }
  :host(.gbd) .mnu.mnavm button.cur .mi i, :host(.mini:not(.mph)) .mnu.mnavm button.cur .mi i { background: var(--acc, var(--acc0, var(--hemma-color-orange, #FF9230))) !important; }
  :host(.ph) .mnu.mm.mnavm { border-radius: 30px; padding: 8px 0; }
  :host(.ph) .mnu.mm.mnavm button { min-height: 50px; padding: 13px 28px 13px 22px; gap: 15px; font-size: 17px; line-height: 21px; letter-spacing: -.2px; }
  :host(.ph) .mnu.mm.mnavm .mi { width: 24px; height: 24px; }
  :host(.ph) .mnu.mm.mnavm .mi > * { width: 22px !important; height: 22px !important; }
  .mnu.mm.hold { min-width: 250px; max-width: min(300px, calc(100vw - 32px)); padding: 0; border-radius: 30px; overflow: hidden; }
  .mnu.mm.hold > button:first-of-type { padding-top: 19px; }
  .mnu.mm.hold > button:last-of-type { padding-bottom: 19px; }
  :host(:not(.ph):not(.tab)) .mnu.mm.hold > button:first-of-type { padding-top: 15px; }
  :host(:not(.ph):not(.tab)) .mnu.mm.hold > button:last-of-type { padding-bottom: 15px; }
  .mnu.mm.hold button > span:not(.mi) { white-space: normal; overflow-wrap: break-word; }
  .mnu.mm.hold button { height: auto; min-height: 52px; padding: 13px 24px 13px 22px; gap: 15px; border-radius: 0; font-size: 17px; line-height: 21px; letter-spacing: -.2px; white-space: normal; }
  .mnu.mm.hold .mi { width: 24px; height: 24px; flex: none; }
  .mnu.mm.hold .mi > * { width: 22px !important; height: 22px !important; --mdc-icon-size: 22px !important; }
  .mnu.mm.hold .msep { margin: 6px 24px; }
  :host(:not(.ph):not(.tab)) .mnu.mm.hold { min-width: 230px; border-radius: 22px; }
  :host(:not(.ph):not(.tab)) .mnu.mm.hold button { min-height: 40px; padding: 9px 20px 9px 18px; gap: 13px; font-size: 15px; line-height: 19px; }
  :host(:not(.ph):not(.tab)) .mnu.mm.hold .mi > * { width: 18px !important; height: 18px !important; --mdc-icon-size: 18px !important; }
  :host(:not(.lt)) .mnu.mm.flat { background: color-mix(in oklab, var(--hvbg) 90%, #fff); box-shadow: 0 10px 26px -12px rgba(0,0,0,.26), 0 3px 8px -5px rgba(0,0,0,.14), inset 0 0 0 .5px rgba(255,255,255,.12); }
  :host(.night:not(.lt)) .mnu.mm.flat { background: color-mix(in oklab, var(--hvbg) 46%, rgb(18 18 20)); }
  :host(:not(.lt):not(.night)) .mnu.mm.flat { background: color-mix(in oklab, var(--hvbg) 80%, #fff); }
  :host(:not(.lt)) .mnu.mm.flat button:hover, :host(:not(.lt)) .mnu.mm.flat button:focus-visible { background: var(--hv-nav-active, rgba(255,255,255,.16)); }
  .pill .more.busy i { animation: edbusy .9s ease-in-out infinite; }
  @keyframes edbusy { 50% { opacity: .35; } }
  .pill .more.held { background: none; }
  .nav .scn i { transition: transform .32s cubic-bezier(.32,.72,0,1); }
  .nav .scn.held i { transform: rotate(90deg); }
  @media (prefers-reduced-motion: reduce) { .nav .scn i { transition: none; } }
  .hasb { position: fixed; inset: 0; z-index: 90; background: rgba(0,0,0,.28); }

  :host(.edit.edp:not(.pe)) .main { padding-right: 438px; }
  :host(.edit.edp:not(.pe)) .main .scs { margin-right: -438px; padding-right: 438px; }
  :host(.edit.edp:not(.pe)) .hdr { right: 416px; }
  .ed { position: fixed; z-index: 55; top: 0; right: 0; bottom: 0; width: 416px; display: flex; flex-direction: column; overflow: hidden; color: #fff; background: var(--solid); box-shadow: inset .5px 0 0 rgba(255,255,255,.08); transform: translateX(100%); transition: transform .46s cubic-bezier(.32,.72,0,1); }
  .ed.in { transform: none; }
  .ed.out { transform: translateX(100%); }
  :host(.edmv:not(.pe)) .ed { transition: transform .6s ${SPR}; }
  :host(.edmv.fd) .page { transition: grid-template-columns .6s ${SPR}; }
  :host(.edmv.fd:not(.pe)) .hdr { transition: right .6s ${SPR}; }
  :host(.edmv.edcl.fd:not(.pe)) .hdr { transition-duration: .48s; }
  :host(.edmv.edcl.fd:not(.pe)) .page:not(.sideon) .hdr .nav { position: fixed; left: 50%; }
  :host(.edmv.edcl:not(.pe)) .ed, :host(.edmv.edcl.fd) .page { transition-duration: .48s; }
  .pvb.gone { pointer-events: none; }
  .ed .grab { display: none; }
  .edh { flex: none; padding: 42px 20px 6px; }
  :host(.tab) .edh { padding-top: 40.5px; }
  .er1 { display: flex; align-items: center; gap: 8px; height: 36px; }
  .er1 button, .eur button { all: unset; box-sizing: border-box; display: grid; place-items: center; height: 36px; color: #fff; cursor: pointer; }
  .er1 .edx { width: 36px; border-radius: 50%; background: rgba(255,255,255,.14); }
  .er0 .edroom { flex: 1; min-width: 0; display: flex !important; align-items: center; gap: 9px; padding: 0 13px; border-radius: 18px; background: rgba(255,255,255,.14); font-size: 15px; font-weight: 600; }
  .edroom i { flex: none; width: 19px; height: 19px; background: #fff; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .edroom span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
  .edroom svg { flex: none; opacity: .6; }
  .eur { display: inline-flex; border-radius: 18px; background: rgba(255,255,255,.14); }
  .eur button { width: 36px; }
  .eur button[disabled] { opacity: .38; cursor: default; }
  .er1 button:focus-visible, .eur button:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.55); border-radius: 18px; }
  .er1 .edsr { flex: 1; min-width: 0; margin-top: 0; }
  .er0 { display: none; }
  .edsr { display: flex; align-items: center; gap: 8px; height: 36px; margin-top: 14px; padding: 0 12px; border-radius: 18px; background: rgba(0,0,0,.18); color: rgba(255,255,255,.55); }
  .edsr:focus-within { background: rgba(0,0,0,.26); box-shadow: 0 0 0 1.5px rgba(255,255,255,.3); }
  .edsr input { all: unset; flex: 1; min-width: 0; font-size: 15px; color: #fff; }
  .edsr input::placeholder { color: rgba(255,255,255,.55); }
  .edsr kbd { flex: none; font: 500 10px/12px -apple-system, BlinkMacSystemFont, system-ui, sans-serif; letter-spacing: .04em; padding: 1px 4px; border-radius: 4px; background: rgba(255,255,255,.12); color: rgba(255,255,255,.7); }
  .edchg { all: unset; box-sizing: border-box; position: absolute; z-index: 6; left: 50%; bottom: calc(18px + var(--sab, env(safe-area-inset-bottom, 0px))); transform: translateX(-50%); display: flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px 0 16px; border-radius: 18px; font-size: 15px; font-weight: 600; letter-spacing: -.1px; white-space: nowrap; color: #fff; background: rgba(118,118,128,.42); -webkit-backdrop-filter: blur(24px) saturate(1.6); backdrop-filter: blur(24px) saturate(1.6); box-shadow: 0 6px 20px rgba(0,0,0,.22), inset 0 0 0 .5px rgba(255,255,255,.2); cursor: pointer; transition: opacity .2s ease, transform .28s cubic-bezier(.32,.72,0,1); }
  .edchg[hidden] { display: flex !important; opacity: 0; transform: translate(-50%, 12px); pointer-events: none; }
  .edchg svg { width: 11px; height: 11px; opacity: .7; transition: transform .25s ease; }
  .edchg[aria-expanded="true"] svg { transform: rotate(180deg); }
  .edchg:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.6); }
  .ed.flatm .edchg { background: color-mix(in oklab, var(--hvbg) 72%, #fff); -webkit-backdrop-filter: none; backdrop-filter: none; }
  :host(.lt) .edchg, :host(.glass.gd) .edchg { color: #000; background: rgba(255,255,255,.82); box-shadow: 0 6px 20px rgba(0,0,0,.12), inset 0 0 0 .5px rgba(0,0,0,.08); }
  .edcl.mnu { position: absolute; z-index: 7; left: 16px; right: 16px; bottom: calc(64px + var(--sab, env(safe-area-inset-bottom, 0px))); max-height: min(70%, 520px); padding: 6px; overflow-y: auto; transform-origin: 50% 100%; animation: edclin .22s cubic-bezier(.32,.72,0,1); }
  @keyframes edclin { from { opacity: 0; transform: translateY(8px) scale(.98); } }
  .edcl h4 { margin: 8px 10px 6px; font-size: 13px; font-weight: 600; opacity: .6; }
  .edcl ul { list-style: none; margin: 0; padding: 0; }
  .edcl li { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 6px 6px 6px 10px; border-radius: 9px; position: relative; }
  .edcl li + li::before { content: ""; position: absolute; top: 0; left: 10px; right: 6px; height: .5px; background: currentColor; opacity: .14; }
  .edcl li .lt { flex: 1; min-width: 0; font-size: 14px; line-height: 18px; }
  .edcl li small { display: block; font-size: 12px; opacity: .55; margin-top: 2px; }
  .edcl li.gone .lt { opacity: .4; text-decoration: line-through; }
  .edcl .rv { all: unset; box-sizing: border-box; flex: none; height: 26px; padding: 0 11px; border-radius: 13px; font-size: 13px; font-weight: 600; background: rgba(255,255,255,.16); cursor: pointer; }
  :host(.lt) .edcl .rv, :host(.glass.gd) .edcl .rv { background: rgba(118,118,128,.14); }
  .edcl .rv:hover:not([disabled]) { filter: brightness(1.15); }
  .edcl .rv[disabled] { opacity: .4; cursor: default; }
  .edcl .rva { all: unset; box-sizing: border-box; display: flex; align-items: center; width: 100%; height: 36px; margin-top: 4px; padding: 0 10px; border-radius: 9px; font-size: 14px; font-weight: 500; color: #FF6961; cursor: pointer; }
  :host(.lt) .edcl .rva, :host(.glass.gd) .edcl .rva { color: #FF3B30; }
  .edcl .rva:hover { background: rgba(255,255,255,.1); }
  .edcl hr { margin: 4px 6px; }
  .tst { position: fixed; z-index: 80; left: 50%; bottom: calc(28px + var(--sab, env(safe-area-inset-bottom, 0px))); transform: translateX(-50%); display: flex; align-items: center; gap: 14px; max-width: min(560px, calc(100vw - 32px)); height: 44px; padding: 0 8px 0 18px; box-sizing: border-box; border-radius: 22px; color: #fff; background: rgba(28,28,30,.86); -webkit-backdrop-filter: blur(24px) saturate(1.6); backdrop-filter: blur(24px) saturate(1.6); box-shadow: 0 10px 30px rgba(0,0,0,.28), inset 0 0 0 .5px rgba(255,255,255,.14); font-size: 15px; font-weight: 500; letter-spacing: -.1px; animation: tstin .32s cubic-bezier(.32,.72,0,1); }
  :host(.edit.edp:not(.pe)) .tst { left: var(--pvcx, calc((100vw - 416px) / 2)); }
  .tst.out { opacity: 0; transform: translate(-50%, 10px); transition: opacity .2s ease, transform .2s ease; }
  @keyframes tstin { from { opacity: 0; transform: translate(-50%, 14px); } }
  .tst span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tst.long { height: auto; min-height: 44px; padding: 11px 18px; border-radius: 18px; line-height: 1.35; }
  .tst.long span { white-space: normal; }
  .tst button { all: unset; flex: none; height: 32px; padding: 0 12px; border-radius: 16px; font-weight: 600; color: var(--hemma-color-orange, #FF9230); cursor: pointer; }
  .tst button:hover, .tst button:focus-visible { background: rgba(255,255,255,.1); }
  @media (prefers-reduced-motion: reduce) { .tst, .edcl.mnu { animation: none; } }
  :host(.pe) .edchg { bottom: calc(14px + var(--sab, env(safe-area-inset-bottom, 0px))); }
  :host(.ph.phs) .tst { bottom: calc(var(--edh, 62vh) + 14px); }
  @media (pointer: coarse) { .edsr kbd { display: none; } }
  .pvb { position: fixed; z-index: 58; left: var(--pvcx, calc((100vw - 416px) / 2)); top: calc(38px + var(--sat, 0px)); transform: translateX(-50%); transition: left .5s cubic-bezier(.32,.72,0,1); display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 24px; color: #fff; background: rgba(118,118,128,.42); -webkit-backdrop-filter: blur(24px) saturate(1.6); backdrop-filter: blur(24px) saturate(1.6); box-shadow: 0 8px 24px rgba(0,0,0,.24), inset 0 0 0 .5px rgba(255,255,255,.2); animation: pvfin .22s ease-out .12s backwards; }
  :host(:not(.edp)) .pvb { opacity: 0; visibility: hidden; animation: none; pointer-events: none; }
  :host(:not(.focus):not(.ph)) .main .top h1 { transition: opacity .28s ease; }
  :host(.edp:not(.focus):not(.ph):not(.pe)) .main .top h1 { opacity: 0; transition: opacity .2s ease; }
  .pvb.flat { background: color-mix(in oklab, var(--hvbg) 72%, #fff); -webkit-backdrop-filter: none; backdrop-filter: none; }
  :host(.lt) .pvb { color: #000; background: rgba(255,255,255,.82); box-shadow: 0 8px 24px rgba(0,0,0,.12), inset 0 0 0 .5px rgba(0,0,0,.08); }
  .pvb button { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 7px; height: 36px; padding: 0 14px 0 12px; border-radius: 18px; font-size: 15px; font-weight: 600; letter-spacing: -.2px; white-space: nowrap; opacity: .72; cursor: pointer; transition: background-color .2s ease, opacity .2s ease; }
  .pvb button.io { padding: 0; width: 36px; justify-content: center; }
  .pvb button svg { width: 19px; height: 19px; flex: none; }
  .pvb button:hover { opacity: 1; }
  .pvb button[aria-pressed="true"] { opacity: 1; background: rgba(255,255,255,.24); }
  :host(.lt) .pvb button[aria-pressed="true"] { background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.12), 0 0 0 .5px rgba(0,0,0,.06); }
  .pvb button:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.6); }
  .pvb > button { position: relative; z-index: 1; transition: opacity .2s ease; }
  .pvb.lensing button.lz[aria-pressed="true"] { background: transparent !important; transition: none; }
  .pvb .dv { width: .5px; height: 20px; margin: 0 4px; background: currentColor; opacity: .25; }
  :host(.ph) .pvb, :host(.ph) .pvf { display: none; }
  :host(.tab) .pvb { top: calc(36.5px + var(--sat, 0px)); }
  :host .pvb.pvb { color: #fff; background: color-mix(in oklab, var(--hvbg) 45%, rgb(28 29 30)); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 10px 26px -12px rgba(0,0,0,.34), inset 0 0 0 .5px rgba(255,255,255,.1); }
  :host(.glass) .pvb.pvb { background: #262628; }
  :host .pvb.pvb button[aria-pressed="true"] { background: rgba(255,255,255,.14); box-shadow: none; color: #fff; }
  :host(.edit.edp:not(.pe)) .tst { bottom: calc(76px + var(--sab, env(safe-area-inset-bottom, 0px))); }
  :host(.pvon) .hdr { z-index: 56; }
  :host(.pvon) .hdr > :not(.ok) { visibility: hidden; }
  .pvf { position: fixed; z-index: 54; top: 0; left: var(--pvl, 0px); right: 416px; bottom: 0; background: rgba(0,0,0,.28); -webkit-backdrop-filter: blur(26px) saturate(1.15); backdrop-filter: blur(26px) saturate(1.15); animation: pvfin .3s ease; }
  @keyframes pvfin { from { opacity: 0; } }
  .pvf.out { opacity: 0; transition: opacity .22s ease; }
  .pvf .dev { position: absolute; top: 0; left: 0; overflow: hidden; background: #000; transform-origin: 0 0; box-shadow: 0 0 0 11px #0d0d0f, 0 0 0 12px rgba(255,255,255,.16), 0 40px 90px rgba(0,0,0,.5); transition: opacity .3s ease; }
  .pvf .dev.wait { opacity: 0; }
  .pvf.idle { visibility: hidden; pointer-events: none; animation: none; }
  .pvf iframe { display: block; width: 100%; height: 100%; border: 0; }
  .pvf .sb { position: absolute; z-index: 2; top: 0; left: 0; right: 0; height: 54px; display: flex; align-items: center; justify-content: space-between; padding: 6px 34px 0 52px; box-sizing: border-box; color: #fff; font: 600 17px/1 -apple-system, BlinkMacSystemFont, system-ui, sans-serif; letter-spacing: -.2px; pointer-events: none; }
  .pvf .sb.ink { color: #000; }
  .pvf .sb::before { content: ""; position: absolute; left: 50%; top: 11px; width: 125px; height: 37px; margin-left: -62.5px; border-radius: 19px; background: #000; }
  .pvf .sb svg { height: 13px; width: auto; }
  .pvf .hb { position: absolute; z-index: 2; left: 50%; bottom: 8px; width: 139px; height: 5px; margin-left: -69.5px; border-radius: 3px; background: currentColor; color: #fff; opacity: .9; pointer-events: none; }
  .pvf .hb.ink { color: #000; }
  .pvf .ld { position: absolute; left: 50%; top: 46%; transform: translate(-50%, -50%); font-size: 14px; font-weight: 500; color: rgba(255,255,255,.7); }
  @media (prefers-reduced-motion: reduce) { .pvb, .pvf { animation: none; } .pvb { transition: none; } }
  .er1 .edhi { width: 36px; border-radius: 50%; background: rgba(255,255,255,.14); }
  :host(.lt) .er1 .edhi { background: rgba(118,118,128,.14); }
  :host(.glass.gd) .er1 .edhi { color: #000; }
  .edhist { position: absolute; inset: 0; z-index: 5; overflow-y: auto; padding: 0 20px 28px; background: var(--solid); animation: edhin .32s cubic-bezier(.32,.72,0,1); }
  :host(.glass) .edhist { background: none; }
  @keyframes edhin { from { opacity: 0; transform: translateX(24px); } }
  .edhist .hh { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; height: 44px; margin: 0 -20px 10px; padding: 0 20px; }
  .edhist .hh button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 4px; height: 36px; padding: 0 14px 0 9px; border-radius: 18px; font-size: 15px; background: rgba(255,255,255,.12); cursor: pointer; white-space: nowrap; }
  :host(.lt) .edhist .hh button, :host(.glass.gd) .edhist .hh button { background: rgba(118,118,128,.14); }
  .edhist .hh button.bk, :host(.lt) .edhist .hh button.bk, :host(.glass.gd) .edhist .hh button.bk { background: none; box-shadow: none; padding: 0 8px 0 2px; height: 44px; font-weight: 500; color: rgba(235,235,245,.6); }
  .edhist .hh h3 { font-size: 17px; font-weight: 600; letter-spacing: -.01em; }
  .edhist { background: var(--edp, var(--solid)); }
  :host(.glass) .edhist { background: var(--edp, none); }
  .edhist .hh button svg { width: 16px; height: 16px; }
  .edhist .hh h3 { position: absolute; left: 50%; transform: translateX(-50%); margin: 0; max-width: 56%; font-size: 17px; font-weight: 600; letter-spacing: -.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .edhist .sec { margin: 20px 6px 7px; font-size: 13px; font-weight: 500; text-transform: uppercase; letter-spacing: .02em; opacity: .55; }
  .edhist .sec:first-of-type { margin-top: 6px; }
  .edhist .rr .ri { background: rgba(118,118,128,.5); }
  .edhist .rr .ri.pin { background: #FF9F0A; }
  .edhist .rr .ri.org { background: #8E8E93; }
  .edhist .rr .tm { flex: none; font-size: 13px; opacity: .55; }
  .edhist .rr .chev { flex: none; width: 8px; height: 13px; opacity: .35; background: currentColor; -webkit-mask: ${CHEV} center/contain no-repeat; mask: ${CHEV} center/contain no-repeat; }
  .edhist .msg { padding: 28px 12px; text-align: center; font-size: 14px; line-height: 1.4; opacity: .6; }
  .edhist .hd { margin: 2px 6px 14px; }
  .edhist .hd b { display: block; font-size: 22px; font-weight: 700; letter-spacing: -.3px; }
  .edhist .hd small { display: block; margin-top: 3px; font-size: 13px; opacity: .55; }
  .edhist .ln { display: block; padding: 11px 14px; font-size: 14px; line-height: 18px; position: relative; }
  .edhist .ln + .ln::before { content: ""; position: absolute; top: 0; left: 14px; right: 0; height: .5px; background: currentColor; opacity: .13; }
  .edhist .act { all: unset; box-sizing: border-box; display: flex; align-items: center; width: 100%; min-height: 44px; padding: 0 14px; font-size: 15px; cursor: pointer; position: relative; }
  .edhist .act + .act::before { content: ""; position: absolute; top: 0; left: 14px; right: 0; height: .5px; background: currentColor; opacity: .13; }
  .edhist .act.pri { color: var(--hemma-color-orange, #FF9230); font-weight: 600; }
  .edhist .act.red { color: #FF6961; }
  :host(.lt) .edhist .act.red, :host(.glass.gd) .edhist .act.red { color: #FF3B30; }
  .edhist .act:hover { background: rgba(255,255,255,.06); }
  .edhist .act[disabled] { opacity: .4; cursor: default; }
  .edhist input.nm { all: unset; box-sizing: border-box; width: 100%; height: 44px; padding: 0 14px; font-size: 15px; }
  :host(.glass) .ed.cover .studio { opacity: 0; pointer-events: none; }
  .edwarm { position: fixed; top: 0; bottom: 0; right: -460px; width: 416px; visibility: hidden; pointer-events: none; overflow: hidden; }
  .edb .studio.pending { opacity: 0; pointer-events: none; }
  .edsk { position: absolute; inset: 0; z-index: 1; padding: 0 18px; pointer-events: none; }
  .edsk { overflow: hidden; }
  .edsk .skh { display: block; height: 11px; margin: 30.5px 14px 12px; border-radius: 6px; background: rgba(255,255,255,.12); }
  .edsk .skg { border-radius: 12px; background: rgba(255,255,255,.08); padding: 4px 0; }
  .edsk .skg span { position: relative; display: flex; align-items: center; gap: 12px; height: 52px; padding: 0 14px; }
  .edsk .skg span + span::before { content: ""; position: absolute; left: 14px; right: 14px; top: 0; height: 1px; background: rgba(255,255,255,.1); }
  .edsk .skg span:not(.ska)::after { content: ""; position: absolute; right: 14px; top: 16px; width: 20px; height: 20px; background: rgba(255,255,255,.2); --m: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E"); -webkit-mask: var(--m) center/contain no-repeat; mask: var(--m) center/contain no-repeat; }
  .edsk .skg b { flex: none; width: 30px; height: 30px; border-radius: 8px; background: rgba(255,255,255,.12); }
  .edsk .skg em { flex: none; height: 12px; border-radius: 6px; background: rgba(255,255,255,.12); }
  .edsk .skg .skd { flex: none; margin: 0 32px 0 auto; height: 11px; border-radius: 6px; background: rgba(255,255,255,.08); }
  .edsk .skg span.ska em { background: color-mix(in oklab, #0A84FF 45%, rgba(255,255,255,.12)); }
  .edsk :is(.skh, b, em, .skd) { animation: edsk 1.4s ease-in-out infinite; }
  @keyframes edsk { 50% { opacity: .45; } }
  @media (prefers-reduced-motion: reduce) { .edsk :is(.skh, b, em, .skd) { animation: none; } }
  .edres { position: absolute; inset: 0; z-index: 4; overflow-y: auto; padding: 6px 20px 24px; background: var(--edp, var(--solid)); }
  .edres[hidden] { display: none; }
  .rg { border-radius: 18px; background: rgba(255,255,255,.1); overflow: hidden; }
  .rr { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 11px; min-height: 52px; padding: 7px 14px; position: relative; cursor: pointer; }
  .rr + .rr::before { content: ""; position: absolute; top: 0; left: 53px; right: 0; height: .5px; background: rgba(255,255,255,.13); }
  .rr.hi { background: rgba(255,255,255,.12); }
  .rr .ri { flex: none; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; background: rgba(0,0,0,.22); }
  .rr .ri i { width: 17px; height: 17px; background: #fff; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .rr .tx { flex: 1; min-width: 0; }
  .rr .tx b { display: block; font-size: 15px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rr .tx small { display: block; font-size: 12.5px; color: rgba(255,255,255,.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rr .kt { flex: none; font-size: 11px; font-weight: 600; padding: 4px 7px; border-radius: 7px; background: rgba(255,255,255,.12); color: rgba(255,255,255,.7); }
  .edres .none { padding: 30px 10px; text-align: center; color: rgba(255,255,255,.55); }
  .okn { position: absolute; top: -5px; right: -6px; min-width: 18px; height: 18px; padding: 0 5px; box-sizing: border-box; border-radius: 9px; background: #fff; color: #1c1c1e; font: 700 11px/18px -apple-system, system-ui, sans-serif; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,.25); display: none; }
  .okn.on { display: block; }
  .t.flash { animation: edflash .9s ease 2 !important; }
  @keyframes edflash { 50% { box-shadow: 0 0 0 3px #fff, 0 0 26px rgba(255,255,255,.5); } }
  .adb:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.55); }
  .edb { position: relative; flex: 1; min-height: 0; overflow: hidden; }
  .studio { display: block; width: 100%; height: 100%; position: relative; z-index: 2; }
  .edwait { position: absolute; inset: 0; display: grid; place-items: center; }
  .edwait:not(.msg)::after { content: ""; width: 26px; height: 26px; border-radius: 50%; border: 2.5px solid rgba(255,255,255,.2); border-top-color: rgba(255,255,255,.85); animation: edspin .8s linear infinite; }
  .edwait.msg { padding: 24px; text-align: center; color: rgba(255,255,255,.7); font-size: 15px; }
  .edfail { display: flex; flex-direction: column; align-items: center; gap: 18px; max-width: 300px; }
  .edfail p { margin: 0; line-height: 1.4; }
  .edretry { all: unset; box-sizing: border-box; height: 44px; padding: 0 22px; border-radius: 22px; font-size: 16px; font-weight: 600; color: #fff; background: rgba(255,255,255,.14); cursor: pointer; }
  .edretry:active { opacity: .6; }
  .edretry:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.6); }
  :host(.edl) .edwait.msg { color: rgba(60,60,67,.75); }
  :host(.edl) .edwait:not(.msg)::after { border-color: rgba(0,0,0,.12); border-top-color: rgba(0,0,0,.55); }
  :host(.edl) .edretry { color: #000; background: rgba(118,118,128,.14); }
  :host(.edl) .edretry:focus-visible { box-shadow: 0 0 0 2px rgba(0,0,0,.4); }
  @keyframes edspin { to { transform: rotate(360deg); } }
  .al { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; background: rgba(28,30,28,.22); animation: alf .2s ease; }
  .al.out { opacity: 0; transition: opacity .18s ease; }
  .alc { box-sizing: border-box; width: 300px; border-radius: 34px; padding: 22px 22px 0; text-align: left; color: #fff; background: rgba(40,40,44,.93); -webkit-backdrop-filter: blur(40px) saturate(1.8); backdrop-filter: blur(40px) saturate(1.8); box-shadow: 0 24px 70px rgba(0,0,0,.35), inset 0 0 0 .5px rgba(255,255,255,.16); animation: alp .34s cubic-bezier(.32,.72,0,1); }
  :host(.mini) .alc { background: color-mix(in oklab, var(--hvbg) 22%, rgb(28 28 30)); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 20px 60px rgba(0,0,0,.35), inset 0 0 0 .5px rgba(255,255,255,.1); animation: alp .34s cubic-bezier(.32,.72,0,1); }
  :host(.mini:not(.lt)) .alc .alb button { background: rgba(118,118,128,.24); }
  :host(.mini:not(.lt)) .alc .alb button:hover { background: rgba(118,118,128,.34); }
  .alc b { display: block; font-size: 17px; font-weight: 600; line-height: 1.3; }
  .alc p { margin: 6px 0 0; font-size: 15px; line-height: 1.35; color: rgba(235,235,245,.6); }
  .alb { display: flex; gap: 10px; padding: 20px 0 18px; }
  .alb button { all: unset; flex: 1; height: 48px; border-radius: 24px; text-align: center; font-size: 17px; font-weight: 500; background: rgba(120,120,128,.3); cursor: pointer; }
  .alb button:hover { background: rgba(120,120,128,.4); }
  .alb button:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.55); }
  .alb .yes { font-weight: 600; }
  .alb .red { color: #FF453A; }
  .alb.three { flex-direction: column; }
  .alb.three button { flex: none; height: 48px; line-height: 48px; }
  .alb.three .alt { order: 0; } .alb.three .yes { order: 1; } .alb.three .no { order: 2; }
  .t.hid > :not(.rm):not(.rsz):not(.hb) { opacity: .42; filter: grayscale(1); }
  .t .hb { position: absolute; right: -7px; top: -7px; z-index: 3; width: 24px; height: 24px; border-radius: 50%; background: rgba(118,118,128,.96); box-shadow: 0 1px 3px rgba(0,0,0,.3); cursor: pointer; transition: background .15s ease; }
  .t .hb::after { content: ""; position: absolute; inset: -10px; }
  .t.hid .rsz { display: none; }
  @media (hover: hover) { .t .hb:hover { background: rgba(138,138,148,.98); } }
  .t .hb:active { background: rgba(150,150,160,1); }
  .t .hb::before { content: ""; position: absolute; inset: 0; background: #fff; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26.6806 20.9494'%3E%3Cpath d='M6.09338 5.96229C3.41845 7.66979 1.70776 9.81483 1.70776 10.4809C1.70776 11.8583 6.91563 17.3035 13.3414 17.3035C14.5835 17.3035 15.7805 17.0992 16.901 16.7562L18.1676 18.0212C16.7053 18.5388 15.0828 18.8496 13.3414 18.8496C5.55276 18.8496-2.22045e-16 12.4681-2.22045e-16 10.4809C-2.22045e-16 9.33347 1.83567 6.74292 4.87883 4.74927ZM26.6806 10.4809C26.6806 11.5911 24.98 14.0726 22.1007 16.0458L20.9072 14.8531C23.3917 13.2207 24.9625 11.2374 24.9625 10.4809C24.9625 9.31874 19.7546 3.65414 13.3414 3.65414C12.237 3.65414 11.1686 3.82145 10.1606 4.11332L8.87737 2.83094C10.2487 2.37934 11.7486 2.11219 13.3414 2.11219C21.2208 2.11219 26.6806 8.48335 26.6806 10.4809ZM15.5936 15.4505C14.9082 15.7657 14.1449 15.9388 13.3414 15.9388C10.3155 15.9388 7.86065 13.484 7.86065 10.4581C7.86065 9.65697 8.03272 8.89587 8.34601 8.21206ZM18.8221 10.4581C18.8221 11.1452 18.6955 11.8029 18.4588 12.4063L11.3898 5.34182C11.9942 5.10443 12.653 4.9774 13.3414 4.9774C16.3672 4.9774 18.8221 7.43221 18.8221 10.4581Z'/%3E%3Cpath d='M20.9758 18.9358C21.27 19.2321 21.7322 19.2528 22.0368 18.9358C22.3559 18.6084 22.3331 18.169 22.0368 17.8748L5.71516 1.56139C5.42303 1.26926 4.94017 1.26504 4.64382 1.56139C4.35782 1.8474 4.35782 2.3385 4.64382 2.6245Z'/%3E%3C/svg%3E") center / 14px auto no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26.6806 20.9494'%3E%3Cpath d='M6.09338 5.96229C3.41845 7.66979 1.70776 9.81483 1.70776 10.4809C1.70776 11.8583 6.91563 17.3035 13.3414 17.3035C14.5835 17.3035 15.7805 17.0992 16.901 16.7562L18.1676 18.0212C16.7053 18.5388 15.0828 18.8496 13.3414 18.8496C5.55276 18.8496-2.22045e-16 12.4681-2.22045e-16 10.4809C-2.22045e-16 9.33347 1.83567 6.74292 4.87883 4.74927ZM26.6806 10.4809C26.6806 11.5911 24.98 14.0726 22.1007 16.0458L20.9072 14.8531C23.3917 13.2207 24.9625 11.2374 24.9625 10.4809C24.9625 9.31874 19.7546 3.65414 13.3414 3.65414C12.237 3.65414 11.1686 3.82145 10.1606 4.11332L8.87737 2.83094C10.2487 2.37934 11.7486 2.11219 13.3414 2.11219C21.2208 2.11219 26.6806 8.48335 26.6806 10.4809ZM15.5936 15.4505C14.9082 15.7657 14.1449 15.9388 13.3414 15.9388C10.3155 15.9388 7.86065 13.484 7.86065 10.4581C7.86065 9.65697 8.03272 8.89587 8.34601 8.21206ZM18.8221 10.4581C18.8221 11.1452 18.6955 11.8029 18.4588 12.4063L11.3898 5.34182C11.9942 5.10443 12.653 4.9774 13.3414 4.9774C16.3672 4.9774 18.8221 7.43221 18.8221 10.4581Z'/%3E%3Cpath d='M20.9758 18.9358C21.27 19.2321 21.7322 19.2528 22.0368 18.9358C22.3559 18.6084 22.3331 18.169 22.0368 17.8748L5.71516 1.56139C5.42303 1.26926 4.94017 1.26504 4.64382 1.56139C4.35782 1.8474 4.35782 2.3385 4.64382 2.6245Z'/%3E%3C/svg%3E") center / 14px auto no-repeat; }
  @keyframes alp { from { transform: scale(1.14); opacity: 0; } }
  @keyframes alf { from { opacity: 0; } }
  .edadd { position: absolute; inset: 0; z-index: 3; overflow-y: auto; padding: 4px 16px 24px; background: var(--edp, var(--solid)); transform: translateX(104%); transition: transform .42s cubic-bezier(.32,.72,0,1); }
  .edadd.in { transform: none; }
  .edadd.out { transform: translateX(104%); }
  .edadd.sheet { transition: none; transform: none; overflow-x: hidden; }
  .edadd .adl { position: relative; }
  .adh { position: relative; display: flex; align-items: center; min-height: 44px; padding: 12px 0 0 2px; margin-bottom: 14px; }
  .adh h2 { position: absolute; left: 50%; top: 12px; height: 44px; line-height: 44px; transform: translateX(-50%); max-width: 52%; margin: 0; font-size: 17px; font-weight: 600; letter-spacing: -.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none; }
  .adb { all: unset; display: flex; align-items: center; gap: 4px; height: 44px; padding: 0 17px 0 12px; border-radius: 22px; background: rgba(255,255,255,.12); font-size: 17px; cursor: pointer; }
  .edadd.solo { transition: none; }
  .edadd.solo:not(.deep) .adh { display: none; }
  .edadd.solo:not(.deep) { padding-top: 8px; }
  :host(.ph) .adb { background: none; padding: 0 8px 0 2px; color: rgba(235,235,245,.62); font-size: 16px; }
  :host(.ph) .adh h2 { max-width: 56%; }
  .srch { display: flex; align-items: center; gap: 8px; height: 38px; border-radius: 12px; background: rgba(255,255,255,.12); padding: 0 12px; color: rgba(255,255,255,.55); }
  .srch input { all: unset; flex: 1; min-width: 0; font-size: 16px; color: #fff; }
  .edadd .gt { font-size: 13px; font-weight: 600; color: rgba(255,255,255,.62); margin: 18px 6px 7px; }
  .edadd .g { background: rgba(255,255,255,.09); border-radius: 20px; overflow: hidden; }
  .ent { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 8px 14px; position: relative; cursor: pointer; }
  .ent + .ent::before { content: ""; position: absolute; top: 0; left: 62px; right: 0; height: .5px; background: rgba(255,255,255,.13); }
  .ent:hover, .ent:focus-visible { background: rgba(255,255,255,.07); }
  .ei { width: 36px; height: 36px; border-radius: 50%; flex: none; background: rgba(0,0,0,.24); position: relative; }
  .ei::after { content: ""; position: absolute; inset: 8px; background: #fff; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .ent .tx { flex: 1; min-width: 0; }
  .ent .tx b { display: block; font-size: 16px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ent .tx span { display: block; font-size: 13px; color: rgba(255,255,255,.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .kd { flex: none; font-size: 12px; font-weight: 600; padding: 4px 9px; border-radius: 9px; background: rgba(255,255,255,.12); color: rgba(255,255,255,.75); }
  .pl { flex: none; width: 28px; height: 28px; border-radius: 50%; background: #fff; position: relative; }
  .pl::before, .pl::after { content: ""; position: absolute; left: 50%; top: 50%; width: 12px; height: 2px; margin: -1px 0 0 -6px; border-radius: 1px; background: #1c1c1e; }
  .pl::after { transform: rotate(90deg); }
  .edadd .none { padding: 30px; text-align: center; color: rgba(255,255,255,.55); }
  :host(.lt) .page, :host(.lt) .hdr { color: #111; }
  :host(.lt) .side .hd, :host(.lt) .bd span, :host(.lt) .bd > div > span, :host(.lt) .t .tx > span, :host(.lt) .chip span { color: rgba(0,0,0,.55); }
  :host(.lt) .np { color: #fff; }
  :host(.lt) .np .meta > span { color: rgba(255,255,255,.72); }
  :host(.lt) .wx em { color: rgba(0,0,0,.55); }
  :host(.lt:not(.tab):not(.ph)) .bd > div > span, :host(.lt.ph) .bd > div > span { color: rgba(0,0,0,.55); }
  :host(.lt) .t b, :host(.lt) .sc { color: rgba(0,0,0,.85); }
  :host(.lt) .t.on b { color: rgba(0,0,0,.88); }
  :host(.lt) .t .ic { color: rgba(0,0,0,.45); background: rgba(0,0,0,.07); }
  :host(.lt) .t .ic.num { color: rgba(0,0,0,.5); }
  :host(.lt) .pill { background: rgba(255,255,255,.8); }
  :host(.lt) .pill s, :host(.lt.ph) .hdr .pill s, :host(.lt.tab) .hdr .pill s { background: rgba(0,0,0,.18); }
  :host(.lt) .wx img { filter: brightness(0) opacity(.88); }
  :host(.lt) .t.on .ic { color: #fff; background: var(--c, #FFCC00); }
  :host(.lt) .t.add b { color: rgba(0,0,0,.7); }
  :host(.lt) .chip b { color: #111; }
  :host(.lt) .chip i { background: rgba(0,0,0,.8); }
  :host(.lt) .chip.on i { background: var(--c, #30D0E0); }
  :host(.lt) .side .hd .hp::before, :host(.lt) .side button[data-room] .rd::before { background: #111; }
  :host(.lt) .side button.on { background: rgba(255,255,255,.88); }
  :host(.lt) .ed, :host(.lt) .er1 button, :host(.lt) .eur button, :host(.lt) .edadd, :host(.lt) .edres { color: #000; }
  :host(.lt) .er1 .edx, :host(.lt) .eur, :host(.lt) .adb { background: rgba(118,118,128,.14); }
  :host(.lt) .edsr, :host(.lt) .srch { background: rgba(118,118,128,.14); color: rgba(60,60,67,.6); }
  :host(.lt) .edsr input, :host(.lt) .srch input { color: #000; }
  :host(.lt) .edsr input::placeholder, :host(.lt) .srch input::placeholder { color: rgba(60,60,67,.6); }
  :host(.lt) .edsr kbd { background: rgba(118,118,128,.14); color: rgba(60,60,67,.6); }
  :host(.lt) .edadd .gt, :host(.lt) .ent .tx span, :host(.lt) .rr .tx small, :host(.lt) .ad-n, :host(.lt) .edadd .none, :host(.lt) .edres .none { color: rgba(60,60,67,.6); }
  :host(.lt) .edadd .g, :host(.lt) .edres .g, :host(.lt) .ad-t { background: rgba(255,255,255,.72); }
  :host(.lt) .ad-t:hover, :host(.lt) .ad-t:focus-visible { background: rgba(255,255,255,.88); }
  :host(.lt) .ent + .ent::before, :host(.lt) .rr + .rr::before { background: rgba(60,60,67,.18); }
  :host(.lt) .ent:hover, :host(.lt) .ent:focus-visible, :host(.lt) .rr:hover { background: rgba(0,0,0,.04); }
  :host(.lt) .ei, :host(.lt) .rr .ri { background: rgba(118,118,128,.14); }
  :host(.lt) .ad-c .ei { background: none; }
  :host(.lt) .ei::after, :host(.lt) .ad-t i, :host(.lt) .rr .ri i { background: #3a3a3c; }
  :host(.lt) .ad-pl { background: rgba(118,118,128,.16); }
  :host(.lt) .ad-pl::before, :host(.lt) .ad-pl::after { background: #3a3a3c; }
  :host(.lt) .ad-ch { border-color: rgba(60,60,67,.35); }
  :host(.lt) .rr .kt { background: rgba(118,118,128,.14); color: rgba(60,60,67,.7); }
  :host(.lt) .mnu { color: #000; background: color-mix(in oklab, var(--hvbg) 10%, #fff); }
  :host(.lt) .mnu .ic2 i { background: #3a3a3c; }
  :host(.lt) .mnu button:hover, :host(.lt) .mnu button:focus-visible { background: rgba(0,0,0,.06); }
  :host(.lt) .mnu hr { background: rgba(60,60,67,.18); }
  :host(.lt) .mnu button.red { color: #FF3B30; }
  :host(.lt) .mnu .ic2 { background: rgba(0,0,0,.05); }
  :host(.lt) .mnu .ic2:hover, :host(.lt) .mnu .ic2:focus-visible { background: rgba(0,0,0,.1); }
  :host(.lt) .mnu .ic2.on { background: #1c1c1e; }
  :host(.lt) .mnu .ic2.on i { background: #fff; }
  .mnu.lit { color: #000; background: rgba(255,255,255,.97); box-shadow: 0 0 0 .5px rgba(0,0,0,.06), 0 16px 40px rgba(0,0,0,.18); }
  .mnu.lit .ic2 { background: rgba(0,0,0,.05); }
  .mnu.lit .ic2 i { background: #3a3a3c; }
  .mnu.lit .ic2:hover, .mnu.lit .ic2:focus-visible { background: rgba(0,0,0,.1); }
  .mnu.lit .ic2.on { background: #1c1c1e; }
  .mnu.lit .ic2.on i { background: #fff; }
  .mnu.dkm.dkm, .mnu.dkm.dkm button, .mnu.dkm.dkm ha-icon { color: #fff; }
  .mnu.dkm.dkm .msep, .mnu.dkm.dkm hr { background: rgba(255,255,255,.18); }
  .mnu.dkm.dkm button:hover, .mnu.dkm.dkm button:focus-visible { background: rgba(255,255,255,.14); }
  .mnu.dkm.dkm button.pr { background: rgba(255,255,255,.1); }
  :host(.lt) .alb button, :host(.glass.gd) .alb button { background: rgba(120,120,128,.16); }
  :host(.lt) .alb button:hover, :host(.glass.gd) .alb button:hover { background: rgba(120,120,128,.24); }
  :host(.lt) .alb button:focus-visible, :host(.glass.gd) .alb button:focus-visible { box-shadow: 0 0 0 2px rgba(0,0,0,.25); }
  :host(.lt) .alb .red, :host(.glass.gd) .alb .red { color: #FF3B30; }
  :host(.lt) .alc, :host(.glass.gd) .alc { color: #000; background: rgba(246,246,248,.94); box-shadow: 0 24px 70px rgba(0,0,0,.22), inset 0 0 0 .5px rgba(255,255,255,.6); }
  :host(.mini.lt) .alc { background: color-mix(in oklab, var(--hvbg) 8%, #fff); }
  :host(.lt) .alc p, :host(.glass.gd) .alc p { color: rgba(60,60,67,.6); }
  .edadd .adl > .gt:first-child { margin-top: 14px; }
  .ad-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .ad-t { all: unset; box-sizing: border-box; height: 82px; padding: 0 6px; border-radius: 18px; background: rgba(255,255,255,.09); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 600; text-align: center; cursor: pointer; transition: background-color .15s ease; }
  .ad-t:hover, .ad-t:focus-visible { background: rgba(255,255,255,.15); }
  .ad-t:active { background: rgba(255,255,255,.2); }
  .ad-t { height: auto; aspect-ratio: 1; padding: 6px 4px; border-radius: 16px; gap: 6px; font-size: 12px; line-height: 1.2; }
  .ad-t i { width: 24px; height: 24px; background: #fff; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .ad-pl { flex: none; width: 26px; height: 26px; border-radius: 50%; background: rgba(255,255,255,.2); position: relative; }
  .ad-pl::before, .ad-pl::after { content: ""; position: absolute; left: 50%; top: 50%; width: 12px; height: 2px; margin: -1px 0 0 -6px; border-radius: 1px; background: #fff; }
  .ad-pl::after { transform: rotate(90deg); }
  .ent.ad-c { min-height: 48px; }
  .ad-c .ei { background: none; }
  .ad-c .ei::after { inset: 6px; }
  .ad-n { flex: none; font-size: 16px; color: rgba(255,255,255,.55); }
  .ad-ch { flex: none; width: 7px; height: 7px; margin: 0 4px 0 2px; border: solid rgba(255,255,255,.4); border-width: 2px 2px 0 0; transform: rotate(45deg); }
    :host(.pe) .ed, :host(.pe) .ed.in, :host(.pe) .ed.out { top: auto; left: 0; right: 0; width: auto; height: var(--edh, 62vh); border-radius: 30px 30px 0 0; transition: transform .46s cubic-bezier(.32,.72,0,1), height .32s cubic-bezier(.32,.72,0,1); }
    :host(.pe) .ed { bottom: 0; transform: translateY(100%); }
    :host(.pe) .ed.in { transform: none; }
    :host(.pe) .ed.out { transform: translateY(100%); }
    :host(.pe) .ed.drag { transition: none; }
    :host(.pe) .edhalo { display: none; }
    :host(.pe) .ed { box-shadow: 0 -10px 40px rgba(0,0,0,.25); }
    :host(.pe) .edh { padding-top: 10px; }
    :host(.pe) .er0 { display: flex; margin-top: 10px; }
    .ed .edtt { display: none; }
    :host(.pe) .ed .edsr, :host(.pe) .ed .eur, :host(.pe) .ed .edhi, :host(.pe) .ed .er0 { display: none !important; }
    :host(.pe) .ed .er1 { position: relative; justify-content: flex-start; }
    :host(.pe) .ed .er1 { height: 44px; margin-top: 10px; }
    :host(.pe) .ed .er1 .edx, :host(.pe.setm) .ed .edok { width: 44px; height: 44px; }
    :host(.pe) .ed .er1 .edx svg { width: 15px; height: 15px; }
    :host(.pe.setm) .ed .edok svg { width: 19px; height: 19px; }
    :host(.pe) .ed .edtt { display: block; position: absolute; left: 56px; right: 56px; top: 50%; transform: translateY(-50%); text-align: center; font-size: 17px; font-weight: 600; letter-spacing: -.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none; }
    :host(.pe) .ed .grab { display: block; flex: none; width: 36px; height: 5px; border-radius: 3px; background: rgba(255,255,255,.35); margin: 7px auto 0; }
    :host(.pe.edit.phs) .main { padding-bottom: calc(var(--edh, 62vh) + 24px); }
    :host(.tab.pe) .ed, :host(.tab.pe) .ed.in, :host(.tab.pe) .ed.out { left: 50%; right: auto; width: min(640px, calc(100% - 48px)); margin-left: calc(min(640px, calc(100% - 48px)) / -2); }
    :host(.tab.pe) .ed.ed.full { height: calc(100% - var(--sat, env(safe-area-inset-top, 0px)) - 40px); }
    :host(.pe) .ed .grab { display: none; }
    :host(.pe) .ed.ed.full { height: calc(100% - var(--sat, env(safe-area-inset-top, 0px)) - 10px); }
    :host(.ph.phl) .ed.ed, :host(.ph.phl) .ed.ed.in, :host(.ph.phl) .ed.ed.out, :host(.ph.phl) .tsh.tsh { left: max(16px, var(--sal, env(safe-area-inset-left, 0px))); right: max(16px, var(--sar, env(safe-area-inset-right, 0px))); }
    :host(.ph) .hdr .edplus { all: unset; box-sizing: border-box; position: absolute; left: 16px; top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 4px); width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; pointer-events: auto; cursor: pointer; color: #fff; background: var(--hv-tab-fill, rgba(255,255,255,.2)); }
    :host(.ph) .hdr .edplus svg { width: 17px; height: 17px; }
    :host(.ph.lt) .hdr .edplus { color: #111; background: rgba(255,255,255,.8); }
    :host(.ph.edit) .main .top h1 { cursor: pointer; }
  * { scrollbar-width: none; }
  *::-webkit-scrollbar { display: none; }
  .bds { display: flex; flex-wrap: wrap; gap: 6px 34px; margin: 9px 0 -2px; }
  .bd { display: flex; align-items: center; gap: 12px; }
  .bd > div { padding-top: 5px; }
  .bd > i { width: 32px; height: 32px; -webkit-mask-size: 62%; mask-size: 62%; }
  .bd > i.mm { -webkit-mask-size: 80%; mask-size: 80%; }
  .bd > i.ml { -webkit-mask-size: 52%; mask-size: 52%; }
  .bd .g { position: relative; flex: none; width: 32px; height: 32px; display: grid; place-items: center; color: #fff; filter: grayscale(1) brightness(var(--hv-gauge-b, 1.7)); }
  .bd .g i { position: absolute; inset: 0; width: auto; height: auto; -webkit-mask-size: 100% 100%; mask-size: 100% 100%; opacity: 1; transform: translateZ(0); }
  .bd .g i:first-child { inset: 8px; -webkit-mask-size: contain; mask-size: contain; }
  .bd b { display: block; font-size: 16px; font-weight: 600; line-height: 1.12; }
  .bd span { display: block; font-size: 15px; line-height: 1.15; color: rgba(235,235,245,0.6); }
  h3 { margin: 46px 0 16px; font-size: 26px; line-height: 31px; font-weight: 700; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(calc(220px * var(--twk, 1)), 1fr)); grid-auto-rows: 66px; gap: 10px; }
  .t { all: unset; box-sizing: border-box; height: 66px; border-radius: 20px; display: flex; align-items: center; gap: 10px; padding: 0 8px; background: var(--hv-off, oklab(0.387047 -0.0151885 -0.00824521 / 0.52)); -webkit-backdrop-filter: blur(22px) saturate(1.2); backdrop-filter: blur(22px) saturate(1.2); box-shadow: inset 0 0 0 0.5px rgba(255,255,255,0.05); cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
  .t.on { background: #fff; }
  .t .ic { flex: none; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: rgba(0,0,0,0.22); color: #fff; font-size: 17px; font-weight: 800; --mdc-icon-size: 27px; }
  .t .ic.pic, .t.on .ic.pic { overflow: hidden; background: rgba(255,255,255,.14); }
  .t.on .ic.pic { background: rgba(118,118,128,.14); }
  .t .ic.pic { position: relative; }
  .t[data-e^="person."] .ic { background: linear-gradient(135deg, var(--hemma-color-blue, #0A84FF), #3a5bd9) !important; color: #fff !important; }
  .t .ic.pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; border-radius: 50%; }
  .t .ic ha-icon { --mdc-icon-size: 24px; display: flex; }
  .t .ic i { width: 27px; height: 27px; background: currentColor; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .t .ic.num { color: rgba(255,255,255,0.9); }
  .t.on .ic { background: var(--c, #FFCC00); color: #fff; }
  :host .t.apr.on .ic.ic { position: relative; background: none; color: var(--c); transition: none; }
  .t.apr .ic i { width: 53%; height: 53%; }
  .t .prg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--c); stroke-width: 3; transform: rotate(-90deg); }
  .t .prg circle:first-child { stroke-opacity: .2; }
  .t .prg circle:last-child { stroke-linecap: round; stroke-dasharray: 100 100; transition: stroke-dashoffset .8s ease; }
  .t .tx { min-width: 0; }
  .t b { display: block; font-size: 15px; font-weight: 550; line-height: 17.25px; color: rgba(255,255,255,0.98); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t .tx > span { display: block; font-size: 15px; line-height: 17.25px; color: rgba(255,255,255,0.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t.on b { color: rgba(0,0,0,0.88); }
  .t.on .tx > span { color: rgba(0,0,0,0.55); }
  .menu { position: fixed; z-index: 10; min-width: 220px; padding: 6px; border-radius: 16px; background: rgba(36,36,40,0.82); -webkit-backdrop-filter: blur(30px); backdrop-filter: blur(30px); box-shadow: 0 18px 50px rgba(0,0,0,0.35); }
  :host(.mini) .menu { box-shadow: 0 0 0 .5px rgba(0,0,0,.25), 0 14px 36px -10px rgba(0,0,0,.35); }
  :host(.mini.lt) .menu { box-shadow: 0 0 0 .5px rgba(0,0,0,.1), 0 14px 36px -10px rgba(0,0,0,.22); }
  .menu button { all: unset; box-sizing: border-box; display: block; width: 100%; padding: 11px 14px; border-radius: 10px; font-size: 15px; cursor: pointer; }
  .menu button:hover { background: rgba(255,255,255,0.1); }
  .menu .red { color: #FF453A; }
  .menu .sub { font-size: 12px; opacity: .55; padding: 6px 14px 2px; }
  .scrim { position: fixed; inset: 0; z-index: 9; }
  .pop { position: fixed; inset: 0; z-index: 20; display: grid; place-items: center; background: rgba(0,0,0,0.22); animation: pin .22s ease-out; }
  .pop .card { position: relative; width: 340px; height: min(600px, calc(100svh - 64px)); border-radius: 34px; overflow: hidden; background: rgba(36,36,40,0.55); -webkit-backdrop-filter: blur(40px) saturate(1.6); backdrop-filter: blur(40px) saturate(1.6); box-shadow: 0 30px 80px rgba(0,0,0,0.35), inset 0 0.5px 0 rgba(255,255,255,0.2); --hemma-panel-h: min(600px, calc(100svh - 64px)); --popup-min-width: 340px; --popup-max-width: 340px; animation: cin .32s cubic-bezier(.32,.72,0,1); }
  .pop .card > * { display: block; height: 100%; }
  .pop.out { animation: pout .2s ease-in forwards; }
  @keyframes pin { from { background: rgba(0,0,0,0); } }
  @keyframes pout { to { background: rgba(0,0,0,0); opacity: 0; } }
  @keyframes cin { from { opacity: 0; transform: scale(.94); } }
  @media (pointer: coarse) and (min-width: 769px) { .pop .card { width: 376px; height: min(660px, calc(100svh - 160px)); --hemma-panel-h: min(660px, calc(100svh - 160px)); --popup-min-width: 376px; --popup-max-width: 376px; } }
  :host(.ph) .pop { place-items: stretch; } :host(.ph) .pop .card { width: 100%; height: 100%; border-radius: 0; --hemma-panel-h: 100svh; --popup-min-width: 100vw; --popup-max-width: 100vw; }
  .empty { opacity: .6; margin-top: 40px; }
  .page.catp { background: var(--hvbg); }
  :host(.glass) .page.catp, :host(.ph) .page.catp, :host(.mph) .page.catp { background: transparent; }
  :host(.glass.tab) .bdl.bdl::before { clip-path: none; filter: blur(5px); transform: scale(1.04); background-image: var(--gph, none); }
  :host(.glass.tab) .bdl.bdl::before { filter: saturate(1.02) brightness(.985); transform: scale(1.08); background-size: cover; background-position: 50% 50%; background-repeat: no-repeat; background-image: radial-gradient(70% 55% at 0% 58%, rgba(30,30,32,.42) 0%, rgba(30,30,32,.18) 50%, rgba(30,30,32,0) 80%), linear-gradient(rgba(30,30,32,.22) 0%, rgba(30,30,32,0) 15%), radial-gradient(70% 60% at 88% 6%, rgba(255,252,246,.2) 0%, rgba(255,252,246,0) 65%), linear-gradient(to top, rgba(250,247,242,.3) 0%, rgba(250,247,242,.14) 22%, rgba(250,247,242,0) 45%), var(--gpg, none); }
  :host(.glass.tab.night) .bdl.bdl::before { background-image: radial-gradient(70% 55% at 0% 58%, rgba(20,19,18,.5) 0%, rgba(20,19,18,.22) 50%, rgba(20,19,18,0) 80%), linear-gradient(rgba(20,19,18,.28) 0%, rgba(20,19,18,0) 15%), radial-gradient(70% 60% at 88% 6%, rgba(255,236,214,.12) 0%, rgba(255,236,214,0) 65%), linear-gradient(to top, rgba(255,236,214,.18) 0%, rgba(255,236,214,.08) 22%, rgba(255,236,214,0) 45%), linear-gradient(rgba(20,19,18,.08), rgba(20,19,18,.08)), linear-gradient(rgba(255,255,255,.06), rgba(255,255,255,.06)), var(--gpg, none); }
  :host(.glass.tab.gd) .bdl.bdl::before { background-image: linear-gradient(rgba(251,248,242,.48) 0%, rgba(251,248,242,.40) 40%, rgba(251,248,242,.51) 75%, rgba(251,248,242,.63) 100%), var(--gpg, none); }
  :host(.glass.tab) .bdl.bdl::after { display: none; }
  :host(.glass.ph) .bdl { background-color: var(--pmf); overflow: hidden; }
  :host(.glass.ph) .bdl.bdl::before { clip-path: none; inset: -40px; transform: none; background-image: var(--gph, none); background-size: cover; background-position: 50% 50%; filter: blur(9px) saturate(1.05) brightness(var(--pmb)); z-index: 0; }
  :host(.glass.ph) .bdl.bdl::after { inset: 0; filter: none; z-index: 1; background-image: linear-gradient(to bottom, var(--pw0) 0%, var(--pw1) 28%, var(--pw2) 62%, var(--pw3) 100%); background-size: 100% 100%; }
  :host(.glass.ph.night) { --pw0: rgba(0,0,0,.30); --pw1: rgba(0,0,0,.14); --pw2: color-mix(in oklab, var(--hemma-sampled-night-mid, #42444a) 30%, transparent); --pw3: color-mix(in oklab, var(--hemma-sampled-night-base, #2b2c2e) 52%, transparent); --pmb: .9; --pmf: var(--hemma-sampled-night-base, #2b2c2e); }
  :host(.glass.ph.gflat) .bdl.bdl::after { background-image: none; }
  :host(.glass.gflat) .bdl.bdl { filter: none; }
  :host(.glass.ph.night.gdyn) { --pw0: rgba(0,0,0,.1); --pw1: rgba(0,0,0,.03); --pw2: color-mix(in oklab, var(--hemma-sampled-night-mid, #42444a) 12%, transparent); --pw3: color-mix(in oklab, var(--hemma-sampled-night-base, #2b2c2e) 26%, transparent); }
  :host(.glass.ph:not(.night)) { --pw0: rgba(18,16,14,.20); --pw1: rgba(18,16,14,.06); --pw2: color-mix(in oklab, var(--hemma-sampled-day-mid, #706a64) 20%, transparent); --pw3: color-mix(in oklab, var(--hemma-sampled-day-base, #524f4d) 42%, transparent); --pmb: .96; --pmf: var(--hemma-sampled-day-base, #524f4d); }
  :host(.glass) .chip.on b { color: #1c1c1e; }
  :host(.glass) .chip.on span, :host(.glass) .chip.on > div > span { color: rgba(60,60,67,.6); opacity: 1; }
  :host(.glass) .bd .g { filter: none; }
  :host(.glass:not(.gd)) .bd span, :host(.glass:not(.gd):not(.tab):not(.ph)) .bd > div > span { color: rgba(255,255,255,.72); }
  :host(.glass.cat) .bdl::before { clip-path: none; filter: blur(30px) saturate(1.2) brightness(.985); }
  :host(.glass.cat) .page > .col { background: rgba(0,0,0,.25); }
  :host(.glass.gd.cat) .page > .col { background: rgba(250,248,244,.25); }
  .chips { display: flex; gap: 11px; margin: 12.5px 0 0 -3px; overflow-x: auto; scrollbar-width: none; }
  .chips::-webkit-scrollbar { display: none; }
  .chip { all: unset; box-sizing: border-box; flex: none; display: flex; align-items: center; gap: 10.5px; height: 44px; padding: 0 16px 0 12px; border-radius: 999px; background: var(--hemma-badge-bg, oklab(0.368559 -0.0113673 -0.0124184 / 0.58)); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); cursor: pointer; }
  .chip i { flex: none; width: 20px; height: 20px; margin-left: 2.5px; background: #fff; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .chip > i { --ib: 20px; width: var(--ib); height: var(--ib); margin: calc((20px - var(--ib)) / 2) calc((20px - var(--ib)) / 2) calc((20px - var(--ib)) / 2) calc(2.5px + (20px - var(--ib)) / 2); }
  .chip[data-cat="lights"] > i { --ib: 23.1px; }
  :host(.glass.gd) { --hemma-badge-icon-inactive: rgba(60,60,67,.6); }
  .chip[data-cat="media"] > i, .chip[data-cat="security"] > i { --ib: 23.3px; }
  .chip[data-cat="energy"] > i { --ib: 21.7px; }
  .chip[data-cat="people"] > i { --ib: 20.5px; }
  .chip b { display: block; font-size: 14px; font-weight: 600; line-height: 16.1px; color: #fff; white-space: nowrap; }
  .chip span { display: block; font-size: 13.5px; font-weight: 500; line-height: 15.5px; color: rgba(235,235,245,0.74); white-space: nowrap; }
  .chip > span { position: relative; }
  :host .main .chip.chip { padding-left: 13px; padding-right: 22px; gap: 12.5px; }
  :host(.ph) .main .chip.chip { padding-right: 21.4px; gap: 12px; }
  :host .main .chip.chip > span { top: -0.5px; }
  :host .main .chip.chip > span > b { margin-bottom: .7px; }
  :host(.mini:not(.lt)) .main .chip.chip:not(.on) { background: rgba(0,0,0,.29); box-shadow: none; }
  :host .chip.cap { border-radius: 0; }
  :host(.mini) .capb.capb { background: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; isolation: isolate; }
  :host(.mini) .capb.capb::before { content: "" !important; display: block !important; position: absolute !important; inset: 0 !important; z-index: -1 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; opacity: 1 !important; pointer-events: none !important; background-color: var(--capbg) !important; background-image: var(--capbi) !important; -webkit-backdrop-filter: var(--capbf) saturate(calc(1 + var(--nbk, 0) * .002)) !important; backdrop-filter: var(--capbf) saturate(calc(1 + var(--nbk, 0) * .002)) !important; -webkit-mask: none !important; mask: none !important; clip-path: var(--capp) !important; transform: none !important; }
  :host(.mini:not(.lt)) .t:not(.on) { -webkit-backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); }
  :host(.mini:not(.lt)) .main .chip.chip:not(.on) { -webkit-backdrop-filter: blur(10px) saturate(calc(1 + var(--nbk, 0) * .002)); backdrop-filter: blur(10px) saturate(calc(1 + var(--nbk, 0) * .002)); }
  :host(.mini) .capb.capb { box-shadow: var(--capsh) !important; }
  :host(.mini) .capb.capb::after { content: "" !important; display: block !important; position: absolute !important; inset: 0 !important; z-index: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; opacity: 1 !important; pointer-events: none !important; background: var(--caprim) center / 100% 100% no-repeat !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; -webkit-mask: none !important; mask: none !important; clip-path: var(--capp) !important; transform: none !important; }
  .chip.on { background: #fff; }
  .chip.on i { background: var(--c, #30D0E0); }
  .chip.on b { color: #1c1c1e; }
  .chip.on span { color: rgba(60,60,67,0.6); }
  .main.home .top h1, .main.catm .top h1 { margin-left: 0; }
  .main.catm .top h1 { margin-left: 58px; }
  .cbds { margin-top: 27.5px; }
  .chips + h3 { margin-top: 31px; }
  :host(:not(.tab):not(.ph)) .hdr:has(.pill > .as) { --asw: 32px; }
  :host(.tab) .hdr:has(.pill > .as) { --asw: 34px; }
  .hdr .pill > .as { margin-right: -8px; }
  :host(.tab) .hdr .pill > .as { margin-right: -10px; }
  :host(.ph) .hdr .pill.pill > .as { margin-right: -10px; }
  .wx { position: absolute; right: calc(115px + var(--asw, 0px)); top: 41.3px; display: flex; align-items: center; gap: 8.5px; pointer-events: auto; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .wx > span { display: flex; flex-direction: column; align-items: flex-end; }
  .wx b { font-size: 20.9px; font-weight: 600; line-height: 21.945px; }
  .wx em { font-style: normal; font-size: 13.5px; font-weight: 600; line-height: 15.525px; color: rgba(235,235,245,0.74); }
  .wx img { width: 44.6px; height: 44.2px; }
  :host(:not(.focus):not(.ph)) .hdr .wx img { width: calc(var(--ww, 30) * .85px); height: calc(var(--wh, 30) * .85px); }
  :host(:not(.focus):not(.tab):not(.ph)) .hdr .wx b { font-size: 19.5px; line-height: 20.5px; }
  :host(:not(.focus):not(.tab):not(.ph)) .hdr .wx em { font-size: 12.75px; line-height: 14.5px; }
  :host(:not(.ph)) .top .wx img { width: calc(var(--ww, 30) * 1.1px); height: calc(var(--wh, 30) * 1.1px); }
  :host(:not(.ph)) .top .wx b { font-size: 19.5px; line-height: 20.5px; }
  :host(:not(.ph)) .top .wx em { font-size: 12.75px; line-height: 14.5px; }
  :host(:not(.ph)) .main:not(.fx) .top h1 { font-size: 36px; }
  .nps { display: flex; flex-wrap: wrap; gap: 10px; }
  .np { box-sizing: border-box; position: relative; width: 400px; max-width: 100%; height: 140px; padding: 16px; border-radius: 20px; display: flex; gap: 14px; background: linear-gradient(135deg, color-mix(in oklab, var(--np1) 92%, transparent), color-mix(in oklab, var(--np2) 92%, transparent)); --np1: color-mix(in oklab, var(--hvbg) var(--npk, 88%), #000); --np2: var(--np1); -webkit-backdrop-filter: blur(22px) saturate(1.2); backdrop-filter: blur(22px) saturate(1.2); cursor: pointer; transition: background-color 1s ease, --np1 .7s cubic-bezier(.4,0,.2,1), --np2 .7s cubic-bezier(.4,0,.2,1); }
  .np .art { flex: none; width: 108px; height: 108px; border-radius: 15px; background: rgba(255,255,255,0.08) center/cover no-repeat; }
  .np .meta { flex: 1; min-width: 0; padding-top: 5px; }
  .np .meta b { display: block; font-size: 16px; font-weight: 600; line-height: 18.4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .np .meta > span { display: block; margin-top: 2px; font-size: 14px; line-height: 16.5px; color: rgba(255,255,255,0.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .np .trk { margin-top: 13.6px; height: 4px; border-radius: 999px; background: rgba(255,255,255,0.25); overflow: hidden; }
  .np .trk i { display: block; height: 100%; width: 0; border-radius: 999px; background: #fff; }
  .np .ctl { position: absolute; left: 190px; top: 86.2px; display: flex; gap: 20px; }
  .np:not(:has(.ctl)) .meta { align-self: center; padding-top: 0; }
  .np .meta > span:empty { display: none; }
  .main .setup { display: grid; place-items: center; min-height: 60vh; padding: 0 24px; text-align: center; font-size: 17px; font-weight: 500; color: rgba(255,255,255,.78); text-wrap: balance; }
  .np .meta { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
  .np .meta > :is(b, span) > i { display: inline-block; vertical-align: top; max-width: none; font-style: normal; }
  .np .meta > :is(b, span).mqs { text-overflow: clip; -webkit-mask-image: linear-gradient(90deg, #000 0px, #000 0px, #000 calc(100% - 18px), transparent 100%); mask-image: linear-gradient(90deg, #000 0px, #000 0px, #000 calc(100% - 18px), transparent 100%); animation: npmqf var(--mqd, 12s) linear var(--mqdl, 0s) infinite; }
  .np .meta > .mqs > i { animation: npmq var(--mqd, 12s) linear var(--mqdl, 0s) infinite; }
  @keyframes npmq { 0%, 12% { transform: translateX(0); } 100% { transform: translateX(calc(-1 * var(--mq, 0px))); } }
  @keyframes npmqf {
    0%, 12% { -webkit-mask-image: linear-gradient(90deg, #000 0px, #000 0px, #000 calc(100% - 18px), transparent 100%); mask-image: linear-gradient(90deg, #000 0px, #000 0px, #000 calc(100% - 18px), transparent 100%); }
    24%, 100% { -webkit-mask-image: linear-gradient(90deg, transparent 0px, #000 7px, #000 calc(100% - 18px), transparent 100%); mask-image: linear-gradient(90deg, transparent 0px, #000 7px, #000 calc(100% - 18px), transparent 100%); }
  }
  @media (prefers-reduced-motion: reduce) { .np .meta > .mqs, .np .meta > .mqs > i { animation: none; } .np .meta > .mqs > i + i { display: none; } }
  .np .ctl button { all: unset; width: 34px; height: 34px; display: grid; place-items: center; cursor: pointer; }
  .np .ctl svg { display: block; fill: #fff; }
  .np .ctl button { -webkit-tap-highlight-color: transparent; }
  .np .ctl svg { transition: transform .42s cubic-bezier(.34, 1.56, .64, 1), opacity .24s ease; }
  .np .ctl button:active svg { transform: scale(.92); opacity: .35; transition: transform .12s ease-out, opacity .06s linear; }
  @media (hover: hover) and (pointer: fine) { .np .ctl button:hover:not(:active) svg { transform: scale(1.06); } }
  @media (prefers-reduced-motion: reduce) { .np .ctl svg, .np .ctl button:active svg { transform: none; } }
  .scs { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 -22px 0 -15px; padding: 0 22px 0 15px; }
  .scs::-webkit-scrollbar { display: none; }
  .sc { all: unset; box-sizing: border-box; flex: none; width: 150px; height: 62px; border-radius: 20px; display: flex; align-items: center; gap: 11px; padding: 0 12px 0 13px; background: var(--hv-off, oklab(0.387843 -0.00278338 0.0185537 / 0.52)); box-shadow: inset 0 0 0 0.5px rgba(255,255,255,0.05); -webkit-backdrop-filter: blur(22px) saturate(1.2); backdrop-filter: blur(22px) saturate(1.2); cursor: pointer; color: rgba(255,255,255,0.9); }
  .sc ha-icon, .sc i { flex: none; width: 26px; height: 26px; --mdc-icon-size: 26px; }
  .sc i { background: currentColor; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .sc span { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sc.on { background: rgba(255,255,255,0.94); color: rgba(0,0,0,0.88); }
  .sc.on ha-icon, .sc.on i { color: var(--c, #FFCC00); }
  .t.hide.hide { display: none !important; }
  .grid > .t { min-width: 0; }
  .done { all: unset; box-sizing: border-box; display: grid; place-items: center; height: 44px; padding: 0 20px; border-radius: 22px; background: #fff; color: #1c1c1e; font-size: 16px; font-weight: 600; cursor: pointer; }
  .done:focus-visible, .t .rm:focus-visible { box-shadow: 0 0 0 3px rgba(255,255,255,.5); }
  .hdr .done { position: absolute; right: 9px; top: 38px; pointer-events: auto; }
  :host(.edit) .hdr .pill { display: none; }
  .hdr .ok { all: unset; box-sizing: border-box; position: absolute; right: 9px; top: 42px; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--hemma-color-orange, #FF9230); color: #fff; cursor: pointer; pointer-events: auto; box-shadow: 0 2px 8px rgba(0,0,0,.18); }
  .hdr .ok svg { width: 16px; height: 16px; }
  .hdr .ok:focus-visible { box-shadow: 0 0 0 3px rgba(255,255,255,.6); }
  .hdr .ok[disabled] { opacity: .6; }
  :host(.tab) .hdr .ok { top: 40.5px; right: 10px; }
  :host(.edit) .t { position: relative; -webkit-backdrop-filter: none; backdrop-filter: none; touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  :host(.edit) .t:active { transform: none; }
  :host(.edit) .grid > .t[data-e] { animation: jig .26s ease-in-out infinite alternate; }
  :host(.setm) .grid > .t[data-e] { animation: none; }
  :host(.setm) .hdr .ok, :host(.setm) .t .rsz, :host(.setm) .t.add { display: none; }
  .ed .edok { display: none; }
  :host(.setm) .ed .edok { all: unset; box-sizing: border-box; display: grid; place-items: center; width: 36px; height: 36px; margin-left: auto; border-radius: 50%; cursor: pointer; color: #fff; background: var(--hemma-color-orange, #FF9230); }
  :host(.setm) .ed .edok:disabled { opacity: .5; }
  :host(.setm:not(.pe)) .ed .edok { order: 9; margin-left: 0; flex: none; }
  :host(.edit) .grid > .t[data-e]:nth-child(2n) { animation-delay: -.13s; animation-direction: alternate-reverse; }
  :host(.edit) .grid > .t.slot, :host(.edit) .grid > .t.lift, .ghost { animation: none !important; }
  @keyframes jig { from { rotate: -0.6deg; } to { rotate: 0.6deg; } }
  @media (prefers-reduced-motion: reduce) { :host(.edit) .grid > .t[data-e] { animation: none; } }
  :host(.edit) .t.slot { opacity: 0.32; transition: opacity .18s ease; }
  :host(.edit) .t.sel { box-shadow: 0 0 0 3px #fff, 0 0 24px rgba(255,255,255,.3); }
  .t.lift { scale: 1.03; transition: scale .15s ease; }
  .ghost { position: fixed; z-index: 60; margin: 0; pointer-events: none; opacity: 1; box-shadow: 0 18px 40px rgba(0,0,0,.34), 0 2px 6px rgba(0,0,0,.18); -webkit-backdrop-filter: none !important; backdrop-filter: none !important; will-change: transform; }
  .ghost .rm { display: none; }
  .t .rm { position: absolute; left: -7px; top: -7px; z-index: 2; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: rgba(118,118,128,0.96); box-shadow: 0 1px 3px rgba(0,0,0,.3); cursor: pointer; }
  .t .rm::before { content: ""; width: 10px; height: 2.2px; border-radius: 2px; background: #fff; }
  .t.add { background: transparent; border: 1.5px dashed rgba(255,255,255,.35); cursor: pointer; }
  .t.add .ic { background: rgba(255,255,255,.14); }
  .t.add b { color: rgba(255,255,255,.85); }
  .pk { width: min(420px, calc(100vw - 32px)); max-height: min(640px, calc(100svh - 80px)); display: flex; flex-direction: column; border-radius: 26px; overflow: hidden; background: rgba(36,36,40,0.72); -webkit-backdrop-filter: blur(40px) saturate(1.6); backdrop-filter: blur(40px) saturate(1.6); box-shadow: 0 30px 80px rgba(0,0,0,0.35); animation: cin .22s ease-out; }
  .pkh { display: flex; align-items: center; justify-content: space-between; padding: 18px 20px 12px; font-size: 17px; }
  .pkh b { font-weight: 700; }
  .pkx { all: unset; cursor: pointer; font-weight: 600; opacity: .85; }
  .pks { margin: 0 16px 10px; height: 40px; border: 0; border-radius: 12px; padding: 0 14px; background: rgba(255,255,255,0.12); color: #fff; font: inherit; outline: none; }
  .pks:focus-visible, .pkx:focus-visible, .pkl button:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.5); }
  .pkl { overflow-y: auto; padding: 0 8px 12px; overscroll-behavior: contain; }
  .pkl button { all: unset; box-sizing: border-box; display: block; width: 100%; padding: 10px 12px; border-radius: 12px; cursor: pointer; }
  .pkl button:hover { background: rgba(255,255,255,0.1); }
  .pkl b { display: block; font-size: 15px; font-weight: 550; }
  .pkl span { display: block; font-size: 12px; opacity: .55; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pke { padding: 20px; opacity: .6; text-align: center; }
  .scg { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; margin-top: 14.5px; }
  .scg .sc { width: auto; min-width: 0; }
  h3.lk { display: flex; align-items: center; gap: 7px; cursor: pointer; }
  h3.lk i { width: 13.8px; height: 22.9px; background: currentColor; opacity: .5; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
    :host(.ph) .page { grid-template-columns: 1fr; }
    :host(.ph) .side, :host(.ph) .hdr .mini { display: none; }
    :host(.mini.ph) .hdr .veil { bottom: auto; height: calc(var(--sat, env(safe-area-inset-top, 0px)) + 120px); background: linear-gradient(to bottom, color-mix(in oklab, var(--hvbg) 38%, transparent) 0%, color-mix(in oklab, var(--hvbg) 18%, transparent) 55%, transparent 100%); transition: opacity .22s ease-in-out; }
    :host(.mini.ph.bdc) .hdr .veil { background: var(--hv-veil, linear-gradient(var(--hvbg) 58%, transparent)); }
    :host(.mini.ph:not(.bdc)) .hdr .vb { display: block; position: absolute; left: 0; right: 0; top: 0; height: calc(var(--sat, env(safe-area-inset-top, 0px)) + 120px); pointer-events: none; opacity: 0; transition: opacity .22s ease-in-out; -webkit-backdrop-filter: var(--vb); backdrop-filter: var(--vb); -webkit-mask-image: var(--vm); mask-image: var(--vm); }
    :host(.mini.ph) .col.scrolled .hdr .vb { opacity: 1; }
    :host(.ph) .hdr .mini { display: block; z-index: 1; left: 16px; top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 4px); height: 44px; line-height: 44px; font-size: 20px; font-weight: 700; letter-spacing: -.3px; transform: translateY(5px); transition: opacity .2s ease, transform .2s ease; }
    :host(.ph) .col.scrolled .hdr .mini { transform: none; }
    :host(.ph) .hdr .mini.ctr { left: 0; right: 0; padding: 0 116px; box-sizing: border-box; text-align: center; overflow: hidden; text-overflow: ellipsis; font-size: 17px; font-weight: 600; letter-spacing: -.2px; transition: none; }
    :host(.ph) .main > .sveil { position: sticky; top: calc(-1 * (var(--sat, env(safe-area-inset-top, 0px)) + 55px)); height: 0; z-index: 2; pointer-events: none; margin: calc(-1 * (var(--sat, env(safe-area-inset-top, 0px)) + 55px)) -16px calc(var(--sat, env(safe-area-inset-top, 0px)) + 55px); }
    :host(.ph) .main > .sveil i { position: absolute; left: 0; right: 0; top: 0; height: calc(var(--svb) + 12px); opacity: 0; transition: opacity .22s ease-in-out; -webkit-backdrop-filter: blur(22px) saturate(1.2) brightness(.97); backdrop-filter: blur(22px) saturate(1.2) brightness(.97); }
    :host(.mini.ph) .main > .sveil i { height: calc(var(--svb) + 44px); -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(var(--hvbg) calc(var(--svb) + 6px), transparent); }
    :host(.ph) .main > .sveil.on i { opacity: 1; }
    :host(.glass.ph) .hdr .veil.veil, :host(.glass.ph) .main > .sveil i:not(.vb) { background: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
    :host(.glass.ph:not(.bdc)) .hdr .vb { display: block; position: absolute; left: 0; right: 0; top: 0; bottom: 0; pointer-events: none; opacity: 0; transition: opacity .22s ease-in-out; -webkit-backdrop-filter: var(--vb); backdrop-filter: var(--vb); -webkit-mask-image: var(--vm); mask-image: var(--vm); }
    :host(.glass.ph) .col.scrolled .hdr .vb { opacity: 1; }
    .vwp { display: none; }
    :host(.ph) .hdr { --vh: calc(var(--sat, env(safe-area-inset-top, 0px)) + 52px); }
    :host(.ph) .main > .sveil { --vh: calc(var(--svb) + 12px); }
    :host(.glass.ph) .vwp.bdl { display: block; position: fixed; inset: 0; z-index: auto; pointer-events: none; opacity: 0; transition: opacity .22s ease-in-out; -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,.93) 0, rgba(0,0,0,.72) calc(var(--vh) * .6), rgba(0,0,0,.48) var(--vh), transparent var(--vh)); mask-image: linear-gradient(to bottom, rgba(0,0,0,.93) 0, rgba(0,0,0,.72) calc(var(--vh) * .6), rgba(0,0,0,.48) var(--vh), transparent var(--vh)); }
    :host(.glass.ph) .col.scrolled .hdr .vwp, :host(.glass.ph) .main > .sveil.on .vwp { opacity: 1; }
    :host(.glass.ph) .hdr .veil.veil { border-bottom: 0; }
    :host(.glass.ph) .vb.v1 { box-shadow: inset 0 -.5px 0 rgba(255,255,255,.11); }
    :host(.ph.phl) .hdr { --vh: calc(var(--sat, env(safe-area-inset-top, 0px)) + 56px); }
    :host(.ph.phl) .main > .sveil { --vh: calc(var(--svb) + 24px); }
    :host(.glass.ph) .vb.v1 { --vb: blur(2.5px) !important; --vm: linear-gradient(to bottom, #000 100%, transparent 100%) !important; } :host(.glass.ph) .vb.v2 { --vb: blur(6.5px) !important; --vm: linear-gradient(to bottom, #000 30%, transparent 75%) !important; } :host(.glass.ph) .vb.v3 { --vb: blur(14px) !important; --vm: linear-gradient(to bottom, #000 0%, transparent 50%) !important; } :host(.glass.ph) .vb.v4 { --vb: blur(22px) !important; --vm: linear-gradient(to bottom, #000 0%, transparent 28%) !important; } :host(.glass.ph) .vb.v5 { display: none !important; } :host(.glass.ph) .vb.v6 { display: none !important; }
    :host(.ph) .main > .sveil i.vb { -webkit-backdrop-filter: var(--vb); backdrop-filter: var(--vb); -webkit-mask-image: var(--vm); mask-image: var(--vm); }
    :host(.ph:not(.glass)) .main > .sveil i.vb { display: none; }
    :host(.ph) .main > .chips.pin { position: sticky; z-index: 3; }
    :host(.ph) .hdr .back { left: 16px; top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 2px); width: 44px; height: 44px; background: var(--hv-tab-fill, rgba(255,255,255,.2)); }
    :host(.ph) .hdr .back svg { width: 12px; height: 20px; }
    :host(.ph) .main.sub { padding-top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 55px); }
    :host(.ph) .main.sub .chips { margin-top: 19px; }
    :host(.ph) .main.sub h3 { margin: 32px 0 10px; }
    :host(.ph) .main.sub .scs + h3 { margin-top: 36px; }
    :host(.ph) .main.sub :is(.bds, .chips) + h3 { margin-top: 28.5px; }
    :host(.ph) .main.sub .grid + h3 { margin-top: 26px; }
    :host(.ph) { font-family: var(--nfont, var(--primary-font-family, -apple-system, BlinkMacSystemFont, system-ui, sans-serif)); }
    :host(.ph) .top h1 { letter-spacing: -0.5px; position: relative; top: 0.5px; }
    :host(.ph) h3 { letter-spacing: -0.3px; position: relative; top: 0.5px; }
    :host(.ph) .t .tx { position: relative; top: 0.7px; }
    :host(.ph) .t .tx > span { margin-top: 0.3px; }
    :host(.ph) .sc span { position: relative; top: 0.5px; }
    :host(.ph) .t b { letter-spacing: -0.01em; }
    :host(.ph) .t .tx > span { letter-spacing: -0.006em; }
  :host(.ph) .bd > div > span { color: rgba(235,235,245,0.74); }
    :host(.ph) .main { padding: calc(var(--sat, env(safe-area-inset-top, 0px)) + 55px) 16px calc(var(--sab, env(safe-area-inset-bottom, 0px)) + 40px); }
    :host(.ph) .hdr { height: calc(var(--sat, env(safe-area-inset-top, 0px)) + 52px); }
    :host(.ph) .hdr .pill.pill.gone { opacity: 0; visibility: hidden; pointer-events: none; }
    :host(.glass) .hdr .pill.morph.morph > u { display: none !important; }
    :host(.glass) .hdr .pill.morph.morph::before { -webkit-clip-path: none !important; clip-path: none !important; box-shadow: inset .34px 0 0 rgba(255,255,255,.18), inset .67px 0 0 rgba(0,0,0,.62), inset -.34px 0 0 rgba(255,255,255,.18), inset -.67px 0 0 rgba(0,0,0,.62) !important; }
    :host(.glass) .hdr .pill.morph.morph::after { content: "" !important; }
    :host(.ph) .hdr .pill { top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 4px); right: 16px; height: 40px; padding: 0 3px; background: var(--hv-tab-fill, rgba(40,40,44,.78)); }
    :host(.ph) .hdr .pill button { width: 40px; height: 40px; }
    :host(.ph) .hdr .pill s { height: 18px; margin: 0 2px; background: rgba(255,255,255,0.22); }
    :host(.ph) .hdr .pill .bc { left: 21px; top: 8px; }
    :host(.ph) .hdr .ok { top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 4px); right: 16px; width: 40px; height: 40px; }
    :host(.ph) .top { gap: 10px; }
    :host(.ph) h1 { font-size: 34px; line-height: 41px; letter-spacing: 0; }
    :host(.ph) .top h1, :host(.ph) .main.catm .top h1 { margin-left: 0; min-height: 0; }
    :host(.ph) .top .wx { position: relative; right: auto; top: 0; flex: none; margin-left: auto; gap: 7px; }
    :host(.ph) .wx b { font-size: 15px; line-height: 15px; }
    :host(.ph) .wx em { font-size: 13px; font-weight: 500; line-height: 14px; }
    :host(.ph:not(.lt)) .wx em { font-weight: 600; color: rgba(255,255,255,.88); text-shadow: 0 .5px 2px rgba(0,0,0,.16); }
    :host(.ph) .wx img { width: 27px; height: 26px; }
    :host(.ph) .chips { margin: 19px -16px 0 -16px; padding: 0 16px 0 13px; scroll-padding: 0 16px 0 13px; gap: 10px; }
    :host(.ph) .chip { height: 42px; gap: 10px; padding: 0 15.4px 0 12px; background: var(--hemma-badge-bg, oklab(0.3 0 0 / .78)); }
    :host(.mini.ph.night) .chip:not(.on) { background: var(--hv-tab-fill, oklab(0.3 0 0 / .78)); }
    :host(.ph) .chip.on { background: #fff; }
    :host(.ph) .chip i { margin-left: 0; }
    :host(.ph) .chip > span { top: 0; }
    :host(.ph) .chip b { font-size: 13px; line-height: 16px; }
    :host(.ph) .chip span { font-size: 12px; line-height: 15px; }
    :host(.ph) h3 { margin: 32px 0 18px; font-size: 20px; line-height: 24px; }
    :host(.ph) .chips + h3 { margin-top: 38px; }
    :host(.ph) .chips + h3.nph { margin-top: 25px; }
    :host(.ph) h3.nph { margin-bottom: 19px; }
    :host(.ph) .main.sub :is(.bds, .chips) + h3.nph { margin-top: 25px; }
    :host(.ph) .main.sub h3.nph { margin-bottom: 19px; }
    :host(.ph) h3.lk { gap: 5px; }
    :host(.ph) h3.lk i { width: 13.5px; height: 17px; }
    :host(.ph) .bds { flex-wrap: nowrap; gap: 29px; margin: 22px -16px 0; padding: 0 16px 0 23px; overflow-x: auto; scrollbar-width: none; }
    :host(.ph) .bds::-webkit-scrollbar { display: none; }
    :host(.ph) .bds.cbds { margin-top: 26.5px; }
    :host(.ph) .bd { flex: none; gap: 4px; }
    :host(.ph) .bd > i, :host(.ph) .bd .g { width: 34px; height: 34px; }
    :host(.ph) .bd > div { padding-top: 0; }
    :host(.ph) .bd b { font-size: 13px; line-height: 16px; }
    :host(.ph) .bd span { font-size: 12px; font-weight: 500; line-height: 15px; }
    :host(.ph) .np { width: 100%; max-width: 398px; border-radius: 26px; }
    :host(.ph) .np .meta { padding-top: 8.5px; }
    :host(.ph) .scs { margin: 0 -16px; padding: 0 16px; }
    :host(.ph.phl) .scs.scs, :host(.ph.phl) .chips.chips, :host(.ph.phl) .bds.bds, :host(.ph.phl) .main > .sveil.sveil { margin-left: calc(-1 * var(--phx)); margin-right: calc(-1 * var(--phxr)); }
    :host(.ph.phl) .scs.scs { padding-left: var(--phx); padding-right: var(--phxr); scroll-padding: 0 var(--phxr) 0 var(--phx); }
    :host(.ph.phl) .chips.chips { padding-left: calc(var(--phx) - 3px); padding-right: var(--phxr); scroll-padding: 0 var(--phxr) 0 calc(var(--phx) - 3px); }
    :host(.ph.phl) .bds.bds { padding-left: calc(var(--phx) + 7px); padding-right: var(--phxr); }
    :host(.ph) .sc { width: min(41vw, 176px); border-radius: 26px; background: var(--hv-off, rgba(255,255,255,.09)); }
    :host(.ph) .sc.on { background: rgba(255,255,255,0.94); }
    :host(.ph) .scg { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px 10.5px; margin-top: 18px; }
    :host(.ph) .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 66px; gap: 8px; }
    :host(.ph) .pill .bc { display: none !important; }
    :host(.ph) .hdr .done { top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 4px); right: 16px; height: 40px; }
    :host(.ph) .pk { width: 100%; max-height: none; border-radius: 0; padding-top: var(--sat, env(safe-area-inset-top, 0px)); }
    :host(.ph) .pill .nb i { width: 17px; height: 17px; }
    :host(.ph) .pill .nb i.bdg { width: 16.2px; height: 19.9px; }
    :host(.ph:not(.glass)) .pill .nb:has(i.bdg)::after { background: currentColor !important; }
    :host(.ph) .pill .nb:has(i.bdg)::after { content: ""; position: absolute; left: calc(50% + .3px); top: calc(50% - 9.72px); width: 7.6px; height: 7.6px; border-radius: 50%; background: var(--hemma-color-red, #ff4245); pointer-events: none; }
    :host(.ph) .t { height: 66px; border-radius: 26px; gap: 10px; padding: 0 12px; background: var(--hv-off, rgba(255,255,255,.09)); }
    :host(.ph) .t.on { background: #fff; }
    :host(.ph) .t b { font-size: 15px; line-height: 21.8px; }
    :host(.ph) .t .tx > span { font-size: 13px; line-height: 20.6px; }
  .tbar, .nav { display: none; }
  :host(.tab) .tbar { display: contents; }
  :host(.tab) .page { grid-template-columns: 0 1fr; transition: grid-template-columns .52s cubic-bezier(.32,.72,0,1); }
  :host(.tab) .page.sideon { grid-template-columns: var(--sw, 264px) 1fr; }
  :host(.tab) .side { position: relative; overflow: hidden; padding: 88px 0 24px; white-space: nowrap; }
  :host(.tab) .side > :not(.tg):not(.sgrip) { margin-left: 10px; margin-right: 10px; width: calc(var(--sw, 264px) - 20px); }
  :host(.tab) .side .clock, :host(.tab) .hdr .mini { display: none; }
  .status, .batt { position: fixed; z-index: 33; top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 7px); height: 18px; line-height: 18px; font-size: 13.5px; font-weight: 600; opacity: .84; white-space: nowrap; pointer-events: none; font-variant-numeric: tabular-nums; }
  .status { left: 16px; }
  .status span { margin-left: .9em; }
  .batt { right: 15px; display: flex; align-items: center; }
  :host(.tab) .nav { position: absolute; z-index: 2; top: 36.5px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 4px; box-sizing: border-box; height: 44px; max-width: calc(100% - 240px); --nvp: 6.7px; border-radius: 9999px; pointer-events: auto; background: var(--hv-tab-fill, var(--hemma-pill-fill, rgba(40,40,44,.78))); -webkit-backdrop-filter: var(--hemma-pill-backdrop, none); backdrop-filter: var(--hemma-pill-backdrop, none); transition: opacity .24s ease; }
  .nvs { position: relative; display: flex; align-items: center; gap: 4px; box-sizing: border-box; flex: 1 1 auto; min-width: 0; height: 100%; padding: 0 var(--nvp, 6px); border-radius: inherit; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
  .nvs::-webkit-scrollbar { display: none; }
  .nav button { all: unset; box-sizing: border-box; flex: none; height: 36px; padding: 0 16px; border-radius: 9999px; font-size: 17px; font-weight: 500; line-height: 36px; opacity: 1; cursor: pointer; white-space: nowrap; }
  .nav button.on { opacity: 1; background: var(--hv-nav-active, rgba(255,255,255,.16)); }
  .nav button { transition: background-color .16s ease; }
  .nav.lensing button.on { background-color: transparent !important; }
  :host(.nboot) .page:not(.snapv) { visibility: hidden; }
  :host(.glass.nboot) .bdl.bdl::before { clip-path: none; }
  .page.snapv { pointer-events: none; z-index: 5; }
  :host(.nboot) *, :host(.nboot) *::before, :host(.nboot) *::after { transition: none !important; }
  .np.np.np.npw > .art, .np.np.np.npw > .fz, .np.np.np.npw > .face, .np.np.np.npw::after { opacity: 0 !important; }
  .np.np.np.npr > .art, .np.np.np.npr > .fz, .np.np.np.npr > .face, .np.np.np.npr::after { transition: opacity .35s cubic-bezier(.4,0,.2,1) !important; }
  .hdim { position: fixed; inset: 0; z-index: 69; background: rgba(0,0,0,.28); pointer-events: none; }
  :host(.glass.night) .hdim { background: rgba(0,0,0,.22); -webkit-backdrop-filter: blur(2.5px); backdrop-filter: blur(2.5px); }
  :host(.glass.night) .mnu.hold { background: rgba(30,30,32,.32); -webkit-backdrop-filter: blur(12px) saturate(1.6); backdrop-filter: blur(12px) saturate(1.6); color: #fff; box-shadow: 0 18px 50px rgba(0,0,0,.3), inset 0 0 0 .5px rgba(255,255,255,.14); }
  :host(.glass.night) .mnu.hold button, :host(.glass.night) .mnu.hold ha-icon { color: #fff; }
  :host(.glass.night) .mnu.hold .msep { background: rgba(255,255,255,.16); }
  :host(.glass.night) .mnu.hold button:hover, :host(.glass.night) .mnu.hold button:focus-visible { background: rgba(255,255,255,.14); }
  :host(.glass.night) .mnu.hold button.pr { background: rgba(255,255,255,.1); }
  :host(.glass.night) .mnu.mnavm { background: rgba(28,28,30,.66); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); color: #fff; box-shadow: 0 18px 50px rgba(0,0,0,.3), inset 0 0 0 .5px rgba(255,255,255,.14); }
  :host(.glass.night) .mnu.mnavm button { color: #fff; }
  :host(.glass.night) .mnu.mnavm button:hover, :host(.glass.night) .mnu.mnavm button:focus-visible { background: rgba(255,255,255,.14); }
  :host(.glass.night) .mnu.mnavm .msep { background: rgba(255,255,255,.16); }
  .t.hlift, .chip.hlift { position: fixed; z-index: 70; margin: 0; box-sizing: border-box; pointer-events: none; box-shadow: 0 14px 34px rgba(0,0,0,.3); }
  .nbub { position: absolute; left: 0; z-index: 0; pointer-events: none; }
  .nbub .bw { position: absolute; inset: 0; transform-origin: 50% 50%; will-change: transform; }
  .nbub .bb, .nbub .bs { position: absolute; inset: 0; }
  .nbub .bs { top: 7px; bottom: -7px; opacity: 0; filter: blur(8px); }
  .nbub .bb i, .nbub .bs i { position: absolute; top: 0; left: 0; height: 100%; transform-origin: 0 0; will-change: transform; }
  .nbub .c { border-radius: 50%; }
  .nbub .m { width: 100px; }
  .nbub .gl { position: absolute; left: 0; top: 0; width: 100px; height: 100%; opacity: 0; transform-origin: 0 50%; will-change: transform, opacity; background: radial-gradient(closest-side, rgba(255,255,255,.5) 0%, rgba(255,255,255,.46) 35%, rgba(255,255,255,.36) 60%, rgba(255,255,255,.2) 80%, rgba(255,255,255,.07) 92%, rgba(255,255,255,0) 100%); }
  .nvs > button { position: relative; z-index: 1; }
  .nav.lensing .nvs > button, .nav.nbq .nvs > button { transition: color .22s ease !important; }
  :host(.glass) .nav.lensing:not(.nbland) .nvs > button.on:not(.tg) { color: inherit; }
  .nav .tg, .side .tg { display: grid; place-items: center; padding: 0 12px; opacity: .9; }
  .tg svg { display: block; width: 16.7px; height: 13.2px; }
  .side .tg { all: unset; position: fixed; z-index: 31; left: 16px; top: 40.5px; height: 36px; padding: 0 12px; display: none; place-items: center; cursor: pointer; }
  :host(.tab) .page.sideon .side .tg { display: grid; }
  :host(.tab) .page.sideon .nav { opacity: 0; pointer-events: none; }
  :host(.tab) .hdr { height: 92px; }
  :host(.tab) .hdr .pill { top: 36.5px; right: 10px; padding: 0 6px; gap: 14px; background: var(--hv-tab-fill, rgba(255,255,255,.2)); }
  :host(.tab) .hdr .pill button { width: 32px; }
  :host(.tab) .hdr .pill s { height: 18px; margin: 0 -7.5px; background: rgba(255,255,255,0.22); }
  :host(.tab) .hdr .pill .bc { left: 14px; top: 9px; }
  :host(.tab) .hdr .done { top: 36.5px; right: 10px; }
  :host(.tab) .hdr .back { left: 22px; top: 89.5px; background: var(--hv-tab-fill, rgba(255,255,255,.2)); }
  :host(.tab) .main { padding: 87px 22px 60px; }
  :host(.tab) .page.sideon .main:not(.fx) .grid { grid-template-columns: repeat(auto-fill, minmax(calc(200px * var(--twk, 1)), 1fr)); }
  :host(.tab) .top h1 { min-height: 0; line-height: 47px; }
  :host(.tab) .main.catm .top h1 { margin-left: 58px; }
  :host(.tab) .top .wx { position: relative; top: 1.5px; right: auto; flex: none; margin-left: auto; }
  :host(.tab) .chips { margin: 18px 0 0 -3px; }
  :host(.tab) .bds { margin-top: 21px; column-gap: 29px; }
  :host(.tab) .bds.cbds { margin-top: 25px; }
  :host(:not(.ph)) .bds { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  :host(:not(.ph)) .bds::-webkit-scrollbar { display: none; }
  :host(:not(.ph)) .bds > * { flex: none; }
  :host(.tab) .bds { margin-left: -22px; margin-right: -22px; padding-left: 22px; padding-right: 22px; }
  :host(.tab) .bd { gap: 11px; }
  :host(.tab) .bd > i, :host(.tab) .bd .g { width: 34px; height: 34px; }
  :host(.tab) .bd span { font-weight: 500; }
  :host(.tab) .bd:has(> i) { gap: 8px; margin-right: 4px; }
  :host(.tab) .bd + .bd:has(> i) { margin-left: -7px; }
  :host(.tab) .cbds + h3 { margin-top: 30.4px; }
  :host(.tab) .chip > span { top: 0; }
  :host(.tab) .chip i { margin-left: 0.5px; }
  :host(.tab) .chip { height: 48px; background: var(--hv-tab-fill, oklab(0.3 0 0 / .78)); }
  :host(.tab) .chip.on { background: #fff; }
  :host(.tab) .np { border-radius: 26px; }
  :host(.tab) .scs { margin: 0 -22px; padding: 0 22px; }
  :host(.tab) .sc { width: 176px; border-radius: 26px; background: var(--hv-off, oklab(0.33 0 0 / .7)); }
  :host(.tab) .sc.on { background: rgba(255,255,255,0.94); }
  :host(.ph) .scg .sc { width: auto; }
  :host(.tab) .scg .sc { width: auto; background: var(--hv-off, oklab(0.33 0 0 / .7)); }
  :host(.tab) .grid { grid-auto-rows: 76px; }
  :host(.tab) .t { height: 76px; border-radius: 26px; padding: 0 10px; background: var(--hv-off, oklab(0.33 0 0 / .7)); }
  :host(.tab) .t.on { background: #fff; }
  .side button, .side .hd { letter-spacing: -0.01em; }
  :host(:not(.tab):not(.ph)) .main { padding-top: 35.5px; }
  :host(:not(.tab):not(.ph)) h1 { line-height: 46px; }
  :host(:not(.tab):not(.ph)) .main.home .top h1 { position: relative; top: 1px; }
  :host(:not(.tab):not(.ph)) .main.catm > .chips { position: relative; top: -1px; }
  :host(:not(.tab):not(.ph)) .top { padding-bottom: 6.5px; }
  :host(:not(.tab):not(.ph)) .main.home .top { padding-bottom: 5.5px; }
  :host(:not(.ph)) h3 { letter-spacing: 0.01em; }
  :host(:not(.tab):not(.ph)) .bd.aq { gap: 12px; }
  :host(:not(.tab):not(.ph)) .side .clock { margin-bottom: 26px; }
  :host(:not(.tab):not(.ph)) .side button { gap: 13px; }
  :host(:not(.tab):not(.ph)) .side button i { width: 24px; height: 24px; }
  :host(:not(.tab):not(.ph)) .side .hd { box-sizing: border-box; padding: 11px 12px 0 2px; }
  :host(:not(.tab):not(.ph)) .t.on { box-shadow: 0 0.5px 1.5px rgba(0,0,0,0.08); }
  :host(:not(.ph)) .t b { letter-spacing: -0.01em; }
  :host(:not(.ph)) .t .tx > span { letter-spacing: -0.006em; }
  :host(:not(.tab):not(.ph)) .bds { gap: 6px 16px; margin: 11.5px -22px -10px -15px; padding: 0 22px 0 6px; }
  :host(:not(.tab):not(.ph)) .main.catm > .bds { margin-top: 21.5px; margin-bottom: -20px; }
  :host(:not(.tab):not(.ph)) .bd { box-sizing: border-box; height: 44px; padding: 0 6px 0 9px; gap: 10px; }
  :host(:not(.tab):not(.ph)) .bd:has(> i) { padding: 0 15px 0 4px; gap: 8px; }
  :host(:not(.tab):not(.ph)) .bd:has(> .g) + .bd:has(> i) { margin-left: -4px; }
  :host(:not(.tab):not(.ph)) .bd > i, :host(:not(.tab):not(.ph)) .bd .g { width: 34px; height: 34px; }
  :host(:not(.tab):not(.ph)) .bd .g i:first-child { inset: 8.5px; }
  :host(:not(.tab):not(.ph)) .bd > i.ml { -webkit-mask-size: 47%; mask-size: 47%; }
  :host(:not(.tab):not(.ph)) .bd > i.mm { -webkit-mask-size: 93%; mask-size: 93%; }
  :host(:not(.tab):not(.ph)) .bd > i.mo { -webkit-mask-size: 50%; mask-size: 50%; }
  :host(:not(.tab):not(.ph)) .bd > i.mo.mv { -webkit-mask-size: 90%; mask-size: 90%; }
  :host(:not(.tab):not(.ph)) .bd > div { padding-top: 0; }
  :host(:not(.tab):not(.ph)) .bd b { line-height: 18.8px; }
  :host(:not(.tab):not(.ph)) .bd > div > span { line-height: 17.7px; margin-top: -0.3px; font-weight: 500; color: rgba(235,235,245,0.74); }
  .main.fx { overflow: hidden; padding: 0; --fu: clamp(10px, 0.575vw, 11.5px); --fuw: clamp(10px, 0.575vw, 12px); --fcol0: clamp(290px, calc(var(--fu) * 29), 319px); --fcol: calc(var(--fcol0) * var(--twk, 1)); --fh: clamp(160px, calc(22svh + (var(--fu) - 10px) * 42), min(calc(var(--fcol0) / 1.487), 24svh)); }
  .main.fx .fhero { position: absolute; left: 17px; right: 22px; top: clamp(300px, 36vh, 620px); }
  .main.fx .fhero h1 { display: block; flex: none; min-height: 0; margin: 0 0 0 -2px; font-size: clamp(58px, calc(3.59vw + 6.2px), calc(var(--fu) * 8.2)); font-weight: 700; line-height: 1.18; letter-spacing: calc(var(--fuw) * -0.198); white-space: nowrap; }
  .main.fx .fwx { position: absolute; left: 0.8px; bottom: calc(100% + var(--fuw) * 0.8 + 3.2px); font-size: 24px; font-weight: 600; line-height: 1.2; letter-spacing: -0.2px; white-space: nowrap; color: rgba(255,255,255,.75); }
  :host(.lt) .main.fx .fwx { color: rgba(0,0,0,.55); }
  .main.fx .fhero .chips { margin: calc(var(--fu) * 2.2 - 2px) 0 0 -5px; }
  .main.fx .frow { position: absolute; left: 0; right: 0; bottom: 0; overflow-x: auto; overflow-y: hidden; padding: 20px 0 40px 17px; scrollbar-width: none; }
  .main.fx .frow::-webkit-scrollbar { display: none; }
  .main.fx .frow .grid { display: flex; flex-wrap: nowrap; gap: 8px; width: max-content; padding-right: 17px; grid-template-columns: none; }
  .main.fx .frow .t { flex: none; width: var(--fcol); height: var(--fh); border-radius: 26px; padding: 13px 15px 15px; display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; gap: 0; }
  .main.fx .frow .t .ic { width: calc(var(--fh) * 0.22); height: calc(var(--fh) * 0.22); font-size: calc(var(--fh) * 0.09); }
  .main.fx .frow .t .ic i { width: 63%; height: 63%; }
  .main.fx .frow .t.apr .ic i { width: 53%; height: 53%; }
  .main.fx .frow .t .tx { width: 100%; }
  .main.fx .frow .t b { font-size: 19px; font-weight: 550; letter-spacing: -0.18px; line-height: 1.15; }
  .main.fx .frow .t .tx > span { font-size: 16px; line-height: 1.15; }
  :host(.edit.edp:not(.pe)) .main.fx .frow { right: 416px; }
  .main.fx.sub .fhero { left: 26px; }
  .main.fx.sub .frow { padding-left: 26px; }
  .ftg { display: none; }
  .main.fx .frow .t { position: relative; }
  .ccdlg { position: fixed; inset: 0; z-index: 500; display: grid; place-items: center; padding: 24px; background: rgba(0,0,0,.4); }
  .ccd { width: min(560px, 100%); box-sizing: border-box; border-radius: 28px; padding: 22px 22px 18px; color: #fff; background: rgba(44,44,48,.92); -webkit-backdrop-filter: blur(30px) saturate(1.3); backdrop-filter: blur(30px) saturate(1.3); box-shadow: inset 0 .5px 0 rgba(255,255,255,.2), 0 24px 70px rgba(0,0,0,.45); }
  .ccd h3 { margin: 0; font-size: 19px; font-weight: 700; text-align: center; }
  .ccd p { margin: 6px 0 14px; font-size: 14px; line-height: 1.4; color: rgba(235,235,245,.66); text-align: center; }
  .ccd textarea { display: block; width: 100%; box-sizing: border-box; resize: vertical; border: 0; border-radius: 14px; padding: 12px 14px; background: rgba(0,0,0,.28); color: #fff; font: 13.5px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace; outline: none; }
  .ccd .cce { min-height: 18px; margin-top: 8px; font-size: 13px; color: #FF9F0A; }
  .ccd .ccb { display: flex; gap: 10px; margin-top: 10px; }
  .ccd .ccb button { flex: 1; height: 44px; border: 0; border-radius: 22px; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; background: rgba(255,255,255,.12); color: #fff; }
  .ccd .ccb .yes { background: #FF9230; }
  .ccd .ccb .yes:disabled { opacity: .45; cursor: default; }
  .ccd textarea::placeholder { color: rgba(255,255,255,.3); }
  .wfx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; -webkit-mask-image: linear-gradient(transparent 0, #000 12%, #000 58%, transparent 74%); mask-image: linear-gradient(transparent 0, #000 12%, #000 58%, transparent 74%); }
  .dbell { all: unset; position: fixed; z-index: 80; top: 92px; right: calc(4.5vw - 6px); width: 336px; box-sizing: border-box; border-radius: 20px; overflow: hidden; color: #fff; cursor: pointer; display: grid; grid-template-rows: 0fr; visibility: hidden; background: rgba(118,118,128,.34); -webkit-backdrop-filter: blur(26px) saturate(1.5); backdrop-filter: blur(26px) saturate(1.5); box-shadow: inset 0 .5px 0 rgba(255,255,255,.28), 0 10px 30px rgba(0,0,0,.25); transition: grid-template-rows .28s cubic-bezier(.32,.72,0,1), visibility 0s .28s; -webkit-tap-highlight-color: transparent; touch-action: none; }
  .dbell.on { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows .38s cubic-bezier(.32,.72,0,1); }
  .dbell .dw { min-height: 0; overflow: hidden; display: block; }
  .dbell .dp { position: relative; display: block; height: 189px; background: rgba(0,0,0,.35); }
  .dbell .dp img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .dbell .dp img:not([src]) { visibility: hidden; }
  .dbell .lv { position: absolute; right: 10px; bottom: 10px; padding: 3px 8px; border-radius: 7px; background: #FF9F0A; color: #fff; font: 800 11px/1.1 inherit; letter-spacing: .4px; text-transform: uppercase; font-style: normal; }
  .dbell .lv { z-index: 1; opacity: 0; transition: opacity .3s ease; }
  .dbell.live .lv { opacity: 1; }
  .dbell .dp .feed { position: absolute; inset: 0; overflow: hidden; opacity: 0; transition: opacity .3s ease; }
  .dbell .dp .feed.on { opacity: 1; }
  .dbell .db { display: flex; align-items: center; gap: 11px; padding: 10px 14px 11px 11px; }
  .dbell .di { flex: none; width: 34px; height: 34px; border-radius: 50%; background: #0A84FF; display: grid; place-items: center; }
  .dbell .di svg { width: 18px; height: 18px; fill: #fff; }
  .dbell .dt { min-width: 0; display: grid; line-height: 1.2; text-align: left; }
  .dbell .dt b { font-size: 15px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dbell .dt small { font-size: 13px; color: rgba(235,235,245,.72); margin-top: 1px; }
  .dbell em { margin-left: auto; align-self: flex-start; padding-top: 3px; font-size: 12.5px; font-style: normal; color: rgba(235,235,245,.6); }
  :host(.tab) .dbell { right: 10px; }
  :host(.ph) .dbell { left: 12px; right: 12px; width: auto; top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 8px); }
  :host(.ph) .dbell .dp { height: 200px; }
  @media (prefers-reduced-motion: reduce) { .dbell, .dbell.on { transition: none; } }
  .t.off > :not(.rsz):not(.rm) { opacity: .55; }
  .main.fx .frow .ftg { display: block; position: absolute; top: 22px; right: 15px; width: 42px; height: 24px; box-sizing: border-box; border-radius: 12px; background: transparent; box-shadow: inset 0 0 0 2px var(--hemma-toggle-off-color, rgba(255,255,255,.8)); transition: background-color .2s ease, box-shadow .2s ease; cursor: pointer; }
  .main.fx .frow .ftg::after, .t:is(.hlift, .ghost) .ftg::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: var(--hemma-toggle-off-color, rgba(255,255,255,.8)); transition: transform .2s ease, background-color .2s ease; }
  .main.fx .frow .ftg.on { background: var(--hemma-toggle-track-fill, rgba(0,0,0,.75)); box-shadow: none; }
  .main.fx .frow .t:not(.on) .ftg { background: rgba(0,0,0,.22); box-shadow: none; }
  :host(.glass) .main.fx .frow .t:not(.on) .ftg { background: rgba(0,0,0,.2); }
  .main.fx .frow .t:not(.on) .ftg::after, .t:is(.hlift, .ghost):not(.on) .ftg::after { background: #fff; }
  .main.fx .frow .ftg.on::after, .t:is(.hlift, .ghost) .ftg.on::after { transform: translateX(18px); background: #fff; }
  :host(.edit) .main.fx .frow .ftg { pointer-events: none; }
  :host(.edit) .main.fx .frow .t { touch-action: pan-x pan-y; }
  :host(.tab) .main.fx { --fcol0: clamp(237px, calc(3.76vw + 193.6px), 260px); --fcol: calc(var(--fcol0) * var(--twk, 1)); --fh: calc(var(--fcol0) / 1.487); }
  :host(.tab) .main.fx .fhero { left: calc(2.25vw + 3px); top: calc(33.14vh + 28.8px); }
  :host(.tab) .main.fx .fhero h1 { margin-left: -1px; font-size: clamp(53px, calc(4.29vw + 6.2px), 70px); letter-spacing: -1.5px; }
  :host(.tab) .main.fx .fwx { left: 2.4px; bottom: calc(100% + 9px); font-size: 21.6px; }
  :host(.tab) .main.fx .fhero .chips { margin: 19.5px 0 0 -4px; }
  :host(.tab) .main.fx .frow { padding-left: calc(2.25vw + 0.5px); }
  :host(.tab) .main.fx .frow .t { padding: 10px 12px 12px; }
  :host(.tab) .main.fx .frow .t .ic { width: calc(var(--fh) * 0.2625); height: calc(var(--fh) * 0.2625); font-size: calc(var(--fh) * 0.1074); }
  :host(.tab) .main.fx.sub .fhero { left: calc(2.25vw + 3px); }
  :host(.tab) .main.fx .frow .t b { font-size: 15px; letter-spacing: normal; line-height: 17.25px; }
  :host(.tab) .main.fx .frow .t .tx > span { font-size: 14px; line-height: 16.1px; }
  :host(.tab) .main.fx.sub .frow { padding-left: calc(2.25vw + 0.5px); }
  @media (orientation: portrait) { :host(.tab) .main.fx .fhero { top: 36vh; } }
  :host(.tab) .main.fx .chip:not(.on) { background: var(--hemma-badge-bg, oklab(0.37 0 0 / .5)); }
  .pill .wv { all: unset; box-sizing: border-box; width: 44px; height: 44px; display: grid; place-items: center; cursor: pointer; }
  .pill .wv span { display: flex; align-items: center; gap: 2.5px; height: 16px; }
  .pill .wv i { display: block; width: 2.5px; height: 35%; border-radius: 2px; background: currentColor; animation: wvb .9s ease-in-out infinite alternate; }
  .pill .wv i:nth-child(2) { animation-delay: -.3s; } .pill .wv i:nth-child(3) { animation-delay: -.6s; animation-duration: 1.1s; } .pill .wv i:nth-child(4) { animation-delay: -.15s; } .pill .wv i:nth-child(5) { animation-delay: -.45s; animation-duration: .8s; }
  @keyframes wvb { from { height: 25%; } to { height: 100%; } }
  .pill .wv span { gap: 2.2px; }
  .pill .wv i { width: 2.35px; border-radius: 1px; height: calc(6.6px * var(--lo, .6)); animation: wvh var(--d, .7s) ease-in-out var(--dl, 0s) infinite alternate; }
  .pill .wv i:nth-child(1) { --lo: .55; --hi: 1; --d: .73s; --dl: -.28s; } .pill .wv i:nth-child(2) { --lo: .65; --hi: 1.4; --d: .64s; --dl: -.76s; } .pill .wv i:nth-child(3) { --lo: .75; --hi: 1.7; --d: .81s; --dl: 0s; } .pill .wv i:nth-child(4) { --lo: .65; --hi: 1.35; --d: .68s; --dl: -.52s; } .pill .wv i:nth-child(5) { --lo: .55; --hi: 1; --d: .77s; --dl: -.98s; }
  @keyframes wvh { to { height: calc(6.6px * var(--hi, 1)); } }
  .fnp { position: absolute; z-index: 6; top: 97px; right: calc(4.5vw - 6px); width: 400px; pointer-events: auto; transform-origin: 100% 0; transition: opacity .3s cubic-bezier(.32,.72,0,1), transform .42s cubic-bezier(.32,.72,0,1), right .52s cubic-bezier(.32,.72,0,1); }
  .page.sideon .fnp { right: 18px; }
  :host(.tab) .fnp { top: 92px; right: 10px; width: 380px; }
  .fnp .nph { display: none; }
  .fnp.inl, :host(.tab) .fnp.inl { right: auto; width: auto; transform-origin: 0 0; }
  .fnp.inl .nps { flex-direction: row; gap: 12px; }
  .fnp.inl .np, :host(.glass:not(.tab):not(.ph)) .main:not(.fx) ~ .hdr .fnp.inl .np { width: 340px; height: 112px; padding: 12px; flex: none; }
  .fnp.inl .np .art { width: 88px; height: 88px; }
  .fnp .nps { flex-direction: column; }
  .fnp.min { opacity: 0; transform: translateY(-10px) scale(.96); pointer-events: none; }
  .fnp:not(.min) { transition: opacity .32s cubic-bezier(.22,1,.36,1), filter .32s cubic-bezier(.22,1,.36,1), transform .42s cubic-bezier(.32,.72,0,1), right .52s cubic-bezier(.32,.72,0,1); }
  .fnp .np > *, .fnp .np::before, .fnp .np::after { transition: opacity .32s cubic-bezier(.22,1,.36,1), filter .32s cubic-bezier(.22,1,.36,1); }
  :host(.nco) .fnp:not(.min) { pointer-events: none; }
  :host(.glass) .fnp .np { transition: background-color .32s cubic-bezier(.22,1,.36,1), box-shadow .32s cubic-bezier(.22,1,.36,1), --np1 .7s cubic-bezier(.4,0,.2,1), --np2 .7s cubic-bezier(.4,0,.2,1); }
  @media (prefers-reduced-motion: reduce) { .fnp { transition: opacity .2s ease; } .fnp.min { transform: none; } }
  @media (prefers-reduced-motion: reduce) { .pill .wv i { animation: none; height: 60%; } }
  .nav .scn { display: inline-flex; align-items: center; gap: 7px; }
  .nav .scn i { width: 8px; height: 13px; background: currentColor; opacity: .55; -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }

  :host(.glass) .bdl::before { filter: blur(7px) saturate(1.02) brightness(.985); }
  :host(.fd) .page { grid-template-columns: 0 1fr; transition: grid-template-columns .52s cubic-bezier(.32,.72,0,1); }
  :host(.fd) .page.sideon { grid-template-columns: var(--sw, 264px) 1fr; }
  :host(.fd) .side { position: relative; overflow: hidden; white-space: nowrap; }
  :host(.fd) .side { padding-top: 54px; padding-left: 0; padding-right: 0; }
  :host(.fd:not(.tab):not(.ph)) .side .clock { margin-bottom: 25px; }
  :host(.fd) .side > :not(.tg):not(.sgrip) { width: calc(var(--sw, 264px) - 20px); box-sizing: border-box; margin-left: 10px; margin-right: 10px; }
  :host(.tab) .page.sideon .side button.tg, :host(.fd:not(.tab):not(.ph)) .page .side button.tg { display: grid; position: absolute; left: calc(var(--sw, 264px) - 54px); top: 42px; width: 44px; height: 44px; padding: 0; border-radius: 50%; background: rgba(255,255,255,.07) radial-gradient(140% 90% at 50% -20%, rgba(255,255,255,.14), rgba(255,255,255,.04) 45%, transparent 62%); -webkit-backdrop-filter: blur(10px) saturate(1.2); backdrop-filter: blur(10px) saturate(1.2); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1); }
  :host(.fd) .side .tg svg { width: 25px; height: 19.5px; }
  :host .side .tg svg.nvb { width: 25px; height: 19.5px; }
  :host(.mini.tab) .page.sideon .side button.tg, :host(.mini.fd:not(.tab):not(.ph)) .page .side button.tg { background: rgba(255,255,255,.2); box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
  :host(.mini.lt.tab) .page.sideon .side button.tg, :host(.mini.lt.fd:not(.tab):not(.ph)) .page .side button.tg { background: rgba(255,255,255,.8); color: #111; }
  :host(.mini.fd:not(.tab):not(.ph)) .page .side button.tg::before, :host(.mini.fd:not(.tab):not(.ph)) .page .side button.tg::after, :host(.mini.tab) .page.sideon .side button.tg::before, :host(.mini.tab) .page.sideon .side button.tg::after { display: none; }
  :host(.tab) .page.sideon .side button.tg.tg { position: fixed; left: calc(var(--sw, 264px) - 54px); top: 32px; opacity: 1; }
  :host(.fd) .nav { position: absolute; z-index: 2; top: 42px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 4px; box-sizing: border-box; height: 44px; max-width: calc(100% - 9vw - 452px); --nvp: 6px; border-radius: 9999px; pointer-events: auto; background: var(--hv-tab-fill, var(--hemma-pill-fill, rgba(40,40,44,.78))); transition: opacity .3s ease; }
  :host(.mini.fd) .nav { background: rgba(255,255,255,.2); }
  :host(.fd.cat:not(.tab):not(.ph)) .main:not(.fx) { padding-top: 39.1px; }
  :host(.fd.cat:not(.tab):not(.ph)) .hdr .back { top: 42px; }
  :host(.mini.lt.fd) .nav { background: rgba(255,255,255,.8); }
  :host(.mini.tab) .nav, :host(.mini.tab) .hdr .pill, :host(.mini.tab) .hdr .back, :host(.mini.ph) .hdr .pill, :host(.mini.ph) .hdr .back, :host(.mini.tab) h3.nph .npm, :host(.mini.ph) h3.nph .npm { background: rgba(255,255,255,.2); }
  :host(.mini.lt.tab) .nav, :host(.mini.lt.tab) .hdr .pill, :host(.mini.lt.tab) .hdr .back, :host(.mini.lt.ph) .hdr .pill, :host(.mini.lt.ph) .hdr .back, :host(.mini.lt.tab) h3.nph .npm, :host(.mini.lt.ph) h3.nph .npm { background: rgba(255,255,255,.8); }
  :host(.mini:not(.lt):not(.night)) { --mnc: color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(20 20 22)) 30%, transparent); }
  :host(.mini.ph:not(.lt):not(.night)), :host(.mini.ph.night:not(.lt)) { --mnc: color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(20 20 22)) 58%, transparent); }
  :host(.mini:not(.tab):not(.ph):not(.lt):not(.night)) .hdr .pill, :host(.mini:not(.tab):not(.ph):not(.lt):not(.night)) .hdr .back, :host(.mini.fd:not(.lt):not(.night)) .nav, :host(.mini.fd:not(.lt):not(.night)) .hdr .pill, :host(.mini.tab:not(.lt):not(.night)) .nav, :host(.mini.tab:not(.lt):not(.night)) .hdr .pill, :host(.mini.tab:not(.lt):not(.night)) .hdr .back, :host(.mini.fd:not(.lt):not(.night)) h3.nph .npm, :host(.mini.tab:not(.lt):not(.night)) h3.nph .npm { background: var(--mnc); -webkit-backdrop-filter: blur(18px) saturate(1.5); backdrop-filter: blur(18px) saturate(1.5); box-shadow: 0 2px 8px -5px rgba(0,0,0,.14), inset 0 0 0 .5px rgba(255,255,255,.16); }
  :host(.mini.ph.night:not(.lt)) .mnav, :host(.mini.ph:not(.lt):not(.night)) .mnav, :host(.mini.ph:not(.lt):not(.night)) .hdr .pill, :host(.mini.ph:not(.lt):not(.night)) .hdr .back, :host(.mini.ph:not(.lt):not(.night)) h3.nph .npm { background: var(--mnc); -webkit-backdrop-filter: blur(18px) saturate(1.5); backdrop-filter: blur(18px) saturate(1.5); box-shadow: 0 6px 18px -8px rgba(0,0,0,.25), inset 0 0 0 .5px rgba(255,255,255,.16); }
  :host(.mini.ph.night:not(.lt)) .mnav::before, :host(.mini.ph.night:not(.lt)) .mnav::after, :host(.mini.ph:not(.lt):not(.night)) .mnav::before, :host(.mini.ph:not(.lt):not(.night)) .mnav::after { display: none; }
  :host(.mini.fd:not(.lt):not(.night)) .nav button.on, :host(.mini.tab:not(.lt):not(.night)) .nav button.on { background: rgba(255,255,255,.2); }
  :host(.mini:not(.lt).tab) .hdr .pill s, :host(.mini:not(.lt).ph) .hdr .pill s, :host(.mini:not(.tab):not(.ph):not(.lt):not(.night)) .hdr .pill s { background: rgba(255,255,255,.3); }
  :host(.mini:not(.tab):not(.ph):not(.lt):not(.night)) .hdr .pill::before, :host(.mini:not(.tab):not(.ph):not(.lt):not(.night)) .hdr .back::before { display: none; }
  :host(.mini.ph) .hdr .pill.pill, :host(.mini.ph) .hdr .back.back, :host(.mini.ph) h3.nph .npm.npm { background: rgba(255,255,255,.14); -webkit-backdrop-filter: blur(20px) saturate(1.6); backdrop-filter: blur(20px) saturate(1.6); }
  :host(.mini.lt.ph) .hdr .pill.pill, :host(.mini.lt.ph) .hdr .back.back, :host(.mini.lt.ph) h3.nph .npm.npm { background: color-mix(in oklab, var(--hvbg) 12%, #fff); }
  :host(.mini.ph) .hdr .pill.pill, :host(.mini.ph) .hdr .back.back, :host(.mini.ph) .mnu.mm.flat.flat, :host(.mini.ph) h3.nph .npm.npm { box-shadow: 0 0 0 .5px rgba(0,0,0,.08), 0 0 14px rgba(0,0,0,.06); }
  :host(.mini.lt.ph) .hdr .pill.pill, :host(.mini.lt.ph) .hdr .back.back, :host(.mini.lt.ph) .mnu.mm.flat.flat, :host(.mini.lt.ph) h3.nph .npm.npm { box-shadow: 0 0 0 .5px rgba(0,0,0,.07), 0 2px 22px rgba(0,0,0,.07); }
  :host(.fd) .nav button { height: 36px; line-height: 36px; padding: 0 16px; font-size: 16px; font-weight: 500; letter-spacing: -.2px; }
  :host(.fd) .side .clock { font-size: 18px; font-weight: 500; line-height: 21px; letter-spacing: 0; }
  :host(.fd) .nav .tg { padding: 0 12px; margin-right: 13.7px; }
  :host(.fd) .nav .tg svg { width: 18px; height: 14px; }
  :host(.fd) .page.sideon .nav { opacity: 0; pointer-events: none; }
  :host(.fd.setm:not(.pe)) .page:not(.sideon) .hdr .nav { position: fixed; left: 50%; }
  :host(.fd.setm.edp:not(.pe)) .page:not(.sideon) .hdr .nav { opacity: 0; pointer-events: none; transition: opacity .28s ease; }
  :host(.fd.setm:not(.pe):not(.tab):not(.ph)) .page:not(.sideon) .hdr .wx { right: calc(4.5vw - 2px); }
  :host(:not(.focus):not(.tab):not(.ph)) .hdr .wx { transition: right .52s cubic-bezier(.32,.72,0,1); }
  :host(.edp:not(.focus):not(.tab):not(.ph):not(.pe)) .hdr .wx { right: 22px; }
  :host(.fd.setm:not(.pe)) .pvb.sl, :host(.fd:not(.pe)) .pvb.sl.gone { left: 50%; top: 42px; height: 44px; box-sizing: border-box; border-radius: 22px; justify-content: center; transition: none; }
  :host(:not(.edp)) .pvb.sl.gone { opacity: 1; visibility: visible; }
  .pvb.sl { overflow: hidden; }
  .pvb .stg svg { width: 22px; height: 17px; }
  :host(.fd) .hdr .mini { display: none; }
  .fclk { display: none; }
  :host(.fd) .fclk { display: block; position: absolute; z-index: 2; left: calc(4.5vw - 2px); top: 53px; font-size: 18px; font-weight: 500; line-height: 21px; white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none; transition: opacity .3s ease, left .52s cubic-bezier(.32,.72,0,1); }
  :host(.fd) .page .fclk { transition: opacity .26s ease .14s; }
  :host(.fd) .page.sideon .fclk { opacity: 0; transition: opacity .16s ease-out; }
  :host(.fd.cat) .fclk { display: none; }
  .fclk .fct, .fclk .fcd { display: inline-block; }
  .fclk .fcd { margin-left: 9px; opacity: .72; }
  .fnp.fsec .nph { display: flex; align-items: center; gap: 10px; height: 21.25px; margin: 0 0 12px; padding-left: 4px; font-size: 17px; font-weight: 600; line-height: 21.25px; text-shadow: 0 1px 8px rgba(0,0,0,.25); }
  :host(.gd) .fnp.fsec .nph, :host(.lt) .fnp.fsec .nph { text-shadow: none; }
  .fnp.fsec .nph.lk { cursor: pointer; }
  h3.nph .npm { display: inline-grid; place-items: center; box-sizing: border-box; height: 25px; min-width: 33px; margin: -1.5px 0 -1.5px 3px; padding: 0 7.5px 0 8.5px; border-radius: 999px; font-size: 14px; font-weight: 600; letter-spacing: 0; line-height: 1; vertical-align: 0.15em; text-shadow: none; background: rgba(255,255,255,.2); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: inset 0 0 0 .5px rgba(255,255,255,.3); }
  :host(.lt) h3.nph .npm, :host(.lt) .fnp.fsec .npm { background: rgba(255,255,255,.8); box-shadow: none; }
  h3.nph .npm { position: relative; -webkit-tap-highlight-color: transparent; transition: opacity .2s ease; }
  h3.nph .npm > b { position: relative; z-index: 1; font: inherit; }
  :host(:not(.glass)) h3.nph .npm:active { opacity: .35; transition: none; }
  .fnp.fsec .npm { margin-left: 0; display: inline-grid; place-items: center; box-sizing: border-box; height: 21px; min-width: 30px; padding: 0 6.6px 0 7.4px; border-radius: 999px; font-size: 12px; font-weight: 600; text-shadow: none; background: rgba(255,255,255,.2); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: inset 0 0 0 .5px rgba(255,255,255,.3); }
  :host(.lt) .fnp.fsec .npm { background: rgba(0,0,0,.08); box-shadow: none; }
  .fnp.fsec .nps { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  .fnp.fsec .nps::-webkit-scrollbar { display: none; }
  :host(.focus:not(.ph)) .fnp.fsec .np { flex: none; }
  :host(.focus:not(.ph)) .fnp.fsec.hascam { gap: 28px; }
  :host(.focus:not(.ph)) .fnp.fsec .nps { gap: var(--fcgap, 8px); overflow: visible; }
  :host(.focus:not(.ph)) .fnp.fsec .fcg hemma-camera-strip { --hemma-cam-ox: visible; --hemma-cam-osb: auto; --hemma-cam-snap: none; --hemma-cam-w: var(--fcw); --hemma-cam-h: var(--fsz); --hemma-cam-lbx: 15px; --hemma-cam-lby: 15px; --hemma-cam-fb: 19px; --hemma-cam-fbw: 550; --hemma-cam-fs: 16px; --hemma-cam-lh: 1.15; }
  :host(.focus.tab) .fnp.fsec .fcg hemma-camera-strip { --hemma-cam-lbx: 12px; --hemma-cam-lby: 12px; --hemma-cam-fb: 15px; --hemma-cam-fs: 14px; }
  .onp.pcam { display: block; }
  :host(.ph) .onp.rcam { margin-top: 26px; }
  :host(.ph) .pcam .ocam { margin: 0 calc(-1 * max(16px, var(--sal, env(safe-area-inset-left, 0px)))); --hemma-cam-pad: max(16px, var(--sal, env(safe-area-inset-left, 0px))); }
  .onp { display: flex; align-items: flex-start; gap: 28px; flex-wrap: wrap; }
  :host(:not(.ph)) .onp:not(.pcam) { margin-top: 46px; }
  :host(:not(.ph)) .chips + .onp:not(.pcam) { margin-top: 31px; }
  :host(:not(.ph)) .onp:not(.pcam) > :is(.ong, .ocg) > h3:first-child { margin-top: 0; }
  .onp .ong { min-width: 0; }
  .onp .ocg { min-width: 0; flex: 0 1 auto; }
  .onp:not(.pcam) .ocam hemma-camera-strip { --hemma-cam-pad: 0px; --hemma-cam-pad-r: 0px; --hemma-cam-gap: 12px; --hemma-cam-ratio: auto; }
  :host(.mini) .np.np { background: var(--hv-off, oklab(0.387047 -0.0151885 -0.00824521 / 0.52)); }
  :host(.mini.lt) .np.np { color: #1c1c1e; }
  :host(.mini.lt) .np .meta > span { color: rgba(60,60,67,.6); }
  :host(.mini.lt) .np .trk { background: rgba(0,0,0,.12); }
  :host(.mini.lt) .np .trk i { background: #1c1c1e; }
  :host(.mini.lt) .np .ctl svg { fill: #1c1c1e; }
  :host(.glass) .np.np { background-image: linear-gradient(color-mix(in oklab, var(--np1) 24%, transparent), color-mix(in oklab, var(--np1) 24%, transparent)); }
  :host(.glass.gba) .np.np, :host(.glass.gba) .fnp .np.np { transition: background-color .32s cubic-bezier(.22,1,.36,1), box-shadow .32s cubic-bezier(.22,1,.36,1), --np1 12s cubic-bezier(.45, 0, .55, 1), --np2 12s cubic-bezier(.45, 0, .55, 1); }
  :host(.glass.gbd) .bdl::before, :host(.glass.gbd) .bdl.bdl::before { background-image: var(--gbi) !important; background-size: 100% 100% !important; filter: none !important; transform: none !important; inset: 0 !important; clip-path: none !important; }
  .fnp.hascam { display: flex; align-items: flex-start; gap: 28px; }
  :host(.tab) .fnp.hascam { gap: 22px; }
  .fnp:not(.fsec) .fcg { display: none; }
  .fnp .fcg { flex: 0 1 auto; min-width: 0; }
  .fnp .fcg hemma-camera-strip { --hemma-cam-pad: 0px; --hemma-cam-pad-r: 0px; --hemma-cam-gap: var(--fcgap, 12px); --hemma-cam-w: var(--fcw, 199px); --hemma-cam-h: 112px; --hemma-cam-ratio: auto; --hemma-cam-r: 26px; }
  .fnp.fsec .fcg .nph > i { display: block; flex: none; width: 8px; height: 13px; margin: 1px 0 0 -2px; background: currentColor; -webkit-mask: var(--i) center / contain no-repeat; mask: var(--i) center / contain no-repeat; opacity: .55; }
  :host(.fd:not(.tab):not(.ph)) .hdr .wx { right: calc(4.5vw + 112px + var(--asw, 0px)); transition: right .52s cubic-bezier(.32,.72,0,1); }
  :host(.fd:not(.tab):not(.ph)) .hdr .wx { top: 50.5px; gap: 7px; width: max-content; flex-wrap: nowrap; white-space: nowrap; }
  :host(.fd:not(.tab):not(.ph)) .hdr .wx > span { display: block; }
  :host(.fd:not(.tab):not(.ph)) .hdr .wx em { display: none; }
  :host(.fd:not(.tab):not(.ph)) .hdr .wx b { font-size: 18px; font-weight: 500; line-height: 21px; }
  :host(.fd:not(.tab):not(.ph)) .hdr .wx img { width: calc(var(--ww, 30) * .8px); height: calc(var(--wh, 30) * .8px); margin: calc((var(--wh, 30) * .8px - 22px) / -2) 0; }
  :host(.fd:not(.tab):not(.ph)) .page.sideon .hdr .wx { right: calc(124px + var(--asw, 0px)); }
  :host(.fd.edit:not(.tab):not(.ph)) .page.sideon .hdr .wx { right: calc(74px + var(--asw, 0px)); }
  :host(.fd) .hdr .pill { top: 41px; right: calc(4.5vw - 6px); height: 46px; border-radius: 23px; transition: right .52s cubic-bezier(.32,.72,0,1); }
  @supports (right: round(1.5px, 1px)) { :host(.fd) .hdr .pill { right: round(calc(4.5vw - 6px), 1px); } }
  :host(.fd) .page.sideon .hdr .pill { right: 18px; }
  :host(.fd) .main.fx .fhero, :host(.fd) .main.fx.sub .fhero { left: calc(4.5vw - 2px); transition: left .52s cubic-bezier(.32,.72,0,1); }
  :host(.fd) .main.fx .frow, :host(.fd) .main.fx.sub .frow { padding-left: calc(4.5vw - 2px); transition: padding-left .52s cubic-bezier(.32,.72,0,1); }
  :host(.fd) .page.sideon .main.fx .fhero { left: 27px; }
  :host(.fd) .page.sideon .main.fx .frow { padding-left: 27px; }
  .main.fx .frow.fgs { display: flex; align-items: flex-end; gap: 18px; }
  .main.fx .frow.fgs > * { flex: none; }
  .main.fx .frow.fgs > :last-child { margin-right: 17px; }
  .main.fx .frow.fgs .grid { padding-right: 0; }
  .main.fx .frow.fgs > .fen { width: min(1250px, calc(100% - 17px)); }
  :host(.tab) .main.fx .frow .grid { padding-right: calc(2.25vw + 0.5px); }
  :host(.tab) .main.fx .frow.fgs > :last-child { margin-right: calc(2.25vw + 0.5px); }
  :host(.fd) .main.fx .frow .grid { padding-right: calc(4.5vw - 2px); }
  :host(.fd) .main.fx .frow.fgs > :last-child { margin-right: calc(4.5vw - 2px); }
  .main.fx .frow.fgs .grid, :host(.tab) .main.fx .frow.fgs .grid, :host(.fd) .main.fx .frow.fgs .grid { padding-right: 0; }
  .fgrp { display: flex; flex-direction: column; gap: 12px; }
  .fgrp[hidden] { display: none; }
  .fgl { font-size: 17px; font-weight: 600; padding-left: 4px; text-shadow: 0 1px 8px rgba(0,0,0,.25); white-space: nowrap; }
  :host(.gd) .fgl, :host(.lt) .fgl { text-shadow: none; }
  .fhero .fback { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; -webkit-tap-highlight-color: transparent; }
  .fhero .fback svg { width: .5em; height: .85em; }
  .fhero .fback:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 4px; }
  .fhero .fsum { display: flex; gap: 26px; margin-top: 30px; padding: 0; }
  :host(.focus) .main.fx .fhero .fsum { margin: 23px 0 0 -9px; gap: 6px 26px; }
  :host(.focus.tab) .main.fx .fhero .fsum { margin-left: -13px; }
  :host(.focus) .main.fx .fhero .frooms { margin-top: 30px; }
  :host(.focus) .main.fx .fhero .fsum .bd b { font-size: 15px; font-weight: 600; line-height: 17px; }
  :host(.focus) .main.fx .fhero .fsum .bd span, :host(.focus) .main.fx .fhero .fsum .bd > div > span { font-size: 14px; font-weight: 500; line-height: 16px; margin-top: 0; }
  .fhero .frooms { margin-top: 30px; }
  .fhero .fempty { margin-top: 30px; font-size: 17px; opacity: .8; }
  :host(.fd) .fnp.inl.fl { left: calc(4.5vw - 2px + var(--fnx, 0px)); }
  :host(.fd) .fnp.inl.fl:not(.min) { transition: opacity .32s cubic-bezier(.22,1,.36,1), filter .32s cubic-bezier(.22,1,.36,1), transform .42s cubic-bezier(.32,.72,0,1), left .52s cubic-bezier(.32,.72,0,1); }
  :host(.fd) .page.sideon .fnp.inl.fl { left: calc(27px + var(--fnx, 0px)); }
  .fnp.fsec.fsec.fsec { right: 0; width: auto; }
  :host(.fd) .fnp.fsec.fsec.fsec { left: calc(4.5vw - 2px); }
  :host(.fd) .page.sideon .fnp.fsec.fsec.fsec { left: 27px; }
  :host(.fd) .fnp.fsec:not(.min) { transition: opacity .32s cubic-bezier(.22,1,.36,1), filter .32s cubic-bezier(.22,1,.36,1), transform .42s cubic-bezier(.32,.72,0,1), left .52s cubic-bezier(.32,.72,0,1); }
  :host(.glass.fd) .nav, :host(.glass.tab) .nav, :host(.glass) .hdr .pill, :host(.glass) .mnav, :host(.glass.fd:not(.tab):not(.ph)) .page .side button.tg, :host(.glass.tab) .page.sideon .side button.tg, :host(.glass) .hdr .back.back, :host(.glass) h3.nph .npm { background: none; box-shadow: none; isolation: isolate; -webkit-backdrop-filter: none; backdrop-filter: none; }
  :host(.glass.fd) .nav::before, :host(.glass.tab) .nav::before, :host(.glass) .hdr .pill::before, :host(.glass) .mnav::before, :host(.glass.fd:not(.tab):not(.ph)) .page .side button.tg::before, :host(.glass.tab) .page.sideon .side button.tg::before, :host(.glass) .hdr .back.back::before, :host(.glass) h3.nph .npm::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; background: rgba(255,255,255,.1); -webkit-backdrop-filter: blur(12px) saturate(calc(1.4 + var(--nbk, 0) * .002)); backdrop-filter: blur(12px) saturate(calc(1.4 + var(--nbk, 0) * .002)); box-shadow: inset 0 .5px 0 rgba(255,255,255,.1), inset 0 -.5px 0 rgba(255,255,255,.1), inset 0 3px 4px -3px rgba(255,255,255,.14), inset 0 -3px 4px -3px rgba(255,255,255,.1), inset 1px 0 0 rgba(0,0,0,.5), inset -1px 0 0 rgba(0,0,0,.5); }
  :host(.glass.ph) .hdr .pill::before, :host(.glass.ph) .hdr .back.back::before, :host(.glass.ph) h3.nph .npm::before { background: rgba(255,255,255,.05); -webkit-backdrop-filter: blur(14px) saturate(calc(1.4 + var(--nbk, 0) * .002)) brightness(.94); backdrop-filter: blur(14px) saturate(calc(1.4 + var(--nbk, 0) * .002)) brightness(.94); }
  .hdr .pill > u, .hdr .nav > u, .hdr .back > u, .mnav > u, h3.nph .npm > u { display: none; }
  :host(.glass.gd:not(.ph)) .hdr .pill::before, :host(.glass.gd.fd:not(.ph)) .nav::before, :host(.glass.gd.tab) .nav::before { background: rgba(255,255,255,.25); }
  .hdr .pill.grown { z-index: 2; }
  :host(.glass:not(.gd)) .hdr .pill::before { transition: background-color .3s ease; }
  :host(.glass:not(.gd)) .hdr .pill.pill.pill.grown::before { background-color: rgba(0,0,0,.25); }
  :host(.glass.ph:not(.gd)) .hdr .pill::before { background: none; -webkit-backdrop-filter: blur(14px) saturate(1) brightness(1.12); backdrop-filter: blur(14px) saturate(1) brightness(1.12); box-shadow: none; -webkit-clip-path: var(--po); clip-path: var(--po); }
  :host(.glass.ph:not(.gd)) .hdr .pill::after { content: none; }
  :host(.glass.ph:not(.gd)) .hdr .pill.shp > u { display: block; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  :host(.glass.ph:not(.gd)) .hdr .pill > u.hl { -webkit-backdrop-filter: brightness(1.5); backdrop-filter: brightness(1.5); -webkit-mask: var(--pm) 0 0 / 100% 100% no-repeat; mask: var(--pm) 0 0 / 100% 100% no-repeat; }
  :host(.glass.ph:not(.gd)) .hdr .pill > u.k0 { background: rgba(0,0,0,0.37); -webkit-clip-path: var(--pk0); clip-path: var(--pk0); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.glass.ph:not(.gd)) .hdr .pill > u.k1 { background: rgba(0,0,0,0.62); -webkit-clip-path: var(--pk1); clip-path: var(--pk1); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.ph) .hdr .pill.pill { height: 44px; top: calc(var(--sat, env(safe-area-inset-top, 0px)) + 2px); }
  :host(.ph) .hdr .pill.pill button { width: 44px; height: 44px; }
  :host(.ph) .hdr .pill.pill .bc { left: 23px; top: 10px; }
  :host(.glass.ph.tbar) .mnav::before { background: none; -webkit-backdrop-filter: blur(14px) saturate(1.65) contrast(.6) brightness(1); backdrop-filter: blur(14px) saturate(1.65) contrast(.6) brightness(1); box-shadow: none; -webkit-clip-path: var(--po); clip-path: var(--po); }
  :host(.glass.ph.tbar) .mnav::after { content: none; }
  :host(.glass.ph.tbar) .mnav.shp > u { display: block; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  :host(.glass.ph.tbar) .mnav > u.hl { -webkit-backdrop-filter: brightness(1.5); backdrop-filter: brightness(1.5); -webkit-mask: var(--pm) 0 0 / 100% 100% no-repeat; mask: var(--pm) 0 0 / 100% 100% no-repeat; }
  :host(.glass.ph.tbar) .mnav > u.k0 { background: rgba(0,0,0,0.37); -webkit-clip-path: var(--pk0); clip-path: var(--pk0); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.glass.ph.tbar) .mnav > u.k1 { background: rgba(0,0,0,0.62); -webkit-clip-path: var(--pk1); clip-path: var(--pk1); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.ph.tbar:not(.phl)) .mnav.mnav { left: 55px; right: 55px; }
  :host(.glass:not(.gd)) h3.nph .npm.npm { position: relative; height: 28px; min-width: 38px; padding: 0 10.5px 0 11.5px; margin: -3px 0 -3px 4px; }
  :host(.glass:not(.gd)) h3.nph .npm.npm::before { background: none; -webkit-backdrop-filter: blur(14px) saturate(1) brightness(1.12); backdrop-filter: blur(14px) saturate(1) brightness(1.12); box-shadow: none; -webkit-clip-path: var(--po); clip-path: var(--po); }
  :host(.glass:not(.gd)) h3.nph .npm.npm::after { content: none; }
  :host(.glass:not(.gd)) h3.nph .npm.npm.shp > u { display: block; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  :host(.glass:not(.gd)) h3.nph .npm.npm > u.hl { -webkit-backdrop-filter: brightness(1.5); backdrop-filter: brightness(1.5); -webkit-mask: var(--pm) 0 0 / 100% 100% no-repeat; mask: var(--pm) 0 0 / 100% 100% no-repeat; }
  :host(.glass:not(.gd)) h3.nph .npm.npm > u.k0 { background: rgba(0,0,0,0.37); -webkit-clip-path: var(--pk0); clip-path: var(--pk0); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.glass:not(.gd)) h3.nph .npm.npm > u.k1 { background: rgba(0,0,0,0.62); -webkit-clip-path: var(--pk1); clip-path: var(--pk1); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.glass:not(.gd)) .hdr .back.back.back::before { background: none; -webkit-backdrop-filter: blur(14px) saturate(1) brightness(1.12); backdrop-filter: blur(14px) saturate(1) brightness(1.12); box-shadow: none; -webkit-mask: none; mask: none; padding: 0; inset: 0; -webkit-clip-path: var(--po); clip-path: var(--po); }
  :host(.glass:not(.gd)) .hdr .back.back.back::after { content: none; }
  :host(.glass:not(.gd)) .hdr .back.back.back.shp > u { display: block; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  :host(.glass:not(.gd)) .hdr .back.back.back > u.hl { -webkit-backdrop-filter: brightness(1.5); backdrop-filter: brightness(1.5); -webkit-mask: var(--pm) 0 0 / 100% 100% no-repeat; mask: var(--pm) 0 0 / 100% 100% no-repeat; }
  :host(.glass:not(.gd)) .hdr .back.back.back > u.k0 { background: rgba(0,0,0,0.37); -webkit-clip-path: var(--pk0); clip-path: var(--pk0); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.glass:not(.gd)) .hdr .back.back.back > u.k1 { background: rgba(0,0,0,0.62); -webkit-clip-path: var(--pk1); clip-path: var(--pk1); -webkit-mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); mask: linear-gradient(transparent 0, rgba(0,0,0,.12) 1.6%, rgba(0,0,0,.32) 6.6%, rgba(0,0,0,.65) 14.6%, rgba(0,0,0,.9) 25%, #000 35%, #000 65%, rgba(0,0,0,.9) 75%, rgba(0,0,0,.65) 85.4%, rgba(0,0,0,.32) 93.4%, rgba(0,0,0,.12) 98.4%, transparent 100%); }
  :host(.glass:not(.gd)) .hdr .back.back.back.back { --po: path("M44.00 22.00L43.99 22.77L43.95 23.53L43.88 24.30L43.79 25.06L43.67 25.82L43.52 26.57L43.35 27.32L43.15 28.06L42.92 28.80L42.67 29.52L42.40 30.24L42.10 30.95L41.77 31.64L41.42 32.33L41.05 33.00L40.66 33.66L40.24 34.30L39.80 34.93L39.34 35.54L38.85 36.14L38.35 36.72L37.83 37.28L37.28 37.83L36.72 38.35L36.14 38.85L35.54 39.34L34.93 39.80L34.30 40.24L33.66 40.66L33.00 41.05L32.33 41.42L31.64 41.77L30.95 42.10L30.24 42.40L29.52 42.67L28.80 42.92L28.06 43.15L27.32 43.35L26.57 43.52L25.82 43.67L25.06 43.79L24.30 43.88L23.53 43.95L22.77 43.99L22.00 44.00L21.23 43.99L20.47 43.95L19.70 43.88L18.94 43.79L18.18 43.67L17.43 43.52L16.68 43.35L15.94 43.15L15.20 42.92L14.48 42.67L13.76 42.40L13.05 42.10L12.36 41.77L11.67 41.42L11.00 41.05L10.34 40.66L9.70 40.24L9.07 39.80L8.46 39.34L7.86 38.85L7.28 38.35L6.72 37.83L6.17 37.28L5.65 36.72L5.15 36.14L4.66 35.54L4.20 34.93L3.76 34.30L3.34 33.66L2.95 33.00L2.58 32.33L2.23 31.64L1.90 30.95L1.60 30.24L1.33 29.52L1.08 28.80L0.85 28.06L0.65 27.32L0.48 26.57L0.33 25.82L0.21 25.06L0.12 24.30L0.05 23.53L0.01 22.77L0.00 22.00L0.01 21.23L0.05 20.47L0.12 19.70L0.21 18.94L0.33 18.18L0.48 17.43L0.65 16.68L0.85 15.94L1.08 15.20L1.33 14.48L1.60 13.76L1.90 13.05L2.23 12.36L2.58 11.67L2.95 11.00L3.34 10.34L3.76 9.70L4.20 9.07L4.66 8.46L5.15 7.86L5.65 7.28L6.17 6.72L6.72 6.17L7.28 5.65L7.86 5.15L8.46 4.66L9.07 4.20L9.70 3.76L10.34 3.34L11.00 2.95L11.67 2.58L12.36 2.23L13.05 1.90L13.76 1.60L14.48 1.33L15.20 1.08L15.94 0.85L16.68 0.65L17.43 0.48L18.18 0.33L18.94 0.21L19.70 0.12L20.47 0.05L21.23 0.01L22.00 0.00L22.77 0.01L23.53 0.05L24.30 0.12L25.06 0.21L25.82 0.33L26.57 0.48L27.32 0.65L28.06 0.85L28.80 1.08L29.52 1.33L30.24 1.60L30.95 1.90L31.64 2.23L32.33 2.58L33.00 2.95L33.66 3.34L34.30 3.76L34.93 4.20L35.54 4.66L36.14 5.15L36.72 5.65L37.28 6.17L37.83 6.72L38.35 7.28L38.85 7.86L39.34 8.46L39.80 9.07L40.24 9.70L40.66 10.34L41.05 11.00L41.42 11.67L41.77 12.36L42.10 13.05L42.40 13.76L42.67 14.48L42.92 15.20L43.15 15.94L43.35 16.68L43.52 17.43L43.67 18.18L43.79 18.94L43.88 19.70L43.95 20.47L43.99 21.23Z"); --pk0: path(evenodd, "M44.00 22.00L43.99 22.77L43.95 23.53L43.88 24.30L43.79 25.06L43.67 25.82L43.52 26.57L43.35 27.32L43.15 28.06L42.92 28.80L42.67 29.52L42.40 30.24L42.10 30.95L41.77 31.64L41.42 32.33L41.05 33.00L40.66 33.66L40.24 34.30L39.80 34.93L39.34 35.54L38.85 36.14L38.35 36.72L37.83 37.28L37.28 37.83L36.72 38.35L36.14 38.85L35.54 39.34L34.93 39.80L34.30 40.24L33.66 40.66L33.00 41.05L32.33 41.42L31.64 41.77L30.95 42.10L30.24 42.40L29.52 42.67L28.80 42.92L28.06 43.15L27.32 43.35L26.57 43.52L25.82 43.67L25.06 43.79L24.30 43.88L23.53 43.95L22.77 43.99L22.00 44.00L21.23 43.99L20.47 43.95L19.70 43.88L18.94 43.79L18.18 43.67L17.43 43.52L16.68 43.35L15.94 43.15L15.20 42.92L14.48 42.67L13.76 42.40L13.05 42.10L12.36 41.77L11.67 41.42L11.00 41.05L10.34 40.66L9.70 40.24L9.07 39.80L8.46 39.34L7.86 38.85L7.28 38.35L6.72 37.83L6.17 37.28L5.65 36.72L5.15 36.14L4.66 35.54L4.20 34.93L3.76 34.30L3.34 33.66L2.95 33.00L2.58 32.33L2.23 31.64L1.90 30.95L1.60 30.24L1.33 29.52L1.08 28.80L0.85 28.06L0.65 27.32L0.48 26.57L0.33 25.82L0.21 25.06L0.12 24.30L0.05 23.53L0.01 22.77L0.00 22.00L0.01 21.23L0.05 20.47L0.12 19.70L0.21 18.94L0.33 18.18L0.48 17.43L0.65 16.68L0.85 15.94L1.08 15.20L1.33 14.48L1.60 13.76L1.90 13.05L2.23 12.36L2.58 11.67L2.95 11.00L3.34 10.34L3.76 9.70L4.20 9.07L4.66 8.46L5.15 7.86L5.65 7.28L6.17 6.72L6.72 6.17L7.28 5.65L7.86 5.15L8.46 4.66L9.07 4.20L9.70 3.76L10.34 3.34L11.00 2.95L11.67 2.58L12.36 2.23L13.05 1.90L13.76 1.60L14.48 1.33L15.20 1.08L15.94 0.85L16.68 0.65L17.43 0.48L18.18 0.33L18.94 0.21L19.70 0.12L20.47 0.05L21.23 0.01L22.00 0.00L22.77 0.01L23.53 0.05L24.30 0.12L25.06 0.21L25.82 0.33L26.57 0.48L27.32 0.65L28.06 0.85L28.80 1.08L29.52 1.33L30.24 1.60L30.95 1.90L31.64 2.23L32.33 2.58L33.00 2.95L33.66 3.34L34.30 3.76L34.93 4.20L35.54 4.66L36.14 5.15L36.72 5.65L37.28 6.17L37.83 6.72L38.35 7.28L38.85 7.86L39.34 8.46L39.80 9.07L40.24 9.70L40.66 10.34L41.05 11.00L41.42 11.67L41.77 12.36L42.10 13.05L42.40 13.76L42.67 14.48L42.92 15.20L43.15 15.94L43.35 16.68L43.52 17.43L43.67 18.18L43.79 18.94L43.88 19.70L43.95 20.47L43.99 21.23Z M43.67 22.00L43.65 22.76L43.61 23.51L43.55 24.26L43.46 25.02L43.34 25.76L43.19 26.50L43.02 27.24L42.83 27.97L42.61 28.70L42.36 29.41L42.09 30.12L41.79 30.81L41.47 31.50L41.13 32.17L40.76 32.83L40.37 33.48L39.96 34.12L39.53 34.74L39.07 35.34L38.60 35.93L38.10 36.50L37.59 37.05L37.05 37.59L36.50 38.10L35.93 38.60L35.34 39.07L34.74 39.53L34.12 39.96L33.48 40.37L32.83 40.76L32.17 41.13L31.50 41.47L30.81 41.79L30.12 42.09L29.41 42.36L28.70 42.61L27.97 42.83L27.24 43.02L26.50 43.19L25.76 43.34L25.02 43.46L24.26 43.55L23.51 43.61L22.76 43.65L22.00 43.67L21.24 43.65L20.49 43.61L19.74 43.55L18.98 43.46L18.24 43.34L17.50 43.19L16.76 43.02L16.03 42.83L15.30 42.61L14.59 42.36L13.88 42.09L13.19 41.79L12.50 41.47L11.83 41.13L11.17 40.76L10.52 40.37L9.88 39.96L9.26 39.53L8.66 39.07L8.07 38.60L7.50 38.10L6.95 37.59L6.41 37.05L5.90 36.50L5.40 35.93L4.93 35.34L4.47 34.74L4.04 34.12L3.63 33.48L3.24 32.83L2.87 32.17L2.53 31.50L2.21 30.81L1.91 30.12L1.64 29.41L1.39 28.70L1.17 27.97L0.98 27.24L0.81 26.50L0.66 25.76L0.54 25.02L0.45 24.26L0.39 23.51L0.35 22.76L0.33 22.00L0.35 21.24L0.39 20.49L0.45 19.74L0.54 18.98L0.66 18.24L0.81 17.50L0.98 16.76L1.17 16.03L1.39 15.30L1.64 14.59L1.91 13.88L2.21 13.19L2.53 12.50L2.87 11.83L3.24 11.17L3.63 10.52L4.04 9.88L4.47 9.26L4.93 8.66L5.40 8.07L5.90 7.50L6.41 6.95L6.95 6.41L7.50 5.90L8.07 5.40L8.66 4.93L9.26 4.47L9.88 4.04L10.52 3.63L11.17 3.24L11.83 2.87L12.50 2.53L13.19 2.21L13.88 1.91L14.59 1.64L15.30 1.39L16.03 1.17L16.76 0.98L17.50 0.81L18.24 0.66L18.98 0.54L19.74 0.45L20.49 0.39L21.24 0.35L22.00 0.33L22.76 0.35L23.51 0.39L24.26 0.45L25.02 0.54L25.76 0.66L26.50 0.81L27.24 0.98L27.97 1.17L28.70 1.39L29.41 1.64L30.12 1.91L30.81 2.21L31.50 2.53L32.17 2.87L32.83 3.24L33.48 3.63L34.12 4.04L34.74 4.47L35.34 4.93L35.93 5.40L36.50 5.90L37.05 6.41L37.59 6.95L38.10 7.50L38.60 8.07L39.07 8.66L39.53 9.26L39.96 9.88L40.37 10.52L40.76 11.17L41.13 11.83L41.47 12.50L41.79 13.19L42.09 13.88L42.36 14.59L42.61 15.30L42.83 16.03L43.02 16.76L43.19 17.50L43.34 18.24L43.46 18.98L43.55 19.74L43.61 20.49L43.65 21.24Z"); --pk1: path(evenodd, "M43.67 22.00L43.65 22.76L43.61 23.51L43.55 24.26L43.46 25.02L43.34 25.76L43.19 26.50L43.02 27.24L42.83 27.97L42.61 28.70L42.36 29.41L42.09 30.12L41.79 30.81L41.47 31.50L41.13 32.17L40.76 32.83L40.37 33.48L39.96 34.12L39.53 34.74L39.07 35.34L38.60 35.93L38.10 36.50L37.59 37.05L37.05 37.59L36.50 38.10L35.93 38.60L35.34 39.07L34.74 39.53L34.12 39.96L33.48 40.37L32.83 40.76L32.17 41.13L31.50 41.47L30.81 41.79L30.12 42.09L29.41 42.36L28.70 42.61L27.97 42.83L27.24 43.02L26.50 43.19L25.76 43.34L25.02 43.46L24.26 43.55L23.51 43.61L22.76 43.65L22.00 43.67L21.24 43.65L20.49 43.61L19.74 43.55L18.98 43.46L18.24 43.34L17.50 43.19L16.76 43.02L16.03 42.83L15.30 42.61L14.59 42.36L13.88 42.09L13.19 41.79L12.50 41.47L11.83 41.13L11.17 40.76L10.52 40.37L9.88 39.96L9.26 39.53L8.66 39.07L8.07 38.60L7.50 38.10L6.95 37.59L6.41 37.05L5.90 36.50L5.40 35.93L4.93 35.34L4.47 34.74L4.04 34.12L3.63 33.48L3.24 32.83L2.87 32.17L2.53 31.50L2.21 30.81L1.91 30.12L1.64 29.41L1.39 28.70L1.17 27.97L0.98 27.24L0.81 26.50L0.66 25.76L0.54 25.02L0.45 24.26L0.39 23.51L0.35 22.76L0.33 22.00L0.35 21.24L0.39 20.49L0.45 19.74L0.54 18.98L0.66 18.24L0.81 17.50L0.98 16.76L1.17 16.03L1.39 15.30L1.64 14.59L1.91 13.88L2.21 13.19L2.53 12.50L2.87 11.83L3.24 11.17L3.63 10.52L4.04 9.88L4.47 9.26L4.93 8.66L5.40 8.07L5.90 7.50L6.41 6.95L6.95 6.41L7.50 5.90L8.07 5.40L8.66 4.93L9.26 4.47L9.88 4.04L10.52 3.63L11.17 3.24L11.83 2.87L12.50 2.53L13.19 2.21L13.88 1.91L14.59 1.64L15.30 1.39L16.03 1.17L16.76 0.98L17.50 0.81L18.24 0.66L18.98 0.54L19.74 0.45L20.49 0.39L21.24 0.35L22.00 0.33L22.76 0.35L23.51 0.39L24.26 0.45L25.02 0.54L25.76 0.66L26.50 0.81L27.24 0.98L27.97 1.17L28.70 1.39L29.41 1.64L30.12 1.91L30.81 2.21L31.50 2.53L32.17 2.87L32.83 3.24L33.48 3.63L34.12 4.04L34.74 4.47L35.34 4.93L35.93 5.40L36.50 5.90L37.05 6.41L37.59 6.95L38.10 7.50L38.60 8.07L39.07 8.66L39.53 9.26L39.96 9.88L40.37 10.52L40.76 11.17L41.13 11.83L41.47 12.50L41.79 13.19L42.09 13.88L42.36 14.59L42.61 15.30L42.83 16.03L43.02 16.76L43.19 17.50L43.34 18.24L43.46 18.98L43.55 19.74L43.61 20.49L43.65 21.24Z M43.33 22.00L43.32 22.74L43.28 23.49L43.22 24.23L43.13 24.97L43.01 25.70L42.87 26.44L42.70 27.16L42.51 27.88L42.29 28.59L42.05 29.30L41.78 29.99L41.49 30.68L41.17 31.35L40.84 32.02L40.47 32.67L40.09 33.30L39.69 33.93L39.26 34.54L38.81 35.13L38.34 35.71L37.85 36.27L37.35 36.82L36.82 37.35L36.27 37.85L35.71 38.34L35.13 38.81L34.54 39.26L33.93 39.69L33.30 40.09L32.67 40.47L32.02 40.84L31.35 41.17L30.68 41.49L29.99 41.78L29.30 42.05L28.59 42.29L27.88 42.51L27.16 42.70L26.44 42.87L25.70 43.01L24.97 43.13L24.23 43.22L23.49 43.28L22.74 43.32L22.00 43.33L21.26 43.32L20.51 43.28L19.77 43.22L19.03 43.13L18.30 43.01L17.56 42.87L16.84 42.70L16.12 42.51L15.41 42.29L14.70 42.05L14.01 41.78L13.32 41.49L12.65 41.17L11.98 40.84L11.33 40.47L10.70 40.09L10.07 39.69L9.46 39.26L8.87 38.81L8.29 38.34L7.73 37.85L7.18 37.35L6.65 36.82L6.15 36.27L5.66 35.71L5.19 35.13L4.74 34.54L4.31 33.93L3.91 33.30L3.53 32.67L3.16 32.02L2.83 31.35L2.51 30.68L2.22 29.99L1.95 29.30L1.71 28.59L1.49 27.88L1.30 27.16L1.13 26.44L0.99 25.70L0.87 24.97L0.78 24.23L0.72 23.49L0.68 22.74L0.67 22.00L0.68 21.26L0.72 20.51L0.78 19.77L0.87 19.03L0.99 18.30L1.13 17.56L1.30 16.84L1.49 16.12L1.71 15.41L1.95 14.70L2.22 14.01L2.51 13.32L2.83 12.65L3.16 11.98L3.53 11.33L3.91 10.70L4.31 10.07L4.74 9.46L5.19 8.87L5.66 8.29L6.15 7.73L6.65 7.18L7.18 6.65L7.73 6.15L8.29 5.66L8.87 5.19L9.46 4.74L10.07 4.31L10.70 3.91L11.33 3.53L11.98 3.16L12.65 2.83L13.32 2.51L14.01 2.22L14.70 1.95L15.41 1.71L16.12 1.49L16.84 1.30L17.56 1.13L18.30 0.99L19.03 0.87L19.77 0.78L20.51 0.72L21.26 0.68L22.00 0.67L22.74 0.68L23.49 0.72L24.23 0.78L24.97 0.87L25.70 0.99L26.44 1.13L27.16 1.30L27.88 1.49L28.59 1.71L29.30 1.95L29.99 2.22L30.68 2.51L31.35 2.83L32.02 3.16L32.67 3.53L33.30 3.91L33.93 4.31L34.54 4.74L35.13 5.19L35.71 5.66L36.27 6.15L36.82 6.65L37.35 7.18L37.85 7.73L38.34 8.29L38.81 8.87L39.26 9.46L39.69 10.07L40.09 10.70L40.47 11.33L40.84 11.98L41.17 12.65L41.49 13.32L41.78 14.01L42.05 14.70L42.29 15.41L42.51 16.12L42.70 16.84L42.87 17.56L43.01 18.30L43.13 19.03L43.22 19.77L43.28 20.51L43.32 21.26Z"); --pm: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2244%22%20height%3D%2244%22%20viewBox%3D%220%200%2044%2044%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22f%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220.0000%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%221%22%2F%3E%3Cstop%20offset%3D%220.0227%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%221%22%2F%3E%3Cstop%20offset%3D%220.0682%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.62%22%2F%3E%3Cstop%20offset%3D%220.1455%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.38%22%2F%3E%3Cstop%20offset%3D%220.2500%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.3%22%2F%3E%3Cstop%20offset%3D%220.3409%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.15%22%2F%3E%3Cstop%20offset%3D%220.4318%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.05%22%2F%3E%3Cstop%20offset%3D%220.5000%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220%22%2F%3E%3Cstop%20offset%3D%220.5000%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220%22%2F%3E%3Cstop%20offset%3D%220.5682%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.05%22%2F%3E%3Cstop%20offset%3D%220.6591%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.15%22%2F%3E%3Cstop%20offset%3D%220.7500%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.3%22%2F%3E%3Cstop%20offset%3D%220.8545%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.38%22%2F%3E%3Cstop%20offset%3D%220.9318%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220.62%22%2F%3E%3Cstop%20offset%3D%220.9773%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%221%22%2F%3E%3Cstop%20offset%3D%221.0000%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%221%22%2F%3E%3C%2FlinearGradient%3E%3Cmask%20id%3D%22m%22%20maskUnits%3D%22userSpaceOnUse%22%20x%3D%220%22%20y%3D%220%22%20width%3D%2244%22%20height%3D%2244%22%3E%3Crect%20width%3D%2244%22%20height%3D%2244%22%20fill%3D%22url%28%23f%29%22%2F%3E%3C%2Fmask%3E%3C%2Fdefs%3E%3Cg%20mask%3D%22url%28%23m%29%22%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%221.0%22%20d%3D%22M43.50%2022.00L43.49%2022.75L43.45%2023.50L43.38%2024.25L43.29%2024.99L43.17%2025.73L43.03%2026.47L42.86%2027.20L42.67%2027.93L42.45%2028.64L42.20%2029.35L41.93%2030.05L41.64%2030.74L41.32%2031.42L40.98%2032.09L40.62%2032.75L40.23%2033.39L39.82%2034.02L39.39%2034.64L38.94%2035.24L38.47%2035.82L37.98%2036.39L37.47%2036.94L36.94%2037.47L36.39%2037.98L35.82%2038.47L35.24%2038.94L34.64%2039.39L34.02%2039.82L33.39%2040.23L32.75%2040.62L32.09%2040.98L31.42%2041.32L30.74%2041.64L30.05%2041.93L29.35%2042.20L28.64%2042.45L27.93%2042.67L27.20%2042.86L26.47%2043.03L25.73%2043.17L24.99%2043.29L24.25%2043.38L23.50%2043.45L22.75%2043.49L22.00%2043.50L21.25%2043.49L20.50%2043.45L19.75%2043.38L19.01%2043.29L18.27%2043.17L17.53%2043.03L16.80%2042.86L16.07%2042.67L15.36%2042.45L14.65%2042.20L13.95%2041.93L13.26%2041.64L12.58%2041.32L11.91%2040.98L11.25%2040.62L10.61%2040.23L9.98%2039.82L9.36%2039.39L8.76%2038.94L8.18%2038.47L7.61%2037.98L7.06%2037.47L6.53%2036.94L6.02%2036.39L5.53%2035.82L5.06%2035.24L4.61%2034.64L4.18%2034.02L3.77%2033.39L3.38%2032.75L3.02%2032.09L2.68%2031.42L2.36%2030.74L2.07%2030.05L1.80%2029.35L1.55%2028.64L1.33%2027.93L1.14%2027.20L0.97%2026.47L0.83%2025.73L0.71%2024.99L0.62%2024.25L0.55%2023.50L0.51%2022.75L0.50%2022.00L0.51%2021.25L0.55%2020.50L0.62%2019.75L0.71%2019.01L0.83%2018.27L0.97%2017.53L1.14%2016.80L1.33%2016.07L1.55%2015.36L1.80%2014.65L2.07%2013.95L2.36%2013.26L2.68%2012.58L3.02%2011.91L3.38%2011.25L3.77%2010.61L4.18%209.98L4.61%209.36L5.06%208.76L5.53%208.18L6.02%207.61L6.53%207.06L7.06%206.53L7.61%206.02L8.18%205.53L8.76%205.06L9.36%204.61L9.98%204.18L10.61%203.77L11.25%203.38L11.91%203.02L12.58%202.68L13.26%202.36L13.95%202.07L14.65%201.80L15.36%201.55L16.07%201.33L16.80%201.14L17.53%200.97L18.27%200.83L19.01%200.71L19.75%200.62L20.50%200.55L21.25%200.51L22.00%200.50L22.75%200.51L23.50%200.55L24.25%200.62L24.99%200.71L25.73%200.83L26.47%200.97L27.20%201.14L27.93%201.33L28.64%201.55L29.35%201.80L30.05%202.07L30.74%202.36L31.42%202.68L32.09%203.02L32.75%203.38L33.39%203.77L34.02%204.18L34.64%204.61L35.24%205.06L35.82%205.53L36.39%206.02L36.94%206.53L37.47%207.06L37.98%207.61L38.47%208.18L38.94%208.76L39.39%209.36L39.82%209.98L40.23%2010.61L40.62%2011.25L40.98%2011.91L41.32%2012.58L41.64%2013.26L41.93%2013.95L42.20%2014.65L42.45%2015.36L42.67%2016.07L42.86%2016.80L43.03%2017.53L43.17%2018.27L43.29%2019.01L43.38%2019.75L43.45%2020.50L43.49%2021.25Z%20M43.17%2022.00L43.15%2022.74L43.12%2023.48L43.05%2024.21L42.96%2024.95L42.85%2025.68L42.70%2026.40L42.54%2027.12L42.35%2027.83L42.13%2028.54L41.89%2029.24L41.63%2029.93L41.34%2030.61L41.02%2031.28L40.69%2031.94L40.33%2032.58L39.95%2033.22L39.55%2033.84L39.12%2034.44L38.68%2035.03L38.21%2035.61L37.73%2036.16L37.23%2036.70L36.70%2037.23L36.16%2037.73L35.61%2038.21L35.03%2038.68L34.44%2039.12L33.84%2039.55L33.22%2039.95L32.58%2040.33L31.94%2040.69L31.28%2041.02L30.61%2041.34L29.93%2041.63L29.24%2041.89L28.54%2042.13L27.83%2042.35L27.12%2042.54L26.40%2042.70L25.68%2042.85L24.95%2042.96L24.21%2043.05L23.48%2043.12L22.74%2043.15L22.00%2043.17L21.26%2043.15L20.52%2043.12L19.79%2043.05L19.05%2042.96L18.32%2042.85L17.60%2042.70L16.88%2042.54L16.17%2042.35L15.46%2042.13L14.76%2041.89L14.07%2041.63L13.39%2041.34L12.72%2041.02L12.06%2040.69L11.42%2040.33L10.78%2039.95L10.16%2039.55L9.56%2039.12L8.97%2038.68L8.39%2038.21L7.84%2037.73L7.30%2037.23L6.77%2036.70L6.27%2036.16L5.79%2035.61L5.32%2035.03L4.88%2034.44L4.45%2033.84L4.05%2033.22L3.67%2032.58L3.31%2031.94L2.98%2031.28L2.66%2030.61L2.37%2029.93L2.11%2029.24L1.87%2028.54L1.65%2027.83L1.46%2027.12L1.30%2026.40L1.15%2025.68L1.04%2024.95L0.95%2024.21L0.88%2023.48L0.85%2022.74L0.83%2022.00L0.85%2021.26L0.88%2020.52L0.95%2019.79L1.04%2019.05L1.15%2018.32L1.30%2017.60L1.46%2016.88L1.65%2016.17L1.87%2015.46L2.11%2014.76L2.37%2014.07L2.66%2013.39L2.98%2012.72L3.31%2012.06L3.67%2011.42L4.05%2010.78L4.45%2010.16L4.88%209.56L5.32%208.97L5.79%208.39L6.27%207.84L6.77%207.30L7.30%206.77L7.84%206.27L8.39%205.79L8.97%205.32L9.56%204.88L10.16%204.45L10.78%204.05L11.42%203.67L12.06%203.31L12.72%202.98L13.39%202.66L14.07%202.37L14.76%202.11L15.46%201.87L16.17%201.65L16.88%201.46L17.60%201.30L18.32%201.15L19.05%201.04L19.79%200.95L20.52%200.88L21.26%200.85L22.00%200.83L22.74%200.85L23.48%200.88L24.21%200.95L24.95%201.04L25.68%201.15L26.40%201.30L27.12%201.46L27.83%201.65L28.54%201.87L29.24%202.11L29.93%202.37L30.61%202.66L31.28%202.98L31.94%203.31L32.58%203.67L33.22%204.05L33.84%204.45L34.44%204.88L35.03%205.32L35.61%205.79L36.16%206.27L36.70%206.77L37.23%207.30L37.73%207.84L38.21%208.39L38.68%208.97L39.12%209.56L39.55%2010.16L39.95%2010.78L40.33%2011.42L40.69%2012.06L41.02%2012.72L41.34%2013.39L41.63%2014.07L41.89%2014.76L42.13%2015.46L42.35%2016.17L42.54%2016.88L42.70%2017.60L42.85%2018.32L42.96%2019.05L43.05%2019.79L43.12%2020.52L43.15%2021.26Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.92%22%20d%3D%22M43.17%2022.00L43.15%2022.74L43.12%2023.48L43.05%2024.21L42.96%2024.95L42.85%2025.68L42.70%2026.40L42.54%2027.12L42.35%2027.83L42.13%2028.54L41.89%2029.24L41.63%2029.93L41.34%2030.61L41.02%2031.28L40.69%2031.94L40.33%2032.58L39.95%2033.22L39.55%2033.84L39.12%2034.44L38.68%2035.03L38.21%2035.61L37.73%2036.16L37.23%2036.70L36.70%2037.23L36.16%2037.73L35.61%2038.21L35.03%2038.68L34.44%2039.12L33.84%2039.55L33.22%2039.95L32.58%2040.33L31.94%2040.69L31.28%2041.02L30.61%2041.34L29.93%2041.63L29.24%2041.89L28.54%2042.13L27.83%2042.35L27.12%2042.54L26.40%2042.70L25.68%2042.85L24.95%2042.96L24.21%2043.05L23.48%2043.12L22.74%2043.15L22.00%2043.17L21.26%2043.15L20.52%2043.12L19.79%2043.05L19.05%2042.96L18.32%2042.85L17.60%2042.70L16.88%2042.54L16.17%2042.35L15.46%2042.13L14.76%2041.89L14.07%2041.63L13.39%2041.34L12.72%2041.02L12.06%2040.69L11.42%2040.33L10.78%2039.95L10.16%2039.55L9.56%2039.12L8.97%2038.68L8.39%2038.21L7.84%2037.73L7.30%2037.23L6.77%2036.70L6.27%2036.16L5.79%2035.61L5.32%2035.03L4.88%2034.44L4.45%2033.84L4.05%2033.22L3.67%2032.58L3.31%2031.94L2.98%2031.28L2.66%2030.61L2.37%2029.93L2.11%2029.24L1.87%2028.54L1.65%2027.83L1.46%2027.12L1.30%2026.40L1.15%2025.68L1.04%2024.95L0.95%2024.21L0.88%2023.48L0.85%2022.74L0.83%2022.00L0.85%2021.26L0.88%2020.52L0.95%2019.79L1.04%2019.05L1.15%2018.32L1.30%2017.60L1.46%2016.88L1.65%2016.17L1.87%2015.46L2.11%2014.76L2.37%2014.07L2.66%2013.39L2.98%2012.72L3.31%2012.06L3.67%2011.42L4.05%2010.78L4.45%2010.16L4.88%209.56L5.32%208.97L5.79%208.39L6.27%207.84L6.77%207.30L7.30%206.77L7.84%206.27L8.39%205.79L8.97%205.32L9.56%204.88L10.16%204.45L10.78%204.05L11.42%203.67L12.06%203.31L12.72%202.98L13.39%202.66L14.07%202.37L14.76%202.11L15.46%201.87L16.17%201.65L16.88%201.46L17.60%201.30L18.32%201.15L19.05%201.04L19.79%200.95L20.52%200.88L21.26%200.85L22.00%200.83L22.74%200.85L23.48%200.88L24.21%200.95L24.95%201.04L25.68%201.15L26.40%201.30L27.12%201.46L27.83%201.65L28.54%201.87L29.24%202.11L29.93%202.37L30.61%202.66L31.28%202.98L31.94%203.31L32.58%203.67L33.22%204.05L33.84%204.45L34.44%204.88L35.03%205.32L35.61%205.79L36.16%206.27L36.70%206.77L37.23%207.30L37.73%207.84L38.21%208.39L38.68%208.97L39.12%209.56L39.55%2010.16L39.95%2010.78L40.33%2011.42L40.69%2012.06L41.02%2012.72L41.34%2013.39L41.63%2014.07L41.89%2014.76L42.13%2015.46L42.35%2016.17L42.54%2016.88L42.70%2017.60L42.85%2018.32L42.96%2019.05L43.05%2019.79L43.12%2020.52L43.15%2021.26Z%20M42.83%2022.00L42.82%2022.73L42.78%2023.45L42.72%2024.18L42.63%2024.90L42.52%2025.62L42.38%2026.33L42.21%2027.04L42.03%2027.74L41.81%2028.44L41.58%2029.13L41.32%2029.80L41.03%2030.47L40.72%2031.13L40.39%2031.78L40.04%2032.42L39.67%2033.04L39.27%2033.65L38.85%2034.25L38.42%2034.83L37.96%2035.39L37.48%2035.94L36.99%2036.47L36.47%2036.99L35.94%2037.48L35.39%2037.96L34.83%2038.42L34.25%2038.85L33.65%2039.27L33.04%2039.67L32.42%2040.04L31.78%2040.39L31.13%2040.72L30.47%2041.03L29.80%2041.32L29.13%2041.58L28.44%2041.81L27.74%2042.03L27.04%2042.21L26.33%2042.38L25.62%2042.52L24.90%2042.63L24.18%2042.72L23.45%2042.78L22.73%2042.82L22.00%2042.83L21.27%2042.82L20.55%2042.78L19.82%2042.72L19.10%2042.63L18.38%2042.52L17.67%2042.38L16.96%2042.21L16.26%2042.03L15.56%2041.81L14.87%2041.58L14.20%2041.32L13.53%2041.03L12.87%2040.72L12.22%2040.39L11.58%2040.04L10.96%2039.67L10.35%2039.27L9.75%2038.85L9.17%2038.42L8.61%2037.96L8.06%2037.48L7.53%2036.99L7.01%2036.47L6.52%2035.94L6.04%2035.39L5.58%2034.83L5.15%2034.25L4.73%2033.65L4.33%2033.04L3.96%2032.42L3.61%2031.78L3.28%2031.13L2.97%2030.47L2.68%2029.80L2.42%2029.13L2.19%2028.44L1.97%2027.74L1.79%2027.04L1.62%2026.33L1.48%2025.62L1.37%2024.90L1.28%2024.18L1.22%2023.45L1.18%2022.73L1.17%2022.00L1.18%2021.27L1.22%2020.55L1.28%2019.82L1.37%2019.10L1.48%2018.38L1.62%2017.67L1.79%2016.96L1.97%2016.26L2.19%2015.56L2.42%2014.87L2.68%2014.20L2.97%2013.53L3.28%2012.87L3.61%2012.22L3.96%2011.58L4.33%2010.96L4.73%2010.35L5.15%209.75L5.58%209.17L6.04%208.61L6.52%208.06L7.01%207.53L7.53%207.01L8.06%206.52L8.61%206.04L9.17%205.58L9.75%205.15L10.35%204.73L10.96%204.33L11.58%203.96L12.22%203.61L12.87%203.28L13.53%202.97L14.20%202.68L14.87%202.42L15.56%202.19L16.26%201.97L16.96%201.79L17.67%201.62L18.38%201.48L19.10%201.37L19.82%201.28L20.55%201.22L21.27%201.18L22.00%201.17L22.73%201.18L23.45%201.22L24.18%201.28L24.90%201.37L25.62%201.48L26.33%201.62L27.04%201.79L27.74%201.97L28.44%202.19L29.13%202.42L29.80%202.68L30.47%202.97L31.13%203.28L31.78%203.61L32.42%203.96L33.04%204.33L33.65%204.73L34.25%205.15L34.83%205.58L35.39%206.04L35.94%206.52L36.47%207.01L36.99%207.53L37.48%208.06L37.96%208.61L38.42%209.17L38.85%209.75L39.27%2010.35L39.67%2010.96L40.04%2011.58L40.39%2012.22L40.72%2012.87L41.03%2013.53L41.32%2014.20L41.58%2014.87L41.81%2015.56L42.03%2016.26L42.21%2016.96L42.38%2017.67L42.52%2018.38L42.63%2019.10L42.72%2019.82L42.78%2020.55L42.82%2021.27Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.54%22%20d%3D%22M42.83%2022.00L42.82%2022.73L42.78%2023.45L42.72%2024.18L42.63%2024.90L42.52%2025.62L42.38%2026.33L42.21%2027.04L42.03%2027.74L41.81%2028.44L41.58%2029.13L41.32%2029.80L41.03%2030.47L40.72%2031.13L40.39%2031.78L40.04%2032.42L39.67%2033.04L39.27%2033.65L38.85%2034.25L38.42%2034.83L37.96%2035.39L37.48%2035.94L36.99%2036.47L36.47%2036.99L35.94%2037.48L35.39%2037.96L34.83%2038.42L34.25%2038.85L33.65%2039.27L33.04%2039.67L32.42%2040.04L31.78%2040.39L31.13%2040.72L30.47%2041.03L29.80%2041.32L29.13%2041.58L28.44%2041.81L27.74%2042.03L27.04%2042.21L26.33%2042.38L25.62%2042.52L24.90%2042.63L24.18%2042.72L23.45%2042.78L22.73%2042.82L22.00%2042.83L21.27%2042.82L20.55%2042.78L19.82%2042.72L19.10%2042.63L18.38%2042.52L17.67%2042.38L16.96%2042.21L16.26%2042.03L15.56%2041.81L14.87%2041.58L14.20%2041.32L13.53%2041.03L12.87%2040.72L12.22%2040.39L11.58%2040.04L10.96%2039.67L10.35%2039.27L9.75%2038.85L9.17%2038.42L8.61%2037.96L8.06%2037.48L7.53%2036.99L7.01%2036.47L6.52%2035.94L6.04%2035.39L5.58%2034.83L5.15%2034.25L4.73%2033.65L4.33%2033.04L3.96%2032.42L3.61%2031.78L3.28%2031.13L2.97%2030.47L2.68%2029.80L2.42%2029.13L2.19%2028.44L1.97%2027.74L1.79%2027.04L1.62%2026.33L1.48%2025.62L1.37%2024.90L1.28%2024.18L1.22%2023.45L1.18%2022.73L1.17%2022.00L1.18%2021.27L1.22%2020.55L1.28%2019.82L1.37%2019.10L1.48%2018.38L1.62%2017.67L1.79%2016.96L1.97%2016.26L2.19%2015.56L2.42%2014.87L2.68%2014.20L2.97%2013.53L3.28%2012.87L3.61%2012.22L3.96%2011.58L4.33%2010.96L4.73%2010.35L5.15%209.75L5.58%209.17L6.04%208.61L6.52%208.06L7.01%207.53L7.53%207.01L8.06%206.52L8.61%206.04L9.17%205.58L9.75%205.15L10.35%204.73L10.96%204.33L11.58%203.96L12.22%203.61L12.87%203.28L13.53%202.97L14.20%202.68L14.87%202.42L15.56%202.19L16.26%201.97L16.96%201.79L17.67%201.62L18.38%201.48L19.10%201.37L19.82%201.28L20.55%201.22L21.27%201.18L22.00%201.17L22.73%201.18L23.45%201.22L24.18%201.28L24.90%201.37L25.62%201.48L26.33%201.62L27.04%201.79L27.74%201.97L28.44%202.19L29.13%202.42L29.80%202.68L30.47%202.97L31.13%203.28L31.78%203.61L32.42%203.96L33.04%204.33L33.65%204.73L34.25%205.15L34.83%205.58L35.39%206.04L35.94%206.52L36.47%207.01L36.99%207.53L37.48%208.06L37.96%208.61L38.42%209.17L38.85%209.75L39.27%2010.35L39.67%2010.96L40.04%2011.58L40.39%2012.22L40.72%2012.87L41.03%2013.53L41.32%2014.20L41.58%2014.87L41.81%2015.56L42.03%2016.26L42.21%2016.96L42.38%2017.67L42.52%2018.38L42.63%2019.10L42.72%2019.82L42.78%2020.55L42.82%2021.27Z%20M42.50%2022.00L42.49%2022.72L42.45%2023.43L42.39%2024.14L42.30%2024.85L42.19%2025.56L42.05%2026.26L41.89%2026.96L41.71%2027.65L41.50%2028.33L41.26%2029.01L41.01%2029.68L40.73%2030.34L40.43%2030.99L40.10%2031.62L39.75%2032.25L39.38%2032.86L39.00%2033.46L38.58%2034.05L38.15%2034.62L37.70%2035.18L37.23%2035.72L36.75%2036.24L36.24%2036.75L35.72%2037.23L35.18%2037.70L34.62%2038.15L34.05%2038.58L33.46%2039.00L32.86%2039.38L32.25%2039.75L31.62%2040.10L30.99%2040.43L30.34%2040.73L29.68%2041.01L29.01%2041.26L28.33%2041.50L27.65%2041.71L26.96%2041.89L26.26%2042.05L25.56%2042.19L24.85%2042.30L24.14%2042.39L23.43%2042.45L22.72%2042.49L22.00%2042.50L21.28%2042.49L20.57%2042.45L19.86%2042.39L19.15%2042.30L18.44%2042.19L17.74%2042.05L17.04%2041.89L16.35%2041.71L15.67%2041.50L14.99%2041.26L14.32%2041.01L13.66%2040.73L13.01%2040.43L12.38%2040.10L11.75%2039.75L11.14%2039.38L10.54%2039.00L9.95%2038.58L9.38%2038.15L8.82%2037.70L8.28%2037.23L7.76%2036.75L7.25%2036.24L6.77%2035.72L6.30%2035.18L5.85%2034.62L5.42%2034.05L5.00%2033.46L4.62%2032.86L4.25%2032.25L3.90%2031.62L3.57%2030.99L3.27%2030.34L2.99%2029.68L2.74%2029.01L2.50%2028.33L2.29%2027.65L2.11%2026.96L1.95%2026.26L1.81%2025.56L1.70%2024.85L1.61%2024.14L1.55%2023.43L1.51%2022.72L1.50%2022.00L1.51%2021.28L1.55%2020.57L1.61%2019.86L1.70%2019.15L1.81%2018.44L1.95%2017.74L2.11%2017.04L2.29%2016.35L2.50%2015.67L2.74%2014.99L2.99%2014.32L3.27%2013.66L3.57%2013.01L3.90%2012.38L4.25%2011.75L4.62%2011.14L5.00%2010.54L5.42%209.95L5.85%209.38L6.30%208.82L6.77%208.28L7.25%207.76L7.76%207.25L8.28%206.77L8.82%206.30L9.38%205.85L9.95%205.42L10.54%205.00L11.14%204.62L11.75%204.25L12.38%203.90L13.01%203.57L13.66%203.27L14.32%202.99L14.99%202.74L15.67%202.50L16.35%202.29L17.04%202.11L17.74%201.95L18.44%201.81L19.15%201.70L19.86%201.61L20.57%201.55L21.28%201.51L22.00%201.50L22.72%201.51L23.43%201.55L24.14%201.61L24.85%201.70L25.56%201.81L26.26%201.95L26.96%202.11L27.65%202.29L28.33%202.50L29.01%202.74L29.68%202.99L30.34%203.27L30.99%203.57L31.62%203.90L32.25%204.25L32.86%204.62L33.46%205.00L34.05%205.42L34.62%205.85L35.18%206.30L35.72%206.77L36.24%207.25L36.75%207.76L37.23%208.28L37.70%208.82L38.15%209.38L38.58%209.95L39.00%2010.54L39.38%2011.14L39.75%2011.75L40.10%2012.38L40.43%2013.01L40.73%2013.66L41.01%2014.32L41.26%2014.99L41.50%2015.67L41.71%2016.35L41.89%2017.04L42.05%2017.74L42.19%2018.44L42.30%2019.15L42.39%2019.86L42.45%2020.57L42.49%2021.28Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.22%22%20d%3D%22M42.50%2022.00L42.49%2022.72L42.45%2023.43L42.39%2024.14L42.30%2024.85L42.19%2025.56L42.05%2026.26L41.89%2026.96L41.71%2027.65L41.50%2028.33L41.26%2029.01L41.01%2029.68L40.73%2030.34L40.43%2030.99L40.10%2031.62L39.75%2032.25L39.38%2032.86L39.00%2033.46L38.58%2034.05L38.15%2034.62L37.70%2035.18L37.23%2035.72L36.75%2036.24L36.24%2036.75L35.72%2037.23L35.18%2037.70L34.62%2038.15L34.05%2038.58L33.46%2039.00L32.86%2039.38L32.25%2039.75L31.62%2040.10L30.99%2040.43L30.34%2040.73L29.68%2041.01L29.01%2041.26L28.33%2041.50L27.65%2041.71L26.96%2041.89L26.26%2042.05L25.56%2042.19L24.85%2042.30L24.14%2042.39L23.43%2042.45L22.72%2042.49L22.00%2042.50L21.28%2042.49L20.57%2042.45L19.86%2042.39L19.15%2042.30L18.44%2042.19L17.74%2042.05L17.04%2041.89L16.35%2041.71L15.67%2041.50L14.99%2041.26L14.32%2041.01L13.66%2040.73L13.01%2040.43L12.38%2040.10L11.75%2039.75L11.14%2039.38L10.54%2039.00L9.95%2038.58L9.38%2038.15L8.82%2037.70L8.28%2037.23L7.76%2036.75L7.25%2036.24L6.77%2035.72L6.30%2035.18L5.85%2034.62L5.42%2034.05L5.00%2033.46L4.62%2032.86L4.25%2032.25L3.90%2031.62L3.57%2030.99L3.27%2030.34L2.99%2029.68L2.74%2029.01L2.50%2028.33L2.29%2027.65L2.11%2026.96L1.95%2026.26L1.81%2025.56L1.70%2024.85L1.61%2024.14L1.55%2023.43L1.51%2022.72L1.50%2022.00L1.51%2021.28L1.55%2020.57L1.61%2019.86L1.70%2019.15L1.81%2018.44L1.95%2017.74L2.11%2017.04L2.29%2016.35L2.50%2015.67L2.74%2014.99L2.99%2014.32L3.27%2013.66L3.57%2013.01L3.90%2012.38L4.25%2011.75L4.62%2011.14L5.00%2010.54L5.42%209.95L5.85%209.38L6.30%208.82L6.77%208.28L7.25%207.76L7.76%207.25L8.28%206.77L8.82%206.30L9.38%205.85L9.95%205.42L10.54%205.00L11.14%204.62L11.75%204.25L12.38%203.90L13.01%203.57L13.66%203.27L14.32%202.99L14.99%202.74L15.67%202.50L16.35%202.29L17.04%202.11L17.74%201.95L18.44%201.81L19.15%201.70L19.86%201.61L20.57%201.55L21.28%201.51L22.00%201.50L22.72%201.51L23.43%201.55L24.14%201.61L24.85%201.70L25.56%201.81L26.26%201.95L26.96%202.11L27.65%202.29L28.33%202.50L29.01%202.74L29.68%202.99L30.34%203.27L30.99%203.57L31.62%203.90L32.25%204.25L32.86%204.62L33.46%205.00L34.05%205.42L34.62%205.85L35.18%206.30L35.72%206.77L36.24%207.25L36.75%207.76L37.23%208.28L37.70%208.82L38.15%209.38L38.58%209.95L39.00%2010.54L39.38%2011.14L39.75%2011.75L40.10%2012.38L40.43%2013.01L40.73%2013.66L41.01%2014.32L41.26%2014.99L41.50%2015.67L41.71%2016.35L41.89%2017.04L42.05%2017.74L42.19%2018.44L42.30%2019.15L42.39%2019.86L42.45%2020.57L42.49%2021.28Z%20M42.17%2022.00L42.15%2022.70L42.12%2023.41L42.06%2024.11L41.97%2024.81L41.86%2025.50L41.73%2026.19L41.57%2026.88L41.39%2027.56L41.18%2028.23L40.95%2028.90L40.70%2029.55L40.42%2030.20L40.13%2030.84L39.81%2031.47L39.47%2032.08L39.10%2032.69L38.72%2033.28L38.32%2033.85L37.89%2034.42L37.45%2034.96L36.99%2035.49L36.51%2036.01L36.01%2036.51L35.49%2036.99L34.96%2037.45L34.42%2037.89L33.85%2038.32L33.28%2038.72L32.69%2039.10L32.08%2039.47L31.47%2039.81L30.84%2040.13L30.20%2040.42L29.55%2040.70L28.90%2040.95L28.23%2041.18L27.56%2041.39L26.88%2041.57L26.19%2041.73L25.50%2041.86L24.81%2041.97L24.11%2042.06L23.41%2042.12L22.70%2042.15L22.00%2042.17L21.30%2042.15L20.59%2042.12L19.89%2042.06L19.19%2041.97L18.50%2041.86L17.81%2041.73L17.12%2041.57L16.44%2041.39L15.77%2041.18L15.10%2040.95L14.45%2040.70L13.80%2040.42L13.16%2040.13L12.53%2039.81L11.92%2039.47L11.31%2039.10L10.72%2038.72L10.15%2038.32L9.58%2037.89L9.04%2037.45L8.51%2036.99L7.99%2036.51L7.49%2036.01L7.01%2035.49L6.55%2034.96L6.11%2034.42L5.68%2033.85L5.28%2033.28L4.90%2032.69L4.53%2032.08L4.19%2031.47L3.87%2030.84L3.58%2030.20L3.30%2029.55L3.05%2028.90L2.82%2028.23L2.61%2027.56L2.43%2026.88L2.27%2026.19L2.14%2025.50L2.03%2024.81L1.94%2024.11L1.88%2023.41L1.85%2022.70L1.83%2022.00L1.85%2021.30L1.88%2020.59L1.94%2019.89L2.03%2019.19L2.14%2018.50L2.27%2017.81L2.43%2017.12L2.61%2016.44L2.82%2015.77L3.05%2015.10L3.30%2014.45L3.58%2013.80L3.87%2013.16L4.19%2012.53L4.53%2011.92L4.90%2011.31L5.28%2010.72L5.68%2010.15L6.11%209.58L6.55%209.04L7.01%208.51L7.49%207.99L7.99%207.49L8.51%207.01L9.04%206.55L9.58%206.11L10.15%205.68L10.72%205.28L11.31%204.90L11.92%204.53L12.53%204.19L13.16%203.87L13.80%203.58L14.45%203.30L15.10%203.05L15.77%202.82L16.44%202.61L17.12%202.43L17.81%202.27L18.50%202.14L19.19%202.03L19.89%201.94L20.59%201.88L21.30%201.85L22.00%201.83L22.70%201.85L23.41%201.88L24.11%201.94L24.81%202.03L25.50%202.14L26.19%202.27L26.88%202.43L27.56%202.61L28.23%202.82L28.90%203.05L29.55%203.30L30.20%203.58L30.84%203.87L31.47%204.19L32.08%204.53L32.69%204.90L33.28%205.28L33.85%205.68L34.42%206.11L34.96%206.55L35.49%207.01L36.01%207.49L36.51%207.99L36.99%208.51L37.45%209.04L37.89%209.58L38.32%2010.15L38.72%2010.72L39.10%2011.31L39.47%2011.92L39.81%2012.53L40.13%2013.16L40.42%2013.80L40.70%2014.45L40.95%2015.10L41.18%2015.77L41.39%2016.44L41.57%2017.12L41.73%2017.81L41.86%2018.50L41.97%2019.19L42.06%2019.89L42.12%2020.59L42.15%2021.30Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.16%22%20d%3D%22M42.17%2022.00L42.15%2022.70L42.12%2023.41L42.06%2024.11L41.97%2024.81L41.86%2025.50L41.73%2026.19L41.57%2026.88L41.39%2027.56L41.18%2028.23L40.95%2028.90L40.70%2029.55L40.42%2030.20L40.13%2030.84L39.81%2031.47L39.47%2032.08L39.10%2032.69L38.72%2033.28L38.32%2033.85L37.89%2034.42L37.45%2034.96L36.99%2035.49L36.51%2036.01L36.01%2036.51L35.49%2036.99L34.96%2037.45L34.42%2037.89L33.85%2038.32L33.28%2038.72L32.69%2039.10L32.08%2039.47L31.47%2039.81L30.84%2040.13L30.20%2040.42L29.55%2040.70L28.90%2040.95L28.23%2041.18L27.56%2041.39L26.88%2041.57L26.19%2041.73L25.50%2041.86L24.81%2041.97L24.11%2042.06L23.41%2042.12L22.70%2042.15L22.00%2042.17L21.30%2042.15L20.59%2042.12L19.89%2042.06L19.19%2041.97L18.50%2041.86L17.81%2041.73L17.12%2041.57L16.44%2041.39L15.77%2041.18L15.10%2040.95L14.45%2040.70L13.80%2040.42L13.16%2040.13L12.53%2039.81L11.92%2039.47L11.31%2039.10L10.72%2038.72L10.15%2038.32L9.58%2037.89L9.04%2037.45L8.51%2036.99L7.99%2036.51L7.49%2036.01L7.01%2035.49L6.55%2034.96L6.11%2034.42L5.68%2033.85L5.28%2033.28L4.90%2032.69L4.53%2032.08L4.19%2031.47L3.87%2030.84L3.58%2030.20L3.30%2029.55L3.05%2028.90L2.82%2028.23L2.61%2027.56L2.43%2026.88L2.27%2026.19L2.14%2025.50L2.03%2024.81L1.94%2024.11L1.88%2023.41L1.85%2022.70L1.83%2022.00L1.85%2021.30L1.88%2020.59L1.94%2019.89L2.03%2019.19L2.14%2018.50L2.27%2017.81L2.43%2017.12L2.61%2016.44L2.82%2015.77L3.05%2015.10L3.30%2014.45L3.58%2013.80L3.87%2013.16L4.19%2012.53L4.53%2011.92L4.90%2011.31L5.28%2010.72L5.68%2010.15L6.11%209.58L6.55%209.04L7.01%208.51L7.49%207.99L7.99%207.49L8.51%207.01L9.04%206.55L9.58%206.11L10.15%205.68L10.72%205.28L11.31%204.90L11.92%204.53L12.53%204.19L13.16%203.87L13.80%203.58L14.45%203.30L15.10%203.05L15.77%202.82L16.44%202.61L17.12%202.43L17.81%202.27L18.50%202.14L19.19%202.03L19.89%201.94L20.59%201.88L21.30%201.85L22.00%201.83L22.70%201.85L23.41%201.88L24.11%201.94L24.81%202.03L25.50%202.14L26.19%202.27L26.88%202.43L27.56%202.61L28.23%202.82L28.90%203.05L29.55%203.30L30.20%203.58L30.84%203.87L31.47%204.19L32.08%204.53L32.69%204.90L33.28%205.28L33.85%205.68L34.42%206.11L34.96%206.55L35.49%207.01L36.01%207.49L36.51%207.99L36.99%208.51L37.45%209.04L37.89%209.58L38.32%2010.15L38.72%2010.72L39.10%2011.31L39.47%2011.92L39.81%2012.53L40.13%2013.16L40.42%2013.80L40.70%2014.45L40.95%2015.10L41.18%2015.77L41.39%2016.44L41.57%2017.12L41.73%2017.81L41.86%2018.50L41.97%2019.19L42.06%2019.89L42.12%2020.59L42.15%2021.30Z%20M41.83%2022.00L41.82%2022.69L41.78%2023.38L41.72%2024.07L41.64%2024.76L41.53%2025.44L41.40%2026.12L41.24%2026.80L41.06%2027.47L40.86%2028.13L40.64%2028.78L40.39%2029.43L40.12%2030.07L39.83%2030.69L39.51%2031.31L39.18%2031.92L38.82%2032.51L38.44%2033.09L38.05%2033.66L37.63%2034.21L37.19%2034.75L36.74%2035.27L36.27%2035.78L35.78%2036.27L35.27%2036.74L34.75%2037.19L34.21%2037.63L33.66%2038.05L33.09%2038.44L32.51%2038.82L31.92%2039.18L31.31%2039.51L30.69%2039.83L30.07%2040.12L29.43%2040.39L28.78%2040.64L28.13%2040.86L27.47%2041.06L26.80%2041.24L26.12%2041.40L25.44%2041.53L24.76%2041.64L24.07%2041.72L23.38%2041.78L22.69%2041.82L22.00%2041.83L21.31%2041.82L20.62%2041.78L19.93%2041.72L19.24%2041.64L18.56%2041.53L17.88%2041.40L17.20%2041.24L16.53%2041.06L15.87%2040.86L15.22%2040.64L14.57%2040.39L13.93%2040.12L13.31%2039.83L12.69%2039.51L12.08%2039.18L11.49%2038.82L10.91%2038.44L10.34%2038.05L9.79%2037.63L9.25%2037.19L8.73%2036.74L8.22%2036.27L7.73%2035.78L7.26%2035.27L6.81%2034.75L6.37%2034.21L5.95%2033.66L5.56%2033.09L5.18%2032.51L4.82%2031.92L4.49%2031.31L4.17%2030.69L3.88%2030.07L3.61%2029.43L3.36%2028.78L3.14%2028.13L2.94%2027.47L2.76%2026.80L2.60%2026.12L2.47%2025.44L2.36%2024.76L2.28%2024.07L2.22%2023.38L2.18%2022.69L2.17%2022.00L2.18%2021.31L2.22%2020.62L2.28%2019.93L2.36%2019.24L2.47%2018.56L2.60%2017.88L2.76%2017.20L2.94%2016.53L3.14%2015.87L3.36%2015.22L3.61%2014.57L3.88%2013.93L4.17%2013.31L4.49%2012.69L4.82%2012.08L5.18%2011.49L5.56%2010.91L5.95%2010.34L6.37%209.79L6.81%209.25L7.26%208.73L7.73%208.22L8.22%207.73L8.73%207.26L9.25%206.81L9.79%206.37L10.34%205.95L10.91%205.56L11.49%205.18L12.08%204.82L12.69%204.49L13.31%204.17L13.93%203.88L14.57%203.61L15.22%203.36L15.87%203.14L16.53%202.94L17.20%202.76L17.88%202.60L18.56%202.47L19.24%202.36L19.93%202.28L20.62%202.22L21.31%202.18L22.00%202.17L22.69%202.18L23.38%202.22L24.07%202.28L24.76%202.36L25.44%202.47L26.12%202.60L26.80%202.76L27.47%202.94L28.13%203.14L28.78%203.36L29.43%203.61L30.07%203.88L30.69%204.17L31.31%204.49L31.92%204.82L32.51%205.18L33.09%205.56L33.66%205.95L34.21%206.37L34.75%206.81L35.27%207.26L35.78%207.73L36.27%208.22L36.74%208.73L37.19%209.25L37.63%209.79L38.05%2010.34L38.44%2010.91L38.82%2011.49L39.18%2012.08L39.51%2012.69L39.83%2013.31L40.12%2013.93L40.39%2014.57L40.64%2015.22L40.86%2015.87L41.06%2016.53L41.24%2017.20L41.40%2017.88L41.53%2018.56L41.64%2019.24L41.72%2019.93L41.78%2020.62L41.82%2021.31Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.12%22%20d%3D%22M41.83%2022.00L41.82%2022.69L41.78%2023.38L41.72%2024.07L41.64%2024.76L41.53%2025.44L41.40%2026.12L41.24%2026.80L41.06%2027.47L40.86%2028.13L40.64%2028.78L40.39%2029.43L40.12%2030.07L39.83%2030.69L39.51%2031.31L39.18%2031.92L38.82%2032.51L38.44%2033.09L38.05%2033.66L37.63%2034.21L37.19%2034.75L36.74%2035.27L36.27%2035.78L35.78%2036.27L35.27%2036.74L34.75%2037.19L34.21%2037.63L33.66%2038.05L33.09%2038.44L32.51%2038.82L31.92%2039.18L31.31%2039.51L30.69%2039.83L30.07%2040.12L29.43%2040.39L28.78%2040.64L28.13%2040.86L27.47%2041.06L26.80%2041.24L26.12%2041.40L25.44%2041.53L24.76%2041.64L24.07%2041.72L23.38%2041.78L22.69%2041.82L22.00%2041.83L21.31%2041.82L20.62%2041.78L19.93%2041.72L19.24%2041.64L18.56%2041.53L17.88%2041.40L17.20%2041.24L16.53%2041.06L15.87%2040.86L15.22%2040.64L14.57%2040.39L13.93%2040.12L13.31%2039.83L12.69%2039.51L12.08%2039.18L11.49%2038.82L10.91%2038.44L10.34%2038.05L9.79%2037.63L9.25%2037.19L8.73%2036.74L8.22%2036.27L7.73%2035.78L7.26%2035.27L6.81%2034.75L6.37%2034.21L5.95%2033.66L5.56%2033.09L5.18%2032.51L4.82%2031.92L4.49%2031.31L4.17%2030.69L3.88%2030.07L3.61%2029.43L3.36%2028.78L3.14%2028.13L2.94%2027.47L2.76%2026.80L2.60%2026.12L2.47%2025.44L2.36%2024.76L2.28%2024.07L2.22%2023.38L2.18%2022.69L2.17%2022.00L2.18%2021.31L2.22%2020.62L2.28%2019.93L2.36%2019.24L2.47%2018.56L2.60%2017.88L2.76%2017.20L2.94%2016.53L3.14%2015.87L3.36%2015.22L3.61%2014.57L3.88%2013.93L4.17%2013.31L4.49%2012.69L4.82%2012.08L5.18%2011.49L5.56%2010.91L5.95%2010.34L6.37%209.79L6.81%209.25L7.26%208.73L7.73%208.22L8.22%207.73L8.73%207.26L9.25%206.81L9.79%206.37L10.34%205.95L10.91%205.56L11.49%205.18L12.08%204.82L12.69%204.49L13.31%204.17L13.93%203.88L14.57%203.61L15.22%203.36L15.87%203.14L16.53%202.94L17.20%202.76L17.88%202.60L18.56%202.47L19.24%202.36L19.93%202.28L20.62%202.22L21.31%202.18L22.00%202.17L22.69%202.18L23.38%202.22L24.07%202.28L24.76%202.36L25.44%202.47L26.12%202.60L26.80%202.76L27.47%202.94L28.13%203.14L28.78%203.36L29.43%203.61L30.07%203.88L30.69%204.17L31.31%204.49L31.92%204.82L32.51%205.18L33.09%205.56L33.66%205.95L34.21%206.37L34.75%206.81L35.27%207.26L35.78%207.73L36.27%208.22L36.74%208.73L37.19%209.25L37.63%209.79L38.05%2010.34L38.44%2010.91L38.82%2011.49L39.18%2012.08L39.51%2012.69L39.83%2013.31L40.12%2013.93L40.39%2014.57L40.64%2015.22L40.86%2015.87L41.06%2016.53L41.24%2017.20L41.40%2017.88L41.53%2018.56L41.64%2019.24L41.72%2019.93L41.78%2020.62L41.82%2021.31Z%20M41.50%2022.00L41.49%2022.68L41.45%2023.36L41.39%2024.04L41.31%2024.71L41.20%2025.39L41.07%2026.05L40.92%2026.72L40.74%2027.37L40.55%2028.03L40.32%2028.67L40.08%2029.30L39.81%2029.93L39.53%2030.55L39.22%2031.15L38.89%2031.75L38.54%2032.33L38.17%2032.90L37.78%2033.46L37.37%2034.01L36.94%2034.53L36.49%2035.05L36.03%2035.55L35.55%2036.03L35.05%2036.49L34.53%2036.94L34.01%2037.37L33.46%2037.78L32.90%2038.17L32.33%2038.54L31.75%2038.89L31.15%2039.22L30.55%2039.53L29.93%2039.81L29.30%2040.08L28.67%2040.32L28.03%2040.55L27.37%2040.74L26.72%2040.92L26.05%2041.07L25.39%2041.20L24.71%2041.31L24.04%2041.39L23.36%2041.45L22.68%2041.49L22.00%2041.50L21.32%2041.49L20.64%2041.45L19.96%2041.39L19.29%2041.31L18.61%2041.20L17.95%2041.07L17.28%2040.92L16.63%2040.74L15.97%2040.55L15.33%2040.32L14.70%2040.08L14.07%2039.81L13.45%2039.53L12.85%2039.22L12.25%2038.89L11.67%2038.54L11.10%2038.17L10.54%2037.78L9.99%2037.37L9.47%2036.94L8.95%2036.49L8.45%2036.03L7.97%2035.55L7.51%2035.05L7.06%2034.53L6.63%2034.01L6.22%2033.46L5.83%2032.90L5.46%2032.33L5.11%2031.75L4.78%2031.15L4.47%2030.55L4.19%2029.93L3.92%2029.30L3.68%2028.67L3.45%2028.03L3.26%2027.37L3.08%2026.72L2.93%2026.05L2.80%2025.39L2.69%2024.71L2.61%2024.04L2.55%2023.36L2.51%2022.68L2.50%2022.00L2.51%2021.32L2.55%2020.64L2.61%2019.96L2.69%2019.29L2.80%2018.61L2.93%2017.95L3.08%2017.28L3.26%2016.63L3.45%2015.97L3.68%2015.33L3.92%2014.70L4.19%2014.07L4.47%2013.45L4.78%2012.85L5.11%2012.25L5.46%2011.67L5.83%2011.10L6.22%2010.54L6.63%209.99L7.06%209.47L7.51%208.95L7.97%208.45L8.45%207.97L8.95%207.51L9.47%207.06L9.99%206.63L10.54%206.22L11.10%205.83L11.67%205.46L12.25%205.11L12.85%204.78L13.45%204.47L14.07%204.19L14.70%203.92L15.33%203.68L15.97%203.45L16.63%203.26L17.28%203.08L17.95%202.93L18.61%202.80L19.29%202.69L19.96%202.61L20.64%202.55L21.32%202.51L22.00%202.50L22.68%202.51L23.36%202.55L24.04%202.61L24.71%202.69L25.39%202.80L26.05%202.93L26.72%203.08L27.37%203.26L28.03%203.45L28.67%203.68L29.30%203.92L29.93%204.19L30.55%204.47L31.15%204.78L31.75%205.11L32.33%205.46L32.90%205.83L33.46%206.22L34.01%206.63L34.53%207.06L35.05%207.51L35.55%207.97L36.03%208.45L36.49%208.95L36.94%209.47L37.37%209.99L37.78%2010.54L38.17%2011.10L38.54%2011.67L38.89%2012.25L39.22%2012.85L39.53%2013.45L39.81%2014.07L40.08%2014.70L40.32%2015.33L40.55%2015.97L40.74%2016.63L40.92%2017.28L41.07%2017.95L41.20%2018.61L41.31%2019.29L41.39%2019.96L41.45%2020.64L41.49%2021.32Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.09%22%20d%3D%22M41.50%2022.00L41.49%2022.68L41.45%2023.36L41.39%2024.04L41.31%2024.71L41.20%2025.39L41.07%2026.05L40.92%2026.72L40.74%2027.37L40.55%2028.03L40.32%2028.67L40.08%2029.30L39.81%2029.93L39.53%2030.55L39.22%2031.15L38.89%2031.75L38.54%2032.33L38.17%2032.90L37.78%2033.46L37.37%2034.01L36.94%2034.53L36.49%2035.05L36.03%2035.55L35.55%2036.03L35.05%2036.49L34.53%2036.94L34.01%2037.37L33.46%2037.78L32.90%2038.17L32.33%2038.54L31.75%2038.89L31.15%2039.22L30.55%2039.53L29.93%2039.81L29.30%2040.08L28.67%2040.32L28.03%2040.55L27.37%2040.74L26.72%2040.92L26.05%2041.07L25.39%2041.20L24.71%2041.31L24.04%2041.39L23.36%2041.45L22.68%2041.49L22.00%2041.50L21.32%2041.49L20.64%2041.45L19.96%2041.39L19.29%2041.31L18.61%2041.20L17.95%2041.07L17.28%2040.92L16.63%2040.74L15.97%2040.55L15.33%2040.32L14.70%2040.08L14.07%2039.81L13.45%2039.53L12.85%2039.22L12.25%2038.89L11.67%2038.54L11.10%2038.17L10.54%2037.78L9.99%2037.37L9.47%2036.94L8.95%2036.49L8.45%2036.03L7.97%2035.55L7.51%2035.05L7.06%2034.53L6.63%2034.01L6.22%2033.46L5.83%2032.90L5.46%2032.33L5.11%2031.75L4.78%2031.15L4.47%2030.55L4.19%2029.93L3.92%2029.30L3.68%2028.67L3.45%2028.03L3.26%2027.37L3.08%2026.72L2.93%2026.05L2.80%2025.39L2.69%2024.71L2.61%2024.04L2.55%2023.36L2.51%2022.68L2.50%2022.00L2.51%2021.32L2.55%2020.64L2.61%2019.96L2.69%2019.29L2.80%2018.61L2.93%2017.95L3.08%2017.28L3.26%2016.63L3.45%2015.97L3.68%2015.33L3.92%2014.70L4.19%2014.07L4.47%2013.45L4.78%2012.85L5.11%2012.25L5.46%2011.67L5.83%2011.10L6.22%2010.54L6.63%209.99L7.06%209.47L7.51%208.95L7.97%208.45L8.45%207.97L8.95%207.51L9.47%207.06L9.99%206.63L10.54%206.22L11.10%205.83L11.67%205.46L12.25%205.11L12.85%204.78L13.45%204.47L14.07%204.19L14.70%203.92L15.33%203.68L15.97%203.45L16.63%203.26L17.28%203.08L17.95%202.93L18.61%202.80L19.29%202.69L19.96%202.61L20.64%202.55L21.32%202.51L22.00%202.50L22.68%202.51L23.36%202.55L24.04%202.61L24.71%202.69L25.39%202.80L26.05%202.93L26.72%203.08L27.37%203.26L28.03%203.45L28.67%203.68L29.30%203.92L29.93%204.19L30.55%204.47L31.15%204.78L31.75%205.11L32.33%205.46L32.90%205.83L33.46%206.22L34.01%206.63L34.53%207.06L35.05%207.51L35.55%207.97L36.03%208.45L36.49%208.95L36.94%209.47L37.37%209.99L37.78%2010.54L38.17%2011.10L38.54%2011.67L38.89%2012.25L39.22%2012.85L39.53%2013.45L39.81%2014.07L40.08%2014.70L40.32%2015.33L40.55%2015.97L40.74%2016.63L40.92%2017.28L41.07%2017.95L41.20%2018.61L41.31%2019.29L41.39%2019.96L41.45%2020.64L41.49%2021.32Z%20M40.83%2022.00L40.82%2022.66L40.79%2023.31L40.73%2023.97L40.65%2024.62L40.55%2025.27L40.42%2025.92L40.27%2026.56L40.10%2027.19L39.91%2027.82L39.70%2028.44L39.46%2029.05L39.20%2029.66L38.93%2030.26L38.63%2030.84L38.31%2031.42L37.97%2031.98L37.61%2032.53L37.24%2033.07L36.84%2033.59L36.43%2034.11L36.00%2034.60L35.55%2035.08L35.08%2035.55L34.60%2036.00L34.11%2036.43L33.59%2036.84L33.07%2037.24L32.53%2037.61L31.98%2037.97L31.42%2038.31L30.84%2038.63L30.26%2038.93L29.66%2039.20L29.05%2039.46L28.44%2039.70L27.82%2039.91L27.19%2040.10L26.56%2040.27L25.92%2040.42L25.27%2040.55L24.62%2040.65L23.97%2040.73L23.31%2040.79L22.66%2040.82L22.00%2040.83L21.34%2040.82L20.69%2040.79L20.03%2040.73L19.38%2040.65L18.73%2040.55L18.08%2040.42L17.44%2040.27L16.81%2040.10L16.18%2039.91L15.56%2039.70L14.95%2039.46L14.34%2039.20L13.74%2038.93L13.16%2038.63L12.58%2038.31L12.02%2037.97L11.47%2037.61L10.93%2037.24L10.41%2036.84L9.89%2036.43L9.40%2036.00L8.92%2035.55L8.45%2035.08L8.00%2034.60L7.57%2034.11L7.16%2033.59L6.76%2033.07L6.39%2032.53L6.03%2031.98L5.69%2031.42L5.37%2030.84L5.07%2030.26L4.80%2029.66L4.54%2029.05L4.30%2028.44L4.09%2027.82L3.90%2027.19L3.73%2026.56L3.58%2025.92L3.45%2025.27L3.35%2024.62L3.27%2023.97L3.21%2023.31L3.18%2022.66L3.17%2022.00L3.18%2021.34L3.21%2020.69L3.27%2020.03L3.35%2019.38L3.45%2018.73L3.58%2018.08L3.73%2017.44L3.90%2016.81L4.09%2016.18L4.30%2015.56L4.54%2014.95L4.80%2014.34L5.07%2013.74L5.37%2013.16L5.69%2012.58L6.03%2012.02L6.39%2011.47L6.76%2010.93L7.16%2010.41L7.57%209.89L8.00%209.40L8.45%208.92L8.92%208.45L9.40%208.00L9.89%207.57L10.41%207.16L10.93%206.76L11.47%206.39L12.02%206.03L12.58%205.69L13.16%205.37L13.74%205.07L14.34%204.80L14.95%204.54L15.56%204.30L16.18%204.09L16.81%203.90L17.44%203.73L18.08%203.58L18.73%203.45L19.38%203.35L20.03%203.27L20.69%203.21L21.34%203.18L22.00%203.17L22.66%203.18L23.31%203.21L23.97%203.27L24.62%203.35L25.27%203.45L25.92%203.58L26.56%203.73L27.19%203.90L27.82%204.09L28.44%204.30L29.05%204.54L29.66%204.80L30.26%205.07L30.84%205.37L31.42%205.69L31.98%206.03L32.53%206.39L33.07%206.76L33.59%207.16L34.11%207.57L34.60%208.00L35.08%208.45L35.55%208.92L36.00%209.40L36.43%209.89L36.84%2010.41L37.24%2010.93L37.61%2011.47L37.97%2012.02L38.31%2012.58L38.63%2013.16L38.93%2013.74L39.20%2014.34L39.46%2014.95L39.70%2015.56L39.91%2016.18L40.10%2016.81L40.27%2017.44L40.42%2018.08L40.55%2018.73L40.65%2019.38L40.73%2020.03L40.79%2020.69L40.82%2021.34Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.07%22%20d%3D%22M40.83%2022.00L40.82%2022.66L40.79%2023.31L40.73%2023.97L40.65%2024.62L40.55%2025.27L40.42%2025.92L40.27%2026.56L40.10%2027.19L39.91%2027.82L39.70%2028.44L39.46%2029.05L39.20%2029.66L38.93%2030.26L38.63%2030.84L38.31%2031.42L37.97%2031.98L37.61%2032.53L37.24%2033.07L36.84%2033.59L36.43%2034.11L36.00%2034.60L35.55%2035.08L35.08%2035.55L34.60%2036.00L34.11%2036.43L33.59%2036.84L33.07%2037.24L32.53%2037.61L31.98%2037.97L31.42%2038.31L30.84%2038.63L30.26%2038.93L29.66%2039.20L29.05%2039.46L28.44%2039.70L27.82%2039.91L27.19%2040.10L26.56%2040.27L25.92%2040.42L25.27%2040.55L24.62%2040.65L23.97%2040.73L23.31%2040.79L22.66%2040.82L22.00%2040.83L21.34%2040.82L20.69%2040.79L20.03%2040.73L19.38%2040.65L18.73%2040.55L18.08%2040.42L17.44%2040.27L16.81%2040.10L16.18%2039.91L15.56%2039.70L14.95%2039.46L14.34%2039.20L13.74%2038.93L13.16%2038.63L12.58%2038.31L12.02%2037.97L11.47%2037.61L10.93%2037.24L10.41%2036.84L9.89%2036.43L9.40%2036.00L8.92%2035.55L8.45%2035.08L8.00%2034.60L7.57%2034.11L7.16%2033.59L6.76%2033.07L6.39%2032.53L6.03%2031.98L5.69%2031.42L5.37%2030.84L5.07%2030.26L4.80%2029.66L4.54%2029.05L4.30%2028.44L4.09%2027.82L3.90%2027.19L3.73%2026.56L3.58%2025.92L3.45%2025.27L3.35%2024.62L3.27%2023.97L3.21%2023.31L3.18%2022.66L3.17%2022.00L3.18%2021.34L3.21%2020.69L3.27%2020.03L3.35%2019.38L3.45%2018.73L3.58%2018.08L3.73%2017.44L3.90%2016.81L4.09%2016.18L4.30%2015.56L4.54%2014.95L4.80%2014.34L5.07%2013.74L5.37%2013.16L5.69%2012.58L6.03%2012.02L6.39%2011.47L6.76%2010.93L7.16%2010.41L7.57%209.89L8.00%209.40L8.45%208.92L8.92%208.45L9.40%208.00L9.89%207.57L10.41%207.16L10.93%206.76L11.47%206.39L12.02%206.03L12.58%205.69L13.16%205.37L13.74%205.07L14.34%204.80L14.95%204.54L15.56%204.30L16.18%204.09L16.81%203.90L17.44%203.73L18.08%203.58L18.73%203.45L19.38%203.35L20.03%203.27L20.69%203.21L21.34%203.18L22.00%203.17L22.66%203.18L23.31%203.21L23.97%203.27L24.62%203.35L25.27%203.45L25.92%203.58L26.56%203.73L27.19%203.90L27.82%204.09L28.44%204.30L29.05%204.54L29.66%204.80L30.26%205.07L30.84%205.37L31.42%205.69L31.98%206.03L32.53%206.39L33.07%206.76L33.59%207.16L34.11%207.57L34.60%208.00L35.08%208.45L35.55%208.92L36.00%209.40L36.43%209.89L36.84%2010.41L37.24%2010.93L37.61%2011.47L37.97%2012.02L38.31%2012.58L38.63%2013.16L38.93%2013.74L39.20%2014.34L39.46%2014.95L39.70%2015.56L39.91%2016.18L40.10%2016.81L40.27%2017.44L40.42%2018.08L40.55%2018.73L40.65%2019.38L40.73%2020.03L40.79%2020.69L40.82%2021.34Z%20M40.17%2022.00L40.16%2022.63L40.12%2023.27L40.07%2023.90L39.99%2024.53L39.89%2025.15L39.77%2025.78L39.63%2026.39L39.46%2027.01L39.28%2027.61L39.07%2028.21L38.84%2028.81L38.60%2029.39L38.33%2029.96L38.04%2030.53L37.73%2031.08L37.41%2031.63L37.06%2032.16L36.70%2032.68L36.32%2033.18L35.92%2033.68L35.50%2034.16L35.07%2034.62L34.62%2035.07L34.16%2035.50L33.68%2035.92L33.18%2036.32L32.68%2036.70L32.16%2037.06L31.63%2037.41L31.08%2037.73L30.53%2038.04L29.96%2038.33L29.39%2038.60L28.81%2038.84L28.21%2039.07L27.61%2039.28L27.01%2039.46L26.39%2039.63L25.78%2039.77L25.15%2039.89L24.53%2039.99L23.90%2040.07L23.27%2040.12L22.63%2040.16L22.00%2040.17L21.37%2040.16L20.73%2040.12L20.10%2040.07L19.47%2039.99L18.85%2039.89L18.22%2039.77L17.61%2039.63L16.99%2039.46L16.39%2039.28L15.79%2039.07L15.19%2038.84L14.61%2038.60L14.04%2038.33L13.47%2038.04L12.92%2037.73L12.37%2037.41L11.84%2037.06L11.32%2036.70L10.82%2036.32L10.32%2035.92L9.84%2035.50L9.38%2035.07L8.93%2034.62L8.50%2034.16L8.08%2033.68L7.68%2033.18L7.30%2032.68L6.94%2032.16L6.59%2031.63L6.27%2031.08L5.96%2030.53L5.67%2029.96L5.40%2029.39L5.16%2028.81L4.93%2028.21L4.72%2027.61L4.54%2027.01L4.37%2026.39L4.23%2025.78L4.11%2025.15L4.01%2024.53L3.93%2023.90L3.88%2023.27L3.84%2022.63L3.83%2022.00L3.84%2021.37L3.88%2020.73L3.93%2020.10L4.01%2019.47L4.11%2018.85L4.23%2018.22L4.37%2017.61L4.54%2016.99L4.72%2016.39L4.93%2015.79L5.16%2015.19L5.40%2014.61L5.67%2014.04L5.96%2013.47L6.27%2012.92L6.59%2012.37L6.94%2011.84L7.30%2011.32L7.68%2010.82L8.08%2010.32L8.50%209.84L8.93%209.38L9.38%208.93L9.84%208.50L10.32%208.08L10.82%207.68L11.32%207.30L11.84%206.94L12.37%206.59L12.92%206.27L13.47%205.96L14.04%205.67L14.61%205.40L15.19%205.16L15.79%204.93L16.39%204.72L16.99%204.54L17.61%204.37L18.22%204.23L18.85%204.11L19.47%204.01L20.10%203.93L20.73%203.88L21.37%203.84L22.00%203.83L22.63%203.84L23.27%203.88L23.90%203.93L24.53%204.01L25.15%204.11L25.78%204.23L26.39%204.37L27.01%204.54L27.61%204.72L28.21%204.93L28.81%205.16L29.39%205.40L29.96%205.67L30.53%205.96L31.08%206.27L31.63%206.59L32.16%206.94L32.68%207.30L33.18%207.68L33.68%208.08L34.16%208.50L34.62%208.93L35.07%209.38L35.50%209.84L35.92%2010.32L36.32%2010.82L36.70%2011.32L37.06%2011.84L37.41%2012.37L37.73%2012.92L38.04%2013.47L38.33%2014.04L38.60%2014.61L38.84%2015.19L39.07%2015.79L39.28%2016.39L39.46%2016.99L39.63%2017.61L39.77%2018.22L39.89%2018.85L39.99%2019.47L40.07%2020.10L40.12%2020.73L40.16%2021.37Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.04%22%20d%3D%22M40.17%2022.00L40.16%2022.63L40.12%2023.27L40.07%2023.90L39.99%2024.53L39.89%2025.15L39.77%2025.78L39.63%2026.39L39.46%2027.01L39.28%2027.61L39.07%2028.21L38.84%2028.81L38.60%2029.39L38.33%2029.96L38.04%2030.53L37.73%2031.08L37.41%2031.63L37.06%2032.16L36.70%2032.68L36.32%2033.18L35.92%2033.68L35.50%2034.16L35.07%2034.62L34.62%2035.07L34.16%2035.50L33.68%2035.92L33.18%2036.32L32.68%2036.70L32.16%2037.06L31.63%2037.41L31.08%2037.73L30.53%2038.04L29.96%2038.33L29.39%2038.60L28.81%2038.84L28.21%2039.07L27.61%2039.28L27.01%2039.46L26.39%2039.63L25.78%2039.77L25.15%2039.89L24.53%2039.99L23.90%2040.07L23.27%2040.12L22.63%2040.16L22.00%2040.17L21.37%2040.16L20.73%2040.12L20.10%2040.07L19.47%2039.99L18.85%2039.89L18.22%2039.77L17.61%2039.63L16.99%2039.46L16.39%2039.28L15.79%2039.07L15.19%2038.84L14.61%2038.60L14.04%2038.33L13.47%2038.04L12.92%2037.73L12.37%2037.41L11.84%2037.06L11.32%2036.70L10.82%2036.32L10.32%2035.92L9.84%2035.50L9.38%2035.07L8.93%2034.62L8.50%2034.16L8.08%2033.68L7.68%2033.18L7.30%2032.68L6.94%2032.16L6.59%2031.63L6.27%2031.08L5.96%2030.53L5.67%2029.96L5.40%2029.39L5.16%2028.81L4.93%2028.21L4.72%2027.61L4.54%2027.01L4.37%2026.39L4.23%2025.78L4.11%2025.15L4.01%2024.53L3.93%2023.90L3.88%2023.27L3.84%2022.63L3.83%2022.00L3.84%2021.37L3.88%2020.73L3.93%2020.10L4.01%2019.47L4.11%2018.85L4.23%2018.22L4.37%2017.61L4.54%2016.99L4.72%2016.39L4.93%2015.79L5.16%2015.19L5.40%2014.61L5.67%2014.04L5.96%2013.47L6.27%2012.92L6.59%2012.37L6.94%2011.84L7.30%2011.32L7.68%2010.82L8.08%2010.32L8.50%209.84L8.93%209.38L9.38%208.93L9.84%208.50L10.32%208.08L10.82%207.68L11.32%207.30L11.84%206.94L12.37%206.59L12.92%206.27L13.47%205.96L14.04%205.67L14.61%205.40L15.19%205.16L15.79%204.93L16.39%204.72L16.99%204.54L17.61%204.37L18.22%204.23L18.85%204.11L19.47%204.01L20.10%203.93L20.73%203.88L21.37%203.84L22.00%203.83L22.63%203.84L23.27%203.88L23.90%203.93L24.53%204.01L25.15%204.11L25.78%204.23L26.39%204.37L27.01%204.54L27.61%204.72L28.21%204.93L28.81%205.16L29.39%205.40L29.96%205.67L30.53%205.96L31.08%206.27L31.63%206.59L32.16%206.94L32.68%207.30L33.18%207.68L33.68%208.08L34.16%208.50L34.62%208.93L35.07%209.38L35.50%209.84L35.92%2010.32L36.32%2010.82L36.70%2011.32L37.06%2011.84L37.41%2012.37L37.73%2012.92L38.04%2013.47L38.33%2014.04L38.60%2014.61L38.84%2015.19L39.07%2015.79L39.28%2016.39L39.46%2016.99L39.63%2017.61L39.77%2018.22L39.89%2018.85L39.99%2019.47L40.07%2020.10L40.12%2020.73L40.16%2021.37Z%20M39.00%2022.00L38.99%2022.59L38.96%2023.19L38.91%2023.78L38.83%2024.37L38.74%2024.95L38.63%2025.53L38.50%2026.11L38.34%2026.69L38.17%2027.25L37.97%2027.81L37.76%2028.37L37.53%2028.91L37.28%2029.45L37.01%2029.98L36.72%2030.50L36.42%2031.01L36.09%2031.51L35.75%2031.99L35.40%2032.47L35.02%2032.93L34.63%2033.38L34.23%2033.81L33.81%2034.23L33.38%2034.63L32.93%2035.02L32.47%2035.40L31.99%2035.75L31.51%2036.09L31.01%2036.42L30.50%2036.72L29.98%2037.01L29.45%2037.28L28.91%2037.53L28.37%2037.76L27.81%2037.97L27.25%2038.17L26.69%2038.34L26.11%2038.50L25.53%2038.63L24.95%2038.74L24.37%2038.83L23.78%2038.91L23.19%2038.96L22.59%2038.99L22.00%2039.00L21.41%2038.99L20.81%2038.96L20.22%2038.91L19.63%2038.83L19.05%2038.74L18.47%2038.63L17.89%2038.50L17.31%2038.34L16.75%2038.17L16.19%2037.97L15.63%2037.76L15.09%2037.53L14.55%2037.28L14.02%2037.01L13.50%2036.72L12.99%2036.42L12.49%2036.09L12.01%2035.75L11.53%2035.40L11.07%2035.02L10.62%2034.63L10.19%2034.23L9.77%2033.81L9.37%2033.38L8.98%2032.93L8.60%2032.47L8.25%2031.99L7.91%2031.51L7.58%2031.01L7.28%2030.50L6.99%2029.98L6.72%2029.45L6.47%2028.91L6.24%2028.37L6.03%2027.81L5.83%2027.25L5.66%2026.69L5.50%2026.11L5.37%2025.53L5.26%2024.95L5.17%2024.37L5.09%2023.78L5.04%2023.19L5.01%2022.59L5.00%2022.00L5.01%2021.41L5.04%2020.81L5.09%2020.22L5.17%2019.63L5.26%2019.05L5.37%2018.47L5.50%2017.89L5.66%2017.31L5.83%2016.75L6.03%2016.19L6.24%2015.63L6.47%2015.09L6.72%2014.55L6.99%2014.02L7.28%2013.50L7.58%2012.99L7.91%2012.49L8.25%2012.01L8.60%2011.53L8.98%2011.07L9.37%2010.62L9.77%2010.19L10.19%209.77L10.62%209.37L11.07%208.98L11.53%208.60L12.01%208.25L12.49%207.91L12.99%207.58L13.50%207.28L14.02%206.99L14.55%206.72L15.09%206.47L15.63%206.24L16.19%206.03L16.75%205.83L17.31%205.66L17.89%205.50L18.47%205.37L19.05%205.26L19.63%205.17L20.22%205.09L20.81%205.04L21.41%205.01L22.00%205.00L22.59%205.01L23.19%205.04L23.78%205.09L24.37%205.17L24.95%205.26L25.53%205.37L26.11%205.50L26.69%205.66L27.25%205.83L27.81%206.03L28.37%206.24L28.91%206.47L29.45%206.72L29.98%206.99L30.50%207.28L31.01%207.58L31.51%207.91L31.99%208.25L32.47%208.60L32.93%208.98L33.38%209.37L33.81%209.77L34.23%2010.19L34.63%2010.62L35.02%2011.07L35.40%2011.53L35.75%2012.01L36.09%2012.49L36.42%2012.99L36.72%2013.50L37.01%2014.02L37.28%2014.55L37.53%2015.09L37.76%2015.63L37.97%2016.19L38.17%2016.75L38.34%2017.31L38.50%2017.89L38.63%2018.47L38.74%2019.05L38.83%2019.63L38.91%2020.22L38.96%2020.81L38.99%2021.41Z%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20fill%3D%22%23fff%22%20fill-opacity%3D%220.02%22%20d%3D%22M39.00%2022.00L38.99%2022.59L38.96%2023.19L38.91%2023.78L38.83%2024.37L38.74%2024.95L38.63%2025.53L38.50%2026.11L38.34%2026.69L38.17%2027.25L37.97%2027.81L37.76%2028.37L37.53%2028.91L37.28%2029.45L37.01%2029.98L36.72%2030.50L36.42%2031.01L36.09%2031.51L35.75%2031.99L35.40%2032.47L35.02%2032.93L34.63%2033.38L34.23%2033.81L33.81%2034.23L33.38%2034.63L32.93%2035.02L32.47%2035.40L31.99%2035.75L31.51%2036.09L31.01%2036.42L30.50%2036.72L29.98%2037.01L29.45%2037.28L28.91%2037.53L28.37%2037.76L27.81%2037.97L27.25%2038.17L26.69%2038.34L26.11%2038.50L25.53%2038.63L24.95%2038.74L24.37%2038.83L23.78%2038.91L23.19%2038.96L22.59%2038.99L22.00%2039.00L21.41%2038.99L20.81%2038.96L20.22%2038.91L19.63%2038.83L19.05%2038.74L18.47%2038.63L17.89%2038.50L17.31%2038.34L16.75%2038.17L16.19%2037.97L15.63%2037.76L15.09%2037.53L14.55%2037.28L14.02%2037.01L13.50%2036.72L12.99%2036.42L12.49%2036.09L12.01%2035.75L11.53%2035.40L11.07%2035.02L10.62%2034.63L10.19%2034.23L9.77%2033.81L9.37%2033.38L8.98%2032.93L8.60%2032.47L8.25%2031.99L7.91%2031.51L7.58%2031.01L7.28%2030.50L6.99%2029.98L6.72%2029.45L6.47%2028.91L6.24%2028.37L6.03%2027.81L5.83%2027.25L5.66%2026.69L5.50%2026.11L5.37%2025.53L5.26%2024.95L5.17%2024.37L5.09%2023.78L5.04%2023.19L5.01%2022.59L5.00%2022.00L5.01%2021.41L5.04%2020.81L5.09%2020.22L5.17%2019.63L5.26%2019.05L5.37%2018.47L5.50%2017.89L5.66%2017.31L5.83%2016.75L6.03%2016.19L6.24%2015.63L6.47%2015.09L6.72%2014.55L6.99%2014.02L7.28%2013.50L7.58%2012.99L7.91%2012.49L8.25%2012.01L8.60%2011.53L8.98%2011.07L9.37%2010.62L9.77%2010.19L10.19%209.77L10.62%209.37L11.07%208.98L11.53%208.60L12.01%208.25L12.49%207.91L12.99%207.58L13.50%207.28L14.02%206.99L14.55%206.72L15.09%206.47L15.63%206.24L16.19%206.03L16.75%205.83L17.31%205.66L17.89%205.50L18.47%205.37L19.05%205.26L19.63%205.17L20.22%205.09L20.81%205.04L21.41%205.01L22.00%205.00L22.59%205.01L23.19%205.04L23.78%205.09L24.37%205.17L24.95%205.26L25.53%205.37L26.11%205.50L26.69%205.66L27.25%205.83L27.81%206.03L28.37%206.24L28.91%206.47L29.45%206.72L29.98%206.99L30.50%207.28L31.01%207.58L31.51%207.91L31.99%208.25L32.47%208.60L32.93%208.98L33.38%209.37L33.81%209.77L34.23%2010.19L34.63%2010.62L35.02%2011.07L35.40%2011.53L35.75%2012.01L36.09%2012.49L36.42%2012.99L36.72%2013.50L37.01%2014.02L37.28%2014.55L37.53%2015.09L37.76%2015.63L37.97%2016.19L38.17%2016.75L38.34%2017.31L38.50%2017.89L38.63%2018.47L38.74%2019.05L38.83%2019.63L38.91%2020.22L38.96%2020.81L38.99%2021.41Z%20M37.50%2022.00L37.49%2022.54L37.46%2023.08L37.42%2023.62L37.35%2024.16L37.26%2024.69L37.16%2025.22L37.04%2025.75L36.90%2026.27L36.74%2026.79L36.57%2027.30L36.37%2027.81L36.16%2028.30L35.93%2028.79L35.69%2029.28L35.42%2029.75L35.14%2030.21L34.85%2030.67L34.54%2031.11L34.21%2031.54L33.87%2031.96L33.52%2032.37L33.15%2032.77L32.77%2033.15L32.37%2033.52L31.96%2033.87L31.54%2034.21L31.11%2034.54L30.67%2034.85L30.21%2035.14L29.75%2035.42L29.28%2035.69L28.79%2035.93L28.30%2036.16L27.81%2036.37L27.30%2036.57L26.79%2036.74L26.27%2036.90L25.75%2037.04L25.22%2037.16L24.69%2037.26L24.16%2037.35L23.62%2037.42L23.08%2037.46L22.54%2037.49L22.00%2037.50L21.46%2037.49L20.92%2037.46L20.38%2037.42L19.84%2037.35L19.31%2037.26L18.78%2037.16L18.25%2037.04L17.73%2036.90L17.21%2036.74L16.70%2036.57L16.19%2036.37L15.70%2036.16L15.21%2035.93L14.72%2035.69L14.25%2035.42L13.79%2035.14L13.33%2034.85L12.89%2034.54L12.46%2034.21L12.04%2033.87L11.63%2033.52L11.23%2033.15L10.85%2032.77L10.48%2032.37L10.13%2031.96L9.79%2031.54L9.46%2031.11L9.15%2030.67L8.86%2030.21L8.58%2029.75L8.31%2029.28L8.07%2028.79L7.84%2028.30L7.63%2027.81L7.43%2027.30L7.26%2026.79L7.10%2026.27L6.96%2025.75L6.84%2025.22L6.74%2024.69L6.65%2024.16L6.58%2023.62L6.54%2023.08L6.51%2022.54L6.50%2022.00L6.51%2021.46L6.54%2020.92L6.58%2020.38L6.65%2019.84L6.74%2019.31L6.84%2018.78L6.96%2018.25L7.10%2017.73L7.26%2017.21L7.43%2016.70L7.63%2016.19L7.84%2015.70L8.07%2015.21L8.31%2014.72L8.58%2014.25L8.86%2013.79L9.15%2013.33L9.46%2012.89L9.79%2012.46L10.13%2012.04L10.48%2011.63L10.85%2011.23L11.23%2010.85L11.63%2010.48L12.04%2010.13L12.46%209.79L12.89%209.46L13.33%209.15L13.79%208.86L14.25%208.58L14.72%208.31L15.21%208.07L15.70%207.84L16.19%207.63L16.70%207.43L17.21%207.26L17.73%207.10L18.25%206.96L18.78%206.84L19.31%206.74L19.84%206.65L20.38%206.58L20.92%206.54L21.46%206.51L22.00%206.50L22.54%206.51L23.08%206.54L23.62%206.58L24.16%206.65L24.69%206.74L25.22%206.84L25.75%206.96L26.27%207.10L26.79%207.26L27.30%207.43L27.81%207.63L28.30%207.84L28.79%208.07L29.28%208.31L29.75%208.58L30.21%208.86L30.67%209.15L31.11%209.46L31.54%209.79L31.96%2010.13L32.37%2010.48L32.77%2010.85L33.15%2011.23L33.52%2011.63L33.87%2012.04L34.21%2012.46L34.54%2012.89L34.85%2013.33L35.14%2013.79L35.42%2014.25L35.69%2014.72L35.93%2015.21L36.16%2015.70L36.37%2016.19L36.57%2016.70L36.74%2017.21L36.90%2017.73L37.04%2018.25L37.16%2018.78L37.26%2019.31L37.35%2019.84L37.42%2020.38L37.46%2020.92L37.49%2021.46Z%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E"); }
  :host(.glass:not(.gd)) .hdr .back.back.back.back > u:is(.k0, .k1) { -webkit-mask: linear-gradient(rgba(0,0,0,.1) 0, rgba(0,0,0,.4) 6.7%, rgba(0,0,0,.6) 14.5%, rgba(0,0,0,.65) 25%, rgba(0,0,0,.9) 40%, #000 50%, rgba(0,0,0,.9) 60%, rgba(0,0,0,.65) 75%, rgba(0,0,0,.6) 85.5%, rgba(0,0,0,.4) 93.3%, rgba(0,0,0,.1) 100%); mask: linear-gradient(rgba(0,0,0,.1) 0, rgba(0,0,0,.4) 6.7%, rgba(0,0,0,.6) 14.5%, rgba(0,0,0,.65) 25%, rgba(0,0,0,.9) 40%, #000 50%, rgba(0,0,0,.9) 60%, rgba(0,0,0,.65) 75%, rgba(0,0,0,.6) 85.5%, rgba(0,0,0,.4) 93.3%, rgba(0,0,0,.1) 100%); }
  :host(.glass:not(.gd)) .hdr .back.back.back > u { display: block; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  :host(.glass) h3.nph .npm::before, :host(.glass.ph) h3.nph .npm::before { background: rgba(255,255,255,.22); }
  :host(.glass.fd) .nav::after, :host(.glass.tab) .nav::after, :host(.glass) .hdr .pill::after, :host(.glass) .mnav::after, :host(.glass.fd:not(.tab):not(.ph)) .page .side button.tg::after, :host(.glass.tab) .page.sideon .side button.tg::after, :host(.glass) .hdr .back.back::after, :host(.glass) h3.nph .npm::after { content: ""; position: absolute; inset: 0; z-index: -1; box-sizing: border-box; border-radius: inherit; padding: 1px; pointer-events: none; -webkit-backdrop-filter: brightness(calc(1.38 + var(--nbk, 0) * .002)); backdrop-filter: brightness(calc(1.38 + var(--nbk, 0) * .002)); mask: linear-gradient(#000 0, rgba(0,0,0,.45) 13%, transparent 31%, transparent 69%, rgba(0,0,0,.45) 87%, #000 100%) intersect, linear-gradient(#000 0 0) subtract, linear-gradient(#000 0 0) content-box intersect; }
  :host(.glass.fd) .nav button.on { background: rgba(0,0,0,.26); }
  :host(.glass.tab:not(.gd)) .nav { background: rgba(108,108,108,.26); -webkit-backdrop-filter: blur(12px) saturate(calc(1.45 + var(--nbk, 0) * .002)); backdrop-filter: blur(12px) saturate(calc(1.45 + var(--nbk, 0) * .002)); box-shadow: inset 0 2px 2px -1px rgba(255,255,255,.07), inset 0 -2px 2px -1px rgba(255,255,255,.07); isolation: isolate; }
  :host(.glass.tab:not(.gd)) .nav::before { content: ""; position: absolute; inset: .5px; z-index: 0; padding: 1px; box-sizing: border-box; border-radius: 9999px; pointer-events: none; background: rgba(255,255,255,.34);
    -webkit-mask: linear-gradient(#000 0%, rgba(0,0,0,.3) 10%, transparent 22%, transparent 78%, rgba(0,0,0,.3) 90%, #000 100%), linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: source-in, xor;
    mask: linear-gradient(#000 0%, rgba(0,0,0,.3) 10%, transparent 22%, transparent 78%, rgba(0,0,0,.3) 90%, #000 100%), linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: intersect, exclude; }
  :host(.glass.tab:not(.gd)) .nav::after { content: ""; position: absolute; inset: -.5px; border-radius: 9999px; pointer-events: none; box-shadow: inset 0 0 0 .5px rgba(0,0,0,.58); -webkit-mask: linear-gradient(transparent 8%, rgba(0,0,0,.6) 20%, #000 32%, #000 68%, rgba(0,0,0,.6) 80%, transparent 92%); mask: linear-gradient(transparent 8%, rgba(0,0,0,.6) 20%, #000 32%, #000 68%, rgba(0,0,0,.6) 80%, transparent 92%); }
  :host(.glass.tab:not(.gd)) .nav button.on { background: rgba(0,0,0,.26); }
  :host(.glass) .nav button.on:not(.tg) { color: var(--acc0, var(--hemma-color-orange, #FF9230)); }
  :host(.glass.gbd) .nav button.on:not(.tg) { color: var(--acc, var(--acc0, var(--hemma-color-orange, #FF9230))); }
  :host(.glass.tab:not(.gd)) .nav button { opacity: 1; }
  :host(.glass.fd:not(.gd):not(.ph)) .nav, :host(.glass.fd:not(.gd):not(.ph)) .hdr .pill, :host(.glass.tab.tab:not(.gd)) .nav, :host(.glass.tab.tab:not(.gd)) .hdr .pill { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; isolation: isolate; }
  :host(.glass.fd:not(.gd):not(.ph)) .nav::before, :host(.glass.fd:not(.gd):not(.ph)) .hdr .pill::before, :host(.glass.tab.tab:not(.gd)) .nav::before, :host(.glass.tab.tab:not(.gd)) .hdr .pill::before { content: ""; position: absolute; inset: 0; z-index: -1; padding: 0; border-radius: inherit; pointer-events: none; background: rgba(100,100,104,.2); -webkit-mask: none; mask: none; -webkit-backdrop-filter: blur(12px) saturate(calc(1.4 + var(--nbk, 0) * .002)); backdrop-filter: blur(12px) saturate(calc(1.4 + var(--nbk, 0) * .002)); box-shadow: inset 0 .5px 0 rgba(255,255,255,.1), inset 0 -.5px 0 rgba(255,255,255,.1), inset 0 3px 4px -3px rgba(255,255,255,.14), inset 0 -3px 4px -3px rgba(255,255,255,.1), inset 1px 0 0 rgba(0,0,0,.5), inset -1px 0 0 rgba(0,0,0,.5); transition: background-color .25s ease; }
  :host(.glass.fd:not(.gd):not(.ph)) .nav::after, :host(.glass.fd:not(.gd):not(.ph)) .hdr .pill::after, :host(.glass.tab.tab:not(.gd)) .nav::after, :host(.glass.tab.tab:not(.gd)) .hdr .pill::after { content: ""; position: absolute; inset: 0; z-index: -1; box-sizing: border-box; padding: 0; border: 1px solid rgba(255,255,255,.42); border-radius: inherit; pointer-events: none; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; -webkit-mask: linear-gradient(#000 0, rgba(0,0,0,.45) 13%, transparent 31%, transparent 69%, rgba(0,0,0,.45) 87%, #000 100%); mask: linear-gradient(#000 0, rgba(0,0,0,.45) 13%, transparent 31%, transparent 69%, rgba(0,0,0,.45) 87%, #000 100%); }
  :host(.fd) .side button.tg { transition: opacity .25s ease; }
  :host(.fd.edit:not(.setm)) .side button.tg { opacity: 0; pointer-events: none; }
  :host(.glass) .hdr .pill s { background: rgba(60,60,67,.36); }
  :host(.glass.focus.fd) .bdl::before { clip-path: none; background-image: linear-gradient(rgba(90,90,90,.3), rgba(90,90,90,.3)), var(--gph, none); filter: blur(7px) saturate(1.15) brightness(.985); }

  :host(.glass.focus) .bdl::before { filter: saturate(1.02) brightness(.985); }
  :host(.glass.gd) .bdl::before { background-image: linear-gradient(rgba(251,248,242,.48) 0%, rgba(251,248,242,.40) 40%, rgba(251,248,242,.51) 75%, rgba(251,248,242,.63) 100%), var(--gph, none); }
  :host(.glass) .side { background: rgba(0,0,0,.42); -webkit-backdrop-filter: blur(30px) saturate(calc(1.2 + var(--nbk, 0) * .002)); backdrop-filter: blur(30px) saturate(calc(1.2 + var(--nbk, 0) * .002)); }
  :host(.glass) .hdr .back.back.back::before, :host(.glass.fd:not(.tab):not(.ph)) .page .side button.tg.tg::before, :host(.glass.tab) .page.sideon .side button.tg.tg::before { box-shadow: inset 0 .5px 0 rgba(255,255,255,.1), inset 0 -.5px 0 rgba(255,255,255,.1), inset 0 3px 4px -3px rgba(255,255,255,.14), inset 0 -3px 4px -3px rgba(255,255,255,.1), 1px 0 0 rgba(0,0,0,.5), -1px 0 0 rgba(0,0,0,.5); }
  :host(.glass.gd.fd:not(.tab):not(.ph)) .page .side button.tg.tg.tg::before, :host(.glass.gd.tab) .page.sideon .side button.tg.tg.tg::before { box-shadow: inset 0 .5px 0 rgba(255,255,255,.1), inset 0 -.5px 0 rgba(255,255,255,.1), inset 0 3px 4px -3px rgba(255,255,255,.14), inset 0 -3px 4px -3px rgba(255,255,255,.1), 1px 0 0 rgba(0,0,0,.5), -1px 0 0 rgba(0,0,0,.5), 0 0 0 .5px rgba(0,0,0,.3); }
  :host(.glass:not(.ph)) .hdr .pill .bc.bc { left: calc(50% - .5px); top: 8px; }
  :host(.glass.fd:not(.tab):not(.ph)) .page .side button.tg.tg::before, :host(.glass.tab) .page.sideon .side button.tg.tg::before { -webkit-backdrop-filter: none; backdrop-filter: none; }
  :host(.glass.fd:not(.tab):not(.ph)) .page .side button.tg.tg::after, :host(.glass.tab) .page.sideon .side button.tg.tg::after { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(255,255,255,.3); }
  :host(.glass.gd) .side { background: rgba(250,248,244,.62); }
  :host(.glass.fd) .side, :host(.glass.tab) .side { position: relative; z-index: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
  :host(.glass.fd) .side::before, :host(.glass.tab) .side::before { content: ""; position: absolute; z-index: -1; top: -90px; bottom: -90px; left: -90px; right: -90px; clip-path: inset(90px); background: rgba(0,0,0,.42); -webkit-backdrop-filter: blur(30px) saturate(calc(1.2 + var(--nbk, 0) * .002)); backdrop-filter: blur(30px) saturate(calc(1.2 + var(--nbk, 0) * .002)); pointer-events: none; }
  :host(.glass.gd.fd) .side::before, :host(.glass.gd.tab) .side::before { background: rgba(250,248,244,.62); }
  :host(.pvkid.glass.tab) .side::before { position: absolute; inset: auto; left: -6vw; top: -6vh; width: 112vw; height: 112vh; clip-path: none; -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(rgba(0,0,0,.42), rgba(0,0,0,.42)), var(--gph, none) center / cover no-repeat; filter: blur(30px) saturate(1.2); }
  :host(.pvkid.glass.gd.tab) .side::before { background: linear-gradient(rgba(250,248,244,.62), rgba(250,248,244,.62)), var(--gph, none) center / cover no-repeat; }
  :host(.glass) .side.smq::before { display: none; }
  :host(.glass) .page, :host(.glass) .hdr { color: #fff; }
  :host(.glass.gd) .page, :host(.glass.gd) .hdr { color: #111; }
  :host(.glass) .side button.on { background: rgba(255,255,255,.12); }
  :host(.glass.gd) .side button.on { background: rgba(255,255,255,.7); }
  :host(.glass) .side .hd { color: rgba(255,255,255,.55); }
  :host(.glass.gd) .side .hd { color: rgba(0,0,0,.55); }
  :host(.glass.gd) .side .hd .hp, :host(.glass.gd) .side button[data-room] .rd { background: rgba(0,0,0,.08); }
  :host(.glass.gd) .side .hd .hp::before, :host(.glass.gd) .side button[data-room] .rd::before { background: #111; }
  :host(.glass) .ed { background: none; }
  :host(.glass) .ed::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background: rgba(0,0,0,.42); -webkit-backdrop-filter: blur(30px) saturate(1.2); backdrop-filter: blur(30px) saturate(1.2); }
  :host(.glass.gd) .ed::before { background: rgba(250,248,244,.62); }
  :host(.glass) .edadd, :host(.glass) .edres { background: transparent; }
  :host(.glass) .ed .studio { transition: opacity .25s ease; }
  :host(.glass.gd) .ed, :host(.glass.gd) .er1 button, :host(.glass.gd) .eur button { color: #000; }
  :host .ed.ed { --edp: color-mix(in oklab, var(--hvbg) 45%, rgb(28 29 30)); --edc: color-mix(in oklab, var(--hvbg) 45%, rgb(60 61 62)); background: var(--edp); color: #fff; }
  :host(.glass) .ed.ed { --edp: #262628; --edc: #38383b; }
  :host(.lt) .ed.ed { --edp: color-mix(in oklab, var(--hvbg) 16%, rgb(28 29 30)); --edc: color-mix(in oklab, var(--hvbg) 16%, rgb(58 59 60)); }
  :host(.lt:not(.edl)) .ed .edsr { background: rgba(0,0,0,.18); color: rgba(255,255,255,.55); }
  :host(.lt:not(.edl)) .ed .edsr input { color: #fff; }
  :host(.lt:not(.edl)) .ed .edsr input::placeholder { color: rgba(255,255,255,.55); }
  :host(.lt:not(.edl)) .ed .edsr kbd { background: rgba(255,255,255,.12); color: rgba(255,255,255,.7); }
  :host(.lt:not(.edl)) .ed .er1 .edx, :host(.lt:not(.edl)) .ed .eur, :host(.lt:not(.edl)) .ed .adb { background: rgba(255,255,255,.1); }
  :host(.lt:not(.edl)) .ed .edadd, :host(.lt:not(.edl)) .ed .edres { color: #fff; }
  :host(.lt:not(.edl)) .ed .edadd .gt, :host(.lt:not(.edl)) .ed .ent .tx span, :host(.lt:not(.edl)) .ed .rr .tx small, :host(.lt:not(.edl)) .ed .ad-n, :host(.lt:not(.edl)) .ed .edadd .none, :host(.lt:not(.edl)) .ed .edres .none { color: rgba(235,235,245,.6); }
  :host(.lt:not(.edl)) .ed .edadd .g, :host(.lt:not(.edl)) .ed .edres .g, :host(.lt:not(.edl)) .ed .ad-t { background: var(--edc); }
  :host(.lt:not(.edl)) .ed .ad-t:hover, :host(.lt:not(.edl)) .ed .ad-t:focus-visible { background: color-mix(in oklab, var(--edc), #fff 8%); }
  :host(.glass) .ed.ed::before { display: none; }
  :host(.lt) .ed.ed, :host(.glass.gd) .ed.ed, :host(.lt) .ed .er1 button, :host(.lt) .ed .eur button, :host(.glass.gd) .ed .er1 button, :host(.glass.gd) .ed .eur button { color: #fff; }
  :host(.edl) .ed.ed.ed { --edp: #f2f2f7; --edc: #fff; background: var(--edp); color: #000; box-shadow: 0 -10px 40px rgba(0,0,0,.16); }
  :host(.edl.edl) .ed.ed .er1 button, :host(.edl.edl) .ed.ed .eur button { color: #000; }
  :host(.edl) .ed .er1 .edx, :host(.edl) .ed .er1 .edhi { background: rgba(118,118,128,.14); }
  :host(.edl) .ed .grab { background: rgba(60,60,67,.3); }
  :host(.edl) .ed .edchg { color: #000; background: rgba(255,255,255,.92); box-shadow: 0 6px 20px rgba(0,0,0,.12), inset 0 0 0 .5px rgba(0,0,0,.08); }
  :host(.edl) .edhist .hh button { background: rgba(118,118,128,.14); }
  :host(.edl) .edhist .hh button.bk.bk, :host(.edl) .adb.adb { background: none; color: rgba(60,60,67,.6); }
  :host(.edl) .edhist .act:hover, :host(.edl) .ent:hover, :host(.edl) .ent:focus-visible, :host(.edl) .edcl .rva:hover { background: rgba(0,0,0,.04); }
  :host(.edl) .rr + .rr::before, :host(.edl) .ent + .ent::before { background: rgba(60,60,67,.18); }
  :host(.edl) .rr.hi { background: rgba(0,0,0,.06); }
  :host(.edl) .rr .tx small, :host(.edl) .ent .tx span, :host(.edl) .edadd .none, :host(.edl) .edadd .gt { color: rgba(60,60,67,.6); }
  :host(.edl) .rr .kt, :host(.edl) .kd { background: rgba(118,118,128,.14); color: rgba(60,60,67,.75); }
  :host(.edl) .edadd .g, :host(.edl) .edsk .skg { background: #fff; }
  :host(.edl) .srch, :host(.edl) .edsr { background: rgba(118,118,128,.12); color: rgba(60,60,67,.6); }
  :host(.edl) .srch input, :host(.edl) .edsr input { color: #000; }
  :host(.edl) .pl { background: rgba(118,118,128,.16); }
  :host(.edl) .edsk .skh, :host(.edl) .edsk .skg b, :host(.edl) .edsk .skg em { background: rgba(0,0,0,.08); }
  :host(.edl) .edsk .skg .skd { background: rgba(0,0,0,.06); }
  :host(.edl) .edsk .skg span + span::before { background: rgba(60,60,67,.18); }
  :host(.edl) .edsk .skg span:not(.ska)::after { background: rgba(60,60,67,.2); }
  :host(.edl) .edsk .skg span.ska em { background: color-mix(in oklab, #0A84FF 35%, rgba(0,0,0,.08)); }
  :host(.edl) .edcl .rv { background: rgba(118,118,128,.14); }
  :host(.glass.gd) .er1 .edx, :host(.glass.gd) .eur { background: rgba(118,118,128,.14); }
  :host(.glass.gd) .edsr { background: rgba(118,118,128,.14); color: rgba(60,60,67,.6); }
  :host(.glass.gd) .edsr input { color: #000; }
  :host(.glass) .t:not(.on), :host(.glass) .sc:not(.on) { background: rgba(0,0,0,.4); -webkit-backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); box-shadow: inset 0 1px 0 -.5px rgba(255,255,255,.1), 0 2px 8px rgba(0,0,0,.1); }
  :host(.glass.gd) .t:not(.on), :host(.glass.gd) .sc:not(.on) { background: rgba(255,255,255,.42); }
  :host(.glass) .t.on { box-shadow: 0 2px 10px rgba(0,0,0,.16), 0 0 3px rgba(0,0,0,.08); }
  :host(.glass) .t.hid, :host(.glass) .t.hid.on { background: rgba(0,0,0,.26); box-shadow: inset 0 0 0 .5px rgba(255,255,255,.14); }
  :host(.glass) .t.hid.on b { color: rgba(255,255,255,.98); }
  :host(.glass) .t.hid.on .tx > span { color: rgba(255,255,255,.56); }
  :host(.glass) .t.hid.on .ic { background: rgba(0,0,0,.2); color: #fff; }
  :host(.mini) .t.hid.on.on { background: var(--hv-off, rgba(120,120,128,.3)); }
  :host(.mini.lt.mgd) .t:not(.on):not(.hid), :host(.mini.lt.mgd) .sc:not(.on) { background: color-mix(in oklab, color-mix(in oklab, var(--hv-bg, #6e6a60) 22%, rgb(16 17 22)) 44%, transparent); -webkit-backdrop-filter: blur(22px) saturate(1.2); backdrop-filter: blur(22px) saturate(1.2); }
  :host(.mini.lt.mgd) .t:not(.on):not(.hid) b, :host(.mini.lt.mgd) .sc:not(.on) { color: rgba(255,255,255,.96); }
  :host(.mini.lt.mgd) .t:not(.on):not(.hid) .tx > span { color: rgba(255,255,255,.62); }
  :host(.mini.lt.mgd) .t:not(.on):not(.hid) .ic { color: #fff; background: rgba(0,0,0,.2); }
  :host(.mini) .t.hid.on b, :host(.mini) .t.hid.on .tx > span { color: inherit; }
  :host(.glass) .t:not(.on) .ic { background: rgba(0,0,0,.2); color: #fff; }
  :host(.glass.gd) .t:not(.on) .ic { background: rgba(0,0,0,.08); color: rgba(0,0,0,.55); }
  :host(.glass:not(.gd)) .t:not(.on) .ic:not(.num):not(.pic) { color: var(--co, var(--c, #fff)); }
  :host(.glass.night) .t[data-d="media_player"]:not(.on) .ic:not(.num):not(.pic), :host(.glass:not(.gd)) .t[data-d="media_player"]:not(.on) .ic:not(.num):not(.pic) { color: rgba(255,255,255,.95); }
  :host(.glass) .t:not(.on) b { color: rgba(255,255,255,.98); }
  :host(.glass) .t:not(.on) .tx > span { color: rgba(255,255,255,.56); }
  :host(.glass.gd) .t:not(.on) b { color: rgba(0,0,0,.85); }
  :host(.glass.gd) .t:not(.on) .tx > span { color: rgba(0,0,0,.55); }
  :host(.glass) .sc:not(.on) { color: rgba(255,255,255,.9); }
  :host(.glass.gd) .sc:not(.on) { color: rgba(0,0,0,.85); }
  :host(.glass) .chip:not(.on) { background: rgba(0,0,0,.4); -webkit-backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); box-shadow: inset 0 1px 0 -.5px rgba(255,255,255,.1), 0 2px 8px rgba(0,0,0,.1); }
  :host(.glass.gd) .chip:not(.on) { background: rgba(255,255,255,.95); }
  :host(.glass.gd) .chip span { color: rgba(0,0,0,.58); }
  :host(.glass.gd) .chip b { color: #111; }
  :host(.glass) .chip:not(.on) i { background: var(--c, #fff); }
  :host(.glass:not(.tab):not(.ph):not(.cat):not(.fd)) .bdl.bdl::before { background-image: linear-gradient(rgba(55,55,55,var(--gdim,.5)), rgba(55,55,55,var(--gdim,.5))), var(--gpg, var(--gph, none)); filter: saturate(1.02) brightness(.985); }
  :host(.glass.gd:not(.tab):not(.ph):not(.cat):not(.fd)) .bdl.bdl::before { background-image: linear-gradient(rgba(251,248,242,.48) 0%, rgba(251,248,242,.40) 40%, rgba(251,248,242,.51) 75%, rgba(251,248,242,.63) 100%), var(--gpg, var(--gph, none)); }
  :host(.glass.focus.fd:not(.cat)) .bdl.bdl::before { background-image: linear-gradient(rgba(90,90,90,.3), rgba(90,90,90,.3)), var(--gpg, var(--gph, none)); filter: saturate(1.15) brightness(.985); }
  :host(.glass) .np { background: rgba(0,0,0,.1); --np1: transparent; -webkit-backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); backdrop-filter: blur(22px) saturate(calc(1.2 + var(--nbk, 0) * .002)); }
  :host(.glass) .np { border-radius: 26px; overflow: hidden; isolation: isolate; box-shadow: inset 0 .5px 0 rgba(255,255,255,.34), inset 0 0 0 .5px rgba(255,255,255,.1), inset 0 -.5px 0 rgba(255,255,255,.1); }
  :host(.glass) .np::before { content: ""; display: block; position: absolute; inset: -56px -118px; z-index: -1; border-radius: 0; background: var(--npa, none) 50% 50% / cover no-repeat; filter: blur(52px) saturate(1.5); opacity: .3; pointer-events: none; }
  :host(.glass) .np::after { content: ""; display: block; position: absolute; inset: 0; z-index: -1; border-radius: 0; background: linear-gradient(105deg, rgba(0,0,0,.23) 0%, rgba(0,0,0,.086) 62%, rgba(0,0,0,.165) 100%); pointer-events: none; }
  :host(.glass) .np .ctl { left: 138px; right: 16px; justify-content: center; }
  :host(.glass) .np { background: rgba(0,0,0,.4); box-shadow: inset 0 1px 0 -.5px rgba(255,255,255,.1), 0 2px 8px rgba(0,0,0,.1); }
  :host(.glass) .np::before, :host(.glass) .np::after { display: none; }
  :host(.focus:not(.ph)) .fnp { width: auto; }
  :host(.focus:not(.ph)) .fnp .nps { flex-direction: row; flex-wrap: wrap; gap: 12px; }
  :host(.focus:not(.ph)) .fnp .np { width: 352px; height: 112px; min-height: 0; padding: 12px; border-radius: 26px; display: flex; align-items: center; gap: 14px; box-sizing: border-box; }
  :host(.focus:not(.ph)) .fnp .np .art { width: 88px; height: 88px; border-radius: 14px; flex: none; background-size: cover; }
  :host(.focus:not(.ph)) .fnp .np .meta { flex: 1; min-width: 0; padding-top: 0; }
  :host(.focus:not(.ph)) .fnp .np .meta b { font-size: 17px; line-height: 20px; }
  :host(.focus:not(.ph)) .fnp .np .meta > span { font-size: 15px; line-height: 18px; margin-top: 2px; }
  :host(.focus:not(.ph)) .fnp .np .trk { margin-top: 12px; }
  :host(.focus:not(.ph)) .fnp .np .ctl { position: static; display: flex; gap: 6px; align-items: center; padding-right: 4px; }
  :host(.focus:not(.ph)) .fnp .np .ctl [data-a="prev"] { display: none; }
  :host(.focus:not(.ph)) .fnp .np .tm { display: none; }
  :host(.focus.tab) .fnp .np { width: 312px; height: 96px; padding: 10px; gap: 12px; }
  :host(.focus.tab) .fnp .np .art { width: 76px; height: 76px; border-radius: 12px; }
  :host(.focus.tab) .fnp .np .meta b { font-size: 15px; line-height: 18px; }
  :host(.focus.tab) .fnp .np .meta > span { font-size: 14px; line-height: 17px; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np { width: 352px; height: 112px; min-height: 0; padding: 12px; border-radius: 26px; display: flex; align-items: center; gap: 14px; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .art { width: 88px; height: 88px; border-radius: 14px; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .meta { padding-top: 0; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .meta b { font-size: 17px; line-height: 20px; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .meta > span { font-size: 15px; line-height: 18px; margin-top: 2px; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .trk { margin-top: 12px; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .ctl { position: static; display: flex; gap: 6px; align-items: center; padding-right: 4px; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .ctl [data-a="prev"] { display: none; }
  :host(:not(.focus):not(.ph)) .main:not(.fx) .np .tm { display: none; }
  :host(.tab:not(.focus)) .main:not(.fx) .np { width: 312px; height: 96px; padding: 10px; gap: 12px; }
  :host(.tab:not(.focus)) .main:not(.fx) .np .art { width: 76px; height: 76px; border-radius: 12px; }
  :host(.tab:not(.focus)) .main:not(.fx) .np .meta b { font-size: 15px; line-height: 18px; }
  :host(.tab:not(.focus)) .main:not(.fx) .np .meta > span { font-size: 14px; line-height: 17px; }
  .main.fx .frow.fsl:not(.fgs) { display: flex; align-items: flex-end; gap: 18px; }
  .main.fx .frow.fsl:not(.fgs) > * { flex: none; }
  .main.fx .frow > .fslot { flex: none; align-self: flex-end; }
  :host .main.fx .frow > .fslot > .fnp.fsec.fsec.fsec.fsec { position: relative; top: auto; left: auto; right: auto; z-index: auto; }
  .fnp.fsec.fsec.fsec.fsec { right: auto; width: max-content; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .ctl.ctl svg { fill: #fff; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np { color: #fff; width: var(--fcw); height: var(--fsz); padding: 0; display: block; border-radius: 26px; overflow: hidden; isolation: isolate; transition: --np1 .52s cubic-bezier(.4,0,.2,1); background: rgba(40,40,46,.55); }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np::before { display: none; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np:not(.npw):has(> .art[style*="url("]) { background: transparent; -webkit-backdrop-filter: none; backdrop-filter: none; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np:not(.npw):has(> .art[style*="url("]) { box-shadow: 0 2px 8px rgba(0,0,0,.1); }
  :host(.focus:not(.ph)) .fnp.fsec .np .face { position: absolute; left: 0; top: 0; width: 100%; height: 100%; z-index: 1; display: block; pointer-events: none; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np.hasface > .art, :host(.focus:not(.ph)) .fnp.fsec .np.np.np.hasface > .fz { visibility: hidden; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np.hasface::after { content: none !important; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np::after { content: ""; display: block; position: absolute; inset: 0; width: auto; z-index: 2; border-radius: 0; filter: none; opacity: 1; pointer-events: none; background: linear-gradient(to top, color-mix(in srgb, var(--np1) 88%, transparent) 0%, color-mix(in srgb, var(--np1) 70%, transparent) 28%, color-mix(in srgb, var(--np1) 36%, transparent) 50%, transparent 74%); }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .art.art { position: absolute; inset: -5%; width: auto; height: auto; border-radius: 0; background-size: cover; background-position: center; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .meta.meta { position: absolute; z-index: 4; left: 15px; right: 15px; bottom: 15px; padding: 0; text-shadow: 0 1px 6px rgba(0,0,0,.25); }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .meta.meta b { font-size: 19px; font-weight: 550; letter-spacing: -0.18px; line-height: 1.15; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .meta.meta > span { margin-top: 0; font-size: 16px; font-weight: 400; line-height: 1.15; letter-spacing: -0.006em; color: rgba(255,255,255,.72); }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .meta.meta > :is(b, span) { padding: 6px 10px; margin-left: -10px; margin-right: -10px; margin-bottom: -6px; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .meta.meta > b { margin-top: -6px; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .meta.meta > span { margin-top: -12px; }
  :host(.focus.tab) .fnp.fsec .np.np .meta.meta { left: 12px; right: 12px; bottom: 12px; }
  :host(.focus.tab) .fnp.fsec .np.np .meta.meta b { font-size: 15px; letter-spacing: normal; line-height: 17.25px; }
  :host(.focus.tab) .fnp.fsec .np.np .meta.meta > span { font-size: 14px; line-height: 16.1px; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .trk { display: none !important; }
  :host(.focus:not(.ph)) .fnp.fsec .np .fz { position: absolute; z-index: 1; display: block; pointer-events: none; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np.np:not(:has(> .fz:not([hidden]))):not(:has(> .artx))::after { background: linear-gradient(to top, rgba(0,0,0,.6), rgba(0,0,0,.28) 34%, transparent 62%); }
  :host(.focus:not(.ph)) .fnp.fsec .np .fz[hidden] { display: none; }
  :host(.focus:not(.ph)) .fnp.fsec .np .fz canvas { display: block; width: 100%; height: 100%; }
  :host(.focus:not(.ph)) .fnp.fsec .np.np .ctl.ctl { position: absolute; z-index: 4; top: 13px; left: 15px; right: auto; display: flex; padding: 0; }
  :host(.focus.tab) .fnp.fsec .np.np .ctl.ctl { top: 10px; left: 12px; }
  :host(.focus:not(.ph)) .fnp.fsec .np .ctl [data-a="prev"], :host(.focus:not(.ph)) .fnp.fsec .np .ctl [data-a="next"] { display: none; }
  :host(.focus:not(.ph)) .fnp.fsec .np .ctl [data-a="toggle"] { position: relative; width: calc(var(--fsz) * 0.22); height: calc(var(--fsz) * 0.22); border-radius: 50%; background: rgba(0,0,0,.18); -webkit-backdrop-filter: blur(12px) saturate(1.3); backdrop-filter: blur(12px) saturate(1.3); }
  :host(.focus:not(.ph)) .fnp.fsec .np .ctl [data-a="toggle"] svg { height: calc(var(--fsz) * 0.088) !important; }
  :host(.focus:not(.ph)) .fnp.fsec .np .ctl [data-a="toggle"]::before { content: ""; position: absolute; inset: 0; border-radius: 50%; pointer-events: none; background: conic-gradient(#fff calc(var(--npp, 0) * 1turn), rgba(255,255,255,.3) 0); -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px)); mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px)); }
  :host(.focus:not(.ph)) .fnp.fsec .np.nod .ctl [data-a="toggle"]::before { display: none; }
  :host(.tab.focus) .hdr .wx { position: absolute; right: calc(114px + var(--asw, 0px)); top: 46px; display: flex; align-items: center; gap: 7px; width: max-content; }
  :host(.tab.focus) .hdr .wx > span { display: block; }
  :host(.tab.focus) .hdr .wx em { display: none; }
  :host(.tab.focus) .hdr .wx b { font-size: 18px; font-weight: 500; line-height: 21px; }
  :host(.tab.focus) .hdr .wx img { width: calc(var(--ww, 30) * .8px); height: calc(var(--wh, 30) * .8px); margin: calc((var(--wh, 30) * .8px - 22px) / -2) 0; }
  .t .rsz { position: absolute; right: -6px; top: -7px; z-index: 2; width: 25px; height: 25px; border-radius: 50%; display: grid; place-items: center; color: rgba(60,60,67,.82); background: rgba(246,240,232,.8); -webkit-backdrop-filter: blur(12px) saturate(1.6); backdrop-filter: blur(12px) saturate(1.6); box-shadow: 0 1px 4px rgba(0,0,0,.22), inset 0 0 0 .5px rgba(255,255,255,.6); cursor: pointer; opacity: 0; scale: .7; pointer-events: none; transition: opacity .2s ease, scale .32s cubic-bezier(.32,.72,0,1); }
  .t.sel .rsz { opacity: 1; scale: 1; pointer-events: auto; }
  .t .rsz::before { content: ""; position: absolute; inset: -10px; }
  .t .rsz svg { width: 12px; height: 12px; }
  :host(.edit) .t.sel { box-shadow: none; }
  .ghost .rsz { display: none; }
  :host(.ph) .t .rm { display: none; }
  :host(.ph) .grid { grid-auto-flow: row dense; }
  :host(.ph) .t.big { grid-row: span 2; height: auto; flex-direction: column; align-items: flex-start; justify-content: space-between; padding: 12px 12px 13px; }
  :host(:not(.ph)) .main:not(.fx) .grid { grid-auto-flow: row dense; }
  :host(:not(.ph)) .main:not(.fx) .grid .t.big { grid-row: span 2; height: auto; flex-direction: column; align-items: flex-start; justify-content: space-between; padding: 12px 8px 12px; }
  :host(.tab) .main:not(.fx) .grid .t.big { padding: 17px 10px 16px; }
  :host(:not(.ph)) .main:not(.fx) .grid .t.big .tx { align-self: stretch; }
  :host(.ph) .t.big .tx { align-self: stretch; }
  :host(.tss) .grid > .t[data-e] { animation-play-state: paused; }
  .tshd { position: fixed; inset: 0; z-index: 56; background: rgba(0,0,0,.3); opacity: 0; transition: opacity .32s ease; }
  .tshd.in { opacity: 1; }
  .tsh { position: fixed; z-index: 57; left: 0; right: 0; bottom: 0; max-height: calc(100% - var(--sat, env(safe-area-inset-top, 0px)) - 10px); display: flex; flex-direction: column; border-radius: 30px 30px 0 0; color: #fff; font-size: 17px; --edp: color-mix(in oklab, var(--hvbg) 45%, rgb(28 29 30)); --edc: color-mix(in oklab, var(--hvbg) 45%, rgb(60 61 62)); background: var(--edp); box-shadow: 0 -10px 40px rgba(0,0,0,.25); transform: translateY(100%); transition: transform .46s cubic-bezier(.32,.72,0,1); }
  :host(.glass) .tsh { --edp: #262628; --edc: #38383b; }
  .tsh.in { transform: none; }
  :host(:not(.ph)) .tsh { left: 50%; right: auto; bottom: auto; top: 50%; width: min(420px, calc(100vw - 32px)); max-height: min(82vh, 760px); border-radius: 30px; opacity: 0; transform: translate(-50%, -47%) scale(.96); transition: transform .38s cubic-bezier(.32,.72,0,1), opacity .2s ease; box-shadow: 0 24px 70px rgba(0,0,0,.35); }
  :host(:not(.ph)) .tsh.in { opacity: 1; transform: translate(-50%, -50%); }
  :host(:not(.ph)) .tsh .grab { display: none; }
  .tsh.drag { transition: none; }
  .tsh .grab { flex: none; width: 36px; height: 5px; border-radius: 3px; background: rgba(255,255,255,.35); margin: 7px auto 0; }
  .tsh-h { flex: none; display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; gap: 8px; height: 52px; padding: 0 16px; touch-action: none; }
  .tsh-t { font-size: 17px; font-weight: 600; letter-spacing: -.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 56vw; text-align: center; }
  .tsh .tsh-hx { display: flex; height: auto; min-height: 52px; padding: 14px 16px 12px 20px; gap: 12px; }
  .tsh .tsh-hx .tsl:empty { display: none; }
  .tsh .tsh-hx .tshi { flex: none; width: 26px; height: 26px; background: var(--c, #00c3d0); -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .tsh .tsh-hx .tshtx { flex: 1; min-width: 0; display: grid; }
  .tsh .tsh-hx .tsh-t { text-align: left; max-width: none; font-size: 17px; }
  .tsh .tsh-hx .tshs { font-size: 15px; font-weight: 600; opacity: .6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tsh .tsh-hx .tshs:empty { display: none; }
  .tsh .tsh-hx .tsl:not(:empty) ~ .tshi, .tsh .tsh-hx .tsl:not(:empty) ~ .tshtx .tshs { display: none; }
  .tsh .tsh-hx .tsl:not(:empty) ~ .tshtx .tsh-t { text-align: center; }
  .tsh .tsxb { all: unset; flex: none; box-sizing: border-box; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; color: inherit; background: rgba(127,127,127,.24); }
  .tsh .tsnc .tsnr { min-height: 66px; padding: 10px 16px 10px 10px; gap: 14px; }
  .tsh .tsnc .tsnr .tsic { width: 46px; height: 46px; margin: 0; border-radius: 13px; }
  .tsh .tsnc .tsnr .tsic i { width: 28px; height: 28px; }
  .tsh .tsnc input.tsn { text-align: left; color: inherit; font-weight: 600; }
  .tsh .tsnc input.tsn:placeholder-shown + .tsclr { visibility: hidden; }
  .tsh .tsclr { all: unset; flex: none; width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; background: rgba(127,127,127,.32); color: inherit; opacity: .8; }
  .tsh div.tsrm { cursor: default; }
  .tsh .tsnc .tsnr .tsic.fix { box-shadow: none; cursor: default; }
  .tsh .tsic.fix > i, .tsh.icfix .tsh-hx .tshi { display: none; }
  .tsh .tsicx { pointer-events: none; margin: 0 !important; }
  .tsh .tshicx { flex: none; pointer-events: none; margin: 0 !important; transform: scale(.68); transform-origin: center; }
  .tsh .tsh-hx .tsl:not(:empty) ~ .tshicx { display: none !important; }
  .tsh .tsroom { color: var(--hemma-color-orange, #FF9230); }
  :host(.pe) .tsh { height: calc(100% - var(--sat, env(safe-area-inset-top, 0px)) - 10px); }
  :host(.mini) .tsh { --edp: color-mix(in oklab, var(--hvbg) 12%, #1c1c1e); --edc: color-mix(in oklab, var(--hvbg) 12%, #2c2c2e); }
  :host(.glass) .tsh { --edp: #1c1c1e; --edc: #2c2c2e; }
  :host(:not(.night)) .tsh { --edp: #f2f2f7; --edc: #fff; color: #000; }
  :host(.mini:not(.night)) .tsh { --edp: color-mix(in oklab, var(--hvbg) 8%, #f2f2f7); --edc: color-mix(in oklab, var(--hvbg) 4%, #fff); }
  :host(:not(.night)) .tsh .grab { background: rgba(60,60,67,.3); }
  :host(:not(.night)) .tsh .tr + .tr::before { background: rgba(60,60,67,.18); }
  :host(:not(.night)) .tsh .tr em, :host(:not(.night)) .tsh .tr input, :host(:not(.night)) .tsh .tr input::placeholder { color: rgba(60,60,67,.6); }
  :host(:not(.night)) .tsh .tsnc input.tsn { color: #000; }
  .tsh .tr em.tsroom, :host(:not(.night)) .tsh .tr em.tsroom { color: var(--hemma-color-orange, #FF9230); }
  :host(:not(.night)) .tsh .tr .chv { color: rgba(60,60,67,.3); }
  :host(:not(.night)) .tsh .tgf { color: rgba(60,60,67,.6); }
  :host(:not(.night)) .tsh .tsw:not(.on) { background: rgba(120,120,128,.16); }
  :host(:not(.night)) .tsh .tsxb { background: #fff; color: #000; box-shadow: 0 1px 4px rgba(0,0,0,.12); }
  :host(:not(.night)) .tsh .tsbk { color: var(--hemma-color-orange, #FF9230); }
  :host(:not(.night)) .tsh .tpk .tsq { background: rgba(118,118,128,.12); }
  :host(:not(.night)) .icp { color: #000; }
  .tsdone { all: unset; justify-self: end; height: 44px; padding: 0 4px; font-size: 17px; font-weight: 600; color: var(--hemma-color-orange, #FF9230); cursor: pointer; }
  .tsb { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 16px calc(28px + env(safe-area-inset-bottom, 0px)); }
  .tsnr .tsic { all: unset; flex: none; width: 44px; height: 44px; margin: 0 12px 0 -4px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; box-shadow: inset 0 0 0 1.5px var(--hemma-color-orange, #FF9230); }
  .tsnr .tsic i { width: 26px; height: 26px; background: var(--c, #00c3d0); -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .tsnr .tsic:focus-visible { outline: 2px solid rgba(255,255,255,.6); outline-offset: 2px; }
  .icp { position: fixed; z-index: 59; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 -10px 40px rgba(0,0,0,.3); }
  .icp .icph { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 8px; }
  .icp .icph b { font-size: 17px; font-weight: 600; }
  .icp .icx, .icp .icok { all: unset; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; background: rgba(127,127,127,.22); }
  .icp .icok { background: var(--hemma-color-orange, #FF9230); }
  .icp .icg { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 10px 18px calc(24px + var(--sab, env(safe-area-inset-bottom, 0px))); display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 12px; align-content: start; }
  .icp .icg h4 { grid-column: 1 / -1; margin: 16px 4px 0; font-size: 13px; font-weight: 600; opacity: .6; text-transform: uppercase; letter-spacing: .04em; }
  .icp .icg button { all: unset; aspect-ratio: 1; border-radius: 18px; display: grid; place-items: center; cursor: pointer; box-shadow: inset 0 0 0 2px transparent; transition: box-shadow .15s ease; }
  .icp .icg button.sel { box-shadow: inset 0 0 0 2px var(--hemma-color-orange, #FF9230); }
  .icp .icg button i { width: 34px; height: 34px; background: var(--c); -webkit-mask: var(--i) center/contain no-repeat; mask: var(--i) center/contain no-repeat; }
  .enpark { position: absolute; left: -10000px; top: 0; width: 1250px; visibility: hidden; pointer-events: none; contain: layout paint; }
  i.sfx, i.sfc { display: block; flex: none; background: currentColor; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 15.4919 15.5008'%3E%3Cpath d='M14.0014 0.270525L0.25774 14.0121C-0.069664 14.3395-0.0800148 14.9113 0.25774 15.2491C0.603734 15.5847 1.16518 15.5847 1.50294 15.2491L15.2363 1.51572C15.5719 1.17797 15.5823 0.606169 15.2363 0.270525C14.8882-0.0568789 14.3371-0.0672297 14.0014 0.270525ZM15.2363 14.0121L1.50294 0.270525C1.16518-0.0568789 0.593384-0.0672297 0.25774 0.270525C-0.069664 0.616519-0.069664 1.17797 0.25774 1.51572L14.0014 15.2491C14.3267 15.5847 14.8985 15.5847 15.2363 15.2491C15.5719 14.901 15.5719 14.3395 15.2363 14.0121Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 15.4919 15.5008'%3E%3Cpath d='M14.0014 0.270525L0.25774 14.0121C-0.069664 14.3395-0.0800148 14.9113 0.25774 15.2491C0.603734 15.5847 1.16518 15.5847 1.50294 15.2491L15.2363 1.51572C15.5719 1.17797 15.5823 0.606169 15.2363 0.270525C14.8882-0.0568789 14.3371-0.0672297 14.0014 0.270525ZM15.2363 14.0121L1.50294 0.270525C1.16518-0.0568789 0.593384-0.0672297 0.25774 0.270525C-0.069664 0.616519-0.069664 1.17797 0.25774 1.51572L14.0014 15.2491C14.3267 15.5847 14.8985 15.5847 15.2363 15.2491C15.5719 14.901 15.5719 14.3395 15.2363 14.0121Z'/%3E%3C/svg%3E") center / contain no-repeat; width: 16.5px; height: 16.5px; }
  i.sfc { -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16.8217 17.2244'%3E%3Cpath d='M6.36795 17.2244C6.7864 17.2244 7.11572 17.0422 7.35187 16.6797L16.5731 2.16239C16.7575 1.8785 16.8217 1.65481 16.8217 1.43111C16.8217 0.900714 16.4715 0.540148 15.9307 0.540148C15.5433 0.540148 15.3258 0.670687 15.0917 1.04562L6.32444 15.0114L1.7756 9.05286C1.52909 8.71933 1.29082 8.57844 0.932367 8.57844C0.389508 8.57844 0 8.9576 0 9.49835C0 9.72626 0.097377 9.97488 0.28389 10.2131L5.34665 16.659C5.64913 17.0464 5.94739 17.2244 6.36795 17.2244Z'/%3E%3C/svg%3E"); mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16.8217 17.2244'%3E%3Cpath d='M6.36795 17.2244C6.7864 17.2244 7.11572 17.0422 7.35187 16.6797L16.5731 2.16239C16.7575 1.8785 16.8217 1.65481 16.8217 1.43111C16.8217 0.900714 16.4715 0.540148 15.9307 0.540148C15.5433 0.540148 15.3258 0.670687 15.0917 1.04562L6.32444 15.0114L1.7756 9.05286C1.52909 8.71933 1.29082 8.57844 0.932367 8.57844C0.389508 8.57844 0 8.9576 0 9.49835C0 9.72626 0.097377 9.97488 0.28389 10.2131L5.34665 16.659C5.64913 17.0464 5.94739 17.2244 6.36795 17.2244Z'/%3E%3C/svg%3E"); width: 18px; height: 18.4px; color: #fff; }
  i.sfi { display: block; flex: none; background: currentColor; width: 18px; height: 18px; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18.4448 18.2428'%3E%3Cpath d='M0 6.57435C0 6.81262 0.097377 7.03843 0.292131 7.22283L6.02707 12.8648C6.20113 13.0264 6.44552 13.1341 6.6652 13.1341C7.18525 13.1341 7.523 12.7757 7.523 12.2702C7.523 12.0195 7.44633 11.8205 7.28473 11.6693L4.4742 8.92294L1.71982 6.57435L4.4742 4.21542L7.28473 1.47734C7.44633 1.31574 7.523 1.12923 7.523 0.878503C7.523 0.373027 7.18525 0.0124609 6.6652 0.0124609C6.44552 0.0124609 6.20113 0.120189 6.02707 0.28389L0.292131 5.92588C0.097377 6.11028 0 6.33398 0 6.57435ZM8.4857 17.3664C8.4857 17.843 8.83169 18.2428 9.37033 18.2428L11.6217 18.2428C15.9925 18.2428 18.4448 15.7413 18.4448 12.0107C18.4448 8.26984 15.9304 5.69796 11.4686 5.69796L4.91717 5.69796L1.68013 5.84709C1.28027 5.86779 0.952868 6.17238 0.952868 6.57435C0.952868 6.97421 1.28027 7.28091 1.68013 7.30162L4.91717 7.44864L11.6175 7.44864C14.9442 7.44864 16.7045 9.27888 16.7045 11.9093C16.7045 14.5377 14.9442 16.49 11.6175 16.49L9.36822 16.49C8.82958 16.49 8.4857 16.8899 8.4857 17.3664Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18.4448 18.2428'%3E%3Cpath d='M0 6.57435C0 6.81262 0.097377 7.03843 0.292131 7.22283L6.02707 12.8648C6.20113 13.0264 6.44552 13.1341 6.6652 13.1341C7.18525 13.1341 7.523 12.7757 7.523 12.2702C7.523 12.0195 7.44633 11.8205 7.28473 11.6693L4.4742 8.92294L1.71982 6.57435L4.4742 4.21542L7.28473 1.47734C7.44633 1.31574 7.523 1.12923 7.523 0.878503C7.523 0.373027 7.18525 0.0124609 6.6652 0.0124609C6.44552 0.0124609 6.20113 0.120189 6.02707 0.28389L0.292131 5.92588C0.097377 6.11028 0 6.33398 0 6.57435ZM8.4857 17.3664C8.4857 17.843 8.83169 18.2428 9.37033 18.2428L11.6217 18.2428C15.9925 18.2428 18.4448 15.7413 18.4448 12.0107C18.4448 8.26984 15.9304 5.69796 11.4686 5.69796L4.91717 5.69796L1.68013 5.84709C1.28027 5.86779 0.952868 6.17238 0.952868 6.57435C0.952868 6.97421 1.28027 7.28091 1.68013 7.30162L4.91717 7.44864L11.6175 7.44864C14.9442 7.44864 16.7045 9.27888 16.7045 11.9093C16.7045 14.5377 14.9442 16.49 11.6175 16.49L9.36822 16.49C8.82958 16.49 8.4857 16.8899 8.4857 17.3664Z'/%3E%3C/svg%3E") center / contain no-repeat; }
  i.sfi.sfr { -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18.4448 18.2428'%3E%3Cpath d='M18.4448 6.57435C18.4448 6.33398 18.3578 6.11028 18.163 5.92588L12.4177 0.28389C12.254 0.120189 11.9993 0.0124609 11.79 0.0124609C11.2699 0.0124609 10.9218 0.373027 10.9218 0.878503C10.9218 1.12923 11.0088 1.31574 11.1601 1.47734L13.9706 4.21542L16.7353 6.57435L13.9706 8.92294L11.1601 11.6693C11.0088 11.8205 10.9218 12.0195 10.9218 12.2702C10.9218 12.7757 11.2699 13.1341 11.79 13.1341C11.9993 13.1341 12.254 13.0264 12.4177 12.8648L18.163 7.22283C18.3578 7.03843 18.4448 6.81262 18.4448 6.57435ZM9.96946 17.3664C9.96946 16.8899 9.61522 16.49 9.07658 16.49L6.8273 16.49C3.50063 16.49 1.74032 14.5377 1.74032 11.9093C1.74032 9.27888 3.50063 7.44864 6.8273 7.44864L13.538 7.44864L16.7647 7.30162C17.1749 7.28091 17.4919 6.97421 17.4919 6.57435C17.4919 6.17238 17.1749 5.86779 16.7647 5.84709L13.538 5.69796L6.98658 5.69796C2.52475 5.69796 0 8.26984 0 12.0107C0 15.7413 2.45229 18.2428 6.82308 18.2428L9.07447 18.2428C9.61311 18.2428 9.96946 17.843 9.96946 17.3664Z'/%3E%3C/svg%3E"); mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18.4448 18.2428'%3E%3Cpath d='M18.4448 6.57435C18.4448 6.33398 18.3578 6.11028 18.163 5.92588L12.4177 0.28389C12.254 0.120189 11.9993 0.0124609 11.79 0.0124609C11.2699 0.0124609 10.9218 0.373027 10.9218 0.878503C10.9218 1.12923 11.0088 1.31574 11.1601 1.47734L13.9706 4.21542L16.7353 6.57435L13.9706 8.92294L11.1601 11.6693C11.0088 11.8205 10.9218 12.0195 10.9218 12.2702C10.9218 12.7757 11.2699 13.1341 11.79 13.1341C11.9993 13.1341 12.254 13.0264 12.4177 12.8648L18.163 7.22283C18.3578 7.03843 18.4448 6.81262 18.4448 6.57435ZM9.96946 17.3664C9.96946 16.8899 9.61522 16.49 9.07658 16.49L6.8273 16.49C3.50063 16.49 1.74032 14.5377 1.74032 11.9093C1.74032 9.27888 3.50063 7.44864 6.8273 7.44864L13.538 7.44864L16.7647 7.30162C17.1749 7.28091 17.4919 6.97421 17.4919 6.57435C17.4919 6.17238 17.1749 5.86779 16.7647 5.84709L13.538 5.69796L6.98658 5.69796C2.52475 5.69796 0 8.26984 0 12.0107C0 15.7413 2.45229 18.2428 6.82308 18.2428L9.07447 18.2428C9.61311 18.2428 9.96946 17.843 9.96946 17.3664Z'/%3E%3C/svg%3E"); }
  i.sfi.sfh { -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 23.704 19.9218'%3E%3Cpath d='M0.692793 8.06776C-0.00994798 8.06776-0.186311 8.54871 0.201487 9.09408L2.38577 12.2024C2.70302 12.6483 3.17574 12.6483 3.48264 12.2024L5.66692 9.08584C6.04437 8.54871 5.86801 8.06776 5.17562 8.06776ZM21.8119 9.95469C21.8119 4.45408 17.3474 0 11.8468 0C6.35659 0 1.90251 4.44373 1.89215 9.96715C1.90251 10.4168 2.27342 10.7835 2.7189 10.7835C3.17263 10.7835 3.55389 10.4065 3.55389 9.9568C3.55389 5.36575 7.2579 1.6535 11.8468 1.6535C16.4358 1.6535 20.148 5.36575 20.148 9.95469C20.148 14.5436 16.4358 18.2559 11.8468 18.2559C9.06625 18.2559 6.62441 16.8838 5.14136 14.8152C4.83888 14.4132 4.37059 14.293 3.96651 14.5395C3.577 14.7778 3.45681 15.3413 3.79034 15.7682C5.60693 18.2802 8.51093 19.9094 11.8468 19.9094C17.3474 19.9094 21.8119 15.4553 21.8119 9.95469Z'/%3E%3Cpath d='M11.8468 4.23863C11.4073 4.23863 11.0507 4.59728 11.0507 5.04508L11.0507 10.563C11.0507 10.7997 11.1213 10.9926 11.2831 11.2186L13.6507 14.3338C13.9907 14.7776 14.4698 14.8479 14.876 14.5659C15.249 14.3089 15.2885 13.8197 14.9712 13.4008L11.7689 9.05286L12.6533 11.7849L12.6533 5.04508C12.6533 4.59728 12.2946 4.23863 11.8468 4.23863Z'/%3E%3C/svg%3E"); mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 23.704 19.9218'%3E%3Cpath d='M0.692793 8.06776C-0.00994798 8.06776-0.186311 8.54871 0.201487 9.09408L2.38577 12.2024C2.70302 12.6483 3.17574 12.6483 3.48264 12.2024L5.66692 9.08584C6.04437 8.54871 5.86801 8.06776 5.17562 8.06776ZM21.8119 9.95469C21.8119 4.45408 17.3474 0 11.8468 0C6.35659 0 1.90251 4.44373 1.89215 9.96715C1.90251 10.4168 2.27342 10.7835 2.7189 10.7835C3.17263 10.7835 3.55389 10.4065 3.55389 9.9568C3.55389 5.36575 7.2579 1.6535 11.8468 1.6535C16.4358 1.6535 20.148 5.36575 20.148 9.95469C20.148 14.5436 16.4358 18.2559 11.8468 18.2559C9.06625 18.2559 6.62441 16.8838 5.14136 14.8152C4.83888 14.4132 4.37059 14.293 3.96651 14.5395C3.577 14.7778 3.45681 15.3413 3.79034 15.7682C5.60693 18.2802 8.51093 19.9094 11.8468 19.9094C17.3474 19.9094 21.8119 15.4553 21.8119 9.95469Z'/%3E%3Cpath d='M11.8468 4.23863C11.4073 4.23863 11.0507 4.59728 11.0507 5.04508L11.0507 10.563C11.0507 10.7997 11.1213 10.9926 11.2831 11.2186L13.6507 14.3338C13.9907 14.7776 14.4698 14.8479 14.876 14.5659C15.249 14.3089 15.2885 13.8197 14.9712 13.4008L11.7689 9.05286L12.6533 11.7849L12.6533 5.04508C12.6533 4.59728 12.2946 4.23863 11.8468 4.23863Z'/%3E%3C/svg%3E"); width: 18px; height: 16px; }
  .tsprev { display: none; }
  .tsh .tsb > .tgp:first-of-type { margin-top: 4px; }
  .tsprev .t { animation: none !important; rotate: none; flex: none; }
  .tsprev .t.big { height: 140px; }
  .tgp { background: var(--edc); border-radius: 26px; overflow: hidden; }
  .tgp + .tgp, .tseg + .tgp { margin-top: 20px; }
  .tr { all: unset; box-sizing: border-box; position: relative; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; padding: 0 18px 0 20px; font-size: 17px; cursor: pointer; }
  .tr + .tr::before { content: ""; position: absolute; left: 20px; right: 0; top: 0; height: .5px; background: rgba(255,255,255,.14); }
  .tr > span { flex: none; }
  .tr em { flex: 1; min-width: 0; font-style: normal; text-align: right; color: rgba(235,235,245,.6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tr .chv { flex: none; width: 8px; height: 13px; margin-left: auto; color: rgba(235,235,245,.3); }
  .tr em + .chv { margin-left: 0; }
  .tr input { all: unset; flex: 1; min-width: 0; text-align: right; font-size: 17px; color: rgba(235,235,245,.6); cursor: text; }
  .tr input::placeholder { color: rgba(235,235,245,.6); }
  .tr input:focus { color: #fff; }
  .tr.red { justify-content: center; padding: 0 18px; color: #ff453a; }
  .tgt { margin: 24px 20px 8px; font-size: 15px; font-weight: 600; color: rgba(235,235,245,.6); }
  .tseg { display: grid; grid-template-columns: 1fr 1fr; padding: 2px; border-radius: 17px; background: rgba(118,118,128,.24); margin-left: auto; flex: none; width: 168px; }
  .tseg { position: relative; isolation: isolate; }
  .tseg > .knob { position: absolute; left: 0; z-index: 0; border-radius: 15px; background: rgba(255,255,255,.22); box-shadow: 0 1px 3px rgba(0,0,0,.18); pointer-events: none; }
  .tseg > .knob ~ button.on { background: transparent; box-shadow: none; }
  .tseg button { all: unset; position: relative; z-index: 1; height: 30px; border-radius: 15px; text-align: center; line-height: 30px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background-color .22s ease; }
  .tseg button.on { background: rgba(255,255,255,.22); box-shadow: 0 1px 3px rgba(0,0,0,.18); }
  .tsw { all: unset; flex: none; position: relative; width: 38px; height: 22px; margin-left: auto; border-radius: 15px; background: rgba(120,120,128,.32); cursor: pointer; transition: background-color .25s ease; }
  .tsw::after { content: ""; position: absolute; top: 2px; left: 2px; width: 22px; height: 18px; border-radius: 13px; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,.2); transition: left .3s cubic-bezier(.32,.72,0,1); }
  .tsw.on { background: #34c759; }
  .tsw.on::after { left: 14px; }
  @media (pointer: coarse) { .tsw { width: 50px; height: 30px; } .tsw::after { width: 32px; height: 26px; } .tsw.on::after { left: 16px; } }
`;

const WL_SEEN = "2.8.0";
const WL_HELLO = "M-3.8 222.0C58.6 194.0 133.4 118.0 154.6 54.0C166.4 18.0 162.8 0.0 149.8 0.0C130.8 0.0 114.6 34.0 103.8 70.0C87.0 126.0 66.0 196.0 48.0 256.0C64.8 200.0 103.2 152.0 132.2 152.0C157.2 152.0 155.2 172.0 147.6 194.0C143.0 206.0 139.2 212.0 135.6 224.0C129.6 244.0 136.0 256.0 152.0 256.0C184.0 256.0 253.2 212.0 262.2 182.0C268.2 162.0 259.2 152.0 245.2 152.0C221.2 152.0 200.0 176.0 191.0 206.0C182.0 236.0 194.0 256.0 220.0 256.0C253.0 256.0 341.4 138.0 368.0 56.0C380.4 18.0 376.8 0.0 363.8 0.0C344.8 0.0 328.6 34.0 317.8 70.0C304.0 116.0 289.6 164.0 275.8 210.0C266.8 240.0 272.0 256.0 292.0 256.0C325.0 256.0 413.4 138.0 440.0 56.0C452.4 18.0 448.8 0.0 435.8 0.0C416.8 0.0 400.6 34.0 389.8 70.0C376.0 116.0 361.6 164.0 347.8 210.0C338.8 240.0 344.0 256.0 364.0 256.0C392.0 256.0 414.6 234.0 431.0 206.0C449.2 172.0 473.2 152.0 497.2 152.0C465.2 152.0 438.0 176.0 429.0 206.0C420.0 236.0 434.0 256.0 461.0 256.0C490.0 256.0 517.2 232.0 526.5 201.0C535.8 170.0 521.2 152.0 497.2 152.0C475.2 152.0 469.4 178.0 494.5 181.0C525.6 184.0 565.2 172.0 597.8 150.0";
const WL_CSS = `
.wl.nw .wl-art{background:radial-gradient(circle at 12% 0,#c79d51,transparent 62%),radial-gradient(circle at 92% 110%,#6b3b5a,transparent 72%),radial-gradient(circle at 90% -10%,#e39a6f,transparent 55%),#bb644c}
.wl.nw:not(.ph) .wl-art{height:min(300px,38vh)}
.wl.nw .wl-tx :is(h2,p){text-wrap:balance}
.wl-tx small{font-size:14px;line-height:1.2;font-weight:600;color:#6b6e75}
.wl.hl .wl-sh{visibility:hidden;transition:none}
.wl.hl .wl-scrim{background:none;transition:none}
.wl-hi{position:absolute;inset:0;overflow:hidden;background:#bb644c;cursor:pointer}
.wl-hi b{position:absolute;width:120%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,var(--k) 0,color-mix(in srgb,var(--k) 55%,transparent) 38%,transparent 70%);animation:wlDrift 13s ease-in-out infinite alternate}
.wl-hi b:nth-child(1){--k:#c79d51;left:-45%;top:-50%}
.wl-hi b:nth-child(2){--k:#6b3b5a;right:-50%;bottom:-60%;animation-duration:17s;animation-direction:alternate-reverse}
.wl-hi b:nth-child(3){--k:#e39a6f;right:-30%;top:-65%;animation-duration:15s}
.wl.ph .wl-hi b{width:230%}
@keyframes wlDrift{to{transform:translate(14%,12%) scale(1.15)}}
.wl-wd{position:absolute;inset:0}
.wl-hi svg{position:absolute;left:50%;top:50%;width:min(50%,900px);transform:translate(-50%,-52%);overflow:visible}
.wl.ph .wl-hi svg{width:min(72%,520px)}
.wl-hi path{fill:none;stroke:#fff;stroke-width:17;stroke-linecap:round;stroke-linejoin:round}
.wl-st{display:grid;gap:10px}
.wl-tl{display:flex;align-items:center;gap:12px;width:276px;box-sizing:border-box;padding:13px 16px;border-radius:22px;background:#fff;color:#111;text-align:left;font-size:15px;font-weight:600;line-height:1.25;box-shadow:0 8px 24px rgba(0,0,0,.14)}
.wl-tl>span,.wl-mv>div>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wl-tl em,.wl-mv em{display:block;font-style:normal;font-weight:500;font-size:14px;color:#6b6e75}
.wl-gi{width:38px;height:38px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff}
.wl-ic{display:block;flex:none;width:22px;height:22px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
.wl-up{animation:wlUp .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0s)}
@keyframes wlUp{from{opacity:0;transform:translateY(18px)}}
.wl-d3{display:flex;gap:18px}
.wl-d3>div{display:grid;gap:10px;justify-items:center;color:#fff;font-size:15px;font-weight:600}
.wl-mini{width:98px;height:176px;box-sizing:border-box;border-radius:20px;border:4px solid #111;padding:18px 8px 0;display:grid;grid-template-columns:1fr 1fr;gap:5px;align-content:start}
.wl-mini i{height:22px;border-radius:7px;background:#fff}
.wl-mini i:first-child{grid-column:1/-1;height:9px;width:62%;border-radius:5px;margin-bottom:5px}
.wl-mini i.o{background:rgba(0,0,0,.28)}
.wl-mini i.w{grid-column:1/-1;height:40px;background:rgba(255,255,255,.45)}
.wl-rg{position:relative;width:44px;height:44px;flex:none;display:grid;place-items:center;color:#00a7b3}
.wl-rg svg{position:absolute;inset:0;transform:rotate(-90deg)}
.wl-rg circle{fill:none;stroke-width:4;stroke:#e3e6ea}
.wl-rg circle+circle{stroke:#00c0cf;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:var(--o);animation:wlFill 1.6s .35s cubic-bezier(.3,0,.2,1) both}
@keyframes wlFill{from{stroke-dashoffset:100}}
.wl-mv{width:296px;box-sizing:border-box;border-radius:26px;background:rgba(255,255,255,.96);color:#111;padding:8px 16px;box-shadow:0 10px 30px rgba(0,0,0,.18);text-align:left}
.wl-mv>div{display:flex;align-items:center;gap:12px;height:56px;font-size:16px;font-weight:600;line-height:1.3}
.wl-mv>div+div{border-top:1px solid #e6e7eb}
.wl-al{width:38px;height:38px;border-radius:9px;background:linear-gradient(#5b1f2b,#f0713a 55%,#ffd27a);flex:none}
.wl-eq{display:flex;flex:none;gap:3px;align-items:flex-end;height:18px;color:#00808a}
.wl-eq i{width:4px;height:100%;border-radius:2px;background:currentColor;transform-origin:50% 100%;animation:wlEq .8s ease-in-out infinite alternate}
.wl-eq i:nth-child(2){animation-delay:-.4s}.wl-eq i:nth-child(3){animation-delay:-.65s}
@keyframes wlEq{from{transform:scaleY(.3)}}
.wl-a1{opacity:0;animation:wlOut .4s 1.5s both}.wl-a2{animation:wlIn .4s 1.5s both}
@keyframes wlOut{from{opacity:1}to{opacity:0}}@keyframes wlIn{from{opacity:0}}
.wl{position:fixed;inset:0;z-index:2147483000;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.wl-scrim{position:absolute;inset:0;background:rgba(10,8,10,0);transition:background-color .4s ease}
.wl.in .wl-scrim{background:rgba(10,8,10,.5)}
.wl-sh{position:absolute;left:50%;top:50%;width:min(560px,calc(100vw - 40px));max-height:calc(100dvh - 40px);transform:translate(-50%,-50%) scale(.94);opacity:0;transition:transform .5s cubic-bezier(.32,.72,0,1),opacity .3s ease;border-radius:34px;overflow:hidden;background:#fafafc;color:#111;box-shadow:0 24px 70px rgba(0,0,0,.35);display:flex;flex-direction:column}
.wl.in .wl-sh{transform:translate(-50%,-50%);opacity:1}
.wl.ph .wl-sh{left:0;right:0;bottom:0;top:max(54px,calc(env(safe-area-inset-top,0px) + 12px));width:auto;max-height:none;border-radius:30px 30px 0 0;transform:translateY(105%);opacity:1}
.wl.ph.in .wl-sh{transform:none}
.wl-vp{overflow:hidden;flex:1;min-height:0;touch-action:pan-y}
.wl-tr{display:flex;height:100%;transition:transform .5s cubic-bezier(.32,.72,0,1)}
.wl-pg{flex:0 0 100%;display:flex;flex-direction:column;min-width:0}
.wl-art{height:min(280px,34vh);flex:none;background:linear-gradient(160deg,#a58c96,#6d5560);display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}
.wl.ph .wl-art{height:min(330px,40vh)}
.wl-tx{padding:30px 44px 0;display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center}
.wl.ph .wl-tx{padding:28px 28px 0}
.wl-tx h2{margin:0;font-size:30px;line-height:1.15;font-weight:800;letter-spacing:-.02em;color:#111}
.wl.ph .wl-tx h2{font-size:28px}
.wl-tx p{margin:0;max-width:440px;font-size:16px;line-height:1.45;color:#55585f}
.wl-ft{padding:18px 44px 30px;display:flex;flex-direction:column;align-items:center;gap:20px;flex:none}
.wl.ph .wl-ft{padding:12px 28px calc(env(safe-area-inset-bottom,0px) + 18px);gap:24px}
.wl-dots{display:flex;gap:8px}
.wl-dot{width:8px;height:8px;border-radius:50%;background:#c9cbd1;transition:background-color .3s}
.wl-dot.on{background:#111}
.wl-bt{display:flex;gap:12px;width:100%}
.wl.ph .wl-bt{flex-direction:column-reverse;gap:12px}
.wl-bt button{flex:1;height:50px;border:0;border-radius:16px;font:600 17px -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;cursor:pointer}
.wl-skip{background:#e6e7eb;color:#111}
.wl.ph .wl-skip{flex:none;background:none;color:#55585f;font-weight:500;height:44px}
.wl-next{background:#00a7b3;color:#fff}
.wl.ph .wl-next{flex:none;height:52px}
.wl-bt button:focus-visible{outline:3px solid #0a84ff;outline-offset:2px}
.wl.last .wl-skip{display:none}
.wl.last:not(.ph) .wl-bt{justify-content:center}
.wl.last:not(.ph) .wl-next{flex:0 0 calc(50% - 6px)}
.wl.ph.last .wl-ft{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 74px)}
.wl-g{border-radius:20px;background:rgba(40,28,34,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;width:300px}
.wl.ph .wl-g{width:280px}
.wl-mt{border-radius:14px;background:rgba(60,44,52,.8);display:flex;align-items:center;gap:8px;padding:0 10px;box-sizing:border-box;height:46px;position:relative}
.wl-mt.on{background:rgba(255,255,255,.95)}
.wl-mi{width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.18);flex:none}
.wl-mt.on .wl-mi{background:#ffcc00}
.wl-ln{height:7px;border-radius:4px;background:rgba(255,255,255,.35)}
.wl-mt.on .wl-ln{background:rgba(0,0,0,.2)}
.wl-h{font-size:17px;font-weight:700;color:#fff}
.wl-s{font-size:12px;font-weight:600;color:rgba(255,255,255,.8)}
@keyframes wlRise{0%,6%{opacity:0;transform:translateY(14px)}18%,88%{opacity:1;transform:none}100%{opacity:0}}
.wl-r1,.wl-r2,.wl-r3,.wl-r4{animation:wlRise 6s ease-out infinite both}.wl-r2{animation-delay:.25s}.wl-r3{animation-delay:.5s}.wl-r4{animation-delay:.75s}
@keyframes wlRipple{0%,8%{transform:scale(.6);opacity:0}12%{opacity:.9}30%,100%{transform:scale(2.2);opacity:0}}
@keyframes wlIcon{0%,14%{background:rgba(120,110,115,.5)}18%,100%{background:#ffcc00}}
@keyframes wlLift{0%,46%{transform:none;box-shadow:0 6px 16px rgba(0,0,0,.18)}54%,90%{transform:scale(1.06);box-shadow:0 18px 40px rgba(0,0,0,.3)}100%{transform:none}}
@keyframes wlMenu{0%,52%{opacity:0;transform:translateY(-6px) scale(.92)}58%,90%{opacity:1;transform:none}100%{opacity:0}}
@keyframes wlPress{0%,40%{opacity:0;transform:scale(.4)}44%{opacity:.8;transform:scale(1)}54%,100%{opacity:0;transform:scale(1.6)}}
@keyframes wlWob{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}
@keyframes wlSwapA{0%,25%{transform:none}40%,75%{transform:translateX(calc(100% + 10px))}90%,100%{transform:none}}
@keyframes wlSwapB{0%,25%{transform:none}40%,75%{transform:translateX(calc(-100% - 10px))}90%,100%{transform:none}}
@keyframes wlGrow{0%,45%{height:46px}55%,80%{height:102px}92%,100%{height:46px}}
@keyframes wlTint{0%,21%{background:#7d9aa0}25%,46%{background:#b48a95}50%,71%{background:#b8a37f}75%,96%{background:#3f9ea3}100%{background:#7d9aa0}}
@keyframes wlRing{0%,21%{transform:translateX(0)}25%,46%{transform:translateX(34px)}50%,71%{transform:translateX(68px)}75%,96%{transform:translateX(102px)}100%{transform:translateX(0)}}
@keyframes wlCheck{0%,22%{opacity:0;transform:scale(.5)}28%,90%{opacity:1;transform:none}100%{opacity:0}}
@keyframes wlFlow{0%,15%{transform:translateX(-30px);opacity:0}30%,85%{transform:none;opacity:1}100%{opacity:0}}
@keyframes wlOld{0%,15%{opacity:1}30%,100%{opacity:.35}}
.wl-wob{animation:wlWob .32s ease-in-out infinite}
.wl-tile{display:flex;align-items:center;gap:14px;width:250px;box-sizing:border-box;padding:14px 16px;border-radius:20px;background:#fff;position:relative;animation:wlLift 5s ease-in-out infinite}
.wl-menu{animation:wlMenu 5s ease-out infinite;width:210px;border-radius:16px;background:rgba(250,250,252,.97);box-shadow:0 12px 30px rgba(0,0,0,.25);overflow:hidden;font-size:15px;font-weight:500;color:#111;text-align:left}
.wl-menu div{padding:11px 16px;border-bottom:1px solid #e3e4e8}.wl-menu div:last-child{border:0;color:#d23b33}
.wl-dev{border:4px solid #1c1c1e;animation:wlTint 10s infinite;box-sizing:border-box}
.wl-ck{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:#fff}
.wl-ck i{width:20px;height:20px;border-radius:50%;background:#30d158;display:flex;align-items:center;justify-content:center;animation:wlCheck 6s infinite both}
@media (prefers-reduced-motion: reduce){.wl *{animation:none!important;transition:none!important}}
`;

class HemmaNativePanel extends HTMLElement {
  constructor() {
    super();
    this._host = document.createElement("hemma-native-layer");
    this._root = this._host.attachShadow({ mode: "open" });
    this._host.classList.add("nboot");
    try { const lay = JSON.parse(localStorage.getItem("hemma_native_lay") || "null"); if (lay && Math.abs(lay.w - innerWidth) < 80) lay.c.split(" ").forEach((k) => k && this._host.classList.add(k)); } catch (e) {}
    setTimeout(() => this._host.classList.remove("nboot"), 4000);
    const mem = this._styleMem();
    if (mem && mem.glass) {
      this._host.classList.add("glass");
      this._memBg(mem);
    }
    this._layout = null;
    this._room = 0;
    this._painted = {};
  }

  set hass(h) {
    const first = !this._hass;
    this._hass = h;
    if (this._stale(h)) return;
    if (window.hemmaTimerWatch) window.hemmaTimerWatch(h, this._timerIds());
    if (first) { this._boot(); this._startLocal(); this._vacWarm(); }
    else if (this._layout && !this._hiOn) {
      if (typeof this._pvDark !== "boolean" && this._hvDark !== undefined && this._darkNow() !== this._hvDark && !this._edit) this._darkFade();
      else { this._hvSet(); this._refresh(); }
    }
    if (this._pop) this._pop.panel.hass = h;
    if (this._studioWarm && !this._edit) { clearTimeout(this._edHassT); this._edHassT = setTimeout(() => { if (this._studioWarm) this._studioWarm.hass = this._hass; }, 2000); }
    else if (this._studioWarm) this._studioWarm.hass = h;
  }

  _stale(h) {
    const p = h.panels && (h.panels.hemma || h.panels["hemma-native"]), u = p && p.config && p.config._panel_custom && p.config._panel_custom.module_url;
    const v = u && (u.match(/[?&]v=(\d+)/) || [])[1];
    if (!BUILD || !v || v === BUILD || this._edit || this._pop || document.querySelector("dialog[open]")) return false;
    try { if (sessionStorage.getItem("hemma_native_reload") === v) return false; sessionStorage.setItem("hemma_native_reload", v); } catch (e) { return false; }
    location.reload();
    return true;
  }

  connectedCallback() {
    if (/^\/hemma-native(\/|$)/.test(location.pathname)) { history.replaceState(null, "", location.pathname.replace(/^\/hemma-native/, "/hemma") + location.search); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: true } })); }
    this._popHaptics();
    this._noPull();
    this._tabGlow();
    document.body.appendChild(this._host);
    this._lookOn();
    this._route(true);
    this._onCount = () => this._bell();
    window.addEventListener("hemma-notify-count", this._onCount);
    if (!this._onPhotos) { this._onPhotos = () => { if (this._layout && !this._edit) this._renderKeep(); }; window.addEventListener("hemma-photos-signed", this._onPhotos); }
    this._bell();
    const grain = () => {
      const c = document.documentElement.classList, lt = (c.contains("hemma-hv") && c.contains("hv-light")) || (c.contains("hg-ink-d") && !c.contains("hemma-hv"));
      this._host.classList.toggle("grain", c.contains("hv-bd-gradient") && !this._isGlass());
      this._host.classList.toggle("lt", lt);
      this._host.classList.toggle("inkw", c.contains("hemma-hv") && c.contains("hv-ink-w"));
      this._host.classList.toggle("gd", c.contains("hg-ink-d") && !c.contains("hemma-hv"));
      this._glFlag();
      this._host.classList.toggle("nco", c.contains("hemma-nc-open"));
      this._host.classList.toggle("bdc", c.contains("hv-bd-color"));
      this._edLight();
    };
    this._htmlMo = new MutationObserver(grain);
    this._htmlMo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    grain();
    this._mq = window.matchMedia("(pointer: coarse) and (min-width: 769px) and (min-height: 501px)");
    this._mqp = window.matchMedia("(max-width: 768px), (pointer: coarse) and (max-height: 500px)");
    this._mql = window.matchMedia("(orientation: landscape) and (min-width: 601px)");
    if (PV) PVD = PV;
    const dev = () => { this._host.classList.toggle("tab", PV ? PVD === "tablet" : this._mq.matches); this._host.classList.toggle("ph", PV ? PVD === "phone" : this._mqp.matches); this._host.classList.toggle("phl", !PV && this._mqp.matches && this._mql.matches); this._host.classList.toggle("pe", this._host.classList.contains("ph") || this._host.classList.contains("tab")); this._edLight(); };
    const insets = () => {
      const ph = PVD === "phone", E = document.documentElement.style;
      [[this._host.style, "--sat", "--sab"], [E, "--hemma-sat", "--hemma-sab"], [E, "--app-safe-area-inset-top", "--app-safe-area-inset-bottom"]].forEach(([st, t, b]) => {
        if (ph) { st.setProperty(t, "59px"); st.setProperty(b, "34px"); } else { st.removeProperty(t); st.removeProperty(b); }
      });
    };
    this._pvSetDev = (d) => { if (!PV || d === PVD) return; PVD = d; dev(); insets(); if (this._layout) this._render(); };
    this._onMq = () => { dev(); if (this._layout) this._render(); };
    this._mq.addEventListener("change", this._onMq);
    this._mqp.addEventListener("change", this._onMq);
    this._mql.addEventListener("change", this._onMq);
    this._onRot = () => { const was = this._host.classList.contains("phl"); dev(); if (was !== this._host.classList.contains("phl") && this._layout) this._render(); };
    window.addEventListener("resize", this._onRot);
    dev();
    if (PV) { window.__hemmaNativePv = this; this._host.classList.add("pvkid"); insets(); }
    this._onKey = (e) => { if (e.key === "Escape" && this._edit && !this._root.querySelector(".al, .edadd") && !(this._root.querySelector(".edq") || {}).value) this._edCancel(); };
    this._onKeyCap = (e) => {
      if (!this._edit) return;
      const k = String(e.key).toLowerCase(), t = e.composedPath()[0], typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && k === "k") || (k === "/" && !typing && !e.metaKey && !e.ctrlKey)) {
        const q = this._root.querySelector(".edq");
        if (!q) return;
        e.preventDefault(); e.stopImmediatePropagation();
        q.focus(); q.select();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !typing && (k === "z" || (k === "y" && e.ctrlKey && !e.shiftKey)) && !this._root.querySelector(".al")) {
        e.preventDefault(); e.stopImmediatePropagation();
        this._edUndo(e.shiftKey || k === "y");
      }
    };
    window.addEventListener("keydown", this._onKeyCap, true);
    window.addEventListener("keydown", this._onKey);
    window.hemmaSensorPop = (id) => this.isConnected && !this._miBusy && this._sensorPop(id);
    window.hemmaOpenUpdates = (id, repair) => { if (!this.isConnected || !customElements.get("hemma-updates-panel")) return false; this._openPanel(id || "update.repairs", Object.assign({ type: "custom:hemma-updates-panel" }, id ? {} : { name: T("updates.title", "Software Updates") }, repair ? { repair } : {})); return true; };
    const tilesOf = (tpl) => ((this._layout && this._layout.rooms) || []).flatMap((r) => r.cards || []).filter((c) => c && !c.cc && (c.tpl || []).includes(tpl));
    window.hemmaApplianceTiles = () => {
      const seen = new Set();
      return (this.isConnected ? tilesOf("hemma_appliance") : []).filter((c) => c.entity && !seen.has(c.entity) && seen.add(c.entity)).map((c) => ({ entity: c.entity, name: c.name || "", variables: c.V || {} }));
    };
    window.hemmaOpenTile = (names, id) => {
      if (!this.isConnected || !this._layout) return false;
      if (names.includes("hemma_appliance")) {
        if (!id) return false;
        this._openCard(tilesOf("hemma_appliance").find((c) => c.entity === id || Object.values(c.V || {}).includes(id)) || { tpl: ["hemma_appliance"], entity: id, V: {}, name: "" });
        return true;
      }
      const k = names.includes("hemma_battery") ? "battery" : names.includes("hemma_plex_recently_added") ? "plex_recently_added" : "";
      if (!k) return false;
      this._openCard(tilesOf("hemma_" + k)[0] || { tpl: ["hemma_" + k], entity: "sensor." + k, V: {}, name: "" });
      return true;
    };
    window.hemmaPushPeer = () => {
      const m = this.isConnected && this._host.classList.contains("ph") && !this._xing && this._root.querySelector(".main:not(.prev):not(.under)");
      return m ? { els: [...m.children], V: window.innerWidth } : null;
    };
    if (!this._swH) this._swH = (e) => this._swipeTouch(e);
    ["touchstart", "touchmove", "touchend", "touchcancel"].forEach((t) => window.addEventListener(t, this._swH, { capture: true, passive: false }));
    if (!this._tglH) this._tglH = (e) => this._appEdge(e);
    window.addEventListener("hass-toggle-menu", this._tglH, true);
  }

  disconnectedCallback() {
    if (this._avL) { window.removeEventListener("hemma-assist-voice", this._avL); this._avL = null; }
    if (this._calL) { window.removeEventListener("hemma-cal", this._calL); this._calL = null; }
    if (this._dsL) { window.removeEventListener("hemma-device-style", this._dsL); this._dsL = null; }
    if (this._pfL) { window.removeEventListener("hemma-perf", this._pfL); this._pfL = null; }
    if (this._statUnsub) { this._statUnsub(); this._statUnsub = null; }
    clearTimeout(this._statT);
    document.documentElement.classList.remove("hemma-gl");
    if (this._swH) ["touchstart", "touchmove", "touchend", "touchcancel"].forEach((t) => window.removeEventListener(t, this._swH, { capture: true }));
    if (this._tglH) window.removeEventListener("hass-toggle-menu", this._tglH, true);
    if (this._onVis) { document.removeEventListener("visibilitychange", this._onVis); this._onVis = null; }
    this._topSync("");
    this._accArtStop();
    if (this._edit) this._edDraft();
    if (this._onUnload) window.removeEventListener("beforeunload", this._onUnload);
    document.documentElement.classList.remove("hemma-editing");
    if (this._htmlMo) { this._htmlMo.disconnect(); this._htmlMo = null; }
    if (this._mq) { this._mq.removeEventListener("change", this._onMq); this._mqp.removeEventListener("change", this._onMq); this._mql.removeEventListener("change", this._onMq); window.removeEventListener("resize", this._onRot); }
    window.removeEventListener("keydown", this._onKey);
    window.removeEventListener("keydown", this._onKeyCap, true);
    this._host.remove();
    this._lookOff();
    this._route(false);
    window.removeEventListener("hemma-notify-count", this._onCount);
  }

  _lookOn() {
    let look = null;
    try { look = JSON.parse(localStorage.getItem("hemma_ha_look") || "null"); } catch (e) {}
    let own = null;
    try { own = JSON.parse(localStorage.getItem("hemma_native_look") || "null"); } catch (e) {}
    if (!look && !own) return;
    const mem = this._styleMem();
    if (mem && mem.glass) { own = own ? { vars: own.vars, cls: (own.cls || []).filter((c) => c.startsWith("hg-")) } : { vars: {}, cls: [] }; look = null; }
    const H = document.documentElement;
    this._cls = [...new Set([].concat(own ? own.cls || [] : (look.cls || [])))].filter((c) => !H.classList.contains(c));
    this._cls.forEach((c) => H.classList.add(c));
    if (own && own.vars && own.vars["--hv-bg"] && !own.vars["--hv-backdrop"]) own.vars["--hv-backdrop"] = `linear-gradient(${own.vars["--hv-bg"]}, ${own.vars["--hv-bg"]})`;
    const vars = own ? Object.assign({}, own.vars) : Object.assign({}, look.vars || {}, (look.comp || {})["--hv-bg"] ? { "--hv-bg": look.comp["--hv-bg"] } : {});
    this._vars = Object.keys(vars).filter((k) => own || !H.style.getPropertyValue(k));
    this._vars.forEach((k) => H.style.setProperty(k, vars[k]));
    this._bootVars = {};
    this._vars.forEach((k) => { this._bootVars[k] = H.style.getPropertyValue(k); });
  }

  _lookOff() {
    const H = document.documentElement;
    (this._cls || []).forEach((c) => H.classList.remove(c));
    (this._vars || []).forEach((k) => H.style.removeProperty(k));
    this._cls = this._vars = null;
  }

  _route(on) {
    if (!on) { if (window.hemmaPopup && window.hemmaPopup._native && this._core) window.hemmaPopup = this._core; return; }
    if (!this._hass) return;
    if (window.hemmaPopup && !window.hemmaPopup._native) this._core = window.hemmaPopup;
    const core = this._core && typeof this._core.open === "function" ? this._core : null;
    window.hemmaPopup = core ? Object.assign(Object.create(core), { _native: true }) : {
      _native: true,
      open: (data) => { const c = data && data.content; if (c && c.entity) this._openPanel(c.entity, c); },
      close: () => this._closePanel(),
      moreInfo: (entityId) => { if (!this._sensorPop(entityId)) this._moreInfo(entityId); },
    };
  }

  async _notifyCfg() {
    const N = window._hemmaNotify;
    if (!N) return;
    try {
      const cfg = await this._lcfg("desktop");
      window.hemmaNativeLL = cfg;
      for (const v of cfg.views || []) {
        const room = (v.cards || []).find((c) => [].concat(c.template || []).includes("hemma_room"));
        if (room && room.variables) { this._dashV = room.variables; window._hemmaNotifyCfg = room.variables; N.configureFrom(room.variables); break; }
      }
      N.refresh();
      this._hvSet();
    } catch (e) {}
  }

  _edLight() {
    const H = this._hass || {}, dark = typeof (H.themes || {}).darkMode === "boolean" ? H.themes.darkMode : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const on = !dark && this._host.classList.contains("pe");
    this._host.classList.toggle("edl", on);
    const st = this._studioWarm;
    if (st && !!st._embedLight !== on) { st._embedLight = on; st.classList.toggle("is-light", on); }
  }

  _darkNow() {
    if (typeof this._pvDark === "boolean") return this._pvDark;
    const H = this._hass || {};
    return typeof (H.themes || {}).darkMode === "boolean" ? H.themes.darkMode : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  // A phone reads its own text, background type, palette and color where it has them; everything else falls back to the desktop's.
  _devStyle() {
    const m = /[?&]hemma_style=([a-z]+)/.exec(location.search || ""), map = { minimal: "homeview", homeview: "homeview", glass: "glass", default: "", off: "" };
    try {
      if (m && m[1] in map) { if (map[m[1]]) localStorage.setItem("hemma_device_style", map[m[1]]); else localStorage.removeItem("hemma_device_style"); }
      const v = localStorage.getItem("hemma_device_style");
      return v === "homeview" ? "homeview" : v === "glass" ? "" : null;
    } catch (e) { return null; }
  }

  _bgV() {
    let V = this._dashV;
    if (V) { const d = this._devStyle(); if (d !== null && d !== (V.hemma_style || "")) V = { ...V, hemma_style: d }; }
    if (!V || !this._host.classList.contains("ph")) return V;
    const tp = V.hemma_hv_text_phone, o = { ...V };
    if (tp) { o.hemma_hv_text = tp === "white" ? "white" : ""; o.hemma_glass_text = tp === "dark" ? "dark" : ""; }
    if (!V.hemma_hv_backdrop_phone) return o;
    Object.assign(o, { hemma_hv_backdrop: V.hemma_hv_backdrop_phone === "photo" ? "" : V.hemma_hv_backdrop_phone, hemma_hv_backdrop_phone: "" });
    if (V.hemma_hv_palette_phone) o.hemma_hv_palette = V.hemma_hv_palette_phone;
    if (V.hemma_hv_color_phone) { if (V.hemma_hv_color === "album") o.hemma_hv_rest = V.hemma_hv_color_phone; else o.hemma_hv_color = V.hemma_hv_color_phone; }
    return o;
  }

  _perfSync() {
    const P = window._hemmaPerf;
    if (P && this._dashV) P.dashboard(this._dashV.performance);
    this._host.classList.toggle("perf", !!(P && P.on()));
  }

  _hvSet() {
    this._perfSync();
    this._host.style.setProperty("--twk", String({ wide: 1.15, xwide: 1.3 }[(this._dashV || {}).hemma_tile_width] || 1));
    this._edLight();
    const V = this._bgV(), H = this._hass;
    if (!V || !window._hemmaHV || !H) return;
    this._fontSet(V.font);
    const dark = this._darkNow();
    document.documentElement.classList.toggle("hg-ink-d", V.hemma_style !== "homeview" && !dark && V.hemma_glass_text === "dark");
    this._host.classList.toggle("night", !!dark);
    const key = JSON.stringify([V.hemma_style, dark, V.hemma_hv_color, V.hemma_hv_rest, V.hemma_hv_text, V.hemma_hv_backdrop, V.hemma_glass_text, V.hemma_hv_palette]);
    if (dark === this._hvDark && key === this._hvKey) return;
    this._hvDark = dark;
    this._hvKey = key;
    try { window._hemmaHV.set(V.hemma_style, dark, V.hemma_hv_color, V.hemma_hv_rest, V.hemma_hv_text, V.hemma_hv_backdrop, V.hemma_glass_text, V.hemma_hv_palette); } catch (e) {}
    if (V.hemma_style !== "homeview" && this._cls && this._cls.length) { this._cls.forEach((c) => { if (c === "hemma-hv" || c.startsWith("hv-")) document.documentElement.classList.remove(c); }); this._cls = []; }
    this._lookRelease();
    if (V.hemma_style === "homeview") this._lookUnstick();
    this._lookSave();
    this._flatSync();
    const mini = document.documentElement.classList.contains("hemma-hv") && !this._isGlass();
    if (mini !== this._host.classList.contains("mini")) { this._host.classList.toggle("mini", mini); requestAnimationFrame(() => { if (this._layout) this._renderKeep(); }); }
  }

  _lookRelease() {
    const H = document.documentElement, boot = this._bootVars;
    if (!boot) return;
    this._bootVars = null;
    Object.keys(boot).forEach((k) => {
      if (H.style.getPropertyValue(k) !== boot[k]) return;
      H.style.removeProperty(k);
      if (!getComputedStyle(H).getPropertyValue(k).trim()) { H.style.setProperty(k, boot[k]); (this._lookStuck || (this._lookStuck = {}))[k] = boot[k]; }
    });
  }

  _lookUnstick() {
    const H = document.documentElement, st = this._lookStuck;
    if (!st) return;
    this._lookStuck = null;
    Object.keys(st).forEach((k) => { if (H.style.getPropertyValue(k) === st[k]) H.style.removeProperty(k); });
  }

  _lookSave() {
    try {
      const E = document.documentElement, vars = {}, cs = getComputedStyle(E);
      for (const k of E.style) if (k.startsWith("--hv-")) vars[k] = E.style.getPropertyValue(k);
      for (const k of ["--hv-bg", "--hv-backdrop", "--hv-bg-solid", "--hv-veil"]) { const v = cs.getPropertyValue(k).trim(); if (v) vars[k] = v; }
      const cls = [...E.classList].filter((c) => /^(hemma-hv|hv-|hg-)/.test(c));
      if (!PV && typeof this._pvDark !== "boolean") localStorage.setItem("hemma_native_look", JSON.stringify({ vars, cls }));
    } catch (e) {}
  }

  _bell() {
    const b = this._root.querySelector(".pill .bc");
    if (!b) return;
    const n = window._hemmaNotify ? window._hemmaNotify.count : 0;
    const t = n > 99 ? "99+" : String(n);
    if (b.textContent !== t) b.textContent = t;
    b.classList.toggle("on", n > 0);
    requestAnimationFrame(() => this._bellCut());
    const i = b.parentNode && b.parentNode.querySelector("i"), badged = n > 0 && this._host.classList.contains("ph");
    if (i && i.classList.contains("bdg") !== badged) { i.classList.toggle("bdg", badged); i.style.setProperty("--i", this._icon(badged ? "bell-badge" : "bell")); }
  }

  set narrow(_) {}
  set route(_) {}
  set panel(_) {}

  _useStore() {
    try {
      const q = new URLSearchParams(location.search).get("layout");
      if (q === "hemma") localStorage.setItem("hemma_layout_store", "1");
      else if (q === "dashboards") localStorage.removeItem("hemma_layout_store");
      return localStorage.getItem("hemma_layout_store") === "1";
    } catch (e) { return false; }
  }

  _storeCfgs() {
    if (!this._scP) {
      const type = "hemma/layout/dashboards", H = this._hass;
      this._scP = (this._boardsOff ? H.callWS({ type }) : H.callWS({ type, board: this._boardWant() }).catch((e) => { if (!e || e.code !== "invalid_format") throw e; this._boardsOff = true; return H.callWS({ type }); }))
        .then((r) => { if (r && r.board) this._boardTook(r); return r && r.desktop ? r : null; }, (e) => { if (this._board) throw e; return null; })
        .finally(() => setTimeout(() => { this._scP = null; }, 1000));
      this._scP.catch(() => {});
    }
    return this._scP;
  }

  _boardPinned() { try { return localStorage.getItem("hemma_board") || ""; } catch (e) { return ""; } }

  _boardVisit() { try { return sessionStorage.getItem("hemma_board_visit") || ""; } catch (e) { return ""; } }

  _boardWant() {
    if (PV) { const o = (window.frameElement || {})._pvOwner; return (o && o._board) || "main"; }
    return (this._edit && (this._board || "main")) || this._boardVisit() || this._boardPinned() || "auto";
  }

  _boardHome() { const pin = this._boardPinned(); return pin && (this._boards || []).some((b) => b.id === pin) ? pin : this._mine || "main"; }

  _boardSet(r) {
    if (!r || !r.boards) return;
    this._boards = r.boards;
    this._mine = r.mine;
  }

  _boardTook(r) {
    this._boardSet(r);
    this._board = r.board === "main" ? null : r.board;
    if (PV) return;
    const has = (id) => r.boards.some((b) => b.id === id);
    try {
      if (this._boardVisit() && !has(this._boardVisit())) sessionStorage.removeItem("hemma_board_visit");
      const pin = this._boardPinned();
      if (pin && !has(pin)) localStorage.removeItem("hemma_board");
      else if (pin && Date.now() - (+localStorage.getItem("hemma_board_seen") || 0) > 864e5) this._boardTell(pin);
    } catch (e) {}
  }

  async _boardTell(id) {
    let dev = "";
    try {
      dev = localStorage.getItem("hemma_device_id") || "";
      if (!dev) { dev = [...crypto.getRandomValues(new Uint8Array(9))].map((n) => n.toString(16).padStart(2, "0")).join(""); localStorage.setItem("hemma_device_id", dev); }
      localStorage.setItem("hemma_board_seen", String(Date.now()));
    } catch (e) { return; }
    try { this._boardSet(await this._hass.callWS({ type: "hemma/boards/device", device: dev, board: id || null })); } catch (e) {}
  }

  async _boardPin(id) {
    try { if (id) localStorage.setItem("hemma_board", id); else localStorage.removeItem("hemma_board"); } catch (e) {}
    await this._boardTell(id);
  }

  _boardName(b) { return (b && b.name) || (b && b.id !== "main" ? T("boards.one", "Dashboard") : T("boards.main", "Default Dashboard")); }

  async _boardGo(id, settings) {
    if (this._edit) {
      if (this._setm) await this._setmEnd(false); else await this._edCancel();
      if (this._edit) return false;
    }
    try { if (id === this._boardHome()) sessionStorage.removeItem("hemma_board_visit"); else sessionStorage.setItem("hemma_board_visit", id); } catch (e) {}
    if (id !== (this._board || "main")) await this._boardLoad();
    if (settings) this._phSettings();
    return true;
  }

  async _boardLoad() {
    const pg = this._root.querySelector(".page:not(.snapv)"), still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this._closePanel(true);
    const out = pg && !still ? pg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-out", fill: "forwards" }) : null;
    this._scP = null;
    await Promise.all([this._edReload(), out && out.finished.catch(() => {})]);
    this._catRoom = null;
    this._page = "home";
    this._room = 0;
    history.replaceState(null, "", "/hemma/home");
    this._render();
    if (out) { pg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease-out" }); out.cancel(); }
  }

  async _boardSync() {
    if (PV || this._boardsOff || this._edit || !this._layout) return;
    let r = null;
    try { r = await this._hass.callWS({ type: "hemma/boards/list" }); } catch (e) { return; }
    if (this._edit) return;
    this._boardSet(r);
    const visit = this._boardVisit(), want = visit && r.boards.some((b) => b.id === visit) ? visit : this._boardHome();
    if (want !== (this._board || "main")) await this._boardLoad();
  }

  async _boardStudio(s) {
    const b = this._board || null;
    if ((s._board || null) === b) return;
    s._board = b;
    Object.assign(s, { _lyP: null, _undoStack: [], _redoStack: [], _sel: null, _brdSel: null, _room: 0, _state: null, _clean: "" });
    try { await s._load(); } catch (e) {}
  }

  _edDash(s) { return this._board ? "board:" + this._board : s._embedDash; }

  async _lcfg(kind) {
    const r = await this._storeCfgs();
    if (this._board) { if (r && r[kind]) return r[kind]; throw new Error("This dashboard has no " + kind + " layout"); }
    if (r && r[kind] && (r.owned || this._useStore())) return r[kind];
    return this._hass.callWS({ type: "lovelace/config", url_path: (await this._dashGet())[kind] });
  }

  _dashGet() {
    if (!this._dashP) this._dashP = this._dashFind().then((d) => (this._dash = d));
    return this._dashP;
  }

  async _dashFind() {
    const H = this._hass, own = ((this.panel && this.panel.config) || ((H.panels || {}).hemma || {}).config || {}).hemma || {};
    const d = { desktop: own.dash || null, mobile: own.mobile || null, migrated: !!own.migrated };
    const admin = !!(H.user && H.user.is_admin);
    if (!d.desktop && admin) {
      try {
        const list = await H.callWS({ type: "lovelace/dashboards/list" });
        const isRoom = (cfg) => (cfg.views || []).some((v) => (v.cards || []).some((c) => [].concat(c.template || []).includes("hemma_room")));
        const order = list.slice().sort((a, b) => (b.url_path === "hemma-dashboard") - (a.url_path === "hemma-dashboard") || (a.mode === "yaml") - (b.mode === "yaml"));
        for (const x of order) {
          if (/[-_]mobile$/i.test(x.url_path)) continue;
          let cfg = null;
          try { cfg = await H.callWS({ type: "lovelace/config", url_path: x.url_path }); } catch (e) {}
          if (cfg && isRoom(cfg)) { d.desktop = x.url_path; break; }
        }
        if (d.desktop && list.some((x) => x.url_path === d.desktop + "-mobile")) d.mobile = d.desktop + "-mobile";
      } catch (e) {}
    }
    d.desktop = d.desktop || "hemma-dashboard";
    d.mobile = d.mobile || d.desktop + "-mobile";
    if (admin && !d.migrated && !PV && !window.__hemmaFresh) this._migP = this._dashMigrate(d);
    return d;
  }

  async _dashMigrate(d) {
    const H = this._hass;
    try {
      await H.callWS({ type: "hemma/native/dash", dash: { desktop: d.desktop, mobile: d.mobile } });
      const list = await H.callWS({ type: "lovelace/dashboards/list" });
      for (const url of [d.desktop, d.mobile]) {
        const x = list.find((y) => y.url_path === url);
        if (!x || !x.id || x.mode === "yaml") continue;
        const sfx = T("native.old_dash", "{name} (Old)", { name: "" }).trim();
        const title = sfx && String(x.title || "").endsWith(sfx) ? x.title : T("native.old_dash", "{name} (Old)", { name: x.title || "Home" });
        await H.callWS({ type: "lovelace/dashboards/update", dashboard_id: x.id, title, show_in_sidebar: false });
      }
      await H.callWS({ type: "hemma/native/dash", dash: { desktop: d.desktop, mobile: d.mobile, migrated: true } });
      d.migrated = true;
    } catch (e) { console.warn("Hemma could not finish moving to the new dashboard", e); }
  }

  async _boot() {
    let bg = "rgb(80, 109, 109)", comp = {};
    try { bg = localStorage.getItem("hemma_hv_bg") || bg; comp = (JSON.parse(localStorage.getItem("hemma_ha_look") || "null") || {}).comp || {}; const own = (JSON.parse(localStorage.getItem("hemma_native_look") || "null") || {}).vars; if (own && own["--hv-bg"]) { comp = own; bg = own["--hv-bg"]; } } catch (e) {}
    const H = this._host.style;
    H.setProperty("--hvbg", `var(--hv-bg, ${comp["--hv-bg"] || bg})`);
    H.setProperty("--bd", `var(--hv-backdrop, ${comp["--hv-backdrop"] || `linear-gradient(160deg, color-mix(in oklab, ${bg} 90%, #fff), ${bg} 55%, color-mix(in oklab, ${bg} 75%, #000))`})`);
    H.setProperty("--solid", `var(--hv-bg-solid, ${comp["--hv-bg-solid"] || `linear-gradient(rgba(255,255,255,0.16), rgba(255,255,255,0.16)), ${bg}`})`);
    H.setProperty("--veil", `var(--hv-veil, ${comp["--hv-veil"] || `linear-gradient(${bg} 46%, transparent)`})`);
    H.setProperty("--chev", `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`);
    window.addEventListener("hemma-repairs", () => { if (window.hemmaSystem && this._layout && this._host && this._host.isConnected && (this._cards || []).concat((this._dashV || {}).system_badge ? 1 : []).some((c) => c === 1 || this._kind(c) === "system")) this._renderKeep(); });
    window.addEventListener("hemma-appliance", () => { if (this._layout && this._host && this._host.isConnected && (this._cards || []).some((c) => this._kind(c) === "appliance")) this._refresh(); });
    window.addEventListener("hemma-restart-owed", () => { if (this._layout && this._host && this._host.isConnected) this._renderKeep(); });
    this._root.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest(".t .rsz, .t .hb")) e.stopPropagation(); }, true);
    this._root.addEventListener("pointerdown", () => { this._touching = true; }, true);
    const lift = () => { this._touching = false; };
    window.addEventListener("pointerup", lift, true); window.addEventListener("pointercancel", lift, true);
    this._root.addEventListener("click", (e) => { const z = e.target.closest && e.target.closest(".t .hb"); if (z) { e.stopPropagation(); e.preventDefault(); if (this._edit) this._edShowTile(z.closest(".t")); } }, true);
    this._root.addEventListener("click", (e) => { const z = e.target.closest && e.target.closest(".t .rsz"); if (z) { e.stopPropagation(); e.preventDefault(); if (this._edit) this._edResize(z.closest(".t")); } }, true);
    this._root.addEventListener("click", (e) => {
      const p = e.composedPath(), has = (c) => p.some((n) => n.classList && n.classList.contains(c));
      if (!this._edit && !this._root.querySelector(".mnu, .hlift") && !(p.find((n) => n.classList && n.classList.contains("chip")) || {})._holding && (p.some((n) => n.matches && n.matches(".t[data-e], .chip, .sc, .np, .bd, .hdr .pill > button.as")))) { try { window.dispatchEvent(new CustomEvent("haptic", { detail: "light" })); } catch (x) {} }
      if (this._edit) {
        if (this._edSel && !has("t") && !has("tsh") && !has("tshd") && !has("mnu") && !has("ed")) { this._root.querySelectorAll(".t.sel").forEach((n) => n.classList.remove("sel")); this._edSel = null; }
        return;
      }
      if (has("wx")) { const id = this._wxId(); if (id) this._moreInfo(id); }
    });
    this._root.addEventListener("click", (e) => { const t = e.composedPath().find((n) => n.classList && (n.classList.contains("t") || n.classList.contains("np"))); if (t) { this._tapEl = t; this._tapAt = Date.now(); } }, true);
    this._root.innerHTML = `<style>${CSS}</style><div class="bdl"></div><div class="ntop"></div><div class="page"><nav class="side"></nav><div class="col"><main class="main"></main><div class="hdr"><div class="bdl vwp"></div><div class="veil"></div>${VBL}<div class="mini"></div><div class="nav"><div class="nvs"></div></div></div></div><div class="tbar"><div class="status"></div><div class="batt"></div></div></div>`;
    if (!customElements.get("hemma-icon") && !window.hemmaIconUrl) {
      try {
        let res = [];
        try { res = await this._hass.callWS({ type: "lovelace/resources" }); } catch (e) {}
        const hit = (res || []).find((r) => /hemma-icons\.js/.test(r.url));
        await import(hit ? hit.url : "/hemma_scripts/hemma-icons.js");
      } catch (e) {}
    }
    await this._loadPanels();
    const got = await this._hass.callWS({ type: "hemma/native/get" });
    if (got.layout && got.layout.version >= 2) this._layout = got.layout;
    else {
      try { await this._firstRun(); } catch (e) { return this._setupNote(T("native.setup_failed", "Home could not be set up. Reload to try again."), e); }
      if (this._waitAdmin) return;
      this._layout = await this._import();
    }
    try { await this._addSensors(); } catch (e) {}
    await this._chipCfg();
    this._followDash();
    const want = (location.pathname.split("/")[2] || "");
    const at = this._layout.rooms.findIndex((r) => r.id === want);
    this._room = at >= 0 ? at : 0;
    this._page = want === "home" ? "home" : want === "scenes" ? "scenes" : want.indexOf("c-") === 0 && CATS.some(([k]) => k === want.slice(2)) ? want.slice(2) : at >= 0 || want ? "room" : "home";
    this._render();
    if (!this._onVis) {
      this._onVis = () => {
        if (document.hidden || !this.isConnected) return;
        this._wakeAt = Date.now();
        this._root.querySelectorAll(".main h3, .main .grid, .main .grid .t, .main .ocg, .main .np, .main .scs").forEach((el) => el.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} }));
        if (this._resortT && !this._edit && !this._pop && !this._touching) { clearTimeout(this._resortT); this._resortT = 0; this._resortDue = true; if (this._hass) this._refresh(); }
      };
      document.addEventListener("visibilitychange", this._onVis);
    }
    const wl = new Promise((ok) => setTimeout(() => { if (this.isConnected) this._welcome().then(ok, ok); else ok(); }, 900));
    setTimeout(() => wl.then(() => this._wlP).then(() => (window.requestIdleCallback || ((f) => setTimeout(f, 0)))(() => { if (this.isConnected) this._edStudio().catch(() => {}); })), 3000);
  }

  async _welcome() {
    if (PV || this._wlOn || this._root.querySelector(".wl")) return;
    const H = this._hass, KEY = "hemma_welcome", force = (/[?&]hemma_welcome=(1|intro)(&|$)/.exec(location.search) || [])[1], num = (v) => String(v).split(".").reduce((a, x) => a * 1000 + (parseInt(x, 10) || 0), 0);
    let news = force === "1";
    if (!force) {
      try {
        const r = await H.callWS({ type: "frontend/get_user_data", key: KEY }), seen = r && r.value && r.value.seen;
        if (seen && num(seen) >= num(WL_SEEN)) return;
        news = !!seen;
      } catch (e) { return; }
    }
    if (!this.isConnected || this._root.querySelector(".wl")) return;
    this._wlOn = true;
    let shut = null;
    this._wlP = new Promise((ok) => { shut = ok; });
    let old = "";
    if (!news && H.user && H.user.is_admin && !window.__hemmaFresh) {
      try {
        const d = this._dash || (await this._dashGet()), sfx = T("native.old_dash", "{name} (Old)", { name: "" }).trim();
        const x = ((await H.callWS({ type: "lovelace/dashboards/list" })) || []).find((y) => y.url_path === d.desktop);
        if (x && sfx && String(x.title || "").endsWith(sfx)) old = x.title;
      } catch (e) {}
    }
    const ph = this._host.classList.contains("ph"), tab = ph && ![false, "false"].includes((this._dashV || {}).phone_tab_bar);
    const tx = (k, en) => esc(T(k, en)), mt = (on, w, c) => `<div class="wl-mt${on ? " on" : ""}"><div class="wl-mi"${c ? ` style="background:${c}"` : ""}></div><div class="wl-ln" style="width:${w}px"></div></div>`;
    const ok = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7"/></svg>';
    const ed = (on) => `<div class="wl-wob">${mt(on, 40)}</div>`;
    const ic = (n) => `<i class="wl-ic" style="--i:${this._icon(n)}"></i>`;
    const tl = (i, lead, t, sub) => `<div class="wl-tl wl-up" style="--d:${(0.05 + i * 0.12).toFixed(2)}s">${lead}<span>${esc(t)}<em>${esc(sub)}</em></span></div>`;
    const gi = (n, c) => `<div class="wl-gi" style="background:${c}">${ic(n)}</div>`;
    const ring = (n, o) => `<div class="wl-rg"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" pathLength="100"/><circle cx="22" cy="22" r="20" pathLength="100" style="--o:${o}"/></svg>${ic(n)}</div>`;
    const mini = (i, name, bg, t) => `<div class="wl-up" style="--d:${(0.05 + i * 0.12).toFixed(2)}s"><div class="wl-mini" style="background:${bg}"><i></i>${[...t].map((c) => `<i class="${c === "." ? "" : c}"></i>`).join("")}</div>${esc(name)}</div>`;
    const eq = (c) => `<div class="wl-eq ${c}"><i></i><i></i><i></i></div>`, left = (h, m) => T("appliance.left", "{time} left", { time: h ? T("appliance.h_m", "{h}h {m}m", { h, m }) : T("appliance.min", "{n} min", { n: m }) });
    const isNew = [
      H.user && H.user.is_admin && { t: T("native.wl_dash_t", "A dashboard for everyone"), b: T("native.wl_dash_b", "Give each person their own rooms, tiles and look."),
        a: `<div class="wl-d3">${mini(0, "Alex", "linear-gradient(160deg,#6db3ad,#1d4f6e)", "w..o.")}${mini(1, "Sam", "linear-gradient(160deg,#c9a6c0,#6b3b5a)", ".o..w")}${mini(2, T("native.pv_tablet", "Tablet"), "linear-gradient(160deg,#b9c98a,#3e5f4a)", "..wo.")}</div>` },
      { t: T("native.wl_sys_t", "The System tile"), b: T("native.wl_sys_b", "Repairs, offline devices, low batteries and updates in one place."),
        a: `<div class="wl-st">${tl(0, gi("wifi", "#ff9500"), T("native.wl_sys_1", "Hallway Sensor"), T("system.offline_for", "Offline for {t}", { t: T("appliance.h", "{h}h", { h: 2 }) }))}${tl(1, gi("battery", "#ff3b30"), T("native.wl_sys_2", "Back Door"), T("system.battery_at", "Battery at {n}", { n: "8%" }))}${tl(2, gi("updates", "#0088ff"), T("updates.n", "{n} Updates", { n: 3 }), "Home Assistant")}</div>` },
      { t: T("native.wl_app_t", "Washer, dryer, dishwasher"), b: T("native.wl_app_b", "See the time left and when it's done."),
        a: `<div class="wl-st">${tl(0, ring("washer", 38), T("appliance.washer", "Washer"), left(0, 32))}${tl(1, ring("dryer", 72), T("appliance.dryer", "Dryer"), left(1, 5))}${tl(2, ring("dishwasher", 0), T("appliance.dishwasher", "Dishwasher"), T("appliance.finished", "Finished"))}</div>` },
      { t: T("native.wl_mus_t", "Move the music"), b: T("native.wl_mus_b", "Send it to another Sonos or Music Assistant speaker. Shuffle and repeat are new too."),
        a: `<div class="wl-mv wl-up"><div><div class="wl-al"></div><span>Slow Burn<em>June Atlas</em></span></div><div>${ic("homepod-fill")}<span>${tx("native.wl_kitchen", "Kitchen")}</span>${eq("wl-a1")}</div><div>${ic("homepod-fill")}<span>${tx("native.wl_room", "Living Room")}</span>${eq("wl-a2")}</div></div>` },
    ];
    const pages = news ? isNew.filter(Boolean) : [
      { t: T("native.wl_home_t", "A new Home"),
        b: tab ? T("native.wl_home_bp", "Hemma is now its own app. Home brings Favorites, Cameras and Now Playing together, with Rooms and Devices in the tab bar.") : T("native.wl_home_b", "Hemma is now its own app in Home Assistant. Home brings Favorites, Cameras and Now Playing together, in Focus or Overview."),
        a: `<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><div class="wl-g"><div class="wl-r1 wl-h">${tx("greeting.morning", "Good morning")}</div><div class="wl-r2" style="display:flex;gap:8px"><div style="flex:1;height:54px;border-radius:14px;background:rgba(255,255,255,.14);display:flex;align-items:center;gap:8px;padding:0 8px"><div style="width:38px;height:38px;border-radius:9px;background:linear-gradient(135deg,#ff2d8a,#a12cff);flex:none"></div><div style="display:flex;flex-direction:column;gap:5px;flex:1"><div class="wl-ln" style="width:70%"></div><div class="wl-ln" style="width:45%"></div></div></div><div style="width:96px;height:54px;border-radius:14px;background:linear-gradient(160deg,#c9d2d8,#5f6b75)"></div></div><div class="wl-r3 wl-s">${tx("nav.favorites", "Favorites")}</div><div class="wl-r4" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${mt(true, 50)}${mt(false, 44)}${mt(false, 56)}${mt(true, 40, "#00c3d0")}</div></div>${tab ? `<div class="wl-r4" style="display:flex;gap:26px;padding:10px 22px;border-radius:999px;background:rgba(40,28,34,.6);color:#fff;font-size:12px;font-weight:600"><span style="color:#7fe3ea">${tx("nav.home", "Home")}</span><span>${tx("nav.rooms", "Rooms")}</span><span>${tx("native.devices", "Devices")}</span></div>` : ""}</div>` },
      { t: T("native.wl_tap_t", "Tap, then hold"),
        b: ph ? T("native.wl_tap_bp", "Tap a tile's icon to turn it on or off. Tap the tile for its controls. Press and hold to edit it or add it to Home.") : T("native.wl_tap_b", "Tap a tile's icon to turn it on or off. Tap anywhere else on the tile for its controls. Press and hold to edit the tile or add it to Home."),
        a: `<div style="display:flex;flex-direction:column;align-items:center;gap:14px"><div class="wl-tile"><div style="position:relative;width:46px;height:46px;flex:none"><div style="position:absolute;inset:0;border-radius:50%;animation:wlIcon 5s infinite both;background:#ffcc00"></div><div style="position:absolute;inset:0;border-radius:50%;border:3px solid #00a7b3;animation:wlRipple 5s infinite both;opacity:0"></div></div><div style="text-align:left"><div style="font-size:17px;font-weight:600;color:#111">${tx("filter.lights", "Lights")}</div><div style="font-size:15px;color:#666">${tx("native.wl_lights_on", "8 On")}</div></div><div style="position:absolute;right:30px;top:50%;width:40px;height:40px;margin-top:-20px;border-radius:50%;background:rgba(0,0,0,.18);animation:wlPress 5s infinite both;opacity:0"></div></div><div class="wl-menu"><div>${tx("native.edit_tile", "Edit Tile")}</div><div>${tx("native.add_home_view", "Add to Home View")}</div><div>${tx("native.remove", "Remove")}</div></div></div>` },
      { t: T("native.wl_edit_t", "Edit right on Home"),
        b: ph ? T("native.wl_edit_bp", "Open ••• and choose Edit View. Drag tiles to move them, tap the corner arrow to resize, then tap Done.") : T("native.wl_edit_b", "Open ••• and choose Edit View. Drag tiles to move them, tap the corner arrow to make one bigger or smaller, then tap Done."),
        a: `<div style="width:290px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:15px;font-weight:700;color:#fff">${tx("native.wl_room", "Living Room")}</div><div style="padding:6px 14px;border-radius:999px;background:#fff;font-size:13px;font-weight:600;color:#111">${tx("native.done", "Done")}</div></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start"><div style="animation:wlSwapA 6s ease-in-out infinite">${ed(true)}</div><div style="animation:wlSwapB 6s ease-in-out infinite">${ed(false)}</div>${ed(false)}<div class="wl-wob"><div style="animation:wlGrow 6s ease-in-out infinite;height:46px;border-radius:14px;background:rgba(255,255,255,.95);position:relative;overflow:hidden"><div style="position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:50%;background:#00c3d0"></div><div class="wl-ln" style="position:absolute;left:44px;top:20px;width:40px;background:rgba(0,0,0,.2)"></div><div style="position:absolute;right:6px;bottom:6px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></div></div></div></div></div>` },
      { t: T("native.wl_set_t", "Make it yours"),
        b: ph ? T("native.wl_set_bp", "Dashboard Settings in the ••• menu changes style, colors and background, with a live preview. Every save keeps a version.") : T("native.wl_set_b", "Dashboard Settings in the ••• menu changes the style, colors and background, with a live preview of desktop, tablet and phone. Every save keeps a version you can go back to."),
        a: `<div style="display:flex;flex-direction:column;align-items:center;gap:18px"><div style="display:flex;align-items:flex-end;gap:12px"><div class="wl-dev" style="width:150px;height:96px;border-radius:8px"></div><div class="wl-dev" style="width:92px;height:68px;border-radius:9px"></div><div class="wl-dev" style="width:36px;height:70px;border-radius:9px"></div></div><div style="position:relative;display:flex;gap:10px;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.95)"><div style="width:24px;height:24px;border-radius:50%;background:#7d9aa0"></div><div style="width:24px;height:24px;border-radius:50%;background:#b48a95"></div><div style="width:24px;height:24px;border-radius:50%;background:#b8a37f"></div><div style="width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#6db3ad,#12919e)"></div><div style="position:absolute;left:10px;top:6px;width:28px;height:28px;border-radius:50%;border:2px solid #111;box-sizing:border-box;animation:wlRing 10s infinite"></div></div><div style="font-size:13px;font-weight:600;color:rgba(255,255,255,.9)">${tx("native.dash_settings", "Dashboard Settings")}</div></div>` },
    ];
    if (old) pages.push({ t: T("native.wl_old_t", "Right where you left it"),
      b: T("native.wl_old_b", "Your rooms, tiles, photos and style moved over.") + " " + (ph ? T("native.wl_old_kept_p", "The old dashboard is kept as {name}, and its links open the new Home.", { name: old }) : T("native.wl_old_kept", "Your old dashboard is kept as {name}, hidden from the sidebar, and its links open the new Home.", { name: old })),
      a: `<div style="display:flex;align-items:center;gap:18px"><div style="animation:wlOld 6s infinite both;width:124px;padding:10px;box-sizing:border-box;border-radius:12px;background:rgba(30,22,27,.6);display:flex;flex-direction:column;gap:6px;text-align:left"><div style="font-size:11px;font-weight:600;color:rgba(255,255,255,.85)">${tx("native.wl_your_dash", "Your Dashboard")}</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px"><div style="height:22px;border-radius:5px;background:rgba(255,255,255,.25)"></div><div style="height:22px;border-radius:5px;background:rgba(255,255,255,.25)"></div><div style="height:22px;border-radius:5px;background:rgba(255,255,255,.25)"></div><div style="height:22px;border-radius:5px;background:rgba(255,255,255,.25)"></div></div></div><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-5-5 5 5-5 5"/></svg><div style="animation:wlFlow 6s ease-out infinite both;display:flex;flex-direction:column;gap:9px">${[["native.wl_c_rooms", "Rooms"], ["native.wl_c_tiles", "Tiles"], ["native.wl_c_photos", "Photos"], ["native.wl_c_style", "Style"]].map(([k, en], i) => `<div class="wl-ck"><i style="animation-delay:${i * 0.45}s">${ok}</i>${tx(k, en)}</div>`).join("")}</div></div>` });
    const n = pages.length, w = document.createElement("div");
    w.className = "wl hl nw" + (ph ? " ph" : "");
    w.setAttribute("role", "dialog");
    w.setAttribute("aria-modal", "true");
    w.setAttribute("aria-label", T("native.wl_label", "What's New in Hemma"));
    w.innerHTML = `<style>${WL_CSS}</style><div class="wl-scrim"></div><div class="wl-sh"><div class="wl-vp"><div class="wl-tr">${pages.map((p, i) => `<section class="wl-pg" aria-hidden="${i ? "true" : "false"}"><div class="wl-art" aria-hidden="true">${p.a}</div><div class="wl-tx">${news ? `<small>${esc(T("native.wl_new", "New in {v}", { v: "2.8" }))}</small>` : ""}<h2>${esc(p.t)}</h2><p>${esc(p.b)}</p></div></section>`).join("")}</div></div><div class="wl-ft"><div class="wl-dots" aria-hidden="true">${pages.map((p, i) => `<div class="wl-dot${i ? "" : " on"}"></div>`).join("")}</div><div class="wl-bt"><button type="button" class="wl-skip">${tx("native.wl_skip", "Skip")}</button><button type="button" class="wl-next">${tx("native.wl_next", "Next")}</button></div></div></div><div class="wl-hi" aria-hidden="true"><b></b><b></b><b></b><div class="wl-wd"><svg viewBox="0 0 602 256"><path d="${WL_HELLO}"/></svg></div></div>`;
    this._root.appendChild(w);
    const tr = w.querySelector(".wl-tr"), vp = w.querySelector(".wl-vp"), next = w.querySelector(".wl-next");
    let k = 0, done = false, skip = null;
    const go = (i, again) => {
      k = Math.max(0, Math.min(n - 1, i));
      tr.style.transform = `translateX(${-100 * k}%)`;
      w.querySelectorAll(".wl-dot").forEach((d, j) => d.classList.toggle("on", j === k));
      w.querySelectorAll(".wl-pg").forEach((s, j) => { const on = j === k, was = s.getAttribute("aria-hidden") === "false"; s.setAttribute("aria-hidden", on ? "false" : "true"); if (on && (!was || again)) { const a = s.querySelector(".wl-art"); if (a) a.innerHTML = a.innerHTML; } });
      w.classList.toggle("last", k === n - 1);
      next.textContent = k === n - 1 ? T("native.wl_start", "Get Started") : T("native.wl_next", "Next");
    };
    const close = () => {
      if (done) return;
      done = true;
      window.removeEventListener("keydown", key, true);
      if (!force) H.callWS({ type: "frontend/set_user_data", key: KEY, value: { seen: WL_SEEN, at: new Date().toISOString() } }).catch(() => {});
      w.classList.remove("in");
      setTimeout(() => { w.remove(); this._wlOn = false; shut(); }, 520);
    };
    const key = (e) => {
      if (w.classList.contains("hl")) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); skip(); } return; }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); go(k + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); go(k - 1); }
    };
    window.addEventListener("keydown", key, true);
    next.addEventListener("click", () => (k === n - 1 ? close() : go(k + 1)));
    w.querySelector(".wl-skip").addEventListener("click", close);
    let x0 = null, id = null;
    vp.addEventListener("pointerdown", (e) => { x0 = e.clientX; id = e.pointerId; tr.style.transition = "none"; try { vp.setPointerCapture(id); } catch (x) {} });
    vp.addEventListener("pointermove", (e) => {
      if (x0 === null || e.pointerId !== id) return;
      let dx = e.clientX - x0;
      if ((k === 0 && dx > 0) || (k === n - 1 && dx < 0)) dx /= 3;
      tr.style.transform = `translateX(calc(${-100 * k}% + ${dx}px))`;
    });
    const up = (e) => {
      if (x0 === null || e.pointerId !== id) return;
      const dx = e.clientX - x0;
      x0 = null;
      tr.style.transition = "";
      go(dx < -50 ? k + 1 : dx > 50 ? k - 1 : k);
    };
    vp.addEventListener("pointerup", up);
    vp.addEventListener("pointercancel", up);
    go(0);
    const hi = w.querySelector(".wl-hi"), word = hi.querySelector("path"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, len = word.getTotalLength() + 30;
    const run = [], anim = (el, kf, o) => { const a = el.animate(kf, { fill: "both", ...o }); run.push(a); return a.finished; };
    const card = () => {
      if (!w.isConnected || !w.classList.contains("hl")) return;
      const s = w.querySelector(".wl-sh"), a = w.querySelector(".wl-art").offsetHeight, r = s.getBoundingClientRect(), W = hi.offsetWidth, h = hi.offsetHeight, c = ph ? 30 : 34;
      w.classList.remove("hl");
      const end = () => { hi.remove(); free(); try { next.focus({ preventScroll: true }); } catch (e) {} };
      const fade = () => { go(k, true); hi.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "both" }).finished.then(end, end); };
      if (calm) { fade(); return; }
      const svg = hi.querySelector("svg"), dx = r.left + r.width / 2 - W / 2, dy = r.top + a / 2 - h / 2, z = (r.width * (ph ? 0.6 : 0.56)) / svg.clientWidth;
      svg.animate([{ transform: "translate(-50%,-52%) scale(1)" }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${z})` }], { duration: 760, easing: "cubic-bezier(.32,.72,0,1)", fill: "both" });
      hi.querySelector(".wl-wd").animate([{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(16px)" }], { duration: 340, delay: 600, easing: "ease-in-out", fill: "both" });
      hi.animate([{ clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: `inset(${r.top}px ${W - r.right}px ${h - r.top - a}px ${r.left}px round ${c}px ${c}px 0px 0px)` }], { duration: 760, easing: "cubic-bezier(.32,.72,0,1)", fill: "both" }).finished.then(fade, fade);
    };
    const free = () => { if (!this._hiOn) return; this._hiOn = false; if (this.isConnected && this._layout) this.hass = this._hass; };
    this._hiOn = true;
    setTimeout(free, 9000);
    word.style.strokeDasharray = len;
    w.classList.add("in");
    skip = () => run.forEach((a) => a.finish());
    hi.addEventListener("click", () => skip());
    anim(hi, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
    anim(word, [{ strokeDashoffset: calm ? 0 : len }, { strokeDashoffset: 0 }], { duration: 2600, delay: 500, easing: "cubic-bezier(.35,.15,.65,.85)" });
    anim(hi.querySelector("svg"), [{ opacity: 1 }, { opacity: 1 }], { duration: 1, delay: calm ? 1800 : 4200 }).then(card, card);
  }

  async _firstRun() {
    const H = this._hass, d = await this._dashGet();
    const ly = await this._storeCfgs();
    if (ly && ly.owned) return;
    try { await H.callWS({ type: "lovelace/config", url_path: d.desktop }); return; } catch (e) {}
    if (!(H.user && H.user.is_admin)) { this._waitAdmin = true; return this._setupNote(T("native.setup_admin", "Home is almost ready. An administrator needs to open it once to finish setting up.")); }
    this._setupNote(T("native.setting_up", "Setting up your home…"));
    if (this._migP) await this._migP;
    if (!window.__hemmaFirstRun) window.__hemmaFirstRun = (async () => {
      window.__hemmaFresh = true;
      await H.callWS({ type: "hemma/native/dash", dash: { desktop: d.desktop, mobile: d.mobile, migrated: true } });
      const p = (H.panels || {})["hemma-studio"], url = p && p.config && p.config._panel_custom && p.config._panel_custom.module_url;
      if (!url) throw new Error("Hemma Studio is not registered");
      await import(url);
      const s = document.createElement("hemma-panel"), lang = H.language || "en";
      s._hass = H;
      s._sxLang = lang;
      try { await s._loadStudioText(lang); } catch (e) {}
      await s._createQuiet(d.desktop, "Hemma");
      try { await H.callWS({ type: "hemma/native/dash", dash: { desktop: d.desktop, mobile: d.mobile, migrated: true } }); } catch (e) {}
    })().finally(() => setTimeout(() => { window.__hemmaFirstRun = null; }, 0));
    await window.__hemmaFirstRun;
    const m = this._root.querySelector(".main .setup");
    if (m) m.remove();
  }

  _setupNote(msg, err) {
    if (err) console.warn("Hemma setup failed", err);
    const main = this._root.querySelector(".main");
    if (main) main.innerHTML = `<div class="setup">${esc(msg)}</div>`;
  }

  async _loadPanels() {
    let res = [];
    try { res = await this._hass.callWS({ type: "lovelace/resources" }); } catch (e) {}
    (res || []).filter((r) => r.type === "css" && r.url).forEach((r) => {
      if (![...document.querySelectorAll("link[rel=stylesheet]")].some((l) => l.getAttribute("href") === r.url)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = r.url; document.head.appendChild(l); }
    });
    if (window.hemmaPopup && window.hemmaPopup._native && !this._core) delete window.hemmaPopup;
    const v = (String(((this.panel && this.panel.config && this.panel.config._panel_custom) || {}).module_url || "").split("v=")[1] || "");
    for (const n of ["hemma-core.js", "hemma-i18n.js", "hemma-icons.js", "hemma-cards.js"]) {
      const hit = (res || []).find((r) => r.url.indexOf(n) >= 0), src = hit ? hit.url : `/hemma_scripts/${n}${v ? "?v=" + v : ""}`;
      try { await import(src); } catch (e) { console.warn("Hemma native could not load", n, e); }
    }
    if (this.isConnected) this._route(true);
    this._notifyCfg();
  }

  _moreInfo(id) {
    if (!this._miBusy) { this._miBusy = true; try { if (this._sensorPop(id)) return; } finally { this._miBusy = false; } }
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
  }

  _sensorPop(id, name) {
    const st = this._hass.states[id], dc = st && String(st.attributes.device_class || "");
    if (st && domainOf(id) === "event" && dc === "motion" && customElements.get("hemma-binary-panel") && st.state !== "unavailable") { this._openPanel(id, Object.assign({ type: "custom:hemma-binary-panel" }, name ? { name } : {})); return true; }
    if (st && domainOf(id) === "person" && customElements.get("hemma-person-panel") && st.state !== "unavailable") { this._openPanel(id, name ? { name } : undefined); return true; }
    if (!st || domainOf(id) !== "binary_sensor" || !customElements.get("hemma-binary-panel") || ["unavailable", "unknown"].includes(st.state)) return false;
    if (!/^(door|window|opening|garage_door|motion|occupancy|presence|smoke|gas|moisture|carbon_monoxide|heat|cold|tamper|safety)$/.test(dc)) return false;
    this._openPanel(id, Object.assign({ type: "custom:hemma-binary-panel" }, name ? { name } : {}));
    return true;
  }

  _openPanel(id, content, opts) {
    if (domainOf(id) === "camera" && !(content && content.type)) content = Object.assign({ cameras: [id] }, content || {}, { type: customElements.get("hemma-cam-popup-panel") ? "custom:hemma-cam-popup-panel" : "custom:hemma-camera-panel" });
    const kind = content && content.type ? String(content.type).replace(/^custom:hemma-|-panel$/g, "") : PANELS[domainOf(id)];
    const tag = kind && "hemma-" + kind + "-panel";
    const st0 = this._hass.states[id];
    if (!tag || !customElements.get(tag) || (!["card", "battery", "calendar", "updates", "system", "recent", "cam-popup", "appliance"].includes(kind) && (!st0 || st0.state === "unavailable"))) { this._moreInfo(id); return; }
    this._closePanel(true);
    const st = this._hass.states[id];
    const t = (this._layout.rooms[this._room].tiles || []).find((x) => x.entity === id) || {};
    const name = this._customName(id, t.name) || (st ? this._shortName(id, st.attributes.friendly_name || id) : id);
    if (this._entityOnly() && st) {
      content = { ...content };
      if (kind === PANELS[domainOf(id)]) content.name = this._customName(id, content.name) ?? name;
      if (["light", "lock", "cover"].includes(kind)) {
        const labels = {};
        const collect = (key) => {
          const state = this._hass.states[key];
          if (!state || labels[key]) return;
          labels[key] = this._entityLabel(key, state.attributes.friendly_name);
          const members = state.attributes.entity_id;
          if (Array.isArray(members)) members.forEach(collect);
        };
        collect(id);
        const members = content[kind + "s"];
        if (Array.isArray(members)) members.forEach(collect);
        for (const tile of this._layout.rooms[this._room].tiles || []) {
          if (tile.name && labels[tile.entity]) labels[tile.entity] = this._customName(tile.entity, tile.name) || labels[tile.entity];
        }
        content.entity_names = labels;
      }
    }
    const core = this._core && typeof this._core.open === "function" ? this._core : null;
    if (core) {
      const from = this._tapEl && this._tapEl.isConnected && Date.now() - this._tapAt < 1000 ? this._tapEl : null;
      this._tapEl = null;
      if (kind === "media" && from && from.classList.contains("np") && window.hemmaMediaFull && this._host.classList.contains("ph")) { window.hemmaMediaFull.open(Object.assign({ entity: id, name }, content || {}, { type: undefined }), from.querySelector(".art") || from); return; }
      const still = this._focusOn() && !this._host.classList.contains("ph");
      core.open(Object.assign({}, opts || {}, { focus: still, content: Object.assign({ entity: id, name }, content || {}, { type: "custom:" + tag }) }), still ? null : this._origin(from));
      return;
    }
    const panel = document.createElement(tag);
    panel.hass = this._hass;
    try { panel.setConfig(Object.assign({ entity: id, name }, content || {}, { type: undefined })); } catch (e) { this._moreInfo(id); return; }
    panel.hass = this._hass;
    const pop = document.createElement("div");
    pop.className = "pop";
    const card = document.createElement("div");
    card.className = "card";
    card.appendChild(panel);
    pop.appendChild(card);
    pop.addEventListener("click", (e) => { if (e.target === pop) this._closePanel(); });
    this._root.appendChild(pop);
    this._pop = { el: pop, panel };
    this._esc = (e) => { if (e.key === "Escape") this._closePanel(); };
    document.addEventListener("keydown", this._esc);
  }

  _origin(el) {
    if (!el || !el.isConnected || !el.classList.contains("t")) return null;
    const key = el.dataset.e, ci = el.dataset.c, R = this._root;
    const live = () => {
      if (el.isConnected || !key) return el;
      const hit = [...R.querySelectorAll(`.main:not(.prev) .t[data-e="${window.CSS.escape(key)}"]`)].find((n) => ci == null || n.dataset.c === ci) || R.querySelector(`.main:not(.prev) .t[data-e="${window.CSS.escape(key)}"]`);
      if (hit) el = hit;
      return el;
    };
    const pick = { "ha-card": (t) => t, "#img-cell": (t) => t.querySelector(".ic"), "#name": (t) => t.querySelector(".tx b"), "#state": (t) => t.querySelector(".tx > span") };
    return { shadowRoot: { querySelector: (sel) => (pick[sel] ? pick[sel](live()) : null) }, get style() { return live().style; }, get isConnected() { return live().isConnected; }, getBoundingClientRect: () => live().getBoundingClientRect() };
  }

  _closePanel(now) {
    const p = this._pop;
    if (!p) return;
    this._pop = null;
    document.removeEventListener("keydown", this._esc);
    if (now) { p.el.remove(); return; }
    p.el.classList.add("out");
    setTimeout(() => p.el.remove(), 200);
  }

  _roomsFromCfg(cfg) {
    if (window.hemmaRooms) window.hemmaRooms.set(cfg);
    if (this._chipRaw) this._chipV = this._homeChipV(this._chipRaw);
    const S = this._hass.states, rooms = [];
    for (const v of cfg.views || []) {
      const cards = v.cards || [];
      const room = cards.find((c) => [].concat(c.template || []).includes("hemma_room"));
      if (!room || v.path === "home") continue;
      const tiles = [], raw = [];
      const walk = (c) => {
        if (!c || typeof c !== "object") return;
        if (Array.isArray(c)) { c.forEach(walk); return; }
        if (!c.entity && c.type === "custom:button-card" && c.template) { const e = this._sysEntity(c.template, c.variables); if (e) c = Object.assign({}, c, { entity: e }); }
        const cc = this._ccOf(c);
        if (cc) { if (!raw.some((x) => x.entity === cc.entity)) raw.push(cc); if (!tiles.some((t) => t.entity === cc.entity)) tiles.push({ entity: cc.entity }); return; }
        if (c.entity && c.type === "custom:button-card") {
          if (!raw.some((x) => x.entity === c.entity)) raw.push({ tpl: [].concat(c.template || []), entity: c.entity, name: typeof c.name === "string" && c.name.indexOf("[[[") < 0 ? c.name : "", V: c.variables || {} });
          const st = S[c.entity];
          const each = (c.variables || {}).show_each_light, members = st && domainOf(c.entity) === "light" && (each === true || (each !== false && c.entity === (room.variables || {}).light_group_entity)) && Array.isArray(st.attributes.entity_id) ? st.attributes.entity_id : null;
          (members || [c.entity]).forEach((e) => {
            if (tiles.some((t) => t.entity === e)) return;
            const nm = !members && typeof c.name === "string" && c.name.indexOf("[[[") < 0 ? c.name : undefined;
            tiles.push(nm ? { entity: e, name: nm } : { entity: e });
          });
        }
        ["cards", "card"].forEach((k) => c[k] && walk(c[k]));
      };
      walk(cards);
      const slug = (x) => { const s = String(x || "").trim().toLowerCase(); return (/(?!\p{Script=Latin})\p{L}/u.test(s) ? "" : s.replace(/[^a-z0-9]+/g, "")) || s.replace(/[^\p{L}\p{N}]+/gu, ""); };
      const area = Object.values(this._hass.areas || {}).find((a) => slug(a.name) === slug(v.title || v.path) || slug(a.area_id) === slug(v.path));
      const name = (typeof room.name === "string" && room.name.indexOf("[[[") < 0 && room.name.trim()) || (area && area.name) || v.title || String(v.path).replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      rooms.push({ id: v.path, name, area: area ? area.area_id : null, image: (room.variables || {}).image || "", icon: (room.variables || {}).room_icon || null, sensors: this._sensorsOf(room.variables || {}), V: room.variables || {}, tiles, cards: raw });
    }
    return rooms;
  }

  _applyRooms(cfg) {
    const glyphs = {};
    { let rt = null; const f = (n) => { if (!n || typeof n !== "object" || rt) return; if (Array.isArray(n)) { n.forEach(f); return; } if (Array.isArray(n.routes)) { rt = n.routes; return; } Object.values(n).forEach(f); }; f(cfg); this._scenesOff = !!rt && !rt.some((r) => r && !r.url); (rt || []).forEach((r) => { if (r && r.url && r.glyph) glyphs[String(r.url).split("/").pop()] = r.glyph; }); }
    const rooms = this._roomsFromCfg(cfg);
    rooms.forEach((r) => { r.glyph = glyphs[r.id] || null; });
    if (!rooms.length) return;
    const cur = (this._layout.rooms[this._room] || {}).id;
    this._layout.rooms = rooms;
    const i = rooms.findIndex((r) => r.id === cur);
    if (i >= 0) this._room = i;
    else { this._room = 0; if (this._page === "room") this._page = "home"; }
  }

  async _import() {
    const cfg = await this._hass.callWS({ type: "lovelace/config", url_path: (await this._dashGet()).desktop });
    const rooms = this._roomsFromCfg(cfg);
    const layout = { version: 4, rooms };
    await this._hass.callWS({ type: "hemma/native/save", layout, note: "Imported from the dashboard" });
    return layout;
  }

  _sensorsOf(V) {
    return { temp: V.temp_sensor_1 || V.aqi_entity_temp || null, humidity: V.humidity_sensor || V.aqi_entity_humidity || null, quality: V.quality_sensor || null, aqi: [V.aqi_entity_pm25, V.aqi_entity_pm10, V.aqi_entity_voc, V.aqi_entity_co2].filter(Boolean), lights: V.light_group_entity || null, motion: V.motion_entity || null, cameras: Array.isArray(V.cameras_list) ? V.cameras_list.filter(Boolean) : [] };
  }

  async _addSensors() {
    this._applyRooms(await this._lcfg("desktop"));
  }

  _save(note) {
    clearTimeout(this._saveT);
    this._saveT = setTimeout(() => {
      this._hass.callWS({ type: "hemma/native/save", layout: this._layout, note }).catch((e) => console.warn("Hemma native save failed", e));
    }, 400);
  }

  _sectionOf(id) {
    const d = domainOf(id);
    const hit = SECTIONS.find(([, , ds]) => ds.includes(d));
    return hit ? hit[0] : "other";
  }

  _state(id) {
    const st = this._hass.states[id];
    if (!st) return { on: false, text: "Not found" };
    const d = domainOf(id), a = st.attributes || {};
    let text;
    try { text = this._hass.formatEntityState ? this._hass.formatEntityState(st) : st.state; } catch (e) { text = st.state; }
    if (d === "light" && st.state === "on" && a.brightness != null) text = Math.round(a.brightness / 2.55) + "%";
    if (d === "climate") {
      const act = a.hvac_action, t = a.temperature;
      text = act === "cooling" && t != null ? `Cooling to ${t}°` : act === "heating" && t != null ? `Heating to ${t}°` : text;
    }
    if (text === st.state) text = String(text).charAt(0).toUpperCase() + String(text).slice(1).replace(/_/g, " ");
    if (d === "plant") text = st.state === "ok" ? "Healthy" : st.state === "problem" ? "Needs care" : text;
    if (d === "timer" && window.hemmaTimerText) text = window.hemmaTimerText(st) || text;
    const on = ["on", "open", "playing", "heat", "cool", "heat_cool", "auto", "dry", "fan_only", "unlocked"].includes(st.state) || (d === "climate" && st.state !== "off") || (d === "person" && st.state === "home") || (d === "timer" && (st.state === "active" || st.state === "paused"));
    return { on, text };
  }

  _customName(id, name) {
    const state = this._hass.states[id];
    return this._entityOnly() && state && name === state.attributes.friendly_name ? undefined : name;
  }

  _entityOnly() {
    return (this._dashV || {}).hemma_entity_name_display === "entity";
  }

  _entityLabel(id, full) {
    const entry = (this._hass.entities || {})[id] || {};
    const device = (this._hass.devices || {})[entry.device_id];
    const prefix = device && (device.name_by_user || device.name);
    const label = entry.name || full;
    if (prefix && label && label.toLowerCase().startsWith(prefix.toLowerCase() + " ")) return label.slice(prefix.length + 1).trim() || label;
    return label || prefix || id;
  }

  _fname(id, st) {
    const full = this._fullName(id, st);
    return this._entityOnly() ? this._entityLabel(id, full) : full;
  }

  _fullName(id, st) {
    const M = this._fnCache || (this._fnCache = (() => { try { return JSON.parse(localStorage.getItem("hemma_native_fn") || "{}"); } catch (e) { return {}; } })());
    const fn = st && st.attributes && st.attributes.friendly_name;
    if (fn) {
      if (M[id] !== fn) { M[id] = fn; clearTimeout(this._fnT); this._fnT = setTimeout(() => { try { localStorage.setItem("hemma_native_fn", JSON.stringify(M)); } catch (e) {} }, 2000); }
      return fn;
    }
    if (M[id]) return M[id];
    const o = String(id || "").split(".").pop().replace(/_/g, " ").trim();
    return o ? o.charAt(0).toUpperCase() + o.slice(1) : id;
  }

  _tileHtml(t, room = this._layout.rooms[this._room]) {
    if (t.entity === "__cameras") {
      const cams = ((room.sensors || {}).cameras || []), R = this._roomSensors(room);
      const busy = R.motion.some((id) => id.indexOf("event.") === 0 ? Date.now() - this._eventAt(id) < 60000 : (this._hass.states[id] || {}).state === "on");
      return `<button type="button" class="t" data-e="__cameras" data-r="${this._layout.rooms.indexOf(room)}" data-n="${cams.length}"><span class="ic"><i style="--i:${this._icon("doorbell")}"></i></span><span class="tx"><b>${esc(T("cameras.title", "Cameras"))}</b><span>${busy ? esc(T("cameras.motion", "Motion")) : esc(T("cameras.no_alerts", "No Alerts"))}</span></span></button>`;
    }
    const st = this._hass.states[t.entity], s = this._state(t.entity), d = domainOf(t.entity);
    const name = this._customName(t.entity, t.name) || this._fname(t.entity, st);
    const short = (t.name || this._entityOnly()) ? name : this._shortName(t.entity, name, room);
    return `<button type="button" class="t${s.on ? " on" : ""}" data-e="${esc(t.entity)}" style="--c:${ON_COLOR[d] || FALLBACK_C}"><span class="ic"></span><span class="tx"><b>${esc(short)}</b><span>${esc(s.text)}</span></span></button>`;
  }

  _assistGlyph() {
    let ic = "assist-fill";
    if (window.hemmaAssistIcon) ic = window.hemmaAssistIcon(this._hass);
    else { const ext = ((this._hass || {}).auth || {}).external; let keep = null; try { keep = localStorage.getItem("hemma_assist_voice"); } catch (e) {} if ((ext && ext.config && ext.config.hasAssist) || keep === "1") ic = "mic-fill"; }
    return `<i class="${ic === "mic-fill" ? "mic" : ""}" style="--i:${this._icon(ic)}"></i>`;
  }

  _icon(name) {
    return name && window.hemmaIconUrl ? `url('${window.hemmaIconUrl(name)}')` : "none";
  }

  _iconName(st) {
    const id = st.entity_id, d = domainOf(id), a = st.attributes || {}, dc = a.device_class, open = st.state === "open" || st.state === "opening";
    if (d === "light") return "light";
    if (d === "fan") return "fan";
    if (d === "humidifier") return "humidifier";
    if (d === "climate") return "thermostat";
    if (d === "plant") return "plant";
    if (d === "timer") return "timer";
    if (d === "person") return "person";
    if (d === "switch") return "plug";
    if (d === "lock") return st.state === "unlocked" ? "lock-open" : "lock";
    if (d === "cover") return dc === "curtain" ? (open ? "curtain-open" : "curtain-closed") : dc === "blind" ? (open ? "blinds-vertical-open" : "blinds-vertical-closed") : (open ? "window-shade-open" : "window-shade-closed");
    if (d === "media_player") {
      const gk = window.hemmaConsoleKind ? window.hemmaConsoleKind(id, a, this._hass) : /ps5|playstation/i.test(id) ? "playstation" : null;
      if (gk) return gk;
      if (/apple_tv/i.test(id)) return "apple_tv";
      return dc === "tv" ? "tv" : dc === "speaker" ? "speaker" : "media";
    }
    return "";
  }

  _paintIcon(ic, st, ts) {
    const dm = domainOf(st.entity_id);
    const bad = this._artBad || (this._artBad = new Map()), A = st.attributes, said = st.entity_id + "|" + (A.media_content_id || A.media_title || "");
    let pic = (["person", "script", "button", "input_button", "scene"].includes(dm) || (dm === "media_player" && (st.state === "playing" || st.state === "paused"))) && (A.entity_picture_local || A.entity_picture);
    if (pic && bad.get(st.entity_id) === said) pic = null;
    if (pic) {
      const src = this._hass.hassUrl ? this._hass.hassUrl(pic) : pic;
      if (ic.dataset.n !== src) {
        ic.dataset.n = src; ic.classList.remove("num"); ic.classList.add("pic");
        const clean = dm === "media_player" && window.hemmaArtCleanNow ? window.hemmaArtCleanNow(src) : null;
        ic.innerHTML = `<img alt="" src="${esc(clean || src)}">`;
        ic.querySelector("img").onerror = () => { if (ic.dataset.n !== src) return; bad.set(st.entity_id, said); ic.dataset.n = ""; ic.innerHTML = ""; this._paintIcon(ic, this._hass.states[st.entity_id] || st, ts); };
        if (dm === "media_player" && !clean && window.hemmaArtClean) window.hemmaArtClean(src).then((u) => { const im = ic.dataset.n === src && ic.querySelector("img"); if (im && u && im.getAttribute("src") !== u) im.src = u; });
      }
      return;
    }
    ic.classList.remove("pic");
    if (domainOf(st.entity_id) === "climate") {
      let cur = st.attributes.current_temperature;
      const t = ts && this._hass.states[ts];
      if (t && t.state !== "unknown" && t.state !== "unavailable") cur = t.state;
      if (cur != null && !isNaN(Math.round(Number(cur)))) { const n = String(Math.round(Number(cur))); if (ic.textContent !== n) { ic.textContent = n; ic.dataset.n = ""; } ic.classList.add("num"); return; }
    }
    const name = window.hemmaIconUrl ? this._iconName(st) : "";
    const url = name ? window.hemmaIconUrl(name) : "";
    if (url) {
      if (ic.dataset.n === name) return;
      ic.dataset.n = name;
      ic.innerHTML = `<i style="--i:url('${url}')"></i>`;
      this._glyphFit(ic.firstChild, url);
      return;
    }
    let el = ic.querySelector("ha-state-icon");
    if (!el) { ic.innerHTML = ""; el = document.createElement("ha-state-icon"); ic.appendChild(el); }
    el.hass = this._hass; el.stateObj = this._glyphState(st);
  }

  _glyphState(st) {
    return ["light", "fan", "switch", "media_player"].includes(domainOf(st.entity_id)) && st.state !== "on" ? { ...st, state: "on" } : st;
  }

  _shortName(id, name, R = this._layout.rooms[this._room]) {
    const H = this._hass, reg = (H.entities || {})[id] || {}, dev = (H.devices || {})[reg.device_id];
    if (this._entityOnly()) return this._entityLabel(id, name);
    const room = R.name;
    if (reg.name) return reg.name;
    for (const pre of [dev && (dev.name_by_user || dev.name), room]) {
      if (pre && name.toLowerCase().startsWith(String(pre).toLowerCase() + " ") && name.length > pre.length + 1) return name.slice(pre.length + 1);
    }
    return name;
  }

  _go(page, room) {
    if (page === "home" || page === "room") this._catRoom = null;
    const from = this._page || "room", fromRoom = this._room;
    this._from = from;
    this._page = page;
    if (room != null) this._room = room;
    history.replaceState(null, "", "/hemma/" + (page === "room" ? this._layout.rooms[this._room].id : page === "home" || page === "scenes" ? page : "c-" + page));
    this._render(this._how(from, page, fromRoom));
    if (this._pvFrame) this._pvPushSoon(null, true);
    if (PV) { try { const o = window.frameElement && window.frameElement._pvOwner; if (o) o._pvSideMark(); } catch (e) {} }
  }

  _how(from, to, fromRoom) {
    if (from === to && (to !== "room" || fromRoom === this._room)) return null;
    if (this._host.classList.contains("focus") && (from === "home" || from === "room") && (to === "home" || to === "room")) return null;
    const fcat = (p) => CATS.some(([k]) => k === p);
    if (this._host.classList.contains("focus") && !this._host.classList.contains("ph") && (fcat(from) || fcat(to)) && from !== "scenes" && to !== "scenes") {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
      if (!(fcat(from) && fcat(to))) return null;
      this._fsDir = CATS.findIndex(([k]) => k === to) < CATS.findIndex(([k]) => k === from) ? -1 : 1;
      return "fswap";
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const cat = (p) => p !== "home" && p !== "room" && p !== "scenes";
    if (this._host.classList.contains("ph")) {
      const solo = !this._root.querySelector(".main.under");
      if (solo && from === "home" && to === "room") return "push";
      if (solo && from === "room" && to === "home") return "pop";
      if (solo && (from === "home" || from === "room" || cat(from)) && (to === "home" || to === "room" || cat(to))) return "filter";
      return from === "home" ? "sheetIn" : to === "home" ? "sheetOut" : null;
    }
    if (from === "home") return cat(to) ? "rise" : "push";
    if (to === "home") return cat(from) ? "return" : "pop";
    if (from === "room" && to === "room") return null;
    if (cat(from) && cat(to)) return null;
    return "fade";
  }

  _glassFx(el, into, ms, delay) {
    const v = "visible", f = (a, b) => (into ? [b, a] : [a, b]), o = { duration: ms, delay: delay || 0, easing: into ? "cubic-bezier(0.25, 0.1, 0.25, 1)" : "cubic-bezier(0.3, 0, 0.8, 0.6)", fill: into ? "backwards" : "forwards" }, out = [];
    el.style.transformOrigin = "50% 50%";
    out.push(el.animate(f({ transform: "scale(1)", visibility: v }, { transform: `scale(${into ? 1.12 : 1.32})`, visibility: v }), o));
    ["::before", "::after"].forEach((pe) => { try { out.push(el.animate(f({ opacity: 1 }, { opacity: 0 }), Object.assign({ pseudoElement: pe }, o))); } catch (e) {} });
    [...el.children].forEach((c) => out.push(c.animate(c.tagName === "U" ? f({ opacity: 1 }, { opacity: 0 }) : f({ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(5px)" }), o)));
    return out;
  }


  _vacWarm() {
    if (this._vacAsk || !this._hass) return;
    this._vacAsk = true;
    if (!this._vacAreas) { try { this._vacAreas = JSON.parse(localStorage.getItem("hemma_vac_areas") || "null"); } catch (e) {} }
    const had = JSON.stringify(this._vacAreas || {});
    this._hass.callWS({ type: "hemma/vacuum/areas" }).then((m) => {
      this._vacAreas = m || {};
      try { localStorage.setItem("hemma_vac_areas", JSON.stringify(this._vacAreas)); } catch (e) {}
      if (JSON.stringify(this._vacAreas) !== had && this._page === "room") this._render();
    }, () => { if (!this._vacAreas) this._vacAreas = {}; });
  }

  _vacBadge(room) {
    if (!room || !room.area) return "";
    if (!room.area || (room.V && room.V.show_vacuum === false)) return "";
    this._vacWarm();
    const vid = Object.keys(this._vacAreas || {}).find((v) => (this._vacAreas[v] || []).includes(room.area));
    const st = vid && this._hass.states[vid];
    if (!st || st.state === "unavailable") return "";
    const here = st.state === "cleaning";
    let sub = st.state;
    try { sub = this._hass.formatEntityState(st); } catch (e) {}
    return `<div class="bd" data-vac="${esc(vid)}" data-area="${esc(room.area)}" role="button" tabindex="0"><i class="mo mv" style="--i:${this._icon(here ? "vacuum-clean" : "vacuum")}"></i><div><b>${esc(T("vacuum.title", "Vacuum"))}</b><span>${esc(sub)}</span></div></div>`;
  }

  _depthTop(top, out, o) {
    const res = [];
    if (!top) return res;
    [...top.children].forEach((c) => {
      const right = c.matches(".wx"), dx = right ? -10 : 10;
      c.style.transformOrigin = right ? "100% 60%" : "0 60%";
      const far = { transform: `translate(${dx}px, 14px) scale(0.95)`, opacity: 0 }, near = { transform: "translate(0px, 0px) scale(1)", opacity: 1 };
      res.push([c, out ? [near, far] : [far, near], o]);
    });
    return res;
  }

  _popSwipe(e) {
    const t = e.touches[0] || e.changedTouches[0], P = window.hemmaPopup, el = P && P.element, sur = P && P.surface;
    if (e.type === "touchstart") {
      this._psw = null;
      if (!el || !sur || el.hasAttribute("closing") || e.touches.length !== 1 || !t || t.clientX > 24 || !this._host.classList.contains("ph")) return false;
      this._psw = { el, sur, sc: el.shadowRoot && el.shadowRoot.querySelector(".scrim"), x0: t.clientX, y0: t.clientY, pts: [[t.clientX, e.timeStamp]], on: false };
      if (el.hasAttribute("deep")) {
        const dp = this._deepPage(el), wrap = dp && dp.known ? dp.wrap : null;
        if (dp && !dp.known) Object.assign(this._psw, { wrap: dp.wrap, A: null, B: null, C: dp.wrap, bk: dp.bk, gen: true });
        if (wrap) Object.assign(this._psw, { wrap, A: wrap.querySelector(":scope > .main, :scope > .one"), B: wrap.querySelector(":scope > .list, :scope > .two"), C: wrap.querySelector(":scope > .lbp"), bk: wrap.querySelector(":scope > .lbp .lb, :scope > .list .back, :scope > .two .back, .back") });
      }
      if (!this._psw.wrap) { this._psw = null; return false; }
      this._psw.ps = this._psw.wrap._push || null;
      e.stopImmediatePropagation();
      return true;
    }
    if (this._psw && this._psw.wrap) return this._popBack(e, t);
    return false;
  }

  _deepPage(el) {
    const q = [el], hits = [];
    let wrap = null;
    for (let i = 0; q.length && i < 4000 && !wrap; i++) { const n = q.shift(); if (n.shadowRoot) { wrap = n.shadowRoot.querySelector(".wrap.deep, .wrap.libon"); n.shadowRoot.querySelectorAll(".back, .bback, .lb, .rclose, [data-back]").forEach((b) => hits.push(b)); q.push(...n.shadowRoot.children); } q.push(...n.children); }
    if (wrap) return { wrap, known: true };
    const bk = hits.find((b) => b.getBoundingClientRect().width > 0);
    return bk ? { wrap: bk.closest(".wrap") || bk.parentElement, bk, known: false } : null;
  }

  _popBack(e, t) {
    const w = this._psw, W = window.innerWidth, A = w.A, B = w.B;
    e.stopImmediatePropagation();
    const put = (px, ms) => {
      const p = Math.max(0, Math.min(1, px / W)), tr = ms ? `transform ${ms}ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity ${ms}ms ease` : "none";
      if (B) { B.style.transition = tr; B.style.transform = `translateX(${px.toFixed(1)}px)`; B.style.opacity = "1"; }
      if (A) { A.style.transition = tr; A.style.transform = `translateX(${(-30 * (1 - p)).toFixed(2)}%)`; A.style.opacity = p.toFixed(3); }
    };
    const clear = () => [A, B].forEach((n) => n && ["transition", "transform", "opacity"].forEach((k) => n.style.removeProperty(k)));
    if (e.type === "touchmove") {
      const dx = t.clientX - w.x0, dy = t.clientY - w.y0;
      if (!w.on) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { this._psw = null; return true; }
        if (dx < 8 || dx < Math.abs(dy)) return true;
        w.on = true; w.x0 = t.clientX - 1;
        if (w.ps && !w.ps.start()) w.ps = null;
      }
      e.preventDefault();
      w.pts.push([t.clientX, e.timeStamp]); if (w.pts.length > 6) w.pts.shift();
      if (w.ps) w.ps.move(t.clientX - w.x0);
      else if (A && B) put(Math.max(0, t.clientX - w.x0), 0);
      else if (w.C) { w.C.style.transition = "none"; w.C.style.transform = `translateX(${Math.max(0, t.clientX - w.x0).toFixed(1)}px)`; }
      return true;
    }
    this._psw = null;
    if (!w.on) return true;
    const a = w.pts[0], b = w.pts[w.pts.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0, x = Math.max(0, b[0] - w.x0);
    const go = w.force || e.type === "touchcancel" && x > 4 || (x > W * 0.33 && v > -0.2) || v > 0.45, ms = Math.round(go ? 160 + 220 * (1 - x / W) : 260);
    if (w.ps) { w.ps.end(go, () => this._edgeBack(w.bk)); return true; }
    if ((!A || !B) && w.C) {
      const C = w.C, done = () => { C.style.transition = "none"; C.style.removeProperty("transform"); requestAnimationFrame(() => C.style.removeProperty("transition")); if (go && w.gen) C.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" }); };
      C.style.transition = `transform ${ms}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
      C.style.transform = go ? `translateX(${W}px)` : "translateX(0px)";
      setTimeout(() => { if (go) this._edgeBack(w.bk); done(); }, ms);
      return true;
    }
    if (!A || !B) { if (go) this._edgeBack(w.bk); return true; }
    if (go) { put(W, ms); setTimeout(() => { this._edgeBack(w.bk); clear(); }, ms); }
    else { put(0, ms); if (A) A.style.opacity = "0"; if (B) B.style.transform = "none"; setTimeout(clear, ms); }
    return true;
  }

  _camSwipe(e) {
    const t = e.touches[0] || e.changedTouches[0];
    if (e.type === "touchstart") {
      this._csw = null;
      const ha = document.querySelector("home-assistant"), host = (ha && ha.shadowRoot) || document.body;
      const pg = host.querySelector("hemma-camera-page");
      if (!pg || host.querySelector("hemma-camera-view") || !pg._peer || e.touches.length !== 1 || !t || t.clientX > 24) return false;
      this._csw = { pg, x0: t.clientX, y0: t.clientY, pts: [[t.clientX, e.timeStamp]], on: false };
      e.stopImmediatePropagation();
      return true;
    }
    const w = this._csw;
    if (!w) return false;
    e.stopImmediatePropagation();
    if (e.type === "touchmove") {
      const dx = t.clientX - w.x0, dy = t.clientY - w.y0;
      if (!w.on) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { this._csw = null; return true; }
        if (dx < 8 || dx < Math.abs(dy)) return true;
        w.on = true; w.x0 = t.clientX - 1;
      }
      e.preventDefault();
      w.pts.push([t.clientX, e.timeStamp]); if (w.pts.length > 6) w.pts.shift();
      w.pg._dragTo(t.clientX - w.x0);
      return true;
    }
    this._csw = null;
    if (!w.on) return true;
    const a = w.pts[0], b = w.pts[w.pts.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0, x = Math.max(0, b[0] - w.x0);
    w.pg._dragEnd((x > window.innerWidth * 0.33 && v > -0.2) || v > 0.45, x);
    return true;
  }

  _glFlag() {
    const on = this.isConnected && this._host.classList.contains("glass") && !this._host.classList.contains("gd");
    if (document.documentElement.classList.contains("hemma-gl") !== on) document.documentElement.classList.toggle("hemma-gl", on);
  }

  _swipeTouch(e) {
    const t = e.touches[0] || e.changedTouches[0];
    if (this._camSwipe(e)) return;
    if (this._fullSwipe(e)) return;
    if (this._popSwipe(e)) return;
    { const ha = document.querySelector("home-assistant"), host = (ha && ha.shadowRoot) || document.body; if (host.querySelector("hemma-camera-page, hemma-camera-view")) return; }
    if (window.hemmaPopup && window.hemmaPopup.surface) return;
    if (e.type === "touchstart") {
      if (this._sw && this._sw.settling) { e.stopImmediatePropagation(); return; }
      this._sw = null;
      if (e.touches.length !== 1 || !t || t.clientX > 24 || this._page !== "room" || this._edit || this._pop || this._xing || !this._host.classList.contains("ph") || !this.isConnected) return;
      if (document.querySelector("dialog[open], ha-more-info-dialog") || (this._core && this._core.isOpen && this._core.isOpen())) return;
      this._sw = { x0: t.clientX, y0: t.clientY, pts: [[t.clientX, e.timeStamp]], on: false, p: 0 };
      e.stopImmediatePropagation();
      return;
    }
    const sw = this._sw;
    if (!sw || sw.settling) return;
    e.stopImmediatePropagation();
    if (e.type === "touchmove") {
      const dx = t.clientX - sw.x0, dy = t.clientY - sw.y0;
      if (!sw.on) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { this._sw = null; return; }
        if (dx < 8 || dx < Math.abs(dy)) return;
        sw.on = true; sw.x0 = t.clientX - 1;
        this._go("home");
        if (!sw.fin) { this._sw = null; return; }
      }
      e.preventDefault();
      sw.pts.push([t.clientX, e.timeStamp]); if (sw.pts.length > 6) sw.pts.shift();
      this._swipeSet(Math.max(0, Math.min(1, (t.clientX - sw.x0) / sw.V)));
      return;
    }
    if (!sw.on) { this._sw = null; return; }
    if (e.type === "touchcancel") { this._swipeEnd(true); return; }
    const a = sw.pts[0], b = sw.pts[sw.pts.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;
    this._swipeEnd(sw.p > 0.33 && v > -0.2 || v > 0.45);
  }

  _edgeBack(bk) {
    const now = performance.now();
    if (!bk || now - (this._backAt || 0) < 700) return;
    this._backAt = now;
    window._hemmaQuietTap = true;
    try { bk.click(); } finally { window._hemmaQuietTap = false; }
  }

  _overlay() {
    const ha = document.querySelector("home-assistant"), host = (ha && ha.shadowRoot) || document.body;
    const full = host.querySelector(".hemma-media-full") || document.querySelector(".hemma-media-full");
    if (full) {
      const p = full.querySelector("hemma-media-panel"), w = p && p.shadowRoot && p.shadowRoot.querySelector(".wrap");
      if (w && w.classList.contains("libon")) return { bk: w.querySelector(":scope > .lbp .lb"), wrap: w, C: w.querySelector(":scope > .lbp"), el: full };
      if (w && w.classList.contains("rem")) return { bk: w.querySelector(".rpage .rclose"), wrap: w, el: full };
      return { block: true };
    }
    const P = window.hemmaPopup, el = P && P.element;
    if (el && el.isConnected && P.surface && !el.hasAttribute("closing")) {
      if (!el.hasAttribute("deep")) return { block: true };
      const q = [el];
      let wrap = null;
      for (let i = 0; q.length && i < 4000 && !wrap; i++) { const n = q.shift(); if (n.shadowRoot) { wrap = n.shadowRoot.querySelector(".wrap.deep, .wrap.libon, .wrap.rem"); q.push(...n.shadowRoot.children); } q.push(...n.children); }
      const bk = wrap && wrap.querySelector(":scope > .lbp .lb, :scope > .list .back, :scope > .two .back, .rpage .rclose, .back");
      if (bk) return { block: true, bk };
      const dp = this._deepPage(el);
      return { block: true, bk: dp && dp.bk };
    }
    if (host.querySelector("hemma-camera-page, hemma-camera-view")) return { block: true };
    return null;
  }

  _fullSwipe(e) {
    const t = e.touches[0];
    if (e.type !== "touchstart" || e.touches.length !== 1 || !t || t.clientX > 24 || !this._host.classList.contains("ph")) return false;
    const ov = this._overlay();
    if (!ov || !ov.el || !ov.wrap) return false;
    this._psw = { el: ov.el, x0: t.clientX, y0: t.clientY, pts: [[t.clientX, e.timeStamp]], on: false, wrap: ov.wrap, A: null, B: null, C: ov.C || null, bk: ov.bk };
    e.stopImmediatePropagation();
    return true;
  }

  _appEdge(e) {
    const p = e.composedPath()[0];
    if (!p || p.tagName !== "HOME-ASSISTANT-MAIN" || (e.detail && e.detail.open === false) || performance.now() - (this._haOwn || 0) < 400) return;
    if (!this.isConnected || !this._host.classList.contains("ph") || this._edit) return;
    const now = performance.now(), sw = this._sw;
    const ov = this._overlay();
    if (!(sw || ov || this._psw || this._page !== "home" || now - (this._edgeAt || 0) < 700)) return;
    e.stopImmediatePropagation();
    this._edgeAt = now;
    if (this._psw && this._psw.wrap && this._psw.on) { this._psw.force = true; return; }
    if (ov) { this._psw = null; if (ov.bk) this._edgeBack(ov.bk); return; }
    if (sw && sw.on) { if (!sw.settling && sw.fin) this._swipeEnd(true); return; }
    this._sw = null;
    if (this._page !== "home" && !this._xing) this._go("home");
  }

  _swipeSet(p) {
    const sw = this._sw;
    sw.p = p;
    sw.a.forEach((c) => { c.style.transform = `translateX(${(p * sw.V).toFixed(1)}px)`; });
    sw.b.forEach((c) => { c.style.transform = `translateX(${(-(1 - p) * sw.V).toFixed(1)}px)`; });
  }

  _swipeEnd(go) {
    const sw = this._sw, to = go ? 1 : 0, ms = Math.round(180 + 260 * Math.abs(to - sw.p)), o = { duration: ms, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" };
    sw.settling = true;
    const all = sw.a.map((c) => [c, sw.p * sw.V, to * sw.V]).concat(sw.b.map((c) => [c, -(1 - sw.p) * sw.V, -(1 - to) * sw.V]));
    const an = all.map(([c, x0, x1]) => c.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], o));
    const done = () => {
      all.forEach(([c]) => { c.style.transform = ""; });
      an.forEach((x) => { try { x.cancel(); } catch (e) {} });
      (sw.held || []).forEach((x) => { try { x.cancel(); } catch (e) {} });
      if (go) { sw.prev.remove(); this._sw = null; sw.fin(); return; }
      sw.next.remove();
      sw.prev.classList.remove("prev");
      const y = sw.prev.scrollTop;
      this._page = "room"; this._from = "home";
      history.replaceState(null, "", "/hemma/" + this._layout.rooms[this._room].id);
      this._sw = null;
      sw.fin();
      this._render(null);
      const m = this._root.querySelector(".main:not(.prev):not(.under)");
      if (m) m.scrollTop = y;
    };
    an[0] ? an[0].finished.then(done, done) : done();
  }

  _afterXing(f) {
    if (!this._xing) { requestAnimationFrame(f); return; }
    (this._xingQ = this._xingQ || []).push(f);
  }

  _transition(how, prev, next) {
    const R = this._root, col = R.querySelector(".col"), held = [];
    const E = "cubic-bezier(0.32, 0.72, 0, 1)", FX = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
    const glassHost = this._host.classList.contains("glass") && !((how === "push" || how === "pop") && this._host.classList.contains("gbd")), moved = [];
    const A1 = (el, kf, o) => { const a = el.animate(kf, Object.assign({ fill: "both" }, o)); a.pause(); held.push(a); return a; };
    const A0 = (el, kf, o) => {
      const npm = kf.some((k) => "opacity" in k) && el.querySelector && !el.matches(".npm") && el.querySelector(".npm");
      if (!npm) return A1(el, kf, o);
      const ko = kf.map((k) => { const r = { opacity: "opacity" in k ? k.opacity : 1 }; if ("offset" in k) r.offset = k.offset; return r; });
      const kt = kf.map((k) => { const r = Object.assign({}, k); delete r.opacity; return r; });
      let first = kt.some((k) => Object.keys(k).some((x) => x !== "offset")) ? A1(el, kt, o) : null;
      const walk = (n) => [...n.children].forEach((c) => {
        if (c === npm) {
          ["::before", "::after"].forEach((pe) => { const a = A1(c, ko, Object.assign({ pseudoElement: pe }, o)); first = first || a; });
          [...c.children].forEach((k) => { const a = A1(k, ko, o); first = first || a; });
        } else if (c.contains(npm)) walk(c);
        else { const a = A1(c, ko, o); first = first || a; }
      });
      walk(el);
      return first;
    };
    const A = (el, kf, o) => {
      if (!el) return null;
      if (!glassHost || el.matches(".top")) return A0(el, kf, o);
      const text = el.matches("h3");
      const fades = !text && kf.some((k) => "opacity" in k) && !kf.some((k) => "transform" in k);
      if (fades) { if (+kf[kf.length - 1].opacity === 0) { el.style.visibility = "hidden"; moved.push([el, "visibility"]); } return null; }
      if (!kf.some((k) => "transform" in k)) return text ? A0(el, kf, o) : null;
      if (!kf.some((k) => /translate[XY]\(/.test(String(k.transform || "")))) return text ? A0(el, kf.map((k) => { const r = Object.assign({}, k); delete r.transform; return r; }), o) : null;
      const cs = getComputedStyle(el), bx = cs.position === "relative" ? parseFloat(cs.left) || 0 : 0, by = cs.position === "relative" ? parseFloat(cs.top) || 0 : 0;
      const out = kf.map((k) => {
        const t = String(k.transform || "none"), x = (t.match(/translateX\((-?[\d.]+)px\)/) || [])[1], y = (t.match(/translateY\((-?[\d.]+)px\)/) || [])[1];
        const r = { left: (+(x || 0) + bx) + "px", top: (+(y || 0) + by) + "px" };
        if ("offset" in k) r.offset = k.offset;
        if (text) ["opacity", "filter"].forEach((p) => { if (p in k) r[p] = k[p]; });
        return r;
      });
      if (cs.position === "static") { el.style.position = "relative"; moved.push([el, "position"]); }
      return A0(el, out, o);
    };
    const kids = (m, skip) => [...m.children].filter((c) => !c.matches(skip || ".top"));
    const waits = [];
    const end = (ms, f, keep) => waits.push([ms, () => { if (!keep) prev.remove(); next.style.zIndex = ""; held.forEach((a) => { try { a.cancel(); } catch (e) {} }); moved.forEach(([el, k]) => el.style.removeProperty(k)); if (f) f(); }]);
    prev.classList.add("prev");
    const back = R.querySelector(".hdr .back");
    const OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)", pill = this._host.classList.contains("ph") && R.querySelector(".hdr .pill");
    if (pill && this._pillFrom !== -1 && this._pillFrom !== +pill.classList.contains("gone")) {
      const into = !!this._pillFrom, v = "visible", o = into ? { duration: 340, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" } : { duration: 440, easing: OUT };
      const f = (a, b) => (into ? [b, a] : [a, b]);
      pill.style.transformOrigin = "50% 50%";
      A0(pill, into ? f({ transform: "scale(1)" }, { transform: "scale(1.18)" }) : f({ transform: "scale(1)", visibility: v, opacity: 1 }, { transform: "scale(1.18)", visibility: v, opacity: 1 }), o);
      const glass = this._host.classList.contains("glass");
      if (glass && !into) ["::before", "::after"].forEach((pe) => A0(pill, f({ opacity: 1 }, { opacity: 0 }), Object.assign({ pseudoElement: pe }, o)));
      else if (!glass) A0(pill, f({ opacity: 1 }, { opacity: 0 }), o);
      [...pill.children].forEach((c) => { if (c.tagName === "U") { if (!into) A0(c, f({ opacity: 1 }, { opacity: 0 }), o); } else A0(c, f({ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)" }), o); });
    }
    if (how === "filter") {
      const home = this._page === "home", toRoom = this._page === "room", fromRoom = this._from === "room", roomy = toRoom || fromRoom;
      const top0 = prev.scrollTop < 8, TL = ".t, .sc, .np, .cam, .encard, .chip";
      const keep = roomy ? ".top" : ".top, .chips";
      const leaves = (el) => (el.matches(TL) || !el.querySelector(TL) ? [el] : [...el.children].flatMap(leaves));
      const H = window.innerHeight, seen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > -40 && r.top < H + 40; };
      const DEC = "cubic-bezier(0.16, 1, 0.3, 1)", rise = home ? 0 : toRoom ? 24 : 56, LAG = home ? 0 : roomy ? 70 : 120;
      const OUTD = roomy ? 200 : home ? 300 : 300, IND = roomy ? 300 : 460;
      const sink = { transform: "translateY(10px) scale(0.94)", opacity: 0 }, rest = { transform: "translateY(0px) scale(1)", opacity: 1 };
      const orig = (el) => { const r = el.getBoundingClientRect(), cx = window.innerWidth / 2; el.style.transformOrigin = el.matches(".top") ? "0 50%" : `${(cx - r.left).toFixed(1)}px ${(H * 0.3 - r.top).toFixed(1)}px`; moved.push([el, "transform-origin"]); };
      next.scrollTop = 0;
      const pt = prev.querySelector(":scope > .top"), nt = next.querySelector(":scope > .top");
      // Now Playing stays where it was, like the badge row: the cards Home showed hold still and only what follows rises.
      let pin = null;
      if (!roomy && top0) {
        const ph = prev.querySelector(":scope > h3.nph"), pn = prev.querySelector(":scope > .nps"), h = next.querySelector(":scope > h3.nph"), n = next.querySelector(":scope > .nps");
        const a = pn && pn.firstElementChild, b = n && n.firstElementChild;
        if (ph && h && a && b) {
          const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), ha = ph.getBoundingClientRect(), hb = h.getBoundingClientRect();
          if (Math.abs(ra.top - rb.top) < 1.5 && Math.abs(ra.left - rb.left) < 1.5 && Math.abs(ra.height - rb.height) < 1.5 && Math.abs(ha.top - hb.top) < 1.5) pin = { ph, pn, h, n, keep: [...pn.children].filter((x) => x.getBoundingClientRect().height > 0).length, stay: [...n.children].filter((x) => x.getBoundingClientRect().height > 0).length };
        }
      }
      if (!home && !roomy) {
        const done = (an, el) => { if (an) { const h = () => { el.style.visibility = "hidden"; }; an.finished.then(h, h); } };
        prev.querySelectorAll(":scope > .chips").forEach((c) => { c.style.visibility = "hidden"; });
        if (pt && top0) { this._depthTop(pt, true, { duration: 460, delay: 60, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" }).forEach(([el, kf, o]) => { moved.push([el, "transform-origin"]); A0(el, kf, o); }); setTimeout(() => { pt.style.visibility = "hidden"; }, 560); }
        else if (pt) pt.style.visibility = "hidden";
        kids(prev, ".top, .chips").forEach((c) => {
          if (!seen(c) || (pin && (c === pin.ph || c === pin.pn))) { c.style.visibility = "hidden"; return; }
          done(A0(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 90, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" }), c);
        });
        if (nt) A0(nt, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 120, easing: "ease-out" });
        let k = 0;
        kids(next, ".top, .chips").forEach((c) => {
          if (pin && c === pin.h) return;
          if (pin && c === pin.n) {
            [...c.children].slice(pin.keep).forEach((x) => { const d = 220 + Math.min(6, k++) * 35; A0(x, [{ transform: "translateY(110px)", opacity: 0 }, { transform: "translateY(0px)", opacity: 1 }], { duration: 520, delay: d, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" }); });
            return;
          }
          if (c.matches(".bds")) { A0(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 100, easing: "ease-out" }); return; }
          const d = 220 + Math.min(6, k++) * 35;
          A0(c, [{ transform: "translateY(110px)" }, { transform: "translateY(0px)" }], { duration: 520, delay: d, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" });
          leaves(c).forEach((l) => A0(l, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: d, easing: "ease-out" }));
        });
        end(1050);
      } else {
      if (top0 && !roomy) prev.querySelectorAll(":scope > .chips").forEach((c) => { c.style.visibility = "hidden"; });
      if (!top0 && pt) pt.style.visibility = "hidden";
      if (!top0) prev.querySelectorAll(":scope > .chips").forEach((c) => { c.style.visibility = "hidden"; });
      kids(prev, top0 && !roomy ? ".chips" : top0 ? ".sveil" : ".top, .chips").forEach((c) => {
        if (!seen(c) || (pin && c === pin.ph)) { c.style.visibility = "hidden"; return; }
        if (pin && c === pin.pn) {
          [...c.children].forEach((x, i) => { if (i < pin.stay) { x.style.visibility = "hidden"; moved.push([x, "visibility"]); return; } const ao = A0(x, [{ transform: "translateY(0px)", opacity: 1 }, { transform: "translateY(10px)", opacity: 0 }], { duration: OUTD, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" }); if (ao) { const hide = () => { x.style.visibility = "hidden"; }; ao.finished.then(hide, hide); } });
          return;
        }
        orig(c);
        const ao = A0(c, home && !fromRoom ? [{ transform: "translateY(0px)", opacity: 1 }, { transform: "translateY(10px)", opacity: 0 }] : home ? [{ opacity: 1 }, { opacity: 0 }] : roomy ? [rest, sink] : [rest, { transform: "translateY(16px) scale(0.97)", opacity: 0 }], { duration: OUTD, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" });
        if (ao) { const hide = () => { c.style.visibility = "hidden"; }; ao.finished.then(hide, hide); }
      });
      if (nt && home && !roomy) this._depthTop(nt, false, { duration: 480, delay: 100, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" }).forEach(([el, kf, o]) => { moved.push([el, "transform-origin"]); A0(el, kf, o); });
      else if (nt) { orig(nt); A0(nt, home ? [sink, rest] : [{ opacity: 0 }, { opacity: 1 }], { duration: home ? (roomy ? 340 : 480) : 260, delay: home ? (roomy ? 90 : 100) : LAG, easing: home ? (roomy ? DEC : "cubic-bezier(0.25, 0.1, 0.25, 1)") : "ease-out" }); }
      let nth = 0;
      kids(next, keep).forEach((c) => {
        if (pin && (c === pin.h || c === pin.n)) return;
        const st = !home && !roomy && !c.matches(".chips, .bds") ? Math.min(4, nth++) * 40 : 0;
        if (home) { orig(c); A0(c, roomy ? [sink, rest] : [{ transform: "translateY(12px) scale(0.97)", opacity: 0 }, rest], { duration: roomy ? 360 : 480, delay: roomy ? 90 : 100, easing: roomy ? DEC : "cubic-bezier(0.25, 0.1, 0.25, 1)" }); return; }
        if (c.matches(".chips, .bds")) { A0(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: LAG, easing: "ease-out" }); return; }
        A0(c, [{ transform: `translateY(${rise}px)` }, { transform: "translateY(0px)" }], { duration: toRoom ? 360 : 560, delay: LAG + st, easing: roomy ? DEC : "cubic-bezier(0.2, 0.9, 0.3, 1)" });
        leaves(c).forEach((l) => { A0(l, [{ opacity: 0 }, { opacity: 1 }], { duration: roomy ? 240 : 320, delay: LAG + st, easing: "ease-out" }); });
      });
      end(roomy ? 560 : 860);
      }
    } else if ((how === "push" || how === "pop") && !this._host.classList.contains("ph")) {
      // Apple's push: the arriving page and its photo slide in over the page it left, which drifts a third of the way under it.
      const push = how === "push", W = window.innerWidth, o = push ? { duration: 340, easing: "cubic-bezier(0.4, 0.1, 0.2, 1)" } : { duration: 300, easing: "cubic-bezier(0.5, 0.5, 0, 1)" };
      const top = push ? next : prev, under = push ? prev : next, bdl = [...R.children].find((n) => n.classList && n.classList.contains("bdl")), H = this._host;
      const was = { gph: H.style.getPropertyValue("--gph"), gpg: H.style.getPropertyValue("--gpg") }, to = this._gphTo;
      const photo = H.classList.contains("glass") && !!was.gph && to;
      const now = photo ? { gph: to.url, gpg: to.gpg } : was;
      if (photo) Promise.all(to.srcs.map((u) => this._pblob && this._pblob.get(u))).then(([b1, b2]) => { if (typeof b1 === "string") now.gph = `url("${b1}")`; if (typeof b2 === "string") now.gpg = `url("${b2}")`; layers.forEach(([el, v]) => { if (v === now) { el.style.setProperty("--gph", now.gph); el.style.setProperty("--gpg", now.gpg); } }); });
      const layers = [];
      const copy = (v, z) => { const c = bdl.cloneNode(false); c.classList.add("slx"); Object.assign(c.style, { position: "fixed", left: "0px", top: "0px", width: W + "px", height: window.innerHeight + "px", zIndex: String(z), pointerEvents: "none" }); if (v.gph) { c.style.setProperty("--gph", v.gph); c.style.setProperty("--gpg", v.gpg); } layers.push([c, v]); return c; };
      const upper = push ? now : was, lower = push ? was : now;
      const rLow = bdl && copy(lower, 0), rTop = bdl && copy(upper, 0);
      if (bdl) { bdl.after(rLow); rLow.after(rTop); }
      // Safari frosts a moving page's glass only against what is inside that page, so each page carries its own photo.
      const inside = (pane, v) => { if (!bdl) return; const c = copy(v, -1), r = pane.getBoundingClientRect(); c.style.position = "absolute"; c.style.left = (-r.left) + "px"; c.style.top = (pane.scrollTop - r.top) + "px"; pane.prepend(c); };
      inside(top, upper); inside(under, lower);
      top.style.zIndex = "2"; under.style.zIndex = "1";
      [top, under, rTop, rLow].forEach((el) => { if (el) el.style.willChange = "transform"; });
      H.classList.add("xslide");
      next.scrollTop = 0;
      const far = W, drift = -0.3 * W;
      const mv = (el, a, b) => el && A1(el, [{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }], o);
      const bk = push ? (this._backNew && back) : this._backGhost;
      if (!push) this._backGhost = null;
      if (push) { mv(top, far, 0); mv(rTop, far, 0); mv(under, 0, drift); mv(rLow, 0, drift); if (bk) { mv(bk, far, 0); this._backNew = false; } }
      else { mv(top, 0, far); mv(rTop, 0, far); mv(under, drift, 0); mv(rLow, drift, 0); if (bk) mv(bk, 0, far); }
      end(o.duration + 40, () => {
        if (photo && to && this._gph === to.url && H.style.getPropertyValue("--gph") !== now.gph) { H.style.setProperty("--gph", now.gph); H.style.setProperty("--gpg", now.gpg); }
        layers.forEach(([el]) => el.remove());
        if (!push && bk) bk.remove();
        H.classList.remove("xslide");
        under.style.zIndex = ""; top.style.zIndex = ""; under.style.willChange = ""; top.style.willChange = "";
      });
    } else if (how === "push" || how === "pop") {
      const dir = how === "pop" ? -1 : 1, V = Math.max(next.clientWidth, window.innerWidth), o = { duration: 480, easing: "cubic-bezier(0.3, 0, 0, 1)" };
      const ph = this._host.classList.contains("ph"), AX = ph ? A0 : A, skip = ph ? ":not(*)" : ".top";
      const pt = prev.querySelector(".top");
      if (pt && !ph) pt.style.visibility = "hidden";
      next.scrollTop = 0;
      const sw = this._sw && this._sw.on && how === "pop" ? this._sw : null;
      if (sw) {
        sw.prev = prev; sw.next = next; sw.V = V; sw.a = kids(prev, skip); sw.b = kids(next, skip);
        this._swipeSet(sw.p || 0);
      } else {
        kids(prev, skip).forEach((c) => AX(c, [{ transform: "translateX(0px)" }, { transform: `translateX(${-dir * V}px)` }], o));
        kids(next, skip).forEach((c) => AX(c, [{ transform: `translateX(${dir * V}px)` }, { transform: "translateX(0px)" }], o));
        end(520);
      }
    } else if (how === "rise") {
      prev.style.opacity = "0";
      const head = kids(next, ".top, h3, .grid, .scg, .nps, .scs, .encard, .empty").filter((c) => c.matches(".chips"));
      const body = kids(next).filter((c) => !head.includes(c)), H = window.innerHeight;
      const lift = Math.min(110, H * 0.12);
      body.forEach((c) => {
        const o = { duration: 560, easing: E, delay: 0 };
        A(c, [{ transform: `translateY(${lift.toFixed(1)}px)` }, { transform: "translateY(0px)" }], o);
        A(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: o.delay, easing: "ease-out" });
      });
      end(700);
    } else if (how === "return") {
      prev.style.opacity = "0";
      const nr = next.getBoundingClientRect(), cx = nr.left + nr.width / 2, cy = window.innerHeight / 2;
      const sc = [...next.children].filter((c) => !c.matches(".chips"));
      sc.forEach((c) => { const r = c.getBoundingClientRect(); c.style.transformOrigin = `${(cx - r.left).toFixed(1)}px ${(cy - r.top).toFixed(1)}px`; A(c, [{ transform: "scale(0.97)" }, { transform: "none" }], { duration: 440, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }); });
      end(520, () => { sc.forEach((c) => { c.style.transformOrigin = ""; }); });
    } else if (how === "fswap") {
      prev.style.opacity = "0";
      const SP = "cubic-bezier(0.32, 0.72, 0, 1)", dir = this._fsDir || 1, nh = next.querySelector(".fhero");
      if (nh) nh.querySelectorAll(":scope > .fsum, :scope > .frooms, :scope > .fempty").forEach((el) => { A(el, [{ transform: "translateY(12px)" }, { transform: "translateY(0px)" }], { duration: 480, easing: SP }); A(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); });
      next.querySelectorAll(".frow > *").forEach((g) => { const o = { duration: 560, easing: SP }; A(g, [{ transform: `translateX(${dir * 90}px)` }, { transform: "translateX(0px)" }], o); A(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: o.delay, easing: "ease-out" }); });
      end(720);
    } else if (how === "fade") {
      prev.style.opacity = "0";
      next.style.transformOrigin = "50% 30%";
      // Safari cuts the blur off for everything inside a fading element, so the page only moves and each glass piece fades itself.
      A(next, [{ transform: "translateY(20px) scale(0.93)" }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      const glassy = (el) => { const cs = getComputedStyle(el); return cs.backdropFilter !== "none" || cs.webkitBackdropFilter !== "none" && !!cs.webkitBackdropFilter; };
      const fadeIn = (el) => { if (glassy(el) || !el.children.length || ![...el.querySelectorAll("*")].some(glassy)) { A(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }); return; } [...el.children].forEach(fadeIn); };
      [...next.children].forEach(fadeIn);
      end(600, () => { next.style.transformOrigin = ""; });
    } else if (how === "sheetIn") {
      next.style.zIndex = "2";
      next.scrollTop = 0;
      const SPRING_IN = "cubic-bezier(0.32, 0.72, 0, 1)", EASE_OUT = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
      R.querySelectorAll(".main.under").forEach((n) => { if (n !== prev) n.remove(); });
      if (this._sblr) { this._sblr.remove(); this._sblr = null; }
      const bl = this._sheetBlur(prev);
      this._sblr = bl.el;
      bl.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: EASE_OUT, fill: "backwards" });
      prev.querySelectorAll(":scope > .chips").forEach((c) => { c.style.visibility = "hidden"; });
      const back = kids(prev, ".chips");
      back.forEach((c) => {
        c.style.transformOrigin = "50% 30%";
        A0(c, [{ transform: "scale(1) translateY(0px)" }, { transform: "scale(0.93) translateY(20px)" }], { duration: 520, easing: SPRING_IN });
        if (c.matches(".top, h3")) A0(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: EASE_OUT });
      });
      next.querySelectorAll(":scope > :is(.bds, .cbds)").forEach((c) => A0(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 120, easing: "ease" }));
      let last = 0;
      kids(next, ".top, .chips, .bds, .cbds").forEach((c, i) => {
        const d = i * 40;
        last = Math.max(last, d);
        A0(c, [{ transform: `translateY(${innerHeight}px)` }, { transform: "translateY(0px)" }], { duration: 550, delay: 60 + d, easing: SPRING_IN });
      });
      end(Math.max(660, 550 + last), () => {
        next.style.zIndex = "2";
        prev.classList.add("under");
        back.forEach((c) => { c.style.transform = "scale(0.93) translateY(20px)"; if (c.matches(".top, h3")) c.style.opacity = "0"; });
      }, true);
    } else if (how === "sheetOut") {
      const SPRING_IN = "cubic-bezier(0.32, 0.72, 0, 1)", EASE_OUT = "cubic-bezier(0.25, 0.46, 0.45, 0.94)", staged = [];
      const under = R.querySelector(".main.under");
      if (under) { next.scrollTop = under.scrollTop; under.remove(); }
      const bl = this._sheetBlur(next, this._sblr && this._sblr.isConnected ? this._sblr : null);
      this._sblr = null;
      prev.style.visibility = "hidden";
      next.style.zIndex = "auto";
      const lift = [...next.querySelectorAll(":scope > .chips")].map((c) => { const k = [c, c.style.position, c.style.zIndex]; if (getComputedStyle(c).position === "static") c.style.position = "relative"; c.style.zIndex = "2"; return k; });
      A0(bl.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: EASE_OUT });
      kids(next, ".chips").forEach((c) => {
        c.style.transformOrigin = "50% 30%";
        staged.push(c);
        A0(c, [{ transform: "scale(0.93) translateY(20px)" }, { transform: "scale(1) translateY(0px)" }], { duration: 620, easing: SPRING_IN });
        if (c.matches(".top, h3")) A0(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE_OUT });
      });
      end(660, () => { bl.el.remove(); staged.forEach((c) => { c.style.transformOrigin = ""; }); lift.forEach(([c, p, z]) => { c.style.position = p; c.style.zIndex = z; }); });
    }
    if (back && this._backNew) {
      if (this._host.classList.contains("ph")) this._glassFx(back, true, 280, 110).forEach((x) => { x.pause(); held.push(x); });
      else { A(back, [{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease" }); A(back, [{ transform: "scale(0.8)" }, { transform: "none" }], { duration: 400, easing: "cubic-bezier(.34, 1.56, .64, 1)" }); }
    }
    if (!waits.length) waits.push([700, () => held.forEach((x) => { try { x.cancel(); } catch (e) {} })]);
    this._xing = true;
    const fin = () => { this._host.classList.remove("xing"); this._xing = false; if (this._renderLater) { this._renderLater = false; requestAnimationFrame(() => { if (!this._xing) { const m = this._root.querySelector(".main:not(.prev):not(.under)"), y = m ? m.scrollTop : 0; this._render(); const m2 = this._root.querySelector(".main:not(.prev):not(.under)"); if (m2) m2.scrollTop = y; } }); } const q = this._xingQ || []; this._xingQ = []; q.forEach((f) => requestAnimationFrame(f)); };
    if (this._sw && this._sw.prev === prev && !this._sw.fin) {
      this._sw.fin = fin;
      held.forEach((a) => { try { a.play(); } catch (e) {} });
      this._sw.held = held;
      return;
    }
    clearTimeout(this._xingT); this._xingT = setTimeout(() => { if (this._xing) fin(); }, 1600);
    waits.push([Math.max(...waits.map((w) => w[0])) + 20, fin]);
    requestAnimationFrame(() => requestAnimationFrame((t0) => {
      const now = document.timeline.currentTime;
      held.forEach((a) => { try { if (a.playState !== "idle") { a.play(); a.startTime = now; } } catch (e) {} });
      waits.forEach((w) => setTimeout(w[1], w[0]));
      waits.length = 0;
    }));
  }

  async _chipCfg() {
    try { this._ingestMobile(await this._lcfg("mobile")); } catch (e) {}
  }

  _ingestMobile(cfg) {
    this._chipV = {};
    try {
      const walk = (l) => (l || []).forEach((c) => {
        if (!c || typeof c !== "object") return;
        if ([].concat(c.template || []).includes("hemma_mobile_now_playing") && !this._npCard) this._npCard = c;
        if ([].concat(c.template || []).includes("hemma_mobile_filter_badges") && !this._chipV.found) { this._chipRaw = Object.assign({ found: true }, c.variables || {}); this._chipV = this._homeChipV(this._chipRaw); return; }
        walk(c.cards); if (c.card) walk([c.card]);
      });
      (cfg.views || []).forEach((v) => walk(v.cards));
      const tpl = cfg.button_card_templates && cfg.button_card_templates.hemma_mobile_now_playing, src = tpl && tpl.variables && tpl.variables.cfg;
      if (typeof src === "string" && this._npCard) {
        try { this._npV = new Function("variables", "states", "hass", "user", src.trim().replace(/^\[\[\[/, "").replace(/\]\]\]$/, ""))(this._npCard.variables || {}, this._hass.states, this._hass, this._hass.user); } catch (e) { this._npV = null; }
        if (this._npV) { try { localStorage.setItem("hemma_native_npv", JSON.stringify(this._npV)); } catch (e) {} window.hemmaNPVars = this._npV; try { if (window._hemmaHV && window._hemmaHV.poke) window._hemmaHV.poke(); } catch (e) {} }
      }
      const kids = (((cfg.views || [])[0] || {}).cards || [])[1];
      this._sysSeen = {};
      ((kids && kids.cards) || []).forEach((c) => (c.cards || []).forEach((x) => { if (x && x.entity) [].concat(x.template || []).forEach((t) => { if (!this._sysSeen[t]) this._sysSeen[t] = x.entity; }); }));
      const rows = [];
      let head = null;
      ((kids && kids.cards) || []).forEach((c) => {
        const t = [].concat(c.template || []);
        if (t.includes("hemma_scene_row")) {
          const tv = ((cfg.button_card_templates || {}).hemma_scene_row || {}).variables || {}, base = {};
          ["scenes", "scene_exclude", "scene_order", "scene_colors"].forEach((k) => { if (tv[k] != null && typeof tv[k] !== "string") base[k] = tv[k]; });
          this._sceneV = Object.assign(base, c.variables || {});
        }
        if (t.includes("hemma_mobile_header")) { head = c; return; }
        if (head && c.type === "custom:hemma-smart-row") {
          const fav = !!(head.variables && head.variables.favorites) || /^favou?rites$/i.test(String(head.name || "").trim());
          rows.push({ name: head.name, fav, cards: (c.cards || []).map((x) => this._ccOf(x) || (x && !x.entity ? Object.assign({}, x, { entity: this._sysEntity(x.template, x.variables) }) : x)).filter((x) => x && x.entity).map((x) => Object.assign(x.cc ? x : { tpl: [].concat(x.template || []), entity: x.entity, name: typeof x.name === "string" && x.name.indexOf("[[[") < 0 ? x.name : "", V: x.variables || {} }, x.hemma_id ? { id: x.hemma_id } : {})) });
          head = null;
        }
      });
      this._rows = rows;
    } catch (e) {}
  }

  _chipIcon(k, ic) {
    if (k !== "security" || !window.hemmaSecuritySummary || !this._hass) return ic;
    const V = this._chipV || {};
    if (this._chipRm && !this._custom("security", V)) return this._secAuto(this._chipRm).icon || ic;
    try { return window.hemmaSecuritySummary({ lock_entity: V.security_lock_entity || V.lock_entity, lock_entity_2: V.security_lock_entity_2 || V.lock_entity_2 }, this._hass).icon || ic; } catch (e) { return ic; }
  }

  _chipText(k) {
    const V = this._chipV || {}, S = this._hass.states, H = this._hass;
    if (k === "climate") {
      const rm = this._chipRm || null, auto = !this._custom("climate", V);
      const v = auto
        ? this._catEnts(rm, "climate", ["climate"]).map((id) => parseFloat(((S[id] || {}).attributes || {}).current_temperature)).concat(this._areaSensor(rm, "temperature").map((id) => this._tempSys(id))).filter((x) => !isNaN(x))
        : [1, 2, 3, 4, 5].map((n) => V["temp_sensor_" + n] || (n === 1 ? V.temp_sensor : null)).filter(Boolean).map((id) => parseFloat((S[id] || {}).state)).filter((x) => !isNaN(x));
      if (!v.length) return "";
      const lo = Math.round(Math.min(...v)), hi = Math.round(Math.max(...v));
      return lo === hi ? `${lo}°` : `${lo}–${hi}°`;
    }
    if (k === "lights") {
      const mems = (id) => { const m = (S[id] || {}).attributes; return m && Array.isArray(m.entity_id) ? m.entity_id.filter((x) => typeof x === "string" && x.indexOf("light.") === 0) : []; };
      const seen = new Set(), units = (id) => { if (!id || seen.has(id)) return []; const m = mems(id); if (!m.length || !m.some((x) => mems(x).length)) return [id]; seen.add(id); return m.flatMap(units); };
      let cfg = this._custom("lights", V) ? Array.from({ length: 10 }, (_, i) => V["light_entity_" + (i + 1)]).filter(Boolean) : this._lightEnts(this._chipRm || null);
      if (!cfg.length && V.light_group_entity) cfg.push(V.light_group_entity);
      const ids = [...new Set(cfg.flatMap(units))], on = ids.filter((id) => (S[id] || {}).state === "on").length;
      return on === 0 ? T("lights.all_off", "All Off") : on === ids.length ? T("lights.all_on", "All On") : T("lights.n_on", "{n} On", { n: on });
    }
    if (k === "people") {
      const ids = this._custom("people", V) ? [1, 2, 3, 4].map((n) => V["presence_entity_" + n]).filter(Boolean) : this._chipRm ? [] : ((seen) => Object.keys(S).filter((id) => id.indexOf("person.") === 0 && ((S[id].attributes || {}).device_trackers || []).length > 0).sort().filter((id) => { const k = [...S[id].attributes.device_trackers].sort().join(","); if (seen.has(k)) return false; seen.add(k); return true; }))(new Set());
      if (!ids.length) return "";
      const home = (id) => ["home", "just arrived"].includes(String((S[id] || {}).state || "").toLowerCase().replace(/_/g, " "));
      const n = ids.filter(home).length;
      if (ids.length === 1) return n ? T("presence.home", "Home") : T("presence.away", "Away");
      return n === ids.length ? T("presence.all_home", "All Home") : n === 0 ? T("presence.all_away", "All Away") : T("presence.n_away", "{n} Away", { n: ids.length - n });
    }
    if (k === "media") {
      const ids = this._custom("media", V) ? [1, 2, 3, 4, 5].map((n) => V["media_player_" + n] || V["media_entity_" + n]).concat([V.plex_stream_1, V.plex_stream_2, V.psn_1 || V.psn_entity_1, V.psn_2 || V.psn_entity_2]).filter(Boolean) : this._catEnts(this._chipRm || null, "media", ["media_player"]);
      const live = (id) => {
        const st = S[id]; if (!st) return false;
        const s = String(st.state || "").toLowerCase(), a = st.attributes || {};
        if (["unavailable", "unknown", "off", "standby"].includes(s)) return false;
        if (["playing", "buffering", "on"].includes(s)) return true;
        if (id.indexOf("sensor.") === 0) {
          const t = String(a.full_title || a.media_title || a.title || "").trim();
          return t ? !["paused", "idle", "none", ""].includes(s) : !["playing", "paused", "idle", "on", "off", "home", "away", "online", "offline", "standby", "unavailable", "unknown", "none", "null", ""].includes(s);
        }
        if (!String(a.media_title || "").trim() && !String(a.media_artist || a.artist || a.media_album_artist || "").trim()) return false;
        if (s === "paused") return (Date.now() - new Date(st.last_changed)) / 60000 <= 10;
        return s === "idle";
      };
      const P = window._hemmaPCSources ? window._hemmaPCSources(S, {}) || {} : {};
      const on = ids.filter(live);
      let n = (window._hemmaOneSpeaker ? window._hemmaOneSpeaker(on, S) : on).length + (P.discord ? 1 : 0) + (P.steam ? 1 : 0);
      const NV = this._npV || window._hemmaLastNPV;
      if (window._hemmaNP && NV && !this._chipRm) { try { n = (window._hemmaNP(S, NV) || []).filter((r) => r && r.entity && (r.playing || r.state === "paused")).length; } catch (e) {} }
      return n === 0 ? T("media.none_playing", "None Playing") : T("media.n_playing", "{n} Playing", { n });
    }
    if (k === "security") {
      if (this._chipRm && !this._custom("security", V)) return this._secAuto(this._chipRm).text;
      const sv = { lock_entity: V.security_lock_entity || V.lock_entity, lock_entity_2: V.security_lock_entity_2 || V.lock_entity_2 };
      if (window.hemmaSecuritySummary) return window.hemmaSecuritySummary(sv, H).text;
      return T("security.no_alerts", "No Alerts");
    }
    if (k === "energy") {
      const pid = this._energyPid(V), w = parseFloat((S[pid] || {}).state);
      if (isNaN(w)) return pid && S[pid] ? T("energy.idle", "Idle") : "";
      return w >= 3000 ? T("energy.extreme_usage", "Extreme Usage") : w >= 1000 ? T("energy.heavy_usage", "Heavy Usage") : w >= 200 ? T("energy.normal", "Normal") : T("energy.idle", "Idle");
    }
    return "";
  }

  _chipColor(k, sub) {
    const V = this._chipV || {}, S = this._hass.states, off = "var(--hemma-badge-icon-inactive, rgba(235,235,245,.6))";
    if (k === "climate") {
      const run = this._hvacRun();
      if (run === "heat") return "var(--hemma-badge-climate-heat-color, var(--hemma-color-orange, #FF9230))";
      if (run) return "var(--hemma-badge-climate-color, #00C3D0)";
      const rm = this._chipRm || null, auto = !this._custom("climate", V);
      let id = auto ? this._areaSensor(rm, "temperature")[0] : V.temp_sensor_1 || V.temp_sensor || V.temp_sensor_2, v = parseFloat((S[id] || {}).state);
      if (auto && !id) { const th = this._catEnts(rm, "climate", ["climate"])[0]; if (th) { id = th; v = parseFloat(((S[th] || {}).attributes || {}).current_temperature); } }
      if (!id || isNaN(v)) return off;
      const c = this._isC(id), t = c ? [18, 21, 24, 27, 29] : [65, 70, 76, 81, 85];
      return v <= t[0] ? "var(--hemma-badge-climate-very-cold-color, #3cd3fe)" : v <= t[1] ? "var(--hemma-badge-climate-color, #00C3D0)" : v <= t[2] ? "var(--hemma-badge-temp-comfortable-color, #30D158)" : v <= t[3] ? "var(--hemma-badge-temp-warm-color, #FFCC00)" : v <= t[4] ? "var(--hemma-badge-temp-hot-color, #FF9230)" : "var(--hemma-badge-temp-very-hot-color, #FF4245)";
    }
    if (k === "people") {
      const ids = this._custom("people", V) ? [1, 2, 3, 4].map((n) => V["presence_entity_" + n]).filter(Boolean) : this._chipRm ? [] : ((seen) => Object.keys(S).filter((id) => id.indexOf("person.") === 0 && ((S[id].attributes || {}).device_trackers || []).length > 0).sort().filter((id) => { const k = [...S[id].attributes.device_trackers].sort().join(","); if (seen.has(k)) return false; seen.add(k); return true; }))(new Set());
      const n = ids.filter((id) => ["home", "just arrived"].includes(String((S[id] || {}).state || "").toLowerCase().replace(/_/g, " "))).length;
      return !ids.length || n === 0 ? off : n === ids.length ? "var(--hemma-badge-presence-home-color, #30D158)" : "var(--hemma-badge-presence-away-color, #FF9230)";
    }
    if (k === "media") return sub === T("media.none_playing", "None Playing") || !sub ? off : "var(--hemma-color-pink, #FF4D70)";
    if (k === "energy") {
      const w = parseFloat((S[this._energyPid(V)] || {}).state);
      return isNaN(w) ? "var(--hemma-badge-energy-color, #30D158)" : w >= 3000 ? "var(--hemma-badge-energy-very-high-color, #FF4245)" : w >= 1000 ? "var(--hemma-badge-energy-high-color, #FF9230)" : w >= 200 ? "var(--hemma-badge-energy-medium-color, #FFD600)" : "var(--hemma-badge-energy-low-color, #30D158)";
    }
    return null;
  }

  _hvacRun() {
    const V = this._chipV || {}, S = this._hass.states;
    const runs = (this._custom("climate", V) ? [V.climate_entity || V.climate_entity_1, V.climate_entity_2, V.climate_entity_3].filter(Boolean) : this._catEnts(this._chipRm || null, "climate", ["climate"])).map((id) => {
      const st = S[id];
      if (!st || ["off", "unavailable", "unknown"].includes(st.state)) return "";
      const a = (st.attributes || {}).hvac_action;
      if (a != null) return a === "heating" || a === "preheating" ? "heat" : a === "cooling" ? "cool" : ["fan", "drying"].includes(a) ? "fan" : "";
      return st.state === "heat" ? "heat" : st.state === "cool" ? "cool" : ["fan_only", "dry"].includes(st.state) ? "fan" : "";
    });
    return runs.includes("heat") ? "heat" : runs.includes("cool") ? "cool" : runs.includes("fan") ? "fan" : "";
  }

  _chipCol(k) {
    const COL = { climate: "var(--hemma-badge-climate-color, #00C3D0)", lights: "var(--hemma-badge-light-color, #FFCC00)", people: "rgb(47, 150, 255)", media: "var(--hemma-color-pink, #FF4D70)", security: "var(--hemma-color-mint, #00C8B3)", energy: "var(--hemma-color-green, #30D158)" };
    return COL[k];
  }

  _chipOn(k, cc) {
    return !cc || cc.indexOf("badge-icon-inactive") >= 0 ? this._chipCol(k) : cc;
  }

  _chips(active, keep) {
    const COL = { climate: "var(--hemma-badge-climate-color, #00C3D0)", lights: "var(--hemma-badge-light-color, #FFCC00)", people: "rgb(47, 150, 255)", media: "var(--hemma-color-pink, #FF4D70)", security: "var(--hemma-color-mint, #00C8B3)", energy: "var(--hemma-color-green, #30D158)" };
    const V = this._chipV || {}, D = V.found ? this._dashV || {} : {}, ord = Array.isArray(V.badge_order) ? V.badge_order : Array.isArray(D.badge_order) ? D.badge_order : [];
    const rank = (id) => { const i = ord.indexOf(id); return i < 0 ? ord.length + CAT_ORDER.indexOf(id) : i; };
    const shown = CATS.filter(([k]) => (!keep || keep(k)) && (k === active || (V["show_" + k] !== false && D["show_" + k] !== false)));
    const stat = V.found && !keep && window.hemmaStatusItems ? this._statusList(() => this._statusChips()) : [];
    if (V.found && !keep && window.hemmaStatusSub && !this._statUnsub) this._statUnsub = window.hemmaStatusSub(() => this._statusChips());
    const slots = shown.map((c) => [rank(c[0]), c]).concat(stat.length ? [[rank("status"), null]] : []).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    const stHtml = stat.map((it) => `<button type="button" class="chip stb" data-stb="${esc(it.entity)}" style="--c:${esc(it.color)}"><i style="--i:url('${String(it.url).replace(/'/g, "%27")}')"></i><span><b>${esc(it.name)}</b>${it.sub ? `<span>${esc(it.sub)}</span>` : ""}</span></button>`).join("");
    return `<div class="chips">${slots.map((c) => c ? [c] : null).map((g) => !g ? stHtml : g.map(([k, label, ic]) => { const sub = this._chipText(k); return `<button type="button" class="chip${k === active ? " on" : ""}" data-cat="${k}"${k === "climate" && this._hvacRun() ? ' data-spin="1"' : ""} style="--c:${((cc) => k === active ? this._chipOn(k, cc) : cc || COL[k])(this._chipColor(k, sub))}"><i style="--i:${this._icon(this._chipIcon(k, ic))}"></i><span><b>${esc(categoryLabel(k, label))}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</span></button>`; }).join("")).join("")}</div>`;
  }

  _statusList(redraw) {
    const Y = window.hemmaSystem;
    if (Y) Y.opts = this._dashV || {};
    const y = Y && Y.badge(this._hass);
    return window.hemmaStatusItems(this._hass, "home", redraw).concat(y || []);
  }

  _statusChips() {
    const R = this._root;
    if (!R || !window.hemmaStatusItems || !this._hass) return;
    clearTimeout(this._statT);
    this._statT = setTimeout(() => {
      const items = this._statusList(null), have = [...R.querySelectorAll(".main:not(.prev) .chip[data-stb]")];
      if (!this._chipV || !this._chipV.found) return;
      const box = R.querySelector(".main:not(.prev) .chips:not([data-room])");
      if (!box) return;
      if (items.map((it) => it.entity).join("|") !== have.filter((c) => c.parentElement === box).map((c) => c.dataset.stb).join("|")) { this._renderKeep(); return; }
      items.forEach((it, i) => {
        const c = have[i], b = c.querySelector("b"), sp = c.querySelector("b + span"), ic = c.querySelector("i"), u = `url('${String(it.url).replace(/'/g, "%27")}')`;
        if (b.textContent !== it.name) b.textContent = it.name;
        if (sp && sp.textContent !== it.sub) sp.textContent = it.sub;
        if (c.style.getPropertyValue("--c") !== it.color) c.style.setProperty("--c", it.color);
        if (ic._u !== u) { ic._u = u; ic.style.setProperty("--i", u); }
      });
    }, 0);
  }

  _catOf(id) {
    const st = this._hass.states[id];
    if (window.hemmaHome && window.hemmaHome.categoryOf) { const c = window.hemmaHome.categoryOf(id, st); if (c) return c; }
    const sec = this._sectionOf(id);
    return sec === "other" ? null : sec;
  }

  _litFirst(list) {
    if (this._sortOff()) return list;
    const on = (t) => this._sortOn(t.entity + "|", this._state(t.entity).on);
    return list.filter(on).concat(list.filter((t) => !on(t)));
  }

  _sortOff() {
    return [false, "false"].includes((this._dashV || {}).hemma_smart_sort);
  }

  _sortOn(k, live) {
    const m = this._litMap || (this._litMap = new Map());
    if (this._litHold && m.has(k)) return m.get(k);
    m.set(k, live);
    return live;
  }

  _resortArm(ms) {
    clearTimeout(this._resortT);
    this._resortT = setTimeout(() => {
      if (this._edit) return;
      if (this._touching || this._pop) return this._resortArm(900);
      this._resortDue = true;
      if (this._hass) this._refresh();
    }, ms);
  }

  _arrange(key, list) {
    const have = new Set(), id = (c) => c.entity + "|" + this._kind(c);
    return { list: list.filter((c) => !have.has(id(c)) && have.add(id(c))), ordered: false };
  }

  _grid(key, list, litFirst) {
    const ed = this._edit && !this._setm;
    const onHome = /^home\|/.test(key), off = (c) => { if (!onHome) return false; const v = (c.V || {}).enabled; return v === false || v === "false"; };
    list = (list || []).filter((c) => ed || !off(c));
    const a = this._arrange(key, list);
    if (this._sortOff()) litFirst = false;
    const son = (c) => this._sortOn(c.entity + "|" + this._kind(c), this._kindState(c).on), l = litFirst && !a.ordered && !ed ? a.list.filter(son).concat(a.list.filter((c) => !son(c))) : a.list;
    if (!l.length && !ed) return "";
    return `<div class="grid" data-k="${esc(key)}">${l.map((c) => { this._cards.push(c); const h = this._cardHtml(c, this._cards.length - 1); return off(c) ? h.replace('class="t', `data-hid="${esc(T("native.hidden", "Hidden"))}" class="t hid`) : h; }).join("")}${ed && /^(home|room)\|/.test(key) ? `<button type="button" class="t add" data-add="${esc(key)}"><span class="ic"><i style="--i:${PLUS}"></i></span><span class="tx"><b>${esc(T("native.add", "Add"))}</b></span></button>` : ""}</div>`;
  }

  _setEdit(on) {
    if (PV && on) return;
    if (on && !(this._hass && this._hass.user && this._hass.user.is_admin)) return;
    if (!!on === !!this._edit) return;
    const snap = this._edSnap();
    this._host.classList.add("edmv");
    this._host.classList.toggle("edcl", !on);
    clearTimeout(this._edMvT);
    this._edMvT = setTimeout(() => this._host.classList.remove("edmv", "edcl"), on ? 700 : 500);
    this._edit = !!on;
    this._host.classList.toggle("edit", this._edit);
    if (!this._edit && this._setm && !this._host.classList.contains("pe")) { this._setm = false; this._host.classList.remove("setm"); }
    if (!document.getElementById("hemma-native-edit-quick")) { const st = document.createElement("style"); st.id = "hemma-native-edit-quick"; st.textContent = "html.hemma-hv.hemma-editing { transition: --hv-bg .2s ease; }"; document.head.appendChild(st); }
    document.documentElement.classList.toggle("hemma-editing", this._edit);
    if (!this._edit) document.documentElement.style.overscrollBehaviorY = "";
    if (!this._edit) this._tileSheetClose(true);
    if (this._edit) this._edOpen(); else { this._edPanel = undefined; this._host.classList.remove("edp"); this._edClose(); }
    if (!this._onUnload) this._onUnload = (e) => { const st = this._studio; if (this._edit && st && st._state && st._isDirty()) { this._edDraft(); e.preventDefault(); e.returnValue = ""; } };
    if (this._edit) window.addEventListener("beforeunload", this._onUnload); else window.removeEventListener("beforeunload", this._onUnload);
    this._renderKeep();
    if (snap) this._edFlip(snap, null, this._edit ? 600 : 480, SPR);
    const okNow = this._okInstant;
    this._okInstant = false;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) this._root.querySelectorAll(okNow ? ".hdr .pill" : ".hdr .ok, .hdr .pill").forEach((n) => {
      const kf = [{ opacity: 0 }, { opacity: 1 }], o = { duration: 300, delay: this._edit ? 120 : 200, easing: "ease-out", fill: "backwards" };
      if (!this._host.classList.contains("glass")) { n.animate(kf, o); return; }
      n.animate([{ transform: "scale(0.9)" }, { transform: "scale(1)" }], Object.assign({}, o, { easing: "cubic-bezier(0.32, 0.72, 0, 1)" }));
      [...n.children].forEach((c) => { if (c.tagName !== "U") c.animate(kf, o); });
    });
  }

  _renderKeep() {
    const m = this._root.querySelector(".main"), y = m ? m.scrollTop : 0;
    this._render();
    const n = this._root.querySelector(".main");
    if (n && y) { n.scrollTop = y; if (n.onscroll) n.onscroll(); }
  }

  _edSkel() {
    const rooms = (this._layout && this._layout.rooms) || [], on = !!(this._boards && !this._boardsOff);
    const room = (r) => [Math.min(180, String((r && r.name) || "").length * 7.5 || 70), 42];
    let S = null;
    try { S = JSON.parse(localStorage.getItem("hemma_settings_shape") || "null"); } catch (e) {}
    if (!S || !Array.isArray(S.g) || S.on !== on || S.board !== (this._board || "")) S = { n: rooms.length, g: [
      [24, 0, (on ? [[76, 45]] : []).concat([[38, 73]])],
      [45.5, 48, rooms.map(room).concat([[77, 0, 1]])],
      [53.5, 85, [[139], [43], [53], [31], [78], [122]]],
      [53.5, 77, [[49], [80], [47], [64], [47], [56]]],
    ] };
    const px = (v) => (Number(v) || 0) + "px";
    return `<div class="edsk" aria-hidden="true">${S.g.map(([gap, head, rows]) => {
      const at = rows.findIndex((r) => r[2]);
      if (at >= 0 && S.n !== rooms.length) rows = rooms.map(room).concat(rows.slice(at));
      return `${head ? `<i class="skh" style="width:${px(head)};margin-top:${px(gap - 23)}"></i>` : ""}<div class="skg"${head ? "" : ` style="margin-top:${px(gap)}"`}>${rows.map((r) => (r[2] ? `<span class="ska"><em style="width:${px(r[0])}"></em></span>` : `<span><b></b><em style="width:${px(r[0])}"></em>${r[1] ? `<i class="skd" style="width:${px(r[1])}"></i>` : ""}</span>`)).join("")}</div>`;
    }).join("")}</div>`;
  }

  _edShape() {
    const s = this._studio, L = !PV && s && s.shadowRoot && s.shadowRoot.querySelector(".phtop"), box = this._root.querySelector(".ed .edb");
    if (!L || !box || !L.getClientRects().length || s._sel) return;
    const wide = (n) => { if (!n || !n.textContent.trim()) return 0; const g = document.createRange(); g.selectNodeContents(n); return Math.round(g.getBoundingClientRect().width * 4) / 4; };
    const g = [];
    let end = 0, head = 0;
    [...L.children].forEach((n) => {
      const r = n.getBoundingClientRect();
      if (!r.height) return;
      if (n.classList.contains("sidehead")) { head = wide(n); return; }
      if (!n.classList.contains("phonepanel")) return;
      const rows = [...n.querySelectorAll(":scope > .card")].filter((c) => c.getClientRects().length).map((c) => [wide(c.querySelector("h2")), wide(c.querySelector(".count"))].concat(c.classList.contains("phadd") ? 1 : []));
      if (!rows.length) return;
      g.push([g.length ? Math.round((r.top - end) * 4) / 4 : 24, head, rows]);
      end = r.bottom;
      head = 0;
    });
    if (g.length) try { localStorage.setItem("hemma_settings_shape", JSON.stringify({ on: !!(this._boards && !this._boardsOff), board: this._board || "", n: ((this._layout && this._layout.rooms) || []).length, g })); } catch (e) {}
  }

  async _edOpen() {
    const R = this._root, H = this._hass;
    R.querySelectorAll(".ed, .edhalo").forEach((n) => n.remove());
    const ed = document.createElement("div");
    ed.className = "ed";
    ed.innerHTML = `<div class="grab"></div><div class="edh"><div class="er1"><button type="button" class="edx" aria-label="${esc(T("native.cancel", "Cancel"))}" title="${esc(T("native.cancel", "Cancel"))}"><i class="sfx" aria-hidden="true"></i></button><b class="edtt"></b><button type="button" class="edok" aria-label="${esc(T("native.done", "Done"))}" title="${esc(T("native.done", "Done"))}"><i class="sfc" aria-hidden="true"></i></button><label class="edsr"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.8" cy="6.8" r="5.3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m10.8 10.8 3.7 3.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg><input type="search" class="edq" autocomplete="off" spellcheck="false" placeholder="${esc(T("native.search", "Search"))}" aria-label="${esc(T("native.search", "Search"))}"><kbd>${/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "") ? "⌘K" : "Ctrl K"}</kbd></label><span class="eur"><button type="button" class="edu" aria-label="${esc(T("native.undo", "Undo"))}" title="${esc(T("native.undo", "Undo"))}" disabled><i class="sfi sfu" aria-hidden="true"></i></button><button type="button" class="edr" aria-label="${esc(T("native.redo", "Redo"))}" title="${esc(T("native.redo", "Redo"))}" disabled><i class="sfi sfr" aria-hidden="true"></i></button></span><button type="button" class="edhi" aria-label="${esc(T("native.history", "Version History"))}" title="${esc(T("native.history", "Version History"))}"><i class="sfi sfh" aria-hidden="true"></i></button></div><div class="er0"><button type="button" class="edroom" aria-haspopup="menu"><i></i><span></span><svg width="9" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 5 4 2l3 3M1 9l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div><div class="edb">${this._edSkel()}<div class="edres" hidden></div></div><button type="button" class="edchg" hidden aria-haspopup="dialog" aria-expanded="false"><span></span><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8l4-4 4 4"/></svg></button>`;
    R.appendChild(ed);
    // Firefox doesn't re-run :has() here when sheets come and go, so the cover is a class.
    const cover = () => ed.classList.toggle("cover", !!ed.querySelector(".edhist, .edadd.in:not(.out), .edres:not([hidden])"));
    new MutationObserver(cover).observe(ed, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"] });
    ed.classList.toggle("flatm", document.documentElement.classList.contains("hemma-hv") && !this._isGlass());
    this._pvBar();
    ed.querySelector(".edchg").onclick = () => this._edChanges();
    ed.querySelector(".edx").onclick = () => (this._host.classList.contains("pe") ? (ed.classList.contains("adv") && this._advBack ? this._advBack() : this._setm ? this._setmEnd(false) : this._phSheet(null)) : this._edPanel === false ? this._edShow(false) : this._edCancel());
    ed.querySelector(".edok").onclick = () => this._setmEnd(true);
    ed.querySelector(".edroom").onclick = (e) => { const st = this._studio; if (st && st._state) st._roomTitleMenu(e.currentTarget); };
    ed.querySelector(".edu").onclick = () => this._edUndo(false);
    ed.querySelector(".edhi").onclick = () => this._edHist();
    ed.querySelector(".edr").onclick = () => this._edUndo(true);
    this._edSearchWire(ed);
    this._edSheet(ed);
    const cur = this._page === "home" ? T("nav.home", "Home") : this._page === "room" ? (this._layout.rooms[this._room] || {}).name || "" : "";
    if (cur) { ed.querySelector(".edroom span").textContent = cur; ed.querySelector(".edroom i").style.setProperty("--i", this._roomIconAt(cur)); }
    ed.querySelector(".edq").disabled = true;
    if (!this._host.classList.contains("pe")) { const show = this._edPanel !== false; this._host.classList.toggle("edp", show); if (show) requestAnimationFrame(() => requestAnimationFrame(() => ed.classList.add("in"))); }
    const fail = (msg) => {
      const w = ed.querySelector(".edsk") || ed.querySelector(".edwait");
      if (!w) return;
      w.className = "edwait msg";
      w.innerHTML = `<div class="edfail"><p>${esc(msg)}</p><button type="button" class="edretry">${esc(T("plant.ai_retry", "Try Again"))}</button></div>`;
      w.querySelector(".edretry").onclick = () => {
        const keep = [...ed.classList], tt = (ed.querySelector(".edtt") || {}).textContent;
        if (this._studioWarm && !this._studioWarm._state) this._studioWarm = null;
        const p = this._edOpen(), ne = this._root.querySelector(".ed");
        if (ne && ne !== ed) { keep.forEach((c) => ne.classList.add(c)); const t2 = ne.querySelector(".edtt"); if (t2 && tt) t2.textContent = tt; }
        p.catch(() => {});
      };
    };
    let s = null;
    try { s = await this._edStudio(); } catch (e) { s = null; }
    if (!s) return fail(T("native.no_studio", "Settings aren't available right now."));
    await new Promise((r) => setTimeout(r, 500));
    if (!this._edit || !ed.isConnected) return;
    this._edReady = false;
    ed.querySelector(".edb").insertBefore(s, ed.querySelector(".edb").firstChild);
    s.classList.add("pending");
    this._studio = s;
    s._askCard = (o) => this._cardDialog(o);
    await this._boardStudio(s);
    const ready = () => s._state && s._clean && !s.classList.contains("booting") && s.shadowRoot && s.shadowRoot.querySelector("#save");
    if (s._edUsed && ready() && (s._isDirty() || Date.now() - (s._edAt || 0) > 60000)) { try { await s._load(); } catch (e) {} }
    for (let i = 0; i < 200 && !ready(); i++) await new Promise((r) => setTimeout(r, 50));
    if (this._studio !== s || !this._edit) return;
    if (!s._state) return fail(T("native.no_dash", "This dashboard couldn't be opened for editing."));
    s._sel = null;
    this._edSync();
    try { s._renderForm(); } catch (e) {}
    this._edReady = true;
    this._edStyle = this._edHomeStyle(this._studio);
    this._edPrint = s._lastPrint;
    this._wireEdit();
    if ((this._rows || []).some((r) => !r.fav && !this._edByName(r.name))) this._edPreview(true, true);
    s._edUsed = true; s._edAt = Date.now();
    this._edHead();
    ed.querySelector(".edq").disabled = false;
    this._edDraftOffer(s);
    this._edShape();
    const sk = ed.querySelector(".edsk"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) { s.classList.remove("pending"); if (sk) sk.remove(); return; }
    s.style.willChange = "opacity";
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 40))));
    if (this._studio !== s) return;
    s.style.setProperty("background", "var(--edp, #32392f)", "important");
    s.classList.remove("pending");
    const done = () => { s.style.willChange = ""; s.style.setProperty("background", "transparent", "important"); if (sk) sk.remove(); };
    s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "cubic-bezier(.25,.1,.25,1)", fill: "backwards" }).finished.then(done, done);
  }

  async _edStudio() {
    if (this._studioWarm) return this._studioWarm;
    if (this._edWarming) return this._edWarming;
    this._edWarming = (async () => {
      const H = this._hass, p = (H.panels || {})["hemma-studio"], url = p && p.config && p.config._panel_custom && p.config._panel_custom.module_url;
      if (!url) return null;
      await import(url);
      const s = document.createElement("hemma-panel");
      s._embedDash = (this._dash && this._dash.desktop) || "hemma-dashboard";
      s._embedHost = this;
      s._board = this._board || null;
      s.className = "studio";
      const css = ".top, .bgwrap, #bigtitle, .curtain { display: none !important; } .shell { position: absolute !important; inset: 0 !important; } .body { padding-top: 6px !important; } .hint:not(.tilegrid > .hint), .shothint { display: none !important; } :host(.hvbg) { --studio-hv: var(--hv-bg) !important; } :host(.phone.hvbg:not(.is-light)) { --hv-panel: color-mix(in oklab, var(--hv-bg) 74%, #fff) !important; } :host(.is-light) .detailbar h3 { color: #000 !important; } :host(:not(.hvbg)) { --card-tint: rgba(255,255,255,.09); --pane: none; --g-blur: none; --g-rim: none; --hemma-pill-fill: rgba(255,255,255,.12); --hemma-pill-backdrop: none; --hemma-pill-rim: none; --hemma-pill-edge: transparent; --hemma-pill-highlight: none; } :host(:not(.hvbg).is-light) { --card-tint: rgba(255,255,255,.6); --hemma-pill-fill: rgba(255,255,255,.72); } :host(:not(.hvbg)) .detailbar .plus { background-color: rgba(255,255,255,.16) !important; background-image: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: none !important; } :host(:not(.hvbg)) .detailbar .plus::before, :host(:not(.hvbg)) .detailbar .plus::after { display: none !important; } :host(:not(.hvbg).is-light) .detailbar .plus { background-color: rgba(118,118,128,.14) !important; color: #000 !important; } .embadd { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px 0 12px; border-radius: 20px; background: var(--chip, rgba(255,255,255,.14)); color: var(--ink, #fff); font-size: 16px; font-weight: 500; cursor: pointer; } .embadd:hover { filter: brightness(1.08); } .embadd svg { width: 18px; height: 18px; } .psheet-panel { left: calc(50% - min(280px, 50vw - 16px)) !important; right: auto !important; bottom: auto !important; width: min(560px, calc(100vw - 32px)) !important; top: max(48px, 9vh) !important; max-height: min(640px, 78vh) !important; border-radius: 20px !important; } .phonelist > h2.sidehead:first-of-type { font-size: 28px !important; font-weight: 700 !important; color: inherit !important; letter-spacing: -.4px !important; line-height: 1.15 !important; padding: 0 4px !important; margin: -2px 0 16px !important; } .shell { overflow-x: hidden !important; touch-action: pan-y; } .navrow:has(> .detailbar) { height: auto !important; min-height: 0 !important; margin-bottom: 10px !important; } .navrow > .detailbar { position: relative !important; inset: auto !important; flex-wrap: nowrap !important; column-gap: 8px !important; min-height: 44px; margin-top: -8px !important; padding-top: 0 !important; } .detailbar .back { order: 0; flex: none !important; width: auto !important; min-width: 0 !important; height: 44px !important; padding: 0 17px 0 12px !important; gap: 4px; display: inline-flex !important; align-items: center; border-radius: 22px !important; font-size: 17px; font-weight: 400; color: inherit !important; background-color: rgba(255,255,255,.12) !important; background-image: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: none !important; margin-left: 0 !important; } .detailbar .back::before { display: none !important; } .detailbar .back::after { display: inline !important; content: attr(data-prev) !important; position: static !important; inset: auto !important; padding: 0 !important; background: none !important; -webkit-mask: none !important; mask: none !important; border-radius: 0 !important; } .detailbar .back { white-space: nowrap !important; max-width: none !important; } .detailbar .back::after { white-space: nowrap; flex: none; } .detailbar .back svg { width: 18px !important; height: 18px !important; flex: none; } .detailbar > :not(.back):not(h3) { order: 1; } .detailbar > h3 + * { margin-left: auto !important; } .detailbar .plus { width: 36px !important; height: 36px !important; flex-basis: 36px !important; } .detailbar .plus svg { width: 18px !important; height: 18px !important; } .row.extrarow > .rowmenu { width: 30px !important; height: 30px !important; box-shadow: none !important; } .detailbar > h3 { position: absolute !important; left: 50% !important; top: 50% !important; transform: translate(-50%,-50%); flex: none !important; width: auto !important; max-width: 52%; margin: 0 !important; font-size: 17px !important; font-weight: 600 !important; letter-spacing: -.2px !important; line-height: 1.2 !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none; } :host(.is-light) .detailbar .back { background-color: rgba(118,118,128,.14) !important; color: #000 !important; } :host(.is-light) .detailbar .plus { background-color: rgba(118,118,128,.14) !important; color: #000 !important; } .detailbar .back { background: none !important; padding: 0 6px 0 2px !important; gap: 6px; color: #fff !important; font-size: 17px !important; font-weight: 400; } .detailbar .back::after { opacity: 1 !important; color: inherit !important; font-size: 17px !important; } .detailbar .back svg { width: 12px !important; height: 20px !important; } :host(.is-light) .detailbar .back { background: none !important; color: #000 !important; } .detailbar .back { -webkit-tap-highlight-color: transparent; transition: opacity .2s ease; } .detailbar .back:active:not(:disabled) { opacity: .35; transform: none !important; transition: none; }" + asTile(ELIST) + TILE_ROWS + (window.hemmaCapsCss || "");
      try { const sh = new CSSStyleSheet(), sc = new CSSStyleSheet(); sh.replaceSync(css); sc.replaceSync(asTile(EMBED_C)); s.shadowRoot.adoptedStyleSheets = [...s.shadowRoot.adoptedStyleSheets, sh, sc]; }
      catch (e) { const st = document.createElement("style"); st.textContent = css; s._edCss = st; }
      s.addEventListener("hemma-studio-change", () => { if (this._studio === s && this._edReady) { this._edPreview(); this._edHead(); this._edDraftSoon(); } });
      const host = this, rt = s._renderTabs;
      s._renderTabs = function (...a) { const r = rt.apply(this, a); if (host._studio === s && host._edReady) { s._markDirty(); host._edFollow(); host._edHead(); } return r; };
      s._embedLight = false;
      s._embedIconPop = (anchor, o) => (this._studio === s ? this._iconPop(anchor, o) : null);
      s._embedRoomIcon = (anchor, sr) => (this._studio === s ? this._roomIconPop(anchor, sr, () => { try { s._renderForm(); } catch (e) {} }) : null);
      s._embedReveal = () => (this._studio === s && this._edit && this._edHomeStyle(s) !== this._edStyle ? this._edPreview(true, true) : null);
      s._embedAddTile = (room) => { const k = this._edKeyFor(room); if (k) this._edAdd(k); };
      s._embedToast = (m) => this._toast(m);
      this._edPark(s);
      s.hass = H; s.panel = p; s.route = { prefix: "/" + p.url_path, path: "" };
      s.style.setProperty("background", "transparent", "important");
      if (s._edCss) setTimeout(() => s.shadowRoot.appendChild(s._edCss), 0);
      this._studioWarm = s;
      this._edLight();
      return s;
    })();
    try { return await this._edWarming; } finally { this._edWarming = null; }
  }

  _edPark(s) {
    let h = this._root.querySelector(".edwarm");
    if (!h) { h = document.createElement("div"); h.className = "edwarm"; this._root.appendChild(h); }
    h.appendChild(s);
  }

  _roomGlyph(r) {
    if (r.icon) return r.icon;
    const w = this._studioWarm, g = (w && w._embedRoomGlyph && w._embedRoomGlyph({ name: r.name })) || r.glyph;
    if (g && g !== "default") return g;
    const area = ((this._hass && this._hass.areas) || {})[r.area], k = `${r.id || ""} ${r.name || ""}`.toLowerCase();
    return (area && area.icon) || (/living/.test(k) ? "living-room" : /kitchen/.test(k) ? "kitchen" : /bed/.test(k) ? "bedroom" : /dining/.test(k) ? "dining" : "home");
  }

  _roomIconAt(name) {
    const r = ((this._layout && this._layout.rooms) || []).find((x) => x.name === name), n = this._roomGlyph(r || { name });
    return this._icon(n.indexOf(":") > 0 ? "home" : n);
  }

  _tileIconFor(id) {
    const D = { light: "light", switch: "power_on", fan: "fan", climate: "thermostat", cover: "curtain-open", lock: "lock-fill", media_player: "media", humidifier: "humidifier", vacuum: "vacuum", camera: "doorbell", plant: "plant", timer: "timer", sensor: "status", binary_sensor: "status", water_heater: "hot_water", alarm_control_panel: "lock-fill", script: "play", button: "play", scene: "scenes" };
    return this._icon(D[domainOf(id)] || "default");
  }

  _edHead() {
    const s = this._studio, ed = this._root.querySelector(".ed");
    if (!ed) return;
    const st = s && s._state, r = st && st.compact.rooms[s._room];
    const rb = ed.querySelector(".edroom");
    if (rb && r) { rb.querySelector("span").textContent = r.name || ""; rb.querySelector("i").style.setProperty("--i", this._roomIconAt(r.name)); rb.setAttribute("aria-label", T("native.room_menu", "Room: {name}", { name: r.name || "" })); }
    const u = ed.querySelector(".edu"), d = ed.querySelector(".edr");
    if (u) u.disabled = !(st && (s._undoStack || []).length);
    if (d) d.disabled = !(st && (s._redoStack || []).length);
    const n = st && s._embedCount ? s._embedCount() : 0, b = this._root.querySelector(".hdr .okn");
    if (b) { b.textContent = n > 99 ? "99+" : String(n); b.classList.toggle("on", n > 0); }
    const c = ed.querySelector(".edchg");
    if (c) { c.hidden = !n; c.querySelector("span").textContent = n === 1 ? T("native.one_change", "1 Change") : T("native.n_changes", "{n} Changes", { n }); }
    if (ed.querySelector(".edcl")) this._edChanges(true);
  }

  _edDraftKey() { return "hemma_native_draft"; }

  _edHash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + ":" + str.length;
  }

  _edDraftSoon() {
    clearTimeout(this._edDraftT);
    this._edDraftT = setTimeout(() => this._edDraft(), 700);
  }

  _edDraft() {
    clearTimeout(this._edDraftT);
    const s = this._studio;
    if (!s || !s._state || !this._edReady || !s._clean) return;
    try {
      if (!s._isDirty()) { localStorage.removeItem(this._edDraftKey()); return; }
      localStorage.setItem(this._edDraftKey(), JSON.stringify({ v: 1, dash: this._edDash(s), base: this._edHash(s._clean), at: Date.now(), n: s._embedCount(), snap: s._snap() }));
    } catch (e) {}
  }

  _edDraftDrop() {
    clearTimeout(this._edDraftT);
    try { localStorage.removeItem(this._edDraftKey()); } catch (e) {}
  }

  async _edDraftOffer(s) {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(this._edDraftKey()) || "null"); } catch (e) { d = null; }
    if (!d || !d.snap || d.dash !== this._edDash(s)) return;
    if (s._isDirty() || d.base !== this._edHash(s._clean || "")) { this._edDraftDrop(); return; }
    const when = fmtDT(new Date(d.at), (this._hass && this._hass.language) || undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
    const n = d.n || 1;
    const ok = await this._alert({ title: T("native.draft_q", "Restore Unsaved Changes?"), message: (n === 1 ? T("native.draft_one", "You left the editor with 1 unsaved change ({when}).", { when }) : T("native.draft_msg", "You left the editor with {n} unsaved changes ({when}).", { n, when })), ok: T("native.restore", "Restore"), cancel: T("native.discard", "Discard") });
    if (this._studio !== s || !this._edit) return;
    if (!ok) { this._edDraftDrop(); return; }
    try {
      if (!s._embedLoad(d.snap)) { this._edDraftDrop(); return; }
      this._toast(T("native.draft_back", "Restored your unsaved changes"), T("native.undo", "Undo"), () => this._edUndo(false, true));
    } catch (e) { this._edDraftDrop(); }
  }

  _edUndo(redo, quiet) {
    const s = this._studio;
    if (!s || !s._state || !((redo ? s._redoStack : s._undoStack) || []).length) return;
    const what = s._embedStep ? s._embedStep(!!redo) : "";
    if (redo) s._redo(); else s._undo();
    if (quiet) return;
    const head = redo ? T("native.redid", "Redo") : T("native.undid", "Undo");
    this._toast(what ? head + ": " + what : redo ? T("native.redone", "Change redone") : T("native.undone", "Change undone"), redo ? T("native.undo", "Undo") : T("native.redo", "Redo"), () => this._edUndo(!redo, true));
  }

  _toast(text, act, run) {
    if (this._edit) this._pvCenter();
    this._root.querySelectorAll(".tst").forEach((n) => n.remove());
    clearTimeout(this._tstT);
    const t = document.createElement("div");
    const long = String(text || "").length > 60;
    t.className = "tst" + (long ? " long" : "");
    t.setAttribute("role", "status");
    t.innerHTML = `<span></span>${act ? `<button type="button"></button>` : ""}`;
    t.querySelector("span").textContent = text;
    const hide = () => { clearTimeout(this._tstT); t.classList.add("out"); setTimeout(() => t.remove(), 220); };
    if (act) { const b = t.querySelector("button"); b.textContent = act; b.onclick = () => { hide(); run(); }; }
    this._root.appendChild(t);
    const arm = () => { clearTimeout(this._tstT); this._tstT = setTimeout(hide, long ? 9000 : 5000); };
    t.addEventListener("pointerenter", () => clearTimeout(this._tstT));
    t.addEventListener("pointerleave", arm);
    arm();
  }

  _edChanges(redraw) {
    const ed = this._root.querySelector(".ed"), s = this._studio;
    if (!ed) return;
    const btn = ed.querySelector(".edchg");
    let box = ed.querySelector(".edcl");
    if (box && !redraw) { this._edChangesClose(); return; }
    if (!s || !s._state || !s._embedChanges) return;
    const items = s._embedChanges(), taken = this._edTaken || [];
    if (!items.length && !taken.length) { this._edChangesClose(); return; }
    if (!box) {
      this._edTaken = [];
      box = document.createElement("div");
      box.className = "mnu edcl" + (document.documentElement.classList.contains("hemma-hv") && !this._isGlass() ? " flat" : "");
      box.setAttribute("role", "dialog");
      ed.appendChild(box);
      btn.setAttribute("aria-expanded", "true");
      this._edClOut = (e) => { if (!e.composedPath().some((n) => n === box || n === btn)) this._edChangesClose(); };
      setTimeout(() => document.addEventListener("pointerdown", this._edClOut, true), 0);
      this._edClKey = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); this._edChangesClose(); btn.focus(); } };
      document.addEventListener("keydown", this._edClKey, true);
    }
    const rows = items.slice(0, 30).map((it, i) => ({ it, i }));
    (this._edTaken || []).slice().sort((a, b) => a.at - b.at).forEach((x) => rows.splice(Math.min(x.at, rows.length), 0, { gone: x.text }));
    const n = items.length;
    box.innerHTML = `<h4></h4><ul></ul>${n ? `<hr><button type="button" class="rva"></button>` : ""}`;
    box.querySelector("h4").textContent = n ? (n === 1 ? T("native.one_unsaved", "1 Unsaved Change") : T("native.n_unsaved", "{n} Unsaved Changes", { n })) : T("native.no_unsaved", "No Unsaved Changes");
    const ul = box.querySelector("ul");
    rows.forEach((row, pos) => {
      const li = document.createElement("li"), tx = document.createElement("span"), b = document.createElement("button");
      tx.className = "lt"; b.type = "button"; b.className = "rv";
      if (row.gone) { li.className = "gone"; tx.textContent = row.gone; b.textContent = T("native.reverted", "Reverted"); b.disabled = true; li.append(tx, b); ul.appendChild(li); return; }
      tx.textContent = row.it.text;
      b.textContent = T("native.revert", "Revert");
      b.setAttribute("aria-label", T("native.revert", "Revert") + ": " + row.it.text);
      const plan = s._embedRevertPlan(row.i);
      if (!plan.state) {
        b.disabled = true;
        const why = document.createElement("small");
        why.textContent = plan.with ? T("native.revert_with", "Only together with “{line}”. Use Undo for both.", { line: plan.with }) : T("native.revert_tied", "Tied to another change. Use Undo.");
        tx.appendChild(why);
      }
      b.onclick = () => {
        if (!s._embedRevert(row.i)) return;
        this._edTaken = (this._edTaken || []).concat([{ at: pos, text: row.it.text }]);
        this._toast(T("native.reverted_x", "Reverted: {what}", { what: row.it.text }), T("native.undo", "Undo"), () => this._edUndo(false, true));
      };
      li.append(tx, b);
      ul.appendChild(li);
    });
    const all = box.querySelector(".rva");
    if (all) {
      all.textContent = T("native.revert_all", "Revert All Changes");
      all.onclick = async () => {
        this._edChangesClose();
        const ok = await this._alert({ title: T("native.revert_all_q", "Revert All Changes?"), message: T("native.revert_all_msg", "The dashboard goes back to how it was last saved. You can undo this."), ok: T("native.revert", "Revert"), destructive: true });
        if (!ok || this._studio !== s) return;
        if (s._embedRevert("all")) this._toast(T("native.reverted_all", "Reverted all changes"), T("native.undo", "Undo"), () => this._edUndo(false, true));
      };
    }
  }

  _edHistClose() {
    const h = this._root.querySelector(".edhist");
    if (h) h.remove();
  }

  async _edHistWs(msg) {
    return this._hass.callWS(Object.assign({ type: "hemma/native/history/" + msg.op }, msg.args || {}));
  }

  _edWhen(at, withDay) {
    const d = (window.hemmaHere || ((x) => new Date(x)))(at * 1000), L = (this._hass && this._hass.language) || undefined;
    const t = fmtDT(d, L, { hour: "numeric", minute: "2-digit" });
    if (!withDay) return t;
    return this._edDay(at) + ", " + t;
  }

  _edDay(at) {
    const here = window.hemmaHere || ((x) => new Date(x)), d = here(at * 1000), now = here(Date.now()), L = (this._hass && this._hass.language) || undefined;
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(now) - day(d)) / 86400000);
    if (diff === 0) return T("native.today", "Today");
    if (diff === 1) return T("native.yesterday", "Yesterday");
    if (diff < 7) return fmtDT(d, L, { weekday: "long" });
    return fmtDT(d, L, { month: "long", day: "numeric", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" });
  }

  _edHistShell(title, back, onBack) {
    const ed = this._root.querySelector(".ed"), body = ed && ed.querySelector(".edb");
    if (!body) return null;
    this._edChangesClose();
    let h = body.querySelector(".edhist");
    if (!h) { h = document.createElement("div"); h.className = "edhist"; body.appendChild(h); }
    else { h.style.animation = "none"; void h.offsetWidth; h.style.animation = ""; }
    h.innerHTML = `<div class="hh"><button type="button" class="bk"><svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2 2 10l8 8"/></svg><span></span></button><h3></h3></div><div class="hb"></div>`;
    h.querySelector(".bk span").textContent = back;
    h.querySelector("h3").textContent = title;
    h.querySelector(".bk").onclick = onBack;
    h.scrollTop = 0;
    return h.querySelector(".hb");
  }

  async _edHist() {
    const s = this._studio;
    if (!s || !s._state) return;
    const back = (this._page === "home" ? T("nav.home", "Home") : ((this._layout.rooms[this._room] || {}).name)) || T("native.back", "Back");
    const box = this._edHistShell(T("native.history", "Version History"), back.length > 12 ? T("native.back", "Back") : back, () => this._edHistClose());
    if (!box) return;
    box.innerHTML = `<div class="msg">${esc(T("native.loading", "Loading…"))}</div>`;
    let items = null;
    try { items = (await this._edHistWs({ op: "list", args: { dash: this._edDash(s) } })).items || []; }
    catch (e) { box.innerHTML = `<div class="msg">${esc(T("native.hist_restart", "Version history starts after Home Assistant restarts once."))}</div>`; return; }
    if (!box.isConnected) return;
    if (!items.length) { box.innerHTML = `<div class="msg">${esc(T("native.hist_empty", "No versions yet. Each time you save, a version is kept so you can go back to it."))}</div>`; return; }
    items = items.slice().sort((a, b) => b.at - a.at);
    const groups = [];
    const pinned = items.filter((i) => i.pinned);
    if (pinned.length) groups.push([T("native.pinned", "Pinned"), pinned, true]);
    items.filter((i) => !i.pinned).forEach((i) => {
      const k = this._edDay(i.at), g = groups.find((x) => x[0] === k && !x[2]);
      if (g) g[1].push(i); else groups.push([k, [i], false]);
    });
    box.innerHTML = "";
    groups.forEach(([label, list, pin]) => {
      const h = document.createElement("div"); h.className = "sec"; h.textContent = label; box.appendChild(h);
      const g = document.createElement("div"); g.className = "rg";
      list.forEach((it) => {
        const r = document.createElement("button");
        r.type = "button"; r.className = "rr";
        const first = (it.lines || [])[0] || "", more = Math.max(0, (it.n || (it.lines || []).length) - 1);
        const sub = first ? (more ? T("native.hist_more", "{line} and {n} more", { line: first, n: more }) : first) : it.name ? "" : T("native.hist_saved", "Saved");
        const title = it.name || this._edWhen(it.at, pin);
        r.innerHTML = `<span class="ri ${it.pinned ? "pin" : ""}"><i style="--i:${(it.pinned ? HPIN : HCLK)}"></i></span><span class="tx"><b></b><small></small></span>${it.name ? `<span class="tm"></span>` : ""}<span class="chev"></span>`;
        r.querySelector("b").textContent = title;
        r.querySelector("small").textContent = [it.user, sub].filter(Boolean).join(" · ");
        if (it.name) r.querySelector(".tm").textContent = this._edWhen(it.at, pin);
        r.onclick = () => this._edHistItem(it);
        g.appendChild(r);
      });
      box.appendChild(g);
    });
  }

  async _edHistItem(it) {
    const s = this._studio;
    if (!s || !s._state) return;
    const when = this._edWhen(it.at, true);
    const box = this._edHistShell("", T("native.history_short", "History"), () => this._edHist());
    if (!box) return;
    box.innerHTML = `<div class="msg">${esc(T("native.loading", "Loading…"))}</div>`;
    let full = null;
    try { full = (await this._edHistWs({ op: "get", args: { item: it.id } })).item; } catch (e) { full = null; }
    if (!box.isConnected) return;
    if (!full || !full.snap) { box.innerHTML = `<div class="msg">${esc(T("native.hist_gone", "This version is no longer available."))}</div>`; return; }
    const diff = s._embedDiff(full.snap);
    box.innerHTML = `<div class="hd"><b></b><small></small></div><div class="sec"></div><div class="rg lines"></div><div class="sec"></div><div class="rg acts"></div>`;
    box.querySelector(".hd b").textContent = it.name || when;
    box.querySelector(".hd small").textContent = [it.name ? when : "", it.user ? T("native.hist_by", "Saved by {name}", { name: it.user }) : ""].filter(Boolean).join(" · ");
    const secs = box.querySelectorAll(".sec");
    secs[0].textContent = T("native.hist_restore_does", "Restoring This Version");
    const L = box.querySelector(".lines");
    if (!diff.length) { const n = document.createElement("span"); n.className = "ln"; n.textContent = T("native.hist_same", "Matches the dashboard you're editing."); L.appendChild(n); }
    diff.slice(0, 20).forEach((t) => { const n = document.createElement("span"); n.className = "ln"; n.textContent = t; L.appendChild(n); });
    if (diff.length > 20) { const n = document.createElement("span"); n.className = "ln"; n.textContent = T("native.n_more", "{n} more", { n: diff.length - 20 }); L.appendChild(n); }
    secs[1].textContent = T("native.hist_version", "Version");
    const A = box.querySelector(".acts");
    const act = (label, cls, run, dis) => { const b = document.createElement("button"); b.type = "button"; b.className = "act " + (cls || ""); b.textContent = label; b.disabled = !!dis; b.onclick = run; A.appendChild(b); return b; };
    act(T("native.hist_restore", "Restore This Version"), "pri", () => {
      if (!s._embedLoad(full.snap)) return;
      this._edHistClose();
      this._toast(T("native.hist_restored", "Restored the version from {when}. Press Done to save.", { when }), T("native.undo", "Undo"), () => this._edUndo(false, true));
    }, !diff.length);
    act(it.pinned ? T("native.unpin", "Unpin") : T("native.pin", "Pin"), "", async () => {
      try { await this._edHistWs({ op: "update", args: { item: it.id, pinned: !it.pinned } }); it.pinned = !it.pinned; this._edHistItem(it); } catch (e) {}
    });
    act(it.name ? T("native.rename", "Rename") : T("native.hist_name", "Name This Version"), "", (e) => {
      const b = e.currentTarget, inp = document.createElement("input");
      inp.className = "nm"; inp.value = it.name || ""; inp.placeholder = when; inp.maxLength = 80; inp.spellcheck = false;
      b.replaceWith(inp); inp.focus();
      let done = false;
      const fin = async (save) => {
        if (done) return; done = true;
        if (save && inp.value.trim() !== (it.name || "")) { try { await this._edHistWs({ op: "update", args: { item: it.id, name: inp.value.trim() } }); it.name = inp.value.trim(); } catch (err) {} }
        this._edHistItem(it);
      };
      inp.onkeydown = (k) => { if (k.key === "Enter") { k.preventDefault(); fin(true); } else if (k.key === "Escape") { k.preventDefault(); k.stopPropagation(); fin(false); } };
      inp.onblur = () => fin(true);
    });
    act(T("native.hist_delete", "Delete Version"), "red", async () => {
      const ok = await this._alert({ title: T("native.hist_delete_q", "Delete This Version?"), message: T("native.hist_delete_msg", "You can't undo this."), ok: T("native.delete", "Delete"), destructive: true });
      if (!ok) return;
      try { await this._edHistWs({ op: "update", args: { item: it.id, delete: true } }); } catch (e) {}
      this._edHist();
    });
  }

  async _edHistSave(s, base, lines) {
    if (!s || !this._hass) return;
    try {
      const dash = this._edDash(s), list = (await this._edHistWs({ op: "list", args: { dash } })).items || [];
      if (!list.length && base) await this._edHistWs({ op: "add", args: { dash, snap: JSON.parse(JSON.stringify(base)), name: T("native.hist_original", "Before First Edit") } });
      await this._edHistWs({ op: "add", args: { dash, snap: JSON.parse(JSON.stringify(s._snap())), lines: lines.slice(0, 8), n: lines.length } });
    } catch (e) {}
  }

  _edChangesClose() {
    const ed = this._root.querySelector(".ed"), box = ed && ed.querySelector(".edcl");
    if (this._edClOut) { document.removeEventListener("pointerdown", this._edClOut, true); this._edClOut = null; }
    if (this._edClKey) { document.removeEventListener("keydown", this._edClKey, true); this._edClKey = null; }
    this._edTaken = [];
    if (!box) return;
    box.remove();
    const b = ed.querySelector(".edchg");
    if (b) b.setAttribute("aria-expanded", "false");
  }

  _edKeyFor(room) {
    if (!room) return "";
    if (room === this._edFav()) { const row = (this._rows || []).find((r) => r.fav); return "home|" + (row ? row.name : "Favorites"); }
    return "room|" + room.name + "|";
  }

  _edPageOf(room) {
    if (!room) return null;
    if (room === this._edFav()) return ["home"];
    const i = this._layout.rooms.findIndex((x) => String(x.name).trim().toLowerCase() === String(room.name || "").trim().toLowerCase());
    return i >= 0 ? ["room", i] : null;
  }

  _edGoThen(room, fn) {
    const p = this._edPageOf(room);
    const here = p && (p[0] === "home" ? this._page === "home" : this._page === "room" && this._room === p[1]);
    if (p && !here) this._go(p[0], p[1]);
    requestAnimationFrame(() => requestAnimationFrame(fn));
  }

  _edJump(room, entity) {
    this._edGoThen(room, () => {
      const els = [...this._root.querySelectorAll(`.main .grid .t[data-e="${window.CSS.escape(entity)}"]`)];
      const el = els.find((n) => this._edRoomFor(n.closest(".grid").dataset.k) === room) || els[0];
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        this._edSelect(el);
        el.classList.add("flash");
        setTimeout(() => el.classList.remove("flash"), 1900);
        return;
      }
      const s = this._studio, t = (room.tiles || []).find((x) => x && x.entity === entity);
      if (s && t) { s._sel = null; s._select({ group: "tiles", key: s._tileKey(t) }); }
    });
  }

  _edSearchItems() {
    const s = this._studio, st = s && s._state, H = this._hass, S = H.states, out = [];
    if (!st) return out;
    const norm = (x) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const add = (o) => { o.hay = norm([o.label, o.sub, o.words].join(" ")); out.push(o); };
    const rooms = st.compact.rooms, cur = this._edPageRoom() || this._edFav();
    const A = T("native.k_action", "Action"), RM = T("native.k_room", "Room"), SE = T("native.k_setting", "Setting"), TI = T("native.k_tile", "Tile"), DV = T("native.k_device", "Device");
    add({ kind: "action", tag: A, label: T("native.add_tile", "Add a Tile"), sub: cur && cur.name, icon: PLUS, words: "new tile device", run: () => this._edGoThen(cur, () => this._edAdd(this._edKeyFor(cur))) });
    add({ kind: "action", tag: A, label: T("native.add_room", "Add a room"), icon: this._icon("home"), words: "new room", run: () => s._addRoom() });
    add({ kind: "action", tag: A, label: T("native.rename_room", "Rename this room"), sub: s._state.compact.rooms[s._room] && s._state.compact.rooms[s._room].name, icon: this._icon("pencil"), words: "rename name room", run: () => s._roomMenuAction("rename", s._room) });
    add({ kind: "action", tag: A, label: T("native.room_icon", "Change room icon"), icon: this._icon("home"), words: "icon room", run: () => s._roomIconMenu(this._root.querySelector(".edroom"), s._room) });
    add({ kind: "action", tag: A, label: T("native.undo", "Undo"), icon: this._icon("backward"), words: "undo back", run: () => s._undo() });
    add({ kind: "action", tag: A, label: T("native.redo", "Redo"), icon: this._icon("forward"), words: "redo again", run: () => s._redo() });
    rooms.forEach((r) => add({ kind: "room", tag: RM, label: r.name, icon: this._roomIconAt(r.name), words: "room", run: () => this._edGoThen(r, () => {}) }));
    (s._embedSections ? s._embedSections() : []).forEach((sec) => add({ kind: "setting", tag: SE, label: sec.label, sub: s._state.compact.rooms[s._room] && s._state.compact.rooms[s._room].name, icon: sec.icon ? this._icon(sec.icon) : this._icon("settings"), words: "settings", run: () => { s._sel = null; s._select({ group: sec.group, key: sec.key, label: sec.label }); } }));
    const has = new Set();
    rooms.forEach((r) => (r.tiles || []).forEach((t) => {
      if (!t || !t.entity) return;
      has.add(t.entity);
      const a = S[t.entity] && S[t.entity].attributes;
      add({ kind: "tile", tag: TI, label: t.name || (a && a.friendly_name) || t.entity, sub: r.name, icon: this._tileIconFor(t.entity), words: [t.entity, a && a.friendly_name].join(" "), run: () => this._edJump(r, t.entity) });
    }));
    (this._rows || []).forEach((row) => {
      const r = row.fav ? this._edFav() : this._edByName(row.name);
      if (!r) return;
      let list = row.cards;
      try { list = this._expand(row.name, row.cards); } catch (e) {}
      list.forEach((c) => {
        if (!c.entity || has.has(c.entity)) return;
        has.add(c.entity);
        const a = S[c.entity] && S[c.entity].attributes;
        add({ kind: "tile", tag: TI, label: c.name || (this._kind(c) === "appliance" && this._kindState(c).name) || (a && a.friendly_name) || c.entity, sub: r.name, icon: this._tileIconFor(c.entity), words: [c.entity, a && a.friendly_name].join(" "), run: () => this._edJump(r, c.entity) });
      });
    });
    const DEV = ["light", "switch", "fan", "climate", "cover", "lock", "media_player", "humidifier", "vacuum", "camera", "plant", "water_heater"];
    const areaOf = (id) => { const e = (H.entities || {})[id] || {}; return e.area_id || ((H.devices || {})[e.device_id] || {}).area_id || null; };
    Object.keys(S).forEach((id) => {
      if (!DEV.includes(domainOf(id)) || has.has(id) || ["unavailable", "unknown"].includes(S[id].state)) return;
      const e = (H.entities || {})[id];
      if (e && (e.hidden || e.hidden_by || e.disabled_by || e.entity_category)) return;
      const an = ((H.areas || {})[areaOf(id)] || {}).name || "", target = rooms.find((r) => an && norm(r.name) === norm(an)) || cur;
      add({ kind: "device", tag: DV, label: String(S[id].attributes.friendly_name || id), sub: T("native.add_to", "Add to {name}", { name: target === this._edFav() ? T("nav.favorites", "Favorites") : target.name }), icon: this._tileIconFor(id), words: id + " " + an, run: () => this._edGoThen(target, () => this._edPlace(target, this._edKeyFor(target), id, "", null)) });
    });
    return out;
  }

  _edSearchWire(ed) {
    const q = ed.querySelector(".edq"), box = ed.querySelector(".edres");
    const norm = (x) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const KR = { action: 0, room: 1, setting: 2, tile: 3, device: 4 };
    let items = null, hits = [], at = 0;
    const light = (i) => { at = i; box.querySelectorAll(".rr").forEach((b, j) => b.classList.toggle("hi", j === i)); const el = box.querySelector(`.rr[data-i="${i}"]`); if (el) el.scrollIntoView({ block: "nearest" }); };
    const close = () => { q.value = ""; box.hidden = true; hits = []; };
    const run = (i) => { const h = hits[i]; if (!h) return; close(); q.blur(); items = null; h.run(); };
    const draw = () => {
      const v = norm(q.value).trim();
      if (!v) { box.hidden = true; hits = []; return; }
      if (!items) items = this._edSearchItems();
      const words = v.split(/\s+/);
      hits = items.filter((it) => words.every((w) => it.hay.includes(w)))
        .map((it) => { const l = norm(it.label); return { it, sc: (l.startsWith(v) ? 0 : l.includes(v) ? 1 : 2) * 10 + KR[it.kind] }; })
        .sort((a, b) => a.sc - b.sc || a.it.label.localeCompare(b.it.label)).slice(0, 40).map((x) => x.it);
      at = 0;
      box.hidden = false;
      box.innerHTML = hits.length ? `<div class="rg" role="listbox">${hits.map((h, i) => `<button type="button" role="option" class="rr${i === 0 ? " hi" : ""}" data-i="${i}"><span class="ri"><i style="--i:${h.icon}"></i></span><span class="tx"><b>${esc(h.label)}</b>${h.sub ? `<small>${esc(h.sub)}</small>` : ""}</span><span class="kt">${esc(h.tag)}</span></button>`).join("")}</div>` : `<div class="none">${esc(T("native.no_matches", "No matches"))}</div>`;
      box.scrollTop = 0;
      box.querySelectorAll(".rr").forEach((b) => { b.onmouseenter = () => light(+b.dataset.i); b.onmousedown = (e) => e.preventDefault(); b.onclick = () => run(+b.dataset.i); });
    };
    q.addEventListener("input", draw);
    q.addEventListener("focus", () => { items = null; if (q.value) draw(); });
    q.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); if (hits.length) light((at + 1) % hits.length); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hits.length) light((at - 1 + hits.length) % hits.length); }
      else if (e.key === "Enter") { e.preventDefault(); run(at); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (q.value) close(); else q.blur(); }
    });
  }

  _edClose() {
    this._edShape();
    this._host.classList.remove("phs");
    this._edChangesClose();
    this._edHistClose();
    this._pvEnd();
    this._root.querySelectorAll(".tst").forEach((n) => n.remove());
    const ed = this._root.querySelector(".ed"), halo = this._root.querySelector(".edhalo");
    if (halo) { halo.classList.remove("in"); setTimeout(() => halo.remove(), 480); }
    const s = this._studio;
    this._studio = null;
    this._edReady = false;
    if (s) setTimeout(() => { if (this._studio !== s) { s.classList.remove("pending"); this._edPark(s); } }, 560);
    this._edSel = null;
    if (!ed) return;
    ed.classList.remove("in");
    ed.classList.add("out");
    setTimeout(() => ed.remove(), 520);
  }

  _edSheet(ed) {
    if (!this._host.classList.contains("pe")) return;
    const g = ed.querySelector(".grab"), h = ed.querySelector(".edh");
    const stops = () => [150, Math.round(innerHeight * 0.62), Math.round(innerHeight * 0.92)];
    let y0 = 0, h0 = 0, on = false;
    let sw = false, t0 = 0;
    const down = (e) => { if (e.target.closest("button, input, select, textarea")) return; on = true; y0 = e.clientY; t0 = e.timeStamp; h0 = ed.getBoundingClientRect().height; sw = ed.classList.contains("full") && !ed.classList.contains("adv"); ed.classList.add("drag"); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} };
    const move = (e) => { if (!on) return; const dy = e.clientY - y0; if (sw) { ed.style.transform = `translateY(${Math.max(0, dy)}px)`; return; } ed.style.height = Math.max(120, Math.min(innerHeight * 0.95, h0 - dy)) + "px"; };
    const up = (e) => {
      if (!on) return;
      if (sw) {
        on = false; ed.classList.remove("drag");
        const dy = Math.max(0, ((e && e.clientY) || y0) - y0), v = dy / Math.max(1, ((e && e.timeStamp) || t0) - t0);
        ed.style.transform = "";
        if (dy > 120 || (dy > 30 && v > 0.6)) { const x = ed.querySelector(".edx"); if (x) x.click(); }
        return;
      }
      on = false; ed.classList.remove("drag");
      const cur = ed.getBoundingClientRect().height, s = stops();
      const to = s.reduce((a, b) => (Math.abs(b - cur) < Math.abs(a - cur) ? b : a));
      ed.style.height = to + "px";
      this._host.style.setProperty("--edh", to + "px");
    };
    [g, h].forEach((el) => { el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); });
    [g, h].forEach((el) => { if (el) el.style.touchAction = "none"; });
    let ty0 = null, tx0 = 0, tt0 = 0, pull = false, last = 0;
    const sheet = () => ed.classList.contains("full") && !ed.classList.contains("adv");
    ed.addEventListener("touchstart", (e) => {
      ty0 = null; pull = false;
      if (!sheet() || e.touches.length !== 1 || e.composedPath().some((n) => n === g || n === h)) return;
      const t = e.touches[0]; ty0 = t.clientY; tx0 = t.clientX; tt0 = e.timeStamp;
    }, { capture: true, passive: true });
    ed.addEventListener("touchmove", (e) => {
      if (ty0 == null) return;
      const t = e.touches[0], dy = t.clientY - ty0, dx = t.clientX - tx0;
      if (!pull) {
        if (dy < -8 || Math.abs(dx) > 8 && Math.abs(dx) > dy) { ty0 = null; return; }
        if (dy < 8) return;
        for (const n of e.composedPath()) {
          if (!(n instanceof Element) || n === ed) break;
          const cs = getComputedStyle(n);
          if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1 && n.scrollTop > 0) { ty0 = null; return; }
        }
        pull = true; ty0 = t.clientY; tt0 = e.timeStamp; ed.classList.add("drag");
      }
      if (e.cancelable) e.preventDefault();
      last = Math.max(0, t.clientY - ty0);
      ed.style.transform = `translateY(${last}px)`;
    }, { capture: true, passive: false });
    const end = (e, ok) => {
      if (!pull) { ty0 = null; return; }
      pull = false; ty0 = null; ed.classList.remove("drag");
      const v = last / Math.max(1, e.timeStamp - tt0);
      ed.style.transform = "";
      if (ok && (last > 120 || (last > 30 && v > 0.6))) { const x = ed.querySelector(".edx"); if (x) x.click(); }
    };
    ed.addEventListener("touchend", (e) => end(e, true), { capture: true, passive: true });
    ed.addEventListener("touchcancel", (e) => end(e, false), { capture: true, passive: true });
  }

  _edFav() {
    const s = this._studio, rooms = (s && s._state && s._state.compact.rooms) || [];
    return rooms.find((r) => { try { return !!s._favSection(r); } catch (e) { return false; } }) || rooms[0] || null;
  }

  _edByName(name) {
    const s = this._studio, want = String(name || "").trim().toLowerCase();
    return ((s && s._state && s._state.compact.rooms) || []).find((r) => String(r.name || "").trim().toLowerCase() === want) || null;
  }

  _edPageRoom() {
    if (this._page === "home") return this._edFav();
    if (this._page === "room") return this._edByName((this._layout.rooms[this._room] || {}).name);
    return null;
  }

  _edSyncSoon(how) {
    clearTimeout(this._edSyncT);
    const run = () => { this._edSyncT = 0; this._edSync(); this._edHead(); };
    const s = this._studio, r = this._edPageRoom();
    if (!s || !s._state || !r || s._state.compact.rooms.indexOf(r) === s._room) { this._edHead(); return; }
    if (!how) { requestAnimationFrame(() => { this._edSyncT = setTimeout(run, 16); }); return; }
    this._edSyncT = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(run, { timeout: 300 }) : run()), 500);
  }

  _edSync() {
    const s = this._studio, r = this._edPageRoom();
    if (!s || !s._state || !r) return;
    const i = s._state.compact.rooms.indexOf(r);
    if (i < 0 || i === s._room) return;
    if (s._sel && this._root.querySelector(".main:not(.prev) .t.sel")) return;
    this._edSyncing = true;
    s._sel = null; s._room = i;
    try { s._renderTabs(); s._renderForm(); } catch (e) {}
    this._edSyncing = false;
  }

  _edFollow() {
    const s = this._studio;
    if (!s || !s._state || this._edSyncing) return;
    const r = s._state.compact.rooms[s._room];
    if (!r || r === this._edPageRoom()) return;
    if (r === this._edFav()) { if (this._page !== "home") this._go("home"); return; }
    const i = this._layout.rooms.findIndex((x) => String(x.name).trim().toLowerCase() === String(r.name).trim().toLowerCase());
    if (i >= 0) this._go("room", i);
  }

  _edRoomFor(key) {
    const p = String(key || "").split("|");
    if (p[0] !== "home" && p[0] !== "room") return null;
    const row = (this._rows || []).find((r) => r.name === p[1]);
    return row && row.fav ? this._edFav() : this._edByName(p[1]);
  }

  _edTileFor(b) {
    const m = this._edTileDesk(b);
    if (m) return m;
    // Home draws Favorites from the phone layout, so a tile placed only there has no twin in the wide one: it is edited where it lives.
    const s = this._studio, e = b && b.dataset.e, grid = b && b.closest(".grid"), p = String((grid && grid.dataset.k) || "").split("|");
    if (!s || !s._state || !e || p[0] !== "home" || !s._favSection) return null;
    const row = (this._rows || []).find((r) => r.name === p[1]);
    if (row && !row.fav) return null;
    const sec = s._favSection(this._edFav()), t = sec && (((b.dataset.tid && (sec.tiles || []).find((x) => x && x.hemma_id === b.dataset.tid)) || (sec.tiles || []).find((x) => x && x.entity === e)));
    return t ? { room: sec, tile: t, own: true, phone: true } : null;
  }

  _edTileDesk(b) {
    const s = this._studio, e = b && b.dataset.e;
    if (!s || !s._state || !e) return null;
    const grid = b.closest(".grid"), room = this._edRoomFor(grid && grid.dataset.k);
    const cv = this._cards && this._cards[+b.dataset.c], kd = cv ? this._kind(cv) : "";
    const tid = b.dataset.tid;
    const find = (r) => { if (tid) { const hit = (r.tiles || []).find((t) => t && t.hemma_id === tid); if (hit) return hit; } const l = (r.tiles || []).filter((t) => t && t.entity === e); return (cv && l.find((t) => this._kind({ tpl: [].concat(t.template || []) }) === kd)) || l[0]; };
    const S = this._hass.states;
    const inGroup = (r) => (r.tiles || []).find((t) => t && t.entity && S[t.entity] && Array.isArray(S[t.entity].attributes.entity_id) && S[t.entity].attributes.entity_id.includes(e));
    for (const r of room ? [room] : s._state.compact.rooms) { const t = find(r); if (t) return { room: r, tile: t, own: true }; }
    for (const r of room ? [room] : s._state.compact.rooms) { const t = inGroup(r); if (t) return { room: r, tile: t, own: false }; }
    const sig = (tpl, name) => [].concat(tpl || []).join(",") + "|" + String(name || "");
    if (!cv) return null;
    const want = sig(cv.tpl, cv.name);
    const same = grid ? [...grid.querySelectorAll(".t[data-c]")].filter((x) => { const c = this._cards[+x.dataset.c]; return c && sig(c.tpl, c.name) === want; }) : [b];
    for (const r of room ? [room] : s._state.compact.rooms) {
      const list = (r.tiles || []).filter((t) => t && !t.entity && sig(t.template, t.name) === want);
      if (list.length) return { room: r, tile: list[Math.min(Math.max(0, same.indexOf(b)), list.length - 1)], own: true };
    }
    return null;
  }

  _edHomeStyle(s) {
    const rooms = (s && s._state && s._state.compact && s._state.compact.rooms) || [], home = rooms.find((r) => r.path === "home") || rooms[0];
    return String(((home && home.variables) || {}).hemma_style || "");
  }

  _edPreview(now, force) {
    if (!now) {
      if (!this._edRaf) this._edRaf = requestAnimationFrame(() => { this._edRaf = 0; this._edPreview(true); });
      return;
    }
    if (this._edRaf) { cancelAnimationFrame(this._edRaf); this._edRaf = 0; }
    const s = this._studio;
    if (!s || !this._edit || this._edDragging) return;
    const print = s._lastPrint;
    if (!force && print !== undefined && print === this._edPrint) return;
    this._edPrint = print;
    if (force) this._edForced = performance.now();
    else if (this._edForced && performance.now() - this._edForced < 450 && this._edHomeStyle(s) === this._edStyle) { this._edForced = 0; return; }
    let b = null;
    try { b = s._embedBuild(); } catch (e) { console.warn("Hemma native preview failed", e); return; }
    if (!b) return;
    const run = () => {
      this._ingestDesktop(b.desktop);
      if (b.mobile) this._ingestMobile(b.mobile);
      this._renderKeep();
      this._pvBuilt = b;
      if (this._pvFrame) this._pvPush();
    };
    const style = this._edHomeStyle(s), was = this._edStyle;
    this._edStyle = style;
    if (was == null || was === style || !document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { run(); return null; }
    return this._styleFade(run);
  }

  _darkFade() {
    const run = () => { this._hvSet(); this._glassBg(this._page || "room", this._layout.rooms[this._room]); this._renderKeep(); };
    if (!document.startViewTransition || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { run(); return; }
    this._styleFade(run);
  }

  _styleFade(run) {
    if (!document.getElementById("hemma-native-vt")) {
      const st = document.createElement("style");
      st.id = "hemma-native-vt";
      st.textContent = "html.hemma-vt::view-transition-new(root) { animation: none; } html.hemma-vt::view-transition-old(root) { z-index: 1; mix-blend-mode: normal; animation: hemma-vt-out .45s cubic-bezier(.4, 0, .2, 1) both; -webkit-mask: linear-gradient(#000 0 0) 0 0 / 100% 100% no-repeat, linear-gradient(#000 0 0) var(--hvt-x) var(--hvt-y) / var(--hvt-w) var(--hvt-h) no-repeat; -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) 0 0 / 100% 100% no-repeat exclude, linear-gradient(#000 0 0) var(--hvt-x) var(--hvt-y) / var(--hvt-w) var(--hvt-h) no-repeat; } @keyframes hemma-vt-out { to { opacity: 0; } }";
      document.head.appendChild(st);
    }
    const H = document.documentElement, ed = this._root.querySelector(".ed"), r = ed ? ed.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
    [["--hvt-x", r.left], ["--hvt-y", r.top], ["--hvt-w", r.width], ["--hvt-h", r.height]].forEach(([k, v]) => H.style.setProperty(k, Math.round(v) + "px"));
    H.classList.add("hemma-vt");
    let vt = null;
    try {
      vt = document.startViewTransition(() => { run(); return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); });
    } catch (e) { H.classList.remove("hemma-vt"); run(); return null; }
    vt.finished.finally(() => { H.classList.remove("hemma-vt"); ["--hvt-x", "--hvt-y", "--hvt-w", "--hvt-h"].forEach((k) => H.style.removeProperty(k)); });
    return vt.updateCallbackDone.catch(() => {});
  }

  _pvBar() {
    const had = !!this._root.querySelector(".pvb:not(.gone)") && this._host.classList.contains("edp");
    this._root.querySelectorAll(".pvb").forEach((n) => n.remove());
    if (PV || this._host.classList.contains("pe")) return;
    const own = this._host.classList.contains("tab") ? "tablet" : "desktop";
    this._pvOwn = own;
    this._pvDev = own;
    const ico = {
      desktop: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3.5" width="16" height="10.5" rx="1.8"/><path d="M7.5 17h5M10 14v3" stroke-linecap="round"/></svg>',
      tablet: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2"/></svg>',
      phone: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="2.5" width="8" height="15" rx="2"/></svg>',
      day: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.9M10 15.9v1.9M2.2 10h1.9M15.9 10h1.9M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3"/></svg>',
      night: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M15.9 12.6A6.6 6.6 0 0 1 7.4 4.1a.5.5 0 0 0-.66-.6 7.2 7.2 0 1 0 9.76 9.76.5.5 0 0 0-.6-.66Z"/></svg>',
    };
    const L = { desktop: T("native.pv_desktop", "Desktop"), tablet: T("native.pv_tablet", "Tablet"), phone: T("native.pv_phone", "Phone"), day: T("native.pv_day", "Day"), night: T("native.pv_night", "Night") };
    const b = document.createElement("div");
    b.className = "pvb" + (document.documentElement.classList.contains("hemma-hv") && !this._isGlass() ? " flat" : "");
    b.setAttribute("role", "toolbar");
    b.setAttribute("aria-label", T("native.preview", "Preview"));
    b.innerHTML = ["desktop", "tablet", "phone"].map((k) => `<button type="button" data-dev="${k}" aria-pressed="${k === own}">${ico[k]}<span>${esc(L[k])}</span></button>`).join("") + `<i class="dv"></i>` + ["day", "night"].map((k) => `<button type="button" class="io" data-mode="${k}" aria-label="${esc(L[k])}" title="${esc(L[k])}">${ico[k]}</button>`).join("");
    const paint = () => {
      b.querySelectorAll("[data-dev]").forEach((n) => n.setAttribute("aria-pressed", String(n.dataset.dev === this._pvDev)));
      const dk = this._darkNow();
      b.querySelectorAll("[data-mode]").forEach((n) => n.setAttribute("aria-pressed", String((n.dataset.mode === "night") === dk)));
    };
    const glide = (n, sel, run) => {
      const was = b.querySelector(sel + '[aria-pressed="true"]'), fill = was ? getComputedStyle(was).backgroundColor : "";
      run(); paint();
      if (was && was !== n && n.getAttribute("aria-pressed") === "true" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) { b.querySelectorAll(".lz").forEach((x) => x.classList.remove("lz")); n.classList.add("lz"); this._tabLens(b, was, n, fill, 0.3); }
    };
    b.querySelectorAll("[data-dev]").forEach((n) => { n.onclick = () => glide(n, "[data-dev]", () => this._pvShow(n.dataset.dev)); });
    b.querySelectorAll("[data-mode]").forEach((n) => { n.onclick = () => glide(n, "[data-mode]", () => this._pvMode(n.dataset.mode === "night")); });
    this._pvPaint = paint;
    paint();
    b.style.animation = "none";
    b.style.transition = "none";
    const H = this._host.classList, col = this._root.querySelector(".col");
    if (!H.contains("pe") && col) {
      const l = H.contains("fd") ? this._swNow() : Math.max(0, col.getBoundingClientRect().left), r = window.innerWidth - 416;
      H.contains("fd") || this._host.style.setProperty("--pvl", Math.round(l) + "px");
      this._host.style.setProperty("--pvcx", Math.round((l + r) / 2) + "px");
    }
    this._root.appendChild(b);
    if (this._host.classList.contains("edp")) { b._seen = true; b._on = true; }
    const nv0 = this._root.querySelector(".hdr .nav");
    if (this._setm && this._host.classList.contains("fd") && !this._sideFd && nv0 && nv0.offsetWidth) {
      b.classList.add("sl"); b._seen = true; b._on = true;
      b.insertAdjacentHTML("afterbegin", `<button type="button" class="io stg" aria-label="${esc(T("nav.sidebar", "Sidebar"))}" aria-pressed="${!!this._sideFd}">${TAB_SVG}</button><i class="dv"></i>`);
      b.querySelector(".stg").addEventListener("click", (e) => { e.stopPropagation(); this._sideFd = !this._sideFd; this._sideMorph(this._sideFd); this._pvSideSync(); });
      if (!had && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) b.style.opacity = "0";
      if (!had && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(() => {
        b.style.opacity = "";
        if (!b.isConnected) return;
        const w0 = nv0.offsetWidth, w1 = b.offsetWidth;
        b.animate([{ width: w0 + "px" }, { width: w1 + "px" }], { duration: 420, easing: SPR });
        b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease", fill: "backwards" });
      });
    } else if (!had && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) b.animate([{ opacity: 0, translate: "0 -8px" }, { opacity: 1, translate: "0 0" }], { duration: 480, delay: 120, easing: SPR, fill: "backwards" });
    setTimeout(() => {
      if (!b.isConnected) return;
      this._pvCenter();
      requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transition = ""; }));
    }, 640);
    clearTimeout(this._pvPre);
    this._pvPre = setTimeout(() => { if (this._edit && !this._pvFrame) this._pvEnsure("tablet"); }, 1500);
  }

  _pvMode(night) {
    if (night === this._darkNow()) return;
    const now = (o) => {
      const de = o.ownerDocument.documentElement, still = document.createElement("style");
      still.textContent = "*, *::before, *::after { transition: none !important; }";
      o._root.appendChild(still);
      const docHold = o.ownerDocument.getElementById("hemma-pv-still") || o.ownerDocument.head.appendChild(Object.assign(o.ownerDocument.createElement("style"), { id: "hemma-pv-still", textContent: "html, html.hemma-hv { transition: none !important; }" }));
      o._darkSwap(); clearTimeout(o._darkT); if (o._layout) o._renderKeep();
      getComputedStyle(de).getPropertyValue("--hv-bg");
      const caps = [...o._root.querySelectorAll(".chip, .hdr .nav, .mnav, .hdr .pill")];
      caps.forEach((c) => { c.classList.remove("capb"); c.style.setProperty("transition", "none", "important"); });
      caps.forEach((c) => { getComputedStyle(c).backgroundColor; c._capK = null; o._capOne(c); });
      requestAnimationFrame(() => requestAnimationFrame(() => { caps.forEach((c) => c.style.removeProperty("transition")); still.remove(); }));
      clearTimeout(o._pvDeT);
      o._pvDeT = setTimeout(() => docHold.remove(), 1000);
    };
    const fade = (doc, fn) => { if (doc && doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) { try { doc.startViewTransition(fn); return; } catch (e) {} } fn(); };
    const k = this._pvKid();
    const paintTop = () => { this._pvDark = night; now(this); };
    if (k && k._darkSwap) {
      this._pvDark = night;
      this._darkSwap();
      fade(k.ownerDocument, () => {
        k._pvDark = night;
        now(k);
        const ink = !night && (k._host.classList.contains("lt") || k._host.classList.contains("gd"));
        this._root.querySelectorAll(".pvf .sb, .pvf .hb").forEach((n) => n.classList.toggle("ink", ink));
      });
    } else fade(document, paintTop);
  }

  _flatSync() {
    const flat = document.documentElement.classList.contains("hemma-hv") && !this._isGlass();
    this._root.querySelectorAll(".ed").forEach((n) => n.classList.toggle("flatm", flat));
    this._root.querySelectorAll(".pvb").forEach((n) => n.classList.toggle("flat", flat));
    const st = this._studio;
    if (st && st._state && st._setBackdrop && st.classList.contains("hvbg") !== flat) { try { st._setBackdrop(); } catch (e) {} }
  }

  _darkSwap() {
    if (!this._layout) return;
    this._hvSet();
    this._glassBg(this._page || "room", this._layout.rooms[this._room]);
    clearTimeout(this._darkT);
    this._darkT = setTimeout(() => { if (this._layout) this._renderKeep(); }, 900);
  }

  _pvEnd() {
    const f = this._root.querySelector(".pvf"), b = this._root.querySelector(".pvb:not(.gone)");
    if (b && b.classList.contains("sl")) { b.classList.add("gone"); b.getAnimations().forEach((a) => a.cancel()); ((nw) => { if (nw) b.animate([{ width: b.offsetWidth + "px" }, { width: nw + "px" }], { duration: 420, easing: SPR, fill: "forwards" }); return b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: "ease", fill: "forwards" }); })((this._root.querySelector(".hdr .nav") || {}).offsetWidth).finished.then(() => b.remove(), () => b.remove()); }
    else if (b) { b.classList.add("gone"); b.animate([{ opacity: 1 }, { opacity: 0, translate: "0 -6px" }], { duration: 180, easing: "ease-in", fill: "forwards" }).finished.then(() => b.remove(), () => b.remove()); }
    if (f) { f.classList.add("out"); setTimeout(() => f.remove(), 240); }
    if (this._pvRo) { window.removeEventListener("resize", this._pvRo); this._pvRo = null; }
    if (this._pvCo) { this._pvCo.disconnect(); this._pvCo = null; }
    clearTimeout(this._pvPre);
    this._pvFrame = null;
    this._pvDev = null;
    this._pvShown = null;
    this._host.classList.remove("pvon");
    if (typeof this._pvDark === "boolean") { this._pvDark = undefined; this._hvDark = undefined; this._hvSet(); this._renderKeep(); }
  }

  _pvSideSync() {
    const t = this._root.querySelector(".pvb .stg");
    if (t) t.setAttribute("aria-pressed", this._sideFd ? "true" : "false");
  }

  _pvSwap() {
    const b = this._root.querySelector(".pvb");
    if (b && b.classList.contains("sl")) return;
    if (!b || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { this._pvCenter(); return; }
    const on = this._host.classList.contains("edp");
    if (!b._seen && on && getComputedStyle(b).visibility === "visible") { b._seen = true; b._on = true; this._pvCenter(); return; }
    if (b._seen && b._on === on) { this._pvCenter(); return; }
    b._on = on;
    if (!b._seen) {
      if (!on) { this._pvCenter(); return; }
      b._seen = true;
      b.getAnimations().forEach((a) => a.cancel());
      b.style.transition = "none";
      this._pvCenter();
      getComputedStyle(b).left;
      b.animate([{ transform: "translateX(-50%) scale(0.93)" }, { transform: "translateX(-50%) scale(1)" }], { duration: 620, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
      b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", fill: "backwards" });
      requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transition = ""; }));
      return;
    }
    b.getAnimations().forEach((a) => a.cancel());
    b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "ease-out", fill: "forwards" }).finished.then(() => {
      if (!b.isConnected) return;
      b.style.transition = "none";
      this._pvCenter();
      getComputedStyle(b).left;
      b.getAnimations().forEach((a) => a.cancel());
      b.animate([{ transform: "translateX(-50%) scale(0.93)" }, { transform: "translateX(-50%) scale(1)" }], { duration: 620, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
      b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", fill: "backwards" });
      requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transition = ""; }));
    }, () => {});
  }

  _pvCenter() {
    const R = this._root, col = R.querySelector(".col"), ed = R.querySelector(".ed");
    if (!col) return;
    const fd = this._host.classList.contains("fd"), l = fd ? this._swNow() : Math.max(0, col.getBoundingClientRect().left), r = window.innerWidth - (ed && !this._host.classList.contains("pe") && this._host.classList.contains("edp") ? ed.offsetWidth : 0);
    fd || this._host.style.setProperty("--pvl", Math.round(l) + "px");
    this._host.style.setProperty("--pvcx", Math.round((l + r) / 2) + "px");
    const d = R.querySelector(".pvf:not(.idle) .dev");
    if (d && d._fit) d._fit();
  }

  _pvEnsure(dev) {
    let f = this._root.querySelector(".pvf:not(.out)");
    if (f) return f;
    f = document.createElement("div");
    f.className = "pvf idle";
    f.innerHTML = `<div class="ld"></div><div class="dev wait"><iframe></iframe><div class="sb" aria-hidden="true"><span>9:41</span><svg viewBox="0 0 70 13" fill="currentColor"><rect x="0" y="8" width="3" height="5" rx="1"/><rect x="5" y="5.5" width="3" height="7.5" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="13" rx="1"/><path d="M31 3.2a10 10 0 0 1 13 0l-1.4 1.5a8 8 0 0 0-10.2 0zm2.6 2.8a6.2 6.2 0 0 1 7.8 0L40 7.5a4.2 4.2 0 0 0-5 0zm2.6 2.8a2.4 2.4 0 0 1 2.6 0l-1.3 1.6z"/><rect x="48.5" y=".5" width="19" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="50.5" y="2.5" width="15" height="8" rx="2"/><rect x="68.6" y="4.2" width="1.4" height="4.6" rx=".7" opacity=".4"/></svg></div></div>`;
    f.querySelector(".ld").textContent = T("native.pv_loading", "Loading preview…");
    const fr = f.querySelector("iframe");
    fr.dataset.hemmaPv = dev;
    fr._pvOwner = this;
    fr.title = T("native.preview", "Preview");
    this._root.appendChild(f);
    fr.src = "/hemma/home";
    this._pvFrame = fr;
    this._pvKidDev = dev;
    if (!this._pvRo) { this._pvRo = () => this._pvCenter(); window.addEventListener("resize", this._pvRo); }
    if (!this._pvCo && window.ResizeObserver) { const col = this._root.querySelector(".col"); if (col) { this._pvCo = new ResizeObserver(() => this._pvCenter()); this._pvCo.observe(col); } }
    this._pvCenter();
    let n = 0;
    const wait = () => {
      if (this._pvFrame !== fr) return;
      const k = this._pvKid();
      if (k && k._layout && k._hass && k._root.querySelector(".main > :not(.setup)")) { this._pvReady = fr; if (this._pvShown) this._pvShow(this._pvShown); return; }
      if (++n < 400) setTimeout(wait, 150);
      else { const ld = f.querySelector(".ld"); if (ld) ld.textContent = T("native.pv_fail", "The preview couldn't load."); }
    };
    setTimeout(wait, 300);
    return f;
  }

  _pvShow(dev) {
    this._pvDev = dev;
    this._host.classList.toggle("pvon", dev !== this._pvOwn);
    if (dev === this._pvOwn) {
      this._pvShown = null;
      this._pvSideMark();
      const f = this._root.querySelector(".pvf:not(.out)");
      if (f && !f.classList.contains("idle")) { f.classList.add("idle"); }
      return;
    }
    this._pvShown = dev;
    const f = this._pvEnsure(dev), d = f.querySelector(".dev"), [W, H, rad] = PV_DEV[dev];
    f.classList.remove("idle");
    f.querySelectorAll(".sb, .hb").forEach((n) => { n.style.display = dev === "phone" ? "" : "none"; });
    d.style.width = W + "px"; d.style.height = H + "px"; d.style.borderRadius = rad + "px";
    d._fit = () => {
      const r = f.getBoundingClientRect(), padB = 44, pad = 96;
      const sc = Math.min((r.width - pad * 2) / W, (r.height - padB - pad) / H, 1);
      d.style.transform = `scale(${sc})`;
      d.style.left = Math.round((r.width - W * sc) / 2) + "px";
      d.style.top = Math.round(pad + (r.height - padB - pad - H * sc) / 2) + "px";
    };
    d._fit();
    if (this._pvReady !== this._pvFrame) { d.classList.add("wait"); return; }
    const k = this._pvKid();
    if (k && k._pvSetDev && this._pvKidDev !== dev) { this._pvKidDev = dev; k._pvSetDev(dev); }
    this._pvPush(true);
    this._pvSideMark();
    if (d.classList.contains("wait")) setTimeout(() => { d.classList.remove("wait"); const ld = f.querySelector(".ld"); if (ld) ld.remove(); }, 200);
  }

  _swNow() {
    const side = this._root.querySelector(".page.sideon .side"), w = side && side.getBoundingClientRect().width;
    if (w > 40) return w;
    let n = 0; try { n = parseInt(localStorage.getItem("hemma_native_sw"), 10) || 0; } catch (e) {}
    return n > 0 && !(this._host.classList.contains("tab") && innerHeight > innerWidth) ? Math.min(n, innerWidth * 0.45) : 264;
  }

  _swLoad() {
    let n = 0; try { n = parseInt(localStorage.getItem("hemma_native_sw"), 10) || 0; } catch (e) {}
    if (n > 0) this._host.style.setProperty("--sw", `min(${n}px, 45vw)`);
  }

  _sideFloors(rooms) {
    const F = (this._hass && this._hass.floors) || {}, A = (this._hass && this._hass.areas) || {}, all = [{ id: null, name: T("nav.rooms", "Rooms"), rooms: rooms.map((r, i) => i) }];
    this._floored = false;
    if ((this._dashV || {}).sidebar_floors !== true || (this._edit && !this._setm)) return all;
    const by = {}, loose = [];
    rooms.forEach((r, i) => { const f = F[(A[r.area] || {}).floor_id]; if (f) (by[f.floor_id] = by[f.floor_id] || []).push(i); else loose.push(i); });
    const lv = (f) => (f.level == null ? Infinity : f.level);
    const out = Object.keys(by).map((id) => F[id]).sort((a, b) => (lv(a) === lv(b) ? String(a.name).localeCompare(String(b.name)) : lv(a) - lv(b))).map((f) => ({ id: f.floor_id, name: f.name, rooms: by[f.floor_id] }));
    if (!out.length) return all;
    this._floored = true;
    return loose.length ? out.concat({ id: "", name: T("native.other_rooms", "Other Rooms"), rooms: loose }) : out;
  }

  // Rooms and Categories fold away from their header like a Finder sidebar section, and stay folded across visits.
  _sideFoldWire(side) {
    if (!side) return;
    let fold = {};
    try { fold = JSON.parse(localStorage.getItem("hemma_side_fold") || "{}") || {}; } catch (e) {}
    const groups = [...side.querySelectorAll(":scope > .hd")].map((hd) => {
      const items = [];
      for (let n = hd.nextElementSibling; n && !n.classList.contains("hd"); n = n.nextElementSibling) if (n.tagName === "BUTTON") items.push(n);
      return { hd, items, key: hd.classList.contains("cat") ? "cat" : hd.dataset.floor !== undefined ? "floor:" + hd.dataset.floor : "rooms" };
    });
    const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    groups.forEach((g) => {
      const shut = !this._edit && !!fold[g.key];
      g.hd.classList.toggle("shut", shut);
      g.items.forEach((b) => { b.style.display = shut ? "none" : ""; });
      g.hd.onclick = (e) => {
        if (this._edit || e.target.closest(".hp")) return;
        const now = !g.hd.classList.contains("shut");
        g.hd.classList.toggle("shut", now);
        fold[g.key] = now;
        try { localStorage.setItem("hemma_side_fold", JSON.stringify(fold)); } catch (er) {}
        g.items.forEach((b, i) => {
          b.getAnimations().forEach((x) => x.cancel());
          if (calm()) { b.style.display = now ? "none" : ""; return; }
          b.style.display = "";
          const h = b.offsetHeight + "px", open = { height: h, opacity: 1 }, closed = { height: "0px", opacity: 0 };
          b.style.overflow = "hidden";
          const a = b.animate(now ? [open, closed] : [closed, open], { duration: 280, delay: (now ? g.items.length - 1 - i : i) * 12, easing: "cubic-bezier(.32,.72,0,1)", fill: "backwards" });
          a.finished.then(() => { b.style.overflow = ""; if (g.hd.classList.contains("shut")) b.style.display = "none"; }, () => {});
        });
      };
    });
  }

  _gripWire(side) {
    if (!side || PV) return;
    if (this._swLoaded !== true) { this._swLoaded = true; this._swLoad(); }
    const grip = document.createElement("div");
    grip.className = "sgrip";
    side.appendChild(grip);
    grip.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    grip.addEventListener("pointerdown", (e) => {
      if (e.isPrimary === false || this._edit) return;
      e.preventDefault(); e.stopPropagation();
      try { grip.setPointerCapture(e.pointerId); } catch (er) {}
      const id = e.pointerId, x0 = e.clientX, w0 = side.getBoundingClientRect().width, page = this._root.querySelector(".page");
      const max = Math.max(w0, Math.min(300, innerWidth * 0.45)), range = document.createRange();
      const need = [...side.querySelectorAll("button:not(.tg):not(.hp)")].filter((b) => b.getClientRects().length).reduce((m, b) => {
        const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), bl = b.getBoundingClientRect().left;
        let r = 0;
        for (let n = tw.nextNode(); n; n = tw.nextNode()) {
          if (!n.textContent.trim() || getComputedStyle(n.parentElement).position === "absolute") continue;
          range.selectNodeContents(n);
          const g = range.getBoundingClientRect(), el = n.parentElement;
          r = Math.max(r, el !== b ? b.getBoundingClientRect().width + (g.width - el.clientWidth) : g.right - bl + parseFloat(getComputedStyle(b).paddingRight));
        }
        return Math.max(m, r);
      }, 0);
      const min = Math.min(w0, Math.max(200, Math.ceil(need + 24)));
      let w = w0;
      page.style.transition = "none";
      const move = (ev) => { if (ev.pointerId !== id) return; ev.preventDefault(); w = Math.round(Math.max(min, Math.min(max, w0 + ev.clientX - x0))); this._host.style.setProperty("--sw", w + "px"); };
      const up = (ev) => {
        if (ev && ev.pointerId !== id) return;
        window.removeEventListener("pointermove", move, true); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true);
        try { if (!PV) localStorage.setItem("hemma_native_sw", String(w)); } catch (er) {}
        this._host.style.setProperty("--sw", `min(${w}px, 45vw)`);
        requestAnimationFrame(() => page.style.removeProperty("transition"));
      };
      window.addEventListener("pointermove", move, { capture: true, passive: false });
      window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true);
    });
  }

  _sideMorph(open) {
    const R = this._root, page = R.querySelector(".page"), nav = R.querySelector(".hdr .nav"), side = R.querySelector(".side");
    const mob = this._host.classList.contains("ph");
    if (this._smg) this._smg();
    if (!nav || !side || mob || !this._isGlass() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { page.classList.toggle("sideon", open); return; }
    const pg = page.getBoundingClientRect(), nr = nav.getBoundingClientRect();
    const VW = innerWidth, VH = innerHeight, SW = this._swNow();
    const P = { left: open ? nr.left : pg.left + pg.width / 2 - nr.width / 2, top: nr.top, width: nr.width, height: nr.height }, r0 = nr.height / 2;
    const rgba = (c) => this._rgbaNums(c, [255, 255, 255, 0.12]).concat([1]).slice(0, 4);
    const ncs = getComputedStyle(nav), sb4 = getComputedStyle(side, "::before"), scs = sb4.content && sb4.content !== "none" && sb4.backdropFilter !== "none" ? sb4 : getComputedStyle(side);
    const c0 = rgba(ncs.backgroundColor === "rgba(0, 0, 0, 0)" ? "rgba(255,255,255,0.12)" : ncs.backgroundColor);
    const g = document.createElement("div");
    const bf = scs.backdropFilter && scs.backdropFilter !== "none" ? scs.backdropFilter : "none";
    g.style.cssText = `position:fixed;z-index:30;left:0;top:0;width:100vw;height:100vh;pointer-events:none;-webkit-backdrop-filter:${bf};backdrop-filter:${bf}`;
    const inner = document.createElement("div");
    inner.style.cssText = `position:absolute;inset:0;background-color:${scs.backgroundColor};background-image:${scs.backgroundImage}`;
    g.appendChild(inner);
    const spring = (t) => { const x = Math.max(0, Math.min(1, t)); return 1 - (1 + 8 * x) * Math.exp(-8 * x); }, norm = spring(1);
    const seg = (t, a0, b0) => spring((t - a0) / (b0 - a0)) / norm, lerp = (x0, x1, k) => x0 + (x1 - x0) * k;
    const N = 28, gf = [], inf = [], nf = [], geo = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const kx = open ? seg(t, 0, 0.78) : 1 - seg(t, 0.22, 1), ky = open ? seg(t, 0.28, 1) : 1 - seg(t, 0, 0.72);
      const x = lerp(P.left, pg.left, kx), w = lerp(P.width, SW, kx), y = lerp(P.top, pg.top, ky), h = lerp(P.height, VH - pg.top, ky), r = lerp(r0, 0, Math.max(kx, ky));
      const lv = open ? Math.max(0, 1 - t / 0.5) : Math.max(0, (t - 0.5) / 0.5);
      gf.push({ clipPath: `inset(${y}px ${VW - x - w}px ${VH - y - h}px ${x}px round ${r}px)`, backgroundColor: `rgba(${c0[0]},${c0[1]},${c0[2]},${(c0[3] * (1 - ky)).toFixed(3)})`, opacity: (1 - lv).toFixed(3) });
      geo.push([x, y, w, h, r]);
      inf.push({ opacity: ky });
      nf.push({ transform: `translateX(${(x - P.left) + (w - P.width) / 2}px)`, opacity: lv, filter: `blur(${((1 - lv) * 10).toFixed(2)}px)` });
    }
    const T = 480, kids = [...side.children];
    let over = false;
    const quiet = (on) => { side.classList.toggle("smq", on); ["background", "-webkit-backdrop-filter", "backdrop-filter"].forEach((k) => (on ? side.style.setProperty(k, k === "background" ? "transparent" : "none", "important") : side.style.removeProperty(k))); };
    const ghost = nav.cloneNode(true);
    ghost.removeAttribute("id");
    ghost.querySelectorAll(":scope > u").forEach((u) => u.remove());
    const navAt = nav.querySelector(".nvs").scrollLeft, putGhost = () => { R.appendChild(ghost); ghost.querySelector(".nvs").scrollLeft = navAt; };
    Object.assign(ghost.style, { position: "fixed", left: P.left + "px", top: P.top + "px", width: P.width + "px", height: P.height + "px", right: "auto", margin: "0", transform: "none", transition: "none", zIndex: "31", pointerEvents: "none", maxWidth: "none" });
    const finish = () => {
      if (over) return; over = true; this._smg = null; quiet(false); g.remove(); ghost.remove();
      ["clip-path", "position", "z-index"].forEach((k) => side.style.removeProperty(k)); side.getAnimations().forEach((a) => a.cancel());
      nav.style.transition = "none"; nav.style.removeProperty("opacity"); nav.getAnimations().forEach((a) => a.cancel()); getComputedStyle(nav).opacity;
      requestAnimationFrame(() => nav.style.removeProperty("transition"));
      kids.forEach((k) => { k.style.opacity = ""; });
    };
    this._smg = finish;
    R.appendChild(g);
    quiet(true);
    const fade = [{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)" }];
    if (open) {
      kids.forEach((k) => { k.style.opacity = "0"; });
      nav.style.transition = "none"; nav.style.opacity = "0";
      putGhost();
      page.classList.add("sideon");
      const sr = side.getBoundingClientRect();
      if (getComputedStyle(side).position === "static") side.style.position = "relative";
      side.style.zIndex = "32";
      side.animate(geo.map(([x, y, w, h, r]) => ({ clipPath: `inset(${y - sr.top}px ${sr.right - x - w}px ${sr.bottom - y - h}px ${x - sr.left}px round ${r}px)` })), { duration: T, easing: "linear", fill: "forwards" });
      kids.forEach((k) => { k.style.opacity = ""; k.animate(fade, { duration: 240, delay: T * 0.32, easing: "ease-out", fill: "backwards" }); });
      ghost.animate(nf, { duration: T, easing: "linear", fill: "forwards" });
      inner.animate(inf, { duration: T, easing: "linear", fill: "forwards" });
      g.animate(gf, { duration: T, easing: "linear", fill: "forwards" }).finished.then(() => { if (!over) finish(); }, finish);
    } else {
      kids.forEach((k) => { k.style.opacity = "0"; });
      nav.style.transition = "none"; nav.style.opacity = "0";
      putGhost();
      page.classList.remove("sideon");
      ghost.animate(nf, { duration: T, easing: "linear", fill: "forwards" });
      inner.animate(inf, { duration: T, easing: "linear", fill: "forwards" });
      g.animate(gf, { duration: T, easing: "linear", fill: "forwards" }).finished.then(() => {
        if (over) return;
        finish();
      }, finish);
    }
  }

  _sideGo(page, room) {
    const k = this._edit && this._pvShown && this._pvReady === this._pvFrame ? this._pvKid() : null;
    if (!k || !k._layout) { this._go(page, room); return; }
    if (page === "room") {
      const want = String(((this._layout.rooms[room] || {}).name) || "").trim().toLowerCase();
      const i = k._layout.rooms.findIndex((r) => String(r.name || "").trim().toLowerCase() === want);
      if (i >= 0) k._go("room", i);
    } else k._go(page);
  }

  _pvSideMark() {
    const R = this._root, k = this._pvShown ? this._pvKid() : null;
    let page = this._page || "room", room = this._room;
    if (k && k._layout) {
      page = k._page || "room";
      if (page === "room") { const want = String(((k._layout.rooms[k._room] || {}).name) || "").trim().toLowerCase(); room = this._layout.rooms.findIndex((r) => String(r.name || "").trim().toLowerCase() === want); }
    }
    const sel = page === "home" ? ".side .homeb" : page === "room" ? `.side [data-room="${room}"]` : `.side [data-cat="${page}"]`;
    R.querySelectorAll(".side .on").forEach((n) => n.classList.remove("on"));
    const b = R.querySelector(sel);
    if (b) b.classList.add("on");
  }

  _pvKid() {
    try { const w = this._pvFrame && this._pvFrame.contentWindow; return (w && w.__hemmaNativePv) || null; } catch (e) { return null; }
  }

  _pvPushSoon(b, follow) {
    if (!this._pvFrame) return;
    if (b) this._pvBuilt = b;
    if (follow) this._pvFollow = true;
    clearTimeout(this._pvT);
    this._pvT = setTimeout(() => { const f = this._pvFollow; this._pvFollow = false; this._pvPush(f); }, 60);
  }

  _pvPush(follow) {
    const k = this._pvKid();
    if (!k || !k._layout) return;
    const s = this._studio;
    let b = this._pvBuilt || null;
    if (!b && s && s._state && s._embedBuild) { try { b = s._embedBuild(); } catch (e) { b = null; } }
    this._pvBuilt = b;
    try {
      if (b) { k._ingestDesktop(b.desktop); if (b.mobile) k._ingestMobile(b.mobile); }
      k._pvDark = this._darkNow();
      k._hvSet();
      const ink = !k._pvDark && (k._host.classList.contains("lt") || k._host.classList.contains("gd"));
      this._root.querySelectorAll(".pvf .sb, .pvf .hb").forEach((n) => n.classList.toggle("ink", ink));
      if (follow) {
        const want = this._page === "room" ? String(((this._layout.rooms[this._room] || {}).name) || "").trim().toLowerCase() : null;
        if (want != null) { const i = k._layout.rooms.findIndex((r) => String(r.name || "").trim().toLowerCase() === want); if (i >= 0 && (k._page !== "room" || k._room !== i)) { k._go("room", i); return; } }
        else if (this._page && k._page !== this._page) { k._go(this._page); return; }
      }
      k._renderKeep();
    } catch (e) { console.warn("Hemma preview update failed", e); }
  }

  _ingestDesktop(cfg) {
    this._applyRooms(cfg);
    for (const v of cfg.views || []) {
      const room = (v.cards || []).find((c) => [].concat(c.template || []).includes("hemma_room"));
      if (room && room.variables) { this._dashV = room.variables; break; }
    }
    this._hvDark = undefined;
    this._hvSet();
  }

  _edSnap() {
    const m = new Map();
    this._root.querySelectorAll(".main .grid .t[data-e], .main h3, .hdr .wx").forEach((n) => {
      const k = n.matches("h3") ? "h3|" + n.textContent : n.matches(".wx") ? "wx" : (n.closest(".grid").dataset.k || "") + "|" + n.dataset.e;
      if (!m.has(k)) m.set(k, n.getBoundingClientRect());
    });
    return m;
  }

  _navRect(hdr) {
    const nav = hdr && hdr.querySelector(".nav"), on = nav && nav.querySelector("button.on");
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const cs = getComputedStyle(nav);
    if (cs.display === "none" || +cs.opacity < 0.5) return null;
    const h = hdr.getBoundingClientRect(), r = on.getBoundingClientRect();
    if (!r.width) return null;
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height, k: on.dataset.room || (on.hasAttribute("data-home") ? "home" : "scenes") };
  }

  _navLens(hdr, a, to) {
    const nav = hdr.querySelector(".nav"), sc = nav.querySelector(".nvs"), on = to || nav.querySelector("button.on");
    if (!on) return;
    const key = (b) => b.dataset.room || (b.hasAttribute("data-home") ? "home" : "scenes"), k = key(on);
    const live = nav.querySelector(".nbub");
    if (k === a.k || (this._lensTo === k && live)) return;
    this._lensTo = k;
    const old = nav.querySelector("button.on:not(.tg)");
    const fill = old ? getComputedStyle(old).backgroundColor : "";
    if (fill && !/^rgba\([^)]*,\s*0\)$/.test(fill)) this._bubFill = fill;
    const c = this._rgbaNums(this._bubFill || "rgba(255,255,255,.16)", [255, 255, 255, 0.16]);
    const glass = this._isGlass(), nr = sc.getBoundingClientRect(), hr = hdr.getBoundingClientRect(), r = on.getBoundingClientRect(), sx = sc.scrollLeft;
    const H = r.height, top = r.top - nr.top, L1 = r.left - nr.left + sx, R1 = L1 + r.width;
    let cur = { L: a.x + hr.left - nr.left + sx, R: a.x + hr.left - nr.left + sx + a.w, vL: 0, vR: 0 };
    const S = this._bubS;
    if (live && S) {
      const n = Math.min(S.sL.xs.length - 1, Math.floor((performance.now() - S.t0) / 1000 / S.dt));
      cur = { L: S.sL.xs[Math.min(n, S.sL.xs.length - 1)], R: S.sR.xs[Math.min(n, S.sR.xs.length - 1)], vL: S.sL.vs[n] || 0, vR: S.sR.vs[n] || 0 };
    }
    nav.querySelectorAll(".nbub").forEach((n) => n.remove());
    const pc = '<i class="c"></i><i class="m"></i><i class="c"></i>';
    const B = document.createElement("div");
    B.className = "nbub";
    B.innerHTML = `<div class="bw">${glass ? `<div class="bs">${pc}</div>` : ""}<div class="bb">${pc}</div>${glass ? '<i class="gl"></i>' : ""}</div>`;
    Object.assign(B.style, { top: top + "px", height: H + "px" });
    B.querySelectorAll(".c").forEach((e) => { e.style.width = H + "px"; });
    B.querySelectorAll(".bb i, .bs i").forEach((e) => { e.style.background = `rgb(${c[0]} ${c[1]} ${c[2]})`; });
    const alpha = c.length > 3 ? +c[3] : 1;
    B.querySelector(".bb").style.opacity = alpha;
    sc.prepend(B);
    nav.classList.add("lensing");
    const dt = 1 / 120, sim = (x0, v0, x1, resp, z) => {
      const w = 2 * Math.PI / resp, kk = w * w, cc = 2 * z * w, xs = [x0], vs = [v0];
      let x = x0, v = v0;
      for (let i = 0; i < 240; i++) { for (let q = 0; q < 4; q++) { v += (-kk * (x - x1) - cc * v) * dt / 4; x += v * dt / 4; } xs.push(x); vs.push(v); if (i > 6 && Math.abs(x - x1) < 0.15 && Math.abs(v) < 4) break; }
      return { xs, vs };
    };
    const right = (L1 + R1) / 2 > (cur.L + cur.R) / 2, fast = { r: 0.3, z: glass ? 0.7 : 0.8 }, soft = { r: 0.42, z: glass ? 0.84 : 0.9 };
    const sL = sim(cur.L, cur.vL, L1, (right ? soft : fast).r, (right ? soft : fast).z), sR = sim(cur.R, cur.vR, R1, (right ? fast : soft).r, (right ? fast : soft).z);
    const n = Math.max(sL.xs.length, sR.xs.length), at = (q, i) => q.xs[Math.min(i, q.xs.length - 1)], vat = (q, i) => (i < q.vs.length ? q.vs[i] : 0);
    const dist = Math.max(40, Math.abs((L1 + R1) / 2 - (cur.L + cur.R) / 2)), kl = [], kr = [], km = [], kg = [], kb = [], ks = [], kw = [];
    for (let i = 0; i < n; i++) {
      const o = i / (n - 1), L = at(sL, i), R = Math.max(L + H, at(sR, i));
      kl.push({ offset: o, transform: `translateX(${L}px)` });
      kr.push({ offset: o, transform: `translateX(${R - H}px)` });
      km.push({ offset: o, transform: `translateX(${L + H / 2}px) scaleX(${Math.max(0, R - L - H) / 100})` });
      if (glass) {
        const v = Math.abs((vat(sL, i) + vat(sR, i)) / 2), raw = Math.min(1, v / (dist * 2.2)), lift = Math.min(i / 7, 1) * raw * raw * (3 - 2 * raw);
        kg.push({ offset: o, opacity: (0.18 * lift).toFixed(3), transform: `translateX(${L - 4}px) scaleX(${((R - L + 8) / 100).toFixed(4)})` });
        kb.push({ offset: o, opacity: (alpha * (1 - 0.4 * lift)).toFixed(3) });
        ks.push({ offset: o, opacity: (0.16 * lift).toFixed(3) });
        kw.push({ offset: o, transform: `scaleY(${(1 + 0.18 * lift).toFixed(4)})` });
      }
    }
    const opt = { duration: (n - 1) * dt * 1000, easing: "linear", fill: "both" }, anims = [];
    B.querySelectorAll(".bb, .bs").forEach((g) => { const [l, m, rr] = g.querySelectorAll("i"); l.style.transform = kl[0].transform; m.style.transform = km[0].transform; rr.style.transform = kr[0].transform; anims.push(l.animate(kl, opt), m.animate(km, opt), rr.animate(kr, opt)); });
    if (glass) { const gle = B.querySelector(".gl"); gle.style.transform = kg[0].transform; gle.style.opacity = "0"; }
    if (glass) anims.push(B.querySelector(".gl").animate(kg, opt), B.querySelector(".bb").animate(kb, opt), B.querySelector(".bs").animate(ks, opt), B.querySelector(".bw").animate(kw, opt));
    this._bubS = { sL, sR, dt, t0: performance.now() };
    nav.classList.remove("nbland");
    clearTimeout(this._bubLand);
    const held = () => !!(this._navDrag && this._navDrag.live);
    this._bubDone = null;
    this._bubLand = setTimeout(() => { if (nav.querySelector(".nbub") === B && !(held() && k !== a.on)) nav.classList.add("nbland"); }, opt.duration * 0.35);
    const done = () => {
      if (!B.isConnected || nav.querySelector(".nbub") !== B) return;
      nav.classList.add("nbq");
      B.remove();
      nav.classList.remove("lensing", "nbland");
      this._lensTo = null; this._bubS = null; this._bubDone = null;
      requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.remove("nbq")));
    };
    anims[0].finished.then(() => { if (held()) this._bubDone = done; else done(); }, () => {});
  }

  _navReveal(sc, glide) {
    const on = sc.querySelector("button.on");
    if (!on || sc.scrollWidth <= sc.clientWidth + 1) return;
    const b = on.getBoundingClientRect(), v = sc.getBoundingClientRect(), pad = 40, d = b.left < v.left + pad ? b.left - v.left - pad : b.right > v.right - pad ? b.right - v.right + pad : 0;
    if (d) sc.scrollBy({ left: d, behavior: glide ? "smooth" : "auto" });
  }

  _navPress(hdr) {
    const nav = hdr.querySelector(".nav");
    if (nav) this._afterXing(() => { const sc = nav.querySelector(".nvs"); sc.style.touchAction = sc.scrollWidth > sc.clientWidth + 1 ? "" : "pan-y"; });
    hdr.querySelectorAll(".nav button[data-home], .nav button[data-room]").forEach((b) => {
      b.onpointerdown = (e) => {
        if (e.button || this._edit) return;
        this._navDrag = { x: e.clientX, id: e.pointerId, from: b, live: false };
        if (b.classList.contains("on")) return;
        const a = this._navRect(hdr);
        if (a) this._navLens(hdr, a, b);
      };
    });
    if (nav._dragWired) return;
    nav._dragWired = true;
    const tabs = () => [...nav.querySelectorAll("button[data-home], button[data-room]")], key = (t) => t.dataset.room || "home";
    const near = (x) => tabs().reduce((best, t) => { const r = t.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x); return !best || d < best.d ? { t, d } : best; }, null);
    const slide = (a, t) => { if (a) this._navLens(hdr, { ...a, on: a.k, k: "drag" }, t); };
    nav.addEventListener("pointermove", (e) => {
      const D = this._navDrag;
      if (!D || D.id !== e.pointerId || this._edit) return;
      if (!D.live) {
        if (Math.abs(e.clientX - D.x) < 8) return;
        D.live = true;
        try { nav.setPointerCapture(e.pointerId); } catch (x) {}
        D.a = this._navRect(hdr);
        D.at = this._lensTo || (D.a && D.a.k);
      }
      const hit = near(e.clientX);
      if (!hit) return;
      D.to = key(hit.t);
      if (D.to === D.at) return;
      D.at = D.to;
      slide(D.a, hit.t);
    });
    const end = (e) => {
      const D = this._navDrag;
      if (!D || D.id !== e.pointerId) return;
      this._navDrag = null;
      if (!D.live) return;
      this._navDragged = true;
      setTimeout(() => { this._navDragged = false; }, 400);
      const on = tabs().find((t) => t.classList.contains("on")), t = e.type === "pointerup" && tabs().find((x) => key(x) === D.to);
      if (t && t !== on) t.click();
      else if (!t && on && D.at !== key(on)) { slide(D.a, on); return; }
      if (nav.classList.contains("lensing")) nav.classList.add("nbland");
      if (this._bubDone) this._bubDone();
    };
    nav.addEventListener("pointerup", end);
    nav.addEventListener("pointercancel", end);
    nav.addEventListener("click", (e) => { if (this._navDragged && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  _edFlip(snap, skip, ms, ease) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this._root.querySelectorAll(".main .grid .t[data-e], .main h3, .hdr .wx").forEach((n) => {
      const k = n.matches("h3") ? "h3|" + n.textContent : n.matches(".wx") ? "wx" : (n.closest(".grid").dataset.k || "") + "|" + n.dataset.e;
      if (k === skip) return;
      const a = snap.get(k), z = n.getBoundingClientRect();
      if (!a || (Math.abs(a.left - z.left) < 0.5 && Math.abs(a.top - z.top) < 0.5)) return;
      n.animate([{ translate: `${a.left - z.left}px ${a.top - z.top}px` }, { translate: "0 0" }], { duration: ms || 420, easing: ease || "cubic-bezier(.32,.72,0,1)" });
    });
  }

  _alert(o) {
    return new Promise((done) => {
      const el = document.createElement("div");
      el.className = "al";
      el.innerHTML = `<div class="alc" role="alertdialog" aria-modal="true"><b>${esc(o.title)}</b>${o.message ? `<p>${esc(o.message)}</p>` : ""}<div class="alb"><button type="button" class="no">${esc(o.cancel || T("native.cancel", "Cancel"))}</button><button type="button" class="yes${o.destructive ? " red" : ""}">${esc(o.ok)}</button></div></div>`;
      if (o.noCancel) el.querySelector(".no").style.display = "none";
      this._root.appendChild(el);
      const fin = (v) => {
        document.removeEventListener("keydown", key, true);
        el.classList.add("out");
        setTimeout(() => el.remove(), 180);
        done(v);
      };
      const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); fin(false); } else if (e.key === "Enter") { e.stopPropagation(); fin(true); } };
      if (o.alt) { const a = document.createElement("button"); a.type = "button"; a.className = "alt"; a.textContent = o.alt; a.onclick = () => fin("alt"); el.querySelector(".alb").prepend(a); el.querySelector(".alb").classList.add("three"); }
      document.addEventListener("keydown", key, true);
      el.querySelector(".no").onclick = () => fin(false);
      el.querySelector(".yes").onclick = () => fin(true);
      el.querySelector(".yes").focus();
    });
  }

  async _edRemove(b) {
    const m = this._edTileFor(b);
    if (!m || !m.own) return;
    const nm = (b.querySelector(".tx b") || {}).textContent || "";
    const grid = b.closest(".grid"), fav = m.room === this._edFav();
    const where = fav ? T("nav.favorites", "Favorites") : m.room.name;
    const hid = b.classList.contains("hid");
    const ok = await this._alert({ title: T("native.remove_q", "Remove “{name}”?", { name: nm }), message: hid ? T("native.remove_or_show", "Remove it from {where}, or show it again.", { where }) : T("native.remove_or_hide", "Hide it to keep it in {where} without showing it, or remove it completely.", { where }), ok: T("native.remove", "Remove"), alt: hid ? T("native.show", "Show") : T("native.hide", "Hide"), destructive: true });
    if (!ok || !this._studio || !b.isConnected) return;
    if (ok === "alt") {
      this._studio._embedHide(m.tile, !hid);
      this._toast(hid ? T("native.shown_x", "Showing {name}", { name: nm }) : T("native.hidden_x", "Hid {name}", { name: nm }), T("native.undo", "Undo"), () => this._edUndo(false, true));
      this._edPreview(true);
      return;
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      b.style.animation = "none";
      await b.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.86)" }], { duration: 230, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" }).finished.catch(() => {});
    }
    const snap = this._edSnap();
    this._studio._embedRemove(m.room, m.tile);
    this._toast(T("native.removed_x", "Removed {name}", { name: nm }), T("native.undo", "Undo"), () => this._edUndo(false, true));
    this._edPreview(true);
    this._edFlip(snap, (grid.dataset.k || "") + "|" + b.dataset.e);
  }

  _edSelect(b) {
    const s = this._studio, m = this._edTileFor(b);
    if (!s || !m) return;
    if (m.phone) { this._edSel = (b.closest(".grid").dataset.k || "") + "|" + b.dataset.e; this._root.querySelectorAll(".t.sel").forEach((n) => n.classList.remove("sel")); b.classList.add("sel"); if (!this._host.classList.contains("pe")) this._tileSheet(b); return; }
    const i = s._state.compact.rooms.indexOf(m.room);
    this._edSyncing = true;
    s._sel = null;
    if (s._room !== i) { s._room = i; try { s._renderTabs(); } catch (e) {} }
    s._select({ group: "tiles", key: s._tileKey(m.tile) });
    this._edSyncing = false;
    this._edSel = (b.closest(".grid").dataset.k || "") + "|" + b.dataset.e;
    this._root.querySelectorAll(".t.sel").forEach((n) => n.classList.remove("sel"));
    b.classList.add("sel");
    if (!this._host.classList.contains("pe") && !this._host.classList.contains("edp")) this._edShow(true);
  }

  _edShow(on) {
    const ed = this._root.querySelector(".ed");
    if (!ed || this._host.classList.contains("pe")) return;
    this._host.classList.add("edmv");
    clearTimeout(this._edMvT);
    this._edMvT = setTimeout(() => this._host.classList.remove("edmv"), 700);
    this._host.classList.toggle("edp", on);
    ed.classList.toggle("in", on);
    if (this._edit) this._pvSwap();
    if (!on) { this._root.querySelectorAll(".t.sel").forEach((n) => n.classList.remove("sel")); if (this._studio) { this._studio._sel = null; try { this._studio._renderForm(); } catch (e) {} } }
  }

  _tileBig(tile, info) {
    const z = String(((tile && tile.variables) || {}).size || "").toLowerCase();
    return info && info.largeByDefault ? z !== "small" : z === "large";
  }

  _tileSize(tile, info, big) {
    const o = Object.assign({}, tile.variables || {}), v = info && info.largeByDefault ? (big ? undefined : "small") : (big ? "large" : undefined);
    if (v === undefined) delete o.size; else o.size = v;
    if (Object.keys(o).length) tile.variables = o; else delete tile.variables;
  }

  _edResize(b) {
    const s = this._studio, m = this._edTileFor(b);
    if (!s || !m) return;
    const info = (s._embedTileInfo && s._embedTileInfo(m.tile)) || {};
    const key = (b.closest(".grid").dataset.k || "") + "|" + b.dataset.e, a = b.getBoundingClientRect(), aw = b.offsetWidth, ah = b.offsetHeight;
    const kids = (t) => [...t.children].filter((n) => !n.matches(".rsz, .rm, .hb"));
    const from = kids(b).map((n) => { const r = n.getBoundingClientRect(); return [r.left - a.left, r.top - a.top]; });
    const snap = this._edSnap();
    this._tileSize(m.tile, info, !this._tileBig(m.tile, info));
    s._markDirty();
    this._edPreview(true, true);
    if (!snap) return;
    this._edFlip(snap, key, 560, BNC);
    const el = [...this._root.querySelectorAll(".main:not(.prev) .grid .t[data-e]")].find((n) => (n.closest(".grid").dataset.k || "") + "|" + n.dataset.e === key);
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const z = el.getBoundingClientRect(), list = kids(el);
    el.style.width = aw + "px"; el.style.height = ah + "px";
    const at = list.map((n) => { const r = n.getBoundingClientRect(); return [r.left - z.left, r.top - z.top]; });
    el.style.width = el.style.height = "";
    const o = { duration: 620, easing: BNC };
    el.animate([{ translate: `${a.left - z.left}px ${a.top - z.top}px`, width: aw + "px", height: ah + "px" }, { translate: "0 0", width: el.offsetWidth + "px", height: el.offsetHeight + "px" }], o);
    list.forEach((n, i) => {
      const f = from[i], g = at[i];
      if (!f || !g || (Math.abs(f[0] - g[0]) < 0.5 && Math.abs(f[1] - g[1]) < 0.5)) return;
      n.animate([{ translate: `${f[0] - g[0]}px ${f[1] - g[1]}px` }, { translate: "0 0" }], o);
    });
  }

  _tileAt(key, id, late, tid) {
    if (tid) { const x = this._root.querySelector(`.main:not(.prev) .t[data-tid="${CSS_ESC(tid)}"]`); if (x) return x; }
    const gk = (t) => ((t.closest(".grid") || {}).dataset || {}).k || "", all = [...this._root.querySelectorAll(`.main:not(.prev) .t[data-e="${CSS_ESC(id)}"]`)];
    const hit = all.find((t) => gk(t) === (key || ""));
    if (hit || !late) return hit || null;
    const sec = String(key || "").split("|")[1];
    return all.find((t) => gk(t).split("|")[1] === sec) || (all.length === 1 ? all[0] : null);
  }

  _tileSheet(b) {
    const s = this._studio, m = this._edTileFor(b);
    if (!s || !s._state || !m) return;
    const R = this._root, H = this._hass, t = m.tile, st = H.states[t.entity], d = String(t.entity || "").split(".")[0];
    this._tileSheetClose(true);
    const info = (s._embedTileInfo && s._embedTileInfo(t)) || { label: "", bools: [], largeByDefault: false };
    const V = () => t.variables || {};
    let fn = (st && st.attributes.friendly_name) || t.entity || "";
    const nm = () => String(t.name || "").trim() || fn;
    let dl = "";
    try { dl = H.localize && H.localize(`component.${d}.title`); } catch (e) {}
    dl = dl || info.label || d;
    const favR = m.phone ? m.room : this._edFav();
    const roomName = m.room === favR ? T("nav.favorites", "Favorites") : m.room.name;
    const tkey = (x) => { const c = (x.custom_fields || {}).card || {}; return JSON.stringify(x.template === "hemma_custom" ? [x.template, x.name || "", c.type || "", c.entity || ""] : [x.template || x.type, x.entity || ""]); };
    // Ids only match until the next load: saving gives a tile's copy on Home an id of its own.
    const twin = (x) => !!x && ((!!x.hemma_id && x.hemma_id === t.hemma_id) || tkey(x) === tkey(t));
    const favIdx = () => favR ? (favR.tiles || []).findIndex(twin) : -1;
    const inRoom = () => s._state.compact.rooms.some((r) => r !== favR && (r.tiles || []).some(twin));
    const favOn = () => m.room !== favR || inRoom() ? favIdx() >= 0 : V().enabled !== false && V().enabled !== "false";
    const CH = `<svg class="chv" viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5 6.5 6.5 1.5 11.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const dim = document.createElement("div");
    dim.className = "tshd";
    const sh = document.createElement("div");
    sh.className = "tsh";
    sh.setAttribute("role", "dialog");
    sh.innerHTML = `<div class="grab"></div><div class="tsh-h tsh-hx"><span class="tsl"></span><i class="tshi"></i><div class="tshtx"><b class="tsh-t"></b><span class="tshs"></span></div><button type="button" class="tsdone tsxb" aria-label="${esc(T("native.done", "Done"))}"><i class="sfx" aria-hidden="true"></i></button></div><div class="tsb"><div class="tsprev"></div>`
      + `<div class="tgp tsnc"><label class="tr tsnr"><button type="button" class="tsic" aria-label="${esc(T("native.choose_icon", "Choose Icon"))}"><i></i></button><input class="tsn" type="text" enterkeyhint="done" autocomplete="off" spellcheck="false" placeholder="${esc(fn)}" aria-label="${esc(T("native.name", "Name"))}"><button type="button" class="tsclr" aria-label="${esc(T("native.clear_name", "Clear Name"))}"><svg width="8" height="8" viewBox="0 0 10 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7"/></svg></button></label></div>`
      + `<div class="tgp">${m.room !== favR && m.own ? `<button type="button" class="tr tsrm" data-x="room"><span>${esc(T("native.room", "Room"))}</span><em class="tsroom">${esc(m.room.name)}</em>${CH}</button>` : `<div class="tr tsrm"><span>${esc(T("native.room", "Room"))}</span><em class="tsroom">${esc(m.room === favR ? favR.name || T("nav.home", "Home") : m.room.name)}</em></div>`}`
      + (m.own && !(m.room === favR && !inRoom()) ? `<div class="tr"><span>${esc(T("native.show_home_view", "Show on Home View"))}</span><button type="button" class="tsw" role="switch" data-shw="1" aria-label="${esc(T("native.show_home_view", "Show on Home View"))}"></button></div>` : "")
      + (favR && (m.room !== favR || m.own) ? `<div class="tr"><span>${esc(T("native.include_favorites", "Include in Favorites"))}</span><button type="button" class="tsw" role="switch" data-fav="1" aria-label="${esc(T("native.include_favorites", "Include in Favorites"))}"></button></div>` : "")
      + `</div><div class="tgf">${esc(T("native.home_view_note", "Tiles removed from Home View still appear on their room's page. Favorites appear in their own section."))}</div>`
      + (info.bools.length ? `<div class="tgp">${info.bools.map((f) => `<div class="tr"><span>${esc(f.label)}</span><button type="button" class="tsw" role="switch" data-k="${esc(f.key)}" data-def="${f.def ? 1 : 0}" aria-label="${esc(f.label)}"></button></div>`).join("")}</div>` : "")
      + `<div class="tgp">${t.entity && ![].concat(t.template || []).some((x) => /^hemma_(battery|updates|plex_recently_added)$/.test(x)) ? `<button type="button" class="tr" data-x="ent"><span>${esc(dl)}</span><em>${esc(fn)}</em>${CH}</button>` : ""}<button type="button" class="tr" data-x="adv"><span>${esc(T("native.more_options", "More Options"))}</span>${CH}</button></div>`
      + (m.own && !(m.room === favR && inRoom()) ? `<div class="tgp"><button type="button" class="tr red" data-x="rm">${esc(T("native.remove_from", "Remove from {room}", { room: roomName }))}</button></div>` : "")
      + `</div>`;
    R.appendChild(dim);
    R.appendChild(sh);
    const key0 = ((b.closest(".grid") || {}).dataset || {}).k || "", tid0 = b.dataset.tid || "", live = () => this._tileAt(key0, t.entity, true, tid0) || b;
    const tw = b.getBoundingClientRect().width || 170;
    const inp = sh.querySelector(".tsn");
    inp.value = nm();
    inp.placeholder = fn;
    const paint = () => {
      const big = this._tileBig(t, info);
      if (!sh.querySelector(".tsl").children.length) sh.querySelector(".tsh-t").textContent = nm();
      { const ls = live() && live().querySelector(".tx > span"), hs = sh.querySelector(".tshs"); if (hs) hs.textContent = ls ? ls.textContent : ""; }
      const box = sh.querySelector(".tsprev"), c = live().cloneNode(true);
      c.classList.remove("sel", "slot", "lift", "flash", "hid");
      c.classList.toggle("big", big);
      c.querySelectorAll(".rm, .rsz, .hb").forEach((n) => n.remove());
      c.removeAttribute("data-c");
      c.style.width = tw + "px";
      const nb = c.querySelector(".tx > b");
      if (nb) nb.textContent = nm();
      box.replaceChildren(c);
      sh.querySelectorAll(".tseg button").forEach((x) => x.classList.toggle("on", (x.dataset.big === "1") === big));
      sh.querySelectorAll(".tseg").forEach((g) => this._segSlide(g));
      sh.querySelectorAll('.tsw[data-fav]').forEach((x) => { const on = favOn(); x.classList.toggle("on", on); x.setAttribute("aria-checked", on ? "true" : "false"); });
      sh.querySelectorAll(".tsw[data-shw]").forEach((x) => { const on = V().enabled !== false && V().enabled !== "false"; x.classList.toggle("on", on); x.setAttribute("aria-checked", on ? "true" : "false"); });
      sh.querySelectorAll(".tsw:not([data-fav]):not([data-shw])").forEach((x) => { const v = V()[x.dataset.k], on = v === undefined || v === null || v === "" ? x.dataset.def === "1" : v === true || v === "true"; x.classList.toggle("on", on); x.setAttribute("aria-checked", on ? "true" : "false"); });
    };
    const changed = () => { s._markDirty(); try { s._renderForm(); } catch (e) {} this._edPreview(true, true); requestAnimationFrame(paint); };
    const setVar = (k, v) => { const o = Object.assign({}, V()); if (v === undefined) delete o[k]; else o[k] = v; if (Object.keys(o).length) t.variables = o; else delete t.variables; };
    const icBtn = sh.querySelector(".tsic"), dom = String(t.entity || "").split(".")[0];
    const defIc = () => { const st = this._hass.states[(!m.own && b.dataset.e) || t.entity]; return st && window.hemmaIconUrl ? this._iconName(st) : ""; };
    const mem = !m.own && b.dataset.e && b.dataset.e !== t.entity ? b.dataset.e : null;
    const curIc = () => { const v = V(); if (mem) return String((v.member_icons || {})[mem] || ""); return dom === "cover" ? String(v.icon_open || "").replace(/-open$/, "") : v.icon || ""; };
    const paintIc = () => { if (!icBtn) return; const el = live(), n = (dom === "cover" ? (curIc() ? curIc() + "-open" : "") : curIc()) || (el && el.dataset.icon) || defIc(), c = (el && el.style.getPropertyValue("--c")) || "#00c3d0", hi = sh.querySelector(".tshi"); icBtn.style.setProperty("--c", c); icBtn.querySelector("i").style.setProperty("--i", n ? this._icon(n) : "none"); if (hi) { hi.style.setProperty("--c", c); hi.style.setProperty("--i", n ? this._icon(n) : "none"); } };
    const fixedIc = /^(climate|lock|water_heater|alarm_control_panel)$/.test(dom) || [].concat(t.template || []).some((x) => /^hemma_(thermostat|lock|battery)/.test(x));
    if (fixedIc && icBtn) {
      const show = () => { const src = live() && live().querySelector(".ic"); if (!src) return; [[icBtn, "tsicx"], [sh.querySelector(".tsh-hx"), "tshicx"]].forEach(([host, cls]) => { if (!host) return; host.querySelectorAll("." + cls).forEach((n) => n.remove()); const c = src.cloneNode(true); c.classList.add(cls); c.removeAttribute("data-tg"); const P = ["width", "height", "border-radius", "background-color", "background-image", "color", "font-size", "font-weight", "letter-spacing", "display", "place-items", "align-items", "justify-content", "-webkit-mask", "mask", "-webkit-mask-image", "mask-image", "-webkit-mask-size", "mask-size", "-webkit-mask-position", "mask-position", "-webkit-mask-repeat", "mask-repeat", "box-shadow", "line-height"]; const pin = (a, b) => { const cs = getComputedStyle(a); P.forEach((k) => { const v = cs.getPropertyValue(k); if (v) b.style.setProperty(k, v); }); [...a.children].forEach((ch, i) => { if (b.children[i]) pin(ch, b.children[i]); }); }; pin(src, c); if (cls === "tshicx") host.insertBefore(c, host.querySelector(".tshtx")); else icBtn.appendChild(c); }); };
      icBtn.classList.add("fix"); icBtn.disabled = true; icBtn.removeAttribute("aria-label"); sh.classList.add("icfix"); show(); requestAnimationFrame(show);
    } else paintIc();
    if (icBtn && !fixedIc) icBtn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); this._iconPick(sh, dom, curIc() || ((live() || {}).dataset || {}).icon || defIc(), icBtn.style.getPropertyValue("--c"), (name) => { if (mem) setVar("member_icons", Object.assign({}, V().member_icons || {}, { [mem]: name })); else if (dom === "cover") { setVar("icon", undefined); setVar("icon_open", name + "-open"); setVar("icon_closed", name + "-closed"); } else setVar("icon", name); changed(); requestAnimationFrame(paintIc); }); };
    const commit = () => { const v = inp.value.trim(), was = String(t.name || "").trim(); if ((v && v !== fn ? v : "") === was) return; if (v && v !== fn) t.name = v; else delete t.name; changed(); };
    inp.addEventListener("change", commit);
    { const clr = sh.querySelector(".tsclr"); if (clr) clr.onclick = (e) => { e.preventDefault(); e.stopPropagation(); inp.value = ""; commit(); inp.focus(); }; }
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") inp.blur(); });
    sh.querySelectorAll(".tseg button").forEach((x) => { x.onclick = () => { const want = x.dataset.big === "1"; if (want === this._tileBig(t, info)) return; this._tileSize(t, info, want); changed(); }; });
    let hidAt0 = V().enabled === false || V().enabled === "false";
    sh.querySelectorAll(".tsw[data-shw]").forEach((x) => { x.onclick = () => { const on = V().enabled !== false && V().enabled !== "false"; s._embedHide(t, on); changed(); }; });
    sh.querySelectorAll(".tsw:not([data-fav]):not([data-shw])").forEach((x) => { x.onclick = () => { const on = !x.classList.contains("on"), def = x.dataset.def === "1"; setVar(x.dataset.k, on === def ? undefined : on); changed(); }; });
    sh.querySelectorAll(".tsw[data-fav]").forEach((x) => { x.onclick = () => {
      if (m.room === favR && !inRoom()) { s._embedHide(t, favOn()); changed(); return; }
      const i = favIdx(); if (!favR.tiles) favR.tiles = [];
      if (i >= 0) favR.tiles.splice(i, 1); else favR.tiles.push(JSON.parse(JSON.stringify(t)));
      changed();
    }; });
    sh.querySelectorAll('[data-x="adv"]').forEach((x) => { x.onclick = () => {
      if (this._quick && this._host.classList.contains("pe")) {
        commit(); const el = live(), key = ((el.closest(".grid") || {}).dataset || {}).k || "", id = el.dataset.e, tid = el.dataset.tid || "", title = inp.value.trim() || fn;
        this._tileSheetClose(true); this._quick = false; this._setm = true; this._host.classList.add("setm");
        this._edReady = false; this._setEdit(true); this._phSheet("adv", title);
        let n = 0; const find = () => this._tileAt(key, id, n > 30, tid);
        const go = () => { const e2 = find(); if (this._edReady && e2) { this._edSelect(e2); if (this._studio) this._studio._phTop = false; this._phSheet("adv", title); } else if (n++ < 80) setTimeout(go, 100); }; go();
        this._advBack = () => { const e2 = find(); this._phSheet(null); setTimeout(() => { if (e2 && e2.isConnected) this._tileSheet(e2); }, 260); };
        return;
      }
      if (this._quick) { commit(); const el = live(), key = (el.closest(".grid") || {}).dataset ? el.closest(".grid").dataset.k : "", id = el.dataset.e, tid = el.dataset.tid || ""; this._tileSheetClose(true); this._quick = false; this._setEdit(true); let n = 0; const go = () => { const e2 = this._tileAt(key, id, n > 30, tid); if (this._edReady && e2) this._edSelect(e2); else if (n++ < 80) setTimeout(go, 100); }; go(); return; }
      commit(); this._tileSheetClose(); if (this._studio) this._studio._phTop = false;
      this._phSheet("adv", inp.value.trim() || fn);
      this._advBack = () => { const el = live(); this._phSheet(null); setTimeout(() => { const e2 = el.isConnected ? el : live(); if (e2 && e2.isConnected) this._tileSheet(e2); }, 260); };
    }; });
    const rmBtn = sh.querySelector('[data-x="room"]');
    if (rmBtn) rmBtn.onclick = () => {
      commit();
      const body = sh.querySelector(".tsb"), left = sh.querySelector(".tsl"), title = sh.querySelector(".tsh-t"), SP = "cubic-bezier(.32,.72,0,1)", calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rooms = s._state.compact.rooms.filter((r) => r !== favR);
      const CK = `<svg class="tck" viewBox="0 0 14 12" aria-hidden="true"><path d="M1.5 6.5 5 10l7.5-8.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const pk = document.createElement("div");
      pk.className = "tsb tpk";
      pk.innerHTML = `<div class="tgp">${rooms.map((r, i) => `<button type="button" class="tr" data-ri="${i}"><span>${esc(r.name || r.path || "")}</span>${r === m.room ? CK : ""}</button>`).join("")}</div>`;
      const back = () => {
        left.replaceChildren(); title.textContent = nm();
        if (calm) { pk.remove(); body.style.display = ""; sh.style.height = ""; return; }
        body.style.display = "";
        Object.assign(pk.style, { position: "absolute", left: "0", right: "0", bottom: "0", top: pk.offsetTop + "px" });
        pk.animate([{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], { duration: 420, easing: SP, fill: "forwards" }).finished.then(() => { pk.remove(); sh.style.height = ""; }, () => {});
        body.animate([{ transform: "translateX(-30%)", opacity: 0.4 }, { transform: "translateX(0)", opacity: 1 }], { duration: 420, easing: SP });
      };
      pk.querySelectorAll("[data-ri]").forEach((x) => { x.onclick = () => {
        const to = rooms[+x.dataset.ri];
        if (to && to !== m.room) {
          const from = m.room, i = (from.tiles || []).indexOf(t);
          if (i >= 0) from.tiles.splice(i, 1);
          (to.tiles = to.tiles || []).push(t);
          m.room = to;
          const em = rmBtn.querySelector("em"); if (em) em.textContent = to.name || "";
          const red = sh.querySelector('[data-x="rm"]'); if (red) red.textContent = T("native.remove_from", "Remove from {room}", { room: to.name || "" });
          changed();
          this._toast(T("native.moved_to", "Moved {name} to {room}", { name: nm(), room: to.name || "" }), "", null);
        }
        back();
      }; });
      sh.style.height = sh.getBoundingClientRect().height + "px";
      body.after(pk);
      if (!calm) {
        const top = body.offsetTop;
        Object.assign(body.style, { position: "absolute", left: "0", right: "0", bottom: "0", top: top + "px" });
        body.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(-30%)", opacity: 0.4 }], { duration: 420, easing: SP }).finished.then(() => { body.style.display = "none"; Object.assign(body.style, { position: "", left: "", right: "", bottom: "", top: "" }); }, () => {});
        pk.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], { duration: 420, easing: SP });
      } else body.style.display = "none";
      title.textContent = T("native.room", "Room");
      const bb = document.createElement("button");
      bb.type = "button"; bb.className = "tsbk";
      bb.innerHTML = `<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2.5 10 10 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(T("native.back", "Back"))}</span>`;
      bb.onclick = back;
      left.replaceChildren(bb);
    };
    const ent = sh.querySelector('[data-x="ent"]');
    if (ent) ent.onclick = () => {
      commit();
      const body = sh.querySelector(".tsb"), left = sh.querySelector(".tsl"), title = sh.querySelector(".tsh-t");
      const ids = Object.keys(H.states).filter((id) => id.split(".")[0] === d).sort((a, b2) => String(H.states[a].attributes.friendly_name || a).localeCompare(String(H.states[b2].attributes.friendly_name || b2)));
      const pk = document.createElement("div");
      pk.className = "tsb tpk";
      const CK = `<svg class="tck" viewBox="0 0 14 12" aria-hidden="true"><path d="M1.5 6.5 5 10l7.5-8.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const rows = (q) => ids.filter((id) => !q || String(H.states[id].attributes.friendly_name || id).toLowerCase().includes(q) || id.includes(q)).map((id) => { const n = H.states[id].attributes.friendly_name || id, dup = ids.some((o) => o !== id && (H.states[o].attributes.friendly_name || o) === n); return `<button type="button" class="tr" data-id="${esc(id)}"><span>${esc(n)}${dup ? `<small class="tid">${esc(id)}</small>` : ""}</span>${id === t.entity ? CK : ""}</button>`; }).join("");
      pk.innerHTML = (ids.length > 10 ? `<input class="tsq" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(T("native.search", "Search"))}">` : "") + `<div class="tgp">${rows("")}</div>`;
      const SP = "cubic-bezier(.32,.72,0,1)", calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const back = () => {
        left.replaceChildren(); title.textContent = nm();
        if (calm) { pk.remove(); body.style.display = ""; sh.style.height = ""; return; }
        body.style.display = "";
        Object.assign(pk.style, { position: "absolute", left: "0", right: "0", bottom: "0", top: pk.offsetTop + "px" });
        pk.animate([{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], { duration: 420, easing: SP, fill: "forwards" }).finished.then(() => { pk.remove(); sh.style.height = ""; }, () => {});
        body.animate([{ transform: "translateX(-30%)", opacity: 0.4 }, { transform: "translateX(0)", opacity: 1 }], { duration: 420, easing: SP });
        title.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: "ease-out" });
      };
      const wire = () => pk.querySelectorAll("[data-id]").forEach((x) => { x.onclick = () => {
        const id = x.dataset.id;
        if (id !== t.entity) { t.entity = id; fn = (H.states[id] && H.states[id].attributes.friendly_name) || id; inp.placeholder = fn; const em = ent.querySelector("em"); if (em) em.textContent = fn; changed(); }
        back();
      }; });
      wire();
      const q = pk.querySelector(".tsq");
      if (q) q.addEventListener("input", () => { pk.querySelector(".tgp").innerHTML = rows(q.value.trim().toLowerCase()); wire(); });
      sh.style.height = sh.getBoundingClientRect().height + "px";
      body.after(pk);
      if (!calm) {
        const top = body.offsetTop;
        Object.assign(body.style, { position: "absolute", left: "0", right: "0", bottom: "0", top: top + "px" });
        body.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(-30%)", opacity: 0.4 }], { duration: 420, easing: SP }).finished.then(() => { body.style.display = "none"; Object.assign(body.style, { position: "", left: "", right: "", bottom: "", top: "" }); }, () => {});
        pk.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], { duration: 420, easing: SP });
        title.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: "ease-out" });
      } else body.style.display = "none";
      title.textContent = dl;
      const bb = document.createElement("button");
      bb.type = "button"; bb.className = "tsbk";
      bb.innerHTML = `<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2.5 10 10 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(T("native.back", "Back"))}</span>`;
      bb.onclick = back;
      left.replaceChildren(bb);
    };
    const rm = sh.querySelector('[data-x="rm"]');
    if (rm) rm.onclick = () => { commit(); const el = live(); this._tileSheetClose(); setTimeout(async () => { await this._edRemove(el); if (this._quick) this._quickEnd(); }, 120); };
    const hide = sh.querySelector('[data-x="hide"]');
    if (hide) hide.onclick = async () => {
      commit(); const el = live(), was = el.classList.contains("hid"); this._tileSheetClose();
      const done = await this._edHideTile(el, t, nm());
      if (this._quick) this._quickEnd();
      else if (done) this._toast(was ? T("native.shown_x", "Showing {name}", { name: nm() }) : T("native.hidden_x", "Hid {name}", { name: nm() }), T("native.undo", "Undo"), () => this._edUndo(false, true));
    };
    const finish = async () => {
      commit(); this._tileSheetClose();
      const nowHid = V().enabled === false || V().enabled === "false";
      if (this._quick && nowHid && !hidAt0) { const el = live(); const k = ((el.closest(".grid") || {}).dataset || {}).k || ""; await new Promise((r) => setTimeout(r, 300)); const sn = await this._collapse(el); this._quickEnd(sn, k + "|" + el.dataset.e); return; }
      if (this._quick) this._quickEnd(); else if (this._setm) this._setmEnd(true);
    };
    sh.querySelector(".tsdone").onclick = finish;
    const born = performance.now();
    dim.onclick = () => { if (performance.now() - born < 450) return; finish(); };
    const head = sh.querySelector(".tsh-h"), grab = sh.querySelector(".grab");
    [head, grab].forEach((h) => h.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || !this._host.classList.contains("pe")) return;
      const y0 = e.clientY, t0 = performance.now();
      let dy = 0;
      sh.classList.add("drag");
      const mv = (ev) => { dy = Math.max(0, ev.clientY - y0); sh.style.transform = `translateY(${dy}px)`; };
      const up = () => {
        removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
        sh.classList.remove("drag");
        const v = dy / Math.max(1, performance.now() - t0);
        if (dy > 110 || (dy > 30 && v > 0.6)) finish(); else sh.style.transform = "";
      };
      addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    }));
    paint();
    this._host.classList.add("tss");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      dim.classList.add("in"); sh.classList.add("in");
    }));
  }

  async _collapse(el) {
    if (el && el.isConnected && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.animation = "none";
      await el.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.86)" }], { duration: 230, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" }).finished.catch(() => {});
    }
    return this._edSnap();
  }

  async _edShowTile(b) {
    const m = this._edTileFor(b);
    if (!m || !b.classList.contains("hid")) return;
    const nm = (b.querySelector(".tx b") || {}).textContent || "";
    if (await this._edHideTile(b, m.tile, nm)) this._toast(T("native.added_home_x", "Added {name} to Home View", { name: nm }), T("native.undo", "Undo"), () => this._edUndo(false, true));
  }

  async _edHideTile(el, t, name) {
    const s = this._studio;
    if (!s || !el || !t) return false;
    const cv = this._cards && this._cards[+el.dataset.c], hid = el.classList.contains("hid") || !!(cv && cv.V && (cv.V.enabled === false || cv.V.enabled === "false"));
    const key = ((el.closest(".grid") || {}).dataset || {}).k || "";
    if (!hid && !this._edit && key.startsWith("home|") && el.isConnected && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.animation = "none";
      await el.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.82)" }], { duration: 170, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" }).finished.catch(() => {});
    }
    const snap = this._edSnap();
    s._embedHide(t, !hid);
    if (this._quick) return { snap, skip: key + "|" + el.dataset.e };
    this._edPreview(true, true);
    this._edFlip(snap, key + "|" + el.dataset.e);
    return true;
  }

  async _quickRemove(b) {
    if (this._quick && !this._root.querySelector(".tsh, .alc") && Date.now() - (this._quickAt || 0) > 4000) { this._quick = false; if (!this._edit) { this._studio = null; this._edReady = false; } }
    if (this._edit || this._quick) return;
    this._quick = true; this._quickAt = Date.now();
    const key = ((b.closest(".grid") || {}).dataset || {}).k || "", id = b.dataset.e, p = key.split("|");
    const row = (this._rows || []).find((r) => r.name === p[1]);
    const nm = (b.querySelector(".tx b") || {}).textContent || "", where = p[0] === "home" && (!row || row.fav) ? T("nav.favorites", "Favorites") : p[1] || "";
    const studio = this._quickStudio();
    const ok = await this._alert({ title: T("native.remove_q", "Remove “{name}”?", { name: nm }), message: T("native.remove_msg", "It will be removed from {where}.", { where }), ok: T("native.remove", "Remove"), destructive: true });
    const drop = () => { this._quick = false; if (!this._edit) { this._studio = null; this._edReady = false; } };
    if (!ok) { studio.then(drop, drop); return; }
    const s = await studio;
    const el = this._root.querySelector(`.main:not(.prev) .grid[data-k="${CSS_ESC(key)}"] .t[data-e="${CSS_ESC(id)}"]`) || b, m = s && this._edTileFor(el);
    if (!s || !m || !m.own) { drop(); this._toast(T("native.remove_failed", "Couldn't remove {name}.", { name: nm }), "", null); return; }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (el.isConnected && !calm) {
      el.style.animation = "none";
      await el.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.86)" }], { duration: 230, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" }).finished.catch(() => {});
    }
    const snap = this._edSnap();
    s._embedRemove(m.room, m.tile);
    if (el.isConnected) { el.remove(); this._edFlip(snap, key + "|" + id, 380); }
    this._quickEnd(() => this._edSnap(), key + "|" + id);
  }

  async _quickStudio() {
    const s = await this._edStudio();
    if (!s) return null;
    await this._boardStudio(s);
    const ready = () => s._state && s._clean && !s.classList.contains("booting") && s.shadowRoot && s.shadowRoot.querySelector("#save");
    if (s._edUsed && ready() && (s._isDirty() || Date.now() - (s._edAt || 0) > 60000)) { try { await s._load(); } catch (e) {} }
    for (let i = 0; i < 200 && !ready(); i++) await new Promise((r) => setTimeout(r, 50));
    if (!s._state) return null;
    this._studio = s; this._edReady = true; this._edStyle = this._edHomeStyle(s); this._edPrint = s._lastPrint;
    s._edUsed = true; s._edAt = Date.now();
    return s;
  }

  async _quickTile(b, then) {
    if (this._quick && !this._root.querySelector(".tsh, .alc") && Date.now() - (this._quickAt || 0) > 4000) { this._quick = false; if (!this._edit) { this._studio = null; this._edReady = false; } }
    if (this._edit || this._quick) return;
    const key = (b.closest(".grid") || {}).dataset ? b.closest(".grid").dataset.k : "", id = b.dataset.e, tid = b.dataset.tid || "";
    this._quick = true; this._quickAt = Date.now();
    const s = await this._quickStudio();
    if (!s || !this._quick) { this._quick = false; return; }
    const el = this._tileAt(key, id, true, tid) || b;
    if (then) { const r = await then(s, el); this._quickEnd(r && r.snap, r && r.skip); return; }
    this._tileSheet(el);
  }

  async _quickEnd(snap, skip) {
    const s = this._studio;
    if (!this._quick) return;
    this._quick = false;
    if (s && s._state && s._isDirty()) {
      const base = s._cleanSnap, lines = s._embedChanges ? s._embedChanges().map((x) => x.text) : [];
      let ok = false;
      try { ok = await s._save(); } catch (e) { ok = false; }
      if (ok) { this._edHistSave(s, base, lines); this._edDraftDrop(); await this._edReload(); }
      else { try { await s._load(); } catch (e) {} this._toast(T("native.save_failed", "Couldn't save the change."), "", null); }
    }
    if (!this._edit) { this._studio = null; this._edReady = false; }
    if (typeof snap === "function") snap = snap();
    this._renderKeep();
    if (snap) this._edFlip(snap, skip);
  }

  _iconPick(sheet, dom, cur, color, done) {
    const R = this._root, skip = /^(ps5|skip|pause|play$|next|prev|mute|unmute|sync|chevron|arrow|close|check|plus|minus|search|settings|edit|more|dots)/;
    const all = Object.keys(window.HEMMA_ICONS || {}).filter((n) => !skip.test(n));
    const G = { cover: /blind|curtain|shade|garage|awning|window/, light: /bulb|lamp|light|ceiling|chandelier|strip|sconce|lantern|led|candle|globe|mushroom/, switch: /outlet|plug|switch|power|fan|coffee|kettle|bulb|lamp/, fan: /fan|air|purifier|humid/, climate: /thermo|temp|fan|snow|flame|heat|air|humid/, media_player: /tv|speaker|homepod|music|console|game|sonos|radio|apple|playstation|xbox|nintendo|projector/, lock: /lock|door|key|garage/, vacuum: /vacuum|robot/, camera: /camera|doorbell/ };
    if (dom === "cover") cur = String(cur || "").replace(/-(open|closed)$/, "");
    const KIND = window.HEMMA_ICON_KINDS || {};
    let top = all, rest = [];
    if (dom === "cover") { const b = new Set(); all.forEach((n) => { const m = /^(.*)-(open|closed)$/.exec(n); if (m && G.cover.test(m[1])) b.add(m[1]); }); top = [...b]; }
    else if (KIND[dom]) top = KIND[dom].filter((n) => all.indexOf(n) >= 0);
    if (/^ps5/.test(cur || "")) cur = "playstation";
    if (dom !== "cover" && cur && top.indexOf(cur) < 0 && all.indexOf(cur) >= 0) top = [cur].concat(top);
    const shown = (n) => (dom === "cover" ? n + "-open" : n);
    const sr = sheet.getBoundingClientRect(), cs = getComputedStyle(sheet);
    R.querySelectorAll(".icp").forEach((n) => n.remove());
    const p = document.createElement("div");
    p.className = "icp";
    Object.assign(p.style, { left: sr.left + "px", width: sr.width + "px", top: sr.top + "px", height: sr.height + "px", background: cs.backgroundColor, color: cs.color, borderRadius: cs.borderRadius });
    p.style.setProperty("--c", color || "#00c3d0");
    const cell = (n) => `<button type="button" data-n="${esc(n)}"${n === cur ? ' class="sel"' : ""} aria-label="${esc(n)}"><i style="--i:${this._icon(shown(n))}"></i></button>`;
    p.innerHTML = `<div class="icph"><button type="button" class="icx" aria-label="${esc(T("native.cancel", "Cancel"))}"><i class="sfx" aria-hidden="true"></i></button><b>${esc(T("native.choose_icon", "Choose Icon"))}</b><button type="button" class="icok" aria-label="${esc(T("native.done", "Done"))}"><i class="sfc" aria-hidden="true"></i></button></div><div class="icg">${top.map(cell).join("")}${rest.length ? `<h4>${esc(T("native.all_icons", "All Icons"))}</h4>${rest.map(cell).join("")}` : ""}</div>`;
    R.appendChild(p);
    let pick = cur;
    p.querySelectorAll(".icg button").forEach((b) => { b.onclick = () => { pick = b.dataset.n; p.querySelectorAll(".icg button.sel").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); }; });
    const off = sr.height + 40;
    const slide = this._host.classList.contains("ph");
    if (slide) p.animate([{ transform: `translateY(${off}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" });
    else p.animate([{ opacity: 0, transform: "scale(0.98)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" });
    const close = (apply) => {
      document.removeEventListener("keydown", key, true);
      p.style.pointerEvents = "none";
      p.animate(slide ? [{ transform: "none" }, { transform: `translateY(${off}px)` }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.98)" }], { duration: slide ? 320 : 180, easing: slide ? "cubic-bezier(.32,.72,0,1)" : "ease-in", fill: "forwards" }).finished.then(() => p.remove(), () => p.remove());
      if (apply && pick && pick !== cur) done(pick);
    };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(false); } };
    document.addEventListener("keydown", key, true);
    p.querySelector(".icx").onclick = () => close(false);
    p.querySelector(".icok").onclick = () => close(true);
    const sel = p.querySelector(".icg button.sel");
    if (sel) requestAnimationFrame(() => sel.scrollIntoView({ block: "center" }));
  }

  _tileSheetClose(now) {
    const R = this._root, sh = R.querySelector(".tsh"), dim = R.querySelector(".tshd");
    this._host.classList.remove("tss");
    R.querySelectorAll(".t.sel").forEach((n) => n.classList.remove("sel"));
    this._edSel = null;
    if (!sh) { if (dim) dim.remove(); return; }
    if (now || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { sh.remove(); if (dim) dim.remove(); return; }
    sh.style.transform = "";
    sh.classList.remove("in");
    if (dim) dim.classList.remove("in");
    setTimeout(() => { sh.remove(); if (dim) dim.remove(); }, 460);
  }

  _tabGlow() {
    if (this._glowWired || !this._root) return;
    this._glowWired = true;
    this._root.addEventListener("pointerdown", (e) => {
      if (!this._host.classList.contains("glass")) return;
      const npm = e.composedPath().find((n) => n.nodeType === 1 && n.matches && n.matches("h3.nph .npm"));
      if (npm) {
        const g = document.createElement("span");
        g.style.cssText = "position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;background:radial-gradient(circle 40px at 50% 50%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.15) 45%, rgba(255,255,255,0.04) 80%, rgba(255,255,255,0) 100%)";
        npm.prepend(g);
        const a = g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out", fill: "forwards" });
        setTimeout(() => { a.cancel(); g.style.opacity = "1"; g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" }).finished.then(() => g.remove(), () => g.remove()); }, 140);
        return;
      }
      const path = e.composedPath(), btn = !this._host.classList.contains("ph") && path.find((n) => n.nodeType === 1 && n.matches && n.matches(".hdr .pill > button"));
      const el = btn ? btn.parentElement : path.find((n) => n.nodeType === 1 && n.matches && n.matches(".mnav > button"));
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const x = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)), y = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100));
      const f = document.createElement("span");
      f.className = "tglow";
      if (btn) f.style.cssText = `position:absolute;top:0;right:0;width:${r.width}px;height:${r.height}px;border-radius:999px;pointer-events:none;z-index:0`;
      const bx = btn ? ((btn.getBoundingClientRect().left + btn.getBoundingClientRect().width / 2 - r.left) / r.width * 100) : x;
      f.style.background = btn ? `radial-gradient(circle 72px at ${bx.toFixed(1)}% 50%, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.13) 40%, rgba(255,255,255,0.05) 75%, rgba(255,255,255,0) 100%)` : `radial-gradient(circle ${Math.round(Math.min(r.width, r.height) * 0.95)}px at ${(e.clientX - r.left + 10).toFixed(1)}px ${(e.clientY - r.top + 14).toFixed(1)}px, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.14) 40%, rgba(255,255,255,0.05) 70%, rgba(255,255,255,0) 100%)`;
      el.prepend(f);
      const a = f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out", fill: "forwards" });
      setTimeout(() => { if (f.dataset.gone) return; a.cancel(); f.style.opacity = "1"; const b = f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" }); b.finished.then(() => f.remove(), () => f.remove()); }, 140);
    }, true);
  }

  _noPull() {
    if (this._pullWired) return;
    this._pullWired = true;
    let y0 = 0;
    const open = () => this._host.classList.contains("pe") && (this._host.classList.contains("phs") || !!this._root.querySelector(".tsh.in, .ed.in"));
    document.addEventListener("touchstart", (e) => { y0 = e.touches[0] ? e.touches[0].clientY : 0; }, { capture: true, passive: true });
    document.addEventListener("touchmove", (e) => {
      if (!open() || !e.cancelable || !e.touches[0]) return;
      const dy = e.touches[0].clientY - y0;
      for (const n of e.composedPath()) {
        if (!(n instanceof Element)) continue;
        if (n.classList.contains("tsh") || n.classList.contains("ed") || n === this._host) break;
        const cs = getComputedStyle(n);
        if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) {
          if (dy > 0 && n.scrollTop <= 0) break;
          if (dy < 0 && n.scrollTop + n.clientHeight >= n.scrollHeight - 1) break;
          return;
        }
      }
      e.preventDefault();
    }, { capture: true, passive: false });
  }

  _popHaptics() {
    if (window._hemmaPopHap) return;
    window._hemmaPopHap = true;
    document.addEventListener("click", (e) => {
      const p = e.composedPath();
      if (window._hemmaQuietTap || !p.some((n) => n.tagName === "HEMMA-POPUP" || (n.classList && n.classList.contains("hemma-nc")))) return;
      if (!p.some((n) => n.tagName === "BUTTON" || (n.getAttribute && n.getAttribute("role") === "button"))) return;
      try { window.dispatchEvent(new CustomEvent("haptic", { detail: "light" })); } catch (x) {}
    }, true);
  }

  _haptic() {
    try { window.dispatchEvent(new CustomEvent("haptic", { detail: "medium" })); } catch (e) {}
    if (window.externalApp || (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.externalBus)) return;
    if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} return; }
    try {
      const l = document.createElement("label"), i = document.createElement("input");
      i.type = "checkbox"; i.setAttribute("switch", ""); l.appendChild(i);
      l.style.cssText = "position:fixed;left:-99px;top:0;opacity:0;pointer-events:none";
      document.body.appendChild(l); l.click(); l.remove();
    } catch (e) {}
  }

  _safeTop() {
    const v = parseFloat(getComputedStyle(this._host).getPropertyValue("--sat"));
    if (v) return v;
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top, 0px)";
    this._root.appendChild(d);
    const t = parseFloat(getComputedStyle(d).paddingTop) || 0;
    d.remove();
    return t;
  }

  _pinLook(b, copy) {
    const skip = /^(position|left|top|right|bottom|inset|margin|z-index|transform|rotate|translate|scale|opacity|animation|transition|box-shadow|pointer-events|visibility)/;
    const pin = (src, dst) => {
      const cs = getComputedStyle(src);
      for (let i = 0; i < cs.length; i++) { const k = cs[i]; if (!/^(animation|transition|pointer-events)/.test(k)) dst.style.setProperty(k, cs.getPropertyValue(k)); }
      [...src.children].forEach((c, j) => { if (dst.children[j]) pin(c, dst.children[j]); });
    };
    [...b.children].filter((n) => !n.matches(".rsz, .rm, .hb")).forEach((c, j) => { if (copy.children[j]) pin(c, copy.children[j]); });
    const cs = getComputedStyle(b);
    for (let i = 0; i < cs.length; i++) { const k = cs[i]; if (!skip.test(k) && k !== "width" && k !== "height") copy.style.setProperty(k, cs.getPropertyValue(k)); }
  }

  _holdPrep(b, pinAll) {
    const R = this._root, r = b.getBoundingClientRect(), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!r.width || R.querySelector(".hlift")) return null;
    const w = b.offsetWidth || r.width, h = b.offsetHeight || r.height;
    const box = (k, dx) => ({ left: r.left + r.width / 2 - (w * (1 + k)) / 2 + (dx || 0) + "px", top: r.top + r.height / 2 - (h * (1 + k)) / 2 + "px", width: w * (1 + k) + "px", height: h * (1 + k) + "px" });
    const lift = b.cloneNode(true);
    lift.classList.add("hlift");
    lift.classList.remove("sel", "lift");
    lift.querySelectorAll(".rsz, .rm, .hb").forEach((n) => n.remove());
    if (pinAll || !this._host.classList.contains("ph")) {
      this._pinLook(b, lift);
    }
    Object.assign(lift.style, box(0), { rotate: "0deg", animation: "none", boxShadow: "none" });
    R.appendChild(lift);
    if (lift.classList.contains("cap")) { lift._capK = null; lift.style.removeProperty("clip-path"); this._capOne(lift); (this._capRO || (this._capRO = new ResizeObserver((es) => es.forEach((e) => this._capOne(e.target))))).observe(lift); }
    b.style.opacity = "0";
    const H = { b, r, w, h, box, lift, calm, popped: false };
    H.grow = calm ? null : lift.animate([box(0), box(0.02)], { duration: 170, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
    H.cancel = () => {
      if (H.popped || !lift.isConnected) return;
      const done = () => { lift.remove(); b.style.opacity = ""; };
      if (!H.grow) return done();
      const now = { left: lift.style.left, top: lift.style.top, width: lift.style.width, height: lift.style.height }, cs = getComputedStyle(lift);
      ["left", "top", "width", "height"].forEach((k) => { now[k] = cs[k]; });
      H.grow.cancel();
      lift.animate([now, box(0)], { duration: 220, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" }).finished.then(done, done);
    };
    return H;
  }

  _holdMenu(b, H, opt) {
    opt = opt || {};
    H = H || this._holdPrep(b, opt.pin);
    if (!H) return;
    H.popped = true;
    const R = this._root, { r, lift, calm } = H, k = opt.k || 0.088;
    const fw = H.w * (1 + k), gut = opt.gut != null ? opt.gut : Math.min(16, Math.max(0, r.left), Math.max(0, innerWidth - r.right)), c = r.left + r.width / 2;
    const side = c > innerWidth / 2 + 8 ? -1 : c < innerWidth / 2 - 8 ? 1 : 0;
    let dx = this._host.classList.contains("ph") && !b.classList.contains("chip") ? side * H.w * 0.0714 : 0;
    const l0 = c - fw / 2 + dx;
    if (l0 < gut) dx += gut - l0; else if (l0 + fw > innerWidth - gut) dx -= l0 + fw - (innerWidth - gut);
    const g0 = H.box(0), g1 = H.box(k, dx);
    const cs = getComputedStyle(lift), now = { left: cs.left, top: cs.top, width: cs.width, height: cs.height };
    if (H.grow) H.grow.cancel();
    const POP = "cubic-bezier(.2,.85,.25,1)";
    const grow = calm ? null : lift.animate([now, g1], { duration: 250, easing: POP, fill: "forwards" });
    Object.assign(lift.style, g1);
    lift.style.boxShadow = "";
    this._haptic();
    const dim = document.createElement("div");
    dim.className = "hdim";
    R.appendChild(dim);
    const dimKf = (on) => { const g = this._host.classList.contains("glass") && this._host.classList.contains("night"), a = g ? { backgroundColor: "rgba(0,0,0,0)", backdropFilter: "blur(0px)", webkitBackdropFilter: "blur(0px)" } : { opacity: 0 }, b = g ? { backgroundColor: "rgba(0,0,0,.22)", backdropFilter: "blur(2.5px)", webkitBackdropFilter: "blur(2.5px)" } : { opacity: 1 }; return on ? [a, b] : [b, a]; };
    dim.animate(dimKf(true), { duration: calm ? 0 : 260, easing: "ease-out", fill: "forwards" });
    const stop = (e) => { if (!e.composedPath().some((n) => n.classList && n.classList.contains("mnu"))) e.preventDefault(); };
    document.addEventListener("touchmove", stop, { capture: true, passive: false });
    document.addEventListener("wheel", stop, { capture: true, passive: false });
    const mains = [...R.querySelectorAll(".main")];
    mains.forEach((n) => { n.style.overflow = "hidden"; });
    let touches = 0, closed = false;
    const tdown = (e) => { touches = e.touches.length; }, tup = (e) => { touches = e.touches.length; if (closed && !touches) unlock(); };
    const unlock = () => {
      document.removeEventListener("touchmove", stop, { capture: true });
      document.removeEventListener("wheel", stop, { capture: true });
      document.removeEventListener("touchstart", tdown, true);
      document.removeEventListener("touchend", tup, true);
      document.removeEventListener("touchcancel", tup, true);
      mains.forEach((n) => { n.style.overflow = ""; });
    };
    document.addEventListener("touchstart", tdown, true);
    document.addEventListener("touchend", tup, true);
    document.addEventListener("touchcancel", tup, true);
    const key = (b.closest(".grid") && b.closest(".grid").dataset.k) || "", id = b.dataset.e, ph = this._host.classList.contains("ph");
    const mask = (name, z) => `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:${this._icon(name)} center/${z || "contain"} no-repeat;mask:${this._icon(name)} center/${z || "contain"} no-repeat"></i>`;
    const ready = (fn) => { let n = 0; const t = () => { const el = this._tileAt(key, id, n > 30); if (this._edReady && el) fn(el); else if (n++ < 80) setTimeout(t, 100); }; t(); };
    const editTile = (el) => { this._edSelect(el); if (this._host.classList.contains("pe")) this._tileSheet(el); };
    const items = [];
    let settled = false, after = null;
    const later = (fn) => { if (settled) fn(); else after = fn; };
    const own = !this._edit || (this._edTileFor(b) || {}).own;
    items.push({ label: T("native.edit_tile", "Edit Tile"), icon: mask("pencil", "14px 14px"), run: () => { if (this._edit) { const el = b.isConnected ? b : null; if (el) editTile(el); else ready(editTile); } else later(() => this._quickTile(b)); } });
    if (own) { const cv = this._cards && this._cards[+b.dataset.c], hid = b.classList.contains("hid") || !!(cv && cv.V && (cv.V.enabled === false || cv.V.enabled === "false")), ic = hid ? 'url(&quot;data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26.6806 16.7499\'%3E%3Cpath d=\'M13.3414 16.7499C21.2313 16.7499 26.6806 10.3684 26.6806 8.38119C26.6806 6.38362 21.2208 0.0124609 13.3414 0.0124609C5.56331 0.0124609-2.22045e-16 6.38362-2.22045e-16 8.38119C-2.22045e-16 10.3684 5.55276 16.7499 13.3414 16.7499ZM13.3414 15.2037C6.91563 15.2037 1.70776 9.75862 1.70776 8.38119C1.70776 7.21901 6.91563 1.55441 13.3414 1.55441C19.7546 1.55441 24.9625 7.21901 24.9625 8.38119C24.9625 9.75862 19.7546 15.2037 13.3414 15.2037ZM13.3414 13.8391C16.3672 13.8391 18.8221 11.3843 18.8221 8.35838C18.8221 5.33248 16.3672 2.87768 13.3414 2.87768C10.3155 2.87768 7.86065 5.33248 7.86065 8.35838C7.86065 11.3843 10.3155 13.8391 13.3414 13.8391ZM13.3414 10.1853C12.3407 10.1853 11.5248 9.36942 11.5248 8.36873C11.5248 7.36803 12.3407 6.55214 13.3414 6.55214C14.3503 6.55214 15.1558 7.36803 15.1558 8.36873C15.1558 9.36942 14.3503 10.1853 13.3414 10.1853Z\'/%3E%3C/svg%3E&quot;)' : 'url(&quot;data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26.6806 20.9494\'%3E%3Cpath d=\'M6.09338 5.96229C3.41845 7.66979 1.70776 9.81483 1.70776 10.4809C1.70776 11.8583 6.91563 17.3035 13.3414 17.3035C14.5835 17.3035 15.7805 17.0992 16.901 16.7562L18.1676 18.0212C16.7053 18.5388 15.0828 18.8496 13.3414 18.8496C5.55276 18.8496-2.22045e-16 12.4681-2.22045e-16 10.4809C-2.22045e-16 9.33347 1.83567 6.74292 4.87883 4.74927ZM26.6806 10.4809C26.6806 11.5911 24.98 14.0726 22.1007 16.0458L20.9072 14.8531C23.3917 13.2207 24.9625 11.2374 24.9625 10.4809C24.9625 9.31874 19.7546 3.65414 13.3414 3.65414C12.237 3.65414 11.1686 3.82145 10.1606 4.11332L8.87737 2.83094C10.2487 2.37934 11.7486 2.11219 13.3414 2.11219C21.2208 2.11219 26.6806 8.48335 26.6806 10.4809ZM15.5936 15.4505C14.9082 15.7657 14.1449 15.9388 13.3414 15.9388C10.3155 15.9388 7.86065 13.484 7.86065 10.4581C7.86065 9.65697 8.03272 8.89587 8.34601 8.21206ZM18.8221 10.4581C18.8221 11.1452 18.6955 11.8029 18.4588 12.4063L11.3898 5.34182C11.9942 5.10443 12.653 4.9774 13.3414 4.9774C16.3672 4.9774 18.8221 7.43221 18.8221 10.4581Z\'/%3E%3Cpath d=\'M20.9758 18.9358C21.27 19.2321 21.7322 19.2528 22.0368 18.9358C22.3559 18.6084 22.3331 18.169 22.0368 17.8748L5.71516 1.56139C5.42303 1.26926 4.94017 1.26504 4.64382 1.56139C4.35782 1.8474 4.35782 2.3385 4.64382 2.6245Z\'/%3E%3C/svg%3E&quot;)', nm = () => (b.querySelector(".tx b") || {}).textContent || ""; items.push({ label: hid ? T("native.add_home_view", "Add to Home View") : T("native.remove_home_view", "Remove from Home View"), icon: `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:${ic} center/contain no-repeat;mask:${ic} center/contain no-repeat"></i>`, run: () => later(() => { if (this._edit && b.isConnected) { const m2 = this._edTileFor(b), n = nm(); if (m2) this._edHideTile(b, m2.tile, n).then((ok) => { if (ok) this._toast(hid ? T("native.added_home_x", "Added {name} to Home View", { name: n }) : T("native.removed_home_x", "Removed {name} from Home View", { name: n }), T("native.undo", "Undo"), () => this._edUndo(false, true)); }); } else this._quickTile(b, async (s2, el) => { const m2 = this._edTileFor(el); if (m2) return await this._edHideTile(el, m2.tile, (el.querySelector(".tx b") || {}).textContent || ""); }); }) }); }
    if (own) items.push({ label: T("native.remove", "Remove"), icon: `<ha-icon icon="mdi:minus-circle-outline" style="--mdc-icon-size:20px;display:flex"></ha-icon>`, run: () => later(() => { if (this._edit && b.isConnected) this._edRemove(b); else this._quickRemove(b); }) });
    if (opt.items) items.splice(0, items.length, ...opt.items);
    if (!this._edit && !opt.items) { items.unshift({ label: this._editLabel(), icon: GRID4, run: () => this._setEdit(true) }); if (items[1]) items[1].sep = true; }
    items.left = r.left + r.width / 2 < innerWidth / 2;
    items.cls = "mm hold";
    items.onClose = () => {
      closed = true;
      setTimeout(() => { if (!touches) unlock(); }, 80);
      if (opt.onClose) opt.onClose();
      const back = () => { lift.remove(); dim.remove(); b.style.opacity = ""; settled = true; const f = after; after = null; if (f) f(); };
      dim.animate(dimKf(false), { duration: calm ? 0 : 200, easing: "ease-out", fill: "forwards" });
      if (grow) { grow.cancel(); const sh = lift.animate([{ ...g1, boxShadow: getComputedStyle(lift).boxShadow }, { ...g0, boxShadow: "0 0 0 rgba(0,0,0,0)" }], { duration: 340, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" }); sh.pause(); requestAnimationFrame(() => sh.play()); sh.finished.then(back, back); } else back();
    };
    let F = null, ox = 0, oy = 0;
    const at = (q) => ({ left: ox + (F.left - ox) * q + "px", top: oy + (F.top - oy) * q + "px", width: F.width * q + "px", height: F.height * q + "px" });
    items.shrink = calm ? null : (fin) => {
      if (!F) return fin();
      const kids = [...m.children];
      kids.forEach((n) => { n.animate([{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)" }], { duration: 90, easing: "linear", fill: "forwards" }); n.animate([{ scale: 1 }, { scale: 0.1 }], { duration: 150, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" }); });
      const glass = getComputedStyle(m).backdropFilter !== "none", full = { ...at(1), backgroundColor: getComputedStyle(m).backgroundColor };
      const end = { ...at(0.1), backgroundColor: "rgba(0,0,0,0)", boxShadow: "0 0 0 rgba(0,0,0,0)" };
      if (glass) { full.backdropFilter = getComputedStyle(m).backdropFilter; end.backdropFilter = "blur(0px) saturate(1)"; }
      m.animate([full, end], { duration: 150, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" }).finished.then(fin, fin);
    };
    this._macMenu(lift, items);
    const m = R.querySelector(".mnu.hold");
    if (m) m.style.visibility = "hidden";
    if (m) requestAnimationFrame(() => { if (!m.isConnected) return; m.style.visibility = "";
      const kids = [...m.children], fw = m.getBoundingClientRect().width;
      kids.forEach((n) => { n.style.width = n.offsetWidth + "px"; n.style.flexShrink = "0"; });
      m.style.width = fw + "px";
      const top0 = parseFloat(g1.top), bot0 = top0 + parseFloat(g1.height), top = bot0 + 18, h = Math.max(m.getBoundingClientRect().height, m.scrollHeight);
      const up = top0 - 18 - h, sa = parseFloat(getComputedStyle(this._host).getPropertyValue("--hemma-safe-top")) || this._safeTop();
      const above = opt.below ? top + h > innerHeight - 12 && up >= 12 + sa : up >= 12 + sa || top + h > innerHeight - 12;
      m.style.top = (above ? Math.max(12 + sa, up) : top) + "px";
      const room = innerHeight - 20 - (parseFloat(getComputedStyle(this._host).getPropertyValue("--sab")) || 0) - parseFloat(m.style.top);
      if (h > room) { m.style.maxHeight = Math.max(160, room) + "px"; m.classList.add("scrl"); }
      m.style.transformOrigin = (above ? "bottom " : "top ") + (items.left ? "left" : "right");
      if (items.left) { m.style.left = Math.max(12, parseFloat(g1.left)) + "px"; m.style.right = "auto"; }
      else { m.style.right = Math.max(12, innerWidth - parseFloat(g1.left) - parseFloat(g1.width)) + "px"; m.style.left = "auto"; }
      if (!calm) {
        const fr = m.getBoundingClientRect(), fh = m.classList.contains("scrl") ? fr.height : Math.max(fr.height, m.scrollHeight);
        F = { left: fr.left, top: fr.top, width: fr.width, height: fh, bottom: fr.top + fh };
        ox = parseFloat(g1.left) + parseFloat(g1.width) / 2; oy = parseFloat(g1.top) + parseFloat(g1.height) / 2;
        oy = F.bottom <= top0 + 1 ? top0 : bot0;
        kids.forEach((n) => { n.style.transformOrigin = `${-n.offsetLeft}px ${-n.offsetTop}px`; });
        Object.assign(m.style, { left: F.left + "px", top: F.top + "px", right: "auto", width: F.width + "px", height: F.height + "px", minWidth: "0", maxWidth: "none", minHeight: "0", overflow: "hidden", boxSizing: "border-box" });
        const mcs = getComputedStyle(m), a = { ...at(0.1), backgroundColor: "rgba(0,0,0,0)", boxShadow: "0 0 0 rgba(0,0,0,0)" }, z = { ...at(1), backgroundColor: mcs.backgroundColor, boxShadow: mcs.boxShadow };
        if (mcs.backdropFilter !== "none") { a.backdropFilter = "blur(0px) saturate(1)"; z.backdropFilter = mcs.backdropFilter; }
        const BOUNCE = "cubic-bezier(.25,1.25,.4,1)";
        m.animate([a, z], { duration: 300, easing: BOUNCE }).finished.then(() => { if (m.classList.contains("scrl")) m.style.overflowY = "auto"; if (!m.classList.contains("scrl") || m.scrollHeight <= m.clientHeight + 1) m.style.height = ""; }, () => {});
        kids.forEach((n) => { n.animate([{ scale: 0.1 }, { scale: 1 }], { duration: 300, easing: BOUNCE }); n.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)" }], { duration: 200, delay: 40, easing: "ease-out", fill: "backwards" }); });
      }
        });
  }

  _phSheet(mode, name) {
    const ed = this._root.querySelector(".ed");
    if (!ed) return;
    const tt = ed.querySelector(".edtt");
    if (!mode || mode !== "full") { ed.classList.remove("addm"); const sb = ed.querySelector(".edadd.solo"); if (sb) setTimeout(() => sb.remove(), 460); }
    if (tt) tt.textContent = mode === "adv" ? name || "" : mode === "full" ? T("native.dash_settings", "Dashboard Settings") : "";
    if (this._studio) this._studio.classList.toggle("tileonly", mode === "adv");
    if (mode !== "adv") this._advBack = null;
    ed.classList.toggle("adv", mode === "adv");
    const x = ed.querySelector(".edx");
    if (x) { if (!x._xh) x._xh = x.innerHTML; x.innerHTML = mode === "adv" ? '<svg width="11" height="18" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2 2.5 10 10 18"/></svg>' : x._xh; x.setAttribute("aria-label", mode === "adv" ? T("native.back", "Back") : T("native.cancel", "Cancel")); }
    ed.classList.toggle("full", mode === "full" || mode === "adv");
    ed.classList.toggle("in", !!mode);
    this._host.classList.toggle("phs", !!mode);
    document.documentElement.style.overscrollBehaviorY = mode ? "none" : "";
  }

  _phSettings() {
    const open = () => { const s = this._studio; if (!s || !s._state) return; s.classList.remove("tileonly"); s._phTop = true; s._group = "rooms"; s._sel = null; try { s._renderForm(); } catch (e) {} if (this._host.classList.contains("pe")) this._phSheet("full"); else this._edShow(true); };
    this._edPanel = true;
    if (this._edit && this._edReady) return open();
    if (!this._edit) { this._setm = true; this._host.classList.add("setm"); this._setEdit(true); this._phSheet("full"); }
    let n = 0;
    const t = () => { if (this._edReady && this._studio && this._studio._state) open(); else if (n++ < 100) setTimeout(t, 100); };
    t();
  }

  async _setmEnd(save) {
    if (this._setmBusy) return;
    this._setmBusy = true;
    try {
      if (save) await this._edDone(); else await this._edCancel();
    } finally { this._setmBusy = false; }
    if (this._edit) { this._phSheet("full"); return; }
    this._setm = false;
    this._host.classList.remove("setm");
  }

  _phPlus(btn) {
    const s = this._studio;
    if (!s || !s._state) return;
    const grid = this._root.querySelector(".main:not(.prev) .grid[data-k]"), key = grid && grid.dataset.k;
    const items = [];
    if (key) items.push({ label: T("native.add_tile", "Add a Tile"), run: () => { this._phSheet("full"); this._edAdd(key, true); } });
    items.push({ label: T("native.add_room", "Add a room"), run: () => { this._phSheet("full"); s._addRoom(); } });
    items.push({ label: T("native.dash_settings", "Dashboard Settings"), run: () => { s._group = "rooms"; s._sel = null; try { s._renderForm(); } catch (e) {} this._phSheet("full"); } });
    if (s._isDirty && s._isDirty()) items.push({ label: T("native.discard", "Discard"), red: true, run: () => this._edCancel() });
    this._menu(btn, items);
  }

  _edAdd(key, solo) {
    const s = this._studio, room = this._edRoomFor(key);
    if (!s || !s._state || !room) return;
    const ed = this._root.querySelector(".ed"), body = ed && ed.querySelector(".edb");
    if (!body) return;
    body.querySelectorAll(".edadd").forEach((n) => n.remove());
    const H = this._hass, S = H.states, fav = room === this._edFav();
    const title = fav ? T("nav.favorites", "Favorites") : room.name;
    const have = new Set((room.tiles || []).map((t) => t && t.entity).filter(Boolean));
    const native = this._layout.rooms.find((r) => String(r.name).trim().toLowerCase() === String(room.name).trim().toLowerCase());
    const areaOf = (id) => { const e = (H.entities || {})[id] || {}; return e.area_id || ((H.devices || {})[e.device_id] || {}).area_id || null; };
    const areaName = (a) => ((H.areas || {})[a] || {}).name || "";
    const types = s._embedTypes(), DEV = ["light", "switch", "fan", "climate", "cover", "lock", "media_player", "humidifier", "vacuum", "camera", "plant", "water_heater", "alarm_control_panel"];
    const supported = new Set(types.flatMap((t) => t.domains));
    const hidden = (id) => { const e = (H.entities || {})[id]; return e && (e.hidden || e.hidden_by || e.disabled_by || e.entity_category); };
    const all = Object.keys(S).filter((id) => supported.has(domainOf(id)) && domainOf(id) !== "camera" && !have.has(id) && !hidden(id))
      .map((id) => ({ id, name: String(S[id].attributes.friendly_name || id), area: areaOf(id) })).sort((a, b) => a.name.localeCompare(b.name));
    const live = (e) => !["unavailable", "unknown"].includes(S[e.id].state);
    const sugg = all.filter((e) => live(e) && DEV.includes(domainOf(e.id)) && (fav || !native || !native.area ? e.area && domainOf(e.id) !== "switch" : e.area === native.area))
      .sort((a, b) => areaName(a.area).localeCompare(areaName(b.area)) || a.name.localeCompare(b.name)).slice(0, 5);
    const SHORT = {
      energy_tile: T("filter.energy", "Energy"),
      battery: T("battery.title", "Batteries"),
      system: T("system.title", "System"),
      plex: T("plex.recently_added", "Recently Added"),
      game: T("native.tile_game", "Game Activity"),
      lock_group: T("locks.popup.title", "Locks"),
      cover_group: T("covers.title", "Covers"),
      media: T("media.title", "Media"),
      air_purifier: T("sensors.purifier", "Purifier"),
      timer: T("native.kind_timer", "Timer"),
      calendar: T("calendar.title", "Calendar"),
      appliance: T("native.tile_appliance", "Appliance"),
    };
    const PICK = { light: "light", thermostat: "climate", media: "media_player", fan: "fan", air_purifier: "fan", humidifier: "humidifier", cover: "cover", lock: "lock", vacuum: "vacuum", plant: "plant", timer: "timer" };
    const special = ["light", "thermostat", "media", "fan", "air_purifier", "humidifier", "cover", "lock", "vacuum", "appliance", "plant", "timer", "energy_tile", "calendar", "battery", "network", "server", "system", "updates", "plex", "game", "lock_group", "cover_group"].map((id) => types.find((t) => t.id === id)).filter(Boolean)
      .filter((t) => !PICK[t.id] || all.some((e) => domainOf(e.id) === PICK[t.id]))
      .filter((t) => t.id !== "appliance" || (window.hemmaAppliance && window.hemmaAppliance.find(H).length) || Object.keys(S).some((id) => (S[id].attributes || {}).device_class === "power"))
      .filter((t) => t.id !== "calendar" || Object.keys(S).some((id) => id.indexOf("calendar.") === 0))
      .map((t) => Object.assign({}, t, { short: SHORT[t.id] || t.label }));
    if (s._embedCustomCard) special.push({ id: "custom", label: "Custom Card", icon: "default", short: T("native.tile_custom", "Custom Card") });
    const buttons = types.find((t) => t.id === "entity_actions");
    const CAT = [
      ["light", T("filter.lights", "Lights"), "light"],
      ["climate", T("native.cat_climate", "Thermostats"), "thermostat"],
      ["media_player", T("native.cat_media_player", "Speakers & TVs"), "media"],
      ["fan", T("native.cat_fan", "Fans & Purifiers"), "fan"],
      ["cover", T("native.cat_cover", "Blinds & Curtains"), "curtain-open"],
      ["lock", T("locks.popup.title", "Locks"), "lock-fill"],
      ["vacuum", T("native.cat_vacuum", "Vacuums"), "vacuum"],
      ["humidifier", T("native.cat_humidifier", "Humidifiers"), "humidifier"],
      ["plant", T("notify.group.plants", "Plants"), "plant"],
      ["switch", T("native.cat_switch", "Switches"), "power_on"],
      ["water_heater", T("native.cat_water_heater", "Water Heaters"), "hot_water"],
      ["alarm_control_panel", T("native.cat_alarm_control_panel", "Alarms"), "lock-fill"],
      ["timer", T("native.cat_timer", "Timers"), "timer"],
    ].map(([d, l, i]) => ({ d, l, i, n: all.filter((e) => domainOf(e.id) === d).length })).filter((c) => c.n);
    const icon = (n) => (window.hemmaIconUrl ? `url('${window.hemmaIconUrl(n)}')` : "none");
    const dIcon = { light: "light", switch: "power_on", fan: "fan", climate: "thermostat", cover: "curtain-open", lock: "lock-fill", media_player: "media", humidifier: "humidifier", vacuum: "vacuum", camera: "doorbell", plant: "plant", timer: "timer", sensor: "status", binary_sensor: "status", water_heater: "hot_water", alarm_control_panel: "lock-fill", script: "play", button: "play", scene: "scenes" };
    const KIND = { light: "Light", switch: "Switch", fan: "Fan", climate: "Thermostat", cover: "Cover", lock: "Lock", media_player: "Media", humidifier: "Humidifier", vacuum: "Vacuum", camera: "Camera", plant: "Plant", timer: "Timer", water_heater: "Water heater", alarm_control_panel: "Alarm", sensor: "Sensor", binary_sensor: "Sensor", script: "Script", button: "Button", scene: "Scene" };
    const kind = (id) => T("native.kind_" + domainOf(id), KIND[domainOf(id)] || domainOf(id));
    const stateOf = (id) => { let t = S[id].state; try { if (H.formatEntityState) t = H.formatEntityState(S[id]); } catch (e) {} return String(t).charAt(0).toUpperCase() + String(t).slice(1); };
    const row = (e, noArea) => `<button type="button" class="ent" data-id="${esc(e.id)}"><span class="ei" style="--i:${icon(dIcon[domainOf(e.id)] || "default")}"></span><span class="tx"><b>${esc(e.name)}</b><span>${esc([noArea ? "" : areaName(e.area), stateOf(e.id)].filter(Boolean).join(" · "))}</span></span><span class="ad-pl"></span></button>`;
    const tileGrid = (l) => `<div class="ad-grid">${l.map((t) => `<button type="button" class="ad-t" data-type="${esc(t.id)}"${PICK[t.id] ? ` data-cat="${PICK[t.id]}"` : ""}><i style="--i:${icon(t.icon || "default")}"></i><span>${esc(t.short)}</span></button>`).join("")}</div>`;
    const psr = s.shadowRoot, vis = (l) => [...l].find((n) => n.getBoundingClientRect().width);
    const pn = (vis(psr.querySelectorAll(".detailbar h3")) || vis(psr.querySelectorAll(".phonelist > h2.sidehead")) || {}).textContent || "";
    const prev = pn.trim() && pn.trim().length <= 12 ? pn.trim() : T("native.back", "Back");
    const box = document.createElement("div");
    box.className = "edadd" + (solo ? " solo in" : "");
    if (this._host.classList.contains("pe")) box.style.background = getComputedStyle(ed).backgroundColor;
    box.innerHTML = `<div class="adh"><button type="button" class="adb"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg><span class="adbl">${esc(prev)}</span></button><h2>${esc(T("native.add_to", "Add to {name}", { name: title }))}</h2></div><label class="srch"><svg viewBox="0 0 16 16" width="15" height="15"><circle cx="6.8" cy="6.8" r="5.3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m10.8 10.8 3.7 3.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg><input type="search" placeholder="${esc(T("native.search", "Search"))}" aria-label="${esc(T("native.search_tiles", "Search tiles and devices"))}" spellcheck="false" autocomplete="off"></label><div class="adl"></div>`;
    body.appendChild(box);
    const list = box.querySelector(".adl"), h2 = box.querySelector("h2"), inp = box.querySelector("input");
    const lab = box.querySelector(".adbl");
    const head = h2.textContent;
    let view = null, vt = "";
    const draw = (q) => {
      q = String(q || "").trim().toLowerCase();
      lab.textContent = view ? T("native.back", "Back") : prev;
      box.classList.toggle("deep", !!view);
      if (view) {
        const c = CAT.find((x) => x.d === view), mine = all.filter((e) => domainOf(e.id) === view && (!q || e.name.toLowerCase().includes(q) || e.id.includes(q)));
        const groups = {};
        mine.forEach((e) => { const a = areaName(e.area) || T("native.no_room", "No Room"); (groups[a] = groups[a] || []).push(e); });
        const names = Object.keys(groups).sort((a, b) => a.localeCompare(b));
        h2.textContent = c ? c.l : head;
        list.innerHTML = names.length ? names.map((a) => `<div class="gt">${esc(a)}</div><div class="g">${groups[a].map((e) => row(e, true)).join("")}</div>`).join("") : `<div class="none">${esc(T("native.no_matches", "No matches"))}</div>`;
      } else if (q) {
        h2.textContent = head;
        const tiles = special.filter((t) => t.short.toLowerCase().includes(q) || String(t.label).toLowerCase().includes(q));
        const hit = all.filter((e) => e.name.toLowerCase().includes(q) || e.id.includes(q)).slice(0, 80);
        list.innerHTML = (tiles.length ? `<div class="gt">${esc(T("native.wl_c_tiles", "Tiles"))}</div>${tileGrid(tiles)}` : "")
          + (hit.length ? `<div class="gt">${esc(T("native.devices", "Devices"))}</div><div class="g">${hit.map((e) => row(e)).join("")}</div>` : "")
          + (!tiles.length && !hit.length ? `<div class="none">${esc(T("native.no_matches", "No matches"))}</div>` : "");
      } else {
        h2.textContent = head;
        const TG = [
          [T("native.devices", "Devices"), ["light", "thermostat", "media", "fan", "air_purifier", "humidifier", "cover", "lock", "vacuum", "appliance", "plant", "timer"]],
          [T("native.tiles_home", "Home"), ["energy_tile", "calendar", "battery", "network", "server", "system", "updates"]],
          [T("media.title", "Media"), ["plex", "game"]],
          [T("native.tiles_groups", "Groups"), ["lock_group", "cover_group"]],
          [T("native.tiles_other", "Other"), ["custom"]],
        ];
        const listed = new Set(TG.flatMap((g) => g[1]));
        TG[TG.length - 1][1] = TG[TG.length - 1][1].concat(special.filter((t) => !listed.has(t.id)).map((t) => t.id));
        list.innerHTML = TG.map(([nm, ids]) => { const ts = special.filter((t) => ids.includes(t.id)); return ts.length ? `<div class="gt">${esc(nm)}</div>${tileGrid(ts)}` : ""; }).join("")
          + (sugg.length ? `<div class="gt">${esc(T("native.suggested_for", "Suggested for {name}", { name: title }))}</div><div class="g">${sugg.map((e) => row(e)).join("")}</div>` : "")
          + `<div class="gt">${esc(T("native.all_devices", "All Devices"))}</div><div class="g">${CAT.map((c) => `<button type="button" class="ent ad-c" data-cat="${esc(c.d)}"><span class="ei" style="--i:${icon(c.i)}"></span><span class="tx"><b>${esc(c.l)}</b></span><span class="ad-n">${c.n}</span><span class="ad-ch"></span></button>`).join("")}${buttons ? `<button type="button" class="ent ad-c" data-type="entity_actions"><span class="ei" style="--i:${icon("plug")}"></span><span class="tx"><b>${esc(T("native.custom_buttons", "Custom Buttons"))}</b></span><span class="ad-pl"></span></button>` : ""}</div>`;
      }
      list.querySelectorAll("[data-cat]").forEach((b) => { b.onclick = () => nav(1, () => { view = b.dataset.cat; vt = b.dataset.type || ""; inp.value = ""; draw(""); }); });
      list.querySelectorAll(".ent:not([data-cat]), .ad-t:not([data-cat])").forEach((b) => { b.onclick = () => this._edPlace(room, key, b.dataset.id || "", b.dataset.type || (view ? vt : ""), box); });
    };
    const EASE = "cubic-bezier(.32,.72,0,1)", calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches, up = this._host.classList.contains("ph");
    const nav = (dir, fn) => {
      const top = box.scrollTop, lr = list.getBoundingClientRect(), br = box.getBoundingClientRect();
      const ghost = calm ? null : list.cloneNode(true);
      fn();
      box.scrollTop = 0;
      if (!ghost) return;
      let bg = getComputedStyle(box).backgroundColor;
      if (!bg || /rgba\(.*, 0\)$/.test(bg) || bg === "transparent") bg = getComputedStyle(ed).backgroundColor;
      const fwd = dir > 0, h = Math.max(lr.height, box.clientHeight - (lr.top - br.top));
      Object.assign(ghost.style, { position: "absolute", left: lr.left - br.left + "px", top: lr.top - br.top + top - box.scrollTop + "px", width: lr.width + "px", minHeight: h + "px", margin: "0", pointerEvents: "none", background: bg, zIndex: fwd ? "0" : "2" });
      box.appendChild(ghost);
      const was = { bg: list.style.background, mh: list.style.minHeight };
      Object.assign(list.style, { background: bg, minHeight: h + "px", zIndex: fwd ? "1" : "0" });
      const D = 480, SH = "-10px 0 28px rgba(0,0,0,.28)";
      const done = () => { ghost.remove(); Object.assign(list.style, { background: was.bg, minHeight: was.mh, zIndex: "" }); };
      if (fwd) {
        list.animate([{ transform: "translateX(100%)", boxShadow: SH }, { transform: "none", boxShadow: "0 0 0 rgba(0,0,0,0)" }], { duration: D, easing: EASE });
        ghost.animate([{ transform: "none", filter: "brightness(1)" }, { transform: "translateX(-30%)", filter: "brightness(.7)" }], { duration: D, easing: EASE, fill: "forwards" }).finished.then(done, done);
      } else {
        list.animate([{ transform: "translateX(-30%)", filter: "brightness(.7)" }, { transform: "none", filter: "brightness(1)" }], { duration: D, easing: EASE });
        ghost.animate([{ transform: "none", boxShadow: SH }, { transform: "translateX(100%)", boxShadow: "0 0 0 rgba(0,0,0,0)" }], { duration: D, easing: EASE, fill: "forwards" }).finished.then(done, done);
      }
      h2.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    };
    draw("");
    inp.oninput = (e) => draw(e.target.value);
    const close = () => {
      if (solo) { this._phSheet(null); setTimeout(() => box.remove(), 460); return; }
      if (calm) { box.remove(); return; }
      box.animate([{ transform: "none" }, { transform: up ? "translateY(100%)" : "translateX(100%)" }], { duration: 340, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }).finished.then(() => box.remove(), () => box.remove());
    };
    box._close = close;
    if (solo) { const tt = ed.querySelector(".edtt"); if (tt) tt.textContent = box.querySelector("h2").textContent; ed.classList.add("addm"); }
    box.querySelector(".adb").onclick = () => { if (view) nav(-1, () => { view = null; vt = ""; inp.value = ""; draw(""); }); else close(); };
    if (solo) requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("in")));
    else { box.classList.add("in", "sheet"); if (!calm) box.animate([{ transform: up ? "translateY(100%)" : "translateX(100%)" }, { transform: "none" }], { duration: up ? 460 : 420, easing: EASE }); }
    if (!this._host.classList.contains("pe")) box.querySelector("input").focus({ preventScroll: true });
  }

  _enWarm() {
    if (this._enKeep) return this._enKeep;
    const en = document.createElement("hemma-energy-card");
    if (en.setConfig) en.setConfig({ type: "custom:hemma-energy-card" });
    en.hass = this._hass;
    if (en.shadowRoot) en.shadowRoot.appendChild(Object.assign(document.createElement("style"), { className: "enwide", textContent: EN_WIDE }));
    this._enKeep = en;
    return en;
  }

  _enPark() {
    let b = this._root.querySelector(".enpark");
    if (!b) { b = document.createElement("div"); b.className = "enpark"; b.setAttribute("aria-hidden", "true"); this._root.appendChild(b); }
    return b;
  }

  _sysEntity(tpl, V) {
    const S = (this._hass && this._hass.states) || {}, v = V || {}, ids = Object.keys(S), t = [].concat(tpl || []);
    const has = (k) => t.some((x) => String(x).indexOf(k) === 0);
    for (const x of t) if (this._sysSeen && this._sysSeen[x] && S[this._sysSeen[x]]) return this._sysSeen[x];
    const dc = (d) => ids.find((id) => id.indexOf("sensor.") === 0 && (S[id].attributes || {}).device_class === d);
    if (has("hemma_network")) { const dl = ids.filter((id) => /^sensor\..*download_speed$/.test(id)); return v.entity_download || dl.find((id) => /[._]wan_download_speed$/.test(id)) || dl.find((id) => !/_(wired|\d(_\d)?_ghz(_\d)?)_download_speed$/.test(id)) || dl[0] || ""; }
    if (has("hemma_plex")) return S["sensor.plex_recently_added"] ? "sensor.plex_recently_added" : ids.find((id) => /^sensor\.plex.*recently/.test(id)) || "";
    if (has("hemma_energy")) return v.entity_power || dc("power") || "";
    if (has("hemma_updates")) return S["sensor.pending_updates"] ? "sensor.pending_updates" : ids.find((id) => id.indexOf("update.") === 0) || "";
    if (has("hemma_lock")) return (Array.isArray(v.locks) && v.locks[0]) || ids.find((id) => id.indexOf("lock.") === 0) || "";
    if (has("hemma_battery")) return dc("battery") || "";
    if (has("hemma_appliance")) { const A = window.hemmaAppliance, own = v.entity_status || v.entity_power; if (own && own !== "none") return own; return ((A ? A.find(this._hass) : [])[0] || {}).entity || ""; }
    if (has("hemma_system")) return ["zone.home", "sun.sun"].find((id) => S[id]) || ids[0] || "";
    if (has("hemma_calendar")) { const pick = (this._dashV || {}).hemma_screensaver_calendars; return (Array.isArray(pick) && pick.find((id) => S[id])) || ids.filter((id) => id.indexOf("calendar.") === 0).sort()[0] || ""; }
    return "";
  }

  async _edPlace(room, key, id, typeId, box) {
    const s = this._studio;
    if (!s || !s._state) return;
    if (typeId === "custom") {
      if (box && box.classList.contains("solo")) { this._phSheet(null); setTimeout(() => box.remove(), 460); }
      else if (box) { box.classList.add("out"); setTimeout(() => box.remove(), 320); }
      const snap0 = this._edSnap();
      const t = await s._embedCustomCard(room);
      if (!t) return;
      this._edPreview(true);
      this._edFlip(snap0);
      return;
    }
    const st = id && this._hass.states[id];
    const nr = this._layout.rooms.find((r) => String(r.name).trim().toLowerCase() === String(room.name).trim().toLowerCase());
    const name = st ? this._shortName(id, String(st.attributes.friendly_name || id), nr || { name: room.name }) : "";
    const tile = s._embedNewTile(id, name, typeId || undefined);
    if (!tile) return;
    if (!tile.entity && tile.template === "hemma_appliance" && window.hemmaAppliance) {
      const used = new Set(this._layout.rooms.concat(room).flatMap((x) => (x.tiles || []).map((y) => y && y.entity))), nx = window.hemmaAppliance.find(this._hass).find((x) => !used.has(x.entity));
      if (nx) tile.entity = nx.entity;
    }
    if (!tile.entity) { const e = this._sysEntity(tile.template, tile.variables); if (e) tile.entity = e; }
    if (tile.template === "hemma_network" && tile.entity && !(tile.variables || {}).entity_upload) { const up = s._twinOf(tile.entity, "download", "upload"); if (up) tile.variables = Object.assign({}, tile.variables, { entity_upload: up }); }
    room.tiles.push(tile);
    const snap = this._edSnap();
    s._markDirty();
    if (box && box.classList.contains("solo")) { this._phSheet(null); setTimeout(() => box.remove(), 460); }
    else if (box) { box.classList.add("out"); setTimeout(() => box.remove(), 320); }
    this._edPreview(true);
    this._edFlip(snap);
    const el = id ? [...this._root.querySelectorAll(`.main .grid .t[data-e="${window.CSS.escape(id)}"]`)].find((n) => n.closest(".grid").dataset.k === key)
      || this._root.querySelector(`.main .grid .t[data-e="${window.CSS.escape(id)}"]`) : null;
    if (el) {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.style.animation = "none";
        el.animate([
          { opacity: 0, transform: "translateY(-16px) scale(1.14)", boxShadow: "0 24px 48px rgba(0,0,0,.35)" },
          { opacity: 1, transform: "translateY(2px) scale(0.98)", boxShadow: "0 4px 10px rgba(0,0,0,.18)", offset: 0.68 },
          { opacity: 1, transform: "none", boxShadow: "0 0 0 rgba(0,0,0,0)" },
        ], { duration: 560, easing: "cubic-bezier(.2,.9,.3,1)" }).finished.then(() => { el.style.animation = ""; }, () => {});
      }
      this._edSelect(el);
    } else {
      const i = s._state.compact.rooms.indexOf(room);
      if (s._room !== i) { this._edSyncing = true; s._room = i; try { s._renderTabs(); } catch (e) {} this._edSyncing = false; }
      s._select({ group: "tiles", key: s._tileKey(tile) });
    }
  }

  async _edDone() {
    const s = this._studio, b = this._root.querySelector(this._setm ? ".ed .edok" : ".hdr .ok");
    if (!s || !s._state || !s._isDirty()) { this._edDraftDrop(); return this._setEdit(false); }
    if (b) b.disabled = true;
    const base = s._cleanSnap, lines = s._embedChanges ? s._embedChanges().map((x) => x.text) : [];
    let ok = false;
    try { ok = await s._save(); } catch (e) { ok = false; }
    if (ok) this._edHistSave(s, base, lines);
    if (b) b.disabled = false;
    if (!ok) return;
    this._edDraftDrop();
    await this._edReload();
    this._setEdit(false);
    this._boardSync();
  }

  async _edCancel() {
    const s = this._studio, dirty = !!(s && s._state && s._isDirty());
    if (dirty && !(await this._alert({ title: T("native.discard_q", "Discard Changes?"), message: T("native.discard_msg", "Your changes to the dashboard won't be saved."), ok: T("native.discard", "Discard"), cancel: T("native.keep_editing", "Keep Editing"), destructive: true }))) return;
    this._edDraftDrop();
    this._setEdit(false);
    if (dirty) { await Promise.all([this._edReload(), new Promise((r) => setTimeout(r, 500))]); if (!this._edit) this._renderKeep(); }
    this._boardSync();
  }

  _followDash() {
    const C = this._hass && this._hass.connection;
    if (PV || this._llSub || !C) return;
    this._llSub = C.subscribeEvents((ev) => {
      const u = (ev.data || {}).url_path, d = this._dash || {};
      if (!u || this._board || (u !== d.desktop && u !== d.mobile)) return;
      clearTimeout(this._llT);
      this._llT = setTimeout(async () => {
        if (this._edit || !this._layout || !this._host.isConnected || Date.now() - (this._reloadAt || 0) < 3000) return;
        await this._edReload();
        if (!this._edit) this._renderKeep();
      }, 1500);
    }, "lovelace_updated").catch(() => { this._llSub = null; });
    if (!this._lySub) this._lySub = C.subscribeMessage((ev) => {
      if (ev && ev.boards) { this._boardSync(); return; }
      if (ev && ev.board && ev.board !== (this._board || "main")) return;
      this._scP = null;
      clearTimeout(this._lyT);
      this._lyT = setTimeout(async () => {
        if (this._edit || !this._layout || !this._host.isConnected) return;
        await this._edReload();
        if (!this._edit) this._renderKeep();
      }, 400);
    }, { type: "hemma/layout/subscribe" }).catch(() => { this._lySub = null; });
  }

  async _edReload() {
    this._reloadAt = Date.now();
    try { await this._addSensors(); } catch (e) {}
    await this._chipCfg();
    this._hvDark = undefined;
    await this._notifyCfg();
  }

  _wireEdit() {
    const R = this._root;
    R.querySelectorAll(".main:not(.prev) .grid[data-k] .t[data-e]").forEach((b) => {
      const m = this._edTileFor(b);
      b.querySelectorAll(".rm").forEach((n) => n.remove());
      if (m && m.own && !b.querySelector(".rsz")) {
        const z = document.createElement("span"), big = b.classList.contains("big");
        z.className = "rsz";
        z.setAttribute("role", "button");
        z.setAttribute("aria-label", T("native.resize", "Resize"));
        z.innerHTML = `<svg viewBox="0 0 18.6 18.64" fill="currentColor" aria-hidden="true">${big ? '<path transform="rotate(180 4.37 4.38)" d="M1.78806 6.17914L1.50628 1.5103L6.18125 1.79841L6.99079 1.79841C7.50872 1.79841 7.91491 1.4296 7.91491 0.907445C7.91491 0.385288 7.51294 0.00824052 6.99079 0.00824052L1.57471 0.00824052C0.578132 0.00824052 0 0.586372 0 1.58084L0 6.99903C0 7.50872 0.374937 7.90034 0.899205 7.90034C1.42136 7.90034 1.78806 7.52118 1.78806 6.99903ZM2.07426 0.961509C1.22259 0.161592 0.167922 1.25364 0.953269 2.08863L4.16597 5.4773L7.1582 8.49445C7.33225 8.67885 7.54771 8.75553 7.78598 8.75553C8.33919 8.75553 8.74728 8.39918 8.74728 7.84386C8.74728 7.587 8.66237 7.34873 8.47797 7.17468L5.46695 4.16366Z"/><path transform="rotate(180 14.23 14.26)" d="M16.8124 12.4689L17.0942 17.1274L12.4296 16.8496L11.6097 16.8496C11.0917 16.8496 10.6856 17.2184 10.6856 17.7406C10.6856 18.2627 11.0875 18.6398 11.6097 18.6398L17.0258 18.6398C18.0223 18.6398 18.6005 18.0616 18.6005 17.0672L18.6005 11.649C18.6005 11.1393 18.2255 10.7477 17.7013 10.7477C17.1895 10.7477 16.8124 11.1268 16.8124 11.649ZM16.5262 17.6865C17.3882 18.4864 18.4325 17.3944 17.6575 16.5573L14.4448 13.1707L11.4423 10.1432C11.2786 9.96915 11.0528 9.88212 10.8145 9.88212C10.2613 9.88212 9.85107 10.2488 9.85107 10.8041C9.85107 11.061 9.94845 11.2993 10.1225 11.4712L13.1335 14.4843Z"/>' : '<path d="M1.78806 6.17914L1.50628 1.5103L6.18125 1.79841L6.99079 1.79841C7.50872 1.79841 7.91491 1.4296 7.91491 0.907445C7.91491 0.385288 7.51294 0.00824052 6.99079 0.00824052L1.57471 0.00824052C0.578132 0.00824052 0 0.586372 0 1.58084L0 6.99903C0 7.50872 0.374937 7.90034 0.899205 7.90034C1.42136 7.90034 1.78806 7.52118 1.78806 6.99903ZM2.07426 0.961509C1.22259 0.161592 0.167922 1.25364 0.953269 2.08863L4.16597 5.4773L7.1582 8.49445C7.33225 8.67885 7.54771 8.75553 7.78598 8.75553C8.33919 8.75553 8.74728 8.39918 8.74728 7.84386C8.74728 7.587 8.66237 7.34873 8.47797 7.17468L5.46695 4.16366ZM16.8124 12.4689L17.0942 17.1274L12.4296 16.8496L11.6097 16.8496C11.0917 16.8496 10.6856 17.2184 10.6856 17.7406C10.6856 18.2627 11.0875 18.6398 11.6097 18.6398L17.0258 18.6398C18.0223 18.6398 18.6005 18.0616 18.6005 17.0672L18.6005 11.649C18.6005 11.1393 18.2255 10.7477 17.7013 10.7477C17.1895 10.7477 16.8124 11.1268 16.8124 11.649ZM16.5262 17.6865C17.3882 18.4864 18.4325 17.3944 17.6575 16.5573L14.4448 13.1707L11.4423 10.1432C11.2786 9.96915 11.0528 9.88212 10.8145 9.88212C10.2613 9.88212 9.85107 10.2488 9.85107 10.8041C9.85107 11.061 9.94845 11.2993 10.1225 11.4712L13.1335 14.4843Z"/>'}</svg>`;
        b.appendChild(z);
      }
      const hb = b.querySelector(".hb");
      if (b.classList.contains("hid") && !hb) { const h = document.createElement("span"); h.className = "hb"; h.setAttribute("role", "button"); h.setAttribute("aria-label", T("native.show", "Show")); b.appendChild(h); }
      else if (hb && !b.classList.contains("hid")) hb.remove();
      if (this._edSel && this._edSel === (b.closest(".grid").dataset.k || "") + "|" + b.dataset.e) b.classList.add("sel");
      if (!b._edWired) { b._edWired = 1; this._edDrag(b); }
    });
    R.querySelectorAll(".t.add").forEach((b) => { b.onclick = () => { if (this._host.classList.contains("pe")) { this._phSheet("full"); this._edAdd(b.dataset.add, true); } else { this._edShow(true); this._edAdd(b.dataset.add); } }; });
    if (this._host.classList.contains("pe")) {
      const plus = R.querySelector(".hdr .edplus");
      if (plus) plus.remove();
    }
  }

  _edDrag(b) {
    let sx = 0, sy = 0, gx = 0, gy = 0, id = null, armed = false, drag = false, hold = 0, menuT = 0, lock = 0, ghost = null, lx = 0, ly = 0, own = false;
    const grid = b.parentNode, SPRING = "cubic-bezier(.32,.72,0,1)";
    const block = (e) => { if (armed) e.preventDefault(); };
    const follow = () => { if (ghost) ghost.style.transform = `translate(${lx - gx}px, ${ly - gy}px) scale(1.05)`; };
    const start = () => {
      drag = true; this._edDragging = true;
      const r = b.getBoundingClientRect();
      ghost = b.cloneNode(true);
      ghost.classList.remove("sel", "lift", "slot");
      ghost.classList.add("ghost");
      ghost.querySelectorAll(".rsz, .rm, .hb").forEach((n) => n.remove());
      if (!this._host.classList.contains("ph")) this._pinLook(b, ghost);
      const bc = getComputedStyle(b).backgroundColor;
      if (!/^rgb\(|rgba\([^)]*,\s*1\)$/.test(bc)) ghost.style.background = `linear-gradient(${bc}, ${bc}), var(--hvbg)`;
      Object.assign(ghost.style, { left: "0px", top: "0px", width: r.width + "px", height: r.height + "px", rotate: "0deg", transform: `translate(${r.left}px, ${r.top}px)` });
      this._root.appendChild(ghost);
      ghost.animate([{ transform: `translate(${r.left}px, ${r.top}px) scale(1)` }, { transform: `translate(${lx - gx}px, ${ly - gy}px) scale(1.05)` }], { duration: 180, easing: SPRING });
      follow();
      b.classList.remove("lift");
      b.classList.add("slot");
    };
    const reorder = () => {
      if (Date.now() < lock) return;
      const tiles = [...grid.querySelectorAll(".t[data-e]")];
      const over = tiles.find((t) => {
        if (t === b) return false;
        const r = t.getBoundingClientRect();
        return Math.abs(lx - (r.left + r.width / 2)) < r.width * 0.38 && Math.abs(ly - (r.top + r.height / 2)) < r.height * 0.45;
      });
      if (!over) return;
      const from = tiles.indexOf(b), to = tiles.indexOf(over);
      const before = new Map(tiles.map((t) => [t, t.getBoundingClientRect()]));
      grid.insertBefore(b, to > from ? over.nextSibling : over);
      tiles.forEach((t) => {
        const a = before.get(t), z = t.getBoundingClientRect();
        if (Math.abs(a.left - z.left) < 0.5 && Math.abs(a.top - z.top) < 0.5) return;
        t.getAnimations().forEach((x) => { if (x.effect && x.effect.getKeyframes().some((k) => k.translate)) x.cancel(); });
        t.animate([{ translate: `${a.left - z.left}px ${a.top - z.top}px` }, { translate: "0 0" }], { duration: 300, easing: SPRING });
      });
      lock = Date.now() + 160;
    };
    const move = (e) => {
      if (e.pointerId !== id) return;
      lx = e.clientX; ly = e.clientY;
      if (!armed) { if (Math.hypot(lx - sx, ly - sy) > 8) clearTimeout(hold); return; }
      if (!drag) { if (Math.hypot(lx - sx, ly - sy) < 5 || !own) return; clearTimeout(menuT); start(); }
      e.preventDefault();
      follow();
      reorder();
    };
    const up = (e) => {
      if (e.pointerId !== id) return;
      const tap = !drag && Math.hypot(e.clientX - sx, e.clientY - sy) < 8;
      finish(e.type === "pointerup");
      if (tap && e.type === "pointerup" && this._edit) this._edSelect(b);
    };
    const unbind = () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      document.removeEventListener("touchmove", block, { capture: true });
    };
    const finish = (commit) => {
      clearTimeout(hold); clearTimeout(menuT);
      unbind();
      b.classList.remove("lift");
      const was = drag, g = ghost;
      armed = drag = false; id = null; ghost = null;
      if (!was) return;
      this._edDragging = false;
      const r = b.getBoundingClientRect();
      const land = () => { g.remove(); b.classList.remove("slot"); };
      g.animate([{ transform: g.style.transform }, { transform: `translate(${r.left}px, ${r.top}px) scale(1)` }], { duration: 320, easing: SPRING, fill: "forwards" }).finished.then(land, land);
      if (commit) this._edCommitOrder(grid);
    };
    let kind = "";
    b.addEventListener("contextmenu", (e) => {
      if (!this._edit) return;
      e.preventDefault();
      if (kind !== "mouse" || this._root.querySelector(".hlift")) return;
      if (id !== null) finish(false);
      this._held = true;
      this._holdMenu(b);
    });
    b.addEventListener("pointerdown", (e) => {
      kind = e.pointerType;
      if (!this._edit || e.button > 0 || id !== null) return;
      sx = lx = e.clientX; sy = ly = e.clientY; id = e.pointerId; drag = false;
      const m = this._edTileFor(b); own = !!(m && m.own);
      const r = b.getBoundingClientRect(); gx = e.clientX - r.left; gy = e.clientY - r.top;
      armed = e.pointerType === "mouse";
      if (armed) e.preventDefault();
      if (armed && own) menuT = setTimeout(() => { if (drag || id === null) return; finish(false); this._held = true; this._holdMenu(b); }, 500);
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", up, true);
      if (!armed && own) {
        document.addEventListener("touchmove", block, { capture: true, passive: false });
        hold = setTimeout(() => {
          armed = true; b.classList.add("lift");
          menuT = setTimeout(() => { if (drag || id === null) return; finish(false); this._held = true; this._holdMenu(b); }, 360);
        }, 220);
      }
    });
  }

  _sbStudio(i) {
    const s = this._studio, r = this._layout.rooms[i];
    return s && s._state && r ? s._state.compact.rooms.find((x) => x.path === r.id) || null : null;
  }

  _wireSide() {
    if (!this._edit) return;
    const side = this._root.querySelector(".side");
    const hp = side.querySelector(".hp");
    if (hp) hp.onclick = (e) => { e.stopPropagation(); this._sbAdd(); };
    side.querySelectorAll("button[data-room]").forEach((b) => {
      const i = +b.dataset.room, rd = b.querySelector(".rd");
      if (rd) {
        rd.onclick = (e) => { e.stopPropagation(); e.preventDefault(); this._sbMenu(rd, i); };
        rd.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); this._sbMenu(rd, i); } };
        rd.onpointerdown = (e) => e.stopPropagation();
      }
      b.ondblclick = (e) => { e.preventDefault(); this._sbRename(i); };
      this._sbDrag(b, i);
    });
  }

  _sbAdd() {
    const s = this._studio;
    if (!s || !this._edReady) return;
    const names = new Set(s._state.compact.rooms.map((r) => r.name));
    const base = T("native.new_room", "New Room");
    let name = base, n = 2;
    while (names.has(name)) name = base + " " + n++;
    const room = s._embedAddRoom(name);
    this._edPreview(true);
    const i = this._layout.rooms.findIndex((r) => r.id === room.path);
    if (i < 0) return;
    this._go("room", i);
    requestAnimationFrame(() => {
      const row = this._root.querySelector(`.side button[data-room="${i}"]`);
      if (row && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) row.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.9,.3,1)" });
      this._sbRename(i);
    });
  }

  _sbRename(i) {
    const s = this._studio, sr = this._sbStudio(i), side = this._root.querySelector(".side"), b = side && side.querySelector(`button[data-room="${i}"]`);
    if (!s || !sr || !b || side.querySelector(".ren")) return;
    const sp = b.querySelector(".rn"), r = sp.getBoundingClientRect(), br = b.getBoundingClientRect();
    const inp = document.createElement("input");
    inp.className = "ren";
    inp.value = sr.name || "";
    inp.setAttribute("aria-label", T("native.room_name", "Room Name"));
    inp.spellcheck = false;
    const f = getComputedStyle(sp);
    Object.assign(inp.style, { left: r.left - 9 + "px", top: br.top + (br.height - 32) / 2 + "px", width: Math.max(120, br.right - r.left - 44) + "px", fontFamily: f.fontFamily, fontSize: f.fontSize, fontWeight: f.fontWeight, letterSpacing: f.letterSpacing, lineHeight: "normal" });
    this._root.appendChild(inp);
    b.classList.add("renaming");
    inp.focus();
    inp.select();
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      const v = inp.value.trim();
      inp.remove();
      b.classList.remove("renaming");
      if (save && v && v !== sr.name) { s._embedRenameRoom(sr, v); this._edPreview(true); }
    };
    inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); finish(true); } else if (e.key === "Escape") { e.preventDefault(); finish(false); } };
    inp.onblur = () => finish(true);
  }

  _popAt(anchor, html, cls) {
    const R = this._root;
    R.querySelectorAll(".mnu.pop2").forEach((n) => n._close && n._close());
    const m = document.createElement("div");
    m.className = "mnu pop2 " + (cls || "") + (document.documentElement.classList.contains("hemma-hv") ? " flat" : "");
    m.innerHTML = html;
    R.appendChild(m);
    const a = anchor.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    const pane = this._studio && anchor.getRootNode() === this._studio.shadowRoot && anchor.closest(".card");
    m.style.left = Math.max(8, Math.min(innerWidth - w - 8, pane ? pane.getBoundingClientRect().left : a.right - w + 8)) + "px";
    m.style.top = (a.bottom + 6 + h < innerHeight - 8 ? a.bottom + 6 : Math.max(8, a.top - h - 6)) + "px";
    if (pane) m.classList.add("inpane");
    anchor.classList.add("open");
    let done = false;
    const close = (after) => {
      if (done) return;
      done = true;
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("keydown", key, true);
      anchor.classList.remove("open");
      m.style.pointerEvents = "none";
      const fin = () => { m.remove(); if (after) after(); };
      m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" }).finished.then(fin, fin);
    };
    const away = (e) => { if (!e.composedPath().includes(m) && !e.composedPath().includes(anchor)) close(); };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    m._close = close;
    setTimeout(() => { document.addEventListener("pointerdown", away, true); document.addEventListener("keydown", key, true); }, 0);
    return m;
  }

  _sbMenu(anchor, i) {
    const P = (d) => `<span class="mi"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
    const m = this._popAt(anchor, `<button type="button" data-a="ren">${P('<path d="M3 15l1-4 8-8 3 3-8 8z"/>')}<span>${esc(T("native.rename", "Rename"))}</span></button><button type="button" data-a="icon">${P('<rect x="2.5" y="2.5" width="5.5" height="5.5" rx="1.4"/><rect x="10" y="2.5" width="5.5" height="5.5" rx="1.4"/><rect x="2.5" y="10" width="5.5" height="5.5" rx="1.4"/><rect x="10" y="10" width="5.5" height="5.5" rx="1.4"/>')}<span>${esc(T("native.change_icon", "Change Icon"))}</span></button><hr><button type="button" data-a="del" class="red">${P('<path d="M3 5h12M7 5V3h4v2M5 5l1 10h6l1-10"/>')}<span>${esc(T("native.delete_room", "Delete Room"))}</span></button>`);
    m.querySelector('[data-a="ren"]').onclick = () => m._close(() => this._sbRename(i));
    m.querySelector('[data-a="icon"]').onclick = () => m._close(() => this._sbIcon(anchor, i));
    m.querySelector('[data-a="del"]').onclick = () => m._close(() => this._sbDelete(i));
  }

  _sbIcon(anchor, i) {
    this._roomIconPop(anchor, this._sbStudio(i));
  }

  _roomIconPop(anchor, sr, after) {
    const s = this._studio;
    if (!s || !sr) return;
    const info = s._embedRoomIcons(sr);
    this._iconPop(anchor, { name: sr.name, on: info.chosen || "", list: [{ id: "", icon: info.auto, label: T("native.automatic", "Automatic") }].concat(info.choices),
      pick: (id) => { s._embedSetRoomIcon(sr, id); this._edPreview(true); if (after) after(); } });
  }

  _iconPop(anchor, o) {
    const url = (g) => (window.hemmaIconUrl ? window.hemmaIconUrl(g) : "");
    const m = this._popAt(anchor, `<b class="pt">${esc(o.name ? T("native.room_icon_title", "Icon for {name}", { name: o.name }) : T("native.choose_icon", "Choose Icon"))}</b><div class="icg">${o.list.map((c) => `<button type="button" class="ic2${o.on === c.id ? " on" : ""}" data-id="${esc(c.id)}" title="${esc(c.label)}" aria-label="${esc(c.label)}"><i style="--g:url('${url(c.icon || c.id)}')"></i></button>`).join("")}</div>`, "ricp");
    if (this._studio && this._studio.classList.contains("is-light")) m.classList.add("lit");
    m.querySelectorAll(".ic2").forEach((b) => { b.onclick = () => m._close(() => o.pick(b.dataset.id)); });
  }

  async _sbDelete(i) {
    const s = this._studio, sr = this._sbStudio(i);
    if (!s || !sr) return;
    const ok = await this._alert({ title: T("native.delete_room_q", "Delete “{name}”?", { name: sr.name }), message: T("native.delete_room_msg", "Its tiles and settings go with it when you save. Undo brings it back."), ok: T("native.delete", "Delete"), destructive: true });
    if (!ok || this._studio !== s) return;
    const row = this._root.querySelector(`.side button[data-room="${i}"]`);
    if (row && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      row.style.overflow = "hidden";
      await row.animate([{ opacity: 1, height: row.offsetHeight + "px" }, { opacity: 0, height: "0px", marginTop: "0px", marginBottom: "0px" }], { duration: 260, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" }).finished.catch(() => {});
    }
    const wasHere = this._page === "room" && this._room === i;
    s._embedDeleteRoom(sr);
    if (wasHere) { this._page = "home"; history.replaceState(null, "", "/hemma/home"); }
    this._edPreview(true);
  }

  _sbDrag(b, i) {
    let sy = 0, gy = 0, id = null, armed = false, drag = false, hold = 0, lock = 0, ghost = null, ly = 0;
    const side = b.parentNode, SPRING = "cubic-bezier(.32,.72,0,1)";
    const rows = () => [...side.querySelectorAll("button[data-room]")];
    const block = (e) => { if (armed) e.preventDefault(); };
    const follow = () => { if (ghost) ghost.style.transform = `translateY(${ly - gy}px) scale(1.03)`; };
    const move = (e) => {
      if (e.pointerId !== id) return;
      ly = e.clientY;
      if (!armed) { if (Math.abs(ly - sy) > 8) clearTimeout(hold); return; }
      if (!drag) {
        if (Math.abs(ly - sy) < 5) return;
        drag = true;
        const r = b.getBoundingClientRect();
        ghost = b.cloneNode(true);
        ghost.classList.add("sghost");
        ghost.classList.remove("on");
        Object.assign(ghost.style, { left: r.left + "px", top: "0px", width: r.width + "px", transform: `translateY(${r.top}px)` });
        this._root.appendChild(ghost);
        b.classList.add("slot");
      }
      e.preventDefault();
      follow();
      if (Date.now() < lock) return;
      const list = rows(), over = list.find((t) => { if (t === b) return false; const r = t.getBoundingClientRect(); return Math.abs(ly - (r.top + r.height / 2)) < r.height * 0.4; });
      if (!over) return;
      const before = new Map(list.map((t) => [t, t.getBoundingClientRect().top]));
      side.insertBefore(b, list.indexOf(over) > list.indexOf(b) ? over.nextSibling : over);
      list.forEach((t) => { const d = before.get(t) - t.getBoundingClientRect().top; if (Math.abs(d) > 0.5) t.animate([{ translate: `0 ${d}px` }, { translate: "0 0" }], { duration: 260, easing: SPRING }); });
      lock = Date.now() + 150;
    };
    const up = (e) => {
      if (e.pointerId !== id) return;
      clearTimeout(hold);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      document.removeEventListener("touchmove", block, { capture: true });
      id = null; armed = false;
      if (!drag) return;
      drag = false;
      this._sbDragged = true;
      setTimeout(() => { this._sbDragged = false; }, 300);
      const g = ghost; ghost = null;
      const r = b.getBoundingClientRect();
      const land = () => { g.remove(); b.classList.remove("slot"); };
      g.animate([{ transform: g.style.transform }, { transform: `translateY(${r.top}px)` }], { duration: 280, easing: SPRING, fill: "forwards" }).finished.then(land, land);
      const s = this._studio, sr = this._sbStudio(i);
      if (!s || !sr) return;
      const list = rows(), next = list[list.indexOf(b) + 1];
      const beforeRoom = next ? this._sbStudio(+next.dataset.room) : null;
      setTimeout(() => { s._embedMoveRoom(sr, beforeRoom); this._edPreview(true); }, 300);
    };
    b.addEventListener("pointerdown", (e) => {
      if (!this._edit || this._floored || e.button > 0 || e.target.closest(".rd") || id !== null) return;
      sy = ly = e.clientY; id = e.pointerId; drag = false;
      gy = e.clientY - b.getBoundingClientRect().top;
      armed = e.pointerType === "mouse";
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", up, true);
      if (!armed) { document.addEventListener("touchmove", block, { capture: true, passive: false }); hold = setTimeout(() => { armed = true; }, 220); }
    });
  }

  _edCommitOrder(grid) {
    const s = this._studio, room = this._edRoomFor(grid.dataset.k);
    if (!s || !room) return;
    const ids = [...grid.querySelectorAll(".t[data-e]")].map((n) => n.dataset.e);
    const moved = ids.map((e) => room.tiles.find((t) => t && t.entity === e)).filter(Boolean);
    const slots = moved.map((t) => room.tiles.indexOf(t)).sort((a, b) => a - b);
    const next = room.tiles.slice();
    slots.forEach((at, i) => { next[at] = moved[i]; });
    if (next.every((t, i) => t === room.tiles[i])) return;
    room.tiles.splice(0, room.tiles.length, ...next);
    s._markDirty();
    try { s._renderForm(); } catch (e) {}
  }

  _rowCat(c) {
    const d = c.V && c.V.mobile_filter_category;
    if (d !== null && d !== undefined) return d;
    const map = window.HEMMA_FILTER_CATEGORIES || {};
    for (const n of c.tpl || []) {
      if (!Object.prototype.hasOwnProperty.call(map, n)) continue;
      return map[n] !== "by_entity" ? map[n] : window.hemmaEntityCategory ? window.hemmaEntityCategory(c.entity) : null;
    }
    return null;
  }

  _expand(rowName, list) {
    if (!window.hemmaExpandLights) return list;
    return window.hemmaExpandLights(this._hass.states, rowName, list.map((c) => ({ type: "custom:button-card", template: c.tpl, entity: c.entity, name: c.name || undefined, variables: c.V, hemma_id: c.id })))
      .map((x) => Object.assign({ tpl: [].concat(x.template || []), entity: x.entity, name: typeof x.name === "string" && x.name.indexOf("[[[") < 0 ? x.name : "", V: x.variables || {} }, x.hemma_id ? { id: x.hemma_id } : {}));
  }

  _roomBody(room) {
    return (this._edit || !this._roomCams(room) ? "" : `<div class="onp rcam${this._host.classList.contains("ph") ? " pcam" : ""}"><div class="ocg">${this._camHead()}<div class="ocam"></div></div></div>`) + this._roomBody2(room);
  }

  _roomBody2(room) {
    const RM = window.hemmaRooms, mine = RM && RM.ready() ? RM.room(room.id) || RM.room(room.name) : null;
    const row = (this._rows || []).find((r) => !r.fav && (mine ? RM.room(r.name) === mine : String(r.name).trim().toLowerCase() === String(room.name).trim().toLowerCase()));
    if (row) {
      this._cards = [];
      const ORDER = [["climate", "Climate"], ["lights", "Lights"], ["media", "Media"], ["security", "Security"], ["energy", "Energy"], ["presence", "People"], ["other", "Other"]];
      const known = new Set(ORDER.map(([k]) => k));
      const sec = (c) => { const k = this._rowCat(c); return known.has(k) && k !== "other" ? k : "other"; };
      const lights = row.cards.filter((c) => sec(c) === "lights"), rest = row.cards.filter((c) => sec(c) !== "lights");
      const cards = this._expand(row.name, lights).concat(rest);
      const secs = ORDER.map(([k, en]) => {
        const list = cards.filter((c) => sec(c) === k);
        if (!list.length) return "";
        return `<h3>${esc(T("filter." + k, en))}</h3>${this._grid("room|" + row.name + "|" + k, list, true)}`;
      }).join("");
      return this._scenesHtml(room.name) + (secs || (this._edit ? this._grid("room|" + row.name + "|", [], true) : ""));
    }
    const shown = (room.tiles || []).filter((t) => !t.hidden);
    if (this._edit) { this._cards = []; return this._grid("room|" + room.name + "|", shown.map((t) => ({ tpl: [], entity: t.entity, name: t.name || "", V: {} })), true); }
    return SECTIONS.map(([key, label]) => {
      const list = shown.filter((t) => this._sectionOf(t.entity) === key);
      if (key === "security" && ((room.sensors || {}).cameras || []).some((c) => this._hass.states[c])) list.push({ entity: "__cameras" });
      return list.length ? `<h3>${esc(categoryLabel(key, label))}</h3><div class="grid">${this._litFirst(list).map((t) => this._tileHtml(t, room)).join("")}</div>` : "";
    }).join("");
  }

  _homeParts() {
    const ph = this._host.classList.contains("ph"), np = this._npHtml(this._npList(), true, true), cam = !this._focusOn() && this._camSet();
    const camHead = this._camHead();
    const npc = cam && !ph ? `<div class="onp">${np ? `<div class="ong">${np}</div>` : ""}<div class="ocg">${camHead}<div class="ocam"></div></div></div>` : np;
    const chev = CHEV, out = [{ key: "np", label: T("now_playing.title", "Now Playing"), html: npc }].concat(cam && ph ? [{ key: "cameras", label: T("cameras.title", "Cameras"), html: `<div class="onp pcam">${camHead}<div class="ocam"></div></div>` }] : []).concat([{ key: "scenes", label: T("nav.scenes", "Scenes"), html: this._scenesHtml() }]);
    this._cards = [];
    if (this._rows && this._rows.length) this._rows.forEach((row) => {
      if (this._favEmpty(row)) return;
      const at = this._layout.rooms.findIndex((r) => String(r.name).toLowerCase() === String(row.name).toLowerCase());
      out.push({ key: row.fav ? "fav" : "room:" + row.name, label: row.fav ? T("nav.favorites", "Favorites") : row.name, html: `<h3${at >= 0 ? ` class="lk" data-room="${at}"` : ""}>${esc(row.fav ? T("nav.favorites", row.name || "Favorites") : row.name)}${at >= 0 ? `<i style="--i:${chev}"></i>` : ""}</h3>${this._grid("home|" + row.name, row.cards, true)}` });
    });
    else this._layout.rooms.forEach((room, i) => {
      const list = this._litFirst((room.tiles || []).filter((t) => !t.hidden));
      out.push({ key: "room:" + room.name, label: room.name, html: list.length ? `<h3 class="lk" data-room="${i}">${esc(room.name)}<i style="--i:${chev}"></i></h3><div class="grid">${list.map((t) => this._tileHtml(t, room)).join("")}</div>` : "" });
    });
    const ord = (this._dashV || {}).phone_section_order;
    if (Array.isArray(ord) && ord.length) {
      const ix = (k) => { const i = ord.indexOf(k); if (i < 0 && k === "cameras" && ord.includes("np")) return ord.indexOf("np") + 0.5; return i < 0 ? 1e3 : i; };
      out.forEach((p, i) => { p.i = i; });
      out.sort((a, b) => ix(a.key) - ix(b.key) || a.i - b.i);
    }
    return out;
  }

  _homeOrdered() {
    return this._homeParts().map((p) => p.html).join("");
  }

  _reorderSheet() {
    const R = this._root, parts = this._homeParts().filter((p) => p.key !== "scenes" || this._scenes(null).length);
    this._tileSheetClose(true);
    const dim = document.createElement("div"), sh = document.createElement("div");
    dim.className = "tshd"; sh.className = "tsh rsh"; sh.setAttribute("role", "dialog");
    const GR = '<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M1 1.5h20M1 7h20M1 12.5h20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    sh.innerHTML = `<div class="tsh-h"><button type="button" class="rsx" aria-label="${esc(T("native.cancel", "Cancel"))}"><i class="sfx" aria-hidden="true"></i></button><b class="tsh-t">${esc(T("native.reorder_sections", "Reorder Sections"))}</b><button type="button" class="rsok" aria-label="${esc(T("native.done", "Done"))}"><i class="sfc" aria-hidden="true"></i></button></div><div class="tsb"><div class="tgp rsl">${parts.map((p) => `<div class="tr rsr" data-k="${esc(p.key)}"><span>${esc(p.label)}</span><i class="rsg">${GR}</i></div>`).join("")}</div></div>`;
    R.appendChild(dim); R.appendChild(sh);
    requestAnimationFrame(() => requestAnimationFrame(() => { dim.classList.add("in"); sh.classList.add("in"); }));
    const close = () => { sh.classList.remove("in"); dim.classList.remove("in"); setTimeout(() => { sh.remove(); dim.remove(); }, 460); };
    const list = sh.querySelector(".rsl");
    list.querySelectorAll(".rsg").forEach((g) => g.addEventListener("pointerdown", (e) => {
      const row = g.closest(".rsr"), rows = [...list.children], h = row.getBoundingClientRect().height, y0 = e.clientY;
      let idx = rows.indexOf(row), to = idx;
      e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (x) {}
      row.classList.add("drag");
      const move = (ev) => {
        const dy = ev.clientY - y0; row.style.transform = `translateY(${dy}px)`;
        to = Math.max(0, Math.min(rows.length - 1, idx + Math.round(dy / h)));
        rows.forEach((r, i) => { if (r === row) return; const shift = idx < to && i > idx && i <= to ? -h : idx > to && i < idx && i >= to ? h : 0; r.style.transform = shift ? `translateY(${shift}px)` : ""; });
      };
      const up = () => {
        g.removeEventListener("pointermove", move); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up);
        rows.forEach((r) => { r.style.transition = "none"; r.style.transform = ""; });
        row.classList.remove("drag");
        const ref = to > idx ? rows[to].nextSibling : rows[to];
        if (to !== idx) { list.insertBefore(row, ref); try { window.dispatchEvent(new CustomEvent("haptic", { detail: "light" })); } catch (x) {} }
        requestAnimationFrame(() => rows.forEach((r) => { r.style.transition = ""; }));
      };
      g.addEventListener("pointermove", move); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
    }));
    sh.querySelector(".rsx").onclick = close; dim.onclick = close;
    sh.querySelector(".rsok").onclick = async () => {
      const order = [...list.children].map((r) => r.dataset.k);
      close();
      if (this._quick || this._edit) return;
      this._quick = true;
      const st = await this._quickStudio();
      if (!st) { this._quick = false; return; }
      st._state.compact.rooms.forEach((r) => { r.variables = Object.assign({}, r.variables || {}, { phone_section_order: order }); });
      st._markDirty();
      if (this._dashV) this._dashV.phone_section_order = order;
      this._quickEnd();
    };
  }

  _timerIds() {
    if (!this._layout) return null;
    const out = new Set(), tm = (id) => String(id || "").indexOf("timer.") === 0, on = (c) => { const v = (c.V || {}).enabled; return v !== false && v !== "false"; };
    this._layout.rooms.forEach((r) => (r.tiles || []).forEach((t) => { if (t && !t.hidden && tm(t.entity)) out.add(t.entity); }));
    (this._rows || []).forEach((row) => (row.cards || []).forEach((c) => { if (c && tm(c.entity) && on(c)) out.add(c.entity); }));
    return out;
  }

  _favEmpty(row) {
    return !!(row && !(this._edit && !this._setm) && !(row.cards || []).some((c) => { const v = (c.V || {}).enabled; return v !== false && v !== "false"; }));
  }

  _homeBody() {
    const chev = CHEV;
    if (this._rows && this._rows.length) {
      this._cards = [];
      return this._rows.map((row) => {
        if (this._favEmpty(row)) return "";
        const at = this._layout.rooms.findIndex((r) => String(r.name).toLowerCase() === String(row.name).toLowerCase());
        return `<h3${at >= 0 ? ` class="lk" data-room="${at}"` : ""}>${esc(row.fav ? T("nav.favorites", row.name || "Favorites") : row.name)}${at >= 0 ? `<i style="--i:${chev}"></i>` : ""}</h3>${this._grid("home|" + row.name, row.cards, true)}`;
      }).join("");
    }
    return this._layout.rooms.map((room, i) => {
      const list = this._litFirst((room.tiles || []).filter((t) => !t.hidden));
      if (!list.length) return "";
      return `<h3 class="lk" data-room="${i}">${esc(room.name)}<i style="--i:${chev}"></i></h3><div class="grid">${list.map((t) => this._tileHtml(t, room)).join("")}</div>`;
    }).join("");
  }

  _catBody(k) {
    const S = this._hass.states;
    if (k === "people") {
      const V = this._chipV || {}, ids = Object.keys(S).filter((id) => id.indexOf("person.") === 0);
      const pick = [1, 2, 3, 4].map((n) => V["presence_entity_" + n]).filter(Boolean);
      const list = (pick.length ? pick : ids).filter((id) => S[id]).map((entity) => ({ entity }));
      return list.length ? `<div class="grid" style="margin-top:28px">${list.map((t) => this._tileHtml(t, { name: "" })).join("")}</div>` : "";
    }
    if (!this._rows || !this._rows.length) return "";
    const cat = (c) => this._rowCat(c);
    this._cards = [];
    const ph = this._host.classList.contains("ph");
    const grid = (name, l) => this._grid("cat|" + k + "|" + name, l, ph);
    let out = "";
    const fav = this._rows.find((r) => r.fav);
    const favs = fav && k !== "lights" ? fav.cards.filter((c) => cat(c) === k) : [];
    if (favs.length) out += `<h3>${esc(T("mobile.favorites", "Favorites"))}</h3>${grid("Favorites", favs)}`;
    if (k === "media") out = this._npHtml(this._npList()) + out;
    if (k === "security" && this._pageCams()) out = `<div class="onp${ph ? " pcam" : ""}">${ph ? this._camHead() : `<div class="ocg">${this._camHead()}`}<div class="ocam"></div></div>${ph ? "" : "</div>"}` + out;
    if (k === "energy" && customElements.get("hemma-energy-card")) out += `<h3>${esc(T("nav.energy_devices", "Devices"))}</h3><div class="encard"></div>`;
    this._rows.forEach((row) => {
      if (row.fav) return;
      let list = row.cards.filter((c) => cat(c) === k);
      if (k === "lights") list = this._expand(row.name, list);
      if (list.length) out += `<h3>${esc(row.name)}</h3>${grid(row.name, list)}`;
    });
    return out;
  }

  _npList(room) {
    if (!this._npV && !this._npVTried) { this._npVTried = true; try { const c = JSON.parse(localStorage.getItem("hemma_native_npv") || "null"); if (c && typeof c === "object") this._npV = c; } catch (e) {} }
    if (this._npV && window.hemmaNPVars !== this._npV) { window.hemmaNPVars = this._npV; try { if (window._hemmaHV && window._hemmaHV.poke) window._hemmaHV.poke(); } catch (e) {} }
    if (this._npV && window._hemmaNPView) { let v = []; try { v = (window._hemmaNPView(this._hass.states, this._npV) || []).filter(Boolean); } catch (e) {} return (room ? v.filter((r) => this._npInRoom(r, room)) : v).slice(0, 12); }
    if (!window._hemmaNPSources) return [];
    const V = Object.assign({}, this._chipV || {});
    Object.keys(V).forEach((k) => { const m = /^(media_player|plex_stream|psn)_(\d+)$/.exec(k); if (m && V[k]) V[`show_${m[1] === "plex_stream" ? "plex" : m[1]}_${m[2]}`] = true; });
    if (!window.hemmaNPVars || window.hemmaNPVars._native) { V._native = true; window.hemmaNPVars = V; }
    let l = [];
    try { l = window._hemmaNPSources(this._hass.states, V) || []; } catch (e) {}
    l = l.filter((r) => r && r.entity && (r.playing || r.state === "paused"));
    if (room) l = l.filter((r) => this._npInRoom(r, room));
    return l.slice(0, 12);
  }

  _npInRoom(r, room) {
    const S = this._hass.states, E = this._hass.entities || {}, D = this._hass.devices || {};
    if (!room._npIds) { const ids = new Set(); JSON.stringify(room.tiles || room.cards || [], (k, v) => { if (typeof v === "string" && /^media_player\./.test(v)) ids.add(v); return v; }); room._npIds = ids; }
    const ids = room._npIds, area = (id) => { const e = E[id]; return e && (e.area_id || (D[e.device_id] || {}).area_id); };
    if (ids.has(r.entity) || (room.area && area(r.entity) === room.area)) return true;
    if (r.kind !== "activity") return false;
    const t = String(r.title || "").trim().toLowerCase();
    return !!t && Object.keys(S).some((id) => /^media_player\./.test(id) && S[id].state === "playing" && (ids.has(id) || (room.area && area(id) === room.area)) && String((S[id].attributes || {}).media_title || "").trim().toLowerCase() === t);
  }

  _npArtKey(r) {
    return String((r && r.art) || "").replace(/([?&])token=[^&]*&?/, "$1").replace(/[?&]$/, "") + "|" + ((r && r.title) || "");
  }

  _npOk(c) {
    const D = (this._npDec = this._npDec || new Set()), a = c.querySelector(".art"), m = a && /url\((['"]?)(.*?)\1\)/.exec(a.style.backgroundImage || ""), u = m && m[2];
    if (!u || /^\//.test(u) || u.indexOf(location.origin + "/") === 0) return !c.dataset.art;
    if (!D.has(u)) { D.add(u); const im = new Image(); im.src = u; im.decode().then(() => D.add(u + "#ok"), () => D.add(u + "#ok")); return false; }
    if (!D.has(u + "#ok")) return false;
    if (c.closest(".fnp.fsec") && !c.classList.contains("hasface")) return false;
    return !!c.style.getPropertyValue("--np1");
  }

  _npReady(cap) {
    const t0 = Date.now(), want = () => { try { return this._npList().length > 0; } catch (e) { return false; } };
    return new Promise((done) => { const tick = () => { const cs = [...this._root.querySelectorAll(".np")]; if (Date.now() - t0 > cap || ((cs.length || !want()) && cs.every((c) => this._npOk(c) && !c.classList.contains("npw")))) done(); else setTimeout(tick, 30); }; tick(); });
  }

  _npWait(c) {
    if (c._npw0) return;
    c._npw0 = 1;
    if ((this._npArtPrev && this._npArtPrev.has(c.dataset.np)) || this._npOk(c)) return;
    c.classList.add("npw");
    const t0 = Date.now(), tick = () => {
      if (!c.isConnected) return;
      if (Date.now() - t0 < 4000 && !this._npOk(c)) { setTimeout(tick, 40); return; }
      if (!this._host.classList.contains("nboot")) c.classList.add("npr");
      c.classList.remove("npw");
      setTimeout(() => c.classList.remove("npr"), 450);
    };
    setTimeout(tick, 40);
  }

  _npArtUrl(r) {
    let u = String(r.art || "");
    if (!u) return "";
    const S = this._hass.states, m = /\/api\/(image_proxy|media_player_proxy)\/([a-z_]+\.[^?/]+)/.exec(u);
    if (m) { const a = (S[m[2]] || {}).attributes || {}, cur = m[1] === "image_proxy" ? a.entity_picture : a.entity_picture_local; if (cur && cur.indexOf("/api/" + m[1] + "/") >= 0) u = cur; }
    if (!/^\//.test(u) && u.indexOf(location.origin + "/") !== 0) { const loc = ((S[r.entity] || {}).attributes || {}).entity_picture_local; if (loc && loc.charAt(0) === "/") u = loc; else return u; }
    const k = this._npArtKey(r), M = (this._npBlob = this._npBlob || new Map());
    if (M.has(k)) return M.get(k) || u;
    M.set(k, "");
    fetch(u, { credentials: "same-origin" }).then((x) => (x.ok ? x.blob() : null)).then((b) => {
      if (!b || !b.size) { M.delete(k); return; }
      const raw = URL.createObjectURL(b);
      const put = (bu) => {
        if (M.get(k) !== "") return;
        M.set(k, bu);
        if (M.size > 16) { const [ok, ov] = M.entries().next().value; M.delete(ok); if (ov) setTimeout(() => URL.revokeObjectURL(ov), 60000); }
        this._root.querySelectorAll(`.np[data-np="${window.CSS.escape(r.entity)}"]`).forEach((c) => { c.style.setProperty("--npa", `url('${bu}')`); const a = c.querySelector(".art"); if (a) a.style.backgroundImage = `url('${bu}')`; });
      };
      if (window.hemmaArtClean) window.hemmaArtClean(raw, u).then(put); else put(raw);
    }, () => M.delete(k));
    return u;
  }

  _npHtml(list, one, tag) {
    if (!list.length) return "";
    const cap = one === true ? 1 : typeof one === "number" ? one : 0;
    const more = cap > 0 && list.length > cap, extra = list.length - cap;
    if (cap) list = list.slice(0, cap);
    const title = esc(T("now_playing.title", "Now Playing"));
    const head = more && tag ? `<h3 class="nph lk" data-npcat><span>${title}</span><span class="npm">${NAVU}<b>+${extra}</b></span></h3>` : more ? `<h3 class="nph lk" data-npcat>${title}<i style="--i:${CHEV}"></i></h3>` : `<h3 class="nph">${title}</h3>`;
    const card = (r) => {
      const sub = (r.kind === "player" ? [r.subtitle] : [r.source, r.subtitle]).map((x) => String(x || "").trim()).filter(Boolean).join(" · ");
      const c = r.controls || {}, ctl = (!r.kind || r.kind === "player") && (c.toggle || c.next || c.prev);
      const art = this._npArtUrl(r);
      const pc = (this._npPrevC && this._npPrevC.get(r.entity)) || this._npTintMem(r.entity), sty = (art ? `--npa:url('${escU(art)}');` : "") + (pc ? `--np1:${pc[0]};--np2:${pc[1]};` : "");
      return `<div class="np" data-np="${esc(r.entity)}" data-kind="${esc(r.kind || "")}"${r.art ? ` data-art="${esc(r.art)}"` : ""}${sty ? ` style="${sty}"` : ""}><span class="art"${art ? ` style="background-image:url('${escU(art)}')"` : ""}></span><div class="meta"><b><i>${esc(r.title || "")}</i></b><span>${sub ? `<i>${esc(sub)}</i>` : ""}</span><div class="trk"><i></i></div></div>`
        + (ctl ? `<div class="ctl">${c.prev ? `<button type="button" data-a="prev" aria-label="${esc(T("media.previous", "Previous"))}">${npg("prev")}</button>` : ""}${c.toggle ? `<button type="button" data-a="toggle" aria-label="${esc(T("media.play", "Play"))}">${npg(r.playing ? "pause" : "play")}</button>` : ""}${c.next ? `<button type="button" data-a="next" aria-label="${esc(T("media.next", "Next"))}">${npg("next")}</button>` : ""}</div>` : "") + `</div>`;
    };
    return head + `<div class="nps">${list.map(card).join("")}</div>`;
  }


  _npGrow() {
    const H = this._host.classList, on = !H.contains("ph") && getComputedStyle(this._host).direction !== "rtl", fo = H.contains("focus");
    const base = H.contains("tab") ? 312 : 352, cap = H.contains("tab") ? 80 : 90;
    this._root.querySelectorAll(fo ? ".fnp .np" : ".main:not(.fx) .np").forEach((c) => {
      if (c.closest(".fnp.fsec")) { c._npW = 0; c.style.removeProperty("width"); return; }
      let want = base;
      if (on && !fo && c.closest(".main:not(.fx)")) {
        const now = c.offsetWidth || base;
        let need = 0;
        c.querySelectorAll(".meta > :is(b, span)").forEach((ln) => { const t = ln.firstElementChild; if (t && ln.clientWidth) need = Math.max(need, t.offsetWidth - (ln.clientWidth + base - now)); });
        if (need > 1) want = base + Math.min(cap, Math.ceil(need) + 2);
      }
      const W = (this._npWs = this._npWs || {}), cur = c._npW || W[c.dataset.np] || base;
      c._npW = W[c.dataset.np] = want;
      if (want === cur) return;
      if (want === base) c.style.removeProperty("width"); else c.style.width = want + "px";
      if (c.isConnected && c.offsetWidth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) c.animate([{ width: cur + "px" }, { width: want + "px" }], { duration: 520, easing: "cubic-bezier(.32,.72,0,1)" });
    });
  }

  _npMq() {
    this._npGrow();
    const S = this._mqSt = this._mqSt || {}, now = Date.now(), seen = {};
    this._root.querySelectorAll(".np .meta > :is(b, span)").forEach((ln) => {
      const t = ln.firstElementChild, c = ln.closest(".np"), box = ln.clientWidth + (c && c._npW && c.offsetWidth ? c._npW - c.offsetWidth : 0);
      if (!t || !box) return;
      const w = t.offsetWidth, dup = t.nextElementSibling, sub = ln.tagName === "SPAN";
      if (w - box > 1) {
        const loop = Math.round(w + 48), dur = Math.max(4, loop / 26 / 0.88), key = (sub ? "s|" : "t|") + t.textContent;
        const k = S[key] && S[key].loop === loop ? S[key] : (S[key] = { loop, t0: now });
        seen[key] = 1;
        if (!ln.classList.contains("mqs")) {
          ln.style.setProperty("--mq", loop + "px");
          ln.style.setProperty("--mqd", dur.toFixed(2) + "s");
          ln.style.setProperty("--mqdl", ((sub ? 1.2 : 0) - (now - k.t0) / 1000).toFixed(2) + "s");
          if (!dup) { const c = t.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.style.marginLeft = "48px"; ln.appendChild(c); }
          ln.classList.add("mqs");
        }
      } else {
        ln.classList.remove("mqs");
        if (dup) dup.remove();
      }
    });
    Object.keys(S).forEach((k) => { if (!seen[k] && now - S[k].t0 > 6e5) delete S[k]; });
  }

  _regColors() {
    const W = window.CSS;
    if (NATIVE_NPC || !W || !W.registerProperty) return;
    NATIVE_NPC = true;
    ["--np1", "--np2"].forEach((name) => { try { W.registerProperty({ name, syntax: "<color>", inherits: true, initialValue: "transparent" }); } catch (e) {} });
    try { W.registerProperty({ name: "--gbc", syntax: "<color>", inherits: true, initialValue: "rgb(93, 106, 110)" }); } catch (e) {}
    ["--gpa", "--gpc", "--gpd"].forEach((name) => { try { W.registerProperty({ name, syntax: "<color>", inherits: true, initialValue: "transparent" }); } catch (e) {} });
  }

  _npXfade(c) {
    this._regColors();
    const art = c.querySelector(".art");
    if (!art) return;
    const m = /url\((['"]?)(.*?)\1\)/.exec(art.style.backgroundImage || ""), url = m ? m[2] : "";
    const P = (this._npArtPrev = this._npArtPrev || new Map()), id = c.dataset.np, prev = P.get(id);
    const meta = c.querySelector(".meta"), MT = (this._npMetaPrev = this._npMetaPrev || new Map()), pm = MT.get(id);
    const txt = meta ? [...meta.querySelectorAll(":scope > b > i:first-child, :scope > span > i:first-child")].map((e) => e.textContent).join("\n") : "";
    const SR = (this._npArtSrc = this._npArtSrc || new Map()), src = c.dataset.art || url, same = SR.get(id) === src;
    if (url) P.set(id, url);
    SR.set(id, src);
    if (meta) MT.set(id, { txt, html: meta.innerHTML });
    if (same || c.classList.contains("npw") || c.closest(".fnp.fsec")) return;
    if (!prev || !url || prev === url || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gm = null, hold = null;
    if (meta && pm && pm.txt !== txt) {
      gm = document.createElement("div");
      gm.className = "meta";
      gm.innerHTML = pm.html;
      gm.querySelectorAll(".mqs").forEach((x) => x.classList.remove("mqs"));
      gm.querySelectorAll(":scope > * > i + i").forEach((x) => x.remove());
      gm.style.cssText = `position:absolute;box-sizing:border-box;left:${meta.offsetLeft}px;top:${meta.offsetTop}px;width:${meta.offsetWidth}px;margin:0;pointer-events:none;z-index:1`;
      c.appendChild(gm);
      meta.style.opacity = "0";
      hold = true;
    }
    const g = document.createElement("span"), cs = getComputedStyle(art), row = !!c.closest(".fnp.fsec"), pz = row && this._fzLast && this._fzLast.get(id);
    g.className = "artx";
    g.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:1";
    const gi = document.createElement("span");
    const ab = cs.position === "absolute";
    gi.style.cssText = `position:absolute;left:${ab ? cs.left : art.offsetLeft + "px"};top:${ab ? cs.top : art.offsetTop + "px"};width:${cs.width};height:${cs.height};box-sizing:${cs.boxSizing};border-radius:${cs.borderRadius};background:url("${prev.replace(/"/g, "%22")}") ${cs.backgroundPosition}/${cs.backgroundSize} no-repeat`;
    g.appendChild(gi);
    if (pz && pz.cv.width) { const w = document.createElement("span"), cv = document.createElement("canvas"); w.className = "fz"; w.style.cssText = pz.css; cv.width = pz.cv.width; cv.height = pz.cv.height; try { cv.getContext("2d").drawImage(pz.cv, 0, 0); } catch (e) {} w.appendChild(cv); g.appendChild(w); }
    c.appendChild(g);
    if (gm && c.closest(".fnp.fsec")) { gm.style.zIndex = "4"; c.appendChild(gm); }
    const im = new Image();
    im.src = url;
    let went = false;
    const go = () => {
      if (went) return;
      went = true;
      const ease = { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" };
      const a = g.animate([{ opacity: 1 }, { opacity: 0 }], ease);
      a.finished.then(() => g.remove(), () => g.remove());
      if (gm) {
        gm.animate([{ opacity: 1 }, { opacity: 0 }], ease).finished.then(() => gm.remove(), () => gm.remove());
        if (hold) meta.style.opacity = "";
        meta.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: "cubic-bezier(.4,0,.2,1)" });
      }
    };
    const dec = im.decode ? im.decode() : Promise.resolve();
    (row && c._fzP ? Promise.all([dec.catch(() => {}), c._fzP]) : dec).then(go, go);
    setTimeout(go, 1500);
  }

  _npArtOf(ent, c) {
    const st = this._hass && this._hass.states[ent], a = (st && st.attributes) || {};
    c = c || (this._root && [...this._root.querySelectorAll(".np")].find((x) => x.dataset.np === ent));
    return a.entity_picture_local || a.entity_picture || (c && c.dataset.art) || "";
  }

  _npTintMem(ent, set) {
    let m = {};
    try { m = JSON.parse(localStorage.getItem("hemma_np_tint2") || "{}") || {}; } catch (e) {}
    const art = this._npArtOf(ent);
    if (set) { m[ent] = [art, set[0], set[1]]; try { localStorage.setItem("hemma_np_tint2", JSON.stringify(m)); } catch (e) {} return set; }
    const v = m[ent];
    return v && art && v[0] === art ? [v[1], v[2]] : null;
  }

  _npCover(c) {
    const art = this._npArtOf(c.dataset.np, c), ae = c.querySelector(":scope > .art");
    if (!art || !ae) return Promise.resolve(null);
    if (c._covK === art && c._covP) return c._covP;
    const m = /url\((['"]?)(.*?)\1\)/.exec(ae.style.backgroundImage || ""), u = m && m[2];
    const same = art.charAt(0) === "/" || art.indexOf(location.origin + "/") === 0;
    if (!u || (same && u.indexOf("blob:") !== 0)) return Promise.resolve(null);
    c._covK = art;
    const im = new Image();
    im.src = u;
    c._covP = im.decode().then(() => im, () => { if (c._covK === art) { c._covK = null; c._covP = null; } return null; });
    return c._covP;
  }

  async _npFace(c) {
    if (!c.closest(".fnp.fsec") || c._faceBusy) return;
    const art = this._npArtOf(c.dataset.np, c), col = c.style.getPropertyValue("--np1").trim();
    if (!art || !col || c._tintDone !== art) return;
    const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), perf = !!(window._hemmaPerf && window._hemmaPerf.on());
    const k = [art, col, w, h, dpr, perf].join("|");
    if (!w || !h || c._faceK === k) return;
    c._faceBusy = true;
    let im = null;
    try { im = await this._npCover(c); } catch (e) {}
    c._faceBusy = false;
    if (!im || !c.isConnected || this._npArtOf(c.dataset.np, c) !== art || c.style.getPropertyValue("--np1").trim() !== col) return;
    c._faceK = k;
    const pic = this._npCompose(im, Math.round(w * dpr), Math.round(h * dpr), col, perf);
    (this._faceMem = this._faceMem || new Map()).set(c.dataset.np, { art, col, pic });
    this._npShow(c, pic);
  }

  _npCompose(im, W, H, col, perf) {
    const mk = (a, b) => { const k = document.createElement("canvas"); k.width = Math.max(1, Math.round(a)); k.height = Math.max(1, Math.round(b)); return k; };
    const ss = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const lin = (g, f) => { for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, f(i / 10)); return g; };
    const nw = im.naturalWidth, nh = im.naturalHeight, ar = W / H, Z = 1.1;
    const sw = (nw / nh > ar ? nh * ar : nw) / Z, sh = (nw / nh > ar ? nh : nw / ar) / Z;
    const out = mk(W, H), x = out.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(im, (nw - sw) / 2, (nh - sh) / 2, sw, sh, 0, 0, W, H);
    if (!perf) {
      const y0 = Math.round(H * 0.55), R = H - y0, fr = mk(W, R), fx = fr.getContext("2d");
      fx.imageSmoothingQuality = "high";
      fx.drawImage(out, 0, y0, W, R, 0, 0, W, R);
      [140, 92, 66, 52].forEach((lw, i) => {
        const sm = mk(lw, lw * H / W), sx2 = sm.getContext("2d");
        sx2.imageSmoothingQuality = "high";
        sx2.drawImage(window.hemmaShrink ? window.hemmaShrink(out, sm.width, sm.height) : out, 0, 0, sm.width, sm.height);
        const lc = mk(W, R), lx = lc.getContext("2d");
        lx.imageSmoothingQuality = "high";
        let g = sm;
        while (g.width * 2 < W) { const n = mk(g.width * 2, g.height * 2), nx = n.getContext("2d"); nx.imageSmoothingQuality = "high"; nx.drawImage(g, 0, 0, n.width, n.height); g = n; }
        lx.drawImage(g, 0, y0 * g.height / H, g.width, R * g.height / H, 0, 0, W, R);
        lx.globalCompositeOperation = "destination-in";
        lx.fillStyle = lin(lx.createLinearGradient(0, 0, 0, R), (t) => `rgba(0,0,0,${Math.max(0, Math.min(1, t * 4 - i)).toFixed(3)})`);
        lx.fillRect(0, 0, W, R);
        fx.drawImage(lc, 0, 0);
      });
      fx.fillStyle = lin(fx.createLinearGradient(0, 0, 0, R), (t) => `rgba(196,196,201,${(0.55 * ss((t - 0.1) / 0.7)).toFixed(3)})`);
      fx.fillRect(0, 0, W, R);
      fx.globalCompositeOperation = "destination-in";
      fx.fillStyle = lin(fx.createLinearGradient(0, 0, 0, R), (t) => `rgba(0,0,0,${ss(t / 0.45).toFixed(3)})`);
      fx.fillRect(0, 0, W, R);
      x.drawImage(fr, 0, y0);
    }
    const m = /rgba?\(([^)]+)\)/.exec(col), rgb = m ? m[1].split(",").slice(0, 3).join(",") : "0,0,0", g = x.createLinearGradient(0, H, 0, 0);
    [[0, 0.88], [0.28, 0.7], [0.5, 0.36], [0.74, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(${rgb},${a})`));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    return out;
  }

  _npShow(c, pic) {
    let f = c.querySelector(":scope > canvas.face");
    const hold = c._xfHold && f;
    if (!f) { f = document.createElement("canvas"); f.className = "face"; c.querySelector(":scope > .art").after(f); }
    c._xfHold = false;
    if (!hold) {
      if (f.width !== pic.width || f.height !== pic.height) { f.width = pic.width; f.height = pic.height; }
      f.getContext("2d").drawImage(pic, 0, 0);
      c.classList.add("hasface");
      return;
    }
    const old = document.createElement("canvas");
    old.width = f.width; old.height = f.height;
    old.getContext("2d").drawImage(f, 0, 0);
    if (f.width !== pic.width || f.height !== pic.height) { f.width = pic.width; f.height = pic.height; }
    const fx = f.getContext("2d"), om = c.querySelector(":scope > .metax"), nm = c.querySelector(":scope > .meta:not(.metax)"), btn = c.querySelector('.ctl [data-a="toggle"]');
    const p0 = parseFloat(c.style.getPropertyValue("--npp")) || 0, D = 520;
    let t0 = 0, fr = 0;
    const step = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / D), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      fx.globalAlpha = 1;
      fx.drawImage(old, 0, 0, f.width, f.height);
      fx.globalAlpha = e;
      fx.drawImage(pic, 0, 0);
      fx.globalAlpha = 1;
      const p1 = c._nppWant != null ? c._nppWant : p0;
      c.style.setProperty("--npp", (p0 + (p1 - p0) * e).toFixed(4));
      if (btn) { const bf = p < 1 ? `blur(${(12 + (++fr % 2) * 0.01).toFixed(2)}px) saturate(1.3)` : ""; btn.style.webkitBackdropFilter = bf; btn.style.backdropFilter = bf; }
      if (om) om.style.opacity = String(1 - e);
      if (nm) nm.style.opacity = p < 1 ? String(e) : "";
      if (p < 1 && f.isConnected) { requestAnimationFrame(step); return; }
      c._nppHold = false;
      if (om) om.remove();
      old.width = old.height = 0;
    };
    requestAnimationFrame(step);
  }

  _npFaceRestore(c) {
    const M = this._faceMem && this._faceMem.get(c.dataset.np);
    if (!M || M.art !== this._npArtOf(c.dataset.np, c) || c.querySelector(":scope > canvas.face")) return;
    c.style.setProperty("--np1", M.col);
    c._tintArt = c._tintDone = M.art;
    this._npShow(c, M.pic);
    const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), perf = !!(window._hemmaPerf && window._hemmaPerf.on());
    c._faceK = [M.art, M.col, w, h, dpr, perf].join("|");
  }

  _npTint(c) {
    const art = this._npArtOf(c.dataset.np, c);
    if (!art || art === c._tintArt || !window.hemmaAlbumColor) return;
    c._tintArt = art;
    const PC = (this._npPrevC = this._npPrevC || new Map()), ae = c.querySelector(".art");
    const retry = () => { if (c._tintArt !== art) return; const n = (c._tintTry = c._tintTry && c._tintTry.art === art ? c._tintTry : { art, n: 0 }); if (++n.n < 6) setTimeout(() => { if (c._tintArt === art) { c._tintArt = null; this._npTint(c); } }, 1500 * n.n); };
    const blob = (n) => new Promise((ok) => { const m = ae && /url\((['"]?)(.*?)\1\)/.exec(ae.style.backgroundImage || ""), u = m && m[2]; if ((u && u.indexOf("blob:") === 0) || n > 30 || !ae || !(art.charAt(0) === "/" || art.indexOf(location.origin + "/") === 0)) ok(u || art); else setTimeout(() => blob(n + 1).then(ok), 50); });
    blob(0).then((src) => window.hemmaAlbumColor(src)).then((v) => {
      if (!Array.isArray(v)) { retry(); return; }
      if (!c.isConnected || c._tintArt !== art) return;
      const c1 = `rgb(${v.join(",")})`, c2 = `rgb(${v.map((x) => Math.round(x * 0.6)).join(",")})`;
      PC.set(c.dataset.np, [c1, c2]);
      this._npTintMem(c.dataset.np, [c1, c2]);
      requestAnimationFrame(() => requestAnimationFrame(() => { if (c._tintArt !== art) return; c.style.setProperty("--np1", c1); c.style.setProperty("--np2", c2); c._tintDone = art; this._npFace(c); }));
    }, retry);
  }

  _npIcon(c) {
    const st = this._hass.states[c.dataset.np];
    if (!st || (st.state !== "playing" && st.state !== "paused")) return;
    const pl = st.state === "playing";
    if (c._pl === pl) return;
    if (c._pl !== undefined) c.querySelectorAll('.ctl [data-a="toggle"]').forEach((b) => { b.innerHTML = npg(pl ? "pause" : "play"); });
    c._pl = pl;
  }

  _npTick() {
    clearInterval(this._npT);
    const cards = [...this._root.querySelectorAll(".np")];
    if (!cards.length) return;
    const step = () => this._root.querySelectorAll(".np").forEach((c) => {
      this._npTint(c);
      if (c.closest(".fnp.fsec")) this._npFace(c);
      const st = this._hass.states[c.dataset.np], a = (st && st.attributes) || {};
      this._npIcon(c);
      const dur = Number(a.media_duration), pos = Number(a.media_position);
      c.classList.toggle("nod", !(dur > 0) || !Number.isFinite(pos));
      if (!(dur > 0) || !Number.isFinite(pos)) { c.querySelector(".trk").style.display = "none"; return; }
      const at = pos + (st.state === "playing" && a.media_position_updated_at ? (Date.now() - Date.parse(a.media_position_updated_at)) / 1000 : 0);
      const pp = Math.min(1, Math.max(0, at / dur));
      c._nppWant = pp;
      if (!c._nppHold) c.style.setProperty("--npp", pp.toFixed(4));
      c.querySelector(".trk").style.display = "";
      c.querySelector(".trk i").style.width = Math.min(100, (at / dur) * 100).toFixed(2) + "%";
    });
    step();
    this._npT = setInterval(step, 1000);
    this._npMq();
    requestAnimationFrame(() => this._npMq());
    if (window.ResizeObserver) {
      if (!this._mqObs) this._mqObs = new ResizeObserver(() => requestAnimationFrame(() => this._npMq()));
      this._mqObs.disconnect();
      cards.forEach((c) => { const m = c.querySelector(".meta"); if (m) this._mqObs.observe(m); });
    }
    if (document.fonts && !this._mqFonts) { this._mqFonts = 1; document.fonts.ready.then(() => this._npMq()); }
    cards.forEach((c) => {
      if (document.documentElement.classList.contains("hv-ink-w")) c.style.setProperty("--npk", "80%");
      if (c.closest(".fnp.fsec")) { this._npFaceRestore(c); this._npFace(c); }
      this._npWait(c);
      this._npXfade(c);
      const PC = (this._npPrevC = this._npPrevC || new Map()), pc = PC.get(c.dataset.np);
      if (pc && !c.style.getPropertyValue("--np1")) { c.style.setProperty("--np1", pc[0]); c.style.setProperty("--np2", pc[1]); }
      this._npTint(c);
      c.querySelectorAll(".ctl button").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); const svc = { prev: "media_previous_track", toggle: "media_play_pause", next: "media_next_track" }[b.dataset.a]; this._hass.callService("media_player", svc, { entity_id: c.dataset.np }); }; });
      c.onclick = () => {
        if (this._edit) {
          const st = this._studio;
          if (st && st._state && st._select) {
            st._sel = null;
            try { st._select({ group: "rooms", key: "Now Playing", label: T("now_playing.title", "Now Playing") }); } catch (e) {}
            if (this._host.classList.contains("pe")) this._phSheet("tile");
          }
          return;
        }
        const r = this._npList().find((x) => x.entity === c.dataset.np);
        if (r && window.hemmaMediaFull && !this._edit && (this._host.classList.contains("ph") || (r.kind && r.kind !== "player") || String(r.entity || "").indexOf("media_player.") !== 0)) { window.hemmaMediaFull.open({ entity: r.entity, kind: r.kind === "player" ? null : (r.kind || null), src: r, name: r.title || "" }, c.querySelector(".art") || c); return; }
        this._tapEl = c; this._tapAt = Date.now();
        this._openPanel(c.dataset.np);
      };
    });
  }

  _wxFit() {
    const R = this._root, wx = R.querySelector(".hdr .wx"), main = R.querySelector(".main:not(.prev)"), h1 = main && main.querySelector(".top h1"), c = this._host.classList;
    if (wx && c.contains("focus") && !c.contains("ph")) {
      wx.style.gap = "";
      wx.querySelectorAll("img, span").forEach((n) => { n.style.translate = n.style.height = n.style.width = ""; });
      this._wxLast = null;
      return;
    }
    if (!wx || !h1 || !h1.firstChild) return;
    const moving = [main, ...main.querySelectorAll(":scope > .top, :scope > .top h1")].flatMap((n) => n.getAnimations()).filter((a) => a.playState !== "finished" && a.effect && a.effect.getComputedTiming().endTime !== Infinity);
    if (moving.length) { Promise.all(moving.map((a) => a.finished.catch(() => {}))).then(() => requestAnimationFrame(() => this._wxFit())); return; }
    const im = wx.querySelector("img"), tb = wx.querySelector("b"), ti = wx.querySelector("em") || tb;
    const met = (el, ch) => { const k = getComputedStyle(el), x = document.createElement("canvas").getContext("2d"); x.font = k.fontWeight + " " + k.fontSize + " " + k.fontFamily; return x.measureText(ch); };
    const top = (el) => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect().top; };
    const mH = met(h1, "H"), mg = met(h1, "g");
    if (!mH.fontBoundingBoxAscent || !mH.actualBoundingBoxAscent) return;
    const nudge = this._host.classList.contains("tab") || this._host.classList.contains("ph") ? 0 : 1 - (parseFloat(getComputedStyle(h1).top) || 0);
    const mid = top(h1) + main.scrollTop + nudge + mH.fontBoundingBoxAscent - mH.actualBoundingBoxAscent / 2;
    const band = (el) => { const m = met(el, "H"), b0 = top(el) + m.fontBoundingBoxAscent; return [b0 - m.actualBoundingBoxAscent, b0]; };
    wx.style.gap = (parseFloat(getComputedStyle(tb || wx).fontSize) * 0.36).toFixed(1) + "px";
    if (im) { im.style.height = (mH.actualBoundingBoxAscent + mg.actualBoundingBoxDescent).toFixed(1) + "px"; im.style.width = "auto"; }
    [im, tb && tb.parentNode].forEach((el) => el && (el.style.translate = ""));
    const place = () => { if (!im || !im.isConnected) return; im.style.translate = ""; const r = im.getBoundingClientRect(); im.style.translate = "0 " + (mid - (r.top + r.height / 2)).toFixed(1) + "px"; };
    place();
    if (im && !im.complete) im.addEventListener("load", place, { once: true });
    if (tb) { const t0 = band(tb)[0], t1 = band(ti)[1]; tb.parentNode.style.translate = "0 " + (mid - (t0 + t1) / 2).toFixed(1) + "px"; }
    const keep = () => { this._wxLast = { gap: wx.style.gap, h: im ? im.style.height : "", it: im ? im.style.translate : "", tt: tb ? tb.parentNode.style.translate : "" }; };
    keep();
    if (im && !im.complete) im.addEventListener("load", keep, { once: true });
  }

  _wxId() {
    const V = this._dashV || {};
    return V.weather_entity || Object.keys(this._hass.states).find((k) => k.indexOf("weather.") === 0) || "";
  }

  _wxHtml() {
    const V = this._dashV || {}, wid = this._wxId();
    const w = window.hemmaWxLine ? window.hemmaWxLine(this._hass, wid, V.weather_temp_sensor) : null;
    if (!w) return "";
    let unit = "";
    if (V.show_temp_unit === true) {
      const S = this._hass.states, ts = S[V.weather_temp_sensor], we = S[wid];
      unit = String((ts && ts.attributes.unit_of_measurement) || (we && we.attributes.temperature_unit) || (this._hass.config && this._hass.config.unit_system && this._hass.config.unit_system.temperature) || "").replace("°", "").trim();
    }
    return `<div class="wx"><span><b>${w.t}°${esc(unit)}</b><em>${esc(w.cond)}</em></span>${w.file ? `<img alt="" src="/hemma_assets/weather/${w.file}-fill.svg?v=3"${WXVB[w.file] ? ` style="--ww:${WXVB[w.file][0]};--wh:${WXVB[w.file][1]}"` : ""}>` : ""}</div>`;
  }

  _kind(c) {
    if (c.cc) return "custom";
    const K = ["thermostat", "lock", "light", "cover", "battery", "network", "energy", "plex_recently_added", "updates", "cameras", "entity_actions", "vacuum", "plant", "air_purifier", "server", "system", "calendar", "appliance"];
    for (const t of c.tpl) { const k = String(t).replace(/^hemma_/, ""); if (K.includes(k)) return k; }
    return "";
  }

  _kindState(c) {
    const S = this._hass.states, st = S[c.entity], V = c.V || {}, k = this._kind(c), num = (id) => parseFloat((S[id] || {}).state);
    const fmt = (e) => { if (!e) return ""; if (e.state === "ok") return T("state.healthy", "Healthy"); try { return this._hass.formatEntityState(e) || e.state; } catch (x) { return e.state; } };
    const r = { on: this._state(c.entity).on, text: this._state(c.entity).text, icon: "", color: "", hide: false };
    if (k === "lock") {
      const m = V.door_sensors || {}, ids = [...new Set([].concat(V.locks || [], [c.entity]).filter(Boolean))];
      const open = [...new Set(ids.flatMap((id) => [].concat(m[id] || [])))].filter((x) => (S[x] || {}).state === "on").length;
      r.text = open ? (open > 1 ? T("locks.n_doors_open", "{n} Doors Open", { n: open }) : T("locks.door_open", "Door Open")) : fmt(st);
      r.on = open > 0 || (st && ["unlocked", "unlocking"].includes(st.state));
      r.icon = open ? "door-open" : st && st.state === "unlocked" ? V.icon_unlocked || "lock-open-fill" : st && st.state === "unlocking" ? "lock-unlocking-fill" : V.icon_locked || "lock-fill";
      r.color = st && st.state === "unlocking" ? "#FFCC00" : "#00c3d0";
    } else if (k === "light") {
      const mems = (id) => { const a = (S[id] || {}).attributes; return a && Array.isArray(a.entity_id) ? a.entity_id.filter((x) => typeof x === "string" && x.indexOf("light.") === 0) : []; };
      if (!V.as_light && mems(c.entity).length) {
        const seen = new Set(), units = (id) => { if (!id || seen.has(id)) return []; const m = mems(id); if (!m.length || !m.some((x) => mems(x).length)) return [id]; seen.add(id); return m.flatMap(units); };
        const all = [...new Set(units(c.entity))], on = all.filter((id) => (S[id] || {}).state === "on").length, gone = all.filter((id) => !S[id] || S[id].state === "unavailable").length;
        r.text = on === 0 ? T("lights.all_off", "All Off") : on === all.length - gone ? T("lights.all_on", "All On") : T("lights.n_on", "{n} On", { n: on });
        if (gone && gone === all.length) r.off = true;
        else if (gone) r.text += " · " + T("state.n_offline", "{n} offline", { n: gone });
      }
      r.icon = V.icon || "light"; r.color = "#FFCC00";
    } else if (k === "cover") {
      const kd = window.hemmaCoverKind ? window.hemmaCoverKind((st && st.attributes.device_class) || "", c.entity) : { open: "curtain-open", closed: "curtain-closed" };
      const o = st && ["open", "opening"].includes(st.state);
      r.on = !!o; r.icon = o ? V.icon_open || kd.open : V.icon_closed || kd.closed; r.color = "#00c3d0";
    } else if (k === "battery") {
      const reg = this._hass.entities || {}, all = (V.batteries || V.entity_filter || Object.keys(S)).map((id) => S[id]).filter((e) => e && (e.attributes || {}).device_class === "battery" && !(reg[e.entity_id] && (reg[e.entity_id].hidden || reg[e.entity_id].hidden_by || reg[e.entity_id].disabled_by)));
      const list = all.filter((e) => !["unavailable", "unknown"].includes(e.state) && !isNaN(parseFloat(e.state)));
      const gone = all.filter((e) => e.state === "unavailable").length, low = list.some((e) => parseFloat(e.state) <= window.hemmaBatLow());
      r.text = !all.length ? T("battery.no_sensors", "No Sensors") : low ? T("state.needs_attention", "Needs Attention") : gone ? T("battery.n_offline", "{n} Offline", { n: gone }) : T("state.healthy", "Healthy");
      r.on = low || gone > 0; r.icon = "battery"; r.color = low || gone ? "#FFD600" : "#30D158";
    } else if (k === "network") {
      const rate = (id) => window.hemmaMbps(S[id]), dl = rate(V.entity_download || c.entity), ul = rate(V.entity_upload || V.upload_sensor), dlOk = Number.isFinite(dl), ulOk = Number.isFinite(ul);
      const max = Math.max(dlOk ? dl : 0, ulOk ? ul : 0), idle = Number(V.idle_threshold ?? 1), light = Number(V.light_threshold ?? 10), heavy = Number(V.heavy_threshold ?? 50);
      const fit = (t) => t;
      if (max < idle) r.text = fit(T("network.idle", "Idle"));
      else {
        const tier = max < light ? T("network.light", "Light") : max < heavy ? T("network.active", "Active") : T("network.heavy", "Heavy");
        const dir = !dlOk || (ulOk && ul > dl) ? T("network.upload", "Upload") : T("network.download", "Download");
        r.text = fit(T("network.activity", "{tier} {dir}", { tier, dir }));
      }
      this._netMem = this._netMem || {};
      const mem = this._netMem[c.entity] = this._netMem[c.entity] || { on: max >= light, at: 0 }, now = Date.now();
      if (max >= light) { mem.on = true; mem.at = 0; } else if (mem.on) { if (!mem.at) mem.at = now; else if (now - mem.at >= 120000) { mem.on = false; mem.at = 0; } }
      r.on = mem.on; r.icon = V.icon || "wifi"; r.color = max >= heavy ? "#ffd600" : "#00c3d0";
    } else if (k === "server") {
      const sv = window.hemmaServer && window.hemmaServer.summary(this._hass, c.entity, S, V);
      if (sv) { r.text = sv.text; r.on = !!sv.alert; }
      r.icon = V.icon || "server"; r.color = "var(--hemma-popup-primary-color, #00c3d0)";
    } else if (k === "energy") {
      const w = num(V.entity_power || c.entity);
      r.text = !Number.isFinite(w) ? T("state.unavailable", "Unavailable") : w >= Number(V.extreme_threshold ?? 3000) ? T("energy.extreme_usage", "Extreme Usage") : w >= Number(V.heavy_threshold ?? 1000) ? T("energy.heavy_usage", "Heavy Usage") : w >= Number(V.normal_threshold ?? 200) ? T("energy.normal", "Normal") : T("energy.idle", "Idle");
      const s0 = num(c.entity), hi = Number(V.high_threshold ?? 500), lo = Number(V.release_threshold ?? hi * 0.8);
      c._on = c._on ? s0 >= lo : s0 >= hi; r.on = !!c._on; r.icon = "energy";
      r.color = !Number.isFinite(w) ? "#30D158" : w >= Number(V.extreme_threshold ?? 3000) ? "#FF4245" : w >= Number(V.heavy_threshold ?? 1000) ? "#FF9230" : w >= Number(V.normal_threshold ?? 200) ? "#FFD600" : "#30D158";
    } else if (k === "plex_recently_added") {
      const cut = Date.now() - 3 * 864e5;
      const n = ["sensor.recently_added_movies", "sensor.recently_added_tv"].reduce((a, id) => a + (((S[id] || {}).attributes || {}).data || []).slice(1).filter((x) => x && x.title && Date.parse(x.airdate) >= cut).length, 0);
      r.text = n <= 0 ? T("plex.up_to_date", "Up to date") : n === 1 ? T("plex.one_added", "1 Added") : T("plex.n_added", "{n} Added", { n });
      r.on = n > 0; r.hide = n <= 0; r.icon = "plex"; r.color = "#FFCC00";
    } else if (k === "calendar") {
      let nx = window.hemmaCalNext ? window.hemmaCalNext(this._hass, this._dashV || {}) : null;
      if (!nx) { try { const cc = JSON.parse(localStorage.getItem("hemma_cal_soon") || "null"), now = Date.now(), end = new Date(); if (window.hemmaCal) end.setTime(window.hemmaCal.addDays(this._hass, now, 1)); else end.setHours(24, 0, 0, 0); const live = ((cc && cc.events) || []).filter((e) => e.b > now); const lit = live.find((e) => !e.day && e.a < end.getTime()); const ev = lit || live.find((e) => e.day && e.a < end.getTime()) || live[0]; if (ev) nx = { text: ev.title, lit: !!lit, ev, list: [], day: (window.hemmaHere ? window.hemmaHere(now) : new Date()).getDate() }; } catch (e) {} }
      r.text = nx ? nx.text : "";
      r.on = !!(nx && nx.lit);
      if (nx && nx.soon && !this._edit && String(V.size || "").toLowerCase() !== "large") { r.name = nx.text; r.text = nx.soon; }
      r.icon = nx && (window.HEMMA_ICONS || {})["calendar-" + nx.day] ? "calendar-" + nx.day : "calendar";
      r.color = "#0A84FF"; r.colorOff = "#70B5FF";
      r.list = (nx && nx.list) || [];
    } else if (k === "updates") {
      const restart = Object.keys(S).filter((id) => id.indexOf("update.") === 0).some((id) => { const e = S[id], a = (e && e.attributes) || {}; return e && e.state === "off" && a.installed_version && a.installed_version === a.latest_version && String(a.release_summary || "").toLowerCase().includes("restart"); }) || !!(window.hemmaRestartOwed && window.hemmaRestartOwed().length);
      const n = Number(st && st.state);
      r.text = Number.isFinite(n) && n === 1 ? T("updates.one", "1 Update") : Number.isFinite(n) && n > 1 ? T("updates.n", "{n} Updates", { n }) : restart ? T("updates.restart_required", "Restart required") : T("updates.up_to_date", "Up to date");
      r.on = (Number.isFinite(n) && n > 0) || restart; r.hide = !r.on; r.icon = document.documentElement.classList.contains("hemma-hv") ? "update-fill" : "updates"; r.color = "#00c3d0";
    } else if (k === "system") {
      const Y = window.hemmaSystem;
      if (Y) Y.opts = this._dashV || {};
      const m = Y ? Y.model(this._hass) : null;
      r.name = c.name || T("system.title", "System");
      r.text = m ? Y.word(m) : ""; r.on = !!(m && m.active); r.hide = !r.on; r.icon = V.icon || "home-assistant"; r.color = "var(--hemma-color-blue, #0A84FF)";
    } else if (k === "appliance") {
      const A = window.hemmaAppliance, m = A ? A.model(this._hass, c.entity, V) : null, dry = m && m.type === "dryer";
      r.icon = V.icon || (m ? m.type : "washer"); r.on = !!(m && m.lit); r.text = m ? m.sub : "";
      r.name = c.name || (m ? A.typeName(m.type) : "");
      r.color = m && m.state === "problem" ? (dry ? "var(--hemma-color-red, #FF453A)" : "var(--hemma-color-orange, #FF9230)") : dry ? "var(--hemma-color-orange, #FF9230)" : m && m.type === "dishwasher" ? "var(--hemma-color-teal, #00C3D0)" : "var(--hemma-color-blue, #0A84FF)";
      if (m && (m.state === "running" || m.state === "paused")) r.ring = m.pct == null ? 0 : Math.max(1, m.pct);
    } else if (k === "cameras") {
      const cams = (V.cameras || [c.entity]).filter((id) => S[id] && !(S[id].state === "unavailable" && S[id].attributes.restored)), dead = cams.filter((id) => ["unavailable", "unknown", ""].includes(S[id].state)).length;
      r.text = !cams.length ? T("cameras.none", "No Cameras") : dead === cams.length ? (cams.length === 1 ? T("cameras.offline", "Offline") : T("cameras.all_offline", "All Offline")) : dead ? T("cameras.n_offline", "{n} Offline", { n: dead }) : T("cameras.no_alerts", "No Alerts");
      r.on = false; r.icon = "doorbell"; r.color = "#00c3d0";
      if (V.hemma_derived === "cameras") r.hide = true;
    } else if (k === "entity_actions") {
      r.text = (domainOf(c.entity) === "timer" && st && window.hemmaTimerText && window.hemmaTimerText(st)) || fmt(st); r.icon = V.icon || { light: "light", switch: "plug", input_boolean: "plug", fan: "fan", climate: "thermostat", humidifier: "humidifier", media_player: "speaker", lock: "lock-fill", cover: "curtain-open", vacuum: "vacuum", timer: "timer" }[domainOf(c.entity)] || "";
      r.color = ON_COLOR[domainOf(c.entity)] || "#00C3D0";
    } else if (k === "plant") {
      const sens = (V.sensors || []).filter(Boolean), a = (st && st.attributes) || {};
      const type = (id) => { const x = id.toLowerCase(); return x.includes("moisture") ? "moisture" : x.includes("illumin") || x.includes("lux") ? "illuminance" : x.includes("temp") ? "temperature" : x.includes("conductiv") ? "conductivity" : x.includes("humid") ? "humidity" : null; };
      const val = (id) => { const v = (S[id] || {}).state; if (!v || v === "unavailable" || v === "unknown") return null; const n = parseFloat(v); return isNaN(n) ? null : n; };
      r.on = !!st && st.state === "problem"; r.icon = "plant"; r.color = r.on ? "#FFCC00" : "#30D158";
      if (!st || st.state === "unavailable") r.text = "— %";
      else if (st.state === "ok") r.text = T("state.healthy", "Healthy");
      else {
        r.text = "";
        if (sens.length && st.state === "problem") {
          const scorable = sens.filter((id) => { const t = type(id); return t && Object.prototype.hasOwnProperty.call(a, t + "_status"); }), scored = scorable.filter((id) => val(id) != null);
          if (scorable.length && !scored.length) r.text = T("state.unavailable", "Unavailable");
          else if (scored.length) {
            const bad = scored.filter((id) => { const v = a[type(id) + "_status"]; return v && v !== "ok" && v !== "null"; }).length, q = (scored.length - bad) / scored.length;
            r.text = q >= 1 ? T("state.healthy", "Healthy") : q >= 0.8 ? T("plant.needs_care", "Needs care") : q >= 0.6 ? T("plant.struggling", "Struggling") : q >= 0.4 ? T("plant.poor", "Poor") : T("plant.critical", "Critical");
          }
        }
        if (!r.text) { const n = parseFloat(st.state), m = parseFloat(a.moisture); r.text = st.state === "problem" ? T("state.needs_attention", "Needs Attention") : !isNaN(n) ? `${Math.round(n)} %` : !isNaN(m) ? `${Math.round(m)} %` : "— %"; }
      }
    } else if (k === "air_purifier") {
      r.icon = V.icon || "purifier"; r.color = "#00C3D0";
    } else if (k === "custom") {
      const cc = c.cc, ce = cc.entity && S[cc.entity], typ = String(cc.type || ""), tag = typ.indexOf("custom:") === 0 ? typ.slice(7) : "";
      const missing = !!tag && !!this._ccReady && !customElements.get(tag);
      if (ce) { const s0 = this._state(cc.entity); r.on = s0.on; r.text = s0.text; r.color = ON_COLOR[domainOf(cc.entity)] || TEAL; } else { r.on = false; r.text = V.subtitle || ""; }
      if (missing) { r.on = false; r.text = T("native.card_not_loaded", "Card not loaded"); r.dead = true; }
      const ic = V.icon || (typeof cc.icon === "string" && cc.icon.indexOf("[[[") < 0 ? cc.icon : "");
      r.icon = ic || (cc.entity && window.hemmaDomainGlyph && window.hemmaDomainGlyph(cc.entity)) || "default";
      this._customLoad();
    } else if (k === "vacuum") {
      r.text = st ? (window.hemmaVacuumWord ? window.hemmaVacuumWord(this._hass, st) : fmt(st)) : ""; r.icon = V.icon || "vacuum"; r.color = "#FF9230";
    }
    const sw = String(V.show_when || "");
    if (sw === "always") r.hide = false;
    else if (sw === "available") r.hide = !this._edit && (!st || st.state === "unavailable");
    else if (sw === "active" && !this._edit) {
      const a = (st && st.attributes) || {}, s = String((st && st.state) || "").trim().toLowerCase(), g = String(a.game == null ? "" : a.game).trim().toLowerCase();
      const game = (g && !["none", "unknown", "unavailable"].includes(g)) || !["playing", "paused", "idle", "on", "off", "home", "away", "online", "offline", "standby", "unavailable", "unknown", "none", "null", ""].includes(s);
      r.hide = !(c.tpl.includes("hemma_game") ? game && !["offline", "off", "none", "unavailable", "unknown", ""].includes(s) : r.on);
    }
    if (this._edit && !this._setm && !V.hemma_derived) r.hide = false;
    if (k !== "custom" && !["battery", "calendar", "updates", "system", "cameras", "plex_recently_added", "appliance"].includes(k) && c.entity && (!st || st.state === "unavailable")) r.off = true;
    if (r.dead) r.off = true;
    else if (r.off) {
      const ms = st ? Date.now() - Date.parse(st.last_changed) : NaN, age = ms >= 60000 && window.hemmaCams && window.hemmaCams.age ? window.hemmaCams.age(ms) : "";
      r.on = false;
      r.text = !st ? T("state.not_found", "Not found") : age ? T("state.offline_for", "Offline · {t}", { t: age }) : T("state.offline", "Offline");
    }
    if (!r.color) r.color = ON_COLOR[domainOf(c.entity)] || FALLBACK_C;
    if (V.icon && !r.icon && window.hemmaIconUrl) r.icon = V.icon;
    return r;
  }

  _tileText(r, big) { return big && r.list && r.list[0] && r.list[0].title === r.text ? r.list[0].when + " · " + r.text : r.text; }

  _cardHtml(c, i) {
    const st = this._hass.states[c.entity], r = this._kindState(c), k = this._kind(c);
    const name = this._customName(c.entity, r.name || c.name) || (c.entity ? this._fname(c.entity, st) : "");
    const V = c.V || {}, tg = V.show_toggle === true;
    const tgOn = st && ["on", "open", "opening", "playing", "unlocked", "unlocking", "cleaning", "returning", "cool", "heat"].concat([].concat((c.V || {}).active_states || []).map((x) => String(x).toLowerCase())).includes(String(st.state).toLowerCase());
    const sz = String(V.size || "").toLowerCase(), big = sz === "large" || (this._host.classList.contains("ph") && k === "entity_actions" && sz !== "small");
    return `<button type="button" class="t${r.on ? " on" : ""}${r.off ? " off" : ""}${r.hide ? " hide" : ""}${big ? " big" : ""}" data-e="${esc(c.entity)}"${c.id ? ` data-tid="${esc(c.id)}"` : ""} data-d="${esc(String(c.entity || "").split(".")[0])}" data-c="${i}"${r.icon && k !== "thermostat" ? ` data-icon="${esc(r.icon)}"` : ""} style="--c:${r.color}${r.colorOff ? `;--co:${r.colorOff}` : ""}"><span class="ic"></span>${tg ? `<span class="ftg${tgOn ? " on" : ""}" data-tg role="switch" aria-checked="${tgOn ? "true" : "false"}"></span>` : ""}<span class="tx"><b>${esc(name)}</b><span>${esc(this._tileText(r, big))}</span></span></button>`;
  }

  _subHdr(main, col, hdr) {
    const top = main.querySelector(":scope > .top"), h1 = top && top.querySelector("h1"), ch = main.querySelector(":scope > .chips"), mini = hdr.querySelector(".mini");
    if (!h1 || !mini) return null;
    const sv = document.createElement("div");
    sv.className = "sveil";
    sv.innerHTML = '<b class="bdl vwp"></b><i></i>' + VBL;
    main.insertBefore(sv, main.firstChild);
    mini.classList.add("ctr");
    let st = null, on = false;
    const measure = () => {
      const br = mini.getBoundingClientRect(), mr = main.getBoundingClientRect();
      if (!br.height) return null;
      const bar = br.top - mr.top - 4, lock = bar + 50, y = main.scrollTop;
      const tb = h1.getBoundingClientRect().bottom - mr.top + y;
      const bb = ch ? lock + ch.getBoundingClientRect().height : bar + 40;
      const pt = parseFloat(getComputedStyle(main).paddingTop) || 0;
      if (ch) { ch.classList.add("pin"); ch.style.top = lock - pt + "px"; }
      sv.style.setProperty("--svb", bb + "px");
      return { fs: Math.max(0, tb - lock - 24), fe: Math.max(Math.max(0, tb - lock - 24) + 1, tb - bar) };
    };
    top.style.transformOrigin = "0 100%";
    return () => {
      if (!st) st = measure();
      if (!st) return;
      const p = Math.max(0, Math.min(1, (main.scrollTop - st.fs) / (st.fe - st.fs))), tp = Math.min(1, p / 0.45), cp = Math.max(0, (p - 0.55) / 0.45);
      top.style.opacity = String(1 - tp);
      top.style.transform = tp ? `scale(${1 - tp * 0.04})` : "";
      mini.style.opacity = String(cp);
      mini.style.transform = `translateY(${(1 - cp) * 5}px)`;
      on = on ? p >= 0.45 : p >= 0.55;
      sv.classList.toggle("on", on);
      col.classList.remove("scrolled");
    };
  }

  _iconTap(c, d, k) {
    const V = c.V || {}, H = this._hass, t = V.toggle_entity || c.entity, st = H.states[t], s = String((st && st.state) || "").toLowerCase();
    if (!st || s === "unavailable" || s === "unknown") return false;
    if (k === "lock" && domainOf(t) === "lock") { H.callService("lock", ["unlocked", "unlocking", "open", "opening"].includes(s) ? "lock" : "unlock", { entity_id: t }); return true; }
    if (k === "cover" && domainOf(t) === "cover") { H.callService("cover", ["open", "opening"].includes(s) ? "close_cover" : "open_cover", { entity_id: t }); return true; }
    if (["lock", "cover", "appliance"].includes(k)) return false;
    if (k === "media" || domainOf(t) === "media_player" || domainOf(c.entity) === "media_player") {
      const mp = domainOf(c.entity) === "media_player" ? c.entity : t;
      if (((H.entities || {})[mp] || {}).platform === "apple_tv") return false;
      if (V.toggle_entity && domainOf(t) !== "media_player") { H.callService("homeassistant", "toggle", { entity_id: t }); return true; }
      const f = Number(st.attributes.supported_features || 0);
      if (domainOf(t) !== "media_player" || !(f & 128) || !(f & 256)) return false;
      H.callService("media_player", s === "off" || s === "standby" ? "turn_on" : "turn_off", { entity_id: t });
      return true;
    }
    if (domainOf(t) === "timer") { if (s !== "active") return false; H.callService("timer", "pause", { entity_id: t }); return true; }
    if (V.toggle_service) { const [dm, sv] = String(V.toggle_service).split("."); H.callService(dm, sv, V.toggle_service_data || { entity_id: t }); return true; }
    const td = domainOf(t);
    if (td === "climate") { H.callService("climate", s === "off" ? "turn_on" : "turn_off", { entity_id: t }); return true; }
    if (!TOGGLE.includes(td) && td !== "water_heater") return false;
    H.callService("homeassistant", "toggle", { entity_id: t });
    return true;
  }

  _openCard(c) {
    const V = c.V || {}, k = this._kind(c), e = c.entity, nm = c.name || undefined;
    if (k === "custom") { const r = this._kindState(c); this._openPanel(e, { type: "custom:hemma-card-panel", name: c.name || "", state: r.text, card: c.cc, card_entity: c.cc.entity || "", missing: !!r.dead }); return; }
    const map = {
      battery: { type: "custom:hemma-battery-panel", name: nm || T("battery.title", "Batteries"), batteries: Array.isArray(V.batteries) ? V.batteries : null, entity_filter: Array.isArray(V.entity_filter) ? V.entity_filter : null, pairs: V.battery_entities || {}, icons: V.device_icons || {}, names: V.device_names || {} },
      network: Object.assign({ type: "custom:hemma-network-panel", name: "", entity_download: V.entity_download || e, entity_upload: V.entity_upload || V.upload_sensor || null }, Object.fromEntries(["entity_ping", "entity_status", "entity_stat_1", "entity_stat_2", "entity_stat_3", "entity_stat_4", "action_1_entity", "action_1_label", "action_1_status", "action_1_confirm_helper", "action_1_done_helper", "action_2_entity", "action_2_label", "action_2_status", "action_2_confirm_helper", "action_2_done_helper"].map((x) => [x, V[x] || null])), { idle_threshold: V.idle_threshold, light_threshold: V.light_threshold, heavy_threshold: V.heavy_threshold }),
      energy: { type: "custom:hemma-energy-panel", name: "", entity_power: V.entity_power || e, entity_usage_today: V.entity_usage_today, entity_usage_month: V.entity_usage_month, entity_cost_today: V.entity_cost_today, entity_cost_month: V.entity_cost_month, usage_shows: V.usage_shows || "", power_entities: Array.isArray(V.power_entities) ? V.power_entities : [], power_icons: V.power_icons || {}, normal_threshold: V.normal_threshold, heavy_threshold: V.heavy_threshold, extreme_threshold: V.extreme_threshold },
      updates: { type: "custom:hemma-updates-panel" },
      system: { type: "custom:hemma-system-panel", name: nm || T("system.title", "System") },
      appliance: Object.assign({ type: "custom:hemma-appliance-panel", name: nm || this._kindState(c).name }, Object.fromEntries(["appliance_type", "entity_status", "entity_time", "entity_program", "entity_door", "entity_power", "finished_until"].map((x) => [x, V[x] || ""]))),
      calendar: { type: "custom:hemma-calendar-panel", name: nm || "", calendars: Array.isArray((this._dashV || {}).hemma_screensaver_calendars) ? this._dashV.hemma_screensaver_calendars : [], week_start: (this._dashV || {}).hemma_week_start || "", default_calendar: (this._dashV || {}).hemma_calendar_default || "" },
      server: { type: "custom:hemma-server-panel", name: V.room_name || "", entity: e, entity_memory: V.entity_memory || null, entity_disk: V.entity_disk || null, entity_status: V.entity_status || null },
      plex_recently_added: { type: "custom:hemma-recent-panel", hide_spoilers: V.hide_spoilers === true },
      lock: { type: "custom:hemma-lock-panel", name: nm, locks: Array.isArray(V.locks) ? V.locks : [], battery: V.battery_entities || {}, show_battery: V.show_battery === true, doors: V.door_sensors || {} },
      thermostat: Object.assign(nm ? { name: nm } : {}, Number(V.temp_step) ? { temp_step: Number(V.temp_step) } : {}),
      cover: { type: "custom:hemma-cover-panel", entity: V.cover_entity || e, name: nm, covers: Array.isArray(V.covers) ? V.covers : [] },
      light: { type: "custom:hemma-light-panel", name: nm, lights: Array.isArray(V.lights) && V.lights.length ? V.lights : undefined },
      entity_actions: Object.assign({ type: "custom:hemma-actions-panel", name: nm }, V),
    };
    if (k === "cameras" || domainOf(e) === "camera") { const cams = Array.isArray(V.cameras) && V.cameras.length ? V.cameras : [e]; this._openPanel(cams[0], { type: customElements.get("hemma-cam-popup-panel") ? "custom:hemma-cam-popup-panel" : "custom:hemma-camera-panel", cameras: cams }); return; }
    if (k === "entity_actions" && domainOf(e) === "timer") { this._openPanel(e, { type: "custom:hemma-timer-panel", name: nm }); return; }
    this._openPanel(e, map[k] || (nm ? { name: nm } : undefined));
  }

  _scenes(room) {
    if (!room && this._scenesOff) return [];
    const S = this._hass.states, V = room ? {} : this._sceneV || {}, ents = this._hass.entities || {};
    let ids = Array.isArray(V.scenes) && V.scenes.length ? V.scenes.filter((id) => S[id])
      : Object.keys(S).filter((id) => id.indexOf("scene.") === 0 && id.indexOf("scene.hemma") !== 0 && !(ents[id] && (ents[id].hidden || ents[id].hidden_by || ents[id].disabled || ents[id].disabled_by)));
    ids = ids.filter((id) => !(V.scene_exclude || []).includes(id));
    if (!(Array.isArray(V.scenes) && V.scenes.length)) {
      const nm = (id) => String((S[id].attributes || {}).friendly_name || id);
      ids.sort((a, b) => nm(a).localeCompare(nm(b)));
      const ord = V.scene_order || [];
      ids = ord.filter((id) => ids.includes(id)).concat(ids.filter((id) => !ord.includes(id)));
    }
    if (room) {
      const H = this._hass, want = String(room).trim().toLowerCase(), areas = H.areas || {}, devs = H.devices || {};
      const aids = new Set(Object.keys(areas).filter((id) => String(areas[id].name || "").trim().toLowerCase() === want));
      const set = new Set();
      Object.keys(ents).forEach((eid) => { const e = ents[eid], a = e.area_id || (e.device_id && devs[e.device_id] ? devs[e.device_id].area_id : null); if (a && aids.has(a)) set.add(eid); });
      if (set.size) {
        const leaves = (id, seen = new Set()) => { if (!id || seen.has(id)) return []; seen.add(id); const m = S[id] && S[id].attributes.entity_id; return Array.isArray(m) ? m.flatMap((x) => leaves(x, seen)) : [id]; };
        ids = ids.filter((id) => { const t = S[id].attributes.entity_id; return Array.isArray(t) && t.some((x) => typeof x === "string" && (set.has(x) || leaves(x).some((l) => set.has(l)))); });
      }
    }
    return ids;
  }

  _scenesHtml(room, mode) {
    const S = this._hass.states, V = room ? {} : this._sceneV || {}, ids = this._scenes(room);
    if (!ids.length) return mode === "page" ? `<div class="empty">${esc(T("native.nothing", "Nothing here yet."))}</div>` : "";
    const head = mode === "page" ? "" : room ? `<h3>${esc(T("nav.scenes", "Scenes"))}</h3>` : `<h3 class="lk" data-scenes>${esc(T("nav.scenes", "Scenes"))}<i style="--i:${CHEV}"></i></h3>`;
    return `${head}<div class="${mode === "page" ? "scg" : "scs"}">${ids.map((id) => {
      const a = S[id].attributes || {}, nm = a.friendly_name || id.replace("scene.", "").replace(/_/g, " "), ic = (V.scene_icons || {})[id];
      const on = (this._sceneOn && this._sceneOn[id] > Date.now()) || this._sceneActive(id);
      return `<button type="button" class="sc${on ? " on" : ""}" data-sc="${esc(id)}" style="--c:${(V.scene_colors || {})[id] || "#FFCC00"}">${ic ? `<i style="--i:url('${escU(ic)}')"></i>` : `<ha-icon icon="${esc(a.icon || "mdi:palette")}"></ha-icon>`}<span>${esc(nm)}</span></button>`;
    }).join("")}</div>`;
  }

  _svg(b) {
    return `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18">${b}</svg>`).replace(/'/g, "%27")}')`;
  }

  _styleMem(next) {
    if (next) { this._styleC = next; try { if (!PV && typeof this._pvDark !== "boolean") localStorage.setItem("hemma_native_style", JSON.stringify(next)); } catch (e) {} return next; }
    if (this._styleC === undefined) { try { this._styleC = JSON.parse(localStorage.getItem("hemma_native_style") || "null"); } catch (e) { this._styleC = null; } }
    return this._styleC;
  }

  _memBg(m) {
    if (m.gbi) {
      const H = document.documentElement.style;
      this._host.classList.add("gbd");
      this._host.style.setProperty("--gbi", m.gbi);
      Object.keys(m.gv || {}).forEach((k) => { if (!H.getPropertyValue(k)) H.setProperty(k, m.gv[k]); });
    } else if (m.gph && this._gph !== m.gph) { this._gph = m.gph; this._host.style.setProperty("--gph", m.gph); this._host.style.setProperty("--gpg", m.gpg); }
  }

  _isGlass() {
    if (this._dashV) return this._bgV().hemma_style !== "homeview";
    const m = this._styleMem();
    return !!(m && m.glass);
  }

  _glassIn(box, ms) {
    const o = { duration: ms, easing: "ease-out" }, cards = [...box.querySelectorAll(".np")];
    const glassy = cards.length && cards.every((c) => (getComputedStyle(c).backdropFilter || getComputedStyle(c).webkitBackdropFilter || "none") !== "none");
    if (!glassy) { box.animate([{ opacity: 0 }, { opacity: 1 }], o); return; }
    cards.forEach((c) => {
      const cs = getComputedStyle(c);
      c.animate([{ backgroundColor: "rgba(0, 0, 0, 0)", boxShadow: cs.boxShadow.replace(/rgba?\([^)]*\)/g, "rgba(255, 255, 255, 0)") }, { backgroundColor: cs.backgroundColor, boxShadow: cs.boxShadow }], o);
      [...c.children].forEach((k) => k.animate([{ opacity: 0 }, { opacity: 1 }], o));
      ["::before", "::after"].forEach((pe) => { const v = getComputedStyle(c, pe).opacity; try { c.animate([{ opacity: 0 }, { opacity: v }], Object.assign({ pseudoElement: pe }, o)); } catch (e) {} });
    });
  }

  _snapKey() { return "hemma_native_snap"; }

  _snapSave() {
    if (!this._layout || this._edit || !this._root || (this._board || "main") !== this._boardHome()) return;
    const P = this._root.querySelector(".page:not(.snapv)");
    if (!P || !P.querySelector(".main *")) return;
    const c = this._host.className.split(/\s+/).filter((k) => k && !/^(nboot|edit|edmv|edcl|nco|phs|cat)$/.test(k)).join(" ");
    const d = JSON.stringify({ p: location.pathname, w: innerWidth, h: innerHeight, t: Date.now(), c, pc: P.className, x: P.innerHTML, v: [...this._host.style].filter((k) => k.startsWith("--")).map((k) => [k, this._host.style.getPropertyValue(k)]) });
    if (d.length > 1500000) return;
    try { localStorage.setItem(this._snapKey(), d); } catch (e) {}
  }

  _snapShow() {
    if (!this._snapWired) {
      this._snapWired = true;
      const save = () => { if (document.visibilityState === "hidden") this._snapSave(); };
      window.addEventListener("pagehide", () => this._snapSave());
      document.addEventListener("visibilitychange", save);
    }
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this._snapKey()) || "null"); } catch (e) {}
    if (!s || s.p !== location.pathname || Math.abs(s.w - innerWidth) > 40 || Math.abs(s.h - innerHeight) > 240 || Date.now() - s.t > 7 * 864e5) return;
    (s.v || []).forEach(([k, v]) => { if (!this._host.style.getPropertyValue(k)) this._host.style.setProperty(k, v); });
    s.c.split(" ").forEach((k) => k && this._host.classList.add(k));
    const v = document.createElement("div");
    v.className = s.pc + " snapv";
    v.setAttribute("aria-hidden", "true");
    v.innerHTML = s.x;
    this._root.appendChild(v);
    setTimeout(() => v.remove(), 8000);
  }

  _bdKick() {
    const W = window.CSS;
    if (!W || !W.registerProperty) return;
    if (!NATIVE_NBK) {
      NATIVE_NBK = true;
      try { W.registerProperty({ name: "--nbk", syntax: "<number>", inherits: true, initialValue: "0" }); } catch (e) {}
    }
    if (this._nbk) this._nbk.cancel();
    this._nbk = this._host.animate([{ "--nbk": 0 }, { "--nbk": 1 }], { duration: 900, easing: "linear" });
  }

  _bdNudgeFor(ms) {
    clearTimeout(this._nbT);
    cancelAnimationFrame(this._nbF);
    const H = this._host.style, end = performance.now() + ms;
    let n = 0;
    const step = (t) => {
      if (t > end || !this.isConnected) { H.removeProperty("--nbk"); this._nbF = 0; return; }
      H.setProperty("--nbk", ++n % 2 ? "1" : "0");
      this._nbF = requestAnimationFrame(step);
    };
    this._nbF = requestAnimationFrame(step);
  }

  _bdNudge() {
    clearTimeout(this._nbT);
    const H = this._host.style;
    cancelAnimationFrame(this._nbF);
    let n = 0;
    const step = () => {
      if (++n > 16) { H.removeProperty("--nbk"); this._nbT = this._nbF = 0; return; }
      H.setProperty("--nbk", n % 2 ? "1" : "0");
      if (n < 10) this._nbF = requestAnimationFrame(step);
      else this._nbT = setTimeout(step, 160);
    };
    step();
  }

  _bgFade() {
    const b = this._root.querySelector(".bdl");
    if (!b || !this._host.style.getPropertyValue("--gph") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this._root.querySelectorAll(".bdx").forEach((n) => n.remove());
    const c = b.cloneNode(false);
    c.classList.add("bdx");
    c.style.setProperty("--gph", this._host.style.getPropertyValue("--gph"));
    c.style.setProperty("--gpg", this._host.style.getPropertyValue("--gpg"));
    c.style.zIndex = getComputedStyle(b).zIndex === "auto" ? "0" : getComputedStyle(b).zIndex;
    b.after(c);
    const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-in-out", fill: "forwards" });
    a.onfinish = () => c.remove();
  }

  _glassBg(page, room) {
    const V = this._bgV() || {}, glass = this._isGlass();
    this._host.classList.toggle("glass", glass);
    this._glFlag();
    if (glass) this._host.classList.remove("mini", "grain", "mph");
    if (!glass) this._topSync("");
    if (!glass) {
      if (!this._dashV) {
        const m = this._styleMem();
        if (m && m.mph && !this._mph && !this._host.classList.contains("ph")) { this._mph = m.mph; this._host.style.setProperty("--mph", m.mph); this._host.classList.add("mph"); }
        return;
      }
      const photo = (!V.hemma_hv_backdrop || V.hemma_hv_backdrop === "photo") && !this._host.classList.contains("ph");
      let u = null;
      if (photo) {
        const dark = this._darkNow(), pick = (o) => { const base = String(o.image || V.image || "home"); return PH(`/hemma_assets/rooms-soft/${dark ? (o.image_night || base + "-night") : base}.jpg?v=3`); };
        const src = page === "room" && room && room.V && room.V.image ? room.V : V, raw = pick(src);
        u = `url("${raw}")`;
        const sig = (dark ? "n" : "d") + (this._layout ? this._layout.rooms.length : 0);
        if (this._mphPre !== sig && this._layout) { this._mphPre = sig; [V].concat(this._layout.rooms.map((r) => r.V || {})).forEach((o) => this._mphPic(pick(o))); }
        if (this._mph !== u) {
          const prev = this._mph;
          this._mphWant = u;
          const go = () => { if (this._mphWant !== u) return; this._mph = u; this._host.style.setProperty("--mph", u); };
          if (!prev) { go(); this._mphPic(raw).then(() => this._bdNudge(), () => {}); } else this._mphPic(raw).then(() => { go(); this._bdNudge(); }, go);
        }
      } else if (this._mph) { this._mph = null; this._mphWant = null; this._host.style.removeProperty("--mph"); }
      this._host.classList.toggle("mph", photo);
      const mbp = V.hemma_hv_backdrop_phone, mbk = this._host.classList.contains("ph") && mbp ? (mbp === "photo" ? "" : mbp) : V.hemma_hv_backdrop;
      this._host.classList.toggle("mgd", mbk === "gradient" || mbk === "color");
      const m = this._styleMem();
      if (!m || m.glass || (m.mph || null) !== u) this._styleMem({ glass: false, mph: u });
      return;
    }
    if (!this._dashV) {
      const m = this._styleMem();
      if (m) this._memBg(m);
      return;
    }
    const dark = this._darkNow();
    this._gbArgs = [page, room];
    const phn = this._host.classList.contains("ph"), bp = V.hemma_hv_backdrop_phone, bk = phn && bp ? (bp === "photo" ? "" : bp) : V.hemma_hv_backdrop;
    const gb = bk === "gradient" || bk === "color" ? bk : "";
    if (this._host.classList.contains("gbd") !== !!gb) { this._host.classList.toggle("gbd", !!gb); this._accSync(); }
    if (!gb) { this._host.classList.remove("gba", "gflat", "gdyn"); document.documentElement.classList.remove("hemma-gpal"); document.documentElement.style.removeProperty("--hemma-gbi"); delete document.documentElement.dataset.hemmaPal; delete document.documentElement.dataset.hemmaPm; clearTimeout(this._palT); }
    if (gb) {
      const HV = window._hemmaHV, album = V.hemma_hv_color === "album", key = album ? (V.hemma_hv_rest || "gray") : (V.hemma_hv_color || "gray");
      const raw = HV && HV.color ? String(HV.color(key, dark) || "") : "";
      let solid = /^[0-9a-f]{3,8}$/i.test(raw) ? "#" + raw : raw || "rgb(93, 106, 110)";
      const pm = dark ? "d" : V.hemma_style !== "homeview" && V.hemma_glass_text === "dark" ? "wd" : "w";
      if (pm === "wd" && window._hemmaPal && window._hemmaPal.floor && /^[0-9a-f]{6}$/i.test(raw)) solid = `rgb(${window._hemmaPal.floor([0, 2, 4].map((i) => parseInt(raw.substr(i, 2), 16)), window._hemmaPal.wdFloor[1]).join(",")})`;
      let PL = gb === "gradient" && window._hemmaPal ? window._hemmaPal.get(V.hemma_hv_palette, pm) : null;
      clearTimeout(this._palT);
      if (gb === "color" && key === "dynamic" && window._hemmaPal) { const D = window._hemmaPal.get("dynamic", pm); if (D) solid = D.b; }
      if ((PL && V.hemma_hv_palette === "dynamic") || (gb === "color" && key === "dynamic")) this._palT = setTimeout(() => { if (this.isConnected && this._gbArgs) this._glassBg(...this._gbArgs); }, 60000);
      document.documentElement.classList.toggle("hemma-gpal", !!PL);
      this._host.classList.toggle("gdyn", !!PL && V.hemma_hv_palette === "dynamic");
      this._host.classList.toggle("gflat", gb === "color" && key === "sky");
      if (PL) solid = PL.b;
      this._host.classList.toggle("gba", album);
      if (album) { this._gbdArtOn(); let v = this._gbdCover && HV && HV.albumBg ? HV.albumBg(this._gbdCover, PL ? "gray" : key, dark) : null; if (v && pm === "wd" && window._hemmaPal) v = window._hemmaPal.floor(v, window._hemmaPal.wdFloor[1]); if (v) { solid = `rgb(${v.join(",")})`; if (PL) PL = window._hemmaPal.derive(v, pm); } } else this._gbdArtOff();
      if (album && V.hemma_hv_art === "blend" && !this._gbdTri && this._gbdSrc && window.hemmaAlbumTriad && this._gbdTriAsk !== this._gbdSrc) {
        const src = (this._gbdTriAsk = this._gbdSrc);
        window.hemmaAlbumTriad(src).then((t) => { if (t && this._gbdSrc === src) { this._gbdTri = t; this._gbSlow = true; if (this._gbArgs && this.isConnected) this._glassBg(...this._gbArgs); } }, () => {});
      }
      const hsl3 = (c) => { const m = /hsl\((\d+)\s+(\d+)%\s+(\d+)%/.exec(c || ""); if (!m) return null; const h = +m[1] / 360, sat = +m[2] / 100, l = 0.5, q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q, f = (t) => { t = (t + 1) % 1; return Math.round(255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p)); }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)]; };
      const cloudTri = album && this._gbdSrc && this._gbdCl && this._gbdCl.k.indexOf(this._gbdSrc + "|") === 0 ? this._gbdCl.cols.slice(0, 3).map(hsl3).filter(Boolean) : null;
      if (cloudTri && cloudTri.length > 1) this._gbdTri = cloudTri;
      const blend = album && !!PL && V.hemma_hv_art === "blend" && Array.isArray(this._gbdTri) && this._gbdTri.length > 1 && window._hemmaPal;
      const cdark = pm === "d", ck = this._gbdSrc + "|" + cdark;
      if (album && V.hemma_hv_art === "blend" && this._gbdSrc && window.hemmaCloudColors && (!this._gbdCl || this._gbdCl.k !== ck) && this._gbdClAsk !== ck) {
        const src = this._gbdSrc;
        this._gbdClAsk = ck;
        window.hemmaCloudColors(src, cdark).then((cols) => { if (cols && this._gbdSrc === src) { this._gbdCl = { k: ck, cols }; this._gbSlow = true; if (this._gbArgs && this.isConnected) this._glassBg(...this._gbArgs); } }, () => {});
      }
      if (blend) {
        const P = window._hemmaPal, soft = window._hemmaSoft || ((c) => c), T = this._gbdTri.map((c) => soft(pm === "wd" ? P.floor(c, P.wdFloor[1]) : c, 0.05)), one = (c) => P.derive(c, pm);
        const A = one(T[0]), B = one(T[1]), C = one(T[2] || T[1]), M = one(T[0].map((x, i) => (x + T[1][i]) / 2));
        PL = Object.assign({}, A, { a: A.a, b: M.b, c: B.b, d: C.c });
        if (P.shape) PL = P.shape(PL, pm);
        solid = M.b;
      }
      this._regColors();
      const gsig = solid + (PL ? "|" + PL.a + PL.c + PL.d : "");
      if (gsig !== this._gbcLast) {
        const touch = this._host.classList.contains("ph") || this._host.classList.contains("tab");
        const UA = navigator.userAgent, macSaf = !touch && /Macintosh/.test(UA) && /AppleWebKit\//.test(UA) && !/Chrome|Chromium|CriOS|Edg|OPR/.test(UA) && !(navigator.maxTouchPoints > 1);
        const H = document.documentElement.style, slow = this._gbSlow && !!this._gbcLast, ease = !slow && !!this._gbcLast && !!this._edit, live = touch || macSaf;
        this._gbSlow = false;
        this._gbcLast = gsig;
        const GK = ["--gbc", "--gpa", "--gpc", "--gpd"], tw = slow && touch && window._hemmaTween ? (() => { const cs = getComputedStyle(document.documentElement), o = {}; GK.forEach((k) => { o[k] = cs.getPropertyValue(k).trim(); }); return o; })() : null;
        if (!tw && this._gbTw) { clearInterval(this._gbTw.t); this._gbTw.t = 0; }
        H.setProperty("transition", tw ? "none" : slow || ease ? GK.map((k) => k + (slow ? " 12s cubic-bezier(.45, 0, .55, 1)" : " .6s cubic-bezier(.4, 0, .2, 1)")).join(", ") : "none");
        H.setProperty("--gbc", solid);
        if (PL) { H.setProperty("--gpa", PL.a); H.setProperty("--gpc", PL.c); H.setProperty("--gpd", PL.d); H.setProperty("--hemma-pa", "var(--gpa)"); }
        if (window._hemmaThemePing) window._hemmaThemePing(slow ? 13000 : ease ? 700 : 0);
        clearTimeout(this._gbET);
        if (tw) {
          let n = 0;
          const hs = this._host.style;
          window._hemmaTween(document.documentElement, GK, tw, 12000, (p) => { if (p >= 1) hs.removeProperty("--nbk"); else hs.setProperty("--nbk", ++n % 2 ? "1" : "0"); }, (this._gbTw = this._gbTw || { t: 0 }));
        } else if (slow && live) this._bdNudgeFor(12300); else if (slow) { clearTimeout(this._gbNT); this._gbNT = setTimeout(() => this._bdNudge(), 12100); } else if (ease) { if (live) this._bdNudgeFor(650); this._gbET = setTimeout(() => { if (!this._gbSlow) H.removeProperty("transition"); if (!live) this._bdNudge(); }, 650); } else { requestAnimationFrame(() => requestAnimationFrame(() => { if (!this._gbSlow) H.removeProperty("transition"); })); this._bdNudge(); }
      }
      const c = "var(--gbc)";
      const mx = (p, w) => `color-mix(in oklab, ${c} ${p}%, ${w})`;
      const rad = (at, end, col) => `radial-gradient(${at}, ${col} 0%, color-mix(in oklab, ${col} 0%, transparent) ${end})`;
      const img = PL ? (phn ? [rad("80% 45% at 100% 42%", "72%", "color-mix(in oklab, var(--gpc) 70%, transparent)"), `linear-gradient(to bottom, var(--gpa) 0%, ${c} 48%, var(--gpd) 100%)`].join(", ")
        : [rad("90% 60% at 8% 0%", "72%", "var(--gpa)"), rad("70% 55% at 100% 38%", "70%", "color-mix(in oklab, var(--gpc) 80%, transparent)"), rad("110% 70% at 50% 100%", "75%", "var(--gpd)"), `linear-gradient(${c}, ${c})`].join(", "))
        : gb === "color" ? `linear-gradient(${c}, ${c})`
        : phn ? `linear-gradient(to bottom, ${mx(dark ? 76 : 60, "#fff")} 0%, ${c} 45%, ${mx(dark ? 62 : 66, "#000")} 100%)`
        : [rad("90% 60% at 8% 0%", "72%", mx(dark ? 78 : 58, "#fff")), rad("70% 55% at 100% 38%", "70%", mx(dark ? 86 : 78, dark ? "#e9c9a8" : "#f2dccb")), rad("110% 70% at 50% 100%", "75%", mx(dark ? 80 : 84, "#000")), `linear-gradient(${c}, ${c})`].join(", ");
      this._host.style.setProperty("--gbi", img);
      document.documentElement.style.setProperty("--hemma-gbi", img);
      document.documentElement.dataset.hemmaPal = PL ? V.hemma_hv_palette || "" : "";
      document.documentElement.dataset.hemmaPm = PL ? pm : "";
      const gv = { "--gbc": solid };
      if (PL) Object.assign(gv, { "--gpa": PL.a, "--gpc": PL.c, "--gpd": PL.d });
      const m = this._styleMem();
      if (!m || !m.glass || m.gph || m.gbi !== img || JSON.stringify(m.gv) !== JSON.stringify(gv)) this._styleMem({ glass: true, gbi: img, gv });
      this._topSync("g");
      return;
    }
    this._topSync(null);
    if (this._host.classList.contains("ph")) this._photoTop(dark);
    const src = page === "room" && room && room.V && room.V.image && !this._host.classList.contains("ph") ? room.V : V;
    const base = String(src.image || "home");
    const img = dark ? (src.image_night || base + "-night") : base;
    const url = `url("${PH(`/hemma_assets/rooms/${img}.jpg`)}")`;
    this._glassPreload(dark);
    this._gphTo = { url, gpg: `url("${PH(`/hemma_assets/rooms-glass/${img}.jpg?v=5`)}")`, srcs: [`/hemma_assets/rooms/${img}.jpg`, `/hemma_assets/rooms-glass/${img}.jpg?v=5`].map((u) => PH(u)) };
    if (this._gph !== url) {
      this._gph = url;
      const gpg = `url("${PH(`/hemma_assets/rooms-glass/${img}.jpg?v=5`)}")`;
      const flip = this._gphDark != null && this._gphDark !== dark;
      this._gphDark = dark;
      const apply = (b1, b2) => { if (this._gph !== url) return; if (flip) this._bgFade(); this._host.style.setProperty("--gph", b1 ? `url("${b1}")` : url); this._host.style.setProperty("--gpg", b2 ? `url("${b2}")` : gpg); this._bdNudge(); };
      const srcs = [`/hemma_assets/rooms/${img}.jpg`, `/hemma_assets/rooms-glass/${img}.jpg?v=5`].map((u) => PH(u));
      if (!this._host.style.getPropertyValue("--gph")) { apply(); srcs.forEach((u) => this._photoBlob(u)); }
      else Promise.all(srcs.map((u) => this._photoBlob(u))).then(([b1, b2]) => requestAnimationFrame(() => apply(b1, b2)));
    }
    const m = this._styleMem();
    if (page === "home" && (!m || !m.glass || m.gph !== url)) this._styleMem({ glass: true, gph: url, gpg: `url("${PH(`/hemma_assets/rooms-glass/${img}.jpg?v=5`)}")` });
    if (!this._lookCleared && !PV) {
      this._lookCleared = true;
      try { const L = JSON.parse(localStorage.getItem("hemma_ha_look") || "null"); if (L && (L.cls || []).includes("hemma-hv")) { localStorage.removeItem("hemma_ha_look"); localStorage.removeItem("hemma_hv_bg"); } } catch (e) {}
    }
  }

  _sceneCfg() {
    if (!this._scc) {
      const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } };
      this._scc = load("hemma_scene_cfg_v1");
      this._scIgn = load("hemma_scene_ignore_v1");
      this._scAsked = new Set();
    }
    return this._scc;
  }

  _sceneFetch(id) {
    const H = this._hass;
    if (!H || this._scDead || this._scAsked.has(id) || !(H.user && H.user.is_admin)) return;
    this._scAsked.add(id);
    const sid = ((H.states[id] || {}).attributes || {}).id;
    if (!sid || !H.callApi) return;
    H.callApi("GET", "config/scene/config/" + sid).then((c) => {
      if (!c || !c.entities) return;
      const changed = JSON.stringify(this._scc[id]) !== JSON.stringify(c);
      this._scc[id] = c;
      try { localStorage.setItem("hemma_scene_cfg_v1", JSON.stringify(this._scc)); } catch (e) {}
      if (changed) this._sceneSync();
    }).catch((e) => { const code = e && (e.status_code || e.status); if (code === 401 || code === 403) this._scDead = true; });
  }

  _sceneActive(id) {
    const S = (this._hass || {}).states || {}, cfg = this._sceneCfg()[id];
    this._sceneFetch(id);
    if (!cfg || !cfg.entities) return false;
    const OFF = new Set(["off", "none", "no effect", "effect_stop", "solid"]);
    const effOff = (v) => v == null || OFF.has(String(v).toLowerCase());
    const eq = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
    const attrs = (t, live) => {
      const la = live.attributes || {};
      if (!effOff(t.effect)) return String(la.effect) === String(t.effect);
      if (t.effect != null && !effOff(la.effect)) return false;
      if (t.brightness != null && t.brightness !== la.brightness) return false;
      if (t.color_mode != null && t.color_mode !== la.color_mode) return false;
      if (t.color_mode === "color_temp") { if (t.color_temp_kelvin != null && t.color_temp_kelvin !== la.color_temp_kelvin) return false; }
      else if (t.color_mode != null && t.rgb_color != null && !eq(t.rgb_color, la.rgb_color)) return false;
      return true;
    };
    const ign = new Set(this._scIgn[id] || []);
    let n = 0;
    for (const eid of Object.keys(cfg.entities)) {
      if (ign.has(eid)) continue;
      const t = cfg.entities[eid], live = S[eid];
      if (!live || String(t.state) !== String(live.state)) return false;
      if (String(t.state) === "on" && eid.startsWith("light.") && !attrs(t, live)) return false;
      n++;
    }
    return n > 0;
  }

  _sceneSync() {
    this._root.querySelectorAll(".sc[data-sc]").forEach((b) => {
      const id = b.dataset.sc;
      b.classList.toggle("on", (this._sceneOn && this._sceneOn[id] > Date.now()) || this._sceneActive(id));
    });
  }

  _photoTop(dark) {
    const V = this._dashV || {}, base = String(V.image || "home"), img = dark ? (V.image_night || base + "-night") : base, u = PH(`/hemma_assets/rooms/${img}.jpg`);
    if (this._ptcSrc === u) return;
    this._ptcSrc = u;
    this._photoBlob(u).then((b) => {
      if (!b || this._ptcSrc !== u) return;
      const im = new Image();
      im.onload = () => {
        if (this._ptcSrc !== u) return;
        try {
          const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
          c.width = 24; c.height = 24;
          x.drawImage(im, 0, 0, 24, 24);
          const d = x.getImageData(0, 0, 24, 3).data, t = [0, 0, 0];
          for (let i = 0; i < d.length; i += 4) { t[0] += d[i]; t[1] += d[i + 1]; t[2] += d[i + 2]; }
          const n = d.length / 4, w = dark ? [0, 0, 0, 0.3] : [18, 16, 14, 0.2], k = 0.88;
          const rgb = t.map((v, i) => Math.round((v / n) * k * (1 - w[3]) + w[i] * w[3]));
          document.documentElement.style.setProperty("--hemma-ptc", `rgb(${rgb.join(",")})`);
          if (window._hemmaThemePing) window._hemmaThemePing(0);
        } catch (e) {}
      };
      im.src = b;
    });
  }

  _topSync(mode) {
    const C = document.documentElement.classList, ph = this.isConnected && this._host.classList.contains("ph") && this._isGlass();
    if (!document.getElementById("ntop-css")) {
      const st = document.createElement("style");
      st.id = "ntop-css";
      st.textContent = "html.hemma-gtop.hemma-gpal{--hemma-t0:var(--hemma-pa)!important;}html.hemma-gtop{--hemma-t0:color-mix(in oklab, var(--gbc, #5d6a6e) 60%, #fff);--hemma-top:color-mix(in srgb, var(--hemma-t0) 80%, rgb(18,16,14));}html.hemma-gtop.hemma-gnight{--hemma-t0:color-mix(in oklab, var(--gbc, #5d6a6e) 76%, #fff);--hemma-top:color-mix(in srgb, color-mix(in srgb, var(--hemma-t0) 70%, #000) 92%, #fff);}html.hemma-gtop.hemma-gcolor{--hemma-top:color-mix(in srgb, var(--gbc, #5d6a6e) 80%, rgb(18,16,14));}html.hemma-gtop.hemma-gcolor.hemma-gnight{--hemma-top:color-mix(in srgb, color-mix(in srgb, var(--gbc, #5d6a6e) 70%, #000) 92%, #fff);}html.hemma-ptop{--hemma-top:var(--hemma-ptc, #1c1c1e);}";
      document.head.appendChild(st);
    }
    const g = ph && mode === "g", p = ph && mode === null, night = this._host.classList.contains("night"), V = this._dashV || {}, col = g && (V.hemma_hv_backdrop_phone || V.hemma_hv_backdrop) === "color";
    if (C.contains("hemma-gtop") === g && C.contains("hemma-ptop") === p && C.contains("hemma-gnight") === (g && night) && C.contains("hemma-gcolor") === col) return;
    C.toggle("hemma-gtop", g);
    C.toggle("hemma-ptop", p);
    C.toggle("hemma-gnight", g && night);
    C.toggle("hemma-gcolor", col);
    if (window._hemmaThemePing) window._hemmaThemePing(0);
  }

  _photoBlob(u) {
    const C = this._pblob || (this._pblob = new Map());
    if (!C.has(u)) {
      C.set(u, fetch(u, { credentials: "same-origin" })
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((b) => { const bu = URL.createObjectURL(b), im = new Image(); im.src = bu; return (im.decode ? im.decode() : Promise.resolve()).then(() => { C.set(u, Promise.resolve(bu)); this._pblobIm = (this._pblobIm || []).concat(im).slice(-24); return bu; }, () => bu); })
        .catch(() => { C.delete(u); return null; }));
    }
    return C.get(u);
  }

  _glassPic(u) {
    const keep = this._glassPics || (this._glassPics = new Map());
    if (!keep.has(u)) { const i = new Image(); i.decoding = "async"; i.src = u; keep.set(u, i); }
    return keep.get(u);
  }

  _mphPic(raw) {
    const c = this._mphCache || (this._mphCache = new Map());
    if (c.has(raw)) return c.get(raw);
    const im = new Image();
    im.decoding = "async";
    im.src = raw;
    const p = Promise.race([im.decode ? im.decode() : new Promise((r) => { im.onload = r; im.onerror = r; }), new Promise((r) => setTimeout(r, 1500))]).then(() => im, () => im);
    c.set(raw, p);
    return p;
  }

  _glassPreload(dark) {
    const ph = this._host.classList.contains("ph"), sig = (dark ? "n" : "d") + (ph ? "p" : this._layout ? this._layout.rooms.length : 0);
    if (this._glassPre === sig || !this._layout) return;
    this._glassPre = sig;
    const V = this._dashV || {};
    [V].concat(ph ? [] : this._layout.rooms.map((r) => r.V || {})).forEach((src) => {
      const base = String(src.image || V.image || "home"), img = dark ? (src.image_night || base + "-night") : base;
      this._photoBlob(PH(`/hemma_assets/rooms/${img}.jpg`));
      this._photoBlob(PH(`/hemma_assets/rooms-glass/${img}.jpg?v=5`));
    });
  }

  _focusOn() {
    if (this._host.classList.contains("ph")) return false;
    const V = this._dashV;
    if (!V) { try { return localStorage.getItem("hemma_native_focus") === "1"; } catch (e) { return false; } }
    const t = this._host.classList.contains("tab") ? V.home_layout_tablet : "";
    const on = t === "focus" ? true : t === "overview" ? false : V.home_layout !== "overview";
    try { if (!PV) localStorage.setItem("hemma_native_focus", on ? "1" : "0"); } catch (e) {}
    return on;
  }

  _roomChips(room) {
    const V = room.V || {}, B = window.hemmaBadges, saved = this._chipV, savedRm = this._chipRm;
    this._chipV = V;
    this._chipRm = room;
    const i = this._layout.rooms.indexOf(room);
    const auto = (k) => V["show_" + k] !== false && !this._custom(k, V) && (k === "lights" ? this._lightEnts(room).length > 0 : k === "energy" ? !!this._energyPid(V) : k === "climate" ? this._catEnts(room, "climate", ["climate"]).length + this._areaSensor(room, "temperature").length > 0 : k === "media" ? this._catEnts(room, "media", ["media_player"]).length > 0 : k === "security" ? this._secAuto(room).any : false);
    const on = (k) => (["climate", "lights", "media", "security", "energy"].includes(k) && !this._custom(k, V) ? auto(k) : B && B.on ? !!B.on(k, V, "room") : false);
    try { return this._chips(null, on).replace('<div class="chips">', `<div class="chips" data-room="${i}">`); } catch (e) { return ""; } finally { this._chipV = saved; this._chipRm = savedRm; }
  }

  _fwxHtml() {
    if (this._host.classList.contains("fd")) return "";
    if (this._host.classList.contains("tab")) return "";
    const V = this._dashV || {}, wid = V.weather_entity || Object.keys(this._hass.states).find((k) => k.indexOf("weather.") === 0);
    const w = window.hemmaWxLine ? window.hemmaWxLine(this._hass, wid, V.weather_temp_sensor) : null;
    return w ? `<div class="fwx">${w.t}° ${esc(w.cond || "")}</div>` : "";
  }

  _focusBody(page, room, title) {
    let row = "";
    if (page === "home") {
      const fav = (this._rows || []).find((r) => r.fav);
      this._cards = [];
      row = fav && !this._favEmpty(fav) ? `<div class="fgrp"><div class="fgl">${esc(T("nav.favorites", fav.name || "Favorites"))}</div>${this._grid("home|" + fav.name, fav.cards, true)}</div>` : "";
    } else {
      this._cards = [];
      row = this._grid("room|" + room.name + "|", (room.cards || []).filter((c) => c.entity), true);
    }
    if (!/class="t[ "]/.test(row) && this._pageCams()) row += FGHOST;
    const chips = page === "home" ? this._chips(null) : this._roomChips(room);
    return `<div class="fhero">${this._fwxHtml()}<h1>${esc(title)}</h1>${chips}</div><div class="frow${page === "home" && row ? " fgs" : ""}">${row}</div>`;
  }

  _focusCatBody(k, title, gauges) {
    const cat = (c) => this._rowCat(c), groups = [], scope = this._catRoom != null ? this._layout.rooms[this._catRoom] || null : null;
    this._cards = [];
    let people = "";
    if (k === "people") {
      const V = this._chipV || {}, S = this._hass.states, ids = Object.keys(S).filter((id) => id.indexOf("person.") === 0);
      const pick = [1, 2, 3, 4].map((n) => V["presence_entity_" + n]).filter(Boolean);
      const list = (pick.length ? pick : ids).filter((id) => S[id]).map((entity) => ({ entity }));
      if (list.length) people = `<div class="fgrp"><div class="grid">${list.map((t) => this._tileHtml(t, { name: "" })).join("")}</div></div>`;
    } else (this._rows || []).forEach((row) => {
      if (row.fav || (scope && row.name !== scope.name)) return;
      let list = row.cards.filter((c) => cat(c) === k);
      if (k === "lights") list = this._expand(row.name, list);
      if (list.length) groups.push({ name: row.name, list });
    });
    const fav = !scope && k !== "people" && k !== "lights" && (this._rows || []).find((r) => r.fav);
    if (fav) {
      const seen = new Set(groups.flatMap((g) => g.list.map((c) => c.entity)));
      const only = fav.cards.filter((c) => cat(c) === k && !seen.has(c.entity));
      if (only.length) groups.unshift({ name: T("mobile.favorites", "Favorites"), list: only, key: "Favorites" });
    }
    const en = k === "energy" && customElements.get("hemma-energy-card");
    const rows = groups.map((g, i) => `<div class="fgrp" data-g="${i}"><div class="fgl">${esc(g.name)}</div>${this._grid("cat|" + k + "|" + (g.key || g.name), g.list, true)}</div>`).join("");
    const cams = k === "security" && !!this._pageCams();
    const ghost = cams && !groups.length ? FGHOST : "";
    let slot = "";
    if (gauges) slot = `<div class="bds cbds fsum">${gauges}</div>`;
    else if (groups.length > 1 && k !== "media" && groups.reduce((n, g) => n + g.list.length, 0) > 6) slot = `<div class="chips frooms" data-k="${esc(k)}">${groups.map((g, i) => `<button type="button" class="chip" data-fg="${i}" data-gn="${esc(g.name)}"${k === "lights" ? ' style="--c:var(--hemma-badge-light-color, #FFCC00)"' : ""}><i style="--i:${k === "lights" ? this._icon("light") : g.key === "Favorites" ? this._icon("favorites") : this._roomIconAt(g.name)}"></i><span><b>${esc(g.name)}</b><span></span></span></button>`).join("")}</div>`;
    else if (!groups.length && !people && !en && !cams && k !== "media") slot = `<div class="fempty">${esc(T("native.nothing", "Nothing here yet."))}</div>`;
    const back = `<div class="fwx"><button type="button" class="fback"><svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2 2.5 10 10 18"/></svg>${esc(scope ? scope.name : T("nav.home", "Home"))}</button></div>`;
    return `<div class="fhero fcat">${back}<h1>${esc(title)}</h1>${this._chips(k)}${slot}</div><div class="frow fgs">${en ? '<div class="fgrp fen"><div class="encard"></div></div>' : ""}${people}${rows}${ghost}</div>`;
  }

  _fenFit() {
    const R = this._root, main = R.querySelector(".main:not(.prev)"), fen = main && main.querySelector(".frow .fen"), en = fen && fen.querySelector("hemma-energy-card"), sr = en && en.shadowRoot;
    const chips = main && main.querySelector(".fhero .chips"), fr = main && main.querySelector(".frow");
    if (!sr || !chips || !fr || !sr.querySelector(".chart")) return;
    const key = innerWidth + "x" + innerHeight + "/" + Math.round(fr.getBoundingClientRect().width) + (this._host.classList.contains("tab") ? "t" : "");
    if (key === this._fenKey) return;
    let st = sr.querySelector("style.fenfit");
    if (!st) { st = document.createElement("style"); st.className = "fenfit"; sr.appendChild(st); }
    const base = FEN_BASE + (this._host.classList.contains("tab") ? " .cat-cards.en-row > .cat-en:first-child { position: relative; } .cat-cards.en-row > .cat-en:first-child .lgs, .cat-cards.en-row > .cat-en:first-child .k { display: none !important; } .cat-cards.en-row > .cat-en:first-child .seg { position: absolute; top: 22px; right: 22px; width: 228px; margin: 0; }" : "");
    st.textContent = base;
    const chart = sr.querySelector(".chart");
    if (!chart) return;
    const h0 = chart.getBoundingClientRect().height, er = en.getBoundingClientRect(), floor = fr.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(fr).paddingBottom) || 0);
    const cr = chips.getBoundingClientRect();
    const room = floor - (cr.bottom + 30);
    const h = Math.max(120, Math.min(h0, h0 - (er.height - room)));
    if (h < h0 - 0.5) st.textContent = base + ` .chart, .chart svg.enc { height: ${Math.round(h)}px !important; }`;
    this._fenKey = key;
  }

  _sheetBlur(ref, have) {
    const el = have || document.createElement("div");
    el.className = "sblr";
    if (!have) ref.parentNode.insertBefore(el, ref.nextSibling);
    const cs = getComputedStyle(el), bf = cs.backdropFilter && cs.backdropFilter !== "none" ? cs.backdropFilter : "blur(40px)", bg = cs.backgroundColor;
    const zero = bf.replace(/blur\([^)]*\)/, "blur(0px)"), clear = bg.replace(/rgba?\(([^,]+),([^,]+),([^,)]+)(?:,[^)]*)?\)/, "rgba($1,$2,$3,0)");
    return { el, on: { backdropFilter: bf, webkitBackdropFilter: bf, backgroundColor: bg }, off: { backdropFilter: zero, webkitBackdropFilter: zero, backgroundColor: clear } };
  }

  _accSync() {
    const V = this._dashV || {}, raw = String(V.sidebar_icon_color || ""), legacy = raw.indexOf("hv-album-accent") >= 0;
    const bgAcc = raw.indexOf("from var(--hv-bg)") >= 0, mini = this._host.classList.contains("mini");
    const lt0 = this._host.classList.contains("lt"), gbd = !mini && this._host.classList.contains("gbd");
    const base = legacy ? "" : bgAcc ? (mini ? (lt0 ? "oklch(from var(--hv-bg) 0.5 max(calc(c * 2.4), 0.1) h)" : "oklch(from var(--hv-bg) 0.9 min(max(calc(c * 2), 0.08), 0.14) h)") : gbd ? (lt0 ? "oklch(from var(--gbc) 0.5 max(calc(c * 2.4), 0.1) h)" : "oklch(from var(--gbc) 0.82 min(max(calc(c * 2.4), 0.09), 0.15) h)") : "") : raw, art = (V.hemma_accent_artwork === true || (legacy && V.hemma_accent_artwork !== false)) && !(bgAcc && gbd && V.hemma_hv_color === "album"), glass = this._isGlass();
    if (art && glass) this._accArt(); else this._accArtStop();
    const lit = this._host.classList.contains("lt") ? "0.45 min(max(calc(c * 2.2), 0.08), 0.14)" : "0.8 min(max(calc(c * 1.8), 0.08), 0.14)";
    const t = (!art ? base : glass ? (this._accRGB ? `oklch(from rgb(${this._accRGB}) ${lit} h)` : base) : `var(--hv-album-accent, ${base || "var(--hemma-color-orange, #FF9230)"})`) || "var(--hemma-color-orange, #FF9230)";
    this._host.style.setProperty("--acc0", base || "var(--hemma-color-orange, #FF9230)");
    if (t === this._accT) return;
    this._accT = t;
    if (t.indexOf("hv-album-accent") >= 0) { document.documentElement.toggleAttribute("data-hv-album-accent", true); try { if (window._hemmaHV && window._hemmaHV.poke) window._hemmaHV.poke(); } catch (e) {} }
    if (t) this._host.style.setProperty("--acc", t); else this._host.style.removeProperty("--acc");
    this._host.classList.toggle("acc", !!t);
  }

  _accArt() {
    if (this._accTick) return;
    const step = () => {
      const a = this._tileArt() || (window.hemmaNowArt ? window.hemmaNowArt() : "");
      if (a) this._accAt = Date.now();
      if (!a && this._accRGB && Date.now() - (this._accAt || 0) < 30000) return;
      if (a === this._accSrc) return;
      this._accSrc = a;
      const set = (c) => { if (this._accSrc !== a) return; this._accRGB = c ? c.join(",") : null; try { if (c && a) localStorage.setItem("hemma_hv_album", JSON.stringify({ a, c })); } catch (e) {} this._accSync(); };
      if (!a) set(null); else (window.hemmaAlbumColor ? window.hemmaAlbumColor(a) : Promise.resolve(null)).then(set, () => set(null));
    };
    this._accTick = setInterval(step, 4000);
    if (!this._accRGB) { try { const last = JSON.parse(localStorage.getItem("hemma_hv_album") || "null"); if (last && last.a && Array.isArray(last.c)) { this._accRGB = last.c.join(","); this._accSrc = last.a; this._accAt = 0; this._accSync(); } } catch (e) {} }
    step();
  }

  _tileArt() {
    let r = null;
    try { r = (this._npList() || []).find((x) => x && x.playing && x.art); } catch (e) {}
    if (!r) return "";
    const at = (this._hass.states[r.entity] || {}).attributes || {}, far = /^https?:/i.test(String(r.art)) && !String(r.art).startsWith(location.origin);
    return (far && (at.entity_picture_local || at.entity_picture)) || r.art;
  }

  _gbdArtOn() {
    if (this._gbdTick) return;
    const key = (u) => (window._hemmaArtKey ? window._hemmaArtKey(u) : String(u || ""));
    if (!this._gbdCover) { try { const last = JSON.parse(localStorage.getItem("hemma_hv_album") || "null"); if (last && last.a && Array.isArray(last.c)) { this._gbdCover = last.c; this._gbdSrc = last.a; this._gbdTri = Array.isArray(last.t) ? last.t : null; } } catch (e) {} }
    const step = () => {
      const a = this._tileArt() || (window.hemmaNowArt ? window.hemmaNowArt() : "");
      if (a) this._gbdAt = Date.now();
      if (!a && this._gbdCover && Date.now() - (this._gbdAt || 0) < 30000) return;
      if (key(a) === key(this._gbdSrc)) return;
      this._gbdSrc = a;
      const set = (c, t) => { if (this._gbdSrc !== a) return; this._gbdCover = c || null; this._gbdTri = t || null; this._gbSlow = true; try { if (c && a) localStorage.setItem("hemma_hv_album", JSON.stringify({ a, c, t: t || null })); } catch (e) {} if (this._gbArgs && this.isConnected) this._glassBg(...this._gbArgs); };
      const tri = (this._dashV || {}).hemma_hv_art === "blend" && window.hemmaAlbumTriad ? window.hemmaAlbumTriad(a).catch(() => null) : Promise.resolve(null);
      if (!a) set(null); else Promise.all([window.hemmaAlbumColor ? window.hemmaAlbumColor(a) : Promise.resolve(null), tri]).then(([c, t]) => set(c, t), () => set(null));
    };
    this._gbdTick = setInterval(step, 4000);
    step();
  }

  _gbdArtOff() {
    if (!this._gbdTick) return;
    clearInterval(this._gbdTick);
    this._gbdTick = 0; this._gbdSrc = undefined; this._gbdCover = null; this._gbdTri = null;
  }

  _accArtStop() {
    if (!this._accTick) return;
    clearInterval(this._accTick);
    this._accTick = 0; this._accSrc = undefined; this._accRGB = null;
  }

  _tabBar(page) {
    this._accSync();
    const R = this._root, on = this._host.classList.contains("ph") && ![false, "false"].includes((this._dashV || {}).phone_tab_bar) && !this._edit;
    this._host.classList.toggle("tbar", on);
    let nav = R.querySelector(".mnav");
    if (!on) { if (nav) nav.remove(); return; }
    if (!nav) {
      const grid = "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2.4"/><rect x="13" y="3" width="8" height="8" rx="2.4"/><rect x="3" y="13" width="8" height="8" rx="2.4"/><rect x="13" y="13" width="8" height="8" rx="2.4"/></svg>') + "')";
      const b = (k, l, ic) => `<button type="button" data-k="${k}"><i style="--i:${ic}"></i>${esc(l)}</button>`;
      nav = document.createElement("nav");
      nav.className = "mnav";
      nav.setAttribute("aria-label", T("nav.navigation", "Navigation"));
      nav.innerHTML = b("home", T("nav.home", "Home"), this._icon("home")) + b("rooms", T("nav.rooms", "Rooms"), this._icon("door-closed")) + b("devices", T("native.devices", "Devices"), grid);
      nav.querySelector('[data-k="home"]').onclick = () => { const m = this._root.querySelector(".main:not(.under)"); if (this._page === "home" && m && m.scrollTop > 0) m.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); else this._go("home"); };
      nav.querySelector('[data-k="rooms"]').onclick = (e) => this._tabMenu(e.currentTarget, "rooms");
      nav.querySelector('[data-k="devices"]').onclick = (e) => this._tabMenu(e.currentTarget, "devices");
      nav.insertAdjacentHTML("afterbegin", NAVU);
      R.appendChild(nav);
    }
    const sel = page === "home" ? "home" : page === "room" || (this._catRoom != null && this._layout && this._layout.rooms[this._catRoom]) ? "rooms" : page === "scenes" ? "" : "devices";
    const was = nav.querySelector("button.on"), fill = was ? getComputedStyle(was).backgroundColor : "";
    nav.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.k === sel));
    const now = nav.querySelector("button.on");
    if (was && now && was !== now && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) this._tabLens(nav, was, now, fill);
    nav.style.background = "";
    this._pillShape(nav);
  }

  _fontSet(f) {
    const STACKS = { inter: '"Inter", -apple-system, BlinkMacSystemFont, system-ui, sans-serif', hanken: '"Hanken Grotesk", -apple-system, BlinkMacSystemFont, system-ui, sans-serif', system: '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif' };
    const want = STACKS[String(f || "").trim().toLowerCase()] || "";
    if (want === this._fontNow) return;
    this._fontNow = want;
    let el = document.getElementById("hemma-font-v1");
    if (want === STACKS.hanken && !document.getElementById("hemma-panel-fontfaces")) { const l = document.createElement("link"); l.id = "hemma-panel-fontfaces"; l.rel = "stylesheet"; l.href = "/hemma_assets/fonts/hanken-grotesk.css"; document.head.appendChild(l); }
    if (!want) { if (el) el.remove(); this._host.style.removeProperty("--nfont"); return; }
    if (!el) { el = document.createElement("style"); el.id = "hemma-font-v1"; document.head.appendChild(el); }
    const css = "html{--primary-font-family:" + want + " !important;}";
    if (el.textContent !== css) el.textContent = css;
    this._host.style.setProperty("--nfont", want);
  }

  _bellCut() {
    const b = this._root.querySelector(".pill .bc"), btn = b && b.parentNode, i = btn && btn.querySelector("i");
    if (!i) return;
    let wr = i.parentNode.classList.contains("bcw") ? i.parentNode : null;
    const on = b.classList.contains("on") && this._host.classList.contains("mini") && !this._host.classList.contains("ph");
    if (!on) { if (wr) { wr.style.removeProperty("-webkit-mask"); wr.style.removeProperty("mask"); } return; }
    if (!wr) { wr = document.createElement("span"); wr.className = "bcw"; i.before(wr); wr.appendChild(i); }
    const ir = wr.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (!ir.width || !br.width) return;
    const cx = br.left + br.width / 2 - ir.left, cy = br.top + br.height / 2 - ir.top, r = Math.max(br.width, br.height) / 2 + 1.2;
    const hole = `radial-gradient(circle ${r.toFixed(2)}px at ${cx.toFixed(2)}px ${cy.toFixed(2)}px, transparent ${r.toFixed(2)}px, #000 ${(r + 0.6).toFixed(2)}px)`;
    wr.style.setProperty("-webkit-mask", hole);
    wr.style.setProperty("mask", hole);
  }



  _capsules() {
    const ro = this._capRO || (this._capRO = new ResizeObserver((es) => es.forEach((e) => this._capOne(e.target))));
    this._root.querySelectorAll(".chip, .hdr .nav, .mnav, .hdr .pill").forEach((c) => { if (!c._cap) { c._cap = 1; ro.observe(c); } c._capK = null; this._capOne(c); });
  }


  _capPath(w, h) {
    const R = h / 2, rad = (d) => d * Math.PI / 180;
    let sm = 0.8;
    if ((1 + sm) * R * 2 > w - 1) sm = Math.max(0, (w - 1) / (2 * R) - 1);
    const p = (1 + sm) * R, am = 90 * (1 - sm), arcLen = Math.sin(rad(am / 2)) * R * Math.SQRT2, al = (90 - am) / 2, p34 = R * Math.tan(rad(al / 2)), be = 45 * sm, c = p34 * Math.cos(rad(be)), d = c * Math.tan(rad(be)), b = (p - arcLen - c - d) / 3, a = 2 * b, sx = arcLen + d;
    const W = w - 1, X = (n) => (n + 0.5).toFixed(2), f = (n) => n.toFixed(2);
    return `M${X(p)} 0 L${X(W - p)} 0 C${X(W - p + a)} 0 ${X(W - p + a + b)} 0 ${X(W - sx)} ${f(d)} A${f(R)} ${f(R)} 0 0 1 ${X(W)} ${f(R)} A${f(R)} ${f(R)} 0 0 1 ${X(W - sx)} ${f(h - d)} C${X(W - p + a + b)} ${f(h)} ${X(W - p + a)} ${f(h)} ${X(W - p)} ${f(h)} L${X(p)} ${f(h)} C${X(p - a)} ${f(h)} ${X(p - a - b)} ${f(h)} ${X(sx)} ${f(h - d)} A${f(R)} ${f(R)} 0 0 1 ${X(0)} ${f(R)} A${f(R)} ${f(R)} 0 0 1 ${X(sx)} ${f(d)} C${X(p - a - b)} 0 ${X(p - a)} 0 ${X(p)} 0 Z`;
  }

  _shadowSplit(v) {
    const parts = [], out = [];
    let depth = 0, cur = "";
    for (const ch of String(v || "none")) { if (ch === "(") depth++; if (ch === ")") depth--; if (ch === "," && !depth) { parts.push(cur.trim()); cur = ""; } else cur += ch; }
    if (cur.trim()) parts.push(cur.trim());
    let rim = null, rimW = 0;
    parts.forEach((p) => {
      if (p === "none") return;
      if (/\binset\b/.test(p)) {
        const col = (p.match(/(rgba?\([^)]*\)|oklab\([^)]*\)|color\([^)]*\)|#[0-9a-f]+)/i) || [])[1], nums = p.replace(/(rgba?|oklab|color)\([^)]*\)/gi, "").match(/-?[\d.]+px/g) || [];
        if (col && nums.length >= 4 && parseFloat(nums[0]) === 0 && parseFloat(nums[1]) === 0 && parseFloat(nums[2]) === 0 && !rim) { rim = col; rimW = parseFloat(nums[3]) || 0.5; return; }
      }
      out.push(p);
    });
    return { outer: out.join(", "), rim, rimW };
  }

  _capOne(el) {
    if (!el.isConnected) return;
    const bar = !el.classList.contains("chip");
    if (bar && el._capHold) return;
    if (bar && !this._host.classList.contains("mini")) { el.classList.remove("capb"); return; }
    const cs = getComputedStyle(el), cb = cs.boxSizing === "content-box", n = (v) => parseFloat(v) || 0;
    const w = n(cs.width) + (cb ? n(cs.paddingLeft) + n(cs.paddingRight) + n(cs.borderLeftWidth) + n(cs.borderRightWidth) : 0), h = n(cs.height) + (cb ? n(cs.paddingTop) + n(cs.paddingBottom) + n(cs.borderTopWidth) + n(cs.borderBottomWidth) : 0);
    if (!w || !h || h > w) return;
    const k = w.toFixed(3) + "x" + h.toFixed(3) + (bar ? this._host.className : "");
    if (el._capK === k && (bar ? el.classList.contains("capb") : el.style.clipPath)) return;
    el._capK = k;
    if (!bar) { el.style.clipPath = `path("${this._capPath(w, h)}")`; el.classList.add("cap"); return; }
    el.classList.remove("capb");
    const c2 = getComputedStyle(el);
    el.style.setProperty("--capbg", c2.backgroundColor);
    el.style.setProperty("--capbi", c2.backgroundImage);
    el.style.setProperty("--capbf", c2.backdropFilter || c2.webkitBackdropFilter || "none");
    const d = this._capPath(w, h), sh = this._shadowSplit(c2.boxShadow);
    el.style.setProperty("--capp", `path("${d}")`);
    el.style.setProperty("--capsh", sh.outer || "none");
    el.style.setProperty("--caprim", sh.rim ? `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><path d='${d}' fill='none' stroke='${sh.rim}' stroke-width='${sh.rimW * 2}'/></svg>`)}")` : "none");
    el.classList.add("capb");
  }



  _isC(id) {
    const u = String((((this._hass.states[id] || {}).attributes || {}).unit_of_measurement) || "");
    if (u) return u.indexOf("C") >= 0;
    return String((((this._hass.config || {}).unit_system || {}).temperature) || "").indexOf("C") >= 0;
  }

  _rgbaNums(f, def) {
    const s = String(f || "");
    if (/^rgba?\(/i.test(s)) { const n = s.match(/[\d.]+/g); if (n) return n.map(Number); }
    try {
      const c = this._rgbCtx || (this._rgbCtx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true }));
      c.clearRect(0, 0, 1, 1);
      c.fillStyle = "rgba(0,0,0,0)";
      c.fillStyle = s;
      c.fillRect(0, 0, 1, 1);
      const d = c.getImageData(0, 0, 1, 1).data;
      if (d[3]) return [d[0], d[1], d[2], +(d[3] / 255).toFixed(3)];
    } catch (e) {}
    return def.slice();
  }


  _tabLens(nav, from, to, fill, gk = 1) {
    const live = nav.querySelector(".nbub"), nr = nav.getBoundingClientRect(), fr = from.getBoundingClientRect(), r = to.getBoundingClientRect();
    const c = this._rgbaNums(fill || "rgba(255,255,255,.16)", [255, 255, 255, 0.16]), alpha = c.length > 3 ? +c[3] : 1, glass = this._isGlass();
    const H = r.height, top = r.top - nr.top, L1 = r.left - nr.left, R1 = L1 + r.width;
    let cur = { L: fr.left - nr.left, R: fr.right - nr.left, vL: 0, vR: 0 };
    const S = nav._tbS;
    if (live && S) { const n = Math.min(S.sL.xs.length - 1, Math.floor((performance.now() - S.t0) / 1000 / S.dt)); cur = { L: S.sL.xs[n], R: S.sR.xs[Math.min(n, S.sR.xs.length - 1)], vL: S.sL.vs[n] || 0, vR: S.sR.vs[n] || 0 }; }
    nav.querySelectorAll(".nbub").forEach((n) => n.remove());
    const pc = '<i class="c"></i><i class="m"></i><i class="c"></i>', B = document.createElement("div");
    B.className = "nbub";
    B.innerHTML = `<div class="bw">${glass ? `<div class="bs">${pc}</div>` : ""}<div class="bb">${pc}</div>${glass ? '<i class="gl"></i>' : ""}</div>`;
    Object.assign(B.style, { top: top + "px", height: H + "px" });
    B.querySelectorAll(".c").forEach((e) => { e.style.width = H + "px"; });
    B.querySelectorAll(".bb i, .bs i").forEach((e) => { e.style.background = `rgb(${c[0]} ${c[1]} ${c[2]})`; });
    B.querySelector(".bb").style.opacity = alpha;
    nav.prepend(B);
    nav.classList.add("lensing");
    const dt = 1 / 120, sim = (x0, v0, x1, resp, z) => {
      const w = 2 * Math.PI / resp, kk = w * w, cc = 2 * z * w, xs = [x0], vs = [v0];
      let x = x0, v = v0;
      for (let i = 0; i < 240; i++) { for (let q = 0; q < 4; q++) { v += (-kk * (x - x1) - cc * v) * dt / 4; x += v * dt / 4; } xs.push(x); vs.push(v); if (i > 6 && Math.abs(x - x1) < 0.15 && Math.abs(v) < 4) break; }
      return { xs, vs };
    };
    const right = (L1 + R1) / 2 > (cur.L + cur.R) / 2, fast = { r: 0.3, z: glass ? 0.7 : 0.8 }, soft = { r: 0.42, z: glass ? 0.84 : 0.9 };
    const sL = sim(cur.L, cur.vL, L1, (right ? soft : fast).r, (right ? soft : fast).z), sR = sim(cur.R, cur.vR, R1, (right ? fast : soft).r, (right ? fast : soft).z);
    const n = Math.max(sL.xs.length, sR.xs.length), at = (q, i) => q.xs[Math.min(i, q.xs.length - 1)], vat = (q, i) => (i < q.vs.length ? q.vs[i] : 0);
    const dist = Math.max(40, Math.abs((L1 + R1) / 2 - (cur.L + cur.R) / 2)), kl = [], kr = [], km = [], kg = [], kb = [], ks = [], kw = [];
    for (let i = 0; i < n; i++) {
      const o = i / (n - 1), L = at(sL, i), Rr = Math.max(L + H, at(sR, i));
      kl.push({ offset: o, transform: `translateX(${L}px)` });
      kr.push({ offset: o, transform: `translateX(${Rr - H}px)` });
      km.push({ offset: o, transform: `translateX(${L + H / 2}px) scaleX(${Math.max(0, Rr - L - H) / 100})` });
      if (glass) {
        const v = Math.abs((vat(sL, i) + vat(sR, i)) / 2), raw = Math.min(1, v / (dist * 2.2)), lift = Math.min(i / 7, 1) * raw * raw * (3 - 2 * raw);
        kg.push({ offset: o, opacity: (0.18 * gk * lift).toFixed(3), transform: `translateX(${L - 4}px) scaleX(${((Rr - L + 8) / 100).toFixed(4)})` });
        kb.push({ offset: o, opacity: (alpha * (1 - 0.4 * lift)).toFixed(3) });
        ks.push({ offset: o, opacity: (0.16 * gk * lift).toFixed(3) });
        kw.push({ offset: o, transform: `scaleY(${(1 + 0.18 * lift).toFixed(4)})` });
      }
    }
    const opt = { duration: (n - 1) * dt * 1000, easing: "linear", fill: "both" }, anims = [];
    B.querySelectorAll(".bb, .bs").forEach((g) => { const [l, m, rr] = g.querySelectorAll("i"); anims.push(l.animate(kl, opt), m.animate(km, opt), rr.animate(kr, opt)); });
    if (glass) anims.push(B.querySelector(".gl").animate(kg, opt), B.querySelector(".bb").animate(kb, opt), B.querySelector(".bs").animate(ks, opt), B.querySelector(".bw").animate(kw, opt));
    nav._tbS = { sL, sR, dt, t0: performance.now() };
    const done = () => { if (!B.isConnected || nav.querySelector(".nbub") !== B) return; B.remove(); nav.classList.remove("lensing"); nav._tbS = null; };
    anims[0].finished.then(done, () => {});
  }

  _segSlide(g) {
    let k = g.querySelector(":scope > .knob");
    const on = g.querySelector("button.on");
    if (!on) return;
    if (!k) { k = document.createElement("i"); k.className = "knob"; g.prepend(k); }
    const gr = g.getBoundingClientRect(), r = on.getBoundingClientRect();
    if (!gr.width) return;
    const L1 = r.left - gr.left, R1 = L1 + r.width, last = g._segAt;
    k.style.width = r.width + "px"; k.style.height = r.height + "px"; k.style.top = (r.top - gr.top) + "px";
    k.style.transform = `translateX(${L1}px)`;
    g._segAt = { L: L1, R: R1 };
    if (!last || Math.abs(last.L - L1) < 0.5 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    k.animate([{ transform: `translateX(${last.L}px)`, width: (last.R - last.L) + "px" }, { transform: `translateX(${L1}px)`, width: (R1 - L1) + "px" }], { duration: 340, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
  }

  _tabMenu(btn, kind) {
    const page = this._page || "room";
    const mask = (ic) => `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:${ic} center/contain no-repeat;mask:${ic} center/contain no-repeat"></i>`;
    const items = kind === "rooms"
      ? this._layout.rooms.map((r, i) => ({ label: r.name, icon: mask(this._roomIconAt(r.name)), cur: page === "room" && i === this._room, run: () => { this._room = i; this._go("room", i); } }))
      : CATS.map(([k, l, ic]) => ({ label: categoryLabel(k, l), icon: mask(this._icon(ic)), cur: page === k, run: () => { this._catRoom = null; this._go(k); } }));
    items.cls = "mm mnavm";
    try { window.dispatchEvent(new CustomEvent("haptic", { detail: "light" })); } catch (e) {}
    items.center = true;
    items.up = true;
    this._macMenu(btn, items);
    const h = this._host.classList, ic = h.contains("glass") && !h.contains("night") && this._root.querySelector(".mnu.mnavm button.cur .mi i");
    const px = ic && document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (px) { px.canvas.width = px.canvas.height = 1; px.fillStyle = getComputedStyle(ic).backgroundColor; px.fillRect(0, 0, 1, 1); }
    const rgb = px && [...px.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    if (rgb) {
      const lum = (c) => c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const menu = lum([244, 242, 238]);
      let k = 1;
      while (k > 0.3 && (menu + 0.05) / (lum(rgb.map((v) => v * k)) + 0.05) < 3) k -= 0.05;
      if (k < 1) ic.style.setProperty("background", `rgb(${rgb.map((v) => Math.round(v * k)).join(",")})`, "important");
    }
  }

  _chipMenu(chip, H) {
    const k = chip.dataset.cat, S = this._hass.states, dom = (id) => String(id).split(".")[0];
    const mask = (name, z) => `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:${this._icon(name)} center/${z || "contain"} no-repeat;mask:${this._icon(name)} center/${z || "contain"} no-repeat"></i>`;
    const DOMS = { lights: ["light"], climate: ["climate", "fan", "humidifier", "water_heater"], media: ["media_player"], security: ["lock", "alarm_control_panel", "cover", "camera"], energy: ["switch"], people: [] }[k] || [];
    const ents = new Set();
    (this._rows || []).forEach((row) => row.cards.forEach((c) => { if (c.entity && this._rowCat(c) === k) ents.add(c.entity); }));
    const flat = new Set();
    ents.forEach((id) => { const m = ((S[id] || {}).attributes || {}).entity_id; if (Array.isArray(m)) m.forEach((x) => flat.add(x)); else flat.add(id); });
    const items = [];
    if (k === "lights") {
      const all = [...flat].filter((id) => dom(id) === "light" && S[id] && S[id].state !== "unavailable"), on = all.filter((id) => S[id].state === "on");
      if (on.length) items.push({ label: T("native.lights_off", "Lights Off"), icon: LOFF, run: () => this._hass.callService("light", "turn_off", { entity_id: on }) });
      else if (all.length) items.push({ label: T("native.lights_on", "Lights On"), icon: LON, run: () => this._hass.callService("light", "turn_on", { entity_id: all }) });
    }
    if (k === "media") { const pl = [...flat].filter((id) => dom(id) === "media_player" && (S[id] || {}).state === "playing"); if (pl.length) items.push({ label: T("native.pause_all", "Pause All"), icon: mask("pause"), run: () => this._hass.callService("media_player", "media_pause", { entity_id: pl }) }); }
    items.push({ label: T("native.view_accessories", "View Accessories"), sep: items.length > 0, run: () => this._go(k) });
    const pool = this._scenes(null).length ? this._scenes(null) : Object.keys(S).filter((id) => id.indexOf("scene.") === 0);
    const sc = DOMS.length ? pool.filter((id) => [].concat(((S[id] || {}).attributes || {}).entity_id || []).some((x) => DOMS.includes(dom(x)))) : [];
    const V = this._sceneV || {};
    sc.slice(0, 10).forEach((id, i) => {
      const a = (S[id] || {}).attributes || {}, ic = (V.scene_icons || {})[id];
      items.push({ label: a.friendly_name || id.slice(6).replace(/_/g, " "), sep: i === 0, icon: ic ? `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:url('${escU(ic)}') center/contain no-repeat;mask:url('${escU(ic)}') center/contain no-repeat"></i>` : `<ha-icon icon="${esc(a.icon || "mdi:palette")}" style="--mdc-icon-size:20px;display:flex"></ha-icon>`, run: () => { const b = document.createElement("button"); b.dataset.sc = id; this._scene(b); } });
    });
    this._holdMenu(chip, H, { items, k: 0.14, below: true, pin: true, onClose: () => { chip._eatUntil = Date.now() + 500; } });
  }

  _chipHold(c) {
    if (c._hold) return;
    c._hold = 1;
    let t = 0, g = 0, H = null, x = 0, y = 0;
    const stop = () => { clearTimeout(t); clearTimeout(g); t = g = 0; if (H && !H.popped) H.cancel(); H = null; };
    c.addEventListener("pointerdown", (e) => { if (e.button > 0 || this._edit || this._root.querySelector(".hlift")) return; x = e.clientX; y = e.clientY; stop(); g = setTimeout(() => { g = 0; H = this._holdPrep(c, true); }, 140); t = setTimeout(() => { t = 0; c._holding = true; const h = H; H = null; this._chipMenu(c, h); }, 480); });
    c.addEventListener("pointermove", (e) => { if (t && Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => c.addEventListener(ev, () => { stop(); if (c._holding) { c._holding = false; c._eatUntil = Date.now() + 400; } }));
    c.addEventListener("contextmenu", (e) => { e.preventDefault(); if (this._edit || c._holding || this._root.querySelector(".mnu, .hlift")) return; this._chipMenu(c); });
    c.style.webkitTouchCallout = "none";
  }

  _froomSub(c) {
    const g = this._root.querySelector(`.main:not(.prev) .fgrp[data-g="${c.dataset.fg}"]`);
    if (!g || this._page !== "lights") return "";
    const n = [...g.querySelectorAll(".t[data-e]")].filter((t) => this._state(t.dataset.e).on).length;
    return n ? T("lights.n_on", "{n} On", { n }) : T("lights.all_off", "All Off");
  }

  _froomWire(main) {
    const fr = main.querySelector(".frow.fgs"), pills = [...main.querySelectorAll(".frooms .chip[data-fg]")];
    pills.forEach((c) => { const el = c.querySelector("b + span"); if (el) el.textContent = this._froomSub(c); });
    if (!fr || !pills.length) return;
    const pad = () => parseFloat(getComputedStyle(fr).paddingLeft) || 0;
    const k = (main.querySelector(".frooms") || {}).dataset ? main.querySelector(".frooms").dataset.k : "";
    const set = (name, anim) => {
      const grps = [...fr.querySelectorAll(".fgrp[data-g]")], tiles = [...fr.querySelectorAll(".fgrp[data-g] .t")];
      const before = new Map(tiles.filter((t) => t.offsetParent).map((t) => [t, t.getBoundingClientRect()]));
      pills.forEach((c) => c.classList.toggle("on", c.dataset.gn === name));
      grps.forEach((g) => { const pill = pills.find((c) => c.dataset.fg === g.dataset.g); g.hidden = !!name && !(pill && pill.dataset.gn === name); });
      if (!anim || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { fr.scrollLeft = 0; return; }
      fr.scrollTo({ left: 0 });
      tiles.forEach((t) => {
        if (!t.offsetParent) return;
        const a = before.get(t), b = t.getBoundingClientRect();
        if (a) t.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 460, easing: "cubic-bezier(.32,.72,0,1)" });
        else t.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "cubic-bezier(.32,.72,0,1)" });
      });
    };
    const pick = this._fgPick && this._fgPick.k === k ? this._fgPick.name : null;
    if (pick && pills.some((c) => c.dataset.gn === pick)) set(pick, false); else this._fgPick = null;
    pills.forEach((c) => { c.onclick = (e) => { e.stopPropagation(); const now = this._fgPick && this._fgPick.k === k && this._fgPick.name === c.dataset.gn ? null : c.dataset.gn; this._fgPick = now ? { k, name: now } : null; set(now, true); }; });
  }

  _render(how) {
    if (!how && this._xing) { this._renderLater = true; return; }
    if (!this._unboot && this._host.classList.contains("nboot")) { this._unboot = true; this._npReady(1200).then(() => requestAnimationFrame(() => { this._host.classList.remove("nboot"); this._root.querySelectorAll(".snapv").forEach((v) => v.remove()); })); }

    this._host.classList.toggle("mini", document.documentElement.classList.contains("hemma-hv") && !this._isGlass());
    this._flatSync();
    if (this._page === "scenes" && !this._scenes(null).length) this._page = "home";
    const R = this._root, rooms = this._layout.rooms, room = rooms[this._room], page = this._page || "room";
    const roomIcon = (r) => { const n = this._roomGlyph(r); return n.indexOf(":") > 0 ? `<i class="hai"><ha-icon icon="${esc(n)}"></ha-icon></i>` : `<i style="--i:${this._icon(n)}"></i>`; };
    const tab = this._host.classList.contains("tab"), ph = this._host.classList.contains("ph");
    const focus = this._focusOn(), scOn = focus && this._scenes(null).length > 0, F = focus && (page === "home" || page === "room"), FC = focus && CATS.some(([k]) => k === page);
    R.querySelector(".page").classList.toggle("catp", page !== "room" && page !== "home" && !FC);
    this._host.classList.toggle("cat", page !== "room" && page !== "home" && !FC);
    const fnpKeep = this._fnpBox(), fnpHdr = R.querySelector(".hdr");
    if (fnpKeep && fnpHdr && fnpKeep.parentNode !== fnpHdr) fnpHdr.appendChild(fnpKeep);
    this._glassBg(page, room);
    this._host.classList.toggle("focus", focus);
    const fd = focus && !tab && !ph;
    this._host.classList.toggle("fd", fd);
    { const lay = [...this._host.classList].filter((k) => /^(glass|focus|fd|tab|ph|night|gd|lt|mini|grain|inkw|inkd)$/.test(k)).join(" ");
      if (lay !== this._laySaved) { this._laySaved = lay; try { if (!PV) localStorage.setItem("hemma_native_lay", JSON.stringify({ w: innerWidth, c: lay })); } catch (e) {} } }
    if (fd && this._sideFd == null) this._sideFd = (this._dashV || {}).sidebar_open === true;
    try { if (this._side == null) this._side = localStorage.getItem("hemma_native_side") === "1"; } catch (e) {}
    R.querySelector(".page").classList.toggle("sideon", (tab && !!this._side) || (fd && (!!this._sideFd || (!!this._edit && !this._setm))));
    const roomRow = (r, i) => `<button type="button" data-room="${i}" class="${page === "room" && i === this._room ? "on" : ""}">${roomIcon(r)}<span class="rn">${esc(r.name)}</span><span class="sm${(this._smOn || {})[r.name] ? " on" : ""}"><img alt="" src="${window.hemmaIconUrl ? window.hemmaIconUrl("person-walking-motion") : ""}"></span>${this._edit ? `<span class="rd" role="button" tabindex="0" aria-label="${esc(T("native.room_options", "Options for {name}", { name: r.name }))}"></span>` : ""}</button>`;
    const floors = this._sideFloors(rooms);
    R.querySelector(".side").innerHTML = `<button type="button" class="tg" aria-label="${esc(T("nav.sidebar", "Sidebar"))}"><svg class="nvb" viewBox="0 0 25 19.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="1" y="1" width="23" height="17.5" rx="4"/><path d="M7.4 5.1h10.2"/></svg></button><div class="clock"></div><button type="button" class="homeb${page === "home" ? " on" : ""}"><i style="--i:${this._icon("home")}"></i>${esc(T("nav.home", "Home"))}</button>${scOn ? `<button type="button" class="homeb scb${page === "scenes" ? " on" : ""}" data-scenes><i style="--i:${this._icon("scenes")}"></i>${esc(T("nav.scenes", "Scenes"))}</button>` : ""}`
      + floors.map((f, n) => `<div class="hd"${f.id == null ? "" : ` data-floor="${esc(f.id)}"`}>${esc(f.name)}<i></i>${this._edit && !n ? `<button type="button" class="hp" aria-label="${esc(T("native.add_room", "Add a room"))}" title="${esc(T("native.add_room", "Add a room"))}"></button>` : ""}</div>` + f.rooms.map((i) => roomRow(rooms[i], i)).join("")).join("")
      + `<div class="hd cat">${esc(T("nav.categories", "Categories"))}<i></i></div>` + CATS.map(([k, l, ic]) => `<button type="button" class="cat${page === k ? " on" : ""}" data-cat="${k}"><i style="--i:${this._icon(ic)}"></i>${esc(categoryLabel(k, l))}</button>`).join("");
    this._gripWire(R.querySelector(".side"));
    this._sideFoldWire(R.querySelector(".side"));
    this._tick();
    requestAnimationFrame(() => this._sideMotion());
    const dots = this._svg('<circle cx="3.5" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="14.5" cy="9" r="1.6"/>');
    R.querySelectorAll(".main.prev:not(.under), .ovblur").forEach((n) => n.remove());
    let prev = null;
    this._backNew = how && !R.querySelector(".hdr .back") && page !== "home";
    if (how) { prev = R.querySelector(".main"); prev.getAnimations({ subtree: true }).forEach((a) => { try { if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish(); else a.cancel(); } catch (e) {} }); const nm = document.createElement("main"); nm.className = "main"; prev.classList.add("prev"); prev.inert = true; prev.parentNode.insertBefore(nm, prev); }
    const main = R.querySelector(".main"), col = R.querySelector(".col");
    const oldWx = (prev || main).querySelector(".top .wx");
    let title;
    main.className = "main" + (page === "home" ? " home" : page === "room" ? " sub" : FC ? " fcm" : " catm sub") + (F || FC ? " fx" : "");
    if (F) {
      title = page === "room" ? room.name : (this._dashV || {}).hero_title === "home" ? T("nav.home", "Home") : (window.hemmaGreeting ? window.hemmaGreeting(this._hass, this._hass.states, {}).replace(/&amp;/g, "&").replace(/&lt;/g, "<") : T("nav.home", "Home"));
      main.innerHTML = this._focusBody(page, room, title);
    } else if (page === "room") {
      title = room.name;
      main.innerHTML = `<div class="top"><h1>${esc(title)}</h1>${tab ? this._wxHtml() : ""}</div><div class="bds">${this._badges(room)}${this._vacBadge(room)}</div>${this._roomBody(room) || (this._edit ? this._grid("room|" + room.name + "|", [], true) : `<div class="empty">${esc(T("native.room_no_tiles", "No tiles in this room."))}</div>`)}`;
    } else if (page === "home") {
      title = (this._dashV || {}).hero_title === "home" ? T("nav.home", "Home") : window.hemmaGreeting ? window.hemmaGreeting(this._hass, this._hass.states, {}).replace(/&amp;/g, "&").replace(/&lt;/g, "<") : T("nav.home", "Home");
      if (ph) title = T("nav.home", "Home");
      main.innerHTML = `<div class="top"><h1>${esc(title)}</h1>${tab || ph ? this._wxHtml() : ""}</div>${this._chips(null)}${this._homeOrdered()}`;
    } else if (page === "scenes") {
      title = T("nav.scenes", "Scenes");
      main.innerHTML = `<div class="top"><h1>${esc(title)}</h1>${tab ? this._wxHtml() : ""}</div>${this._scenesHtml(null, "page")}`;
    } else {
      const c = CATS.find(([k]) => k === page);
      title = categoryLabel(page, c[1]);
      const V = this._chipV || {};
      const gauges = page === "climate" ? this._badges({ sensors: { temp: V.temp_sensor_1 || V.temp_sensor, humidity: V.humidity_sensor, quality: V.quality_sensor, aqi: [V.aqi_entity_pm25, V.aqi_entity_pm10, V.aqi_entity_voc, V.aqi_entity_co2].filter(Boolean) } }, true) : "";
      if (FC) main.innerHTML = this._focusCatBody(page, title, gauges);
      else main.innerHTML = `<div class="top"><h1>${esc(title)}</h1>${tab ? this._wxHtml() : ""}</div>${this._chips(page)}${gauges ? `<div class="bds cbds">${gauges}</div>` : ""}${this._catBody(page) || `<div class="empty">${esc(T("native.nothing", "Nothing here yet."))}</div>`}`;
    }
    const hdr = R.querySelector(".hdr");
    const pl0 = hdr.querySelector(".pill");
    this._pillFrom = pl0 ? +pl0.classList.contains("gone") : -1;
    const deskBack = !ph && page !== "room" && hdr.querySelector(".back:not(.bghost)");
    if (deskBack) { deskBack.classList.add("bghost"); deskBack.onclick = null; deskBack.style.pointerEvents = "none"; this._backGhost = deskBack; }
    const oldBack = ph && page !== "room" && hdr.querySelector(".back:not(.bghost)");
    if (oldBack && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) { oldBack.classList.add("bghost"); oldBack.onclick = null; oldBack.style.pointerEvents = "none"; const an = this._glassFx(oldBack, false, 145); Promise.all(an.map((x) => x.finished)).then(() => oldBack.remove(), () => oldBack.remove()); }
    hdr.querySelectorAll(".bghost").forEach((n) => { if (n !== oldBack && n !== deskBack && !n.getAnimations().length) n.remove(); });
    hdr.querySelectorAll(".back:not(.bghost), .pill, .wx, .ok, .edplus, .fclk").forEach((n) => n.remove());
    hdr.insertAdjacentHTML("beforeend", (fd ? `<div class="fclk">${this._clkHtml()}</div>` : "") + (page === "home" || F || FC || (ph && page !== "room") ? "" : `<button type="button" class="back" aria-label="${esc(T("nav.home", "Home"))}">${NAVU}<svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.4 1.6 1.8 10l8.6 8.4"/></svg></button>`)
      + (!ph && (fd || (tab && focus) || (!tab && !F)) ? this._wxHtml() : "") + (this._edit ? `<button type="button" class="ok" aria-label="${esc(T("native.done", "Done"))}" title="${esc(T("native.done", "Done"))}"><i class="sfc" aria-hidden="true"></i><b class="okn"></b></button>` : "") + "" + `<div class="pill${ph && page !== "home" && page !== "room" && !this._edit ? " gone" : ""}">${NAVU}${(this._dashV || {}).show_assist !== false && ((this._hass.config || {}).components || []).includes("conversation") ? `<button type="button" class="as" aria-label="${esc(T("menu.assist", "Assist"))}">${this._assistGlyph()}</button>` : ""}<button type="button" class="nb" aria-label="${esc(T("notify.title", "Notifications"))}"><i style="--i:${this._icon("bell")}"></i><b class="bc"></b></button><s></s><button type="button" class="more" aria-label="${esc(T("ui.more", "More"))}"><i style="--i:${dots}"></i></button></div>`);
    this._clkFit(hdr.querySelector(".fclk"));
    this._pillShape(hdr.querySelector(".pill"));
    this._root.querySelectorAll("h3.nph .npm").forEach((n) => this._pillShape(n));
    const lensFrom = this._navRect(hdr);
    const navEl = hdr.querySelector(".nav"), navSc = navEl.querySelector(".nvs"), navX = navSc.scrollLeft, navSet = (h) => { navEl.querySelectorAll(":scope > u").forEach((u) => u.remove()); navEl.insertAdjacentHTML("afterbegin", NAVU); [...navSc.childNodes].forEach((c) => { if (!(c.classList && c.classList.contains("nbub"))) c.remove(); }); navSc.insertAdjacentHTML("beforeend", h); navSc.scrollLeft = navX; this._pillShape(navEl); };
    const scoped = page !== "room" && page !== "home" && page !== "scenes" && this._catRoom != null && rooms[this._catRoom] ? this._catRoom : null;
    navSet(`<button type="button" class="tg" aria-label="${esc(T("nav.sidebar", "Sidebar"))}">${TAB_SVG}</button><button type="button" data-home class="${page !== "room" && scoped === null && !(focus && page === "scenes") ? "on" : ""}">${esc(T("nav.home", "Home"))}</button>`
      + rooms.map((r, i) => `<button type="button" data-room="${i}" class="${(page === "room" && i === this._room) || i === scoped ? "on" : ""}">${esc(r.name)}</button>`).join("")
      + (scOn ? `<button type="button" data-scenes class="scn${page === "scenes" ? " on" : ""}">${esc(T("nav.scenes", "Scenes"))}<i style="--i:${CHEV}"></i></button>` : ""));
    R.querySelectorAll(".tg").forEach((b) => { b.onclick = () => {
      if (this._host.classList.contains("fd")) { if (this._edit && !this._setm) return; this._sideFd = !this._sideFd; this._sideMorph(this._sideFd); this._pvSideSync(); return; }
      this._side = !this._side; try { if (!PV) localStorage.setItem("hemma_native_side", this._side ? "1" : "0"); } catch (e) {} this._sideMorph(this._side); }; });
    if (lensFrom) this._navLens(hdr, lensFrom);
    const beside = tab ? [...hdr.querySelectorAll(".pill, .wx")].filter((n) => n.offsetWidth).map((n) => n.offsetLeft) : [];
    const side = beside.length ? hdr.offsetWidth - Math.min(...beside) + 8 : 0;
    navEl.style.maxWidth = side > 120 ? `calc(100% - ${2 * side}px)` : "";
    this._navReveal(navSc, !!lensFrom);
    this._navPress(hdr);
    R.querySelectorAll("[data-home]").forEach((b) => { b.onclick = () => this._go("home"); });
    R.querySelectorAll("[data-scenes]").forEach((b) => { b.onclick = () => (b.classList.contains("scn") ? this._scenesMenu(b) : this._go("scenes")); });
    R.querySelectorAll("[data-npcat]").forEach((b) => { b.onclick = () => this._go("media"); });
    this._fnpSync(focus && !ph && this._npHere(page, room), page === "room" ? room : null);
    this._wfx();
    requestAnimationFrame(() => this._fanSpin());
    R.querySelectorAll(".pill .wv").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (this._fnpBox()) { const v = !this._npMin(); this._npMinO = { v, at: Date.now() }; R.querySelectorAll(".fnp").forEach((n) => n.classList.toggle("min", v)); this._hass.callService("input_boolean", v ? "turn_on" : "turn_off", { entity_id: NP_MIN }); return; } const r = this._npList().find((x) => x.playing) || this._npList()[0]; if (r && window.hemmaMediaFull) window.hemmaMediaFull.open({ entity: r.entity, name: r.title || "" }, b); }; });
    hdr.querySelector(".mini").textContent = title;
    if (hdr.querySelector(".wx")) {
      const L = this._wxLast, w = hdr.querySelector(".wx"), wi = w.querySelector("img"), wb = w.querySelector("b");
      if (L) { w.style.gap = L.gap; if (wi) { wi.style.height = L.h; wi.style.width = "auto"; wi.style.translate = L.it; } if (wb) wb.parentNode.style.translate = L.tt; }
      requestAnimationFrame(() => this._wxFit()); if (document.fonts && !this._wxFonts) { this._wxFonts = 1; document.fonts.ready.then(() => this._wxFit()); } }
    hdr.querySelector(".mini").style.left = page === "home" && !this._host.classList.contains("phl") ? "15px" : "";
    { const mn = hdr.querySelector(".mini"); mn.style.opacity = mn.style.transform = ""; mn.classList.remove("ctr"); }
    main.scrollTop = 0; col.classList.remove("scrolled");
    const under = () => {
      if (!this._host.classList.contains("ph")) return main.scrollTop > 40;
      const ch = main.querySelector(".chips"), pl = this._root.querySelector(".hdr .pill"), pr = pl && pl.getBoundingClientRect();
      if (!ch || !pr || !pr.height) return main.scrollTop > 40;
      return ch.getBoundingClientRect().bottom <= pr.bottom + 4;
    };
    main.onscroll = () => col.classList.toggle("scrolled", under());
    const sub = this._host.classList.contains("ph") && main.classList.contains("sub") && this._subHdr(main, col, hdr);
    if (sub) main.onscroll = sub;
    const nwx = main.querySelector(".top .wx");
    if (oldWx && nwx && oldWx !== nwx && oldWx.innerHTML === nwx.innerHTML) nwx.replaceWith(oldWx);
    const chs = main.querySelector(".chips");
    if (chs) { chs.scrollLeft = this._chipsX || 0; chs.addEventListener("scroll", () => { this._chipsX = chs.scrollLeft; }, { passive: true }); }
    main.querySelectorAll(".t").forEach((b) => this._wireTile(b));
    this._wireBadges();
    main.querySelectorAll(".t .ic").forEach((ic) => this._iconOf(ic));
    main.querySelectorAll(".t[data-c]").forEach((b) => { const c = this._cards && this._cards[+b.dataset.c]; if (c && this._kind(c) === "appliance") this._apRing(b, this._kindState(c).ring); });
    main.querySelectorAll(".sc").forEach((b) => { b.onclick = () => { if (!this._edit) this._scene(b); }; });
    R.querySelectorAll("[data-room]:not(.chips)").forEach((b) => { b.onclick = () => { if (!this._sbDragged) this._sideGo("room", +b.dataset.room); }; });
    this._wireSide();
    R.querySelectorAll(".chip[data-cat]").forEach((b) => this._chipHold(b));
    R.querySelectorAll(".chip[data-stb]").forEach((b) => { b.onclick = () => { if (this._edit) return; if (b.dataset.stb === "hemma.system") this._openPanel("zone.home", { type: "custom:hemma-system-panel", name: T("system.title", "System") }); else this._openPanel(b.dataset.stb); }; });
    R.querySelectorAll("[data-cat]").forEach((b) => { b.onclick = () => {
      if (b._eatUntil && Date.now() < b._eatUntil) { b._eatUntil = 0; return; }
      if (b.closest(".side")) { this._catRoom = null; this._sideGo(b.dataset.cat); return; }
      const rb = b.closest(".chips[data-room]");
      if (rb) this._catRoom = +rb.dataset.room;
      else if (!b.closest(".fcat")) this._catRoom = null;
      if (b.classList.contains("chip") && page === b.dataset.cat) { const r = this._catRoom; if (r != null && this._layout.rooms[r]) { this._room = r; this._go("room", r); } else this._go("home"); return; }
      this._go(b.dataset.cat);
    }; });
    R.querySelector(".homeb").onclick = () => this._sideGo("home");
    R.querySelectorAll(".back:not(.bghost)").forEach((b) => {
      b.onclick = () => { if (this._host.classList.contains("ph")) { b.classList.add("prs"); setTimeout(() => this._go("home"), 70); } else this._go("home"); };
      b.onpointerdown = () => b.classList.add("prs");
      b.onpointerup = b.onpointercancel = b.onpointerleave = () => setTimeout(() => b.classList.remove("prs"), 80);
    });
    R.querySelector(".more").onclick = (e) => this._moreMenu(e.currentTarget);
    if (!this._mdiWarm && window.hemmaMdi && window.hemmaMdi.load) { this._mdiWarm = true; ["clock-outline"].forEach((n) => window.hemmaMdi.load(n)); }
    if (this._edit) { const ok = R.querySelector(".hdr .ok"); if (ok) ok.onclick = () => this._edDone(); this._wireEdit(); this._edSyncSoon(how); }
    if (this._pvShown) this._pvSideMark();
    if (!this._pfL) { this._pfL = () => this._perfSync(); window.addEventListener("hemma-perf", this._pfL); }
    if (!this._ctxL) {
      // HA's own elements here (the camera player) take their connection from context, which only answers inside home-assistant's tree.
      this._ctxL = (e) => {
        const ha = document.querySelector("home-assistant");
        if (!ha || e.composedPath().includes(ha)) return;
        e.stopPropagation();
        const ev = new Event("context-request", { bubbles: true, composed: true });
        Object.assign(ev, { context: e.context, contextTarget: e.contextTarget || e.composedPath()[0], callback: e.callback, subscribe: e.subscribe });
        ((ha.shadowRoot && ha.shadowRoot.firstElementChild) || ha).dispatchEvent(ev);
      };
      this._host.addEventListener("context-request", this._ctxL);
    }
    if (!this._dsL) { this._dsL = () => { if (this._layout) { this._hvSet(); this._render(); } }; window.addEventListener("hemma-device-style", this._dsL); }
    if (!this._calL) { this._calL = () => { if (this._layout && !this._edit) this._refresh(); }; window.addEventListener("hemma-cal", this._calL); }
    if (!this._avL) { this._avL = () => this._root && this._root.querySelectorAll(".pill .as").forEach((b) => { b.innerHTML = this._assistGlyph(); }); window.addEventListener("hemma-assist-voice", this._avL); }
    R.querySelectorAll(".pill .as").forEach((b) => { b.onclick = () => (document.querySelector("home-assistant") || this).dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true, detail: { config: { tap_action: { action: "assist", start_listening: true } }, action: "tap" } })); });
    R.querySelector(".nb").onclick = (e) => { if (window._hemmaNotify) window._hemmaNotify.open(e.currentTarget); };
    this._bell();
    this._npTick();
    this._ocamMount();
    this._rcamMount();
    this._npKey = this._npSig();
    this._en = null;
    if (this._sblr && how !== "sheetOut") { if (ph && CATS.some(([k]) => k === page)) main.style.zIndex = "2"; else { this._sblr.remove(); this._sblr = null; R.querySelectorAll(".main.under").forEach((n) => n.remove()); } }
    this._tabBar(page);
    if (FC) { this._froomWire(main); const fb = main.querySelector(".fback"); if (fb) fb.onclick = () => { const r = this._catRoom; if (r != null && this._layout.rooms[r]) { this._room = r; this._go("room", r); } else this._go("home"); }; }
    const enBox = main.querySelector(".encard");
    this._fenKey = null;
    if (enBox && FC) { [300, 900, 2000].forEach((ms) => setTimeout(() => this._fenFit(), ms)); }
    if (enBox) { try { const en = this._enWarm(); en.hass = this._hass; enBox.appendChild(en); this._en = en;
      const sr = en.shadowRoot, ff = sr && sr.querySelector("style.fenfit");
      if (FC && sr) { if (!ff) sr.appendChild(Object.assign(document.createElement("style"), { className: "fenfit", textContent: FEN_BASE })); requestAnimationFrame(() => this._fenFit()); }
      else if (ff) ff.remove(); } catch (e) {} }
    else if (!this._enKeep && customElements.get("hemma-energy-card") && (this._rows || []).some((r) => r.cards.some((c) => this._rowCat(c) === "energy"))) setTimeout(() => { try { const en = this._enWarm(), box = this._enPark(); if (!en.isConnected) { en.hass = this._hass; box.appendChild(en); } } catch (e) {} }, 400);
    this._afterXing(() => this._capsules());
    this._painted = {};
    main.querySelectorAll(".t[data-e]").forEach((b) => { const id = b.dataset.e; if (id !== "__cameras") this._painted[id] = this._hass.states[id]; });
    if (prev) this._transition(how, prev, main);
    if (this._backGhost) { this._backGhost.remove(); this._backGhost = null; }
  }

  _pillShape(pill) {
    if (!pill || !pill.querySelector("u.hl")) return;
    const draw = () => {
      if (pill.classList.contains("grown") || pill.classList.contains("held")) return;
      const w = pill.offsetWidth, h = pill.offsetHeight;
      if (!w || !h || pill._shK === w + "x" + h) return;
      pill._shK = w + "x" + h;
      pill.classList.add("shp");
      const br = parseFloat(getComputedStyle(pill).borderTopLeftRadius) || h / 2, circ = pill.classList.contains("back"), D = Math.min(w, h), R = circ ? D / 2 : Math.min(h / 2, br), A = circ ? R : Math.min(1.265 * R, w / 2), PE = circ ? 2 : 2.95, QE = circ ? 2 : 1.9, ox = circ ? (w - D) / 2 : 0, oy = circ ? (h - D) / 2 : 0, ww = circ ? D : w, hh = circ ? D : h, N = circ ? 120 : 40, q = [];
      for (let i = 0; i <= N; i++) { const f = (i / N) * Math.PI / 2, u = Math.pow(Math.cos(f), 2 / PE), v = Math.pow(Math.sin(f), 2 / QE); q.push([A * (1 - u), R * (1 - v)]); }
      const pts = [];
      q.forEach(([x, y]) => pts.push([ox + x, oy + y]));
      q.slice().reverse().forEach(([x, y]) => pts.push([ox + ww - x, oy + y]));
      q.forEach(([x, y]) => pts.push([ox + ww - x, oy + hh - y]));
      q.slice().reverse().forEach(([x, y]) => pts.push([ox + x, oy + hh - y]));
      const n = pts.length, nrm = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
      const sh = circ ? pts.map(() => 0) : pts.map((p) => { const yd = Math.min(p[1], h - p[1]); return 0.67 * Math.max(0, Math.min(1, (yd - 0.4) / 2.2)); });
      const ring = (d, s) => "M" + pts.map((p, i) => { const e = d + (s ? sh[i] : 0); return (p[0] + nrm[i][0] * e).toFixed(2) + " " + (p[1] + nrm[i][1] * e).toFixed(2); }).join("L") + "Z";
      const set = (k, d0, d1, s) => pill.style.setProperty(k, d1 == null ? `path("${ring(d0, s)}")` : `path(evenodd, "${ring(d0, s)} ${ring(d1, s)}")`);
      set("--po", 0);
      const B = [[0, 0.333, 1.0], [0.333, 0.667, 0.92], [0.667, 1, 0.54], [1, 1.333, 0.22], [1.333, 1.667, 0.16], [1.667, 2, 0.12], [2, 2.667, 0.09], [2.667, 3.333, 0.07], [3.333, 4.5, 0.04], [4.5, 6, 0.02]], F = [[0, 1], [1, 1], [2, 0.75], [3.4, 0.6], [7, 0.33], [11.5, 0.2], [17.5, 0.05], [40, 0]];
      const st = F.map(([y, a]) => `<stop offset="${Math.min(.5, y / h).toFixed(4)}" stop-color="#fff" stop-opacity="${a}"/>`).join("") + F.slice().reverse().map(([y, a]) => `<stop offset="${Math.max(.5, 1 - y / h).toFixed(4)}" stop-color="#fff" stop-opacity="${a}"/>`).join("");
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1">${st}</linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="url(#f)"/></mask></defs><g mask="url(#m)">${B.map(([a, b, o]) => `<path fill-rule="evenodd" fill="#fff" fill-opacity="${o}" d="${ring(a, 1)} ${ring(b, 1)}"/>`).join("")}</g></svg>`;
      pill.style.setProperty("--pm", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
      set("--pk0", 0, 0.333);
      set("--pk1", 0.333, 0.667);
    };
    draw();
    if (window.ResizeObserver && !pill._shRO) { pill._shRO = new ResizeObserver(draw); pill._shRO.observe(pill); }
  }

  _clkFit(c) {
    const t = c && c.querySelector(".fct");
    if (t) c.style.setProperty("--ctw", t.offsetWidth + 9 + "px");
  }

  _clkNow() {
    const h = this._hass || {}, lc = h.locale || {}, tf = lc.time_format, o = { hour: "numeric", minute: "2-digit" };
    if (tf === "12" || tf === "24") o.hourCycle = tf === "12" ? "h12" : "h23";
    return fmtDT(new Date(), tf === "system" ? [] : lc.language || h.language || [], o);
  }

  _clkHtml() {
    const now = this._clkNow();
    return `<span class="fct">${esc(now)}</span><span class="fcd">${esc(window.hemmaDate ? window.hemmaDate(this._hass, "short") : new Date().toDateString().slice(0, 10))}</span>`;
  }

  _tick() {
    const now = this._clkNow();
    this._root.querySelectorAll(".side .clock").forEach((c) => { c.textContent = now; });
    this._root.querySelectorAll(".hdr .fclk").forEach((c) => { c.innerHTML = this._clkHtml(); this._clkFit(c); });
    const st = this._root.querySelector(".status");
    if (st) st.innerHTML = `${esc(now)}<span>${esc(window.hemmaDate ? window.hemmaDate(this._hass, "short") : new Date().toDateString().slice(0, 10))}</span>`;
    const bt = this._root.querySelector(".batt"), V = this._dashV || {};
    if (bt && window.hemmaBatterySvg && this._hass) { const h = window.hemmaBatterySvg(this._hass.states, V.status_battery || ""); if (bt._h !== h) { bt._h = h; bt.innerHTML = h; } }
    clearTimeout(this._clockT);
    this._clockT = setTimeout(() => this._tick(), 60000 - (Date.now() % 60000) + 50);
  }

  _lightEnts(room) {
    const RM = window.hemmaRooms, rows = (this._rows || []).filter((r) => !r.fav), out = [];
    const mine = room && RM && RM.ready() ? RM.room(room.id) || RM.room(room.name) : null;
    const pick = !room ? rows : rows.filter((r) => (mine ? RM.room(r.name) === mine : String(r.name).trim().toLowerCase() === String(room.name || "").trim().toLowerCase()));
    const map = window.HEMMA_FILTER_CATEGORIES || {};
    pick.forEach((r) => r.cards.forEach((c) => { if (c.entity && c.entity.indexOf("light.") === 0 && (c.tpl || []).some((t) => map[t] === "lights" || t === "hemma_light") && !out.includes(c.entity)) out.push(c.entity); }));
    return out;
  }

  _scopeRows(room) {
    const RM = window.hemmaRooms, rows = (this._rows || []).filter((r) => !r.fav);
    if (!room) return rows;
    const mine = RM && RM.ready() ? RM.room(room.id) || RM.room(room.name) : null;
    return rows.filter((r) => (mine ? RM.room(r.name) === mine : String(r.name).trim().toLowerCase() === String(room.name || "").trim().toLowerCase()));
  }

  _catEnts(room, cat, doms) {
    const out = [];
    this._scopeRows(room).forEach((r) => r.cards.forEach((c) => { if (c.entity && this._rowCat(c) === cat && (!doms || doms.some((d) => c.entity.indexOf(d + ".") === 0)) && !out.includes(c.entity)) out.push(c.entity); }));
    return out;
  }

  _areaEnts(room, ok) {
    const H = this._hass, ents = H.entities || {}, devs = H.devices || {}, S = H.states;
    const areas = room ? [room.area].filter(Boolean) : (this._layout.rooms || []).map((r) => r.area).filter(Boolean);
    if (!areas.length) return [];
    return Object.keys(ents).filter((id) => { const e = ents[id] || {}; if (!S[id] || e.hidden || e.hidden_by || e.disabled_by || e.entity_category) return false; return areas.includes(e.area_id || (devs[e.device_id] || {}).area_id) && ok(id, S[id]); }).sort();
  }

  _areaSensor(room, dc) {
    const H = this._hass, ents = H.entities || {}, S = H.states, gear = new Set(Object.keys(ents).filter((id) => /^(media_player|remote|camera|vacuum|plant)\./.test(id) || /(conductivity|moisture|fertility)/.test(id) || /(^|[._])(cpu|disk|memory|load|uptime|gpu|nas|unraid|processor)(_|$)/.test(id) || ["unraid", "synology_dsm", "glances", "systemmonitor", "proxmoxve", "truenas", "qnap", "hassio", "unifi"].includes((ents[id] || {}).platform) || ((S[id] || {}).attributes || {}).device_class === "moisture").map((id) => (ents[id] || {}).device_id).filter(Boolean));
    const names = new Set();
    return this._areaEnts(room, (id, st) => {
      const a = st.attributes || {}, v = parseFloat(st.state);
      if (id.indexOf("sensor.") !== 0 || a.device_class !== dc || !Number.isFinite(v) || gear.has((ents[id] || {}).device_id)) return false;
      if (/\b(soc|cpu|gpu|chip|processor|board|internal|battery|core|system)\b/i.test(String(a.friendly_name || id))) return false;
      if (dc === "temperature" && !(String(a.unit_of_measurement || "").indexOf("F") >= 0 ? v >= 50 && v <= 95 : v >= 10 && v <= 35)) return false;
      if (dc === "humidity" && !(v >= 0 && v <= 100)) return false;
      const n = String(a.friendly_name || id).toLowerCase();
      if (names.has(n)) return false;
      names.add(n);
      return true;
    });
  }

  // Home's badges read the Home room's own settings; the phone card only keeps a copy for the old YAML dashboards.
  _homeChipV(raw) {
    const RM = window.hemmaRooms, home = RM && RM.ready() ? RM.room("home") : null;
    if (!home || !home.V) return raw;
    const out = {};
    Object.keys(raw || {}).forEach((k) => { if (!/^(temp_sensor|climate_entity|humidity_sensor|quality_sensor|aqi_|light_|presence_entity|media_|plex_stream|psn|security_|lock_entity|energy_|power_entity|show_(climate|lights|people|media|security|energy|status)$|badge_)/.test(k)) out[k] = raw[k]; });
    const H = home.V, badge = (k) => /^(temp_sensor|climate_entity|humidity_sensor|quality_sensor|aqi_|light_|presence_entity|media_|plex_stream|psn|security_|lock_entity|energy_|power_entity|show_(climate|lights|people|media|security|energy|status)$|badge_)/.test(k);
    Object.keys(H).forEach((k) => { if (badge(k)) out[k] = H[k]; });
    out.found = true;
    return out;
  }

  _tempSys(id) {
    const st = this._hass.states[id] || {}, v = parseFloat(st.state), u = String((st.attributes || {}).unit_of_measurement || ""), sys = String((((this._hass.config || {}).unit_system) || {}).temperature || "");
    if (u.indexOf("C") >= 0 && sys.indexOf("F") >= 0) return v * 9 / 5 + 32;
    if (u.indexOf("F") >= 0 && sys.indexOf("C") >= 0) return (v - 32) * 5 / 9;
    return v;
  }

  _custom(k, V) {
    const RM = window.hemmaRooms, homeV = !this._chipRm && RM && RM.ready() ? ((RM.room("home") || {}).V || {}) : {};
    const mode = ((V && V.badge_mode) || homeV.badge_mode || {})[k];
    if (mode === "auto") return false;
    if (mode === "custom") return true;
    const has = (keys) => keys.some((x) => { const v = V[x]; return Array.isArray(v) ? v.length > 0 : !!v; }), n = (p, m) => Array.from({ length: m }, (_, i) => p + (i + 1));
    if (k === "climate") return has(["temp_sensor", "climate_entity", "humidity_sensor", "quality_sensor"].concat(n("temp_sensor_", 5), n("climate_entity_", 3)));
    if (k === "media") return has(["plex_stream_1", "plex_stream_2", "psn_1", "psn_2", "psn_entity_1", "psn_entity_2"].concat(n("media_player_", 5), n("media_entity_", 5)));
    if (k === "security") return has(["security_lock_entity", "security_lock_entity_2", "lock_entity", "lock_entity_2", "security_locks", "security_cameras"].concat(n("security_entity_", 8)));
    if (k === "people") return has(n("presence_entity_", 4));
    if (k === "lights") return has(n("light_entity_", 10));
    return false;
  }

  _secAuto(room) {
    const S = this._hass.states, W = window.hemmaSecurityWord, OPEN = ["door", "window", "garage_door", "opening", "gate", "garage"];
    const locks = this._catEnts(room, "security", ["lock"]);
    const ents = this._hass.entities || {}, dv = this._hass.devices || {}, seen = new Set(), oneEach = (ids) => ids.filter((id) => { const e = ents[id] || {}, d = dv[e.device_id] || {}, k = String(d.name_by_user || d.name || id).toLowerCase() + "|" + (e.area_id || d.area_id || ""); if (seen.has(k)) return false; seen.add(k); return true; });
    const devs = this._catEnts(room, "security", ["cover", "binary_sensor", "alarm_control_panel"]).concat(oneEach(this._areaEnts(room, (id, st) => id.indexOf("binary_sensor.") === 0 && OPEN.includes((st.attributes || {}).device_class))));
    let u = 0, o = 0;
    locks.forEach((id) => { const s = String((S[id] || {}).state || "").toLowerCase(); if (S[id] && !["locked", "locking", "unavailable", "unknown"].includes(s)) u++; });
    [...new Set(devs)].forEach((id) => { const w = W ? W(this._hass, id) : null; if (w && w.alert) { if (w.kind === "lock") u++; else o++; } });
    return { any: locks.length + devs.length > 0, unlocked: u, open: o, icon: u ? "lock-open-fill" : o ? "door-open" : "lock-fill",
      text: u && o ? T("security.n_alerts", "{n} Alerts", { n: u + o }) : u ? T("locks.n_unlocked", "{n} Unlocked", { n: u }) : o ? T("security.n_open", "{n} Open", { n: o }) : T("security.no_alerts", "No Alerts") };
  }

  _energyPid(V) {
    if (V.energy_power_entity || V.power_entity) return V.energy_power_entity || V.power_entity;
    const RM = window.hemmaRooms, room = this._chipRm, rows = (this._rows || []).filter((r) => !r.fav), mine = room && RM && RM.ready() ? RM.room(room.id) || RM.room(room.name) : null;
    const pick = !room ? rows : rows.filter((r) => (mine ? RM.room(r.name) === mine : String(r.name).trim().toLowerCase() === String(room.name || "").trim().toLowerCase()));
    for (const r of pick) for (const c of r.cards) if ((c.tpl || []).includes("hemma_energy") && c.entity && c.entity.indexOf("sensor.") === 0) return c.entity;
    return null;
  }

  _lightUnits(ids) {
    const S = this._hass.states, mems = (id) => { const m = (S[id] || {}).attributes; return m && Array.isArray(m.entity_id) ? m.entity_id.filter((x) => typeof x === "string" && x.indexOf("light.") === 0) : []; };
    return [...new Set(ids.flatMap((id) => { const m = mems(id); return m.length ? m : [id]; }))];
  }

  _badges(room, gaugesOnly) {
    const S = this._hass.states, se0 = room.sensors || {}, out = [];
    const cAuto = room.V && !this._custom("climate", room.V), aT = () => this._areaSensor(room, "temperature")[0] || null, aH = () => this._areaSensor(room, "humidity")[0] || null;
    const se = room.id != null && room.V && room.V.show_climate !== false ? Object.assign({}, se0, cAuto ? { temp: aT(), humidity: aH(), quality: this._areaSensor(room, "aqi")[0] || null, aqi: ["pm25", "pm10", "volatile_organic_compounds_parts", "carbon_dioxide"].map((d) => this._areaSensor(room, d)[0]).filter(Boolean) } : { temp: se0.temp || aT(), humidity: se0.humidity || aH() }) : se0;
    const num = (id) => { const st = id && S[id]; const v = st ? parseFloat(st.state) : NaN; return Number.isFinite(v) ? v : null; };
    const pop = (id) => ` data-ent="${esc(id)}" data-n="${esc(room.name || "")}" data-t="${esc(se.temp || "")}" data-h="${esc(se.humidity || "")}" data-q="${esc(se.quality || "")}" data-s="${esc((se.aqi || []).join(","))}"${aw ? ` data-w="${esc(aw)}"` : ""} role="button" tabindex="0"`;
    let ent = null, xa = "", aw = "";
    const badge = (icon, title, sub, gf, cv) => { const e = ent, x = xa; ent = null; xa = ""; out.push(`<div class="bd${String(icon).indexOf("aqi") === 0 ? " aq" : ""}"${e ? pop(e) : x}>${gf == null ? `<i class="${icon === "motion" ? "mm" : icon === "light" ? "ml" : "mo"}" style="--i:${this._icon(icon)}"></i>` : `<span class="g"><i style="--i:${this._icon(icon)}"></i><i style="--i:${this._ring(gf)};background:var(${cv || "--hemma-badge-climate-color"}, #fff)"></i></span>`}<div><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>`); };
    const t = num(se.temp);
    if (t != null) {
      ent = se.temp;
      const c = this._isC(se.temp), L = c ? [18, 21, 24, 27, 29] : [65, 70, 76, 81, 85];
      const label = t <= L[0] ? T("temp.very_cold", "Very Cold") : t <= L[1] ? T("temp.cool", "Cool")
        : t <= L[2] ? T("temp.comfortable", "Comfortable") : t <= L[3] ? T("temp.warm", "Warm")
        : t <= L[4] ? T("temp.hot", "Hot") : T("temp.very_hot", "Very Hot");
      badge(t <= L[1] ? "temp-low" : t <= L[3] ? "temp-medium" : "temp-high", T("temp.title", "Temperature"), `${label} · ${Math.round(t)}°`, c ? (t - 7) / 28 : (t - 45) / 50, "--hemma-badge-temp-" + (t <= L[0] ? "very-cold" : t <= L[1] ? "cool" : t <= L[2] ? "comfortable" : t <= L[3] ? "warm" : t <= L[4] ? "hot" : "very-hot") + "-color");
    }
    const h = num(se.humidity);
    if (h != null) {
      ent = se.humidity;
      const label = h < 30 ? T("humidity.very_dry", "Very Dry") : h < 40 ? T("humidity.dry", "Dry")
        : h < 61 ? T("humidity.comfortable", "Comfortable") : h < 70 ? T("humidity.humid", "Humid")
        : T("humidity.very_humid", "Very Humid");
      badge("humidity", T("humidity.title", "Humidity"), `${label} · ${Math.round(h)}%`, h / 100, h <= 29.99 ? "--hemma-badge-humidity-dry-color" : h >= 61 ? "--hemma-badge-humidity-high-color" : "--hemma-badge-climate-color");
    }
    const q = se.quality && S[se.quality];
    if (q && q.state !== "unavailable") {
      const st0 = String(q.state).trim().toLowerCase(), base = { excellent: 0, good: 0.5, moderate: 1, fair: 1, poor: 2, bad: 3, "very bad": 3, "very poor": 3 }[st0];
      let worst = -1;
      (se.aqi || []).forEach((eid) => {
        const n = parseFloat((S[eid] || {}).state);
        if (isNaN(n)) return;
        const id = eid.toLowerCase(), a = (S[eid] || {}).attributes || {}, dc = String(a.device_class || "").toLowerCase(), idx = id.endsWith("_index") || String(a.unit_of_measurement || "").toLowerCase() === "index";
        const t = (id.includes("pm25") || id.includes("pm2_5") || dc === "pm25") ? [12, 35.4, 55.4] : (id.includes("pm10") || dc === "pm10") ? [54, 154, 254] : (id.includes("voc") || id.includes("volatile_organic") || dc.includes("volatile_organic")) ? (idx ? [6, 8, 9] : [100, 200, 300]) : (id.includes("no2") || id.includes("nitrogen_dioxide") || dc === "nitrogen_dioxide") ? (idx ? [6, 8, 9] : [53, 100, 360]) : (id.includes("co2") || id.includes("carbon") || dc === "carbon_dioxide") ? [1000, 1500, 2000] : null;
        if (!t) { worst = Math.max(worst, 0); return; }
        worst = Math.max(worst, n <= t[0] ? 0 : n <= t[1] ? 1 : n <= t[2] ? 2 : 3);
      });
      const lv = worst >= 0 ? worst : base;
      const word = lv === 0 ? T("air_quality.excellent", "Excellent") : lv === 0.5 ? T("air_quality.good", "Good") : lv === 1 ? (st0 === "fair" ? T("air_quality.fair", "Fair") : T("air_quality.moderate", "Moderate")) : lv === 2 ? T("air_quality.poor", "Poor") : lv === 3 ? T("air_quality.bad", "Bad") : null;
      ent = se.quality;
      const raw = word || (this._hass.formatEntityState ? this._hass.formatEntityState(q) : q.state) || q.state;
      aw = word ? raw.charAt(0).toUpperCase() + raw.slice(1) : "";
      badge(lv >= 2 ? "aqi-high" : "aqi-medium", T("air_quality.title", "Air Quality"), raw.charAt(0).toUpperCase() + raw.slice(1), { 0: 1, 0.5: 0.8, 1: 0.55, 2: 0.3, 3: 0.15 }[lv] ?? 0.5, { 0: "--hemma-badge-air-quality-excellent-color", 0.5: "--hemma-badge-air-quality-good-color", 1: "--hemma-badge-air-quality-moderate-color", 2: "--hemma-badge-air-quality-poor-color", 3: "--hemma-badge-air-quality-bad-color" }[lv]);
    }
    if (gaugesOnly) return out.join("");
    const lts = room && room.id != null && room.V && room.V.show_lights !== false ? (this._custom("lights", room.V) ? Array.from({ length: 10 }, (_, i) => room.V["light_entity_" + (i + 1)]).filter(Boolean) : this._lightEnts(room)) : [];
    const lsrc = lts.length ? lts : se.lights && S[se.lights] ? [se.lights] : [];
    if (lsrc.length) { xa = ` data-lt="${esc(lsrc.join(","))}" data-ltk="${esc("room_" + String(room.id || room.name || ""))}" role="button" tabindex="0"`; const ids = this._lightUnits(lsrc); const n = ids.filter((id) => S[id] && S[id].state === "on").length; badge("light", T("filter.lights", "Lights"), !ids.length ? T("lights.off", "Off") : n === 0 ? T("lights.all_off", "All Off") : n === ids.length ? T("lights.all_on", "All On") : T("lights.n_on", "{n} On", { n })); }
    const R = this._roomSensors(room), on = (ids) => ids.some((id) => id.indexOf("event.") === 0 ? Date.now() - this._eventAt(id) < 60000 : S[id] && S[id].state === "on");
    const mi = (id, nm) => ` data-mi="${esc(id)}" data-bt="${esc(nm || "")}" role="button" tabindex="0"`;
    const RV = (room && room.V) || {};
    if (R.motion.length && RV.show_motion !== false) {
      xa = mi(R.motion.slice().sort((a, b) => (this._eventAt(b) || Date.parse((S[b] || {}).last_changed) || 0) - (this._eventAt(a) || Date.parse((S[a] || {}).last_changed) || 0))[0], T("motion.title", "Motion"));
      const detected = on(R.motion), last = detected ? null : this._lastSeen(R.motion);
      badge("motion", T("motion.title", "Motion"), detected ? T("motion.detected", "Detected") : last ? this._ago(last) : T("motion.not_detected", "Not Detected"));
    }
    if (R.occupancy.length && RV.show_occupancy !== false) {
      xa = mi(R.occupancy.find((id) => S[id] && S[id].state === "on") || R.occupancy[0], T("occupancy.title", "Occupancy"));
      badge("person-walking", T("occupancy.title", "Occupancy"), on(R.occupancy) ? T("motion.detected", "Detected") : T("motion.not_detected", "Not Detected"));
    }
    return out.join("");
  }

  _wireBadges() {
    this._bdBlur = this._bdBlur || ((e) => { if (e.detail && e.currentTarget.blur) e.currentTarget.blur(); });
    this._root.querySelectorAll(".main:not(.prev) .bd[data-ent], .main:not(.prev) .bd[data-vac], .main:not(.prev) .bd[data-mi], .main:not(.prev) .bd[data-lt]").forEach((b) => b.addEventListener("click", this._bdBlur, true));
    this._root.querySelectorAll(".main:not(.prev) .bd[data-ent]").forEach((b) => {
      const kind = b.dataset.ent === b.dataset.t ? "temperature" : b.dataset.ent === b.dataset.h ? "humidity" : "air", home = !!b.closest(".cbds");
      const rooms = {};
      if (home) (this._layout.rooms || []).forEach((r) => { const se = r.sensors || {}, id = kind === "temperature" ? se.temp : kind === "humidity" ? se.humidity : se.quality; if (id) rooms[id] = r.name; });
      const open = () => this._openPanel(b.dataset.ent, { type: "custom:hemma-sensor-panel", kind, word: kind === "air" ? b.dataset.w || "" : "", name: home ? "" : b.dataset.n || "", include: null, scope: home ? "home" : null, rooms: home ? rooms : null }, { title: "", dismissable: true, close: false, sheet: true, style: "--popup-min-width: 440px; --popup-max-width: 440px; --popup-min-width-narrow: 440px; --hemma-popup-radius: 30px;" });
      b.onclick = () => { if (!this._edit) open(); };
      b.onkeydown = (e) => { if ((e.key === "Enter" || e.key === " ") && !this._edit) { e.preventDefault(); open(); } };
    });
    this._root.querySelectorAll(".main:not(.prev) .bd[data-vac]").forEach((b) => {
      const go = () => {
        if (this._edit) return;
        this._tapEl = b; this._tapAt = Date.now();
        this._openPanel(b.dataset.vac, { type: "custom:hemma-vacuum-panel", rooms: [b.dataset.area] });
      };
      b.onclick = go;
      b.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
    });
    this._root.querySelectorAll(".main:not(.prev) .bd[data-mi]").forEach((b) => {
      b.onclick = () => { if (!this._edit && !this._sensorPop(b.dataset.mi, b.dataset.bt)) this._moreInfo(b.dataset.mi); };
      b.onkeydown = (e) => { if ((e.key === "Enter" || e.key === " ") && !this._edit) { e.preventDefault(); if (!this._sensorPop(b.dataset.mi, b.dataset.bt)) this._moreInfo(b.dataset.mi); } };
    });
    this._root.querySelectorAll(".main:not(.prev) .bd[data-lt]").forEach((b) => {
      const ids = b.dataset.lt.split(",").filter(Boolean), id = ids[0];
      const popup = () => { const g = this._hass.states[id]; this._openPanel(id, Object.assign({ type: "custom:hemma-light-panel", name: ids.length > 1 ? (this._layout.rooms[this._room] || {}).name || "" : this._entityOnly() ? undefined : (g && g.attributes.friendly_name) || "" }, ids.length > 1 ? { lights: this._lightUnits(ids) } : {})); };
      const toggle = () => this._hass.callService("hemma", "light_smart_toggle", ids.length > 1 ? { light_entity: ids, key: b.dataset.ltk || ids.join("_") } : { light_entity: id });
      let t = 0, held = false;
      b.onpointerdown = (e) => { if (this._edit || e.button > 0) return; held = false; clearTimeout(t); t = setTimeout(() => { held = true; popup(); }, 500); };
      b.onpointerup = b.onpointercancel = b.onpointerleave = () => clearTimeout(t);
      b.oncontextmenu = (e) => e.preventDefault();
      b.onclick = () => { if (this._edit) return; if (held) { held = false; return; } toggle(); };
      b.onkeydown = (e) => { if (this._edit) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
    });
  }

  _ago(t) {
    const m = Math.floor((Date.now() - t) / 60000);
    if (m < 1) return T("time.just_now_cap", "Just now");
    if (m < 60) return m === 1 ? T("time.minute_ago", "{n} minute ago", { n: m }) : T("time.minutes_ago", "{n} minutes ago", { n: m });
    const h = Math.floor(m / 60);
    if (h < 24) return h === 1 ? T("time.hour_ago", "{n} hour ago", { n: h }) : T("time.hours_ago", "{n} hours ago", { n: h });
    const d = Math.floor(h / 24);
    return d === 1 ? T("time.day_ago", "{n} day ago", { n: d }) : T("time.days_ago", "{n} days ago", { n: d });
  }

  _roomSensors(room) {
    const H = this._hass, ents = H.entities || {}, devs = H.devices || {}, S = H.states, se = room.sensors || {};
    const cls = (id) => ((S[id] || {}).attributes || {}).device_class;
    const cams = new Set(Object.keys(ents).filter((id) => id.indexOf("camera.") === 0).map((id) => (ents[id] || {}).device_id).filter(Boolean));
    const isCam = (id) => cams.has((ents[id] || {}).device_id);
    const own = (ok) => Object.keys(ents).filter((id) => {
      if (id.indexOf("binary_sensor.") !== 0 && id.indexOf("event.") !== 0) return false;
      const e = ents[id] || {};
      if (!S[id] || e.hidden || e.hidden_by || e.disabled_by || !ok(id)) return false;
      return room.area && (e.area_id || (devs[e.device_id] || {}).area_id) === room.area;
    }).sort();
    const V = room.V || {}, mode = V.badge_mode || {}, ok = (id) => (id && S[id] ? id : null);
    const old = ok(se.motion || V.motion_entity);
    const mSet = mode.motion === "auto" ? null : ok(V.motion_badge_entity) || (old && isCam(old) ? old : null);
    const oSet = mode.occupancy === "auto" ? null : ok(V.occupancy_entity) || (old && !isCam(old) ? old : null);
    const motion = mSet ? [mSet] : own((id) => isCam(id) && cls(id) === "motion");
    const occ = oSet ? [] : own((id) => !isCam(id) && ["occupancy", "presence"].includes(cls(id)));
    const occupancy = oSet ? [oSet] : occ.length ? occ : own((id) => !isCam(id) && cls(id) === "motion");
    return { motion, occupancy };
  }

  _eventAt(id) {
    const H = this._hass, S = H.states, ents = H.entities || {}, dev = (ents[id] || {}).device_id;
    let t = Date.parse((S[id] || {}).state);
    if (dev) Object.keys(ents).forEach((x) => {
      if (x.indexOf("sensor.") !== 0 || (ents[x] || {}).device_id !== dev || !/last_(motion|activity)/.test(x)) return;
      const v = Date.parse((S[x] || {}).state);
      if (Number.isFinite(v) && !(v <= t)) t = v;
    });
    return t;
  }

  _lastSeen(ids) {
    const S = this._hass.states, seen = this._seen || (this._seen = {});
    let best = null;
    const ask = [];
    ids.forEach((id) => {
      if (id.indexOf("event.") === 0) { const t = this._eventAt(id); if (Number.isFinite(t) && (best == null || t > best)) best = t; return; }
      const s = S[id];
      if (!s || s.state !== "off") return;
      const c = seen[id];
      if (c && c.key === s.last_changed) { if (c.at && (best == null || c.at > best)) best = c.at; }
      else ask.push(id);
    });
    if (ask.length && !this._seenBusy) {
      this._seenBusy = true;
      this._hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - 7 * 864e5).toISOString(), entity_ids: ask, minimal_response: true, no_attributes: true, significant_changes_only: false })
        .then((res) => {
          ask.forEach((id) => {
            const list = (res && res[id]) || [];
            let at = null;
            for (let i = list.length - 1; i >= 0; i--) { if (list[i].s !== "on") continue; const n = list[i + 1]; at = n ? Math.round(Number(n.lc || n.lu) * 1000) : Date.now(); break; }
            seen[id] = { key: (S[id] || {}).last_changed, at };
          });
        })
        .catch(() => ask.forEach((id) => { seen[id] = { key: (S[id] || {}).last_changed, at: null }; }))
        .then(() => { this._seenBusy = false; const b = this._root.querySelector(".bds"); if (b) { b.innerHTML = this._badges(this._layout.rooms[this._room]); this._wireBadges(); } });
    }
    return best;
  }

  _ring(gf) {
    const arc = Math.round(Math.max(0.05, Math.min(1, gf)) * 270), rr = 13.5, C = 16, W = 3;
    const pt = (deg) => { const a = deg * Math.PI / 180; return `${(C + rr * Math.sin(a)).toFixed(3)} ${(C - rr * Math.cos(a)).toFixed(3)}`; };
    const path = (a0, a1) => `M ${pt(a0)} A ${rr} ${rr} 0 ${(a1 - a0) > 180 ? 1 : 0} 1 ${pt(a1)}`;
    let p = "";
    if (arc < 269) p += `<path d="${path(225 + arc, 495)}" stroke="white" stroke-opacity="0.30" stroke-width="${W}" stroke-linecap="round" fill="none"/>`;
    p += `<path d="${path(225, 225 + arc)}" stroke="white" stroke-width="${W}" stroke-linecap="round" fill="none"/>`;
    return `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${p}</svg>`).replace(/'/g, "%27")}')`;
  }

  _sideMotion() {
    const S = this._hass.states;
    this._root.querySelectorAll(".side [data-room]").forEach((b) => {
      const r = this._layout.rooms[+b.dataset.room], dot = b.querySelector(".sm");
      if (!dot || !r) return;
      const V = r.V || {}, m = (V.badge_mode || {}).occupancy === "auto" ? null : [V.occupancy_entity, (r.sensors || {}).motion, V.motion_entity].find((id) => id && S[id]);
      let on = !!(m && S[m] && S[m].state === "on");
      if (!m && r.area) on = this._roomSensors(r).occupancy.some((id) => S[id] && S[id].state === "on");
      else if (!m && window.hemmaRoomSensors) {
        const R = window.hemmaRoomSensors(this._hass, window.hemmaRoomKey(r.name), null);
        on = R.occupancy.some((id) => S[id] && S[id].state === "on");
      }
      const mute = S["input_boolean.hemma_motion_badges"];
      const show = !!(on && (!mute || mute.state === "on"));
      (this._smOn || (this._smOn = {}))[r.name] = show;
      dot.classList.toggle("on", show);
    });
  }

  _fcamS() {
    return this._focusOn() && !this._host.classList.contains("ph") ? this._pageCams() : null;
  }

  _pageCams() {
    if (this._page === "home") return this._camSet();
    if (this._page === "room") return this._layout ? this._roomCams(this._layout.rooms[this._room]) : null;
    if (this._page !== "security") return null;
    const room = this._catRoom != null && this._layout ? this._layout.rooms[this._catRoom] : null;
    return room ? this._roomCams(room) : this._camSet(false, true);
  }

  _camHead() { return `<h3 class="lk" data-cams>${esc(T("cameras.title", "Cameras"))}<i style="--i:${CHEV}"></i></h3>`; }

  _camOpen(cam) { if (window.hemmaCameraView) window.hemmaCameraView.openAll(this._page === "room" || (this._page === "security" && this._catRoom != null) ? cam.ids : this._camAll(cam)); }

  _cardDialog(o) {
    return new Promise((done) => {
      const pane = document.createElement("div");
      pane.className = "ccdlg";
      pane.innerHTML = `<div class="ccd"><h3></h3><p></p><textarea spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><div class="cce"></div><div class="ccb"><button type="button" class="no"></button><button type="button" class="yes"></button></div></div>`;
      const ta = pane.querySelector("textarea"), err = pane.querySelector(".cce"), yes = pane.querySelector(".yes");
      pane.querySelector("h3").textContent = o.title || "";
      pane.querySelector("p").textContent = o.message || "";
      pane.querySelector(".no").textContent = T("native.cancel", "Cancel");
      yes.textContent = o.confirmLabel || "Add";
      ta.value = o.value || "";
      ta.rows = o.rows || 12;
      if (o.placeholder) ta.placeholder = o.placeholder;
      const check = () => { const empty = !ta.value.trim(), m = empty ? "" : o.validate ? o.validate(ta.value) : ""; err.textContent = m || ""; yes.disabled = empty || !!m; return !empty && !m; };
      const end = (v) => { pane.remove(); document.removeEventListener("keydown", esc, true); done(v); };
      const esc = (e) => { if (e.key === "Escape") { e.stopPropagation(); end(null); } };
      ta.oninput = check;
      pane.querySelector(".no").onclick = () => end(null);
      yes.onclick = () => { if (check()) end(ta.value); };
      let downOut = false;
      pane.onpointerdown = (e) => { downOut = e.target === pane; };
      pane.onclick = (e) => { if (e.target === pane && downOut) end(null); };
      document.addEventListener("keydown", esc, true);
      this._root.appendChild(pane);
      check();
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    });
  }

  _ccOf(x) {
    if (!x || x.type !== "custom:button-card" || ![].concat(x.template || []).includes("hemma_custom")) return null;
    const card = x.custom_fields && x.custom_fields.card;
    if (!card || typeof card !== "object") return null;
    const j = JSON.stringify(card);
    let h = 5381;
    for (let i = 0; i < j.length; i++) h = ((h << 5) + h + j.charCodeAt(i)) | 0;
    const nm = typeof x.name === "string" && x.name.indexOf("[[[") < 0 ? x.name : card.name || card.title || "";
    return { tpl: ["hemma_custom"], entity: "hemma_custom." + (h >>> 0).toString(36), name: nm, V: x.variables || {}, cc: card };
  }

  _customLoad() {
    if (this._ccLoading) return;
    this._ccLoading = (async () => {
      let res = [];
      try { res = await this._hass.callWS({ type: "lovelace/resources" }); } catch (e) {}
      const mine = /\/hemma_scripts\/|\/hemma_assets\/|hemma-(core|cards|icons|i18n)\.js/;
      for (const r of res || []) {
        if (!r || !r.url || mine.test(r.url) || r.type === "css") continue;
        try {
          if (r.type === "js") { if (![...document.scripts].some((s) => s.getAttribute("src") === r.url)) await new Promise((ok) => { const s = document.createElement("script"); s.src = r.url; s.onload = s.onerror = ok; document.head.appendChild(s); }); }
          else await import(r.url);
        } catch (e) {}
      }
      try { if (window.hemmaLovelaceLoad) await window.hemmaLovelaceLoad(); } catch (e) {}
      await new Promise((ok) => setTimeout(ok, 1500));
      this._ccReady = true;
      if (this.isConnected) this._refresh();
    })();
  }

  _timerTick() {
    const live = !!this._root && !!this._root.querySelector('.t[data-e^="timer."]') && Object.keys(this._hass.states).some((id) => id.indexOf("timer.") === 0 && this._hass.states[id].state === "active");
    if (live && !this._tmT) this._tmT = setInterval(() => {
      if (!this.isConnected) return;
      this._root.querySelectorAll('.t[data-e^="timer."]').forEach((b) => { const sp = b.querySelector(".tx > span"), t = this._state(b.dataset.e).text; if (sp && sp.textContent !== t) sp.textContent = t; });
    }, 1000);
    if (!live && this._tmT) { clearInterval(this._tmT); this._tmT = null; }
  }

  _fanSpin() {
    const R = this._root, M = (this._fanM = this._fanM || {}), reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const chips = [...R.querySelectorAll('.chip[data-cat="climate"]')], fanU = window.hemmaIconUrl ? window.hemmaIconUrl("fan") : null;
    [...R.querySelectorAll('.main:not(.prev) .t[data-d="fan"]'), ...chips].forEach((b) => {
      const chip = b.classList.contains("chip"), i = b.querySelector(chip ? ":scope > i" : ".ic i"), id = chip ? "chip|" + chips.indexOf(b) : b.dataset.e;
      if (!i || !i.animate) return;
      const fan = !!fanU && (i.getAttribute("style") || "").includes(fanU);
      const on = fan && (chip ? b.dataset.spin === "1" : b.classList.contains("on")) && !reduce, m = M[id] || (M[id] = { rate: on ? 1 : 0 });
      if (!fan && m.a) { cancelAnimationFrame(m.f); m.a.cancel(); delete M[id]; return; }
      if (!fan) return;
      if (m.i !== i) {
        if (m.a) m.a.cancel();
        m.i = i;
        m.a = i.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 900, iterations: Infinity });
        m.a.playbackRate = m.rate;
        if (!m.rate) m.a.pause();
      }
      if (m.want === on) return;
      m.want = on;
      cancelAnimationFrame(m.f);
      const from = m.rate, to = on ? 1 : 0, t0 = performance.now(), dur = 1500 * Math.abs(to - from);
      if (on) m.a.play();
      const step = (t) => {
        const p = dur ? Math.min(1, (t - t0) / dur) : 1, e = on ? p * p : 1 - (1 - p) * (1 - p);
        m.rate = from + (to - from) * e;
        m.a.playbackRate = Math.max(0.001, m.rate);
        if (p < 1) m.f = requestAnimationFrame(step);
        else if (!on) { m.rate = 0; m.a.pause(); }
      };
      m.f = requestAnimationFrame(step);
    });
  }

  _wfx() {
    const H = this._hass, V = this._dashV || {}, C = this._host.classList;
    const wid = V.weather_entity || Object.keys((H && H.states) || {}).find((k) => k.indexOf("weather.") === 0), w = wid && H.states[wid] ? H.states[wid].state : "";
    const photo = C.contains("glass") ? !C.contains("gbd") : C.contains("mph");
    const kind = /rain|pouring|lightning-rainy/.test(w) && w !== "snowy-rainy" ? (w === "pouring" ? "pour" : "rain") : /snowy/.test(w) ? "snow" : "";
    const want = V.hemma_weather_fx !== false && photo && this._page === "home" && !this._edit && kind && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? kind : "";
    if (want === this._wfxOn) return;
    this._wfxOn = want;
    cancelAnimationFrame(this._wfxF);
    let cv = this._root.querySelector(".wfx");
    if (!want) { if (cv) cv.remove(); return; }
    if (!cv) { cv = document.createElement("canvas"); cv.className = "wfx"; cv.setAttribute("aria-hidden", "true"); const bdl = this._root.querySelector(".bdl"); bdl.after(cv); }
    const x = cv.getContext("2d"), r = (a, b) => a + Math.random() * (b - a), snow = want === "snow", wind = 0.16;
    let W = 0, Hh = 0, drops = [];
    const size = () => { W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W; cv.height = Hh; };
    const make = () => {
      const k = Math.max(0.4, (W * Hh) / (1512 * 982)), out = [];
      const L = snow ? [{ n: 90, s: [1, 1.8], sp: [18, 32], a: [0.5, 0.75] }, { n: 60, s: [1.6, 2.6], sp: [30, 52], a: [0.7, 0.95] }]
        : [{ n: 140, len: [7, 12], sp: [420, 560], a: [0.05, 0.09], w: 0.8 }, { n: 90, len: [12, 20], sp: [640, 820], a: [0.07, 0.13], w: 1 }, { n: want === "pour" ? 80 : 40, len: [20, 32], sp: [900, 1150], a: [0.09, 0.17], w: 1.3 }];
      L.forEach((l) => { for (let i = 0; i < Math.round(l.n * k); i++) out.push({ l, x: r(-60, W + 60), y: r(-Hh, Hh), len: l.len ? r(...l.len) : 0, s: l.s ? r(...l.s) : 0, sp: r(...l.sp), a: r(...l.a), ph: r(0, 6.28) }); });
      return out;
    };
    size(); drops = make();
    if (!this._wfxRo && window.ResizeObserver) { this._wfxRo = new ResizeObserver(() => { const c = this._root.querySelector(".wfx"); if (c && (c.clientWidth !== c.width || c.clientHeight !== c.height)) { this._wfxOn = ""; this._wfx(); } }); this._wfxRo.observe(this._host); }
    let t0 = performance.now();
    const draw = (t) => {
      if (this._wfxOn !== want || !cv.isConnected) return;
      this._wfxF = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (t - t0) / 1000);
      t0 = t;
      if (document.hidden || (window.hemmaSaver && window.hemmaSaver.on)) return;
      x.clearRect(0, 0, W, Hh);
      x.lineCap = "round";
      for (const d of drops) {
        if (snow) {
          d.y += d.sp * dt; d.ph += dt * 0.8; d.x += Math.sin(d.ph) * 12 * dt;
          if (d.y > Hh + 4) { d.y = r(-30, -4); d.x = r(-20, W + 20); }
          x.fillStyle = "rgba(255,255,255," + d.a + ")"; x.beginPath(); x.arc(d.x, d.y, d.s, 0, 6.283); x.fill();
        } else {
          d.y += d.sp * dt; d.x += d.sp * wind * dt;
          if (d.y - d.len > Hh) { d.y = r(-120, -10); d.x = r(-60, W + 60); d.sp = r(...d.l.sp); d.len = r(...d.l.len); d.a = r(...d.l.a); }
          const g = x.createLinearGradient(d.x, d.y, d.x - d.len * wind, d.y - d.len);
          g.addColorStop(0, "rgba(220,230,245," + d.a + ")"); g.addColorStop(1, "rgba(220,230,245,0)");
          x.strokeStyle = g; x.lineWidth = d.l.w; x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x - d.len * wind, d.y - d.len); x.stroke();
        }
      }
    };
    this._wfxF = requestAnimationFrame(draw);
  }

  async _startLocal() {
    const H = this._hass, get = async (type) => { try { return ((await H.callWS({ type, key: "core" })) || {}).value || {}; } catch (e) { return null; } };
    const user = await get("frontend/get_user_data"), sys = await get("frontend/get_system_data");
    const want = (user && user.default_panel) || (sys && sys.default_panel) || "";
    try {
      if (want === "hemma") localStorage.setItem("defaultPanel", JSON.stringify("hemma"));
      else if (localStorage.getItem("defaultPanel") === JSON.stringify("hemma")) localStorage.removeItem("defaultPanel");
    } catch (e) {}
  }

  _doorbell() {
    const H = this._hass, V = this._dashV || {};
    if (!H || V.cameras_doorbell_front === false || !window.hemmaCameraView) return;
    const cs = this._camSet(true);
    if (!cs) return;
    const now = Date.now(), seen = (this._dbSeen = this._dbSeen || {});
    if (!this._dbMap || now - this._dbMapAt > 60000) {
      const E = H.entities || {}, m = {};
      this._camAll(cs).forEach((cam) => {
        const dev = (E[cam] || {}).device_id;
        if (dev) Object.keys(E).forEach((id) => {
          if (E[id].device_id !== dev) return;
          const dc = ((H.states[id] || {}).attributes || {}).device_class;
          if ((id.startsWith("event.") || id.startsWith("binary_sensor.")) && window.hemmaIsRing(id, dc)) m[id] = cam;
        });
      });
      const own = V.cameras_doorbell_sensor;
      if (own && H.states[own]) m[own] = Object.values(m)[0] || this._camAll(cs)[0];
      this._dbMap = m;
      this._dbMapAt = now;
    }
    for (const id of Object.keys(this._dbMap)) {
      const st = H.states[id];
      if (!st) continue;
      const ev = id.startsWith("event."), key = ev ? st.state : st.state === "on" ? st.last_changed : "";
      const was = seen[id];
      seen[id] = key;
      if (was === undefined || !key || key === was || (ev && !(Date.parse(st.state) > now - 30000))) continue;
      this._dbRing(this._dbMap[id]);
    }
  }

  _dbRing(cam) {
    const now = Date.now();
    let ae = document.activeElement;
    while (ae && ae.shadowRoot && ae.shadowRoot.activeElement) ae = ae.shadowRoot.activeElement;
    if (this._edit || (ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable))) return;
    if (this._ringCam === cam && now - (this._ringAt || 0) < 20000) return;
    this._ringAt = now;
    this._ringCam = cam;
    try { if (window.hemmaSaver && window.hemmaSaver.on) window.hemmaSaver.stop(); } catch (e) {}
    this._bellShow(cam);
  }

  _bellShow(cam) {
    const C = window.hemmaCams;
    if (!C) return;
    let b = this._root.querySelector(".dbell");
    if (!b) {
      b = document.createElement("button");
      b.type = "button";
      b.className = "dbell";
      let d = null;
      b.addEventListener("pointerdown", (e) => { if (e.button) return; d = { y: e.clientY, t: performance.now(), dy: 0, moved: false, id: e.pointerId }; });
      b.addEventListener("pointermove", (e) => {
        if (!d) return;
        const dy = e.clientY - d.y;
        if (!d.moved) { if (Math.abs(dy) < 6) return; d.moved = true; try { b.setPointerCapture(d.id); } catch (_) {} }
        d.dy = dy;
        b.style.transform = `translateY(${dy < 0 ? dy : dy * 0.2}px)`;
      });
      const end = () => {
        if (!d) return;
        const x = d; d = null;
        if (!x.moved) return;
        b._dragAt = Date.now();
        const from = b.style.transform, v = x.dy / Math.max(1, performance.now() - x.t);
        if (x.dy < -b.offsetHeight / 3 || v < -0.5) {
          b.animate([{ transform: from }, { transform: `translateY(${-(b.getBoundingClientRect().bottom + 24)}px)` }], { duration: 200, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }).finished.then(() => {
            b.style.visibility = "hidden";
            this._bellHide();
            setTimeout(() => { b.getAnimations().forEach((a) => a.cancel()); b.style.transform = b.style.visibility = ""; }, 420);
          }, () => {});
        } else {
          b.style.transform = "";
          b.animate([{ transform: from }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.32,.72,0,1)" });
        }
      };
      b.addEventListener("pointerup", end);
      b.addEventListener("pointercancel", end);
      b.innerHTML = `<span class="dw"><span class="dp"><img alt=""><i class="lv">${esc(T("cameras.live", "Live"))}</i></span><span class="db"><span class="di"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/></svg></span><span class="dt"><b></b><small></small></span><em></em></span></span>`;
      this._root.appendChild(b);
    }
    const S = (this._camSet(true) || {}).S, nm = C.nameOf(this._hass, cam, S);
    b.querySelector("b").textContent = T("cameras.rang", "{name} rang", { name: nm });
    b.querySelector("small").textContent = T("cameras.tap_to_open", "Tap to open");
    b.querySelector("em").textContent = T("cameras.age_now", "now");
    b.setAttribute("aria-label", b.querySelector("b").textContent);
    const img = b.querySelector("img"), tok = (this._bellTok = (this._bellTok || 0) + 1);
    const shot = (t) => { const p = ((this._hass.states[cam] || {}).attributes || {}).entity_picture; if (!p) return ""; const u = p.startsWith("/") && this._hass.hassUrl ? this._hass.hassUrl(p) : p; return u + (u.indexOf("?") < 0 ? "?" : "&") + "t=" + t; };
    const load = () => { const u = shot(Date.now()); if (!u || this._bellTok !== tok) return; const im = new Image(); im.onload = () => { if (this._bellTok !== tok || b.classList.contains("live")) return; img.src = u; this._bellI = setTimeout(load, 1500); }; im.onerror = () => { if (this._bellTok === tok) this._bellI = setTimeout(load, 3000); }; im.src = u; };
    img.removeAttribute("src");
    clearTimeout(this._bellI);
    b.classList.remove("live");
    b.querySelectorAll(".dp .feed").forEach((f) => f.remove());
    load();
    this._bellLive(cam, b, tok);
    b.onclick = () => {
      if (Date.now() - (b._dragAt || 0) < 400) return;
      const dp = b.querySelector(".dp"), rect = dp.getBoundingClientRect(), v = C.videoIn && C.videoIn(dp);
      let src = "", w = 0, h = 0;
      try {
        if (v && v.videoWidth && b.classList.contains("live")) {
          const c = document.createElement("canvas"), k = Math.min(1, 960 / v.videoWidth);
          c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
          c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
          src = c.toDataURL("image/jpeg", 0.82); w = v.videoWidth; h = v.videoHeight;
        }
      } catch (e) { src = ""; }
      const im = dp.querySelector("img");
      if (!src && im && im.naturalWidth) { src = im.currentSrc || im.src; w = im.naturalWidth; h = im.naturalHeight; }
      if (src) (window._hemmaCamFrames = window._hemmaCamFrames || {})[cam] = { src, at: Date.now() };
      this._bellHide();
      window.hemmaCameraView.open(cam, [cam], src ? { rect, src, w, h, radius: getComputedStyle(b).borderTopLeftRadius + " " + getComputedStyle(b).borderTopLeftRadius + " 0 0" } : null);
    };
    b.classList.add("on");
    clearTimeout(this._bellT);
    this._bellT = setTimeout(() => this._bellHide(), 30000);
  }

  _bellLive(cam, b, tok) {
    const C = window.hemmaCams, dp = b.querySelector(".dp");
    if (!C.live || !C.videoIn || C.dead(this._hass, cam)) return;
    C.live(this._hass, cam, true).then((lv) => {
      if (this._bellTok !== tok || !b.classList.contains("on") || !lv || !lv.el) return;
      dp.insertBefore(lv.el, dp.querySelector(".lv"));
      let n = 0;
      const wait = setInterval(() => {
        const v = C.videoIn(lv.el);
        if (this._bellTok !== tok || !lv.el.isConnected || ++n > 120) { clearInterval(wait); return; }
        if (!(v && v.readyState >= 2 && v.videoWidth)) return;
        clearInterval(wait);
        for (let x = v.parentNode; x && x !== lv.el; x = x.host || x.parentNode) if (x.style) Object.assign(x.style, { display: "block", position: "absolute", inset: "0", width: "100%", height: "100%" });
        Object.assign(v.style, { position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", maxHeight: "none" });
        lv.el.classList.add("on");
        b.classList.add("live");
        clearTimeout(this._bellI);
      }, 250);
    });
  }

  _bellHide() {
    clearTimeout(this._bellI);
    this._bellTok = (this._bellTok || 0) + 1;
    clearTimeout(this._bellT);
    const b = this._root.querySelector(".dbell");
    if (b) { b.classList.remove("on", "live"); b.querySelectorAll(".dp .feed").forEach((f) => f.remove()); }
  }

  _camAll(cam) {
    let all = [];
    try { all = window.hemmaCams.list(this._hass, Object.assign({}, cam.S, { cameras: [] })) || []; } catch (e) {}
    return cam.ids.concat(all.filter((id) => !cam.ids.includes(id)));
  }

  _camSet(any, sec) {
    const V = this._dashV || {};
    if ((!any && V.cameras_section !== true) || !window.hemmaCams || !customElements.get("hemma-camera-strip")) return null;
    const num = (v, d) => (Number(v) > 0 ? Number(v) : d), pf = V.cameras_preview_from;
    const S = { enabled: true, cameras: Array.isArray(V.cameras_list) ? V.cameras_list.slice() : [], security: true, refresh: num(V.cameras_refresh, 10), preview: pf && typeof pf === "object" && !Array.isArray(pf) ? { ...pf } : {}, motion: num(V.cameras_motion_minutes, 5) };
    const hide = sec && Array.isArray(V.cameras_security_off) ? V.cameras_security_off : V.cameras_hidden;
    if (Array.isArray(hide) && !any) S.hidden = hide.slice();
    let ids = [];
    try { ids = window.hemmaCams.list(this._hass, S) || []; } catch (e) {}
    return ids.length ? { S, ids } : null;
  }

  _roomCams(room) {
    const C = window.hemmaCams, H = this._hass, V = this._dashV || {};
    if (!C || !H || !room || !room.area || !customElements.get("hemma-camera-strip")) return null;
    const E = H.entities || {}, D = H.devices || {}, off = Array.isArray(V.cameras_room_off) ? V.cameras_room_off : [], pin = V.cameras_room && typeof V.cameras_room === "object" ? V.cameras_room : {};
    const areaOf = (id) => { if (pin[id]) return pin[id]; const e = E[id] || {}; return e.area_id || (D[e.device_id] || {}).area_id || null; };
    const pf = V.cameras_preview_from, num = (v, d) => (Number(v) > 0 ? Number(v) : d);
    const S = { enabled: true, cameras: [], security: true, refresh: num(V.cameras_refresh, 10), preview: pf && typeof pf === "object" && !Array.isArray(pf) ? { ...pf } : {}, motion: num(V.cameras_motion_minutes, 5) };
    let ids = [];
    try { ids = (C.list(H, S) || []).filter((id) => areaOf(id) === room.area && !off.includes(id)); } catch (e) {}
    return ids.length ? { S, ids } : null;
  }

  // The same footprint as a Now Playing card, so a camera is one size on every page.
  _camSize(box) {
    const tab = this._host.classList.contains("tab");
    for (const [k, v] of [["--hemma-cam-w", tab ? "312px" : "352px"], ["--hemma-cam-h", tab ? "96px" : "112px"], ["--hemma-cam-r", "26px"]]) box.style.setProperty(k, v);
  }

  _rcamMount() {
    const box = this._root.querySelector(".main:not(.prev) .rcam .ocam");
    if (!box || box.firstChild) return;
    const room = this._layout && this._layout.rooms[this._room], cam = this._roomCams(room);
    if (!cam) return;
    const onp = box.closest(".onp");
    if (onp && !onp.classList.contains("pcam")) this._camSize(box);
    const hd = onp && onp.querySelector("[data-cams]");
    if (hd) hd.onclick = () => this._camOpen(cam);
    const key = cam.ids.join("|") + "|" + JSON.stringify(cam.S);
    let st = this._rcamEl;
    if (!st || st._key !== key) { st = this._rcamEl = document.createElement("hemma-camera-strip"); st._key = key; st.setConfig({ cameras: cam.ids, settings: cam.S }); }
    st.hass = this._hass;
    box.appendChild(st);
    this._camHoldOn(box);
  }

  _camHoldOn(box) {
    if (!box || box._hold) return;
    box._hold = true;
    let lp = 0, lx = 0, ly = 0, lid = null, pv = null, held = 0;
    const drop = () => { clearTimeout(lp); lp = 0; lid = null; };
    box.addEventListener("pointerdown", (e) => {
      if (this._edit || e.button > 0) return;
      pv = e.composedPath().find((n) => n.classList && n.classList.contains("pv"));
      if (!pv || !pv.dataset.id) return;
      drop(); lx = e.clientX; ly = e.clientY; lid = e.pointerId;
      lp = setTimeout(() => { lp = 0; held = Date.now(); this._camHold(pv); }, 480);
    });
    box.addEventListener("pointermove", (e) => { if (e.pointerId === lid && Math.hypot(e.clientX - lx, e.clientY - ly) > 10) drop(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => box.addEventListener(t, drop));
    box.addEventListener("contextmenu", (e) => { const p = e.composedPath().find((n) => n.classList && n.classList.contains("pv")); if (p && p.dataset.id) { e.preventDefault(); held = Date.now(); this._camHold(p); } });
    box.addEventListener("click", (e) => { if (Date.now() - held < 700) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }

  _camHold(pv) {
    const R = this._root, r = pv.getBoundingClientRect(), cs = getComputedStyle(pv), im = pv.querySelector("img");
    if (!r.width || R.querySelector(".hlift")) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches, w = r.width, h = r.height;
    const box = (k, dx) => ({ left: r.left + r.width / 2 - (w * (1 + k)) / 2 + (dx || 0) + "px", top: r.top + r.height / 2 - (h * (1 + k)) / 2 + "px", width: w * (1 + k) + "px", height: h * (1 + k) + "px" });
    const src = im && (im.currentSrc || im.getAttribute("src"));
    const lift = document.createElement("div");
    lift.className = "hlift camlift";
    lift.style.cssText = `position:fixed;z-index:70;margin:0;box-sizing:border-box;pointer-events:none;overflow:hidden;border-radius:${cs.borderTopLeftRadius};background:#000 ${src ? `url("${String(src).replace(/"/g, "%22")}")` : ""} center / cover no-repeat;box-shadow:0 14px 34px rgba(0,0,0,.3);`;
    lift.innerHTML = `<span style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,.45), rgba(0,0,0,0) 55%)"></span><span style="position:absolute;left:14px;bottom:11px;display:grid;color:#fff;line-height:1.2;text-align:left"><b style="font-size:15px;font-weight:600">${esc((pv.querySelector(".lb b") || {}).textContent || "")}</b><small style="font-size:13px;opacity:.85">${esc((pv.querySelector(".lb small") || {}).textContent || "")}</small></span>`;
    Object.assign(lift.style, box(0));
    R.appendChild(lift);
    pv.style.opacity = "0";
    const H = { b: pv, r, w, h, box, lift, calm, popped: false };
    H.grow = calm ? null : lift.animate([box(0), box(0.02)], { duration: 170, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
    H.cancel = () => { if (!H.popped) { lift.remove(); pv.style.opacity = ""; } };
    const id = pv.dataset.id, k = Math.max(0.0001, Math.min(0.088, (innerWidth - 16) / w - 1));
    const mask = (name) => `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:${this._icon(name)} center/contain no-repeat;mask:${this._icon(name)} center/contain no-repeat"></i>`;
    this._holdMenu(pv, H, { pin: true, k, gut: 8, onClose: () => { pv.style.opacity = ""; }, items: [{ label: T("native.camera_settings", "Camera Settings"), icon: mask("settings"), run: () => this._camSettings(id) }] });
  }

  _camSettings(id) {
    this._phSettings();
    let n = 0;
    const go = () => {
      const s = this._studio;
      if (this._edReady && s && s._state && s.shadowRoot && s.shadowRoot.querySelector(".row")) { setTimeout(() => s._select({ group: "rooms", key: "Cameras", label: "Cameras", cam: id }), 60); return; }
      if (n++ < 120) setTimeout(go, 100);
    };
    go();
  }


  _npHere(page, room) {
    if (page === "media") return true;
    const W = page === "room" ? ((room && room.V) || {}) : page === "home" ? (this._dashV || {}) : null;
    return !!W && W.show_media !== false && !!W.show_now_playing;
  }

  _fnpPlace() {
    const R = this._root, hdr = R.querySelector(".hdr"), box = hdr && this._fnpBox(), chips = R.querySelector(".main:not(.prev) > .chips, .main:not(.prev) > .fhero .chips"), first = chips && chips.querySelector(".chip");
    if (!box) return;
    const fm = !this._host.classList.contains("ph") && R.querySelector(".main.fx:not(.prev)"), ft = fm && fm.querySelector(".frow .t");
    if (ft) { box.classList.add("inl", "fsec"); this._fsecPlace(box, hdr, fm, ft); return; }
    box.classList.remove("fsec");
    this._fslotDrop();
    if (fm) this._fheroTab(fm);
    if (!first || this._host.classList.contains("ph")) { box.classList.remove("inl"); box.style.left = box.style.top = ""; return; }
    const hr = hdr.getBoundingClientRect(), fr = first.getBoundingClientRect(), cr = chips.getBoundingClientRect();
    box.classList.add("inl");
    const fh = this._host.classList.contains("fd") && first.closest(".fhero");
    box.classList.toggle("fl", !!fh);
    if (fh) { box.style.left = ""; box.style.removeProperty("--fnx"); hdr.style.setProperty("--fnx", Math.round(fr.left - hr.left - (parseFloat(getComputedStyle(fh).left) || 0)) + "px"); }
    else box.style.left = Math.round(fr.left - hr.left) + "px";
    box.style.top = Math.round(cr.bottom - hr.top + (this._host.classList.contains("focus") ? 30 : 18)) + "px";
    if (!this._fnpRo && window.ResizeObserver) { this._fnpRo = new ResizeObserver(() => requestAnimationFrame(() => { if (this._fnpArgs && this._focusOn() && !this._host.classList.contains("ph")) this._fnpSync(...this._fnpArgs); this._fnpPlace(); this._fenFit(); })); this._fnpRo.observe(this._host); }
  }

  _fheroReset() {
    const h = this._root.querySelector(".main:not(.prev) .fhero");
    if (h && this._fheroTab(h.closest(".main"))) return;
    if (h && h.dataset.np) { h.style.top = ""; delete h.dataset.np; }
  }

  _fheroTab(main) {
    if (!main || this._host.classList.contains("ph")) return false;
    const tab = this._host.classList.contains("tab"), hero = main.querySelector(".fhero"), h1 = hero && hero.querySelector("h1"), tile = [...main.querySelectorAll(".frow .t")].find((t) => t.getBoundingClientRect().height > 0);
    if (!h1) return false;
    if (!this._fhtWired) { this._fhtWired = true; addEventListener("resize", () => requestAnimationFrame(() => this._fheroTab(this._root.querySelector(".main.fx:not(.prev)")))); }
    const mr = main.getBoundingClientRect();
    if (tile) this._fT1 = mr.bottom - (tile.getBoundingClientRect().top - 33.25 - (tab ? 22 : 28));
    if (this._fT1 == null) return false;
    hero.style.top = ""; delete hero.dataset.np;
    const hr = hero.getBoundingClientRect(), h1r = h1.getBoundingClientRect(), chips = hero.querySelector(".chips"), cb = chips ? chips.getBoundingClientRect().bottom : h1r.bottom;
    const T0 = mr.top + 96, T1 = mr.bottom - this._fT1;
    const want = Math.max(T0, T0 + (T1 - T0 - (cb - h1r.top)) / 2);
    hero.style.top = Math.round(hr.top - mr.top + want - h1r.top) + "px"; hero.dataset.np = "1";
    return true;
  }

  _fslotDrop() {
    const hdr = this._root.querySelector(".hdr"), box = this._fnpBox();
    if (box && hdr && box.parentNode !== hdr) hdr.appendChild(box);
    this._root.querySelectorAll(".frow > .fslot").forEach((n) => { n.parentNode.classList.remove("fsl"); n.remove(); });
  }

  _fsecPlace(box, hdr, main, tile) {
    const fr = main.querySelector(".frow");
    box.classList.remove("fl");
    const t2 = tile.nextElementSibling, tg = t2 ? Math.round(t2.getBoundingClientRect().left - tile.getBoundingClientRect().right) : 8;
    box.style.setProperty("--fcw", tile.offsetWidth + "px");
    box.style.setProperty("--fsz", tile.offsetHeight + "px");
    box.style.setProperty("--fcgap", Math.max(0, tg) + "px");
    box.style.width = box.style.left = box.style.top = box.style.translate = box.style.clipPath = "";
    this._root.querySelectorAll(".frow > .fslot").forEach((n) => { if (n.parentNode !== fr) { n.parentNode.classList.remove("fsl"); n.remove(); } });
    let slot = fr.querySelector(":scope > .fslot");
    if (!slot) { slot = document.createElement("div"); slot.className = "fslot"; fr.prepend(slot); fr.classList.add("fsl"); }
    if (box.parentNode !== slot) slot.appendChild(box);
    this._fheroTab(main);
    if (!this._fnpRo && window.ResizeObserver) { this._fnpRo = new ResizeObserver(() => requestAnimationFrame(() => { if (this._fnpArgs && this._focusOn() && !this._host.classList.contains("ph")) this._fnpSync(...this._fnpArgs); this._fnpPlace(); this._fenFit(); })); this._fnpRo.observe(this._host); }
  }

  _fnpBox() { return this._root.querySelector(".hdr > .fnp, .main:not(.prev) .frow > .fslot > .fnp"); }

  _fnpSync(on, room) {
    const hdr = this._root.querySelector(".hdr");
    if (!hdr) return;
    requestAnimationFrame(() => this._fnpPlace());
    this._fnpArgs = [on, room];
    const old = this._fnpBox(), l = on ? this._npList(room) : [], one = this._page === "media" ? 0 : 1;
    const cam = this._fcamS();
    const sig = one + ":" + l.map((r) => [r.entity, r.title, r.subtitle, r.source, this._npArtKey(r)].join("|")).join(";") + (cam ? "|cam:" + cam.ids.join(",") : "");
    if (!l.length && !cam) { if (old) old.remove(); this._fslotDrop(); this._fheroReset(); return; }
    if (old && old.dataset.sig === sig) { old.querySelectorAll(".np").forEach((c) => this._npIcon(c)); old.classList.toggle("min", this._npMin()); const cs = old.querySelector("hemma-camera-strip"); if (cs) cs.hass = this._hass; this._fnpPlace(); return; }
    const box = document.createElement("div");
    box.className = "fnp" + (this._npMin() ? " min" : "") + (cam ? " hascam" : "");
    box.dataset.sig = sig;
    box.innerHTML = cam ? (l.length ? `<div class="fng">${this._npHtml(l, one, true)}</div>` : "") + `<div class="fcg"><h3 class="nph lk" data-cams>${esc(T("cameras.title", "Cameras"))}<i style="--i:${CHEV}"></i></h3></div>` : this._npHtml(l, one, true);
    box.querySelectorAll("[data-npcat]").forEach((b) => { b.onclick = () => this._go("media"); });
    box.querySelectorAll("h3.nph .npm").forEach((n) => this._pillShape(n));
    if (cam) {
      box.querySelector(".fcg").appendChild(this._camStrip(cam));
      box.querySelector("[data-cams]").onclick = () => this._camOpen(cam);
    }
    const arts = (one ? l.slice(0, one) : l).filter((r) => r.art).map((r) => [this._npArtKey(r), r.art]);
    const keep = (this._npArt = this._npArt || new Map());
    const ready = arts.every(([k]) => keep.get(k) === true);
    if (!ready && !old) {
      const ims = [...box.querySelectorAll(".art")];
      ims.forEach((e) => { e.style.opacity = "0"; });
      Promise.all(arts.map(([k, u]) => { if (keep.get(k) === true) return null; const i = new Image(); i.src = u; return i.decode().then(() => keep.set(k, true), () => keep.set(k, true)); })).then(() => {
        ims.forEach((e) => { e.style.transition = "opacity .25s ease-out"; e.style.opacity = ""; });
      });
    }
    const ofng = old && old.querySelector(".fng"), ofcg = old && old.querySelector(".fcg");
    const push = cam && ofcg && !!ofng !== !!box.querySelector(".fng") ? { at: ofcg.getBoundingClientRect(), gone: ofng ? ofng.cloneNode(true) : null, from: ofng ? ofng.getBoundingClientRect() : null } : null;
    const oc = old && old.querySelector(".np"), nc = oc && box.querySelector(`.np[data-np="${window.CSS.escape(oc.dataset.np)}"]`);
    if (old) old.replaceWith(box); else hdr.appendChild(box);
    if (nc && this._focusOn() && !this._host.classList.contains("ph") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) this._npHandoff(oc, nc);
    this._fnpPlace();
    this._npTick();
    if (push) this._fnpPush(box, push);
  }

  _npHandoff(oc, nc) {
    const of = oc.querySelector(":scope > canvas.face");
    if (!of || !oc.classList.contains("hasface")) return;
    nc.querySelector(":scope > .art").after(of);
    nc.classList.add("hasface");
    nc._xfHold = true;
    nc._nppHold = true;
    nc.style.setProperty("--npp", oc.style.getPropertyValue("--npp") || "0");
    const om = oc.querySelector(":scope > .meta"), nm = nc.querySelector(":scope > .meta");
    if (om && nm && om.textContent !== nm.textContent) {
      om.classList.add("metax");
      om.style.cssText += ";z-index:5;pointer-events:none";
      nm.after(om);
      nm.style.opacity = "0";
    }
    setTimeout(() => {
      if (!nc._xfHold || !nc.isConnected) return;
      nc._xfHold = false;
      nc._nppHold = false;
      nc.classList.remove("hasface");
      const f = nc.querySelector(":scope > canvas.face"), x = nc.querySelector(":scope > .metax"), n = nc.querySelector(":scope > .meta:not(.metax)");
      if (f) f.remove();
      if (x) x.remove();
      if (n) n.style.opacity = "";
    }, 8000);
  }



  _fnpPush(box, push) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fcg = box.querySelector(".fcg"), fng = box.querySelector(".fng");
    if (!fcg) return;
    const now = fcg.getBoundingClientRect(), z = fcg.offsetWidth ? now.width / fcg.offsetWidth : 1, dx = (push.at.left - now.left) / z;
    const ease = "cubic-bezier(0.32, 0.72, 0, 1)";
    if (Math.abs(dx) > 1) fcg.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 560, easing: ease });
    if (fng) {
      fng.style.transformOrigin = "0 50%";
      fng.animate([{ opacity: 0, transform: "scale(.72)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: 90, easing: ease, fill: "backwards" });
    }
    if (push.gone && push.from) {
      const b = box.getBoundingClientRect(), g = push.gone;
      g.style.cssText = `position:absolute;left:${(push.from.left - b.left) / z}px;top:${(push.from.top - b.top) / z}px;width:${push.from.width / z}px;margin:0;pointer-events:none;transform-origin:0 50%;z-index:0`;
      box.appendChild(g);
      const a = g.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.72)" }], { duration: 320, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
      a.finished.then(() => g.remove(), () => g.remove());
    }
  }

  _npMin() { return false; }

  _camStrip(cam) {
    const key = cam.ids.join("|") + "|" + JSON.stringify(cam.S);
    const slot = this._page === "home" ? "_camEl" : this._page === "room" ? "_rcamEl" : "_ccamEl";
    let st = this[slot];
    if (!st || st._key !== key) { st = this[slot] = document.createElement("hemma-camera-strip"); st._key = key; st.setConfig({ cameras: cam.ids, settings: cam.S }); }
    st.hass = this._hass;
    return st;
  }

  _ocamMount() {
    const box = this._root.querySelector(".main:not(.prev) .onp:not(.rcam) .ocam"), cam = box && this._pageCams();
    if (!box || !cam) return;
    const onp = box.closest(".onp");
    if (onp.classList.contains("pcam")) {
      box.appendChild(this._camStrip(cam));
      this._camHoldOn(box);
      const hd = onp.querySelector("[data-cams]");
      if (hd) hd.onclick = () => this._camOpen(cam);
      return;
    }
    this._camSize(box);
    box.appendChild(this._camStrip(cam));
    this._camHoldOn(box);
    const hd = onp.querySelector("[data-cams]");
    if (hd) hd.onclick = () => this._camOpen(cam);
  }


  _flipKey(el) {
    if (el.matches(".ocg")) return "ocg";
    if (el.matches(".np")) return "np:" + el.dataset.np;
    if (el.matches("h3")) return "h:" + el.textContent.trim();
    let p = el.previousElementSibling;
    while (p && p.tagName !== "H3") p = p.previousElementSibling;
    return el.className.split(" ")[0] + ":" + (p ? p.textContent.trim() : "");
  }

  _calm() {
    return document.hidden || Date.now() - (this._wakeAt || 0) < 4000;
  }

  _flipSnap() {
    const m = this._root.querySelector(".main:not(.prev)");
    if (!m || this._calm() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const at = new Map(), nps = [];
    m.querySelectorAll("h3, .grid, .ocg, .np, .scs").forEach((el) => {
      const k = this._flipKey(el);
      if (k && !at.has(k)) at.set(k, el.getBoundingClientRect());
      if (el.matches(".np")) nps.push({ k, el: el.cloneNode(true), r: el.getBoundingClientRect() });
    });
    return { at, nps, mr: m.getBoundingClientRect(), top: m.scrollTop };
  }

  _flipPlay(snap) {
    const m = this._root.querySelector(".main:not(.prev)");
    if (!snap || !m) return;
    const ease = "cubic-bezier(0.32, 0.72, 0, 1)", moved = [], seen = new Set();
    m.querySelectorAll("h3, .grid, .ocg, .np, .scs").forEach((el) => {
      const k = this._flipKey(el);
      seen.add(k);
      if (moved.some((x) => x.contains(el))) return;
      const a = snap.at.get(k);
      if (!a) {
        if (el.matches(".np")) { el.style.transformOrigin = "0 50%"; el.animate([{ opacity: 0, transform: "scale(.72)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: 90, easing: ease, fill: "backwards" }); moved.push(el); }
        else if (el.matches("h3")) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 90, easing: "ease-out", fill: "backwards" }); moved.push(el); }
        return;
      }
      const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) < 1) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 560, easing: ease });
      moved.push(el);
    });
    const mr = m.getBoundingClientRect();
    snap.nps.filter((x) => !seen.has(x.k)).forEach((x) => {
      const g = x.el;
      g.style.cssText += `;position:absolute;left:${x.r.left - mr.left + m.scrollLeft}px;top:${x.r.top - mr.top + m.scrollTop}px;width:${x.r.width}px;height:${x.r.height}px;margin:0;pointer-events:none;transform-origin:0 50%;z-index:0`;
      m.appendChild(g);
      g.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.72)" }], { duration: 320, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }).finished.then(() => g.remove(), () => g.remove());
    });
  }

  _npPlayIcons() {
    const cards = this._root.querySelectorAll('.main:not(.prev) .np[data-np] .ctl [data-a="toggle"]');
    if (!cards.length) return;
    const by = new Map(this._npList().map((r) => [r.entity, r]));
    cards.forEach((b) => {
      const r = by.get(b.closest(".np").dataset.np);
      if (!r) return;
      const want = r.playing ? "pause" : "play";
      if (b.dataset.pp === undefined) b.dataset.pp = b.querySelector("svg") && b.innerHTML === npg("pause") ? "pause" : "play";
      if (b.dataset.pp !== want) { b.dataset.pp = want; b.innerHTML = npg(want); }
    });
  }

  _npSig() {
    return this._page === "home" || this._page === "media" || (this._page === "room" && this._focusOn()) ? this._npList().map((r) => [r.entity, r.title, this._npArtKey(r)].join("|")).join(";") : "";
  }

  _refresh() {
    this._sideMotion();
    this._doorbell();
    this._wfx();
    if (this._focusOn() && !this._host.classList.contains("ph")) { const rm = this._layout && this._layout.rooms[this._room]; this._fnpSync(this._npHere(this._page || "room", rm), (this._page || "room") === "room" ? rm : null); }
    this._sceneSync();
    this._root.querySelectorAll(".ocam hemma-camera-strip").forEach((c) => { c.hass = this._hass; });
    if (this._en) this._en.hass = this._hass;
    else if (this._enKeep && this._enKeep.isConnected) this._enKeep.hass = this._hass;
    if ((this._page === "home" || this._page === "media") && this._npSig() !== this._npKey) {
      const main = this._root.querySelector(".main"), y = main.scrollTop, snap = this._flipSnap();
      this._litHold = true;
      try { this._render(); } finally { this._litHold = false; }
      main.scrollTop = y;
      this._flipPlay(snap);
      return;
    }
    this._npPlayIcons();
    const R = this._root;
    Object.keys(this._painted).forEach((id) => {
      const st = this._hass.states[id];
      if (st === this._painted[id]) return;
      this._painted[id] = st;
      const s = this._state(id);
      R.querySelectorAll(`.t[data-e="${window.CSS.escape(id)}"]:not([data-c])`).forEach((b) => {
        if (b.classList.contains("on") !== s.on && b.closest(".main:not(.prev)")) this._resortLater = true;
        b.classList.toggle("on", s.on);
        b.querySelector(".tx > span").textContent = s.text;
        if (st) this._paintIcon(b.querySelector(".ic"), st);
      });
    });
    R.querySelectorAll(".main:not(.prev) .t[data-c]").forEach((b) => {
      const c = this._cards && this._cards[+b.dataset.c];
      if (!c) return;
      const r = this._kindState(c);
      if (b.classList.contains("on") !== r.on) this._resortLater = true;
      b.classList.toggle("on", r.on);
      b.classList.toggle("hide", r.hide);
      b.style.setProperty("--c", r.color);
      const sp = b.querySelector(".tx > span"), tx = this._tileText(r, b.classList.contains("big"));
      if (sp.textContent !== tx) sp.textContent = tx;
      if (this._kind(c) === "calendar") { const nb = b.querySelector(".tx > b"), nm = r.name || c.name || this._fname(c.entity, this._hass.states[c.entity]); if (nb.textContent !== nm) nb.textContent = nm; }
      if (r.icon && this._kind(c) !== "thermostat") b.dataset.icon = r.icon;
      this._iconOf(b.querySelector(".ic"));
      this._apRing(b, r.ring);
    });
    this._fanSpin();
    this._timerTick();
    const home = this._chipV;
    R.querySelectorAll(".frooms .chip[data-fg]").forEach((c) => { const el = c.querySelector("b + span"), sub = this._froomSub(c); if (el && el.textContent !== sub) el.textContent = sub; });
    R.querySelectorAll(".chip[data-cat]").forEach((c) => {
      const box = c.closest(".chips"), ri = box && box.dataset.room, rm = ri != null && ri !== "" ? this._layout.rooms[+ri] : null;
      this._chipV = rm ? rm.V || {} : home;
      this._chipRm = rm || null;
      const sub = this._chipText(c.dataset.cat), el = c.querySelector("b + span");
      if (el && el.textContent !== sub) el.textContent = sub;
      const cc = c.classList.contains("on") ? this._chipOn(c.dataset.cat, this._chipColor(c.dataset.cat, sub)) : this._chipColor(c.dataset.cat, sub);
      if (cc && c.style.getPropertyValue("--c") !== cc) c.style.setProperty("--c", cc);
      if (c.dataset.cat === "climate") { if (this._hvacRun()) c.dataset.spin = "1"; else delete c.dataset.spin; }
      if (c.dataset.cat === "security") { const i = c.querySelector("i"), ic = this._chipIcon("security", "lock-fill"); if (i && i._ic !== ic) { i._ic = ic; i.style.setProperty("--i", this._icon(ic)); } }
    });
    this._chipV = home;
    this._chipRm = null;
    if (R.querySelector(".chip[data-stb]") || (this._dashV || {}).system_badge) this._statusChips();
    this._fanSpin();
    this._timerTick();
    if (this._resortLater) { this._resortLater = false; this._resortArm(this._calm() ? 0 : 2000); }
    if (this._resortDue && !this._pop && !this._edit) {
      this._resortDue = false;
      const main = R.querySelector(".main"), y = main ? main.scrollTop : 0, snap = this._flipSnap(), tiles = this._tileSnap();
      this._render();
      if (main) main.scrollTop = y;
      this._flipPlay(snap);
      this._tilePlay(tiles);
    }
  }

  _tileSnap() {
    const at = new Map();
    if (this._calm() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return at;
    this._root.querySelectorAll(".main:not(.prev) .grid .t[data-e]").forEach((t) => at.set(t.dataset.e + "|" + (t.dataset.c != null), t.getBoundingClientRect()));
    return at;
  }

  _tilePlay(at) {
    if (!at || !at.size) return;
    this._root.querySelectorAll(".main:not(.prev) .grid .t[data-e]").forEach((t) => {
      const was = at.get(t.dataset.e + "|" + (t.dataset.c != null)), r = t.getBoundingClientRect();
      if (!was) return;
      const dx = was.left - r.left, dy = was.top - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    });
  }

  _apRing(b, pct) {
    const ic = b.querySelector(".ic"), on = pct != null;
    let s = ic && ic.querySelector(".prg");
    b.classList.toggle("apr", on);
    if (!on) { if (s) s.remove(); return; }
    if (!s) { ic.insertAdjacentHTML("beforeend", '<svg class="prg" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="19.5"/><circle cx="21" cy="21" r="19.5" pathLength="100"/></svg>'); s = ic.lastChild; }
    const bar = s.lastChild;
    bar.style.opacity = pct ? "1" : "0";
    bar.style.strokeDashoffset = String(100 - pct);
  }

  _iconOf(ic) {
    const b = ic.parentNode, name = b.dataset.icon;
    if (b.dataset.e === "__cameras") return;
    const sm = this._hass.states[b.dataset.e];
    if (sm && domainOf(sm.entity_id) === "media_player" && (sm.state === "playing" || sm.state === "paused") && (sm.attributes.entity_picture_local || sm.attributes.entity_picture)) return this._paintIcon(ic, sm);
    if (name) ic.classList.remove("pic");
    if (name && name.indexOf(":") > 0) { if (ic.dataset.n !== name) { ic.dataset.n = name; ic.classList.remove("num"); ic.innerHTML = `<ha-icon icon="${esc(name)}"></ha-icon>`; } return; }
    if (name && window.hemmaIconUrl) { if (ic.dataset.n !== name) { ic.dataset.n = name; ic.classList.remove("num"); ic.innerHTML = `<i style="--i:url('${window.hemmaIconUrl(name)}')"></i>`; this._glyphFit(ic.firstChild, window.hemmaIconUrl(name)); } return; }
    const st = this._hass.states[b.dataset.e], c = b.dataset.c != null && this._cards ? this._cards[+b.dataset.c] : null;
    if (st) this._paintIcon(ic, st, c && c.V && c.V.temp_sensor);
  }

  _glyphFit(i, url) {
    const G = this._glyphs || (this._glyphs = new Map());
    const fan = window.hemmaIconUrl && url === window.hemmaIconUrl("fan");
    const apply = (s) => { if (i.isConnected === false) return; if (s) i.style.scale = (fan ? 0.88 : s).toFixed(3); i.style.removeProperty("opacity"); };
    if (fan) { apply(0.88); return; }
    let key = 5381;
    for (let k = 0; k < url.length; k++) key = (key * 33 ^ url.charCodeAt(k)) >>> 0;
    key = key.toString(36) + url.length.toString(36);
    const P = HemmaNativePanel._fits || (HemmaNativePanel._fits = (() => { try { return JSON.parse(localStorage.getItem("hemma_glyph_fit_v1") || "{}") || {}; } catch (e) { return {}; } })());
    if (!G.has(url) && typeof P[key] === "number") G.set(url, P[key]);
    if (!G.has(url)) {
      G.set(url, new Promise((done) => {
        const img = new Image();
        img.onload = () => {
          try {
            let ar = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
            const vb = /viewBox(?:=|%3D)(?:"|%22|')([-\d.]+)(?:\s|%20)+([-\d.]+)(?:\s|%20)+([\d.]+)(?:\s|%20)+([\d.]+)/i.exec(url);
            if (vb && +vb[3] > 0 && +vb[4] > 0) ar = +vb[3] / +vb[4];
            const N = 216, c = document.createElement("canvas");
            c.width = c.height = N;
            const x = c.getContext("2d"), w = ar >= 1 ? N : N * ar, h = ar >= 1 ? N / ar : N;
            x.drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
            const d = x.getImageData(0, 0, N, N).data;
            let x0 = N, y0 = N, x1 = -1, y1 = -1;
            for (let y = 0; y < N; y++) for (let k = 0; k < N; k++) if (d[(y * N + k) * 4 + 3] > 40) { if (k < x0) x0 = k; if (k > x1) x1 = k; if (y < y0) y0 = y; if (y > y1) y1 = y; }
            if (x1 < 0) return done(0);
            const bw = (x1 - x0 + 1) / N * 27, bh = (y1 - y0 + 1) / N * 27;
            done(Math.min(25 / Math.max(bw, bh), Math.pow(19.5 / Math.sqrt(bw * bh), 0.8)));
          } catch (e) { done(0); }
        };
        img.onerror = () => done(0);
        img.src = url;
      }).then((s) => {
        G.set(url, s);
        if (s) { P[key] = +s.toFixed(4); const ks = Object.keys(P); if (ks.length > 400) delete P[ks[0]]; try { localStorage.setItem("hemma_glyph_fit_v1", JSON.stringify(P)); } catch (e) {} }
        return s;
      }));
    }
    const v = G.get(url);
    if (typeof v === "number") apply(v); else { i.style.opacity = "0"; v.then(apply); }
  }

  _scene(b) {
    const V = this._sceneV || {}, id = b.dataset.sc;
    this._hass.callService("scene", "turn_on", { entity_id: id, transition: Number(V.scene_transition ?? 4) });
    this._sceneOn = this._sceneOn || {};
    this._sceneOn[id] = Date.now() + Number(V.scene_transition ?? 4) * 1000 + 750;
    b.classList.add("on");
    setTimeout(() => { if (this._sceneOn[id] <= Date.now()) b.classList.remove("on"); }, this._sceneOn[id] - Date.now() + 20);
  }

  _wireTile(b) {
    const tg = b.querySelector("[data-tg]");
    if (tg) {
      tg.addEventListener("pointerdown", (e) => e.stopPropagation());
      tg.addEventListener("click", (e) => {
        e.stopPropagation(); e.preventDefault();
        if (this._edit) return;
        const id = b.dataset.e, d = domainOf(id), st = this._hass.states[id];
        if (d === "lock") this._hass.callService("lock", st && st.state === "locked" ? "unlock" : "lock", { entity_id: id });
        else this._hass.callService("homeassistant", "toggle", { entity_id: id });
        tg.classList.toggle("on");
      });
    }
    const id = b.dataset.e;
    if (b.classList.contains("add")) return;
    let lp = 0, lg = 0, lh = null, lx = 0, ly = 0, lid = null;
    const lmove = (e) => { if (e.pointerId === lid && Math.hypot(e.clientX - lx, e.clientY - ly) > 10) drop(); };
    const lend = (e) => { if (e.pointerId === lid) drop(); };
    const unhook = () => { lid = null; window.removeEventListener("pointermove", lmove, true); window.removeEventListener("pointerup", lend, true); window.removeEventListener("pointercancel", lend, true); };
    const drop = () => { clearTimeout(lp); clearTimeout(lg); lp = lg = 0; unhook(); if (lh) { lh.cancel(); lh = null; } };
    b.addEventListener("pointerdown", (e) => {
      if (this._edit || e.button > 0) return;
      drop();
      lx = e.clientX; ly = e.clientY; lid = e.pointerId;
      window.addEventListener("pointermove", lmove, true);
      window.addEventListener("pointerup", lend, true);
      window.addEventListener("pointercancel", lend, true);
      lg = setTimeout(() => { lg = 0; lh = this._holdPrep(b); }, 140);
      lp = setTimeout(() => { lp = 0; unhook(); const h = lh; lh = null; this._held = true; this._holdMenu(b, h); }, 480);
    });
    b.addEventListener("contextmenu", (e) => { e.preventDefault(); if (!this._edit && !this._root.querySelector(".hlift")) this._holdMenu(b); });
    b.addEventListener("click", (e) => {
      if (e.composedPath().some((n) => n.classList && n.classList.contains("rm"))) return;
      if (this._edit || this._held) { this._held = false; e.stopImmediatePropagation(); e.preventDefault(); }
    }, true);
    if (b.dataset.c != null && this._cards && this._cards[+b.dataset.c]) {
      const c = this._cards[+b.dataset.c];
      b.addEventListener("click", (e) => {
        const d = domainOf(id), k = this._kind(c);
        if (e.composedPath().some((n) => n.classList && n.classList.contains("ic")) && this._iconTap(c, d, k)) return;
        this._openCard(c);
      });
      return;
    }
    if (id === "__cameras") {
      b.addEventListener("click", () => { const cams = (this._layout.rooms[b.dataset.r != null ? +b.dataset.r : this._room].sensors || {}).cameras || []; this._openPanel(cams[0], { type: customElements.get("hemma-cam-popup-panel") ? "custom:hemma-cam-popup-panel" : "custom:hemma-camera-panel", cameras: cams, entity: cams[0] }); });
      return;
    }
    b.addEventListener("click", (e) => {
      const d = domainOf(id);
      if (d === "timer" && (this._hass.states[id] || {}).state === "active" && e.composedPath().some((n) => n.classList && n.classList.contains("ic"))) { this._hass.callService("timer", "pause", { entity_id: id }); return; }
      if (e.composedPath().some((n) => n.classList && n.classList.contains("ic")) && TOGGLE.includes(d)) {
        this._hass.callService("homeassistant", "toggle", { entity_id: id });
        return;
      }
      this._openPanel(id);
    });
  }

  _menu(anchor, items) {
    const R = this._root;
    R.querySelectorAll(".menu, .scrim").forEach((n) => n.remove());
    const scrim = document.createElement("div");
    scrim.className = "scrim";
    const m = document.createElement("div");
    m.className = "menu";
    m.innerHTML = items.map((it, i) => it.sub ? `<div class="sub">${esc(it.sub)}</div>` : `<button type="button" data-i="${i}" class="${it.red ? "red" : ""}">${esc(it.label)}</button>`).join("");
    const close = () => { m.remove(); scrim.remove(); };
    scrim.onclick = close;
    m.querySelectorAll("button").forEach((b) => { b.onclick = () => { close(); items[+b.dataset.i].run(); }; });
    R.append(scrim, m);
    const r = anchor.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px";
    m.style.top = (r.bottom + 8 + h < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + "px";
  }

  _macMenu(anchor, items) {
    const R = this._root, old = R.querySelector(".mnu");
    if (old) { old._close(); return; }
    const pill = anchor.closest(".pill") || anchor.closest(".nav") || anchor, pr = pill.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
    const m = document.createElement("div");
    m.className = "mnu" + (document.documentElement.classList.contains("hemma-hv") ? " flat" : "") + (items.cls ? " " + items.cls : "");
    m.setAttribute("role", "menu");
    m.innerHTML = items.map((it, i) => `${it.sep ? '<i class="msep" role="separator"></i>' : ""}<button type="button" role="menuitem" data-i="${i}"${it.cur ? ' class="cur" aria-current="true"' : ""}>${it.icon ? `<span class="mi">${it.icon}</span>` : ""}<span>${esc(it.label)}</span>${it.check && !it.cur ? `<svg class="ck" viewBox="0 0 14 12" aria-hidden="true"><path d="M1.5 6.5 5 10l7.5-8.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ""}</button>`).join("");
    m.style.top = Math.round(pr.bottom + (items.cls === "mm" ? 7 : 3)) + "px";
    if (items.left) m.style.left = Math.round(Math.min(pr.left, innerWidth - 12 - 260)) + "px";
    else m.style.right = Math.round(innerWidth - pr.right) + "px";
    R.appendChild(m);
    if (items.center) { const w = m.offsetWidth; m.style.right = "auto"; m.style.left = Math.round(Math.max(12, Math.min(innerWidth - 12 - w, ar.left + ar.width / 2 - w / 2))) + "px"; }
    if (items.up) { m.style.top = Math.round(Math.max(12, pr.top - m.offsetHeight - 10)) + "px"; m.style.transformOrigin = "bottom center"; }
    if (this._host.classList.contains("ph") && this._host.classList.contains("mini") && /hold/.test(items.cls || "")) { m.classList.add("lmen"); m.style.background = "color-mix(in oklab, var(--hvbg) 10%, rgb(250 249 246))"; m.style.boxShadow = "0 14px 40px rgba(0,0,0,.25)"; }
    else if (this._host.classList.contains("ph") && this._host.classList.contains("mini")) { { m.classList.add("dkm"); m.style.background = "color-mix(in oklab, var(--hvbg) 45%, rgb(14 14 16))"; m.style.boxShadow = "0 6px 18px rgba(0,0,0,.14), inset 0 0 0 .5px rgba(255,255,255,.1)"; } }
    anchor.classList.add("held");
    const capP = anchor.closest(".hdr .pill");
    if (capP && capP.classList.contains("capb")) { capP._capHold = true; capP.classList.remove("capb"); }
    const morph = (this._host.classList.contains("ph") || this._host.classList.contains("tab")) && anchor.closest(".hdr .pill") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? (getComputedStyle(pill, "::before").backdropFilter !== "none" && getComputedStyle(pill, "::before").content !== "none" ? this._pillGrow(pill, m) : this._pillMorph(pill, m)) : null;
    let done = false;
    const close = (after, into) => {
      if (done) return; done = true;
      if (items.onClose) items.onClose(!!after);
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("keydown", key, true);
      anchor.classList.remove("held");
      m.style.pointerEvents = "none";
      const fin = () => { m.remove(); if (capP && capP._capHold) { capP._capHold = false; capP._capK = null; this._capOne(capP); } if (after) after(); };
      if (morph && into && morph.into) { morph.into(() => { this._okInstant = true; fin(); }); return; }
      if (morph) { morph.close(fin); return; }
      if (items.shrink) { items.shrink(fin); return; }
      m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-out", fill: "forwards" }).finished.then(fin, fin);
    };
    const away = (e) => {
      if (e.composedPath().includes(m) || e.composedPath().includes(anchor)) return;
      e.stopPropagation(); e.preventDefault();
      const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      ["pointerup", "mouseup", "touchend", "click"].forEach((t) => document.addEventListener(t, eat, { capture: true, once: t === "click" }));
      setTimeout(() => ["pointerup", "mouseup", "touchend", "click"].forEach((t) => document.removeEventListener(t, eat, true)), 450);
      close();
    };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    m._close = () => close();
    m.querySelectorAll("button").forEach((b) => {
      b.onclick = () => close(items[+b.dataset.i].run, items[+b.dataset.i].away);
      b.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; m.classList.add("prs"); b.classList.add("pr"); });
      const off = () => { if (!done) { m.classList.remove("prs"); b.classList.remove("pr"); } };
      b.addEventListener("pointercancel", off);
      b.addEventListener("pointerleave", off);
    });
    setTimeout(() => { document.addEventListener("pointerdown", away, true); document.addEventListener("keydown", key, true); }, 0);
  }

  _badgeFill() {
    const chip = this._root.querySelector(".main:not(.prev) .chip:not(.on)"), bdl = this._root.querySelector(".bdl");
    if (!chip || !bdl) return "";
    const c = document.createElement("canvas").getContext("2d");
    if (!c) return "";
    c.canvas.width = c.canvas.height = 1;
    c.fillStyle = getComputedStyle(bdl).backgroundColor; c.fillRect(0, 0, 1, 1);
    c.fillStyle = getComputedStyle(chip).backgroundColor; c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    return `rgb(${r} ${g} ${b})`;
  }

  _pillMorph(pill, m) {
    const pr = pill.getBoundingClientRect();
    Object.assign(m.style, { top: pr.top + "px", right: Math.round(innerWidth - pr.right) + "px", left: "auto" });
    const fr = m.getBoundingClientRect(), cs = getComputedStyle(m), pcs = getComputedStyle(pill);
    const inner = document.createElement("div");
    inner.style.cssText = `display:flex;flex-direction:column;width:${fr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)}px;flex:none`;
    while (m.firstChild) inner.appendChild(m.firstChild);
    m.appendChild(inner);
    Object.assign(m.style, { left: fr.left + "px", right: "auto", top: fr.top + "px", width: fr.width + "px", height: fr.height + "px", overflow: "hidden", boxSizing: "border-box" });
    const zeta = 0.72, w0 = 15, wd = w0 * Math.sqrt(1 - zeta * zeta), sp = (t) => 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
    const ease = "linear(" + Array.from({ length: 31 }, (_, i) => sp((i / 30) * 0.5).toFixed(3)).join(", ") + ")";
    const pb = getComputedStyle(pill, "::before"), clear = pcs.backgroundColor === "rgba(0, 0, 0, 0)" && pb.content !== "none";
    const from = { left: pr.left + "px", top: pr.top + "px", width: pr.width + "px", height: pr.height + "px", borderRadius: pr.height / 2 + "px", backgroundColor: clear ? pb.backgroundColor : pcs.backgroundColor, boxShadow: pcs.boxShadow };
    const to = { left: fr.left + "px", top: fr.top + "px", width: fr.width + "px", height: fr.height + "px", borderRadius: cs.borderRadius, backgroundColor: cs.backgroundColor, boxShadow: cs.boxShadow };
    const mbf = cs.backdropFilter || cs.webkitBackdropFilter || "none", pbf = clear ? (pb.backdropFilter || pb.webkitBackdropFilter || "none") : "none";
    if (mbf !== "none" && pbf !== "none") { Object.assign(from, { backdropFilter: pbf, webkitBackdropFilter: pbf }); Object.assign(to, { backdropFilter: mbf, webkitBackdropFilter: mbf }); }
    const ghost = (on, ms, delay) => pill.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: ms, delay: delay || 0, easing: "ease-out", fill: "forwards" });
    pill.style.setProperty("box-shadow", "none", "important");
    const hide = ghost(false, 90);
    m.animate([from, to], { duration: 410, easing: ease });
    inner.animate([{ opacity: 0, filter: "blur(8px)", transform: "translateY(-6px)" }, { opacity: 1, filter: "blur(0px)", transform: "none" }], { duration: 210, delay: 95, easing: "ease-out", fill: "backwards" });
    return {
      close: (fin) => {
        inner.animate([{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(8px)" }], { duration: 115, easing: "ease-in", fill: "forwards" });
        hide.cancel();
        pill.style.opacity = "1";
        pill.style.removeProperty("box-shadow");
        const a = m.animate([to, Object.assign({}, from, { boxShadow: "0 0 0 0 rgba(0,0,0,0), 0 0 0 0 rgba(0,0,0,0)" })], { duration: 310, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
        m.animate([{ opacity: 1 }, { opacity: 1, offset: 0.18 }, { opacity: 0, offset: 0.62 }, { opacity: 0 }], { duration: 310, easing: "linear", fill: "forwards" });
        const done = () => { pill.style.removeProperty("box-shadow"); pill.style.removeProperty("opacity"); fin(); };
        a.finished.then(done, done);
      },
      into: (fin) => {
        inner.animate([{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(8px)" }], { duration: 115, easing: "ease-in", fill: "forwards" });
        const d = pr.height, dot = { left: pr.right - d + "px", top: pr.top + "px", width: d + "px", height: d + "px", borderRadius: d / 2 + "px", backgroundColor: getComputedStyle(this._host).getPropertyValue("--hemma-color-orange").trim() || "#FF9230", boxShadow: "0 0 0 0 rgba(0,0,0,0), 0 0 0 0 rgba(0,0,0,0)" };
        const a = m.animate([to, Object.assign({}, to, { backgroundColor: to.backgroundColor, offset: 0.55 }), dot], { duration: 290, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
        a.finished.then(fin, fin);
      },
    };
  }

  _pillGrow(pill, m) {
    const pr = pill.getBoundingClientRect();
    Object.assign(m.style, { top: pr.top + "px", right: Math.round(innerWidth - pr.right) + "px", left: "auto" });
    const fr = m.getBoundingClientRect(), cs = getComputedStyle(m), rad = cs.borderRadius;
    m.style.setProperty("background", "none", "important");
    m.style.setProperty("box-shadow", "none", "important");
    m.style.setProperty("-webkit-backdrop-filter", "none", "important");
    m.style.setProperty("backdrop-filter", "none", "important");
    pill.classList.add("grown", "morph");
    const S = pill.style, kids = [...pill.children].filter((k) => !k.classList.contains("tglow") && k.tagName !== "U");
    S.boxSizing = "border-box";
    S.justifyContent = "flex-end";
    const zeta = 0.72, w0 = 15, wd = w0 * Math.sqrt(1 - zeta * zeta), sp = (t) => 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
    const ease = "linear(" + Array.from({ length: 31 }, (_, i) => sp((i / 30) * 0.5).toFixed(3)).join(", ") + ")";
    const g0 = { width: pr.width + "px", height: pr.height + "px", borderRadius: pr.height / 2 + "px" }, g1 = { width: fr.width + "px", height: fr.height + "px", borderRadius: rad };
    let grow = pill.animate([g0, g1], { duration: 410, easing: ease, fill: "forwards" });
    let fades = kids.map((k) => k.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 95, easing: "ease-out", fill: "forwards" }));
    pill.querySelectorAll(":scope > .tglow").forEach((g) => { const o = getComputedStyle(g).opacity; g.dataset.gone = "1"; g.getAnimations().forEach((a) => a.cancel()); g.style.opacity = "0"; g.animate([{ opacity: o }, { opacity: 0 }], { duration: 95, easing: "ease-out" }).finished.then(() => g.remove(), () => g.remove()); });
    m.animate([{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)" }], { duration: 210, delay: 95, easing: "ease-out", fill: "backwards" });
    return {
      close: (fin) => {
        pill.classList.remove("grown");
        m.animate([{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(8px)" }], { duration: 115, easing: "ease-in", fill: "forwards" });
        const now = { width: getComputedStyle(pill).width, height: getComputedStyle(pill).height, borderRadius: getComputedStyle(pill).borderRadius };
        grow.cancel();
        grow = pill.animate([now, g0], { duration: 330, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
        fades.forEach((f) => f.cancel());
        fades = kids.map((k) => k.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 175, delay: 130, easing: "ease-out", fill: "backwards" }));
        const done = () => { grow.cancel(); S.removeProperty("box-sizing"); S.removeProperty("justify-content"); pill.classList.remove("morph"); fin(); };
        grow.finished.then(done, done);
      },
      into: (fin) => {
        pill.classList.remove("grown");
        [...m.children].forEach((k) => k.animate([{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(8px)" }], { duration: 115, easing: "ease-in", fill: "forwards" }));
        const d = pr.height, now = { width: getComputedStyle(pill).width, height: getComputedStyle(pill).height, borderRadius: getComputedStyle(pill).borderRadius };
        const dot = { width: d + "px", height: d + "px", borderRadius: d / 2 + "px" }, E = "cubic-bezier(.32,.72,0,1)", orange = getComputedStyle(this._host).getPropertyValue("--hemma-color-orange").trim() || "#FF9230";
        grow.cancel();
        grow = pill.animate([now, dot], { duration: 290, easing: E, fill: "forwards" });
        const mr = m.getBoundingClientRect();
        Object.assign(m.style, { left: mr.left + "px", top: mr.top + "px", right: "auto", width: mr.width + "px", height: mr.height + "px", boxSizing: "border-box" });
        m.style.removeProperty("background");
        m.animate([{ left: mr.left + "px", width: mr.width + "px", height: mr.height + "px", borderRadius: rad, backgroundColor: "rgba(0,0,0,0)" }, { backgroundColor: "rgba(0,0,0,0)", offset: 0.5 },
          { left: pr.right - d + "px", width: d + "px", height: d + "px", borderRadius: d / 2 + "px", backgroundColor: orange }], { duration: 290, easing: E, fill: "forwards" });
        const done = () => { S.removeProperty("box-sizing"); S.removeProperty("justify-content"); pill.classList.remove("morph"); fin(); };
        grow.finished.then(done, done);
      },
    };
  }

  _scenesMenu(anchor) {
    const S = this._hass.states, V = this._sceneV || {}, ids = this._scenes(null);
    if (!ids.length) { this._go("scenes"); return; }
    const icon = (id) => { const a = S[id].attributes || {}, ic = (V.scene_icons || {})[id]; return ic ? `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:url('${escU(ic)}') center/contain no-repeat;mask:url('${escU(ic)}') center/contain no-repeat"></i>` : `<ha-icon icon="${esc(a.icon || "mdi:palette")}" style="--mdc-icon-size:20px;display:flex"></ha-icon>`; };
    const name = (id) => { const a = S[id].attributes || {}; return a.friendly_name || id.replace("scene.", "").replace(/_/g, " "); };
    const run = (id) => { const b = document.createElement("button"); b.dataset.sc = id; this._scene(b); };
    const P = window.hemmaCapPick, mac = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (mac || !P) { const items = ids.map((id) => ({ label: name(id), icon: icon(id), run: () => run(id) })); items.center = true; items.cls = "mm"; this._macMenu(anchor, items); return; }
    let wrap = this._root.querySelector(".mwrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "mwrap";
      wrap.innerHTML = `<style>${window.hemmaCapsCss || ""} .mwrap .gmenu { pointer-events: auto; }</style>`;
      this._root.appendChild(wrap);
    }
    anchor.classList.add("held");
    const mo = new MutationObserver(() => { if (!wrap.querySelector(".gmenu")) { anchor.classList.remove("held"); mo.disconnect(); } });
    P(anchor, ids.map((id) => [id, name(id), icon(id)]), null, (k) => run(k), wrap);
    mo.observe(wrap, { childList: true, subtree: true });
  }

  _haSidebar() {
    const ha = document.querySelector("home-assistant"), main = ha && ha.shadowRoot && ha.shadowRoot.querySelector("home-assistant-main");
    const dr = main && main.shadowRoot && main.shadowRoot.querySelector("ha-drawer"), sb = main && main.shadowRoot && main.shadowRoot.querySelector("ha-sidebar");
    if (!ha) return;
    if (this._haSb) { this._haSb(); return; }
    // A phone opens the drawer the way the app's edge swipe does, so Home Assistant slides it in and out itself.
    if (dr && dr.type === "modal" && main) { this._haOwn = performance.now(); main.dispatchEvent(new CustomEvent("hass-toggle-menu", { detail: { open: true }, bubbles: true, composed: true })); return; }
    const S = ha.style, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scrim = document.createElement("div");
    scrim.className = "hasb";
    this._root.appendChild(scrim);
    scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: still ? 0 : 280, easing: "ease-out" });
    S.position = "fixed"; S.inset = "0"; S.display = "block"; S.zIndex = "60";
    // The clip below cuts the menu's blur off from the dashboard behind it, so it needs a solid ground.
    S.setProperty("background-color", "var(--hemma-perf-sidebar-fill, rgb(18,20,24))", "important");
    let anim = null;
    const w = sb ? Math.round(sb.getBoundingClientRect().width) : 0;
    const done = () => { ["position", "inset", "display", "z-index", "background-color"].forEach((k) => S.removeProperty(k)); S.removeProperty("clip-path"); scrim.remove(); this._haSb = null; window.removeEventListener("location-changed", quick); document.removeEventListener("keydown", key, true); };
    const close = () => {
      if (this._haSb !== close) return;
      this._haSb = () => {};
      scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 0 : 240, easing: "ease-in", fill: "forwards" });
      if (w && !still) { const a = ha.animate([{ clipPath: `inset(0 calc(100% - ${w}px) 0 0)` }, { clipPath: "inset(0 100% 0 0)" }], { duration: 300, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" }); a.finished.then(() => { a.cancel(); done(); }, done); }
      else setTimeout(done, still ? 0 : 260);
    };
    const quick = () => { if (anim) anim.cancel(); done(); };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    this._haSb = close;
    scrim.addEventListener("click", close);
    window.addEventListener("location-changed", quick);
    document.addEventListener("keydown", key, true);
    if (!w) { done(); if (window.hemmaLiftHaSidebar) window.hemmaLiftHaSidebar(); return; }
    S.clipPath = `inset(0 calc(100% - ${w}px) 0 0)`;
    if (!still) anim = ha.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: `inset(0 calc(100% - ${w}px) 0 0)` }], { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" });
  }

  _editLabel() {
    return this._page === "home" ? T("native.edit_home_view", "Edit Home View") : this._page === "room" ? T("native.edit_room_view", "Edit Room View") : T("native.edit_dashboard", "Edit View");
  }

  async _moreMenu(anchor) {
    const ph = this._host.classList.contains("ph");
    const mask = (name, z) => `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:${this._icon(name)} center/${z || "contain"} no-repeat;mask:${this._icon(name)} center/${z || "contain"} no-repeat"></i>`;
    const M = window.hemmaMdi, want = ["home-assistant", "clock-outline"];
    if (M && M.load && want.some((n) => !(n in M.paths))) await Promise.race([Promise.all(want.map((n) => M.load(n))), new Promise((r) => setTimeout(r, 250))]);
    const mdi = (name) => { const u = M && M.url && M.url(name.slice(4)); return u ? `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:url('${u}') center/contain no-repeat;mask:url('${u}') center/contain no-repeat"></i>` : `<ha-icon icon="${name}" style="--mdc-icon-size:20px;display:flex"></ha-icon>`; };
    const admin = !!(this._hass.user && this._hass.user.is_admin);
    const items = [
      { key: "refresh", label: T("ui.common.refresh", "Refresh"), icon: mask("refresh"), run: () => window.location.reload() },
    ];
    const boards = this._boards || [], now = this._board || "main";
    if (boards.length > 1) { items[0].sep = true; items.unshift(...boards.map((b) => ({ key: "b:" + b.id, label: this._boardName(b), icon: mask(b.icon || (b.id === "main" ? "home" : "person")), check: b.id === now, run: () => { if (b.id !== now) this._boardGo(b.id); } }))); }
    if (admin) items.push({ key: "edit", label: this._editLabel(), icon: GRID4, away: true, run: () => { this._edPanel = false; this._setEdit(true); } });
    if (ph && admin) items.push({ key: "reorder", label: T("native.reorder_sections", "Reorder Sections"), icon: '<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:url(&quot;data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12.5542 20.6878%27%3E%3Cpath d=%27M0 18.1341C0 19.6564 1.06029 20.6671 2.65509 20.6671L9.88878 20.6671C11.4815 20.6671 12.5542 19.6564 12.5542 18.1341L12.5542 2.53299C12.5542 1.01064 11.4815 0 9.88878 0L2.65509 0C1.06029 0 0 1.01064 0 2.53299ZM1.57069 17.8753L1.57069 2.79176C1.57069 2.00512 2.03828 1.57069 2.85597 1.57069L9.68789 1.57069C10.5159 1.57069 10.9732 2.00512 10.9732 2.79176L10.9732 17.8753C10.9732 18.662 10.5159 19.0985 9.68789 19.0985L2.85597 19.0985C2.03828 19.0985 1.57069 18.662 1.57069 17.8753Z%27/%3E%3Cpath d=%27M3.68292 8.28432L8.87129 8.28432C9.39063 8.28432 9.73743 7.93752 9.73743 7.39748L9.73743 5.57698C9.73743 5.03694 9.39063 4.69015 8.87129 4.69015L3.68292 4.69015C3.16358 4.69015 2.81679 5.03694 2.81679 5.57698L2.81679 7.39748C2.81679 7.93752 3.16358 8.28432 3.68292 8.28432ZM3.68292 15.9579L8.87129 15.9579C9.39063 15.9579 9.73743 15.6112 9.73743 15.0711L9.73743 13.2485C9.73743 12.7085 9.39063 12.3617 8.87129 12.3617L3.68292 12.3617C3.16358 12.3617 2.81679 12.7085 2.81679 13.2485L2.81679 15.0711C2.81679 15.6112 3.16358 15.9579 3.68292 15.9579Z%27/%3E%3C/svg%3E&quot;) center/contain no-repeat;mask:url(&quot;data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12.5542 20.6878%27%3E%3Cpath d=%27M0 18.1341C0 19.6564 1.06029 20.6671 2.65509 20.6671L9.88878 20.6671C11.4815 20.6671 12.5542 19.6564 12.5542 18.1341L12.5542 2.53299C12.5542 1.01064 11.4815 0 9.88878 0L2.65509 0C1.06029 0 0 1.01064 0 2.53299ZM1.57069 17.8753L1.57069 2.79176C1.57069 2.00512 2.03828 1.57069 2.85597 1.57069L9.68789 1.57069C10.5159 1.57069 10.9732 2.00512 10.9732 2.79176L10.9732 17.8753C10.9732 18.662 10.5159 19.0985 9.68789 19.0985L2.85597 19.0985C2.03828 19.0985 1.57069 18.662 1.57069 17.8753Z%27/%3E%3Cpath d=%27M3.68292 8.28432L8.87129 8.28432C9.39063 8.28432 9.73743 7.93752 9.73743 7.39748L9.73743 5.57698C9.73743 5.03694 9.39063 4.69015 8.87129 4.69015L3.68292 4.69015C3.16358 4.69015 2.81679 5.03694 2.81679 5.57698L2.81679 7.39748C2.81679 7.93752 3.16358 8.28432 3.68292 8.28432ZM3.68292 15.9579L8.87129 15.9579C9.39063 15.9579 9.73743 15.6112 9.73743 15.0711L9.73743 13.2485C9.73743 12.7085 9.39063 12.3617 8.87129 12.3617L3.68292 12.3617C3.16358 12.3617 2.81679 12.7085 2.81679 13.2485L2.81679 15.0711C2.81679 15.6112 3.16358 15.9579 3.68292 15.9579Z%27/%3E%3C/svg%3E&quot;) center/contain no-repeat"></i>', run: () => this._reorderSheet() });
    if (admin) items.push({ key: "settings", label: T("native.dash_settings", "Dashboard Settings"), icon: mask("settings"), run: () => this._phSettings() });
    if (!ph && window._hemmaSaverSet && window._hemmaSaverSet()) items.push({ key: "saver", label: T("menu.screensaver", "Start Screensaver"), icon: mdi("mdi:clock-outline"), run: () => { if (window._hemmaSaverNow) window._hemmaSaverNow(); } });
    if (!(this._hass && this._hass.kioskMode)) items.push({ key: "ha", label: T("nav.home_assistant", "Home Assistant"), icon: `<i style="display:block;width:20px;height:20px;background:currentColor;-webkit-mask:url('${HA_LOGO}') center/contain no-repeat;mask:url('${HA_LOGO}') center/contain no-repeat"></i>`, run: () => this._haSidebar() });
    const P = window.hemmaCapPick;
    if (!P || ph || this._host.classList.contains("tab") || window.matchMedia("(hover: hover) and (pointer: fine)").matches) { items.cls = "mm"; this._macMenu(anchor, items); return; }
    let wrap = this._root.querySelector(".mwrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "mwrap";
      wrap.innerHTML = `<style>${window.hemmaCapsCss || ""} .mwrap .gmenu { pointer-events: auto; }</style>`;
      this._root.appendChild(wrap);
    }
    P(anchor.closest(".pill") || anchor, items.map((it) => [it.key, it.label, it.icon, null, it.sep]), boards.length > 1 ? "b:" + now : null, (k) => { const it = items.find((x) => x.key === k); if (it) it.run(); }, wrap);
  }


}

if (!customElements.get("hemma-native-panel")) customElements.define("hemma-native-panel", HemmaNativePanel);

(function () {
  if (window.hemmaTheme) return;
  var KEY = 'hemma_theme_paths', el = null, applied = '', paths = [];
  try { paths = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { paths = []; }
  var ha = function () { return document.querySelector('home-assistant'); };
  var seg = function () { return (location.pathname.split('/')[1] || ''); };
  var config = function () {
    try {
      var main = ha().shadowRoot.querySelector('home-assistant-main');
      var p = main.shadowRoot.querySelector('ha-panel-lovelace');
      return p && p.lovelace && p.lovelace.config;
    } catch (e) { return null; }
  };
  var isHemma = function () {
    var h = ha() && ha().hass, s = seg(), pn = h && h.panels && h.panels[s];
    if (s === 'hemma' || s === 'hemma-studio' || s === 'hemma-native') return true;
    if (!pn || pn.component_name !== 'lovelace') return false;
    var c = config();
    try { var lp = ha().shadowRoot.querySelector('home-assistant-main').shadowRoot.querySelector('ha-panel-lovelace'); if (!lp || !lp.panel || lp.panel.url_path !== s) c = null; } catch (e) { c = null; }
    if (c && c.button_card_templates) {
      var yes = Object.keys(c.button_card_templates).some(function (k) { return k.indexOf('hemma_') === 0; });
      var i = paths.indexOf(s);
      if (yes && i < 0) paths.push(s); else if (!yes && i >= 0) paths.splice(i, 1);
      try { localStorage.setItem(KEY, JSON.stringify(paths)); } catch (e) {}
      return yes;
    }
    return paths.indexOf(s) >= 0;
  };
  var userTheme = function (h) {
    var sel = h.selectedTheme && h.selectedTheme.theme;
    if (sel && sel !== 'default' && !(h.themes.themes || {})[sel]) sel = '';
    if (sel) return sel;
    var dark = isDark(h);
    return (dark && h.themes.default_dark_theme) || h.themes.default_theme || 'default';
  };
  var isDark = function (h) { return !!(h.themes && h.themes.darkMode); };
  var vars = function (t, dark) {
    var out = {}, put = function (o) {
      Object.keys(o || {}).forEach(function (k) {
        if (k === 'modes') return;
        var v = String(o[k]);
        out['--' + k] = v;
        if (v.charAt(0) === '#' && o['rgb-' + k] === undefined) {
          var m = v.length === 4 ? v.slice(1).split('').map(function (c) { return parseInt(c + c, 16); }) : [1, 3, 5].map(function (i) { return parseInt(v.slice(i, i + 2), 16); });
          if (m.every(function (n) { return n >= 0; })) out['--rgb-' + k] = m.join(',');
        }
      });
    };
    put(t); put((t.modes || {})[dark ? 'dark' : 'light']);
    return out;
  };
  var defaults = function () {
    var out = {};
    [].forEach.call(document.styleSheets, function (sh) {
      if (sh.ownerNode === el) return;
      try {
        [].forEach.call(sh.cssRules, function (r) {
          if (!r.style || !/^(html|:root)$/.test(String(r.selectorText).trim())) return;
          for (var i = 0; i < r.style.length; i++) { var k = r.style[i]; if (k.indexOf('--') === 0 && !r.style.getPropertyPriority(k)) out[k] = r.style.getPropertyValue(k); }
        });
      } catch (e) {}
    });
    return out;
  };
  // hv-ink-w darkens --ha-color-on-neutral-loud for its light buttons; HA's toast reads it over a near-black fill.
  var toastInk = function () {
    try {
      var nm = document.querySelector('home-assistant').shadowRoot.querySelector('notification-manager');
      (nm && nm.shadowRoot ? nm.shadowRoot.querySelectorAll('ha-toast') : []).forEach(function (t) { t.style.setProperty('--ha-color-on-neutral-loud', 'var(--white-color, #fff)'); });
    } catch (e) {}
  };
  window.addEventListener('hass-notification', function () { toastInk(); requestAnimationFrame(toastInk); }, true);
  [0, 1000, 4000, 10000].forEach(function (ms) { setTimeout(toastInk, ms); });
  var LOOK = 'hemma_ha_look', looked = '', settle = 0, keptAt = 0, keepT = 0;
  var sheets = function () { return [].slice.call(document.querySelectorAll('style[id^="hemma-"], link[rel="stylesheet"][href*="/hemma_assets/"]')).filter(function (s) { return s !== el && s.id !== 'hemma-ha-page'; }); };
  var still = function () {
    var H = document.documentElement, was = H.style.transition, off = document.createElement('style');
    off.textContent = '*,*::before,*::after{transition:none!important;animation-duration:0s!important}';
    document.head.appendChild(off);
    H.style.transition = 'none';
    cancelAnimationFrame(settle);
    settle = requestAnimationFrame(function () { settle = requestAnimationFrame(function () { off.remove(); if (H.style.transition === 'none') { if (was && was !== 'none') H.style.transition = was; else H.style.removeProperty('transition'); } }); });
  };
  var quiet = function (off) {
    var H = document.documentElement, change = false;
    sheets().forEach(function (s) {
      if (off && !s.hasAttribute('data-hemma-quiet')) { s.setAttribute('data-hemma-quiet', s.getAttribute('media') || ''); s.setAttribute('media', 'not all'); change = true; }
      else if (!off && s.hasAttribute('data-hemma-quiet')) { var m = s.getAttribute('data-hemma-quiet'); if (m) s.setAttribute('media', m); else s.removeAttribute('media'); s.removeAttribute('data-hemma-quiet'); change = true; }
    });
    if (off && H.style.backgroundColor && !H.hasAttribute('data-hemma-bg')) { H.setAttribute('data-hemma-bg', H.style.backgroundColor); H.style.removeProperty('background-color'); change = true; }
    else if (!off && H.hasAttribute('data-hemma-bg')) { if (!H.style.backgroundColor) H.style.backgroundColor = H.getAttribute('data-hemma-bg'); H.removeAttribute('data-hemma-bg'); change = true; }
    if (change) still();
  };
  var remember = function () {
    var H = document.documentElement, css = {};
    sheets().forEach(function (s) { if (s.tagName === 'STYLE' && s.id && !s.hasAttribute('data-hemma-cached')) css[s.id] = s.textContent; });
    if (!css['hemma-hv-style'] && !Object.keys(css).length) return;
    var vars = {};
    [].forEach.call(H.style, function (k) { if (k.indexOf('--hv-') === 0 || k.indexOf('--hemma-') === 0) vars[k] = H.style.getPropertyValue(k); });
    var cs = getComputedStyle(H), comp = {};
    ['--hv-backdrop', '--hv-bg-solid', '--hv-bg', '--hv-veil'].forEach(function (k) { var v = cs.getPropertyValue(k).trim(); if (v) comp[k] = v; });
    var look = JSON.stringify({ comp: comp, css: css, cls: [].filter.call(H.classList, function (c) { return c === 'hemma-hv' || c.indexOf('hv-') === 0; }), vars: vars, bg: H.style.backgroundColor || '' });
    if (look === looked) return;
    looked = look;
    try { localStorage.setItem(LOOK, look); } catch (e) {}
  };
  var recall = function () {
    if (document.getElementById('hemma-hv-style') || document.querySelector('style[data-hemma-cached]')) return;
    var look = null;
    try { look = JSON.parse(localStorage.getItem(LOOK) || 'null'); } catch (e) {}
    if (!look || !look.css) return;
    var H = document.documentElement;
    still();
    Object.keys(look.css).forEach(function (id) {
      if (document.getElementById(id)) return;
      var st = document.createElement('style'); st.id = id; st.setAttribute('data-hemma-cached', ''); st.textContent = look.css[id]; document.head.appendChild(st);
    });
    (look.cls || []).forEach(function (c) { H.classList.add(c); });
    H.classList.add('hv-ha');
    Object.keys(look.vars || {}).forEach(function (k) { if (!H.style.getPropertyValue(k)) H.style.setProperty(k, look.vars[k]); });
    if (look.bg && !H.style.backgroundColor) H.style.backgroundColor = look.bg;
  };
  var dedupe = function () {
    [].forEach.call(document.querySelectorAll('style[data-hemma-cached]'), function (c) {
      var real = [].some.call(document.querySelectorAll('style#' + c.id), function (x) { return x !== c && !x.hasAttribute('data-hemma-cached'); });
      if (real) c.remove();
    });
  };
  // The Hemma theme is drawn for Hemma's photo backdrop; HA's own pages have none, so they read as gray on gray. There they get Apple's grouped settings colors, as Apple Home's settings use.
  // ha-card's rounded corners only clip on HA's pages, where the override below sets the variable.
  (function () {
    if (!window.CSSStyleSheet || !('adoptedStyleSheets' in Document.prototype)) return;
    var sheet = new CSSStyleSheet();
    sheet.replaceSync(':host{overflow:var(--hemma-card-clip,visible)}');
    var add = function (el) { var r = el.shadowRoot; if (r && r.adoptedStyleSheets.indexOf(sheet) < 0) r.adoptedStyleSheets = r.adoptedStyleSheets.concat(sheet); };
    customElements.whenDefined('ha-card').then(function () {
      var C = customElements.get('ha-card');
      if (Array.isArray(C.elementStyles) && C.elementStyles.indexOf(sheet) < 0) C.elementStyles.push(sheet);
      (function walk(root) { root.querySelectorAll('*').forEach(function (n) { if (n.tagName === 'HA-CARD') add(n); if (n.shadowRoot) walk(n.shadowRoot); }); })(document);
    });
  })();
  var haEl = null;
  // HA's own controls take dozens of the Hemma theme's glass colors; off Hemma's pages they come off, so HA's own palette shows under the Apple colors.
  var stripped = {}, pinged = '', KEEP = { '--primary-background-color': 1, '--app-theme-color': 1 };
  var strip = function (keys) {
    var st = document.documentElement.style;
    if (keys) keys.forEach(function (k) { if (KEEP[k]) return; var v = st.getPropertyValue(k); if (v !== '') { stripped[k] = [v, st.getPropertyPriority(k)]; st.removeProperty(k); } });
    else { Object.keys(stripped).forEach(function (k) { if (st.getPropertyValue(k) === '') st.setProperty(k, stripped[k][0], stripped[k][1]); }); stripped = {}; }
  };
  var haPage = function (mode, keys) {
    var H = document.documentElement;
    strip(mode ? keys : null);
    if (!mode) { if (H.hasAttribute('data-hemma-ha')) { H.removeAttribute('data-hemma-ha'); if (window._hemmaThemePing) window._hemmaThemePing(0); } return; }
    if (!haEl || !haEl.isConnected) { haEl = document.getElementById('hemma-ha-page') || document.createElement('style'); haEl.id = 'hemma-ha-page'; haEl.textContent = 'html[data-hemma-ha]:not(.hemma-hv){--nx-page:#f2f2f7;--nx-card:#fff;--nx-bar:#f2f2f7;--nx-side:#f2f2f7;--nx-ink:#000;--nx-sub:rgba(60,60,67,.6);--nx-line:rgba(60,60,67,.29);--nx-acc:#ff9500;--nx-acc-rgb:255,149,0;--nx-toggle-off:#e9e9ea;--nx-fill:rgba(118,118,128,.12)}html[data-hemma-ha=dark]:not(.hemma-hv){--nx-page:#000;--nx-card:#1c1c1e;--nx-bar:#000;--nx-side:#000;--nx-ink:#fff;--nx-sub:rgba(235,235,245,.6);--nx-line:rgba(84,84,88,.65);--nx-acc:#ff9f0a;--nx-acc-rgb:255,159,10;--nx-toggle-off:#39393d;--nx-fill:rgba(118,118,128,.24)}html[data-hemma-ha]:not(.hemma-hv){--primary-background-color:var(--nx-page)!important;--secondary-background-color:var(--nx-page)!important;--lovelace-background:var(--nx-page)!important;--card-background-color:var(--nx-card)!important;--ha-card-background:var(--nx-card)!important;--wa-color-surface-default:var(--nx-card)!important;--mdc-theme-surface:var(--nx-card)!important;--ha-card-backdrop-filter:none!important;--ha-card-border-color:var(--nx-line)!important;--divider-color:var(--nx-line)!important;--app-header-background-color:var(--nx-bar)!important;--app-header-text-color:var(--nx-ink)!important;--sidebar-background-color:var(--nx-side)!important;--primary-text-color:var(--nx-ink)!important;--secondary-text-color:var(--nx-sub)!important;--sidebar-text-color:var(--nx-ink)!important;--sidebar-icon-color:var(--nx-sub)!important;--sidebar-selected-text-color:var(--nx-acc)!important;--sidebar-selected-icon-color:var(--nx-acc)!important;--input-fill-color:var(--nx-fill)!important;--primary-color:var(--nx-acc)!important;--accent-color:var(--nx-acc)!important;--mdc-theme-primary:var(--nx-acc)!important;--text-primary-color:#fff!important;--wa-color-text-normal:var(--nx-ink)!important;--ha-color-fill-neutral-quiet-resting:color-mix(in oklab, var(--nx-card) 90%, var(--nx-ink))!important;--ha-color-fill-neutral-quiet-hover:color-mix(in oklab, var(--nx-card) 86%, var(--nx-ink))!important;--ha-color-fill-neutral-quiet-active:color-mix(in oklab, var(--nx-card) 82%, var(--nx-ink))!important;--ha-list-item-focus-background:color-mix(in oklab, var(--nx-card) 88%, var(--nx-ink))!important;--hemma-sidebar-fill:var(--nx-side)!important;--hemma-perf-sidebar-fill:var(--nx-side)!important;--hemma-sidebar-backdrop:none!important;--sidebar-selected-background-color:color-mix(in oklab, var(--nx-acc) 14%, transparent)!important;--app-header-backdrop-filter:none!important;--ha-switch-width:51px!important;--ha-switch-size:31px!important;--ha-switch-thumb-size:27px!important;--ha-switch-background-color:var(--nx-toggle-off)!important;--ha-switch-background-color-hover:var(--nx-toggle-off)!important;--ha-switch-border-color:transparent!important;--ha-switch-checked-background-color:#34c759!important;--ha-switch-checked-background-color-hover:#34c759!important;--ha-switch-checked-border-color:transparent!important;--ha-switch-checked-border-color-hover:transparent!important;--ha-switch-thumb-background-color:#fff!important;--ha-switch-thumb-background-color-hover:#fff!important;--ha-switch-thumb-border-color:transparent!important;--ha-switch-thumb-border-color-hover:transparent!important;--ha-switch-checked-thumb-background-color:#fff!important;--ha-switch-checked-thumb-background-color-hover:#fff!important;--ha-switch-checked-thumb-border-color:transparent!important;--ha-switch-checked-thumb-border-color-hover:transparent!important;--ha-switch-thumb-box-shadow:0 3px 8px rgba(0,0,0,.15), 0 3px 1px rgba(0,0,0,.06)!important;--wa-color-brand-fill-loud:var(--nx-acc)!important;--wa-color-brand-fill-normal:color-mix(in oklab, var(--nx-acc) 16%, var(--nx-card))!important;--wa-color-brand-fill-quiet:color-mix(in oklab, var(--nx-acc) 10%, var(--nx-card))!important;--wa-color-brand-border-loud:var(--nx-acc)!important;--wa-color-brand-border-normal:color-mix(in oklab, var(--nx-acc) 40%, var(--nx-card))!important;--wa-color-brand-border-quiet:color-mix(in oklab, var(--nx-acc) 25%, var(--nx-card))!important;--wa-color-brand-on-loud:#fff!important;--wa-color-brand-on-normal:var(--nx-acc)!important;--wa-color-brand-on-quiet:var(--nx-acc)!important;--ha-color-fill-primary-loud-resting:var(--nx-acc)!important;--ha-color-fill-primary-loud-hover:color-mix(in oklab, var(--nx-acc) 88%, #000)!important;--ha-color-fill-primary-loud-active:color-mix(in oklab, var(--nx-acc) 80%, #000)!important;--ha-color-fill-primary-normal-resting:color-mix(in oklab, var(--nx-acc) 16%, var(--nx-card))!important;--ha-color-fill-primary-normal-hover:color-mix(in oklab, var(--nx-acc) 22%, var(--nx-card))!important;--ha-color-fill-primary-normal-active:color-mix(in oklab, var(--nx-acc) 28%, var(--nx-card))!important;--ha-color-fill-primary-quiet-resting:color-mix(in oklab, var(--nx-acc) 10%, var(--nx-card))!important;--ha-color-fill-primary-quiet-hover:color-mix(in oklab, var(--nx-acc) 14%, var(--nx-card))!important;--ha-color-fill-primary-quiet-active:color-mix(in oklab, var(--nx-acc) 18%, var(--nx-card))!important;--ha-color-on-primary-loud:#fff!important;--ha-color-on-primary-normal:var(--nx-acc)!important;--ha-color-on-primary-quiet:var(--nx-acc)!important;--ha-color-border-primary-loud:var(--nx-acc)!important;--rgb-primary-color:var(--nx-acc-rgb)!important;--ha-font-family-body:-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro\", system-ui, \"Helvetica Neue\", sans-serif!important;--primary-font-family:-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro\", system-ui, \"Helvetica Neue\", sans-serif!important;--wa-font-family-body:-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro\", system-ui, \"Helvetica Neue\", sans-serif!important;--mdc-typography-font-family:-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro\", system-ui, \"Helvetica Neue\", sans-serif!important;--ha-tooltip-font-family:-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro\", system-ui, \"Helvetica Neue\", sans-serif!important;--ha-font-family-heading:-apple-system, BlinkMacSystemFont, \"SF Pro Display\", \"SF Pro\", system-ui, \"Helvetica Neue\", sans-serif!important;--ha-card-header-font-family:-apple-system, BlinkMacSystemFont, \"SF Pro Display\", \"SF Pro\", system-ui, \"Helvetica Neue\", sans-serif!important;--ha-card-border-width:0!important;--ha-card-border-color:transparent!important;--ha-card-border-radius:22px!important;--ha-card-box-shadow:none!important;--wa-panel-border-width:0!important;--wa-panel-border-radius:22px!important;--ha-input-search-border-radius:999px!important;--wa-form-control-border-color:transparent!important;--wa-form-control-border-radius:12px!important;--wa-form-control-background-color:var(--nx-fill)!important;--mdc-text-field-fill-color:var(--nx-fill)!important;--input-outlined-idle-border-color:transparent!important;--input-outlined-hover-border-color:transparent!important;--mdc-text-field-outlined-idle-border-color:transparent!important;--mdc-text-field-outlined-hover-border-color:transparent!important;--mdc-select-outlined-idle-border-color:transparent!important;--mdc-select-outlined-hover-border-color:transparent!important;--input-idle-line-color:transparent!important;--input-hover-line-color:transparent!important;--mdc-text-field-idle-line-color:transparent!important;--mdc-text-field-hover-line-color:transparent!important;--app-header-border-bottom:none!important;--app-theme-color:var(--nx-bar)!important;--ha-color-form-background:var(--nx-fill)!important;--ha-color-form-background-hover:color-mix(in oklab, var(--nx-fill), var(--nx-ink) 6%)!important;--hemma-card-clip:clip;--ha-dialog-surface-background:var(--nx-card)!important;--ha-dialog-background:var(--nx-card)!important;--dialog-background-color:var(--nx-card)!important;--ha-dialog-surface-backdrop-filter:none!important;--hemma-perf-dialog-fill:var(--nx-card)!important}html[data-hemma-ha]:not(.hemma-hv){--ha-color-text-secondary:var(--nx-sub)!important;--input-label-ink-color:var(--nx-sub)!important;--mdc-text-field-label-ink-color:var(--nx-sub)!important;--mdc-select-label-ink-color:var(--nx-sub)!important;--input-ink-color:var(--nx-ink)!important;--input-dropdown-icon-color:var(--nx-sub)!important;--input-disabled-ink-color:color-mix(in oklab, var(--nx-ink) 38%, transparent)!important}html[data-hemma-ha=dark]:not(.hemma-hv){--ha-color-fill-success-quiet-resting:var(--ha-color-green-05)!important;--ha-color-fill-success-quiet-hover:var(--ha-color-green-10)!important;--ha-color-fill-warning-quiet-resting:var(--ha-color-orange-05)!important;--ha-color-fill-warning-quiet-hover:var(--ha-color-orange-10)!important;--ha-color-fill-danger-quiet-resting:var(--ha-color-red-05)!important;--ha-color-fill-danger-quiet-hover:var(--ha-color-red-10)!important;--ha-color-on-success-quiet:var(--ha-color-green-70)!important;--ha-color-on-warning-quiet:var(--ha-color-orange-70)!important;--ha-color-on-danger-quiet:var(--ha-color-red-70)!important;--ha-color-on-danger-normal:var(--ha-color-red-60)!important;--ha-color-on-neutral-normal:var(--ha-color-neutral-60)!important}html[data-hemma-ha]:not(.hemma-hv),html[data-hemma-ha]:not(.hemma-hv) body{background-color:var(--nx-page)!important;background-image:none!important;}'; document.head.appendChild(haEl); }
    var was = H.getAttribute('data-hemma-ha'), at = location.pathname;
    if (was !== mode) H.setAttribute('data-hemma-ha', mode);
    if ((was !== mode || pinged !== at) && window._hemmaThemePing) { pinged = at; window._hemmaThemePing(0); setTimeout(function () { if (window._hemmaThemePing) window._hemmaThemePing(0); }, 600); }
  };
  var apply = function () {
    var h = ha() && ha().hass;
    if (!h || !h.themes) return;
    var t = (h.themes.themes || {}).Hemma, dark = isDark(h), mine = isHemma(), own = userTheme(h) === 'Hemma';
    dedupe();
    if (mine && seg() !== 'hemma-studio' && seg() !== 'hemma-native') { var now = Date.now(); clearTimeout(keepT); if (now - keptAt > 3000) { keptAt = now; remember(); } else keepT = setTimeout(function () { keptAt = Date.now(); if (isHemma()) remember(); }, 3000); }
    else if (own && seg() !== 'hemma-native') recall();
    quiet(!mine && !own);
    var tk = t ? Object.keys(vars(t, dark)) : [];
    if (t && t.modes) Object.keys(vars(t, !dark)).forEach(function (k) { if (tk.indexOf(k) < 0) tk.push(k); });
    haPage(own && !mine ? (dark ? 'dark' : 'light') : '', tk.concat(tk.filter(function (k) { return k.indexOf('--rgb-') !== 0; }).map(function (k) { return '--rgb-' + k.slice(2); })));
    var want = t && mine && !own ? userTheme(h) + '|' + dark : '';
    if (want === applied) return;
    applied = want;
    if (!want) { if (el) { el.remove(); el = null; } document.documentElement.removeAttribute('data-hemma-theme'); }
    else {
      if (!el) { el = document.createElement('style'); el.id = 'hemma-theme'; document.head.appendChild(el); el.textContent = ':where(:root){}'; }
      var r = el.sheet.cssRules[0], v = vars(t, dark), ut = (h.themes.themes || {})[userTheme(h)], base = ut ? defaults() : {};
      if (ut) Object.keys(vars(ut, dark)).forEach(function (k) { if (!(k in v)) v[k] = base[k] || 'initial'; });
      r.style.cssText = '';
      Object.keys(v).forEach(function (k) { r.style.setProperty(k, v[k], 'important'); });
      document.documentElement.setAttribute('data-hemma-theme', dark ? 'dark' : 'light');
    }
    document.dispatchEvent(new CustomEvent('uix-update', { detail: { reason: 'theme', variablesChanged: true } }));
  };
  var soon = function () { apply(); [60, 400, 1500].forEach(function (ms) { setTimeout(apply, ms); }); };
  window.addEventListener('location-changed', soon);
  window.addEventListener('popstate', soon);
  // Another script fighting over the same classes or styles must never lock the page in a mutation loop.
  var storm = { t: 0, n: 0, off: 0 };
  var watch = function () {
    if (Date.now() < storm.off) return;
    var now = Date.now();
    if (now - storm.t > 1000) { storm.t = now; storm.n = 0; }
    if (++storm.n > 60) { storm.off = now + 2000; setTimeout(apply, 2050); return; }
    apply();
  };
  new MutationObserver(watch).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  new MutationObserver(watch).observe(document.head, { childList: true });
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply); } catch (e) {}
  window.hemmaTheme = { apply: apply, active: function () { return applied; } };
  soon();
})();

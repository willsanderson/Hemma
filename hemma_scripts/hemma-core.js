window.hemmaDTF = window.hemmaDTF || (function () {
  var cache = new Map();
  return function (lang, o) {
    var k = JSON.stringify(lang) + '|' + JSON.stringify(o), f = cache.get(k);
    if (!f) { if (cache.size > 64) cache.clear(); f = new Intl.DateTimeFormat(lang, o); cache.set(k, f); }
    return f;
  };
})();
window.hemmaFmtDT = window.hemmaFmtDT || function (d, lang, o) { return isNaN(d) ? 'Invalid Date' : window.hemmaDTF(lang, o).format(d); };
// Dims a card that holds glass by fading its tint, rim and contents, never the card itself, so its frost never drops out mid-animation.
window.hemmaNPLive = window.hemmaNPLive || function () {
  try { var ha = document.querySelector('home-assistant'), V = window._hemmaLastNPV; if (!ha || !ha.hass || !window._hemmaNP || !V) return true; return (window._hemmaNP(ha.hass.states, V) || []).some(function (r) { return r && r.entity && (r.playing || r.state === 'paused'); }); } catch (e) { return true; }
};
window.hemmaGlassDim = window.hemmaGlassDim || function (root, ms, ease) {
  return { undo: function () {} };
  for (var up = root, i = 0; up && up.nodeType === 1 && i < 40; i++) {
    var us = getComputedStyle(up);
    if (us.display === 'none' || us.visibility === 'hidden' || parseFloat(us.opacity) < 0.05) return { undo: function () {} };
    up = up.parentElement || (up.getRootNode && up.getRootNode().host) || null;
  }
  var found = [];
  var shown = function (n) {
    for (var e = n, i = 0; e && e.nodeType === 1 && i < 40; i++) {
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
      e = e.parentElement || (e.getRootNode && e.getRootNode().host) || null;
    }
    return true;
  };
  var take = function (n) {
    var c = getComputedStyle(n), bf = c.backdropFilter || c.webkitBackdropFilter || 'none';
    if (bf === 'none') return false;
    var r = n.getBoundingClientRect();
    if (r.width < 40 || r.height < 30) return false;
    if (found.some(function (f) { return r.left >= f.r.left - 1 && r.right <= f.r.right + 1 && r.top >= f.r.top - 1 && r.bottom <= f.r.bottom + 1; })) return true;
    found.push({ r: r, rad: c.borderRadius, el: n });
    return true;
  };
  (function walk(n, d) {
    if (!n || d > 12 || !n.querySelectorAll) return;
    var all = n.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) { take(all[i]); if (all[i].shadowRoot) walk(all[i].shadowRoot, d + 1); }
  })(root.shadowRoot || root, 0);
  if (root.nodeType === 1) take(root);
  if (!found.length) {
    if (!shown(root)) return { undo: function () {} };
    var a = root.animate([{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0.3, filter: 'blur(10px)' }], { duration: ms, easing: ease, fill: 'forwards' });
    return { undo: function () { a.reverse(); a.finished.then(function () { a.cancel(); }, function () {}); } };
  }
  var anims = [], veils = [], fade = function (col, k) { var m = String(col).match(/rgba?\(([^)]+)\)/); if (!m) return col; var p = m[1].split(',').map(function (x) { return x.trim(); }); var al = p.length > 3 ? parseFloat(p[3]) : 1; return 'rgba(' + p[0] + ', ' + p[1] + ', ' + p[2] + ', ' + (al * k).toFixed(3) + ')'; };
  found.forEach(function (f) {
    var c = getComputedStyle(f.el), sh = c.boxShadow === 'none' ? 'none' : c.boxShadow.replace(/rgba?\([^)]+\)/g, function (x) { return fade(x, 0.3); });
    anims.push(f.el.animate([{ backgroundColor: c.backgroundColor, boxShadow: c.boxShadow }, { backgroundColor: fade(c.backgroundColor, 0.3), boxShadow: sh }], { duration: ms, easing: ease, fill: 'forwards' }));
    var v = document.createElement('div');
    v.style.cssText = 'position:fixed;pointer-events:none;z-index:99997;left:' + f.r.left + 'px;top:' + f.r.top + 'px;width:' + f.r.width + 'px;height:' + f.r.height + 'px;border-radius:' + f.rad + ';';
    document.body.appendChild(v);
    veils.push(v);
    anims.push(v.animate([{ backgroundColor: 'rgba(0, 0, 0, 0)', backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)' }, { backgroundColor: 'rgba(0, 0, 0, 0.05)', backdropFilter: 'blur(4px)', webkitBackdropFilter: 'blur(4px)', offset: 0.4 }, { backgroundColor: 'rgba(0, 0, 0, 0.12)', backdropFilter: 'blur(10px)', webkitBackdropFilter: 'blur(10px)' }], { duration: 380, easing: 'cubic-bezier(.3,.5,.3,1)', fill: 'forwards' }));
  });
  return { undo: function () {
    var out = { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' };
    anims.forEach(function (a) { a.reverse(); });
    veils.forEach(function (v) {
      var c = getComputedStyle(v), now = { backgroundColor: c.backgroundColor, backdropFilter: c.backdropFilter, webkitBackdropFilter: c.backdropFilter }, gone = function () { v.remove(); };
      v.getAnimations().forEach(function (a) { a.cancel(); });
      v.animate([now, { backgroundColor: 'rgba(0, 0, 0, 0)', backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)' }], out).finished.then(gone, gone);
    });
    anims.forEach(function (a) { a.finished.then(function () { a.cancel(); }, function () {}); });
  } };
};

// In Glass, HA's own dialogs pin a translucent footer over scrolling content; Safari won't blur it there, so it goes solid.
(function () {
  if (window._hemmaDialogFoot) return;
  window._hemmaDialogFoot = true;
  var CSSF = '.footer, [slot="footer"], ha-dialog-footer { background: var(--hemma-perf-dialog-fill, rgb(26, 28, 34)) !important; box-shadow: 0 -0.5px 0 rgba(255, 255, 255, 0.1) !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }';
  var dress = function (root, depth) {
    if (!root || depth > 8 || !root.querySelectorAll) return;
    if (root.host && !root._hemmaFoot && !document.documentElement.classList.contains('hemma-hv') && !document.documentElement.classList.contains('hv-ha') && root.querySelector('.footer, [slot="footer"], ha-dialog-footer')) {
      root._hemmaFoot = true;
      var st = document.createElement('style');
      st.textContent = CSSF;
      root.appendChild(st);
    }
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) if (all[i].shadowRoot) dress(all[i].shadowRoot, depth + 1);
  };
  var sweep = function () {
    var ha = document.querySelector('home-assistant'), sr = ha && ha.shadowRoot;
    if (!sr) return;
    var d = sr.querySelectorAll('ha-more-info-dialog, dialog-box, [class*="dialog"]');
    for (var i = 0; i < d.length; i++) if (d[i].shadowRoot) dress(d[i].shadowRoot, 0);
  };
  var burst = function () { [60, 250, 600, 1200, 2500, 5000].forEach(function (ms) { setTimeout(sweep, ms); }); };
  window.addEventListener('hass-more-info', burst, true);
  window.addEventListener('show-dialog', burst, true);
  window.addEventListener('click', function () { if (document.querySelector('home-assistant')) setTimeout(sweep, 300); }, true);
})();

// The user's own room photos are served only to signed requests; this signs their links once and keeps them fresh.
(function () {
  if (window.hemmaPhotoUrl) return;
  var KEY = 'hemma_photo_sig', SIG = {}, NAMES = null, pend = {}, busy = false, timer = 0;
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved && saved.until > Date.now()) { SIG = saved.sig || {}; NAMES = saved.names || null; } } catch (e) {}
  var conn = function () { var ha = document.querySelector('home-assistant'); return ha && ha.hass && ha.hass.connection; };
  var redraw = function () {
    window.dispatchEvent(new CustomEvent('hemma-photos-signed'));
    var st = [document];
    for (var i = 0; i < st.length && i < 3000; i++) {
      var all = st[i].querySelectorAll ? st[i].querySelectorAll('*') : [];
      for (var j = 0; j < all.length; j++) {
        var n = all[j];
        if (n.tagName === 'BUTTON-CARD' && n._config && typeof n.requestUpdate === 'function') { try { n.requestUpdate('_config', null); } catch (e) {} }
        if (n.shadowRoot) st.push(n.shadowRoot);
      }
    }
  };
  var save = function (days) { try { localStorage.setItem(KEY, JSON.stringify({ sig: SIG, names: NAMES, until: Date.now() + Math.max(1, (days || 7) - 1) * 864e5 })); } catch (e) {} };
  var ask = function (paths) {
    var c = conn();
    if (!c) { setTimeout(function () { ask(paths); }, 500); return; }
    busy = true;
    c.sendMessagePromise(paths ? { type: 'hemma/photos/sign', paths: paths } : { type: 'hemma/photos/sign' }).then(function (r) {
      busy = false;
      NAMES = r.names || NAMES;
      var got = r.signed || {}, fresh = false;
      Object.keys(got).forEach(function (k) { if (SIG[k] !== got[k]) { SIG[k] = got[k]; fresh = true; } });
      save(r.days);
      if (fresh) redraw();
      var left = Object.keys(pend); pend = {};
      if (left.length) ask(left);
    }, function () { busy = false; });
  };
  window.hemmaPhotoUrl = function (u) {
    if (typeof u !== 'string' || u.indexOf('/Hemma/hemma_assets/rooms') !== 0) return u;
    if (SIG[u]) return SIG[u];
    pend[u] = 1;
    clearTimeout(timer);
    timer = setTimeout(function () { if (busy) return; var l = Object.keys(pend); pend = {}; if (l.length) ask(l); }, 30);
    return u;
  };
  window.hemmaPhotosRefresh = function () { SIG = {}; NAMES = null; ask(null); };
  var start = function () { if (conn()) ask(null); else setTimeout(start, 400); };
  start();
  setInterval(function () { ask(null); }, 3 * 864e5);
})();
// Background: Color draws the room photo layers with a one-color image, so every path that expects a photo url keeps working.
// Minimal's chart colors: each one set to a single brightness (lighter at night) at one saturation, the same on every background color.
window.hemmaHarmonize = function (hex) {
  var h = document.documentElement;
  if (!h.classList.contains('hemma-hv')) return hex;
  var dark = !h.classList.contains('hv-light');
  var toLin = function (c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  var toOk = function (x) {
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(x).trim());
    var rgb = m ? [m[1], m[2], m[3]].map(function (v) { return parseInt(v, 16); }) : (String(x).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    if (rgb.length < 3) return null;
    var r = toLin(rgb[0]), g = toLin(rgb[1]), b = toLin(rgb[2]);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * mm - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * mm + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * mm - 0.8086757660 * s];
  };
  var c = toOk(hex);
  if (!c) return hex;
  var hue = Math.atan2(c[2], c[1]), deg = (hue * 180 / Math.PI + 360) % 360;
  var adj = deg > 60 && deg < 110 ? 0.06 : deg > 180 && deg < 230 ? -0.02 : deg > 230 && deg < 300 ? -0.04 : 0;
  var L = (dark ? 0.78 : 0.64) + adj, C = dark ? 0.14 : 0.15;
  var o = [L, C * Math.cos(hue), C * Math.sin(hue)];
  var l2 = Math.pow(o[0] + 0.3963377774 * o[1] + 0.2158037573 * o[2], 3), m2 = Math.pow(o[0] - 0.1055613458 * o[1] - 0.0638541728 * o[2], 3), s2 = Math.pow(o[0] - 0.0894841775 * o[1] - 1.2914855480 * o[2], 3);
  var lin = [4.0767416621 * l2 - 3.3077115913 * m2 + 0.2309699292 * s2, -1.2684380046 * l2 + 2.6097574011 * m2 - 0.3413193965 * s2, -0.0041960863 * l2 - 0.7034186147 * m2 + 1.7076147010 * s2];
  return '#' + lin.map(function (v) { v = Math.max(0, Math.min(1, v)); v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return ('0' + Math.round(v * 255).toString(16)).slice(-2); }).join('');
};
window.hemmaFlatBg = function (k, hex) {
  var c = hex || { slate: '56656b', sand: '7a6c58', sage: '5c6b56', blue: '4c5f7d', rose: '7a5c62' }[k];
  return c ? "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23" + c + "'/%3E%3C/svg%3E" : '';
};
window.hemmaMenuGlass = {
  radius: 'var(--hemma-menu-radius, var(--ha-card-border-radius, 28px))',

  _ensure: function () {
    if (document.getElementById('hemma-menu-radius-style')) return;
    var st = document.createElement('style');
    st.id = 'hemma-menu-radius-style';
    st.textContent = '.hemma-menu-glass,.hemma-menu-glass *{'
      + 'scrollbar-width:none;-ms-overflow-style:none;}'
      + '.hemma-menu-glass ::-webkit-scrollbar{display:none;width:0;height:0;}'
      + '.hemma-menu-glass.hv::before{display:none;}'
      + '.hemma-menu-glass::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;z-index:2;'
      + 'background:linear-gradient(to bottom, rgba(255,255,255,0.40), rgba(255,255,255,0.10) 22%,'
      + ' rgba(255,255,255,0.04) 50%, rgba(255,255,255,0.07) 78%, rgba(255,255,255,0.20));'
      + '-webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);-webkit-mask-composite:xor;'
      + 'mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);mask-composite:exclude;}'
      + '.hemma-menu-glass.light [role=menuitem], .hemma-menu-glass.light [role=menuitem] > ha-icon{color:var(--hemma-menu-ink) !important;}'
      + '.hemma-menu-glass.light [role=menuitem] > span:first-child:not(:last-child){background:var(--hemma-menu-ink) !important;}'
      + '.hemma-menu-glass.light::before{background:linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.3) 22%,'
      + ' rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.18) 78%, rgba(255,255,255,0.45));}'
      // The panel's menus, not the card radius: a dropdown is chrome and reads as
      // a different object from the cards it floats over.
      + '.hemma-menu-glass{--hemma-menu-radius:'
      + ' var(--hemma-menu-radius-desktop, 22px);'
      + '--hemma-menu-pane-auto: rgba(150,152,158,0.08);'
      + '--hemma-popup-chev-opacity: .35;'
      + '--hemma-menu-shadow: var(--hemma-elevation-floating, 0 8px 20px rgba(0,0,0,0.13));}'
      + '@media (max-width: 767px), (max-height: 500px){'
      + '.hemma-menu-glass{--hemma-menu-radius:'
      + ' var(--hemma-tile-radius-phone, 26px);'
      + '--hemma-menu-pane-auto: rgba(30,33,38,0.44);'
      + '--hemma-popup-chev-opacity: .55;'
      // The phone floats over a busy photo and needs a little more.
      + '--hemma-menu-shadow: var(--hemma-elevation-floating-phone, 0 10px 26px rgba(0,0,0,0.18));}}';
    (document.head || document.documentElement).appendChild(st);
  },

  _vars: ['--hemma-menu-pane', '--hemma-menu-edge', '--hemma-menu-rim-top',
    '--hemma-menu-rim-bottom', '--ha-card-border-radius',
    '--hemma-tile-radius-phone',
    '--hemma-popup-ui-good', '--hemma-popup-ui-warn', '--hemma-popup-ui-bad',
    '--hemma-elevation-floating', '--hemma-elevation-floating-phone',
    '--hemma-popup-ui-action', '--hemma-color-teal', '--hemma-color-blue',
    '--hemma-color-green', '--hemma-color-purple', '--hemma-color-yellow',
    '--hemma-u'],

  _theme: function (el) {
    var src = document.querySelector('home-assistant');
    if (!src) return;
    try {
      var cs = window.getComputedStyle(src);
      this._vars.forEach(function (n) {
        var v = cs.getPropertyValue(n);
        if (v && v.trim()) el.style.setProperty(n, v.trim());
      });
    } catch (e) {}
  },

  apply: function (el) {
    var b = 'var(--hemma-perf-none, blur(32px) saturate(1.1))';
    this._ensure();
    el.classList.add('hemma-menu-glass');
    this._theme(el);
    el.style.borderRadius = this.radius;
    var ha = document.querySelector('home-assistant');
    var themes = ha && ha.hass && ha.hass.themes;
    var light = themes && typeof themes.darkMode === 'boolean' ? !themes.darkMode
      : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
    // The top-right menu belongs to the white-text toolbar, so it keeps white text by day as well.
    var chromeDay = light && el.classList.contains('hemma-settings-menu');
    if (chromeDay) light = false;
    el.classList.toggle('light', light);
    el.style.setProperty('--hemma-menu-ink', light ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.92)');
    el.style.setProperty('--hemma-menu-lit', light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.18)');
    el.style.color = light ? 'rgba(0,0,0,0.85)' : '#fff';
    el.style.backgroundColor = light ? 'var(--hemma-perf-pill, rgba(250,250,252,0.46))'
      : chromeDay ? 'var(--hemma-perf-pill, rgba(58,60,66,0.34))'
      : 'var(--hemma-perf-pill, var(--hemma-menu-pane, var(--hemma-menu-pane-auto, rgba(150,152,158,0.08))))';
    el.style.backgroundImage = 'none';
    el.style.backdropFilter = light ? 'var(--hemma-perf-none, blur(32px) saturate(1.2))' : b;
    el.style.webkitBackdropFilter = el.style.backdropFilter;
    el.style.boxShadow = '0 0 0 0.5px rgba(0,0,0,0.42), var(--hemma-menu-shadow, 0 8px 20px rgba(0,0,0,0.13))';
    // Over the page's own chrome (the weather sits in a high layer), and in HomeView, whose flat page has no blur to lean on, a near-solid pane.
    if (!el.style.zIndex || Number(el.style.zIndex) < 2147483050) el.style.zIndex = '2147483050';
    var hv = document.documentElement.classList;
    el.classList.remove('hv');
    if (hv.contains('hemma-hv')) {
      var day = hv.contains('hv-light');
      el.classList.toggle('light', day);
      el.style.setProperty('--hemma-menu-ink', day ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.92)');
      el.style.setProperty('--hemma-menu-lit', day ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.14)');
      el.style.color = day ? 'rgba(0,0,0,0.85)' : '#fff';
      el.classList.add('hv');
      el.style.backgroundColor = day ? 'color-mix(in oklab, var(--hv-bg) 14%, rgb(250,249,247))' : 'color-mix(in oklab, var(--hv-bg) 55%, rgb(30,32,34))';
      el.style.backdropFilter = el.style.webkitBackdropFilter = 'none';
      el.style.boxShadow = '0 0 0 0.5px rgba(0,0,0,0.08), 0 12px 32px rgba(0,0,0,0.16)';
    }
  },

  enter: function (el) {
    el.style.opacity = '0';
    el.style.transformOrigin = 'top right';
    el.style.transform = 'scale(0.92) translateY(-8px)';
    requestAnimationFrame(function () {
      el.style.transition = 'opacity 200ms cubic-bezier(0.32,0.72,0,1),'
        + ' transform 260ms cubic-bezier(0.32,0.72,0,1)';
      el.style.transform = 'scale(1) translateY(0)';
      el.style.opacity = '1';
    });
  },

  exit: function (el, done) {
    el.style.transition = 'opacity 150ms cubic-bezier(0.4,0,1,1),'
      + ' transform 170ms cubic-bezier(0.4,0,1,1)';
    el.style.transform = 'scale(0.95) translateY(-6px)';
    el.style.opacity = '0';
    setTimeout(function () { if (done) done(); }, 190);
  },

  dropTop: function (rect, gap) {
    var y = rect.bottom;
    var bar = this._navRow();
    if (bar) {
      var r = bar.getBoundingClientRect();
      if (r.height && r.top <= rect.bottom) y = Math.max(y, r.bottom);
    }
    return Math.round(y + (gap == null ? 10 : gap));
  },

  _navRow: function () {
    if (this._row && this._row.isConnected) return this._row;
    this._row = null;
    var walk = function (root, depth) {
      if (!root || depth > 12 || !root.querySelectorAll) return null;
      var hit = root.querySelector('hemma-nav-bar');
      if (hit && hit.shadowRoot) return hit.shadowRoot.querySelector('.bar');
      var kids = root.querySelectorAll('*');
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].shadowRoot) {
          var f = walk(kids[i].shadowRoot, depth + 1);
          if (f) return f;
        }
      }
      return null;
    };
    try { this._row = walk(document, 0); } catch (e) {}
    return this._row;
  },

  lockScroll: function (panel, list) {
    if (!panel || panel._hemmaScrollLocked) return;
    panel._hemmaScrollLocked = true;
    panel.style.overscrollBehavior = 'contain';

    var y = 0;
    panel.addEventListener('touchstart', function (ev) {
      y = ev.touches && ev.touches[0] ? ev.touches[0].clientY : 0;
    }, { passive: true });

    // Non-passive: the whole point is to be able to preventDefault.
    panel.addEventListener('touchmove', function (ev) {
      if (!ev.touches || ev.touches.length !== 1) return;
      var dy = ev.touches[0].clientY - y;
      y = ev.touches[0].clientY;

      if (!list || !list.contains(ev.target)) { ev.preventDefault(); return; }

      var over = list.scrollHeight - list.clientHeight;
      if (over <= 0) { ev.preventDefault(); return; }

      var atTop = list.scrollTop <= 0;
      var atEnd = list.scrollTop >= over - 1;
      if ((dy > 0 && atTop) || (dy < 0 && atEnd)) ev.preventDefault();
    }, { passive: false });
  },
};


(function () {
  if (window._hemmaSidebarSurface) return;
  window._hemmaSidebarSurface = true;

  var ID = 'hemma-sidebar-surface';

  var FILL = 'var(--hemma-sidebar-fill, rgba(0,0,0,0.42))';
  var BLUR = 'var(--hemma-sidebar-backdrop, blur(20px) saturate(1.2))';
  var SCRIM = 'var(--hemma-sidebar-scrim, rgba(0,0,0,0.24))';

  var SURFACE = [
    '  background-color: ' + FILL + ' !important;',
    '  -webkit-backdrop-filter: ' + BLUR + ';',
    '  backdrop-filter: ' + BLUR + ';',
    '  border: none !important;',
    '  box-shadow: none !important;',
  ].join('\n');

  var DRAWER_CSS = [
    '.sidebar-shell {', SURFACE, '}',
    'wa-drawer::part(dialog) {', SURFACE, '}',
  ].join('\n');

  /* The element that actually paints the modal panel. */
  var PANEL_CSS = [
    '.drawer {', SURFACE, '}',
    '.drawer::backdrop { background-color: ' + SCRIM + '; }',
  ].join('\n');

  function sheet(root, css) {
    if (!root) return false;
    var el = root.querySelector('#' + ID);
    if (el) { if (el.textContent !== css) el.textContent = css; return true; }
    var s = document.createElement('style');
    s.id = ID;
    s.textContent = css;
    root.appendChild(s);
    return true;
  }

  function findDeep(root, tag, depth) {
    if (!root || depth > 10 || !root.querySelector) return null;
    var hit = root.querySelector(tag);
    if (hit) return hit;
    var kids = root.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].shadowRoot) {
        var f = findDeep(kids[i].shadowRoot, tag, depth + 1);
        if (f) return f;
      }
    }
    return null;
  }

  var _observed = null;

  function apply() {
    var drawer = findDeep(document, 'ha-drawer', 0);
    if (!drawer || !drawer.shadowRoot) return false;
    sheet(drawer.shadowRoot, DRAWER_CSS);

    if (_observed !== drawer.shadowRoot) {
      _observed = drawer.shadowRoot;
      new MutationObserver(function () { apply(); })
        .observe(drawer.shadowRoot, { childList: true, subtree: true });
    }

    var wa = drawer.shadowRoot.querySelector('wa-drawer');
    if (wa) {
      wa.style.setProperty('--wa-color-surface-raised', FILL);
      wa.style.setProperty('--wa-color-overlay-modal', SCRIM);
      if (wa.shadowRoot) sheet(wa.shadowRoot, PANEL_CSS);
    }
    return true;
  }

  var tries = 0;
  (function tick() {
    apply();
    if (++tries < 20) setTimeout(tick, tries < 6 ? 250 : 1500);
  })();
  window.addEventListener('hass-drawer-opened', apply, true);
  // Home Assistant's menus take their fill from the card color, which Minimal keeps see-through for its glass cards.
  document.addEventListener('wa-show', function (e) {
    var el = e.composedPath ? e.composedPath()[0] : e.target;
    if (!el || !el.tagName || el.tagName !== 'HA-DROPDOWN' || !document.documentElement.classList.contains('hemma-hv')) return;
    el.style.setProperty('--wa-color-surface-raised', 'var(--hemma-menu-solid)', 'important');
  }, true);
  window.addEventListener('location-changed', apply, true);
})();

(function () {
  if (window._hemmaHeaderHide) return;
  window._hemmaHeaderHide = true;

  var ID = 'hemma-header-hide';
  // kiosk-mode's rule can land late or never on a cold start, leaving the hidden header's 56px of padding.
  var CSS = '.header { display: none !important; }'
    + ' #view { padding-top: calc(var(--safe-area-inset-top, 0px) + var(--view-container-padding-top, 0px)) !important; }';
  var OFF = /[?&](hemma_header=1|disable_km)/.test(location.search);
  // kiosk-mode's breakpoint, so one dashboard reads the same under either.
  var NARROW = window.matchMedia('(max-width: 812px)');

  function findDeep(root, tag, depth) {
    if (!root || depth > 10 || !root.querySelector) return null;
    var hit = root.querySelector(tag);
    if (hit) return hit;
    var kids = root.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].shadowRoot) {
        var f = findDeep(kids[i].shadowRoot, tag, depth + 1);
        if (f) return f;
      }
    }
    return null;
  }

  var _root = null;
  function huiRoot() {
    if (_root && _root.isConnected && _root.shadowRoot) return _root;
    _root = findDeep(document, 'hui-root', 0);
    return _root;
  }

  function wanted(cfg) {
    var km = cfg && cfg.kiosk_mode;
    if (!km) return false;
    var m = km.mobile_settings;
    if (m && m.hide_header !== undefined && NARROW.matches) return !!m.hide_header;
    return !!km.hide_header;
  }

  var _sr = null;
  var _head = null;

  function apply() {
    var root = huiRoot();
    var sr = root && root.shadowRoot;
    if (!sr) return false;

    if (_sr !== sr) {
      _sr = sr;
      new MutationObserver(function () { apply(); }).observe(sr, { childList: true });
    }
    var head = sr.querySelector('.header');
    if (head && _head !== head) {
      _head = head;
      new MutationObserver(function () { apply(); }).observe(head, { childList: true, subtree: true });
    }

    var ll = root.lovelace || {};
    var on = !OFF && !ll.editMode && wanted(ll.config);
    var el = sr.querySelector('#' + ID);
    if (on === !!el) return true;
    if (!on) { el.remove(); return true; }
    var st = document.createElement('style');
    st.id = ID;
    st.textContent = CSS;
    sr.appendChild(st);
    return true;
  }

  function kick() {
    var n = 0;
    (function tick() {
      apply();
      if (++n < 12) setTimeout(tick, n < 5 ? 200 : 1200);
    })();
  }
  kick();
  window.addEventListener('location-changed', kick, true);
  window.addEventListener('popstate', kick, true);
  NARROW.addEventListener('change', apply);
})();

// The last answer for this dashboard is applied before the first paint, so a load never shows Focus first.
(function () {
  try {
    var seg = String(__loc.pathname.split('/')[1] || '');
    if (!seg || localStorage.getItem('hemma_ov_boot') !== seg) return;
    var st = document.documentElement.style;
    st.setProperty('--hemma-page-chrome', 'hidden');
    st.setProperty('--hemma-fx-vis', 'hidden');
    st.setProperty('--hemma-anim-name', 'none');
    st.setProperty('--hero-img-blur', '7px');
    st.setProperty('--hemma-hero-anim-dur', '0s');
    st.setProperty('--hemma-hero-anim-delay', '0s');
    window._hemmaOvBoot = true;
  } catch (e) {}
})();

(function () {
  if (window._hemmaEnergyOn) return;
  window._hemmaEnergyOn = function (V) {
    if (!V || V.show_energy === false) return false;
    if (V.energy_power_entity) return true;
    if (V.energy_usage_today || V.energy_usage_month
      || V.energy_cost_today || V.energy_cost_month) return true;
    for (var i = 1; i <= 6; i++) if (V['energy_entity_' + i]) return true;
    return false;
  };
})();

// ── Performance mode ─────────────────────────────────────────────────────────
(function () {
  if (window._hemmaPerf) return;

  var ID = 'hemma-perf-style';
  var KEY = 'hemma_perf';
  var MODES = { off: 1, on: 1, auto: 1 };

  var DKEY = 'hemma_perf_dash';
  // Seeded from the last resolved Studio setting: it only reaches us when
  // hemma_room renders, by which time the entrance has already started.
  var dashboard = (function () {
    try { return clean(localStorage.getItem(DKEY)) || 'off'; } catch (e) { return 'off'; }
  })();
  var device = null;

  // A backdrop blur costs a full-screen readback per layer per frame. Nulling the
  // variables reaches every card: a document stylesheet cannot cross a shadow
  // boundary, but custom properties inherit through it.
  var CSS = 'html{'
    + '--app-header-backdrop-filter:none!important;'
    + '--ha-card-backdrop-filter:none!important;'
    + '--hemma-toolbar-backdrop:none!important;'
    + '--hemma-glass-backdrop:none!important;'
    + '--hemma-pill-backdrop:none!important;'
    + '--hemma-pill-highlight:none!important;'
    + '--hemma-sidebar-backdrop:none!important;'
    + '--hemma-scene-chip-backdrop:none!important;'
    + '--badge-blur:0px!important;--badge-bf:none!important;'
    + '--hemma-badge-media-backdrop:none!important;'
    + '--hemma-badge-ring-backdrop:none!important;'
    + '--hv-np-backdrop:none!important;'
    // The room photo is the one full-screen filter, and it repaints on every swap.
    + '--hemma-view-photo-filter:none!important;'
    + '--hero-img-blur:0px!important;'
    + '--hero-img-blur-mobile:0px!important;'
    + '--hemma-mobile-hero-blur:0px!important;'
    + '--hemma-card-will-change:auto!important;'
    // The nav bar's own blurs and rims (category page, veils, round buttons); the page's scrim turns solid without its blur.
    + '--hemma-perf-none:none!important;'
    + '--hemma-perf-scrim:rgba(14,16,20,0.9)!important;'
    + '--hemma-perf-pill:var(--hemma-perf-pill-fill,rgb(38,40,46))!important;'
    // Entrances stay. Every one of them animates transform and opacity only,
    // which the compositor handles without a repaint, so they cost nothing once
    // the blur above is gone. Suppressing them raced with the delays smart-row
    // writes inline per tile and left a half-played entrance that read as a bug.
    // Opaque stand-ins, or every surface above turns into clear glass.
    + '--hemma-glass-background:var(--hemma-perf-glass-fill,rgb(44,46,52))!important;'
    + '--hemma-pill-fill:var(--hemma-perf-pill-fill,rgb(38,40,46))!important;'
    + '--hemma-sidebar-fill:var(--hemma-perf-sidebar-fill,rgb(18,20,24))!important;'
    + '--badge-background:var(--hemma-perf-badge-fill,rgb(10,12,14))!important;'
    // The tiles. rgba(0,0,0,0.40) was a tint on a blurred photo; with the
    // blur gone it is a window onto the lawn.
    + '--hemma-entity-background:var(--hemma-perf-tile-fill,rgb(32,34,38))!important;'
    + '--ha-card-background:var(--hemma-perf-card-fill,rgb(32,34,38))!important;'
    + '}';

  function clean(v) {
    v = String(v == null ? '' : v).trim().toLowerCase();
    return MODES[v] ? v : '';
  }

  // Fully Kiosk and the companion app each get one start URL, so ?hemma_perf=on
  // has to stick to the device. Every other screen in the house keeps the glass.
  function pinned() {
    var m = /[?&]hemma_perf=([a-z]+)/.exec(location.search || '');
    var v = m ? clean(m[1]) : '';
    if (v) { try { localStorage.setItem(KEY, v); } catch (e) {} return v; }
    try { return clean(localStorage.getItem(KEY)); } catch (e) { return ''; }
  }

  function weak() {
    var n = navigator || {};
    var mem = n.deviceMemory, cpu = n.hardwareConcurrency;
    if (mem && mem <= 4) return true;
    if (cpu && cpu <= 4) return true;
    // Neither is exposed on iOS, where the floor is fast enough not to guess.
    return false;
  }

  function resolve() {
    var v = pinned() || dashboard || 'off';
    if (v === 'auto') {
      if (device === null) device = weak();
      return device;
    }
    return v === 'on';
  }

  function apply() {
    var head = document.head || document.documentElement;
    var el = document.getElementById(ID);
    var want = resolve();
    var cl = document.documentElement && document.documentElement.classList;
    if (cl && cl.toggle) cl.toggle('hemma-perf', want);
    if (want === !!el) return;
    window.dispatchEvent(new Event('hemma-perf'));
    if (!want) { el.remove(); return; }
    el = document.createElement('style');
    el.id = ID;
    el.textContent = CSS;
    head.appendChild(el);
  }

  window._hemmaPerf = {
    // Called from hemma_room's variable block so the Studio setting lands too.
    // The device pin still wins: the tablet is the one that knows it is slow.
    dashboard: function (v) {
      var next = clean(v) || 'off';
      try { localStorage.setItem(DKEY, next); } catch (e) {}
      if (next !== dashboard) { dashboard = next; apply(); }
      return resolve() ? '1' : '0';
    },
    on: function () { return resolve(); }
  };

  apply();
})();

// ── HomeView style ───────────────────────────────────────────────────────────
// Studio's Appearance > Style. Flat color in place of the photo and of the glass: light with dark text by day, deep slate at night.
(function () {
  var KEY = 'hemma_hv';
  var TINT = { gray: '97a9ae', sand: 'c8b9a2', sage: 'a3b29a', blue: '93a7c2', rose: 'c6a9ad', lavender: 'afa9c9', sea: '90b7b6', clay: 'cea796', plum: 'c0a0b4', honey: 'cab992' , sky: '4073b5' };
  var NIGHT = '49575c';
  var NIGHTS = { gray: '49575c', sand: '5b564e', sage: '4c5944', blue: '44556d', rose: '654d51', lavender: '56506a', sea: '395c5b', clay: '684e42', plum: '664b5c', honey: '5c543f' , sky: '4073b5' };
  // Light mode with white text: each color deep enough for white text to read at about 5.6:1.
  var DEEP = { gray: '5d6a6e', sand: '6f6656', sage: '606b59', blue: '59697c', rose: '776366', lavender: '6a657c', sea: '506d6d', clay: '7e6255', plum: '78616f', honey: '72674a' , sky: '4073b5' };
  var FLAT = 'html.hemma-hv{'
    + '--hemma-perf-none:none!important;--hemma-perf-scrim:transparent!important;'
    + '--hemma-pill-highlight:none!important;'
    + '--hemma-badge-media-backdrop:none!important;--hemma-badge-ring-backdrop:none!important;'
    + '--hero-img-blur:0px!important;--hero-img-blur-mobile:0px!important;'
    + '--hv-back-dy:60px;--hv-veil-pad:34px;--hv-h1:56px;--hv-h1-lh:62px;--hv-veil-h:calc(var(--hemma-sat, env(safe-area-inset-top, 0px)) + 150px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));--hv-veil-mask:none;'
    + '--hemma-entity-background:rgba(255,255,255,0.12)!important;--ha-card-background:rgba(255,255,255,0.12)!important;'
    + '--badge-background:rgba(255,255,255,0.12)!important;--hemma-glass-background:rgba(255,255,255,0.12)!important;'
    + '--hemma-perf-pill:color-mix(in oklab, var(--hv-bg) 86%, #fff)!important;--hemma-pill-fill:color-mix(in oklab, var(--hv-bg) 86%, #fff)!important;'
    + '--hv-h2:26px;--hv-h2-lh:31px;--hv-h2-w:700;--hv-h2-m:46px 0 16px;'
    + '--hv-np-w:min(440px, 100%);--hv-np-max:100%;--hv-cam-w:min(440px, 100%);--hv-cam-h:200px;'
    + '--hemma-badge-bg:transparent;--hemma-badge-glass-rim:none!important;--hemma-badge-ripple-hover:0;--hemma-badge-ripple-press:0;--hemma-badge-hover-opacity:1;--hemma-badge-press-opacity:0.45;'
    + '--hv-np-bg:linear-gradient(135deg, color-mix(in oklab, var(--hv-np-c1) 92%, transparent), color-mix(in oklab, var(--hv-np-c2) 92%, transparent));--hv-np-backdrop:blur(22px) saturate(1.2);--hv-np-bloom:0;--hv-np-scrim:0;--hv-np-glass:0;--hv-np-ink:#fff;--hv-np-sub2:rgba(255,255,255,0.72);--hv-np-track2:rgba(255,255,255,0.25);--hv-np-glyph:#fff;--hv-np-fill:#fff;'
    + '--hv-side-shadow:0 0 40px rgba(0,0,0,0.18);--hv-side-fill:rgba(255,255,255,0.05);--hemma-sidebar-backdrop:none!important;--hv-side-on:rgba(255,255,255,0.14);--hv-clock:22px;--hv-clock-ls:-0.01em;'
    + '}'
    + 'html.hemma-hv.hemma-hv.hv-ink-w:not(.hv-dark){--hemma-bell-badge:color-mix(in srgb, #000 22%, color-mix(in srgb, color-mix(in oklab, var(--hv-bg) 50%, rgb(36 36 40)) 52%, color-mix(in srgb, var(--hv-bg) 85%, #fff)));--hemma-bell-badge-ink:#fff;}'
    + 'html.hemma-hv.hv-ink-w{--ha-color-fill-neutral-loud-resting:rgba(255,255,255,0.82)!important;--ha-color-fill-neutral-loud-hover:rgba(255,255,255,0.9)!important;--ha-color-fill-neutral-loud-active:#fff!important;--ha-color-on-neutral-loud:#1c1c1e!important;--ha-color-on-neutral-quiet:rgba(235,235,245,0.74)!important;--ha-color-border-neutral-loud:rgba(255,255,255,0.5)!important;--hv-chrome-solid:color-mix(in oklab, var(--hv-bg) 80%, #000);--hv-chrome-solid-hover:color-mix(in oklab, var(--hv-bg) 74%, #000);--hv-np-c1:color-mix(in oklab, var(--hv-bg) 80%, #000);--hv-np-c2:color-mix(in oklab, var(--hv-bg) 80%, #000);--hemma-icon-circle-bg:rgba(0,0,0,0.22)!important;--hemma-entity-state:rgba(255,255,255,0.72)!important;--hv-sub:rgba(235,235,245,0.74);}'
    + 'html.hemma-hv{--button-card-box-shadow-active:0 0.5px 1.5px rgba(0,0,0,0.08)!important;--button-card-box-shadow-active-mobile:0 0.5px 1.5px rgba(0,0,0,0.08)!important;}'
    + 'html.hemma-hv{--hemma-bell-badge:#fff;--hemma-bell-badge-ink:#1c1c1e;}html.hemma-hv{--hemma-bell-badge-ring:0 0 0 1px var(--hemma-pill-fill, var(--hv-chrome-solid));--hemma-bell-count-size:13px;--hemma-bell-count-font:9px;--hemma-bell-count-pad:3px;--hemma-hv-bell-top:1.5px;--hemma-hv-bell-right:2.5px;}'
    + '@media (min-width: 768px) and (hover: none), (min-width: 768px) and (pointer: coarse){html.hemma-hv:not(.hv-light){--hemma-pill-fill:var(--hv-chrome-solid)!important;--hv-tab-fill:var(--hv-chrome-solid);--hv-nav-active:color-mix(in oklab, var(--hv-bg) 84%, #fff);}}'
    + 'html.hemma-hv{--primary-color:#e5e5ea!important;--text-primary-color:#1c1c1e!important;--mdc-theme-primary:#e5e5ea!important;--mdc-theme-on-primary:#1c1c1e!important;--light-primary-color:rgba(229,229,234,0.3)!important;--dark-primary-color:#c7c7cc!important;}'
    + 'html.hemma-hv.hv-light{--primary-color:#3a3a3c!important;--text-primary-color:#fff!important;--mdc-theme-primary:#3a3a3c!important;--mdc-theme-on-primary:#fff!important;--light-primary-color:rgba(58,58,60,0.2)!important;--dark-primary-color:#1c1c1e!important;}'
    + '@media (hover: none){html.hemma-hv{--hemma-bell-fill:transparent;--hemma-settings-fill:transparent;--hemma-assist-fill:transparent;}}'
    + 'html.hemma-hv.hv-light{--hemma-toast-bg:#fff;--hemma-toast-ink:#1c1c1e;--hemma-toast-hover:rgba(0,0,0,0.06);--hemma-toast-shadow:0 0 0 0.5px rgba(0,0,0,0.08),0 10px 30px -6px rgba(0,0,0,0.28);}'
    + 'html.hemma-hv{--app-header-background-color:var(--hv-bg)!important;--app-header-text-color:#fff!important;--app-header-backdrop-filter:none!important;--sidebar-background-color:var(--hv-chrome-solid)!important;--hemma-sidebar-fill:var(--hv-chrome-solid)!important;--hemma-sidebar-backdrop:none!important;--sidebar-text-color:#fff!important;--sidebar-icon-color:rgba(255,255,255,0.85)!important;--sidebar-selected-text-color:#fff!important;--sidebar-selected-icon-color:#fff!important;}'
    + 'html.hemma-hv.hv-light{--app-header-text-color:#1c1c1e!important;--sidebar-background-color:color-mix(in oklab, var(--hv-bg) 84%, #fff)!important;--hemma-sidebar-fill:color-mix(in oklab, var(--hv-bg) 84%, #fff)!important;--sidebar-text-color:#1c1c1e!important;--sidebar-icon-color:rgba(28,28,30,0.85)!important;--sidebar-selected-text-color:#1c1c1e!important;--sidebar-selected-icon-color:#1c1c1e!important;}'
    + 'html.hemma-hv{--hv-chrome-solid:color-mix(in oklab, var(--hv-bg) 88%, #000);--hv-chrome-solid-hover:color-mix(in oklab, var(--hv-bg) 82%, #000);--hemma-chrome-fill:var(--hv-chrome-solid)!important;--hemma-chrome-fill-hover:var(--hv-chrome-solid-hover)!important;--hv-np-c1:color-mix(in oklab, var(--hv-bg) 88%, #000);--hv-np-c2:color-mix(in oklab, var(--hv-bg) 88%, #000);--hv-batt-fill:#fff;--hv-batt-chg:#fff;--hv-batt-track:rgba(255,255,255,0.3);}html.hemma-hv.hv-light{--hv-chrome-solid:color-mix(in oklab, var(--hv-bg) 60%, #fff);--hv-chrome-solid-hover:color-mix(in oklab, var(--hv-bg) 50%, #fff);--app-header-text-color:#1c1c1e!important;--hv-batt-fill:#1c1c1e;--hv-batt-chg:#1c1c1e;--hv-batt-track:rgba(0,0,0,0.16);}'
    + 'html.hemma-hv{--hv-lpill-img:none;--hv-lpill-rim:none;--hv-btn-img:none;--hv-btn-sh:none;--hv-upill-bg:#fff;--hv-upill-ink:#1c1c1e;--hv-sum-w:600;--hv-g-ink:currentColor;--hv-hi-bg:rgba(255,255,255,0.16);--hv-hi-ink:#fff;--hv-icon-off:#fff;--state-media_player-active-color:#fff!important;--state-media_player-on-color:#fff!important;--md-slider-active-track-color:#fff;--md-slider-handle-color:#fff;--md-slider-focus-handle-color:#fff;--md-slider-hover-handle-color:#fff;--md-slider-pressed-handle-color:#fff;--hemma-nc-halo-blur:blur(6px);--hv-pw-ink:#fff;--hv-pw-dot:block;--hv-bi-in-o:21%;--hv-bi-in-h:16%;--hv-ov-bg:var(--hv-bg);--hv-ov-bf:none;--hv-ink:#fff;--hv-sub:rgba(235,235,245,0.6);--app-header-background-color:var(--hv-bg)!important;--hv-gauge-b:1.7;--hv-med-slab:transparent;--hv-med-slab-sh:none;--hv-med-gh:100%;--hv-med-mask:radial-gradient(60% 36% at 50% 42%, #000 0%, rgba(0,0,0,.75) 50%, transparent 100%);--hv-bi-bg:color-mix(in oklab, var(--hv-bg) 86%, #fff);--hv-bi-sel:#fff;--hv-bi-sel-ink:#1c1c1e;--hv-bi-ink:#fff;--hv-sel-bg:#fff;--hv-sel-ink:#1c1c1e;--hv-sel-sub:rgba(60,60,67,0.6);--hv-sel-c:rgba(0,0,0,0.08);--primary-background-color:var(--hv-bg)!important;--secondary-background-color:var(--hv-bg)!important;--hemma-pill-backdrop:none!important;--hemma-pill-rim:0 0 0 0 transparent!important;--hemma-pill-edge:transparent!important;--hemma-pill-highlight:none!important;--hv-en-card:var(--hv-off, rgba(255,255,255,0.08));--hv-en-ink:#fff;--hv-en-sub:rgba(235,235,245,0.82);--hv-en-line:rgba(255,255,255,0.12);--hv-en-seg:rgba(255,255,255,0.1);--hv-en-sth:rgba(255,255,255,0.22);--hv-en-grid:rgba(255,255,255,0.2);--hv-en-hi:rgba(255,255,255,0.08);--hemma-chrome-row-top-tablet:41px!important;--hemma-chrome-row-top-tablet-portrait:41px!important;--hemma-chrome-row-center-tablet:58.5px!important;--hemma-chrome-row-center-tablet-portrait:58.5px!important;--hemma-icon-circle-shadow:none;--hv-time-dy:0 -6px;--hv-icon-off-light:rgba(255,255,255,0.85);--hv-m-h2:20px;--hemma-mobile-hero-img:none!important;--hemma-mobile-hero-floor:transparent!important;'
    + '--hemma-mobile-hero-tint-top:transparent!important;--hemma-mobile-hero-tint-bot:transparent!important;--hemma-mobile-hero-mesh-a:transparent!important;--hemma-mobile-hero-mesh-b:transparent!important;'
    + '--hemma-mobile-hero-c-handoff:transparent!important;--hemma-mobile-hero-c-upper:transparent!important;--hemma-mobile-hero-c-mid:transparent!important;--hemma-mobile-hero-c-lower:transparent!important;--hemma-mobile-hero-c-base:transparent!important;}'
    + 'html.hemma-hv:not(.hv-light){--card-background-color:rgba(255,255,255,0.12)!important;--ha-color-fill-neutral-quiet-resting:rgba(255,255,255,0.18)!important;--ha-color-fill-neutral-quiet-hover:rgba(255,255,255,0.26)!important;--hemma-dialog-bg:color-mix(in oklab, var(--hv-bg) 45%, rgb(34,36,38))!important;--ha-dialog-background:var(--hemma-dialog-bg)!important;--ha-dialog-surface-background:var(--hemma-dialog-bg)!important;--ha-dialog-surface-backdrop-filter:none!important;--mdc-theme-surface:var(--hemma-dialog-bg)!important;--hemma-perf-dialog-fill:var(--hemma-dialog-bg)!important;--ha-color-on-primary-loud:#1c1c1e!important;--text-primary-color:#1c1c1e!important;--mdc-theme-on-primary:#1c1c1e!important;}'
    + 'html.hemma-hv{--hemma-menu-solid:color-mix(in oklab, var(--hv-bg) 26%, rgb(40,42,45));}html.hemma-hv.hv-light{--hemma-menu-solid:color-mix(in oklab, var(--hv-bg) 8%, #fff);}'
    + 'html.hemma-hv.hv-light{--card-background-color:rgba(255,255,255,0.4)!important;--ha-color-fill-neutral-quiet-resting:rgba(255,255,255,0.6)!important;--ha-color-fill-neutral-quiet-hover:rgba(255,255,255,0.75)!important;--hv-upill-bg:#1c1c1e;--hv-upill-ink:#fff;--hv-hi-bg:#1c1c1e;--hv-hi-ink:#fff;--hv-hov-bg:#000;--hv-hov-op:.05;--state-media_player-active-color:#1c1c1e!important;--state-media_player-on-color:#1c1c1e!important;--md-slider-active-track-color:#1c1c1e;--md-slider-handle-color:#1c1c1e;--md-slider-focus-handle-color:#1c1c1e;--md-slider-hover-handle-color:#1c1c1e;--md-slider-pressed-handle-color:#1c1c1e;--hv-seg-th:#fff;--hv-seg-on:#1c1c1e;--hv-seg-sh:0 0.5px 1.5px rgba(0,0,0,0.08);--hv-pw-ink:#1c1c1e;--hv-gauge-b:.5;--button-card-box-shadow-active:0 0.5px 1.5px rgba(0,0,0,0.08)!important;--button-card-box-shadow-active-mobile:0 0.5px 1.5px rgba(0,0,0,0.08)!important;--hv-bi-bg:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 80%, transparent);--hv-bi-sel:rgba(28,28,30,0.88);--hv-bi-sel-ink:#fff;--hv-bi-sel-sub:rgba(255,255,255,0.7);--hv-bi-ink:#1c1c1e;--hv-sel-bg:#fff;--hv-sel-ink:#1c1c1e;--hv-sel-sub:rgba(60,60,67,0.6);--hv-sel-c:rgba(0,0,0,0.08);--hv-sel-sh:0 0.5px 1.5px rgba(0,0,0,0.08);--md-menu-container-color:color-mix(in oklab, var(--hv-bg) 12%, rgb(252,252,253))!important;--md-sys-color-surface-container:color-mix(in oklab, var(--hv-bg) 12%, rgb(252,252,253))!important;--md-sys-color-on-surface:#1c1c1e!important;--md-sys-color-on-surface-variant:rgba(60,60,67,0.7)!important;--md-menu-item-label-text-color:#1c1c1e!important;--mdc-select-fill-color:rgba(0,0,0,0.05)!important;--mdc-select-ink-color:#1c1c1e!important;--mdc-select-label-ink-color:rgba(60,60,67,0.7)!important;--hemma-chrome-fill-hover:rgba(255,255,255,0.75)!important;--hv-caret:rgba(0,0,0,0.42);--hv-np-c1:rgba(255,255,255,0.5);--hv-np-c2:rgba(255,255,255,0.5);--hv-np-ink:#1c1c1e;--hv-np-sub2:rgba(60,60,67,0.6);--hv-np-track2:rgba(0,0,0,0.12);--hv-np-fill:#1c1c1e;--hv-np-glyph:#1c1c1e;--hv-wx-filter:brightness(0);--badge-title-inactive:rgba(0,0,0,0.72)!important;--hv-en-card:rgba(255,255,255,0.42);--hv-en-ink:#1c1c1e;--hv-en-sub:rgba(60,60,67,0.78);--hv-en-line:rgba(0,0,0,0.1);--hv-en-seg:rgba(0,0,0,0.06);--hv-en-sth:#fff;--hv-en-grid:rgba(0,0,0,0.16);--hv-en-hi:rgba(0,0,0,0.05);--hemma-dialog-bg:color-mix(in oklab, var(--hv-bg) 70%, rgb(248,247,245))!important;--ha-dialog-background:var(--hemma-dialog-bg)!important;--ha-dialog-surface-background:var(--hemma-dialog-bg)!important;--ha-dialog-surface-backdrop-filter:none!important;--mdc-theme-surface:var(--hemma-dialog-bg)!important;--hemma-perf-dialog-fill:var(--hemma-dialog-bg)!important;--mdc-theme-on-surface:#1c1c1e!important;--state-icon-color:#1c1c1e!important;'
    + '--hemma-puck-num-off:#fff;--hv-icon-off-light:rgba(0,0,0,0.72);--hemma-bell-filter:brightness(0) opacity(0.86);--hemma-assist-filter:brightness(0) opacity(0.86);--hemma-nav-underline:rgba(17,17,17,0.85);--hemma-toggle-off-color:rgba(0,0,0,0.7);--hemma-settings-ink:#1c1c1e;--hemma-bell-badge:#1c1c1e;--hemma-bell-badge-ink:#fff;'
    + '--hv-ink:#111;--hv-sub:rgba(0,0,0,0.55);'
    + '--primary-text-color:#111!important;--secondary-text-color:rgba(0,0,0,0.55)!important;'
    + '--hemma-entity-background:var(--hv-off)!important;--ha-card-background:var(--hv-off)!important;'
    + '--hemma-entity-name:rgba(0,0,0,0.85)!important;--hemma-entity-state:rgba(0,0,0,0.55)!important;'
    + '--hemma-icon-circle-bg:rgba(0,0,0,0.16)!important;--hv-icon-off:#fff;--hemma-icon-inactive-fallback-color:rgba(0,0,0,0.72)!important;'
    + '--hemma-badge-title-color:#111!important;--hemma-badge-sub-color:rgba(0,0,0,0.55)!important;'
    + '--hemma-glass-background:rgba(255,255,255,0.32)!important;'
    + '--hemma-nav-label-color:#111!important;--hemma-perf-pill:color-mix(in oklab, var(--hv-bg) 60%, #fff)!important;--hemma-pill-fill:color-mix(in oklab, var(--hv-bg) 60%, #fff)!important;'
    + '--hv-nav-active:rgba(255,255,255,0.8);--hv-off:rgba(255,255,255,0.32);'
    + '--hv-side-fill:rgba(255,255,255,0.16);--hv-side-on:rgba(255,255,255,0.6);'
    + '--hemma-chrome-fill:color-mix(in oklab, var(--hv-bg) 60%, #fff)!important;--hemma-chrome-ink:#111;'
    + '--hemma-scene-name-off:rgba(0,0,0,0.85);--hemma-scene-icon-off:rgba(255,255,255,0.55);'
    + '--hemma-np-sub:rgba(0,0,0,0.55);--hemma-np-track:rgba(0,0,0,0.12);'
    + '}'
    + 'html.hemma-hv{--hemma-hv-blur:0px;--hemma-hv-scale-m:1.04;}'
    + 'html.hemma-hv.hv-light{--hemma-hero-ink:#111;--hv-sb-fill:#111;--hv-sb-track:rgba(0,0,0,0.32);}'
    + 'html.hemma-hv.hv-bd-gradient,html.hemma-hv.hv-bd-color{--hemma-ov-photo:none;}'
    + '#hemma-hv-backdrop-layer{position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:var(--hv-backdrop,none);background-size:100% 100%;}'
    + 'html.hemma-hv.hv-bd-gradient{--hv-before-fill:transparent;}html.hemma-hv.hv-bd-gradient body{background:transparent!important;}'
    + 'html.hemma-hv.hv-bd-color{--hv-backdrop:linear-gradient(var(--hv-bg),var(--hv-bg));}'
    + '@media (max-width: 767px){html.hemma-hv:not(.hv-bd-color){--hv-before-fill:transparent;}html.hemma-hv:not(.hv-bd-color) body{background:transparent!important;}}'
    + 'html.hemma-hv.hv-light{--hemma-badge-bg:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 80%, transparent)!important;--hv-bg-solid:linear-gradient(color-mix(in oklab, var(--hv-bg) 14%, #f8f6f2), color-mix(in oklab, var(--hv-bg) 14%, #f8f6f2))!important;}'
    + 'html.hemma-hv.hv-light.hv-ov:not(.hv-bd-gradient):not(.hv-bd-color){--hv-bg-solid:linear-gradient(color-mix(in oklab, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 14%, #f8f6f2), color-mix(in oklab, var(--hv-alb) 20%, #f8f6f2) var(--hv-alb-k)) 88%, transparent), color-mix(in oklab, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 14%, #f8f6f2), color-mix(in oklab, var(--hv-alb) 20%, #f8f6f2) var(--hv-alb-k)) 88%, transparent))!important;}'
    + 'html.hemma-hv{--hemma-tile-glass-rim:inset 0 0 0 0.5px rgba(255,255,255,0.05)!important;--hemma-tile-glass-rim-desktop:inset 0 0 0 0.5px rgba(255,255,255,0.05)!important;--hemma-badge-glass-rim:inset 0 0 0 0.5px rgba(255,255,255,0.12)!important;}'
    + 'html.hemma-hv.hv-light{--hv-np-bg:linear-gradient(135deg, color-mix(in oklab, color-mix(in oklab, var(--hv-np-c1) 22%, #fff) 94%, transparent), color-mix(in oklab, color-mix(in oklab, var(--hv-np-c2) 22%, #fff) 94%, transparent))!important;}'
    + 'html.hemma-hv:not(.hv-light){--hv-bi-bg:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 58%, transparent)!important;}'
    + 'html.hemma-hv.hv-dark{--hv-bi-bg:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 78%, transparent)!important;}'
    + 'html.hemma-hv.hv-light{--hemma-tile-glass-rim:inset 0 0 0 0.5px rgba(0,0,0,0.04)!important;--hemma-tile-glass-rim-desktop:inset 0 0 0 0.5px rgba(0,0,0,0.04)!important;--hemma-badge-glass-rim:inset 0 0 0 0.5px rgba(0,0,0,0.08)!important;--hv-off:color-mix(in oklab, #fff 48%, transparent)!important;--hv-bi-bg:color-mix(in oklab, #fff 88%, transparent)!important;--hemma-badge-bg:color-mix(in oklab, #fff 88%, transparent)!important;}'
    + 'html.hemma-hv{--hv-veil-photo:linear-gradient(to bottom, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 62%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 44%, transparent) 55%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 12%, transparent) 100%);}'
    + 'html.hemma-hv.hv-light{--hv-veil-photo:linear-gradient(to bottom, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 12%, #fbf8f2) 86%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 12%, #fbf8f2) 64%, transparent) 55%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 12%, #fbf8f2) 18%, transparent) 100%);}'
    + 'html.hemma-hv.hv-ov:not(.hv-bd-gradient):not(.hv-bd-color){--hv-bg-solid:linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0.05)), color-mix(in oklab, var(--hv-bg) 85%, transparent)!important;}'
    + 'html.hemma-hv.hemma-hv.hv-dark:not(.hv-bd-gradient):not(.hv-bd-color){--hv-bg-solid:linear-gradient(color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 84%, transparent), color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 84%, transparent))!important;}'
    + 'html.hemma-hv.hemma-hv.hv-ink-w:not(.hv-bd-gradient):not(.hv-bd-color){--hv-bg-solid:linear-gradient(color-mix(in oklab, var(--hv-bg) 78%, rgb(22 22 24)), color-mix(in oklab, var(--hv-bg) 78%, rgb(22 22 24)))!important;}'
    + 'html.hemma-hv.hv-bd-gradient{--hv-backdrop:radial-gradient(90% 60% at 8% 0%, color-mix(in oklab, var(--hv-bg) 58%, #fff) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 58%, #fff) 0%, transparent) 72%), radial-gradient(70% 55% at 100% 38%, color-mix(in oklab, var(--hv-bg) 78%, #f2dccb) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 78%, #f2dccb) 0%, transparent) 70%), radial-gradient(110% 70% at 50% 100%, color-mix(in oklab, var(--hv-bg) 84%, #000) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 84%, #000) 0%, transparent) 75%), linear-gradient(var(--hv-bg), var(--hv-bg));}'
    + 'html.hemma-hv.hv-bd-gradient.hv-dark{--hv-backdrop:radial-gradient(90% 60% at 8% 0%, color-mix(in oklab, var(--hv-bg) 78%, #fff) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 78%, #fff) 0%, transparent) 72%), radial-gradient(70% 55% at 100% 38%, color-mix(in oklab, var(--hv-bg) 86%, #e9c9a8) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 86%, #e9c9a8) 0%, transparent) 70%), radial-gradient(110% 70% at 50% 100%, color-mix(in oklab, var(--hv-bg) 80%, #000) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 80%, #000) 0%, transparent) 75%), linear-gradient(var(--hv-bg), var(--hv-bg));}'
    + 'html.hemma-hv.hv-bd-gradient.hv-light{--hv-backdrop:radial-gradient(90% 60% at 8% 0%, color-mix(in oklab, var(--hv-bg) 40%, #fbf8f3) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, #fbf8f3) 0%, transparent) 72%), radial-gradient(110% 70% at 50% 100%, color-mix(in oklab, var(--hv-bg) 90%, #3a3530) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 90%, #3a3530) 0%, transparent) 75%), linear-gradient(color-mix(in oklab, var(--hv-bg) 82%, #f7f4ef), color-mix(in oklab, var(--hv-bg) 82%, #f7f4ef))}'
    + 'html.hemma-hv.hv-ha{--hemma-top:var(--nx-bar);}@media (max-width: 767px){html.hemma-hv.hv-bd-gradient:not(.hv-ha){--hemma-top:color-mix(in oklab, var(--hv-bg) 60%, #fff);}html.hemma-hv.hv-bd-gradient.hv-dark:not(.hv-ha){--hemma-top:color-mix(in oklab, var(--hv-bg) 76%, #fff);}html.hemma-hv.hv-bd-gradient.hv-light:not(.hv-ha){--hemma-top:color-mix(in oklab, var(--hv-bg) 42%, #fbf9f5);}html.hemma-hv:not(.hv-bd-color){--hemma-ov-photo:none;--hv-backdrop:linear-gradient(to bottom, color-mix(in oklab, var(--hv-bg) 60%, #fff) 0%, var(--hv-bg) 45%, color-mix(in oklab, var(--hv-bg) 66%, #000) 100%);}html.hemma-hv.hv-dark:not(.hv-bd-color){--hv-backdrop:linear-gradient(to bottom, color-mix(in oklab, var(--hv-bg) 76%, #fff) 0%, var(--hv-bg) 45%, color-mix(in oklab, var(--hv-bg) 62%, #000) 100%);}html.hemma-hv.hv-light:not(.hv-bd-color){--hv-backdrop:linear-gradient(to bottom, color-mix(in oklab, var(--hv-bg) 42%, #fbf9f5) 0%, color-mix(in oklab, var(--hv-bg) 82%, #f7f4ef) 45%, color-mix(in oklab, var(--hv-bg) 92%, #2a2724) 100%);}html.hemma-hv:not(.hv-bd-color):not(.hv-bd-gradient){--hv-backdrop:none;}html.hemma-hv:not(.hv-bd-color):not(.hv-bd-gradient) #hemma-hv-backdrop-layer::before,html.hemma-hv:not(.hv-bd-color):not(.hv-bd-gradient) #hemma-hv-backdrop-layer::after{content:"";position:absolute;inset:0;}html.hemma-hv:not(.hv-bd-color):not(.hv-bd-gradient) #hemma-hv-backdrop-layer::before{background-color:var(--hv-bg);background-image:var(--hv-m-photo-day, url("/Hemma/hemma_assets/rooms-soft/home-demo.jpg?v=3"));background-size:cover;background-position:center top;background-repeat:no-repeat;}html.hemma-hv.hv-dark:not(.hv-bd-color):not(.hv-bd-gradient) #hemma-hv-backdrop-layer::before{background-image:var(--hv-m-photo-night, url("/Hemma/hemma_assets/rooms-soft/home-demo-night.jpg?v=3"));}html.hemma-hv:not(.hv-bd-color):not(.hv-bd-gradient) #hemma-hv-backdrop-layer::after{background-image:var(--hv-photo-wash);}}'
    + 'html.hemma-hv.hv-bd-gradient.hemma-pal.hemma-pal{--hv-backdrop:radial-gradient(90% 60% at 8% 0%, var(--hp-a) 0%, color-mix(in oklab, var(--hp-a) 0%, transparent) 72%), radial-gradient(70% 55% at 100% 38%, color-mix(in oklab, var(--hp-c) 80%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hp-c) 80%, transparent) 0%, transparent) 70%), radial-gradient(110% 70% at 50% 100%, var(--hp-d) 0%, color-mix(in oklab, var(--hp-d) 0%, transparent) 75%), linear-gradient(var(--hv-bg), var(--hv-bg));}@media (max-width: 767px){html.hemma-hv.hv-bd-gradient.hemma-pal.hemma-pal{--hv-backdrop:radial-gradient(80% 45% at 100% 42%, color-mix(in oklab, var(--hp-c) 70%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hp-c) 70%, transparent) 0%, transparent) 72%), linear-gradient(to bottom, var(--hp-a) 0%, var(--hv-bg) 48%, var(--hp-d) 100%);}html.hemma-hv.hv-bd-gradient.hemma-pal.hemma-pal:not(.hv-ha){--hemma-top:var(--hp-a);}}'
    + 'html.hemma-hv.hv-bd-gradient #hemma-hv-backdrop-layer::after{content:"";position:absolute;inset:0;background-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%222%22 stitchTiles=%22stitch%22/%3E%3CfeColorMatrix values=%221 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 0.03%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E");background-size:160px 160px;}'
    + 'html.hemma-hv.hemma-hv:is(.hv-bd-gradient,.hv-bd-color):not(.hv-light){--hv-off:rgba(255,255,255,0.17)!important;--hemma-glass-background:rgba(255,255,255,0.17)!important;}'
    + '@media (max-width: 767px){html.hemma-hv.hv-bd-gradient:not(.hv-light){--hv-off:rgba(255,255,255,0.17)!important;--hemma-glass-background:rgba(255,255,255,0.17)!important;--hemma-tile-glass-rim:inset 0 0 0 0.5px rgba(255,255,255,0.06)!important;}}'
    + 'html.hemma-hv.hv-ha.hv-ha{--nx-page:color-mix(in oklab, var(--hv-bg) 16%, #f2f2f7);--nx-card:#ffffff;--nx-bar:color-mix(in oklab, var(--hv-bg) 16%, #f2f2f7);--nx-side:color-mix(in oklab, var(--hv-bg) 10%, #f7f7fa);--nx-ink:#1c1c1e;--nx-sub:rgba(60,60,67,0.6);--nx-line:rgba(60,60,67,0.12);}'
    + 'html.hemma-hv.hv-ha.hv-ha.hv-dark,html.hemma-hv.hv-ha.hv-ha.hv-ink-w{--nx-page:color-mix(in oklab, var(--hv-bg) 55%, #0b0b0d);--nx-card:color-mix(in oklab, var(--nx-page) 93%, #fff);--nx-bar:color-mix(in oklab, var(--hv-bg) 55%, #0b0b0d);--nx-side:color-mix(in oklab, var(--hv-bg) 45%, #121214);--nx-ink:#f5f5f7;--nx-sub:rgba(235,235,245,0.6);--nx-line:rgba(255,255,255,0.08);}'
    + 'html.hemma-hv.hv-ha.hv-ha{--primary-background-color:var(--nx-page)!important;--secondary-background-color:var(--nx-page)!important;--lovelace-background:var(--nx-page)!important;--card-background-color:var(--nx-card)!important;--ha-card-background:var(--nx-card)!important;--wa-color-surface-default:var(--nx-card)!important;--hemma-entity-background:var(--nx-card)!important;--hv-ha-surface:var(--nx-card)!important;--mdc-theme-surface:var(--nx-card)!important;--ha-card-backdrop-filter:none!important;--ha-card-border-color:var(--nx-line)!important;--divider-color:var(--nx-line)!important;--app-header-background-color:var(--nx-bar)!important;--app-header-text-color:var(--nx-ink)!important;--sidebar-background-color:var(--nx-side)!important;--hemma-sidebar-fill:var(--nx-side)!important;--hv-chrome-solid:var(--nx-bar)!important;--primary-text-color:var(--nx-ink)!important;--secondary-text-color:var(--nx-sub)!important;--sidebar-text-color:var(--nx-ink)!important;--sidebar-icon-color:var(--nx-sub)!important;--input-fill-color:var(--nx-card)!important;--hv-before-fill:var(--nx-page)!important;}'
    + 'html.hemma-hv.hv-ha.hv-ha,html.hemma-hv.hv-ha.hv-ha body{background:var(--nx-page)!important;}'
    + 'html.hemma-hv.hv-ha #hemma-hv-backdrop-layer{display:none!important;}'
    + 'html.hemma-hv.hv-ha.hv-ha:not(.hv-dark):not(.hv-ink-w){--primary-color:#1c1c1e!important;--text-primary-color:#fff!important;}'
    + 'html.hemma-hv{--hv-photo-wash:radial-gradient(60% 45% at 0% 58%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 30%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 10%, transparent) 55%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 0%, transparent) 85%), linear-gradient(to top, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 22%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 8%, transparent) 50%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 0%, transparent) 80%), linear-gradient(color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 34%, transparent), color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 34%, transparent));}'
    + 'html.hemma-hv.hv-dark{--hv-photo-wash:radial-gradient(60% 45% at 0% 58%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 40%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 14%, transparent) 55%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 0%, transparent) 85%), linear-gradient(to top, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 12%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 4%, transparent) 50%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 0%, transparent) 80%), linear-gradient(color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 16%, transparent), color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 16%, transparent));}'
    + 'html.hemma-hv.hv-light{--hv-wash-c:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 12%, #fbf8f2), color-mix(in oklab, var(--hv-alb) 20%, #fbf8f2) var(--hv-alb-k));--hv-photo-wash:linear-gradient(to bottom, color-mix(in oklab, var(--hv-wash-c) 60%, transparent) 0%, color-mix(in oklab, var(--hv-wash-c) 50%, transparent) 40%, color-mix(in oklab, var(--hv-wash-c) 64%, transparent) 75%, color-mix(in oklab, var(--hv-wash-c) 79%, transparent) 100%);}'
    + 'html.hemma-hv.hv-ink-w{--hv-photo-wash:radial-gradient(38% 24% at 0% 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 30%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 0%, transparent) 100%), radial-gradient(58% 52% at 0% 42%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 44%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 18%, transparent) 55%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 0%, transparent) 100%), linear-gradient(to top, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 18%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 0%, transparent) 70%), linear-gradient(color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 18%, transparent), color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 10%, #fff) 18%, transparent));}'
    + '@media (max-width: 767px){html.hemma-hv.hv-ink-w{--hv-photo-wash:linear-gradient(to bottom, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 24%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 15%, transparent) 45%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 20%, transparent) 100%);}html.hemma-hv.hemma-hv.hv-ink-w:not(.hv-bd-gradient):not(.hv-bd-color){--hv-off:rgba(255,255,255,0.12)!important;--hemma-glass-background:rgba(255,255,255,0.12)!important;}}'
    + 'html.hemma-hv.hv-ov:not(.hv-light){--hv-photo-top:linear-gradient(to bottom, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 34%, transparent) 0%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 20%, transparent) 22%, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 0%, transparent) 42%);}'
    + 'html.hemma-hv:not(.hv-light){--hv-hov-bg:#fff;--hv-hov-op:0.05;}'
    + 'html.hemma-hv:not(.hv-light){--hv-tab-fill:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 16%, #fff) 82%, transparent)!important;--hemma-pill-fill:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 16%, #fff) 82%, transparent)!important;--hv-chrome-solid:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 16%, #fff) 82%, transparent)!important;--hemma-chrome-fill:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 16%, #fff) 82%, transparent)!important;--hv-nav-active:color-mix(in oklab, var(--hv-bg) 34%, transparent)!important;--hemma-nav-label-color:#111!important;--hemma-chrome-ink:#111!important;--hv-cap-ink:rgba(28,28,30,0.68);--hemma-settings-ink:rgba(28,28,30,0.68)!important;--hemma-nav-underline:rgba(17,17,17,0.85)!important;--hemma-assist-filter:brightness(0) opacity(0.66)!important;--hemma-bell-filter:brightness(0) opacity(0.66)!important;--hemma-badge-bg:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 55%, rgb(20 20 22)) 58%, transparent)!important;}'
    + 'html.hemma-hv.hv-dark{--hv-tab-fill:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 78%, transparent)!important;--hemma-pill-fill:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 78%, transparent)!important;--hv-chrome-solid:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 78%, transparent)!important;--hemma-chrome-fill:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 78%, transparent)!important;--hemma-chrome-ink:#fff!important;--hv-cap-ink:rgba(255,255,255,0.88);--hemma-settings-ink:rgba(255,255,255,0.88)!important;--hemma-bell-filter:none!important;--hemma-assist-filter:none!important;--hv-nav-active:rgba(255,255,255,0.16)!important;--hemma-nav-label-color:#fff!important;--hemma-pill-divider:rgba(255,255,255,0.22)!important;}'
    + 'html.hemma-hv.hv-light:not(.hv-ov){--hv-off:color-mix(in oklab, color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 45%, #f6f4ef) 45%, #fff) 80%, transparent);}'
    + 'html.hemma-hv:not(.hv-light){--hv-off:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 50%, rgb(24 24 27)) 70%, transparent);--hemma-glass-background:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 50%, rgb(24 24 27)) 70%, transparent)!important;}html.hemma-hv.hv-ink-w{--hv-off:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 50%, rgb(36 36 40)) 52%, transparent);--hemma-glass-background:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 50%, rgb(36 36 40)) 52%, transparent)!important;}'
    + 'html.hemma-hv{--hemma-entity-background:var(--hv-off)!important;--ha-card-background:var(--hv-off)!important;}'
    + 'html.hemma-hv.hv-light{--hv-icon-off:color-mix(in oklab, var(--hv-bg) 30%, rgba(52,54,58,0.72))!important;--hemma-icon-circle-bg:color-mix(in oklab, var(--hv-bg) 22%, transparent)!important;--hemma-puck-num-off:color-mix(in oklab, var(--hv-bg) 30%, rgba(52,54,58,0.8))!important;--hemma-chrome-fill:color-mix(in oklab, var(--hv-bg) 20%, #fff)!important;--hv-chrome-solid:color-mix(in oklab, var(--hv-bg) 20%, #fff)!important;--hemma-pill-fill:color-mix(in oklab, var(--hv-bg) 20%, #fff)!important;--hv-tab-fill:color-mix(in oklab, var(--hv-bg) 20%, #fff)!important;--hv-nav-active:color-mix(in oklab, var(--hv-bg) 40%, transparent)!important;--hemma-glass-background:rgba(255,255,255,0.75)!important;}'
    + 'html.hemma-hv.hv-ha{--hv-ha-surface:var(--hemma-dialog-bg);--card-background-color:var(--hv-ha-surface)!important;--wa-color-surface-default:var(--hv-ha-surface)!important;--ha-card-background:var(--hv-ha-surface)!important;--hemma-entity-background:var(--hv-ha-surface)!important;--ha-card-backdrop-filter:none!important;}'
    + 'html.hemma-hv.hv-light.hv-ha{--hv-ha-surface:color-mix(in oklab, var(--hv-bg) 5%, #fff);--hv-ha-bar:color-mix(in oklab, var(--hv-bg) 14%, #f8f6f2);--hv-chrome-solid:var(--hv-ha-bar)!important;--sidebar-background-color:var(--hv-ha-bar)!important;--app-header-background-color:var(--hv-ha-bar)!important;--hemma-sidebar-fill:var(--hv-ha-bar)!important;--hv-ha-page:color-mix(in oklab, var(--hv-bg) 22%, #e9e4dc);--primary-background-color:var(--hv-ha-page)!important;--secondary-background-color:var(--hv-ha-page)!important;}html.hemma-hv.hv-ha.hv-light,html.hemma-hv.hv-ha.hv-light body{background:var(--hv-ha-page)!important;}'
    + 'html.hemma-hv:not(.hv-light){--sidebar-background-color:color-mix(in oklab, var(--hv-bg) 88%, #fff)!important;--hemma-sidebar-fill:color-mix(in oklab, var(--hv-bg) 88%, #fff)!important;}'
    + 'html.hemma-hv.hv-light{--sidebar-background-color:color-mix(in oklab, var(--hv-bg) 14%, #f8f6f2)!important;--hemma-sidebar-fill:color-mix(in oklab, var(--hv-bg) 14%, #f8f6f2)!important;}'
    + 'html.hemma-hv.hv-ha:not(.hv-light){--hv-ha-surface:color-mix(in oklab, var(--hv-bg) 45%, rgb(95,95,99));--hv-ha-bar:color-mix(in oklab, var(--hv-bg) 88%, #fff);}';
  var st = null, cur = '', cfg = { on: false, dark: false, white: false, key: '', rest: '' }, album = null, art = '', artAt = 0, tick = 0;
  // One color behind the whole dashboard, eased as a registered property so a song change fades rather than jumps.
  try { if (window.CSS && CSS.registerProperty) CSS.registerProperty({ name: '--hv-bg', syntax: '<color>', inherits: true, initialValue: '#97a9ae' }); } catch (e) {}
  try { CSS.registerProperty({ name: '--hv-alb', syntax: '<color>', inherits: true, initialValue: '#fbf8f2' }); CSS.registerProperty({ name: '--hv-alb-k', syntax: '<percentage>', inherits: true, initialValue: '0%' }); } catch (e) {}
  try { ['--hp-a', '--hp-c', '--hp-d'].forEach(function (n) { CSS.registerProperty({ name: n, syntax: '<color>', inherits: true, initialValue: 'transparent' }); }); } catch (e) {}
  try { ['--hv-np-c1', '--hv-np-c2'].forEach(function (n) { CSS.registerProperty({ name: n, syntax: '<color>', inherits: true, initialValue: 'rgba(0, 0, 0, 0.22)' }); }); } catch (e) {}
  var hex = function (c) { return '#' + c; };
  // The Now Playing tile wears its own cover's color (the screensaver's Artwork Color pick), blending between songs.
  var npTiles = function () {
    var out = [], st = [document];
    for (var i = 0; i < st.length && i < 4000; i++) {
      var r = st[i];
      if (!r.querySelectorAll) continue;
      r.querySelectorAll('button-card').forEach(function (b) { var t = b._config && b._config.template; if (t && String(t).indexOf('now_playing_primary') >= 0) out.push(b); });
      r.querySelectorAll('*').forEach(function (n) { if (n.shadowRoot) st.push(n.shadowRoot); });
    }
    return out;
  };
  var tiles = [], tilesAt = 0;
  var INK = [['--hv-np-ink', '#fff'], ['--hv-np-sub2', 'rgba(255,255,255,0.72)'], ['--hv-np-track2', 'rgba(255,255,255,0.25)'], ['--hv-np-fill', '#fff'], ['--hv-np-glyph', '#fff']];
  function tintTiles() {
    if (!cfg.on || !window.hemmaAlbumColor) return;
    if (!tiles.length || Date.now() - tilesAt > 15000 || tiles.some(function (b) { return !b.isConnected; })) { tiles = npTiles(); tilesAt = Date.now(); }
    // With the whole dashboard already in the cover's color, the tile keeps the quiet card so it doesn't vanish into it.
    var same = cfg.key === 'album';
    tiles.forEach(function (b) {
      if (same) { if (b._hvArt !== '#bg') { b._hvArt = '#bg'; b.style.removeProperty('--hv-np-c1'); b.style.removeProperty('--hv-np-c2'); INK.forEach(function (k) { b.style.removeProperty(k[0]); }); } return; }
      var card = b.shadowRoot && b.shadowRoot.querySelector('ha-card');
      var m = card && /url\(["']?([^"')]+)/.exec(getComputedStyle(card).getPropertyValue('--np-art'));
      var a = m ? m[1] : '';
      if (b._hvArt === a) return;
      b._hvArt = a;
      b.style.transition = '--hv-np-c1 1.6s ease, --hv-np-c2 1.6s ease';
      if (!a) { b.style.removeProperty('--hv-np-c1'); b.style.removeProperty('--hv-np-c2'); INK.forEach(function (k) { b.style.removeProperty(k[0]); }); return; }
      window.hemmaAlbumColor(a).then(function (c) {
        if (b._hvArt !== a) return;
        if (!c) { b.style.removeProperty('--hv-np-c1'); b.style.removeProperty('--hv-np-c2'); INK.forEach(function (k) { b.style.removeProperty(k[0]); }); return; }
        INK.forEach(function (k) { b.style.setProperty(k[0], k[1]); });
        b.style.setProperty('--hv-np-c1', 'rgb(' + c.join(',') + ')');
        b.style.setProperty('--hv-np-c2', 'rgb(' + c.map(function (v) { return Math.round(v * 0.6); }).join(',') + ')');
      });
    });
  }
  setInterval(tintTiles, 3000);
  // The cover only lends its hue: the default color keeps its brightness, so day stays day and a song change never lights or darkens the room.
  var lin = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  var gam = function (v) { v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.round(v * 255); };
  function oklch(c) {
    var r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s2 = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s2, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s2, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s2;
    return [L, Math.sqrt(A * A + B * B), Math.atan2(B, A)];
  }
  function rgbOf(L, C, H) {
    var A = C * Math.cos(H), B = C * Math.sin(H);
    var l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s2 = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s2, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s2, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s2];
  }
  // Half the chosen color stays in the mix, so the dashboard still reads as Sand (or whichever) while the cover tints it.
  var KEEP = 0.5;
  function tint(cover, base, night) {
    var o = oklch(cover), b = oklch(base), c0 = Math.min(o[1], night ? 0.11 : 0.065), k = night ? 0.15 : KEEP;
    if (o[1] < 0.02) return base;
    var A = b[1] * Math.cos(b[2]) * k + c0 * Math.cos(o[2]) * (1 - k), B = b[1] * Math.sin(b[2]) * k + c0 * Math.sin(o[2]) * (1 - k);
    var C = Math.sqrt(A * A + B * B), H = Math.atan2(B, A);
    for (var i = 0; i < 12; i++, C *= 0.88) { var v = rgbOf(b[0], C, H); if (v.every(function (x) { return x >= 0 && x <= 1; })) return v.map(function (x) { return gam(x); }); }
    return base;
  }
  var rgbHex = function (h) { return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var lastC = '', metaC = '', metaMo = null, metaBase = '', metaOver = '';
  var pingT = 0;
  var topCv = null;
  function topRgb() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--hemma-top').trim();
    if (!v) return '';
    try {
      topCv = topCv || document.createElement('canvas'); topCv.width = topCv.height = 1;
      var x = topCv.getContext('2d', { willReadFrequently: true });
      x.clearRect(0, 0, 1, 1); x.fillStyle = '#010203'; x.fillStyle = v;
      if (x.fillStyle !== '#010203') { x.fillRect(0, 0, 1, 1); var d = x.getImageData(0, 0, 1, 1).data; if (d[3]) return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'; }
    } catch (e) {}
    var m = /color-mix\(in oklab,\s*rgba?\(([^)]+)\)\s*([\d.]+)%,\s*#([0-9a-f]{6})\)/i.exec(v);
    if (m) { var a = m[1].split(/[\s,/]+/).slice(0, 3).map(Number); return 'rgb(' + okMix(a, rgbHex(m[3]), parseFloat(m[2]) / 100).join(',') + ')'; }
    var r = /^rgba?\(([^)]+)\)$/i.exec(v); if (r) return v;
    return '';
  }
  var primHA = null, primMine = '';
  function primSet(c) {
    var st = document.documentElement.style, K = '--primary-background-color', cur = st.getPropertyValue(K);
    if (c) {
      if (primHA === null || cur !== primMine) primHA = [cur, st.getPropertyPriority(K)];
      primMine = c; st.setProperty(K, c, 'important');
    } else if (primHA !== null) {
      if (cur === primMine) { if (primHA[0]) st.setProperty(K, primHA[0], primHA[1]); else st.removeProperty(K); }
      primHA = null; primMine = '';
    }
  }
  function topApply() {
    if (metaOver) return;
    var H = document.documentElement, ha = H.getAttribute('data-hemma-ha');
    if (ha && !H.classList.contains('hemma-hv')) { var bar = ha === 'dark' ? 'rgb(0,0,0)' : 'rgb(242,242,247)'; if (!haBar) { var mt = document.querySelector('meta[name="theme-color"]'); metaPrev = [metaC, mt ? mt.getAttribute('content') : '']; } haBar = true; primSet(bar); meta(bar); appTheme(bar); return; }
    if (haBar) { haBar = false; var mt2 = document.querySelector('meta[name="theme-color"]'); metaC = metaPrev[0]; if (mt2 && metaPrev[1]) mt2.setAttribute('content', metaOver || metaPrev[0] || metaPrev[1]); appTheme(appMine); }
    primSet(topRgb());
  }
  window._hemmaThemePing = function (ms) { clearInterval(pingT); topApply(); ext(0); if (!ms) return; var end = Date.now() + ms; pingT = setInterval(function () { topApply(); ext(0); if (Date.now() > end) clearInterval(pingT); }, 1000); };
  window._hemmaStatusTint = function (c) { metaOver = c || ''; meta(metaOver || metaBase); if (c) primSet(c); else { primSet(''); topApply(); } ext(0); };
  function okMix(a, b, k) {
    var lin = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    var gam = function (v) { v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(v * 255))); };
    var ok = function (c) { var r = lin(c[0]), g = lin(c[1]), b2 = lin(c[2]); var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b2), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b2), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b2); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
    var A = ok(a), B = ok(b), o = [0, 1, 2].map(function (i) { return A[i] * k + B[i] * (1 - k); });
    var l = Math.pow(o[0] + 0.3963377774 * o[1] + 0.2158037573 * o[2], 3), m = Math.pow(o[0] - 0.1055613458 * o[1] - 0.0638541728 * o[2], 3), s = Math.pow(o[0] - 0.0894841775 * o[1] - 1.291485548 * o[2], 3);
    return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
  }
  function okSetL(c, L) {
    var lin = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    var gam = function (v) { v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return v * 255; };
    var r = lin(c[0]), g = lin(c[1]), b2 = lin(c[2]);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b2), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b2), q = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b2);
    var A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * q, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * q;
    for (var k = 1; k > 0.02; k *= 0.85) {
      var a2 = A * k, b3 = B * k;
      var L3 = Math.pow(L + 0.3963377774 * a2 + 0.2158037573 * b3, 3), M3 = Math.pow(L - 0.1055613458 * a2 - 0.0638541728 * b3, 3), S3 = Math.pow(L - 0.0894841775 * a2 - 1.291485548 * b3, 3);
      var o = [gam(4.0767416621 * L3 - 3.3077115913 * M3 + 0.2309699292 * S3), gam(-1.2684380046 * L3 + 2.6097574011 * M3 - 0.3413193965 * S3), gam(-0.0041960863 * L3 - 0.7034186147 * M3 + 1.707614701 * S3)];
      if (o.every(function (v) { return v >= -0.5 && v <= 255.5; }) || k < 0.03) return o.map(function (v) { return Math.round(Math.max(0, Math.min(255, v))); });
    }
    return c;
  }
  function okCap(c, maxL, cm) {
    var lin = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    var gam = function (v) { v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(v * 255))); };
    var ok = function (c) { var r = lin(c[0]), g = lin(c[1]), b2 = lin(c[2]); var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b2), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b2), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b2); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
    var o = ok(c);
    if (o[0] <= maxL) return c;
    o = [maxL, o[1] * cm, o[2] * cm];
    var l = Math.pow(o[0] + 0.3963377774 * o[1] + 0.2158037573 * o[2], 3), m = Math.pow(o[0] - 0.1055613458 * o[1] - 0.0638541728 * o[2], 3), s = Math.pow(o[0] - 0.0894841775 * o[1] - 1.291485548 * o[2], 3);
    return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
  }
  function okSoft(c, maxC) {
    var lin = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    var gam = function (v) { v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(v * 255))); };
    var r = lin(c[0]), g = lin(c[1]), b2 = lin(c[2]);
    var l0 = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b2), m0 = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b2), s0 = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b2);
    var L = 0.2104542553 * l0 + 0.793617785 * m0 - 0.0040720468 * s0, A = 1.9779984951 * l0 - 2.428592205 * m0 + 0.4505937099 * s0, B = 0.0259040371 * l0 + 0.7827717662 * m0 - 0.808675766 * s0;
    var C = Math.sqrt(A * A + B * B);
    if (C <= maxC) return c;
    A *= maxC / C; B *= maxC / C;
    var l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
    return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
  }
  window._hemmaSoft = okSoft;
  function meta(c) {
    metaC = c;
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) return;
    if (c && m.getAttribute('content') !== c) m.setAttribute('content', c);
    if (!metaMo && window.MutationObserver) {
      metaMo = new MutationObserver(function () { if (metaC && m.getAttribute('content') !== metaC) m.setAttribute('content', metaC); });
      metaMo.observe(m, { attributes: true, attributeFilter: ['content'] });
    }
  }
  // The HA app picks its status bar text from --app-theme-color; the theme's black means white text over a light page.
  var themeWas = null;
  var haBar = false, appMine = '', metaPrev = ['', ''];
  function appTheme(c) {
    var st = document.documentElement.style;
    if (c) { if (themeWas === null) themeWas = st.getPropertyValue('--app-theme-color'); st.setProperty('--app-theme-color', c); }
    else if (themeWas !== null) { if (themeWas) st.setProperty('--app-theme-color', themeWas); else st.removeProperty('--app-theme-color'); themeWas = null; }
  }
  var extT = 0;
  function ext(wait) {
    clearTimeout(extT);
    extT = setTimeout(function () {
      try { var ha = document.querySelector('home-assistant'), x = ha && ha.hass && ha.hass.auth && ha.hass.auth.external; if (x && x.fireMessage) x.fireMessage({ type: 'theme-update' }); } catch (e) {}
    }, wait);
  }
  var TW = { t: 0 };
  function tween(el, keys, from, ms, tick, box) {
    box = box || TW;
    clearInterval(box.t);
    var to = {}, t0 = Date.now();
    keys.forEach(function (k) { to[k] = el.style.getPropertyValue(k); });
    var step = function () {
      var p = Math.min(1, (Date.now() - t0) / ms), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      keys.forEach(function (k) {
        var a = from[k], b = to[k];
        if (!a || !b || a === b) return;
        el.style.setProperty(k, p >= 1 ? b : /%$/.test(b) ? (parseFloat(a) + (parseFloat(b) - parseFloat(a)) * e).toFixed(2) + '%' : 'color-mix(in oklab, ' + a + ', ' + b + ' ' + (e * 100).toFixed(1) + '%)');
      });
      if (tick) tick(p);
      if (p >= 1) { clearInterval(box.t); box.t = 0; }
    };
    step();
    box.t = setInterval(step, 125);
  }
  window._hemmaTween = tween;
  function snap(el, keys) { var cs = getComputedStyle(el), o = {}; keys.forEach(function (k) { o[k] = cs.getPropertyValue(k).trim(); }); return o; }
  var HV_KEYS = ['--hv-bg', '--hv-alb', '--hv-alb-k', '--hp-a', '--hp-c', '--hp-d'];
  function paint(mode) {
    var h = document.documentElement;
    if (!cfg.on) return;
    var live = !!album && !!art && (Date.now() - artAt < 30000 || (window.hemmaNowArt && artKey(window.hemmaNowArt()) === artKey(art)));
    if (album && !live) { album = null; art = ''; keep(); }
    var bgAlbum = cfg.key === 'album' ? album : null;
    var dark = cfg.dark;
    var ck = cfg.key === 'album' ? cfg.rest : cfg.key;
    var white = !dark && cfg.white;
    var base = dark ? (NIGHTS[ck] || NIGHT) : white ? (DEEP[ck] || DEEP.gray) : (TINT[ck] || TINT.gray);
    var pm = dark ? 'd' : white ? 'w' : 'l', P = cfg.pal ? palGet(cfg.pal, pm) : null;
    var A = bgAlbum ? tint(bgAlbum, rgbHex(base), dark) : P ? P.base : null;
    if (!A && ck === 'dynamic') { var Dy = palGet('dynamic', pm); if (Dy) A = Dy.base; }
    if (A && white && (!P || bgAlbum)) {
      var lum = function (c) { var t = c.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * t[0] + 0.7152 * t[1] + 0.0722 * t[2]; };
      for (var n = 0; n < 40 && 1.05 / (lum(A) + 0.05) < 5.6; n++) A = A.map(function (v) { return Math.round(v * 0.97); });
    }
    if (P && bgAlbum) P = palDerive(A, pm);
    var c = A ? 'rgb(' + A.join(',') + ')' : hex(base);
    var fresh = mode !== 'boot' && !h.style.getPropertyValue('--hv-bg'), twFrom = null;
    if (mode === 'boot' || fresh) { h.style.transition = 'none'; requestAnimationFrame(function () { requestAnimationFrame(function () { if (h.style.transition === 'none') h.style.removeProperty('transition'); }); }); }
    if (fresh) getComputedStyle(h).getPropertyValue('--hv-bg');
    else if (mode === 'boot') {}
    // A CSS transition here restyles every element every frame; iOS gets killed for memory well before 12s (#105).
    else if (mode === 'slow' && window.matchMedia('(pointer: coarse)').matches) { twFrom = snap(h, HV_KEYS); h.style.transition = 'none'; }
    else if (mode === 'slow') h.style.transition = HV_KEYS.map(function (k) { return k + ' 12s cubic-bezier(.45, 0, .55, 1)'; }).join(', ');
    else if (c !== lastC && h.style.transition) h.style.removeProperty('transition');
    lastC = c;
    h.style.setProperty('--hv-bg', c);
    if (bgAlbum) h.style.setProperty('--hv-alb', 'rgb(' + bgAlbum.join(',') + ')');
    h.style.setProperty('--hv-alb-k', bgAlbum ? '100%' : '0%');
    try { localStorage.setItem('hemma_hv_bg', c); } catch (e) {}
    var rgb0 = A || rgbHex(base), cream = [248, 246, 242];
    var light = !dark && !white ? 'rgb(' + rgb0.map(function (v, i) { return Math.round(v * 0.14 + cream[i] * 0.86); }).join(',') + ')' : '';
    // iOS tints the soft edge under the status bar with theme-color; on phones the backdrop starts lighter than the base color.
    h.classList.toggle('hemma-pal', !!P);
    if (P) { h.style.setProperty('--hp-a', P.a); h.style.setProperty('--hp-c', P.c); h.style.setProperty('--hp-d', P.d); }
    var top = P && window.matchMedia('(max-width: 767px)').matches ? P.top : h.classList.contains('hv-bd-gradient') && window.matchMedia('(max-width: 767px)').matches ? (dark ? okMix(rgb0, [255, 255, 255], 0.76) : white ? okMix(rgb0, [255, 255, 255], 0.6) : okMix(rgb0, [251, 249, 245], 0.42)) : null;
    metaBase = top ? 'rgb(' + top.join(',') + ')' : (light || c);
    if (!haBar) meta(metaOver || metaBase);
    appMine = light;
    if (!haBar) appTheme(light);
    if (twFrom) tween(h, HV_KEYS, twFrom, 12000);
    else if (mode !== 'slow') { clearInterval(TW.t); TW.t = 0; }
    if (mode === 'slow') window._hemmaThemePing(13000); else { topApply(); ext(400); setTimeout(function () { ext(0); }, 1600); }
    // The icons take the background's own hue, so they shift with it frame for frame, darker by day and lighter at night to stay legible.
    var src = bgAlbum ? 'var(--hv-bg)' : album ? 'rgb(' + album.join(',') + ')' : '';
    if (album) h.style.setProperty('--hv-album-accent', dark || white ? 'oklch(from ' + src + ' 0.86 max(calc(c * 1.8), 0.05) h)' : 'oklch(from ' + src + ' 0.42 max(calc(c * 2.4), 0.06) h)');
    else h.style.removeProperty('--hv-album-accent');
    h.classList.toggle('hv-light', !dark && !white);
    h.classList.toggle('hv-ink-w', white);
    h.classList.toggle('hv-dark', !!dark);
    h.style.setProperty('--hv-veil', 'linear-gradient(var(--hv-bg) 46%, color-mix(in srgb, var(--hv-bg) 92%, transparent) 60%, transparent)');
    h.style.setProperty('--hv-bg-solid', 'linear-gradient(rgba(255,255,255,' + (dark ? '0.05' : '0.16') + '), rgba(255,255,255,' + (dark ? '0.05' : '0.16') + ')), var(--hv-bg)');
  }
  // A card decides its look once, when it draws; any card drawn before the style landed is told to draw again.
  var redrawT = [];
  function redrawCards() {
    redrawT.forEach(clearTimeout);
    redrawT = [0, 400, 1500, 4000].map(function (ms) {
      return setTimeout(function () {
        var st2 = [document];
        for (var i = 0; i < st2.length && i < 3000; i++) {
          var r = st2[i], all = r.querySelectorAll ? r.querySelectorAll('*') : [];
          for (var j = 0; j < all.length; j++) {
            var n = all[j];
            if (n.tagName === 'BUTTON-CARD' && typeof n.requestUpdate === 'function') { try { n.requestUpdate(); if (window._hemmaHvBadge) window._hemmaHvBadge(n); } catch (e) {} }
            if (n.shadowRoot) st2.push(n.shadowRoot);
          }
        }
        if (!ms) uncover();
      }, ms);
    });
  }
  function redrawForScheme() {
    var st2 = [document];
    for (var i = 0; i < st2.length && i < 3000; i++) {
      var all = st2[i].querySelectorAll ? st2[i].querySelectorAll('*') : [];
      for (var j = 0; j < all.length; j++) {
        var n = all[j];
        // button-card skips a plain requestUpdate when no entity changed.
        if (n.tagName === 'BUTTON-CARD' && n._config && typeof n.requestUpdate === 'function') { try { n.requestUpdate('_config', null); } catch (e) {} }
        if (n.shadowRoot) st2.push(n.shadowRoot);
      }
    }
  }
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { setTimeout(redrawForScheme, 250); }); } catch (e) {}
  function uncover() {
    var cov = document.getElementById('hemma-hv-cover');
    if (cov) requestAnimationFrame(function () { requestAnimationFrame(function () { cov.remove(); }); });
  }
  // HA paints the page color inside its own shadow root, out of reach of page CSS; the gradient rides over it from there.
  function backdropRoot(n) {
    try {
      var r = document.querySelector('home-assistant').shadowRoot.querySelector('home-assistant-main').shadowRoot;
      if (!document.getElementById('hemma-hv-backdrop-layer')) {
        var d = document.createElement('div');
        d.id = 'hemma-hv-backdrop-layer';
        document.body.appendChild(d);
      }
      if (r.getElementById('hemma-hv-backdrop')) return;
      var t = document.createElement('style');
      t.id = 'hemma-hv-backdrop';
      t.textContent = 'partial-panel-resolver::before{background-color:var(--hv-before-fill,var(--primary-background-color))!important;}';
      r.appendChild(t);
    } catch (e) { if ((n || 0) < 20) setTimeout(function () { backdropRoot((n || 0) + 1); }, 500); }
  }
  function apply(on, light) {
    var h = document.documentElement;
    var was = h.classList.contains('hemma-hv') + '|' + h.classList.contains('hv-light');
    if (on && !st) { st = document.createElement('style'); st.id = 'hemma-hv-style'; st.textContent = FLAT + '@media (max-width: 767px), (max-height: 500px){html.hemma-hv{--hemma-badge-icon-override:36px;--hv-bi-size:36px;--hv-bi-pill:44px;--hv-head-dy:0px;--hv-bi-in-o:22%;--hv-bi-in-h:22%;}}@media (min-width: 768px) and (hover: hover) and (pointer: fine){html.hemma-hv{--hv-h1:40px;--hv-h1-lh:46px;--hemma-chrome-row-center-desktop:48px !important;}html.hemma-hv.hemma-hv-lock{--hemma-chrome-row-center-desktop:60px !important;}}@media (min-width: 768px) and (max-height: 1400px) and (hover: none){html.hemma-hv{--hv-h1:40px;--hv-h1-lh:46px;}}html.hemma-hv body{background:var(--hv-bg)!important;}html.hemma-hv{background:var(--hv-bg)!important;transition:--hv-bg 6s ease;--lovelace-background:transparent!important;--view-background:transparent!important;}'; (document.head || h).appendChild(st); }
    h.classList.toggle('hemma-hv', !!on);
    if (!on) { metaC = ''; appTheme(''); ['--hv-veil', '--hv-bg-solid', '--hv-bg', '--hv-alb', '--hv-alb-k'].forEach(function (k) { h.style.removeProperty(k); }); }
    h.classList.toggle('hv-light', !!(on && light));
    if (was !== h.classList.contains('hemma-hv') + '|' + h.classList.contains('hv-light')) redrawCards();
  }
  // Artwork Color follows what is playing; a short pause keeps the color rather than flashing back to the default.
  function watch() {
    var want = cfg.on && (cfg.key === 'album' || document.documentElement.hasAttribute('data-hv-album-accent'));
    if (!want) { clearInterval(tick); tick = 0; if (album) { album = null; art = ''; paint(); } return; }
    if (tick) return;
    var step = function () {
      var a = window.hemmaNowArt ? window.hemmaNowArt() : '';
      if (a) artAt = Date.now();
      if (!a && album && Date.now() - artAt < 30000 && Date.now() > snapUntil) return;
      if (artKey(a) === artKey(art)) return;
      art = a;
      if (!a) { album = null; keep(); land(); return; }
      if (seen && artKey(a) === artKey(seen.a)) { album = seen.c; keep(); land(); return; }
      (window.hemmaAlbumColor ? window.hemmaAlbumColor(a) : Promise.resolve(null)).then(function (c) { if (art !== a) return; album = c; keep(); land(); });
    };
    stepNow = step;
    step();
    tick = setInterval(step, 4000);
  }
  // Fresh from a load or back after a while, the right color is put down at once; otherwise it eases over slowly.
  var seen = null, snapUntil = 0, stepNow = null, awayAt = 0;
  function land() {
    if (Date.now() < snapUntil) {
      paint('boot');
      requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.style.removeProperty('transition'); }); });
    } else paint('slow');
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { awayAt = Date.now(); return; }
    if (!awayAt || Date.now() - awayAt < 30000 || !cfg.on || !stepNow) return;
    seen = album && art ? { a: art, c: album } : seen;
    art = ''; album = null; snapUntil = Date.now() + 4000;
    stepNow();
  });
  var AKEY = 'hemma_hv_album';
  function artKey(u) { return String(u || '').replace(/([?&])token=[^&]*&?/, '$1').replace(/[?&]$/, ''); }
  window._hemmaArtKey = artKey;
  function keep() { try { if (album && art) localStorage.setItem(AKEY, JSON.stringify({ a: art, c: album })); else localStorage.removeItem(AKEY); } catch (e) {} }
  var bootOn = false;
  try { var saved = localStorage.getItem(KEY); if (saved) { var p = saved.split('|'); cfg = { on: true, dark: p[1] === 'd', white: p[1] === 'w', key: p[2] || '', rest: p[3] || '', pal: p[4] || '' }; apply(true, p[1] === 'l'); cur = 'boot'; bootOn = true; try { var last0 = JSON.parse(localStorage.getItem(AKEY) || 'null'); if (cfg.key === 'album' && last0 && last0.a && Array.isArray(last0.c)) { album = last0.c; art = last0.a; } } catch (e) {} try { paint('boot'); } catch (e) {} } } catch (e) {}
  try { if (document.documentElement.classList.contains('hemma-hv')) redrawCards(); } catch (e) {}
  try { var last = JSON.parse(localStorage.getItem(AKEY) || 'null'); if (last && last.a && Array.isArray(last.c)) seen = last; } catch (e) {}
  snapUntil = Date.now() + 4000;
  var booted = false;
  // Hemma's surfaces stop at its own dashboards: HA's pages keep opaque menus and cards.
  var HKEY = 'hemma_hv_paths', mine = {};
  try { mine = JSON.parse(localStorage.getItem(HKEY) || '{}') || {}; } catch (e) {}
  function seg() { try { return String(__loc.pathname.split('/')[1] || ''); } catch (e) { return ''; } }
  function scope() { try { var H = document.documentElement, was = H.classList.contains('hv-ha'); H.classList.toggle('hv-ha', !mine[seg()]); if (was !== H.classList.contains('hv-ha') && window._hemmaThemePing) setTimeout(function () { window._hemmaThemePing(0); }, 50); } catch (e) {} }
  try { window.addEventListener('location-changed', function () { setTimeout(scope, 0); }); window.addEventListener('popstate', scope); } catch (e) {}
  scope();
  var TW_KEY = 'hemma_tile_width';
  try { var twc = document.createElement('style'); twc.id = 'hemma-tile-width'; twc.textContent = '@media (hover:hover) and (pointer:fine){html.hemma-tw-wide{--hemma-entity-col-width-desktop:calc(clamp(290px, calc(var(--hemma-u, 10px) * 29), 319px) * 1.15)!important;--hemma-entity-height-desktop:clamp(160px, calc(22svh + (var(--hemma-u, 10px) - 10px) * 42), min(calc(clamp(290px, calc(var(--hemma-u, 10px) * 29), 319px) / var(--hemma-entity-aspect-desktop, 1.487)), 24svh))!important;}html.hemma-tw-xwide{--hemma-entity-col-width-desktop:calc(clamp(290px, calc(var(--hemma-u, 10px) * 29), 319px) * 1.3)!important;--hemma-entity-height-desktop:clamp(160px, calc(22svh + (var(--hemma-u, 10px) - 10px) * 42), min(calc(clamp(290px, calc(var(--hemma-u, 10px) * 29), 319px) / var(--hemma-entity-aspect-desktop, 1.487)), 24svh))!important;}}'; document.head.appendChild(twc); } catch (e) {}
  try { var tw0 = localStorage.getItem(TW_KEY); if (tw0) document.documentElement.classList.add('hemma-tw-' + tw0); } catch (e) {}
  window._hemmaTileWidth = function (v) {
    v = v === 'wide' || v === 'xwide' ? v : '';
    var hc = document.documentElement.classList;
    if (hc.contains('hemma-tw-wide') === (v === 'wide') && hc.contains('hemma-tw-xwide') === (v === 'xwide')) return;
    hc.toggle('hemma-tw-wide', v === 'wide'); hc.toggle('hemma-tw-xwide', v === 'xwide');
    try { if (v) localStorage.setItem(TW_KEY, v); else localStorage.removeItem(TW_KEY); } catch (e) {}
    var nav = document.querySelector('hemma-nav-bar');
    if (nav && nav._sortSoon) { nav._sortSig = null; nav._sortSoon(true); }
  };
  var PAL = { lagoon: ['9fdcd6', '3f9aa6', '7fc8e8', '1d4f6e'], sunset: ['f5cf8e', 'd98a74', 'e9a3a8', '6b3b5a'], orchard: ['d3e3a1', '86ab7c', 'eed98a', '3e5f4a'], mist: ['c9d4e2', '8696ab', 'b8b2d6', '3e4a5e'], ember: ['eebf94', 'c07b5c', 'e5b65f', '4f3027'], slate: ['c4c8cf', '7c838e', 'cdbfae', '30343c'], dune: ['ecd5b8', 'bf9a7e', 'e9bcb0', '5a4334'], harbor: ['c3d3df', '6a8ca3', '9fc6c8', '1f3a4f'] };
  function palSun() {
    var a = {};
    try { var hs = document.querySelector('home-assistant').hass, sun = hs && hs.states['sun.sun']; a = (sun && sun.attributes) || {}; } catch (e) {}
    var at = function (k, f) { var t = a[k] ? new Date(a[k]) : null; return t && !isNaN(t) ? t.getHours() + t.getMinutes() / 60 : f; };
    return { D: at('next_dawn', 6), R: at('next_rising', 6.5), N: at('next_noon', 12.5), S: at('next_setting', 18.5), K: at('next_dusk', 19) };
  }
  var DYN = { predawn: ['5b668b', '39446b', '646289', '181d30'], dawn: ['919dbe', '5d6b94', 'a8a0bd', '272f49'], sunrise: ['bfcbdc', '8294b0', 'd3c6c6', '34405a'], morning: ['ece4e2', 'bfaeb2', 'f2d6c6', '48404c'], midday: ['f4e3c6', 'd5b289', 'edcfa6', '634a37'], afternoon: ['eed8bd', 'd1a585', 'e3be9e', '5e4336'], golden: ['e9c4a6', 'bb8c75', 'deaa96', '4d373b'], sunset: ['d7a3a4', '976b86', 'c699a8', '3a2a45'], dusk: ['9894b4', '5e5e89', 'a08eac', '242540'], evening: ['6b789e', '3c476e', '78779d', '161e35'], night: ['414f74', '263156', '4a4b74', '0f1426'] };
  function palDynamic(when) {
    var s = palSun(), A = [['predawn', s.D - 0.75], ['dawn', s.D + 0.2], ['sunrise', s.R + 0.9], ['morning', (s.R + s.N) / 2], ['midday', s.N], ['afternoon', (s.N + s.S) / 2], ['golden', s.S - 1.1], ['sunset', s.S - 0.15], ['dusk', s.K + 0.3], ['evening', s.K + 1.6], ['night', Math.min(s.K + 3.2, 23.6)]], n = A.length;
    for (var i = 1; i < n; i++) A[i][1] = Math.max(A[i][1], A[i - 1][1] + 0.4);
    var d = when || new Date(), t = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    if (t < A[0][1]) t += 24;
    var at = 0;
    for (i = 0; i < n; i++) if (A[i][1] <= t) at = i;
    var nx = (at + 1) % n, t0 = A[at][1], t1 = at + 1 < n ? A[at + 1][1] : A[0][1] + 24, k = Math.max(0, Math.min(1, (t - t0) / Math.max(0.01, t1 - t0)));
    k = k * k * (3 - 2 * k);
    var x = DYN[A[at][0]], y = DYN[A[nx][0]];
    return { cols: x.map(function (c, j) { return okMix(rgbHex(c), rgbHex(y[j]), 1 - k); }), name: k > 0.5 ? A[nx][0] : A[at][0] };
  }
  function palGet(name, mode, when) {
    if (!name || (name !== 'dynamic' && !PAL[name])) return null;
    var cols = name === 'dynamic' ? palDynamic(when).cols : PAL[name].map(rgbHex), K = [12, 12, 16], cream = [251, 248, 243];
    var dk = name === 'dynamic' ? palGet.dyn : palGet.fix, w = mode === 'd' ? [[dk[0], K], [dk[1], K], [dk[2], K], [dk[3], [8, 8, 10]]] : mode === 'l' ? [[palGet.lw[0], cream], [palGet.lw[1], cream], [palGet.lw[2], cream], [palGet.lw[3], cream]] : null;
    if (mode === 'd' && name === 'dynamic') cols = palInk(cols);
    if (w) cols = cols.map(function (c, j) { return okMix(c, w[j][1], w[j][0]); });
    if (mode === 'w') cols = palInk(cols);
    if (mode === 'wd') cols = wdLift(cols);
    var css = function (c) { return 'rgb(' + c.map(function (v) { return Math.round(Math.max(0, Math.min(255, v))); }).join(',') + ')'; };
    return { a: css(cols[0]), b: css(cols[1]), c: css(cols[2]), d: css(cols[3]), base: cols[1].map(Math.round), top: cols[0].map(Math.round) };
  }
  palGet.dyn = [1, 1, 1, 1]; palGet.lw = [0.45, 0.52, 0.45, 0.68]; palGet.fix = [0.62, 0.48, 0.6, 0.34];
  var WDF = [0.82, 0.74, 0.8, 0.66];
  function okFloor(c, minL) { var L = oklch(c)[0]; return L >= minL ? c : okMix(c, [255, 255, 255], (1 - minL) / (1 - L)); }
  function wdLift(cols) { var F = (window._hemmaPal && window._hemmaPal.wdFloor) || WDF; return cols.map(function (c, j) { return okFloor(c, F[j]); }); }
  function palInk(cols) { var L = [0.72, 0.6, 0.7, 1]; return cols.map(function (c, j) { return okCap(c, L[j], 1.15); }); }
  var shapeL = {};
  function palShape(P, mode) {
    if (!P) return P;
    var key = mode || 'w', T = shapeL[key];
    if (!T) {
      var R = palGet('mist', mode);
      T = shapeL[key] = ['a', 'b', 'c', 'd'].map(function (k) { return oklch(cssRgb(R[k]))[0]; });
    }
    var out = {}, css = function (c) { return 'rgb(' + c.join(',') + ')'; };
    ['a', 'b', 'c', 'd'].forEach(function (k, j) { out[k] = css(okSetL(cssRgb(P[k]), T[j])); });
    out.base = cssRgb(out.b); out.top = cssRgb(out.a);
    return out;
  }
  function cssRgb(s) { var m = /rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(s || ''); return m ? [+m[1], +m[2], +m[3]] : [0, 0, 0]; }
  function palDerive(A, mode) {
    var W = [255, 255, 255], C = [251, 248, 243];
    var cols = mode === 'd' ? [okMix(A, W, 0.76), A, okMix(A, [233, 201, 168], 0.86), okMix(A, [0, 0, 0], 0.8)] : mode === 'l' ? [okMix(A, C, 0.4), A, okMix(A, C, 0.6), okMix(A, [58, 53, 48], 0.9)] : [okMix(A, W, 0.6), A, okMix(A, [242, 220, 203], 0.78), okMix(A, [0, 0, 0], 0.84)];
    if (mode === 'd') cols = cols.map(function (c, j) { return okMix(c, [12, 12, 16], [0.74, 0.7, 0.74, 0.62][j]); });
    if (mode === 'w') cols = palInk(cols);
    if (mode === 'wd') cols = wdLift(cols);
    var css = function (c) { return 'rgb(' + c.map(function (v) { return Math.round(Math.max(0, Math.min(255, v))); }).join(',') + ')'; };
    return palShape({ a: css(cols[0]), b: css(cols[1]), c: css(cols[2]), d: css(cols[3]) }, mode);
  }
  window._hemmaPal = { names: Object.keys(PAL), get: palGet, derive: palDerive, shape: palShape, dynamic: palDynamic, phases: DYN, colors: PAL, floor: okFloor, wdFloor: WDF };
  setInterval(function () { if (cfg && cfg.on && (cfg.pal === 'dynamic' || (cfg.key === 'album' ? cfg.rest : cfg.key) === 'dynamic')) { try { paint(); } catch (e) {} } window.dispatchEvent(new Event('hemma-dyn-tick')); }, 60000);
  window._hemmaHV = {
    // Called from hemma_room on every render, so a Studio change or a day/night flip lands at once.
    set: function (style, dark, key, rest, text, backdrop, glassText, pal) {
      if (!mine[seg()]) { mine[seg()] = 1; try { localStorage.setItem(HKEY, JSON.stringify(mine)); } catch (e) {} }
      scope();
      var on = style === 'homeview';
      cfg = { on: on, dark: !!dark, white: text === 'white', key: key || '', rest: rest || '', pal: on && backdrop === 'gradient' && pal && (pal === 'dynamic' || PAL[pal]) ? pal : '' };
      var hc = document.documentElement.classList;
      hc.toggle('hv-bd-gradient', on && backdrop === 'gradient');
      if (on) document.documentElement.dataset.hemmaPalHv = cfg.pal || ''; else delete document.documentElement.dataset.hemmaPalHv;
      hc.toggle('hv-bd-color', on && backdrop === 'color');
      if (on) backdropRoot();
      var m = dark ? 'd' : cfg.white ? 'w' : 'l';
      var sig = on ? 'hv|' + m + '|' + cfg.key + '|' + cfg.rest + '|' + cfg.pal : '';
      if (sig !== cur) {
        if (on && cur.indexOf('hv|') !== 0) { snapUntil = Date.now() + 4000; if (album && art) seen = { a: art, c: album }; art = ''; var a0 = cfg.key === 'album' && window.hemmaNowArt ? window.hemmaNowArt() : '', c0 = a0 && window.hemmaAlbumColorNow ? window.hemmaAlbumColorNow(a0) : null; if (c0) { art = a0; album = c0; artAt = Date.now(); keep(); } }
        cur = sig;
        apply(on, m === 'l');
        try { if (on) localStorage.setItem(KEY, 'hv|' + m + '|' + cfg.key + '|' + cfg.rest + '|' + cfg.pal); else localStorage.removeItem(KEY); } catch (e) {}
      }
      // Cards drawn in the style guessed at boot keep their templates until something changes, so a wrong guess redraws them in place.
      if (!booted && on !== bootOn) [0, 600, 2000].forEach(function (ms) { setTimeout(redrawForScheme, ms); });
      if (!booted) {
        booted = true;
        // A reload lands on the color it left with instead of easing in from the default again.
        var h = document.documentElement;
        paint('boot');
        getComputedStyle(h).getPropertyValue('--hv-bg');
        requestAnimationFrame(function () { requestAnimationFrame(function () { h.style.removeProperty('transition'); }); });
      } else paint(Date.now() < snapUntil ? 'boot' : undefined);
      watch();
      if (stepNow && Date.now() < snapUntil) stepNow();
      setTimeout(uncover, 0);
      return sig;
    },
    albumBg: function (cover, k, dark) { var h = String(this.color(k, dark) || ''); if (!cover || !/^[0-9a-f]{6}$/i.test(h)) return null; return tint(cover, rgbHex(h), dark); },
    color: function (k, dark) { return dark ? (NIGHTS[k] || NIGHT) : cfg.white ? (DEEP[k] || DEEP.gray) : (TINT[k] || TINT.gray); },
    palette: function () { return { light: Object.assign({}, TINT), dark: Object.assign({}, NIGHTS) }; },
    key: function () { return cfg && cfg.on ? ((cfg.key === 'album' ? cfg.rest : cfg.key) || 'gray') : null; },
    poke: function () { watch(); },
    on: function () { return document.documentElement.classList.contains('hemma-hv'); }
  };
  // A card that drew before this script arrived left its style here; nothing else would apply it until that card drew again.
  if (window._hemmaHVPending) { try { window._hemmaHV.set.apply(window._hemmaHV, window._hemmaHVPending); } catch (e) {} window._hemmaHVPending = null; }
})();


// Apps installed from HA's store ask for a restart through Repairs, from 2027.1 through the system state; never on the update entity.
(function () {
  var owed = [], fixes = [], waits = [], names = {}, busy = false, at = 0, subbed = false, conn = null;
  var hass = function () { var h = document.querySelector('home-assistant'); return (h && h.hass) || null; };
  function tell() {
    var next = fixes.concat(waits.filter(function (d) { return !fixes.some(function (f) { return f.domain === d; }); }).map(function (d) { return { id: 'state:' + d, domain: d, name: names[d] }; }));
    if (JSON.stringify(next) === JSON.stringify(owed)) return;
    owed = next;
    window.dispatchEvent(new CustomEvent('hemma-restart-owed'));
  }
  function watch(h) {
    if (conn === h.connection || typeof h.connection.subscribeMessage !== 'function') return;
    conn = h.connection;
    var turn = 0;
    Promise.resolve(conn.subscribeMessage(function (s) {
      var mine = ++turn, list = s && s.home_assistant_restart_required && !s.home_assistant_restart_dismissed ? s.home_assistant_restart_sources || [] : [];
      Promise.all(list.map(function (d) {
        if (names[d]) return null;
        return h.connection.sendMessagePromise({ type: 'manifest/get', integration: d }).then(function (m) { names[d] = (m && m.name) || ''; }, function () {}).then(function () {
          if (!names[d]) names[d] = String(d).split('_').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
        });
      })).then(function () { if (mine === turn) { waits = list; tell(); } });
    }, { type: 'subscribe_system_state' })).catch(function () {});
  }
  function load() {
    var h = hass();
    if (!h || !h.connection || busy || !(h.user && h.user.is_admin)) return;
    watch(h);
    busy = true; at = Date.now();
    h.connection.sendMessagePromise({ type: 'repairs/list_issues' }).then(function (r) {
      fixes = ((r && r.issues) || []).filter(function (i) { return !i.ignored && i.translation_key === 'restart_required'; })
        .map(function (i) { return { id: i.issue_id, domain: i.issue_domain || '', name: (i.translation_placeholders || {}).name || i.issue_domain || i.domain }; });
      tell();
    }, function () {}).then(function () { busy = false; });
    if (!subbed) { subbed = true; try { h.connection.subscribeEvents(function () { setTimeout(load, 300); if (window._hemmaRepairs) setTimeout(window._hemmaRepairs.load, 300); }, 'repairs_issue_registry_updated').catch(function () { subbed = false; }); } catch (e) { subbed = false; } }
  }
  window.hemmaRestartOwed = function () { if (Date.now() - at > 60000) load(); return owed; };
})();

// ── Number and money formatting ──────────────────────────────────────────────
(function () {
  var hassNow = function () {
    var h = document.querySelector('home-assistant');
    return (h && h.hass) || null;
  };
  var LOCALES = {
    comma_decimal: ['en-US', 'en'], decimal_comma: ['de', 'es', 'it'],
    space_comma: ['fr', 'sv', 'cs'], quote_decimal: ['de-CH'],
  };
  var cache = {};
  var formatter = function (min, max, cur) {
    var hass = hassNow();
    var nf = (hass && hass.locale && hass.locale.number_format) || 'language';
    var lang = (hass && (hass.locale && hass.locale.language || hass.language)) || 'en';
    var key = nf + '|' + lang + '|' + min + '|' + max + '|' + (cur || '');
    if (cache[key]) return cache[key];
    var locale = nf === 'language' ? lang : nf === 'system' ? undefined
      : nf === 'none' ? 'en-US' : (LOCALES[nf] || lang);
    var opts = { minimumFractionDigits: min, maximumFractionDigits: max };
    if (nf === 'none') opts.useGrouping = false;
    if (cur) { opts.style = 'currency'; opts.currency = cur; }
    var f;
    try { f = new Intl.NumberFormat(locale, opts); } catch (e) { f = null; }
    return (cache[key] = f);
  };
  window.hemmaNum = function (v, min, max) {
    var n = Number(v);
    if (v === null || v === undefined || v === '' || !isFinite(n)) return '—';
    var lo = min == null ? 0 : min, hi = max == null ? Math.max(lo, 2) : max;
    var f = formatter(lo, hi, null);
    return f ? f.format(n) : n.toFixed(hi);
  };
  window.hemmaCurrency = function (unit) {
    var u = String(unit || '').trim();
    if (/^[A-Z]{3}$/.test(u)) return u;
    var hass = hassNow();
    var c = hass && hass.config && hass.config.currency;
    return c ? String(c).toUpperCase() : '';
  };
  window.hemmaMoney = function (v, unit, digits) {
    var n = Number(v);
    if (v === null || v === undefined || v === '' || !isFinite(n)) return '—';
    var d = digits == null ? (Math.abs(n) >= 100 ? 0 : 2) : digits;
    var cur = window.hemmaCurrency(unit);
    var f = cur ? formatter(d, d, cur) : null;
    if (f) return f.format(n);
    var u = String(unit || '').trim();
    return (window.hemmaNum(n, d, d) + (u ? ' ' + u : '')).trim();
  };
  // style 'short' is the top bar ("Tue Sep 29"), 'long' sits above the room name ("Tuesday, September 29").
  // Moved dashboards open the new one; ?old reaches the old one for the rest of the tab's session.
  if (!window._hemmaOldDash) {
    window._hemmaOldDash = true;
    var oldGo = function () {
      try {
        if (window.top !== window) return false;
        var h = document.querySelector('home-assistant'), hs = h && h.hass;
        if (!hs || !hs.panels) return false;
        var p = hs.panels.hemma, c = p && p.config && p.config.hemma;
        if (!c || !c.migrated) return true;
        var seg = __loc.pathname.split('/')[1];
        if (!seg || (seg !== c.dash && seg !== c.mobile)) return true;
        if (/[?&]old(=|&|$)/.test(location.search)) { sessionStorage.setItem('hemma_old', seg); return true; }
        if (sessionStorage.getItem('hemma_old') === seg) return true;
        history.replaceState(null, '', '/hemma/home');
        window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: true } }));
      } catch (e) {}
      return true;
    };
    var oldTry = function (n) { if (!oldGo() && n > 0) setTimeout(function () { oldTry(n - 1); }, 250); };
    var oldBoot = Date.now();
    var oldAllow = function () {
      try {
        var h = document.querySelector('home-assistant'), hs = h && h.hass, p = hs && hs.panels && hs.panels.hemma, c = p && p.config && p.config.hemma;
        var seg = __loc.pathname.split('/')[1];
        if (c && c.migrated && seg && (seg === c.dash || seg === c.mobile)) sessionStorage.setItem('hemma_old', seg);
      } catch (e) {}
    };
    // Without button-card a dashboard built from Hemma's old cards is only a "Configuration error", so Home opens in its place.
    var notOurs = {};
    var rescue = function (n) {
      try {
        if (window.top !== window || customElements.get('button-card')) return;
        var h = document.querySelector('home-assistant'), hs = h && h.hass;
        if (!hs || !hs.panels || !hs.callWS) { if (n > 0) setTimeout(function () { rescue(n - 1); }, 250); return; }
        var seg = __loc.pathname.split('/')[1], p = hs.panels[seg];
        if (!hs.panels.hemma || !p || p.component_name !== 'lovelace' || seg === 'lovelace' || notOurs[seg]) return;
        Promise.all([hs.callWS({ type: 'lovelace/config', url_path: seg }), hs.callWS({ type: 'lovelace/resources' })]).then(function (r) {
          var ours = Object.keys((r[0] || {}).button_card_templates || {}).some(function (k) { return k.indexOf('hemma_') === 0; }) && JSON.stringify(r[0].views || []).indexOf('custom:button-card') >= 0;
          if (!ours) { notOurs[seg] = 1; return; }
          if ((r[1] || []).some(function (x) { return /button-card/.test(x.url || ''); })) return;
          setTimeout(function () {
            if (customElements.get('button-card') || __loc.pathname.split('/')[1] !== seg) return;
            history.replaceState(null, '', '/hemma/home');
            window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: true } }));
          }, 1500);
        }).catch(function () {});
      } catch (e) {}
    };
    rescue(40);
    window.addEventListener('location-changed', function () { setTimeout(function () { rescue(0); }, 0); });
    window.addEventListener('location-changed', function () { var fresh = Date.now() - oldBoot < 5000; setTimeout(function () { if (fresh) oldTry(8); else oldAllow(); }, 0); });
    oldTry(40);
  }
  window.hemmaDate = function (hass, style, when) {
    var h = hass || hassNow() || {};
    var loc = h.locale || {};
    var lang = loc.language || h.language || 'en';
    var long = style === 'long';
    var opts = long ? { weekday: 'long', month: 'long', day: 'numeric' }
      : { weekday: 'short', month: 'short', day: 'numeric' };
    if (loc.time_zone === 'server' && h.config && h.config.time_zone) opts.timeZone = h.config.time_zone;
    var d = when || new Date();
    var df = loc.date_format || 'language';
    var out = '';
    try {
      if (df === 'DMY' || df === 'MDY' || df === 'YMD') {
        var parts = window.hemmaDTF(lang, opts).formatToParts(d);
        var pick = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ''; };
        out = df === 'DMY' ? pick('weekday') + ' ' + pick('day') + ' ' + pick('month')
          : pick('weekday') + ' ' + pick('month') + ' ' + pick('day');
      } else {
        out = window.hemmaDTF(df === 'system' ? undefined : lang, opts).format(d);
      }
    } catch (e) { return ''; }
    if (!long) out = out.replace(/,/g, '');
    return out.replace(/\s+/g, ' ').trim();
  };
  window.hemmaCurrencySymbol = function (unit) {
    var cur = window.hemmaCurrency(unit);
    var f = cur ? formatter(0, 0, cur) : null;
    var part = f && f.formatToParts ? f.formatToParts(1).filter(function (x) { return x.type === 'currency'; })[0] : null;
    return part ? part.value : (String(unit || '').trim() || '$');
  };
})();

(function () {
  var _hemmaT = function (k, en, v) {
    if (typeof window._hemmaT === 'function') return window._hemmaT(k, en, v);
    var s = String(en);
    if (v) for (var p in v) s = s.split('{' + p + '}').join(String(v[p]));
    return s;
  };
  // Reads through button-card's `states` so the title re-renders with the clock and the person.
  // One weather line for Minimal's headers: temperature, condition, today's high and low (fetched every half hour) and the icon file.
  var WXC = {};
  var WXF = { sunny: 'clear-day', 'clear-night': 'clear-night', partlycloudy: 'partly-cloudy-day', cloudy: 'cloudy', overcast: 'cloudy', rainy: 'rain', pouring: 'rain-heavy', snowy: 'snow', 'snowy-rainy': 'weather-mixed', hail: 'rain-heavy', lightning: 'thunder', 'lightning-rainy': 'lightning-rainy', fog: 'fog', windy: 'wind', 'windy-variant': 'wind', exceptional: 'weather-mixed' };
  var WXI = {};
  window.hemmaWxFit = function (img, ref) {
    var src = img && (img.currentSrc || img.src);
    if (!src || !ref || !ref.nodeType) return;
    var go = function (q) {
      if (!q || !img.isConnected || !ref.isConnected) return;
      var cs = getComputedStyle(ref), c = document.createElement('canvas').getContext('2d');
      c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var m = c.measureText('0'), asc = m.fontBoundingBoxAscent, capA = m.actualBoundingBoxAscent;
      if (!asc || !capA) return;
      var g = document.createRange();
      g.selectNodeContents(ref);
      var base = g.getBoundingClientRect().top + asc, h = capA / q.h;
      img.style.height = h.toFixed(1) + 'px';
      img.style.width = (h * q.ar).toFixed(1) + 'px';
      img.style.objectFit = 'contain';
      img.style.transform = 'none';
      var r = img.getBoundingClientRect(), inkTop = r.top + q.y * h;
      img.style.transform = 'translateY(' + (base - capA - inkTop).toFixed(1) + 'px)';
    };
    if (!WXI[src]) WXI[src] = new Promise(function (res) {
      var im = new Image();
      im.onerror = function () { res(null); };
      im.onload = function () {
        try {
          var W = 160, ar = (im.naturalWidth || 1) / (im.naturalHeight || 1), H = Math.round(W / ar), cv = document.createElement('canvas');
          cv.width = W; cv.height = H;
          var x = cv.getContext('2d');
          x.drawImage(im, 0, 0, W, H);
          var d = x.getImageData(0, 0, W, H).data, y0 = H, y1 = -1;
          for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) if (d[(yy * W + xx) * 4 + 3] > 30) { if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
          res(y1 < 0 ? null : { y: y0 / H, h: (y1 - y0 + 1) / H, ar: ar });
        } catch (e) { res(null); }
      };
      im.src = src;
    });
    WXI[src].then(function (q) { requestAnimationFrame(function () { go(q); }); });
  };
  window.hemmaWxLine = function (hass, wid, tid) {
    var S = (hass && hass.states) || {}, w = wid && S[wid];
    if (!w) return null;
    var t = tid && S[tid] ? Number(S[tid].state) : NaN;
    if (!isFinite(t)) t = Number((w.attributes || {}).temperature);
    if (!isFinite(t)) return null;
    var c = WXC[wid];
    if (hass.connection && (!c || Date.now() - c.at > 1800000)) {
      var next = WXC[wid] = { at: Date.now(), d: c ? c.d : null };
      hass.connection.sendMessagePromise({ type: 'call_service', domain: 'weather', service: 'get_forecasts', service_data: { type: 'daily' }, target: { entity_id: wid }, return_response: true })
        .then(function (r) { var f = (((r && r.response) || {})[wid] || {}).forecast; next.d = f && f[0]; window.dispatchEvent(new Event('hemma-wx-fc')); }).catch(function () {});
      c = next;
    }
    var d = c && c.d, cond = w.state;
    try { if (hass.formatEntityState) cond = hass.formatEntityState(w); } catch (e) {}
    return { t: Math.round(t), state: w.state, cond: cond, file: WXF[w.state] || '',
      hl: d && d.temperature != null ? 'H:' + Math.round(d.temperature) + '\u00b0 L:' + Math.round(d.templow != null ? d.templow : d.temperature) + '\u00b0' : '' };
  };
  window.hemmaGreeting = function (hass, states, variables) {
    return String(greeting(hass, states, variables)).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  };
  var greeting = function (hass, states, variables) {
    var h = hass || {};
    var st = states || h.states || {};
    var all = h.states || {};
    void st[(variables && variables.time_entity) || 'sensor.time'];
    var uid = h.user && h.user.id;
    var pid = uid ? Object.keys(all).filter(function (id) {
      return id.indexOf('person.') === 0 && all[id].attributes && all[id].attributes.user_id === uid;
    })[0] : null;
    var person = pid ? st[pid] : null;
    var name = person ? String(person.attributes.friendly_name || '').trim().split(/\s+/)[0] : '';
    var v = name ? { name: name } : null;
    var lc = person && Date.parse(person.last_changed);
    var up = all['sensor.uptime'] && Date.parse(all['sensor.uptime'].state), sun = all['sun.sun'] && Date.parse(all['sun.sun'].last_changed);
    var boot = isFinite(up) ? up : isFinite(sun) ? sun : NaN;
    var arrived = person && person.state === 'home' && isFinite(lc)
      && Date.now() - lc < 10 * 60 * 1000 && !(isFinite(boot) && Math.abs(lc - boot) < 2 * 60 * 1000);
    if (arrived) return name ? _hemmaT('greeting.welcome_name', 'Welcome home, {name}', v) : _hemmaT('greeting.welcome', 'Welcome home');
    var hour = new Date().getHours();
    try {
      var loc = h.locale || {};
      if (loc.time_zone === 'server' && h.config && h.config.time_zone) {
        hour = Number(window.hemmaDTF('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: h.config.time_zone }).format(new Date())) % 24;
      }
    } catch (e) { /* keep the device hour */ }
    if (hour >= 5 && hour < 12) return name ? _hemmaT('greeting.morning_name', 'Good morning, {name}', v) : _hemmaT('greeting.morning', 'Good morning');
    if (hour >= 12 && hour < 17) return name ? _hemmaT('greeting.afternoon_name', 'Good afternoon, {name}', v) : _hemmaT('greeting.afternoon', 'Good afternoon');
    return name ? _hemmaT('greeting.evening_name', 'Good evening, {name}', v) : _hemmaT('greeting.evening', 'Good evening');
  };
})();

// ── Now Playing collector ────────────────────────────────────────────────────
(function () {
  // The table may load before or after this file, so look it up per call.
  var _hemmaT = function (k, en, v) {
    if (typeof window._hemmaT === 'function') return window._hemmaT(k, en, v);
    var s = String(en);
    if (v) for (var p in v) s = s.split('{' + p + '}').join(String(v[p]));
    return s;
  };
  var _hemmaL = function (k, en) {
    var h = document.querySelector('home-assistant');
    var v = h && h.hass && h.hass.localize && h.hass.localize(k);
    return (v && v !== k) ? v : en;
  };
  if (!window.HEMMA_ACTIVE_STATES) {
    window.HEMMA_ACTIVE_STATES = new Set([
      'on', 'open', 'opening', 'playing', 'unlocked', 'unlocking',
      'cleaning', 'returning', 'cool', 'heat', 'washing', 'rinsing',
      'spinning', 'drying', 'running', 'active', 'problem',
    ]);
  }

  if (!window.HEMMA_TEMPLATE_SIZES) {
    window.HEMMA_TEMPLATE_SIZES = {};
  }

  // A card can render before its variables resolve, so the weather entity is
  // remembered - but per dashboard, and never on a Hemma-managed one, where
  // the config is the whole truth. The unscoped key this replaces was shared
  // by every dashboard, so a second dashboard with no weather inherited the
  // first one's sensors.
  var wxDash = function () {
    return (__loc.pathname || '').split('/').filter(Boolean)[0] || '';
  };
  // Read from the raw states: button-card's proxy would subscribe the card to every entity.
  const roomSensorsMemo = new Map();
  let roomSensorsFor = null;
  // A name in another script keeps all its letters: "卧室1" and "书房1" are two rooms, not both "1".
  window.hemmaRoomKey = (name) => {
    const s = String(name || '').trim().toLowerCase();
    return 'room_' + ((/(?!\p{Script=Latin})\p{L}/u.test(s) ? '' : s.replace(/[^a-z0-9]+/g, '')) || s.replace(/[^\p{L}\p{N}]+/gu, ''));
  };
  window.hemmaRoomSensors = function (hass, key, chips) {
    const ents = (hass && hass.entities) || {};
    if (roomSensorsFor !== ents) { roomSensorsMemo.clear(); roomSensorsFor = ents; }
    const c = (chips && chips[key]) || {};
    const ha = document.querySelector('home-assistant');
    const S = (ha && ha.hass && ha.hass.states) || {};
    const live = (id) => (id && (S[id] || ents[id]) ? id : '');
    const memoKey = [key, live(c.motion_entity), live(c.occupancy_entity), live(c.motion_badge_entity)].join('|');
    if (roomSensorsMemo.has(memoKey)) return roomSensorsMemo.get(memoKey);
    const cls = (id) => ((S[id] || {}).attributes || {}).device_class;
    const slug = (t) => { const s = String(t || '').trim().toLowerCase(); return s.replace(/[^a-z0-9]+/g, '') || s.replace(/[^\p{L}\p{N}]+/gu, ''); };
    const want = String(key || '').replace(/^room_/, '');
    const areas = (hass && hass.areas) || {};
    const devs = (hass && hass.devices) || {};
    const named = (f) => Object.keys(areas).filter((a) => f((areas[a] || {}).name) === want);
    const exact = named((x) => window.hemmaRoomKey(x).slice(5));
    const aids = new Set(exact.length ? exact : named(slug));
    const cams = new Set(Object.keys(ents).filter((id) => id.indexOf('camera.') === 0).map((id) => (ents[id] || {}).device_id).filter(Boolean));
    const isCam = (id) => cams.has((ents[id] || {}).device_id);
    const own = (ok) => Object.keys(ents).filter((id) => {
      if (id.indexOf('binary_sensor.') !== 0 && id.indexOf('event.') !== 0) return false;
      const e = ents[id] || {};
      if (!S[id] || e.hidden || e.hidden_by || e.disabled_by || !ok(id)) return false;
      return aids.has(e.area_id || (devs[e.device_id] || {}).area_id);
    }).sort();
    const set = live(c.motion_entity);
    const motion = live(c.motion_badge_entity) ? [c.motion_badge_entity] : set && isCam(set) ? [set] : own((id) => isCam(id) && cls(id) === 'motion');
    const occ = own((id) => !isCam(id) && id.indexOf('binary_sensor.') === 0 && ['occupancy', 'presence'].indexOf(cls(id)) >= 0);
    const occupancy = live(c.occupancy_entity) ? [c.occupancy_entity] : set && !isCam(set) ? [set]
      : occ.length ? occ : own((id) => !isCam(id) && id.indexOf('binary_sensor.') === 0 && cls(id) === 'motion');
    const out = { motion, occupancy };
    roomSensorsMemo.set(memoKey, out);
    return out;
  };
  window.hemmaNavMotion = function (states, key, own) {
    const mute = states['input_boolean.hemma_motion_badges'];
    if (mute && mute.state !== 'on') return false;
    if (own && states[own]) return states[own].state === 'on';
    const ha = document.querySelector('home-assistant');
    return window.hemmaRoomSensors(ha && ha.hass, key, null).occupancy.some((id) => states[id] && states[id].state === 'on');
  };
  // Ring's motion event can go quiet while the same device's last-activity sensor keeps the real time; the later one wins.
  const stampSibs = new Map();
  let stampFor = null;
  const eventStamp = (S, id) => {
    const s = S && S[id];
    let t = s ? Date.parse(s.state) : NaN;
    const ha = document.querySelector('home-assistant');
    const ents = (ha && ha.hass && ha.hass.entities) || {};
    if (stampFor !== ents) { stampSibs.clear(); stampFor = ents; }
    if (!stampSibs.has(id)) {
      const dev = (ents[id] || {}).device_id;
      stampSibs.set(id, dev ? Object.keys(ents).filter((x) => x.indexOf('sensor.') === 0
        && (ents[x] || {}).device_id === dev && /last_(motion|activity)/.test(x)) : []);
    }
    stampSibs.get(id).forEach((x) => {
      const v = Date.parse((S[x] || {}).state);
      if (Number.isFinite(v) && !(v <= t)) t = v;
    });
    return t;
  };
  // Detected or not: an event (a doorbell's motion) counts for a minute after it fires.
  window.hemmaSensorsOn = function (states, ids) {
    let seen = false;
    for (const id of ids || []) {
      const s = states && states[id];
      if (!s) continue;
      if (id.indexOf('event.') === 0) {
        const t = eventStamp(states, id);
        seen = true;
        if (Number.isFinite(t) && Date.now() - t < 60000) return true;
      } else if (s.state === 'on') return true;
      else if (s.state === 'off') seen = true;
    }
    return seen ? false : null;
  };
  // When a room's sensors last saw someone. A binary sensor's last_changed resets on every restart, so its time comes from history.
  const seenAt = {};
  const seenAsk = new Map();
  const seenEls = new Set();
  let seenTimer = 0;
  let seenTick = 0;
  const seenFetch = (hass) => {
    seenTimer = 0;
    const asks = new Map(seenAsk);
    seenAsk.clear();
    const ids = [...asks.keys()];
    const settle = (id, at) => { const s = hass.states[id]; seenAt[id] = { key: s && s.last_changed, at }; };
    Promise.resolve(hass.callWS({
      type: 'history/history_during_period',
      start_time: new Date(Date.now() - 7 * 864e5).toISOString(),
      entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false,
    })).then((res) => {
      ids.forEach((id) => {
        const list = (res && res[id]) || [];
        let at = null;
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i].s !== 'on') continue;
          const next = list[i + 1];
          at = next ? Math.round(Number(next.lc || next.lu) * 1000) : Date.now();
          break;
        }
        settle(id, at);
      });
    }).catch(() => { ids.forEach((id) => settle(id, null)); })
      .then(() => { asks.forEach((els) => els.forEach((el) => window.hemmaKick && window.hemmaKick(el))); });
  };
  window.hemmaLastSeen = function (hass, ids, el) {
    let best = null;
    let wait = false;
    for (const id of ids || []) {
      const s = hass && hass.states && hass.states[id];
      if (!s) continue;
      let t = null;
      if (id.indexOf('event.') === 0) t = eventStamp(hass.states, id);
      else if (s.state === 'on') t = Date.now();
      else if (s.state === 'off') {
        const c = seenAt[id];
        if (c && c.key === s.last_changed) t = c.at;
        else {
          wait = true;
          const set = seenAsk.get(id) || new Set();
          if (el) set.add(el);
          seenAsk.set(id, set);
        }
      }
      if (Number.isFinite(t) && (best == null || t > best)) best = t;
    }
    if (el) seenEls.add(el);
    // The text reads "5 minutes ago", so it is redrawn as the minutes pass.
    if (!seenTick) {
      seenTick = setInterval(() => {
        seenEls.forEach((x) => { if (!x.isConnected) seenEls.delete(x); else if (window.hemmaKick) window.hemmaKick(x); });
      }, 60000);
    }
    if (wait && !seenTimer && hass && hass.callWS) seenTimer = setTimeout(() => seenFetch(hass), 0);
    return wait ? undefined : best;
  };
  window.hemmaAgo = function (t) {
    const T = window._hemmaT || ((k, en, v) => String(en).split('{n}').join(v ? String(v.n) : ''));
    const m = Math.floor((Date.now() - t) / 60000);
    if (m < 1) return T('time.just_now_cap', 'Just now');
    if (m < 60) return m === 1 ? T('time.minute_ago', '{n} minute ago', { n: 1 }) : T('time.minutes_ago', '{n} minutes ago', { n: m });
    const h = Math.floor(m / 60);
    if (h < 24) return h === 1 ? T('time.hour_ago', '{n} hour ago', { n: 1 }) : T('time.hours_ago', '{n} hours ago', { n: h });
    const d = Math.floor(h / 24);
    return d === 1 ? T('time.day_ago', '{n} day ago', { n: 1 }) : T('time.days_ago', '{n} days ago', { n: d });
  };
  window.hemmaBatteryInfo = function (states, id) {
    var s = id && states && states[id];
    var lvl = s ? Math.round(Number(s.state)) : NaN;
    if (!Number.isFinite(lvl)) return null;
    var st = String((states[id.replace(/_battery_level$/, '_battery_state')] || {}).state || '').toLowerCase();
    var base = id.split('.')[1].replace(/_battery(_level)?$/, '');
    var plug = ['binary_sensor.' + base + '_charging', 'binary_sensor.' + base + '_battery_charging', 'binary_sensor.' + base + '_is_charging']
      .some(function (b) { return states[b] && states[b].state === 'on'; });
    return { pct: Math.max(0, Math.min(100, lvl)), charging: plug || (s.attributes && s.attributes.is_charging === true) || (st.indexOf('charging') >= 0 && st.indexOf('not') < 0) };
  };
  // The status bar's battery (hemmaBatterySvg) without its digits: the same solid body, the bolt cut out of its middle while charging.
  // The Now Playing tile's cover crossfades between tracks, as the screensaver's does: the old cover stays on top and fades once the new one has decoded.
  window.hemmaArtXfade = function (el, u, id) {
    var was = el._npArt;
    el._npArt = { u: u, id: id };
    if (!was || !was.u || !u || was.id === id || was.u === u || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = el.shadowRoot && el.shadowRoot.querySelector('.np-art-img');
    if (!box) return;
    box.querySelectorAll('i.np-xf').forEach(function (n) { n.remove(); });
    var o = document.createElement('i');
    o.className = 'np-xf';
    o.style.cssText = 'position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:center / cover no-repeat;background-image:url("' + String(was.u).replace(/"/g, '%22') + '")';
    box.appendChild(o);
    var go = function () {
      var a = o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' });
      a.finished.then(function () { o.remove(); }, function () { o.remove(); });
    };
    var im = new Image();
    im.onload = im.onerror = function () { requestAnimationFrame(go); };
    im.src = u;
  };
  window.hemmaMbps = function (st, v) {
    var n = parseFloat(v === undefined ? st && st.state : v);
    if (!isFinite(n)) return null;
    var m = /^([kmgt]?)(i?)(bits?|b)\s*(?:\/\s*s|ps)/i.exec(String((st.attributes || {}).unit_of_measurement || '').trim());
    return m ? n * Math.pow(m[2] ? 1024 : 1000, ' kmgt'.indexOf(m[1].toLowerCase() || ' ')) * (m[3] === 'B' ? 8 : 1) / 1e6 : n;
  };
  window.hemmaBatLow = function () {
    var n = Number(window.HEMMA_NOTIFY_BATTERY);
    return isFinite(n) && n > 0 ? n : 20;
  };
  // Someone at the door, not merely seen there: a camera named "Doorbell" puts that word in every one of its sensors.
  var RING_END = /(^|[._])(ding|doorbell|chime|ring|ringing|visitor|button|press|pressed)(_\d+)?$/;
  var RING_WORD = /doorbell|(^|[._])(ding|chime)([._]|$)/;
  var SEEN_WORD = /[._](motion|person|people|human|animal|pet|dog|cat|vehicle|car|package|parcel|face|sound|audio|baby|occupancy|presence|moving|movement|object|line|zone|intrusion|tamper|battery|charging|light|connected|connectivity|online|status|recording|privacy|bewegung|fahrzeug|tier|haustier|paket|gesicht|personne|mouvement|vehicule|colis|persona|movimiento|vehiculo|paquete|rorelse|fordon|djur)([._]|$)/;
  window.hemmaIsRing = function (id, dc) {
    id = String(id || '').toLowerCase();
    if (dc === 'doorbell') return true;
    if (dc && dc !== 'occupancy' && dc !== 'button') return false;
    return RING_END.test(id) || (RING_WORD.test(id) && !SEEN_WORD.test(id));
  };
  window.hemmaBatteryGlyph = function (pct, charging, low) {
    var p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    var fill = charging ? 'var(--hv-batt-chg, #34C759)' : (p <= (low || 20) ? '#FF3B30' : 'var(--hv-batt-fill, #fff)');
    var u = 'g' + p + (charging ? 'c' : '');
    var BOLT = 'M14.69 0.15 7.48 7.15H12.25L10.48 12.95 17.55 5.65H12.8z';
    var bolt = charging ? '<path d="' + BOLT + '" style="fill:none;stroke:var(--hv-batt-bolt-edge, rgba(0,0,0,0.55));stroke-width:1.35;stroke-linejoin:round"/>'
      + '<path d="' + BOLT + '" style="fill:var(--hv-batt-bolt, #fff);stroke:var(--hv-batt-bolt, #fff);stroke-width:0.35;stroke-linejoin:round"/>' : '';
    return '<svg viewBox="0 0 28.66 13" width="30.86" height="14" aria-hidden="true"><defs><clipPath id="hgc' + u + '"><rect width="25.6" height="13" rx="3.8"/></clipPath></defs>'
      + '<g clip-path="url(#hgc' + u + ')"><rect width="25.6" height="13" style="fill:var(--hv-batt-track, rgba(255,255,255,0.36))"/><rect width="' + (25.6 * p / 100).toFixed(2) + '" height="13" style="fill:' + fill + '"/>' + bolt + '</g>'
      + '<path d="M26.8 4.05a1.86 2.45 0 0 1 0 4.9z" style="fill:var(--hv-batt-track, rgba(255,255,255,0.4))"/></svg>';
  };
  window.hemmaBatterySvg = function (states, id) {
    var info = window.hemmaBatteryInfo(states, id);
    if (!info) return '';
    var pct = info.pct, charging = info.charging;
    var fill = charging ? '#34C759' : (pct <= 20 ? '#FF3B30' : 'var(--hv-sb-fill, #fff)');
    var w = (25.6 * pct / 100).toFixed(2);
    // As iOS draws it: the bolt is cut out of the body beside the digits, which move left to make room.
    var bolt = charging ? '<path d="M22.1 2.4 18.8 7.3h2.2l-.8 3.9 3.3-5.1h-2.2z" fill="#000"/>' : '';
    var vw = 28.66;
    var tx = charging ? (pct >= 100 ? 10 : 10.8) : 12.6;
    var fs = charging && pct >= 100 ? 9.4 : 11.4;
    var u = pct + (charging ? 'c' : '');
    return '<svg viewBox="0 0 ' + vw + ' 13" width="' + vw + '" height="13" aria-label="' + pct + '%">'
      + '<defs><clipPath id="hbc' + u + '"><rect x="0" y="0" width="25.6" height="13" rx="3.8"/></clipPath>'
      + '<mask id="hbm' + u + '"><rect width="36" height="13" fill="#fff"/>'
      + '<text x="' + tx + '" y="10.6" text-anchor="middle" font-size="' + fs + '" font-weight="700" letter-spacing="-0.3"'
      + ' font-family="-apple-system, SF Pro Rounded, system-ui, sans-serif" fill="#000">' + pct + '</text>' + bolt + '</mask></defs>'
      + '<g mask="url(#hbm' + u + ')" clip-path="url(#hbc' + u + ')">'
      + '<rect x="0" y="0" width="25.6" height="13" style="fill:var(--hv-sb-track, rgba(255,255,255,0.5))"/>'
      + '<rect x="0" y="0" width="' + w + '" height="13" style="fill:' + fill + '"/></g>'
      + '<path d="M26.8 4.05a1.86 2.45 0 0 1 0 4.9z" style="fill:var(--hv-sb-track, rgba(255,255,255,0.5))"/></svg>';
  };
  window.hemmaWx = function (variables, which) {
    var v = variables || {};
    var name = which === 'temp' ? 'weather_temp_sensor' : 'weather_entity';
    var val = v[name] || '';
    var key = 'hemma_' + name + ':' + wxDash();
    try {
      if (val) localStorage.setItem(key, val);
      else if (v.hemma_ui_managed) localStorage.removeItem(key);
    } catch (e) { /* private mode */ }
    if (val) return val;
    if (v.hemma_ui_managed) return '';
    try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
  };
  // Cards saved before the scoping still read the shared key, so it is cleared
  // on every load and the window cache is dropped whenever the dashboard changes.
  try {
    localStorage.removeItem('hemma_weather_entity');
    localStorage.removeItem('hemma_weather_temp_sensor');
  } catch (e) { /* private mode */ }
  setInterval(function () {
    var d = wxDash();
    if (window._hemmaWxDash === d) return;
    window._hemmaWxDash = d;
    window._hemmaWx = null;
    window._hemmaWxTemp = null;
    try {
      localStorage.removeItem('hemma_weather_entity');
      localStorage.removeItem('hemma_weather_temp_sensor');
    } catch (e) { /* private mode */ }
  }, 1000);

  window.HEMMA_DOMAIN_GLYPH = {
    light: 'light', switch: 'plug', input_boolean: 'plug',
    fan: 'fan', climate: 'thermostat', humidifier: 'humidifier',
    media_player: 'speaker', lock: 'lock-fill', cover: 'curtain-open',
    vacuum: 'vacuum', script: 'scenes', scene: 'scenes',
    automation: 'scenes', button: 'power_on', input_button: 'power_on',
    binary_sensor: 'person-walking-motion', remote: 'tv', water_heater: 'hot_water',
    valve: 'curtain-open', siren: 'person-walking-motion',
  };

  window.hemmaDomainGlyph = function (eid) {
    var dom = String(eid || '').split('.')[0];
    return window.HEMMA_DOMAIN_GLYPH[dom] || 'default';
  };

  window.HEMMA_MDI = {
    alert: 'mdi:alert', automation: 'mdi:robot', binary_sensor: 'mdi:radiobox-blank',
    button: 'mdi:gesture-tap-button', calendar: 'mdi:calendar', camera: 'mdi:video',
    climate: 'mdi:thermostat', cover: 'mdi:window-shutter', fan: 'mdi:fan',
    humidifier: 'mdi:air-humidifier', input_boolean: 'mdi:check-circle-outline',
    input_button: 'mdi:gesture-tap-button', input_number: 'mdi:ray-vertex',
    input_select: 'mdi:format-list-bulleted', input_text: 'mdi:form-textbox',
    lawn_mower: 'mdi:robot-mower', light: 'mdi:lightbulb', lock: 'mdi:lock',
    media_player: 'mdi:cast', number: 'mdi:ray-vertex', person: 'mdi:account',
    remote: 'mdi:remote', scene: 'mdi:palette', script: 'mdi:script-text',
    select: 'mdi:format-list-bulleted', sensor: 'mdi:eye', siren: 'mdi:bullhorn',
    switch: 'mdi:toggle-switch-variant', text: 'mdi:form-textbox',
    todo: 'mdi:clipboard-list', vacuum: 'mdi:robot-vacuum', valve: 'mdi:pipe-valve',
    water_heater: 'mdi:water-boiler',
  };

  function mdiDefault(states, eid) {
    var dom = String(eid || '').split('.')[0];
    var st = states && states[eid];
    var a = (st && st.attributes) || {};
    var on = st && st.state === 'on';
    var dc = a.device_class;

    if (dom === 'switch') {
      if (dc === 'outlet') return on ? 'mdi:power-plug' : 'mdi:power-plug-off';
      return on ? 'mdi:toggle-switch-variant' : 'mdi:toggle-switch-variant-off';
    }
    if (dom === 'input_boolean') {
      return on ? 'mdi:check-circle-outline' : 'mdi:close-circle-outline';
    }
    if (dom === 'automation') return on ? 'mdi:robot' : 'mdi:robot-off';
    if (dom === 'lock') {
      var ls = st && st.state;
      if (ls === 'unlocked') return 'mdi:lock-open';
      if (ls === 'jammed') return 'mdi:lock-alert';
      return 'mdi:lock';
    }
    if (dom === 'media_player') {
      if (dc === 'tv') return 'mdi:television';
      if (dc === 'speaker') return 'mdi:speaker';
      if (dc === 'receiver') return 'mdi:audio-video';
      return st && st.state === 'playing' ? 'mdi:cast-connected' : 'mdi:cast';
    }
    return window.HEMMA_MDI[dom] || 'mdi:bookmark';
  }

  window.HEMMA_ICON_TR = window.HEMMA_ICON_TR || {};
  var _trCards = [];
  var TR_KEY = 'hemma_icon_tr_v1';

  function trStore() {
    try { return JSON.parse(localStorage.getItem(TR_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }

  function trVersion(hass) {
    return (hass && hass.config && hass.config.version) || '';
  }

  function trLoad(hass, integration) {
    var all = trStore();
    var hit = all[integration];
    if (hit && hit.v === trVersion(hass)) return hit.icons;
    return undefined;
  }

  function trSave(hass, integration, icons) {
    try {
      var all = trStore();
      all[integration] = { v: trVersion(hass), icons: icons };
      localStorage.setItem(TR_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  function fetchIconTr(hass, integration) {
    if (window.HEMMA_ICON_TR[integration] !== undefined) return;
    window.HEMMA_ICON_TR[integration] = null;
    var send = hass.callWS
      ? function (m) { return hass.callWS(m); }
      : function (m) { return hass.connection.sendMessagePromise(m); };
    try {
      send({ type: 'frontend/get_icons', category: 'entity', integration: integration })
        .then(function (res) {
          var r = res && res.resources;
          var icons = (r && r[integration]) || null;
          window.HEMMA_ICON_TR[integration] = icons;
          if (icons) trSave(hass, integration, icons);
          _trCards.forEach(function (c) {
            try { if (c && c.requestUpdate) c.requestUpdate(); } catch (e) {}
          });
        }, function () {});
    } catch (e) {}
  }

  window.hemmaIconCardSeen = function (card) {
    if (card && _trCards.indexOf(card) === -1) _trCards.push(card);
  };

  window.hemmaEntityIcon = function (hass, states, eid) {
    if (!eid) return 'mdi:bookmark';
    var reg = hass && hass.entities && hass.entities[eid];
    if (reg && reg.icon) return reg.icon;

    if (hass && reg && reg.platform && reg.translation_key) {
      var tr = window.HEMMA_ICON_TR[reg.platform];
      if (tr === undefined) {
        var cached = trLoad(hass, reg.platform);
        if (cached) {
          tr = window.HEMMA_ICON_TR[reg.platform] = cached;
          // Refreshed in the background, in case the integration changed.
          setTimeout(function () {
            window.HEMMA_ICON_TR[reg.platform] = undefined;
            fetchIconTr(hass, reg.platform);
            if (!window.HEMMA_ICON_TR[reg.platform]) window.HEMMA_ICON_TR[reg.platform] = cached;
          }, 0);
        } else {
          fetchIconTr(hass, reg.platform);
        }
      }
      if (tr) {
        var dom = String(eid).split('.')[0];
        var node = tr[dom] && tr[dom][reg.translation_key];
        if (node) {
          var st = states && states[eid];
          var byState = node.state && st && node.state[st.state];
          if (byState) return byState;
          if (node.default) return node.default;
        }
      }
    }
    return mdiDefault(states, eid);
  };

  // Set outside the guard: a first-wins init would freeze this map at load.
  window.HEMMA_TEMPLATE_SIZES.hemma_entity_actions = 'large';

  // Works off the RAW config: both callers run before button-card merges templates.
  if (typeof window.hemmaCardSize !== 'function') {
    window.hemmaCardSize = function (cfg) {
      if (!cfg) return 'small';
      const direct = cfg.variables?.size;
      if (direct) return String(direct).toLowerCase() === 'large' ? 'large' : 'small';
      const tmpl = cfg.template;
      const list = Array.isArray(tmpl) ? tmpl : (tmpl ? [tmpl] : []);
      const sizes = window.HEMMA_TEMPLATE_SIZES || {};
      for (const t of list) {
        if (sizes[t] === 'large') return 'large';
      }
      return 'small';
    };
  }

  if (typeof window.hemmaStateFit !== 'function') {
    const emCache = new Map();
    let ctx = null;
    let fam = null;

    window.hemmaTextEm = function (text, weight) {
      const w = weight || 500;
      const key = w + '|' + text;
      const hit = emCache.get(key);
      if (hit !== undefined) return hit;
      if (!ctx) ctx = document.createElement('canvas').getContext('2d');
      if (!fam) {
        fam = getComputedStyle(document.documentElement)
          .getPropertyValue('--primary-font-family').trim() || 'system-ui, sans-serif';
      }
      // Measured at 100px and divided back down, so the result is a ratio.
      ctx.font = w + ' 100px ' + fam;
      // 2% slack for letter-spacing and sub-pixel rounding.
      const em = (ctx.measureText(String(text)).width / 100) * 1.02;
      emCache.set(key, em);
      return em;
    };

    window.hemmaStateFit = function (text, weight) {
      const t = text == null ? '' : String(text);
      if (!t) return '';
      const em = window.hemmaTextEm(t, weight);
      if (!(em > 0)) return t;
      const esc = t.replace(/[&<>"]/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
      ));
      return '<span style="display:inline-block;white-space:nowrap;font-size:min(1em,'
        + 'calc((100cqi - var(--hemma-tile-state-inset, 0px)) / ' + em.toFixed(3) + '))">'
        + esc + '</span>';
    };
  }

  if (typeof window.hemmaPsnStateTitle !== 'function') {
    const PSN_NOT_A_TITLE = new Set([
      'playing', 'paused', 'idle', 'on', 'off', 'home', 'away', 'online',
      'offline', 'standby', 'unavailable', 'unknown', 'none', 'null', '',
    ]);
    window.hemmaPsnStateTitle = (st) => !PSN_NOT_A_TITLE.has(String(st || '').trim());
  }

  if (typeof window.hemmaOptimistic !== 'function') {
    const PENDING = (window._hemmaIntent = window._hemmaIntent || {});
    const TTL = 1500;

    window.hemmaIntend = (key, value) => {
      PENDING[key] = { value: value, at: Date.now() };
    };

    window.hemmaKick = (el) => {
      if (!el) return;
      try {
        const h = el._hass || el.hass;
        if (h) el.hass = Object.assign({}, h);
        if (typeof el.requestUpdate === 'function') el.requestUpdate('_config', undefined);
      } catch (e) { /* the next state push will do it */ }
    };

    window.hemmaOptimistic = (key, state, actual) => {
      const p = PENDING[key];
      if (!p) return actual;
      const age = Date.now() - p.at;
      if (age > TTL) { delete PENDING[key]; return actual; }
      const changed = state && state.last_changed ? Date.parse(state.last_changed) : 0;
      if (changed && changed >= p.at) { delete PENDING[key]; return actual; }
      return p.value;
    };
  }

  if (!window.HEMMA_FILTER_CATEGORIES) {
    window.HEMMA_FILTER_CATEGORIES = {
      hemma_thermostat:    'climate',
      hemma_air_purifier:  'climate',
      hemma_cover:         'climate',
      hemma_fan:           'climate',
      hemma_humidifier:    'climate',
      hemma_light:         'lights',
      hemma_media:         'media',
      hemma_game:          'media',
      hemma_energy:        'energy',
      hemma_lock:          'security',
      hemma_camera:        'security',
      hemma_doorbell:      'security',   // deprecated alias for hemma_camera
      hemma_cameras:       'security',
      hemma_vacuum:        'unfiltered',
      hemma_plant:         'unfiltered',
      hemma_entity_actions: 'by_entity',
    };
  }
  window.hemmaRooms = (function () {
    const norm = (x) => String(x || '').trim().toLowerCase();
    const plain = (n) => (typeof n === 'string' && n.indexOf('[[[') < 0 ? n.trim() : '');
    let model = null, desk = null, asked = '', busy = null, subbed = false;
    const build = (cfg) => {
      const rooms = [], byKey = new Map();
      ((cfg && cfg.views) || []).forEach((v) => {
        const hero = (v.cards || []).find((c) => c && [].concat(c.template || []).indexOf('hemma_room') >= 0);
        if (!hero) return;
        const V = hero.variables || {}, home = v.path === 'home';
        rooms.push({ id: String(v.path || ''), home, name: home ? '' : plain(hero.name) || v.title || String(v.path || ''), lights: V.light_group_entity || null, V });
      });
      rooms.forEach((r) => { byKey.set(norm(r.id), r); if (r.name) byKey.set(norm(r.name), r); });
      const home = rooms.find((r) => r.home) || null;
      if (home) ['home', 'favorites', 'favourites'].forEach((k) => byKey.set(k, home));
      return { rooms, byKey, home };
    };
    const api = {
      set(cfg) { if (cfg && cfg.views) { desk = cfg; model = build(cfg); } return api; },
      ready() { return !!model; },
      rooms() { return model ? model.rooms : []; },
      room(q) { return model ? model.byKey.get(norm(q)) || null : null; },
      lightGroup(q) { const r = api.room(q); return r ? r.lights : undefined; },
      load(hass) {
        if (!hass || !hass.callWS) return Promise.resolve(api);
        const seg = String(__loc.pathname.split('/')[1] || ''), url = seg.replace(/[-_]mobile$/i, '');
        if (!url || url === 'hemma' || url === 'hemma-native' || url === 'hemma-studio') return Promise.resolve(api);
        if (!subbed && hass.connection && hass.connection.subscribeEvents) {
          subbed = true;
          hass.connection.subscribeEvents((ev) => { const u = ev && ev.data && ev.data.url_path; if (!u || u === asked) { asked = ''; busy = null; api.load(hass); } }, 'lovelace_updated').catch(() => { subbed = false; });
        }
        if (asked === url && (model || busy)) return busy || Promise.resolve(api);
        asked = url;
        busy = hass.callWS({ type: 'lovelace/config', url_path: url }).then((cfg) => { busy = null; return api.set(cfg); }, () => { busy = null; asked = ''; return api; });
        return busy;
      },
    };
    return api;
  })();

  // A light group tile with Show Each Light becomes one tile per member (room name dropped); without the setting, only the room's old Light group does.
  window.hemmaAssistVoice = function (hass) {
    var c = window._hemmaAV;
    if (!c) { var keep = null; try { keep = localStorage.getItem('hemma_assist_voice'); } catch (e) {} c = window._hemmaAV = { v: keep === '1' ? true : keep === '0' ? false : null, at: 0 }; }
    var ext = hass && hass.auth && hass.auth.external;
    if (ext && ext.config && ext.config.hasAssist) return true;
    if (hass && hass.callWS && Date.now() - c.at > 60000) {
      c.at = Date.now();
      hass.callWS({ type: 'assist_pipeline/pipeline/list' }).then(function (r) {
        var id = null, ps = (r && r.pipelines) || [];
        try { id = JSON.parse(localStorage.getItem('AssistPipelineId') || 'null'); } catch (e) {}
        var p = ps.find(function (x) { return x.id === id; }) || ps.find(function (x) { return x.id === r.preferred_pipeline; });
        var v = !!(window.isSecureContext && 'AudioContext' in window && p && p.stt_engine);
        try { localStorage.setItem('hemma_assist_voice', v ? '1' : '0'); } catch (e) {}
        if (v !== c.v) { c.v = v; window.dispatchEvent(new Event('hemma-assist-voice')); }
      }).catch(function () {});
    }
    return c.v === true;
  };
  window.hemmaAssistIcon = function (hass) { return window.hemmaAssistVoice(hass) ? 'mic-fill' : 'assist-fill'; };
  window.hemmaExpandLights = function (st, room, list) {
    const members = (id) => {
      const kids = st[id] && st[id].attributes && st[id].attributes.entity_id;
      return Array.isArray(kids) && kids.length ? kids : [id];
    };
    const R = window.hemmaRooms, main = R && R.ready() ? R.lightGroup(room) : undefined;
    const pre = String(room || '').toLowerCase() + ' ';
    const cards = [];
    const used = new Set();
    list.forEach((c) => {
      const each = c.variables && c.variables.show_each_light;
      if (each === false || (each !== true && (!main || c.entity !== main))) { cards.push(c); return; }
      const ids = c.entity ? members(c.entity).filter((x) => x.indexOf('light.') === 0) : [];
      if (ids.length <= 1 && !(ids[0] && ids[0] !== c.entity)) { cards.push(c); return; }
      ids.forEach((id) => {
        if (used.has(id)) return;
        used.add(id);
        const fn = String((st[id] && st[id].attributes && st[id].attributes.friendly_name) || '');
        const card = { type: 'custom:button-card', template: 'hemma_light', entity: id, variables: { as_light: true } };
        const mi = c.variables && c.variables.member_icons && c.variables.member_icons[id];
        if (mi) card.variables.icon = mi;
        if (fn.toLowerCase().indexOf(pre) === 0 && fn.length > pre.length) card.name = fn.slice(pre.length);
        cards.push(card);
      });
    });
    return cards;
  };

  // A tile that takes any entity (Entity Actions) files under its entity's kind; 'by_entity' in the table above.
  window.hemmaEntityCategory = function (id) {
    return ({
      light: 'lights', media_player: 'media', remote: 'media',
      climate: 'climate', fan: 'climate', humidifier: 'climate', cover: 'climate', water_heater: 'climate',
      lock: 'security', alarm_control_panel: 'security', camera: 'security',
    })[String(id || '').split('.')[0]] || null;
  };

  if (typeof window._hemmaSameGame !== 'function') {
    window._hemmaSameGame = function (x, y) {
      const flat = (v) => String(v || '').toLowerCase()
        .replace(/[™®©]/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
      const a = flat(x), b = flat(y);
      if (!a || !b) return false;
      if (a === b) return true;
      const [short, long] = a.length <= b.length ? [a, b] : [b, a];
      if (!long.startsWith(short + ' ')) return false;
      return !/[0-9]/.test(long.slice(short.length));
    };
  }

  // The Now Playing tile multiplies every layer of its glass by this, so it fades in and out with its blur intact.
  try { CSS.registerProperty({ name: '--np-reveal', syntax: '<number>', inherits: true, initialValue: '1' }); } catch (_) {}
  try { CSS.registerProperty({ name: '--np-inner-glass', syntax: '<number>', inherits: true, initialValue: '1' }); } catch (_) {}

  if (typeof window._hemmaGameArt !== 'function') {
    window._hemmaGameArt = function (game, art) {
      const k = String(game || '').trim().toLowerCase();
      if (!k) return art || null;
      let m = window._hemmaGameArtMap;
      if (!m) {
        try { m = JSON.parse(localStorage.getItem('hemma_game_art') || '{}') || {}; } catch (e) { m = {}; }
        window._hemmaGameArtMap = m;
      }
      // Image-entity proxy URLs carry an expiring token, so only plain CDN URLs are worth keeping.
      if (art && /^https?:\/\//.test(art) && !/[?&]token=/.test(art) && art.indexOf(location.origin + '/api/') !== 0) {
        if (m[k] !== art) {
          delete m[k];
          m[k] = art;
          const keys = Object.keys(m);
          if (keys.length > 40) delete m[keys[0]];
          try { localStorage.setItem('hemma_game_art', JSON.stringify(m)); } catch (e) {}
        }
        return art;
      }
      return art || m[k] || null;
    };
  }

  if (typeof window._hemmaPCSources !== 'function') {
    window._hemmaPCSources = function (states, V) {
      const norm = (x) => String(x ?? '').trim();
      const low = (x) => norm(x).toLowerCase();
      const dead = (v, extra) => !v ||
        ['unknown', 'unavailable', ''].concat(extra || []).includes(low(v));
      const url = (key) => {
        const s = key && states[key];
        const raw = s?.attributes?.entity_picture || s?.state;
        return (raw && String(raw).startsWith('http')) ? String(raw) : null;
      };

      const dcResolve = () => {
        const u = V.discord_user && states[V.discord_user];
        const a = (u && u.attributes) || {};
        const pick = (...xs) => xs.find((x) => x && String(x).startsWith('http')) || null;
        return {
          status: V.discord_online ? states[V.discord_online]?.state : u?.state,
          game: V.discord_game ? states[V.discord_game]?.state : a.game,
          details: V.discord_details ? states[V.discord_details]?.state
            : (a.game_details || a.game_state),
          img: V.discord_image ? url(V.discord_image)
            : pick(a.game_image_large, a.game_image_header, a.game_image_hero_capsule, a.game_image_small),
        };
      };

      // Discord: presence must not be offline (DND and idle are normal in-game).
      let discord = null;
      if (V.discord_user || (V.discord_online && V.discord_game)) {
        const d = dcResolve();
        const status = low(d.status);
        const game = norm(d.game);
        if (!dead(status, ['offline', 'none']) && !dead(game)) {
          const details = norm(d.details);
          discord = {
            game: game,
            details: dead(details) ? '' : details,
            img: window._hemmaGameArt(game, d.img),
            label: norm(V.discord_label) || 'PC',
          };
        }
      }

      const stResolve = () => {
        const u = V.steam_account && states[V.steam_account];
        const a = (u && u.attributes) || {};
        const pick = (...xs) => xs.find((x) => x && String(x).startsWith('http')) || null;
        return {
          status: V.steam_online ? states[V.steam_online]?.state : u?.state,
          game: V.steam_game ? states[V.steam_game]?.state : a.game,
          img: V.steam_image ? url(V.steam_image)
            : pick(a.game_image_main, a.game_image_header, a.game_icon),
        };
      };

      let steam = null;
      if (V.steam_account || V.steam_game) {
        const t = stResolve();
        const status = low(t.status);
        const game = norm(t.game);
        const guard = !(V.steam_account || V.steam_online)
          || !dead(status, ['offline', 'none']);
        if (guard && !dead(game, ['none'])) {
          steam = {
            game: game,
            details: '',
            img: t.img,
            label: norm(V.steam_label) || 'Steam',
          };
        }
      }

      if (discord && steam && window._hemmaSameGame(discord.game, steam.game)) {
        const policy = low(V.duplicate_game) || 'discord';
        if (policy !== 'both') {
          const keepSteam = policy === 'steam';
          const win = keepSteam ? steam : discord;
          const lose = keepSteam ? discord : steam;
          if (!win.img) win.img = lose.img;
          if (!win.details) win.details = lose.details;
          if (keepSteam) discord = null; else steam = null;
        }
      }

      return { discord: discord, steam: steam };
    };
  }

  if (typeof window._hemmaPlexHidden !== 'function') {
    window._hemmaPlexHidden = function (V, user) {
      const raw = String((V || {}).plex_hide_users || '');
      const u = String(user || '').trim().toLowerCase();
      if (!raw.trim() || !u) return false;
      return raw.split(',').map((x) => x.trim().toLowerCase())
        .filter(Boolean).indexOf(u) !== -1;
    };
  }

  // Music Assistant adds its own player for a speaker that is already here; the two devices share an id or a MAC.
  window._hemmaOneSpeaker = function (ids, states) {
    const H = (typeof document !== 'undefined' && (document.querySelector('home-assistant') || {}).hass) || {};
    const flat = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const info = (id) => {
      const e = (H.entities || {})[id] || {}, d = (H.devices || {})[e.device_id] || {}, ma = e.platform === 'music_assistant';
      const keys = (d.identifiers || []).concat(d.connections || []).map((x) => flat(x[1])).filter((k) => k.length >= 8);
      return { ma, keys: ma ? keys.map((k) => (/^ap[0-9a-f]{12}$/.test(k) ? k.slice(2) : k)) : keys };
    };
    const score = (id) => { const s = states[id] || {}; return s.state === 'playing' || s.state === 'buffering' ? 2 : s.state === 'paused' ? 1 : 0; };
    const out = [];
    ids.forEach((id) => {
      const me = info(id);
      const k = out.findIndex((o) => o.i.ma !== me.ma && o.i.keys.some((x) => me.keys.includes(x)));
      if (k < 0) out.push({ id, i: me });
      else if (score(id) > score(out[k].id)) out[k] = { id, i: me };
    });
    return out.map((o) => o.id);
  };

  if (typeof window._hemmaNPSources !== 'function') {
    window._hemmaNPSources = function (states, V) {
      const norm = (x) => String(x ?? '').trim();
      const low  = (x) => norm(x).toLowerCase();
      const abs  = (u) => {
        if (!u) return null;
        const s = String(u);
        const full = s.startsWith('/') ? (location.origin + s) : s;
        // Strip Plex's cache-busting ?refresh= so images don't flash on each poll.
        try {
          const p = new URL(full, location.origin);
          // authSig signs the exact param list, so editing the query of a signed URL 401s it.
          if (p.searchParams.has('authSig')) return full;
          p.searchParams.delete('refresh');
          return p.toString();
        } catch (e) { return full; }
      };
      const ms = (t) => { const n = t ? Date.parse(t) : NaN; return Number.isFinite(n) ? n : 0; };
      const sameGame = (x, y) => {
        const flat = (v) => String(v || '').toLowerCase()
          .replace(/[\u2122\u00ae\u00a9]/g, ' ')
          .replace(/[^a-z0-9]+/g, ' ')
          .trim();
        const a = flat(x), b = flat(y);
        if (!a || !b) return false;
        if (a === b) return true;
        const [short, long] = a.length <= b.length ? [a, b] : [b, a];
        if (!long.startsWith(short + ' ')) return false;
        return !/[0-9]/.test(long.slice(short.length));
      };

      const pauseTimeout = Number(V.pause_timeout_minutes ?? 10);
      const out = [];

      for (let i = 1; i <= 10; i++) {
        if (!V['show_media_player_' + i]) continue;
        const eid = V['media_player_' + i];
        const s = eid && states[eid];
        if (!s) continue;

        const st = low(s.state);
        const a  = s.attributes || {};
        const rawTitle = norm(a.media_title);
        let artist = norm(a.media_artist || a.artist || a.media_album_artist);
        const hasContent = !!(rawTitle || artist);

        const feats = Number(a.supported_features || 0);
        const controls = {
          toggle: !!(feats & 16385),
          next: !!(feats & 32),
          prev: !!(feats & 16),
        };
        const hasControls = !!(controls.toggle || controls.next || controls.prev);

        let active = false;
        let pauseUntil = 0;
        if (st === 'playing' || st === 'buffering') active = true;
        else if (st === 'paused' && hasContent && hasControls) {
          if (pauseTimeout <= 0) active = true;
          else {
            pauseUntil = ms(s.last_changed) + (pauseTimeout * 60000);
            active = Date.now() <= pauseUntil;
          }
        }
        if (!active) continue;

        // Same title/artist derivation as the media player badge, to stay in sync.
        let title = rawTitle;
        if (!artist && a.media_content_type === 'tvshow') {
          const series  = norm(a.media_series_title);
          const season  = a.media_season  ? 'S' + String(a.media_season).padStart(2, '0')  : '';
          const episode = a.media_episode ? 'E' + String(a.media_episode).padStart(2, '0') : '';
          artist = [series, [season, episode].filter(Boolean).join('')].filter(Boolean).join(' · ');
        }
        if (!artist) {
          const parts = rawTitle.split(/\s+[-–—]\s+/);
          if (parts.length >= 3) {
            title = parts[parts.length - 1];
            artist = parts.slice(0, -1).join(' – ');
          }
        }

        let art = abs(a.entity_picture || a.media_image_url || a.media_album_cover_url || a.image_url);
        if (!art) {
          const app = low(a.app_name || a.source) + ' ' + low(a.app_id);
          if (app.includes('youtube')) art = '/Hemma/hemma_assets/icons/youtube.png';
        }

        out.push({
          key: 'mp' + i,
          kind: 'player',
          entity: eid,
          art: art,
          title: title || norm(a.friendly_name) || _hemmaT('media.title', 'Media'),
          subtitle: artist,
          source: norm(a.app_name || a.source || a.friendly_name),
          started: ms(s.last_changed),
          state: st,
          playing: st === 'playing' || st === 'buffering',
          controls: controls,
          pauseUntil: pauseUntil,
          pos: Number(a.media_position),
          dur: Number(a.media_duration),
          posAt: ms(a.media_position_updated_at),
        });
      }
      const one = window._hemmaOneSpeaker(out.map((r) => r.entity), states);
      if (one.length < out.length) out.splice(0, out.length, ...out.filter((r) => one.includes(r.entity)));

      for (const { i, sid, tau } of window._hemmaPlexSrc(V, states)) {
        const sState = sid && states[sid];
        if (!sState) continue;
        const sSt = low(sState.state);
        if (sSt !== 'playing' && sSt !== 'buffering') continue;
        const a = sState.attributes || {};
        if (window._hemmaPlexHidden(V, a.user)) continue;
        const full = norm(a.full_title || a.title);
        if (!full) continue;
        const pst = low((states[tau]?.state) || sState.state || '');
        if (pst !== 'playing' && pst !== 'buffering') continue;
        out.push({
          key: 'plex' + i,
          kind: 'plex',
          entity: sid,
          art: abs(a.image_url || a.entity_picture_local || a.entity_picture || a.media_image_url),
          title: full,
          subtitle: '',
          source: _hemmaT('media.plex_user', 'Plex · {user}', { user: norm(a.user) || _hemmaL('state.default.unknown', 'Unknown') }),
          started: ms(sState.last_changed),
          state: 'playing',
          playing: true,
          controls: { toggle: false, next: false, prev: false },
        });
      }

      for (const { i, eid, acct } of window._hemmaPsnSrc(V, states)) {
        if (window._hemmaAcctHidden('psn', V, eid)) continue;
        const s = eid && states[eid];
        if (!s) continue;
        const st = low(s.state);
        if (['unavailable', 'unknown', 'off', 'standby', 'none', ''].includes(st)) continue;
        const a = s.attributes || {};
        // The integration's own sensor carries the game in its STATE.
        const notATitle = (window.HEMMA_PSN_NOT_A_TITLE || (window.HEMMA_PSN_NOT_A_TITLE =
          new Set(['playing', 'paused', 'idle', 'on', 'off', 'home', 'away',
            'online', 'offline', 'standby', 'unavailable', 'unknown',
            'none', 'null', ''])));
        const attrTitle = norm(a.full_title || a.media_title || a.title);
        const stateIsTitle = !attrTitle && !notATitle.has(st);
        const title = attrTitle || (stateIsTitle ? norm(s.state) : '');
        if (!title) continue;
        out.push({
          key: 'psn' + i,
          kind: 'activity',
          entity: eid,
          art: abs(a.entity_picture_local || a.entity_picture || a.image_url
            || a.media_image_url
            || (function () {
              const iid = String(eid).replace(/^sensor\./, 'image.');
              const im = states[iid];
              const iat = (im && im.attributes) || {};
              if (iat.entity_picture_local || iat.entity_picture) {
                return iat.entity_picture_local || iat.entity_picture;
              }
              if (!im || !iat.access_token) return '';
              return '/api/image_proxy/' + iid + '?token=' + iat.access_token;
            })()),
          title: title,
          subtitle: norm(a.user),
          source: (acct && /now playing$/i.test(norm(a.friendly_name)) ? 'PlayStation \u00b7 ' + acct : norm(a.friendly_name)) || norm(a.source) || 'PlayStation',
          started: ms(s.last_changed),
          state: stateIsTitle ? 'playing' : st,
          playing: stateIsTitle ? true : st === 'playing',
          controls: { toggle: false, next: false, prev: false },
        });
      }

      window._hemmaAcctSrc('discord', V, states).forEach((acc, n, all) => {
        if (acc.auto && window._hemmaAcctHidden('discord', V, acc.eid)) return;
        ((V) => {
      const dcOnline = V.discord_online;
      const dcGame = V.discord_game;
      const dcImage = V.discord_image;
      const dcDetails = V.discord_details;
      const dcU = V.discord_user && states[V.discord_user];
      const dcA = (dcU && dcU.attributes) || {};
      const dcHttp = (...xs) => xs.find((x) => x && String(x).startsWith('http')) || null;
      if (V.show_discord && (V.discord_user || (dcOnline && dcGame))) {
        // Any presence but offline counts - DND and idle are normal while gaming.
        const status = low(dcOnline ? states[dcOnline]?.state : dcU?.state);
        const live = !!status && !['offline', 'unknown', 'unavailable', 'none'].includes(status);
        const game = norm(dcGame ? states[dcGame]?.state : dcA.game);
        const dead = !game || ['unknown', 'unavailable'].includes(game.toLowerCase());
        if (live && !dead) {
          const imgS = dcImage && states[dcImage];
          const ia = (imgS && imgS.attributes) || {};
          const dcSub = dcDetails ? states[dcDetails]?.state : (dcA.game_details || dcA.game_state);
          out.push({
            key: n ? 'discord' + (n + 1) : 'discord',
            kind: 'activity',
            entity: dcImage || dcGame || V.discord_user,
            art: window._hemmaGameArt(game, dcImage
              ? abs(ia.entity_picture_local || ia.entity_picture || ia.image_url
                || (function(){ const v = String(states[dcImage]?.state || ''); return /^(https?:)?\/\//.test(v) || v.charAt(0) === '/' ? v : ''; })())
              : abs(dcHttp(dcA.game_image_large, dcA.game_image_header, dcA.game_image_hero_capsule, dcA.game_image_small))),
            title: game,
            subtitle: norm(dcSub).replace(/^(unknown|unavailable)$/i, ''),
            source: norm(V.discord_label) || 'PC',
            started: ms((dcGame ? states[dcGame] : dcU)?.last_changed),
            state: 'playing',
            playing: true,
            controls: { toggle: false, next: false, prev: false },
          });
        }
      }
        })(acc.auto ? Object.assign({}, V, { show_discord: true, discord_user: acc.eid, discord_online: '', discord_game: '', discord_image: '', discord_details: '', discord_label: V.discord_label || (all.length > 1 ? 'PC \u00b7 ' + acc.acct : '') }) : V);
      });

      window._hemmaAcctSrc('steam', V, states).forEach((acc, n, all) => {
        if (acc.auto && window._hemmaAcctHidden('steam', V, acc.eid)) return;
        ((V) => {
      if (V.show_steam && (V.steam_account || V.steam_game)) {
        const stU = V.steam_account && states[V.steam_account];
        const stA = (stU && stU.attributes) || {};
        const stStatus = low(V.steam_online ? states[V.steam_online]?.state : stU?.state);
        const stLive = !(V.steam_account || V.steam_online) ||
          (!!stStatus && !['offline', 'unknown', 'unavailable', 'none'].includes(stStatus));
        const game = norm(V.steam_game ? states[V.steam_game]?.state : stA.game);
        const dead = !game || ['none', 'unknown', 'unavailable'].includes(game.toLowerCase());
        if (stLive && !dead) {
          const imgS = V.steam_image && states[V.steam_image];
          const ia = (imgS && imgS.attributes) || {};
          // An override entity may be a template sensor whose STATE is the URL.
          const raw = V.steam_image
            ? (ia.entity_picture_local || ia.entity_picture || ia.image_url ||
               (String(imgS?.state || '').startsWith('http') ? imgS.state : null))
            : [stA.game_image_main, stA.game_image_header, stA.game_icon]
                .find((x) => x && String(x).startsWith('http'));
          out.push({
            key: n ? 'steam' + (n + 1) : 'steam',
            kind: 'activity',
            entity: V.steam_image || V.steam_game || V.steam_account,
            art: abs(raw),
            title: game,
            subtitle: '',
            source: norm(V.steam_label) || 'Steam',
            started: ms(states[V.steam_game || V.steam_account]?.last_changed),
            state: 'playing',
            playing: true,
            controls: { toggle: false, next: false, prev: false },
          });
        }
      }
        })(acc.auto ? Object.assign({}, V, { show_steam: true, steam_account: acc.eid, steam_online: '', steam_game: '', steam_image: '', steam_label: V.steam_label || (all.length > 1 ? 'Steam \u00b7 ' + acc.acct : '') }) : V);
      });

      const dupPolicy = low(V.duplicate_game) || 'discord';
      if (dupPolicy !== 'both') {
        const stRows = out.filter((r) => /^steam\d*$/.test(r.key));
        out.filter((r) => /^discord\d*$/.test(r.key)).forEach((dcRow) => {
          const stRow = stRows.find((r) => out.includes(r) && sameGame(dcRow.title, r.title));
          if (!stRow) return;
          const win = dupPolicy === 'steam' ? stRow : dcRow;
          const lose = win === dcRow ? stRow : dcRow;
          if (!win.art) win.art = lose.art;
          if (!win.subtitle) win.subtitle = lose.subtitle;
          out.splice(out.indexOf(lose), 1);
        });
      }

      const tnorm = (t) => String(t || '').trim().toLowerCase();
      out.filter((r) => r.kind !== 'activity' && tnorm(r.title)).forEach((dev) => {
        const acts = out.filter((r) => r.kind === 'activity' && tnorm(r.title) === tnorm(dev.title));
        if (!acts.length) return;
        if (acts.length > 1) { out.splice(out.indexOf(dev), 1); return; }
        const act = acts[0];
        if (!dev.art) dev.art = act.art;
        if (!dev.subtitle) dev.subtitle = act.source || act.subtitle;
        out.splice(out.indexOf(act), 1);
      });

      const rank = (r) => {
        const c = r.controls;
        const hasCtl = !!(c && (c.toggle || c.next || c.prev));
        const isMedia = r.kind !== 'activity';
        return (hasCtl ? 4 : 0) + (r.playing ? 2 : 0) + (isMedia ? 1 : 0);
      };
      out.sort((x, y) => (rank(y) - rank(x)) || (y.started - x.started));

      // No stability/hysteresis here by design - hold_src covers that.

      // Manual pin overrides ranking; ignored if that source is no longer active.
      const pin = String(V.pinned_key || '').trim();
      if (pin) {
        const i = out.findIndex(r => r.key === pin);
        if (i > 0) out.unshift(out.splice(i, 1)[0]);
      }
      return out;
    };
  }

  window._hemmaAcctSrc = function (kind, V, states) {
    V = V || {}; states = states || {};
    if (V[kind + '_auto'] === false) return [];
    let H = null;
    try { H = document.querySelector('home-assistant').hass; } catch (e) {}
    const E = (H && H.entities) || {}, D = (H && H.devices) || {};
    const at = (e) => (states[e.entity_id] || {}).attributes || {};
    const pick = kind === 'discord' ? (e) => e.platform === 'discord_game' && e.entity_id.indexOf('sensor.') === 0 && 'game' in at(e) && 'activity_state' in at(e)
      : kind === 'steam' ? (e) => e.platform === 'steam_online' && e.translation_key === 'account'
        : (e) => e.platform === 'playstation_network' && e.translation_key === 'now_playing';
    const auto = Object.values(E).filter((e) => !e.hidden && states[e.entity_id] && pick(e)).sort((a, b) => a.entity_id.localeCompare(b.entity_id));
    if (auto.length) return auto.map((e) => ({ eid: e.entity_id, auto: true, acct: (D[e.device_id] || {}).name_by_user || (D[e.device_id] || {}).name || '' }));
    return [{ eid: '', auto: false, acct: '' }];
  };
  window._hemmaAcctHidden = function (kind, V, eid) {
    const raw = String((V || {})[kind + '_hide'] || '');
    return !!raw.trim() && raw.split(',').map((x) => x.trim().toLowerCase()).indexOf(String(eid || '').toLowerCase()) !== -1;
  };
  window._hemmaPsnSrc = function (V, states) {
    const a = window._hemmaAcctSrc('psn', V, states);
    if (a.length && a[0].auto) return a.map((x, k) => ({ i: k + 1, eid: x.eid, acct: x.acct }));
    if (!a.length) return [];
    const out = [];
    for (let i = 1; i <= 2; i++) if ((V || {})['show_psn_' + i] && V['psn_' + i]) out.push({ i, eid: V['psn_' + i], acct: '' });
    return out;
  };
  // Tautulli Active Streams makes one session sensor per stream; with it, every stream shows on its own.
  window._hemmaPlexSrc = function (V, states) {
    V = V || {}; states = states || {};
    if (V.plex_auto === false) return [];
    const auto = Object.keys(states).filter((id) => /^sensor\.plex_session_\d+_tautulli$/.test(id))
      .sort((a, b) => parseInt(a.replace(/\D+/g, ''), 10) - parseInt(b.replace(/\D+/g, ''), 10));
    if (auto.length) return auto.map((id, k) => ({ i: k + 1, sid: id, tau: id }));
    const out = [];
    for (let i = 1; i <= 2; i++) {
      const sid = V['plex_stream_' + i];
      if (sid && V['show_plex_' + i] !== false) out.push({ i, sid, tau: sid.replace(/^(sensor\.)plex_stream_(\d+)$/, '$1plex_session_$2_tautulli') });
    }
    return out;
  };
  if (typeof window._hemmaNPCfgKey !== 'function') {
    window._hemmaNPCfgKey = function (V) {
      const v = V || {};
      const out = [];
      for (let i = 1; i <= 10; i++) out.push(v['media_player_' + i] || '');
      for (let i = 1; i <= 2; i++) out.push(v['plex_stream_' + i] || '', v['psn_' + i] || '');
      out.push(v.plex_hide_users || '', v.plex_auto === false ? 'noplex' : '', v.psn_hide || '', v.psn_auto === false ? 'nopsn' : '', v.discord_hide || '', v.discord_auto === false ? 'nodc' : '', v.steam_hide || '', v.steam_auto === false ? 'nost' : '');
      out.push(v.discord_user || '', v.discord_game || '', v.discord_online || '',
        v.discord_image || '', v.steam_account || '', v.steam_game || '',
        v.steam_online || '', v.steam_image || '');
      return out.join('|');
    };
  }

  if (typeof window._hemmaNPStore !== 'function') {
    window._hemmaNPStore = function (V, name) {
      const all = window._hemmaNPStores = window._hemmaNPStores || {};
      const k = window._hemmaNPCfgKey(V) + '|' + name;
      return all[k] = all[k] || {};
    };
  }

  if (typeof window._hemmaNPView !== 'function') {
    window._hemmaNPView = function (states, V) {
      const ha = typeof document !== 'undefined' && document.querySelector('home-assistant');
      if (ha && ha.hass && ha.hass.states) states = ha.hass.states;
      const live = window._hemmaNP(states, V);
      const st = window._hemmaNPStore(V, 'hold');
      if (live.length) { st.last = live; st.emptyAt = 0; return live; }
      if (st.last && st.last.length) {
        if (!st.emptyAt) st.emptyAt = Date.now();
        // Comfortably past the 420ms exit animation; overshoot costs nothing.
        if (Date.now() - st.emptyAt < 900) return st.last;
      }
      return live;
    };
  }

  // Memoized per render pass, so each consumer reuses one sweep.
  if (typeof window._hemmaNP !== 'function') {
    window._hemmaNP = function (states, V) {
      const ha = typeof document !== 'undefined' && document.querySelector('home-assistant');
      if (ha && ha.hass && ha.hass.states) states = ha.hass.states;
      if (V) window._hemmaLastNPV = V;
      const artSig = (u) => {
        const t = String(u || '');
        const q = t.indexOf('?');
        if (q < 0) return t;
        const rest = t.slice(q + 1).split('&')
          .filter((p) => p.slice(0, 6) !== 'token=' && p.slice(0, 8) !== 'authSig=')
          .sort().join('&');
        return t.slice(0, q) + (rest ? '?' + rest : '');
      };
      const parts = [];
      for (let i = 1; i <= 10; i++) {
        const e = V['show_media_player_' + i] && V['media_player_' + i];
        if (e) {
          const s = states[e]; const a = s?.attributes || {};
          parts.push(e + s?.state + (a.media_title || '') +
            (a.media_position_updated_at || '') +
            artSig(a.entity_picture || a.media_image_url || a.media_album_cover_url || a.image_url));
        }
      }
      for (const { sid: t } of window._hemmaPlexSrc(V, states)) {
        if (t) {
          const ta = states[t]?.attributes || {};
          parts.push(t + states[t]?.state + String(ta.full_title || '') +
            String((states[t.replace(/^(sensor\.)plex_stream_(\d+)$/, '$1plex_session_$2_tautulli')]?.state) || states[t]?.state || '') +
            artSig(ta.image_url || ta.entity_picture_local || ta.entity_picture || ta.media_image_url));
        }
      }
      for (const { eid: p } of window._hemmaPsnSrc(V, states)) {
        if (p) {
          const pa = states[p]?.attributes || {};
          const pim = states[String(p).replace(/^sensor\./, 'image.')];
          const pia = (pim && pim.attributes) || {};
          parts.push(p + states[p]?.state + (pa.full_title || '') +
            artSig(pa.entity_picture_local || pa.entity_picture || pa.image_url || pa.media_image_url) +
            artSig(pia.entity_picture_local || pia.entity_picture) +
            String(pim?.state || ''));
        }
      }
      if (V.show_steam) {
        const si = states[V.steam_image];
        const sa = states[V.steam_account];
        const saa = sa?.attributes || {};
        parts.push(String(states[V.steam_online]?.state) + String(states[V.steam_game]?.state) +
          String(sa?.state || '') + String(saa.game || '') +
          artSig(si?.attributes?.entity_picture || si?.state || '') +
          artSig(saa.game_image_main || saa.game_image_header || saa.game_icon || ''));
      }
      if (V.show_discord) {
        const ia = (V.discord_image && states[V.discord_image]?.attributes) || {};
        const dcSt = String(states[V.discord_image]?.state || '');
        parts.push(String(states[V.discord_user]?.state) +
          String(states[V.discord_user]?.attributes?.game) +
          String(states[V.discord_user]?.attributes?.game_details));
        parts.push(String(states[V.discord_online]?.state) +
          String(states[V.discord_game]?.state) +
          artSig(ia.entity_picture_local || ia.entity_picture || ia.image_url || dcSt));
      }
      ['discord', 'steam'].forEach((kd) => window._hemmaAcctSrc(kd, V, states).forEach((acc) => {
        if (!acc.auto) return;
        const sa = states[acc.eid], saa = (sa && sa.attributes) || {};
        parts.push(acc.eid + String(sa && sa.state) + String(saa.game || '') + String(saa.game_details || '') + artSig(saa.game_image_main || saa.game_image_large || saa.game_image_header || ''));
      }));
      parts.push('pin:' + String(V.pinned_key || ''));
      parts.push('dev:' + !!(ha && ha.hass && ha.hass.devices));
      const sig = parts.join('|');
      const c = window._hemmaNPStore(V, 'memo');
      if (c.sig === sig && c.states === states) return c.list;
      c.sig = sig; c.states = states;
      c.list = window._hemmaNPSources(states, V);
      return c.list;
    };
  }



    if (typeof window._hemmaNPSyncMobileRow !== 'function') {
      window._hemmaNPSyncMobileRow = function (cardEl, states) {
        const root = cardEl && cardEl.getRootNode && cardEl.getRootNode();
        const rowHost = root && root.host;
        if (!rowHost || !rowHost.shadowRoot) return;
        // Cached so a later recheck can re-run without a live slot element.
        window._hemmaNPMobileRowHostCache = rowHost;
        const shadow = rowHost.shadowRoot;

        const flipIds = ['media1','media2','media3','media4','media5','media6','media7','media8','media9'];
        const slotState = window._hemmaNPSlotState || {};
        const settled = flipIds.map(id => slotState[id]?._npHoldSrc || null);
        const activeCount = settled.filter(Boolean).length;

        const outerRoot = rowHost.getRootNode && rowHost.getRootNode();
        const outerHost = outerRoot && outerRoot.host;
        const outerTpl  = outerHost && outerHost._config && outerHost._config.template;
        const isNpCard  = outerTpl === 'hemma_mobile_now_playing'
          || (Array.isArray(outerTpl) && outerTpl.includes('hemma_mobile_now_playing'));
        if (outerHost && isNpCard) {
          const shown = activeCount > 0 && outerHost._npLiveN !== 0;
          if (outerHost._npAnyActive !== shown) {
            outerHost._npAnyActive = shown;
            const ov = shown ? 'visible' : 'hidden';
            outerHost.style.setProperty('display', 'grid', 'important');
            outerHost.style.setProperty('overflow', ov, 'important');
            outerHost.style.setProperty('grid-template-rows', shown ? '1fr' : '0fr', 'important');
            outerHost.style.setProperty('grid-template-columns', 'minmax(0,1fr)', 'important');
            // --np-reveal, not opacity: this host is an ancestor of the tiles' glass, and below full opacity it drops their blur.
            outerHost.style.removeProperty('opacity');
            outerHost.style.setProperty('--np-reveal', shown ? '1' : '0');
            outerHost.style.setProperty('pointer-events', shown ? 'auto' : 'none');
            outerHost.style.setProperty(
              'transition',
              `grid-template-rows .4s cubic-bezier(0.45,0,0.55,1) ${shown ? '0s' : '.04s'}, `
              + `--np-reveal ${shown ? '.3s cubic-bezier(0.25,0.1,0.25,1) .1s' : '.22s ease-in'}`
            );
            const aspectRatio = outerHost.shadowRoot?.getElementById('aspect-ratio');
            if (aspectRatio) aspectRatio.style.setProperty('overflow', ov, 'important');
            const haCard = outerHost.shadowRoot?.querySelector('ha-card.button-card-main');
            if (haCard) {
              haCard.style.setProperty('min-height', '0', 'important');
              haCard.style.setProperty('overflow', ov, 'important');
            }
          }
        }

        const filter = states?.['input_select.hemma_mobile_filter']?.state ?? 'all';
        const inColumn = filter === 'media';
        const usesPeek = !inColumn && activeCount > 1 && filter !== 'all';

        const gutters = '(max(var(--hemma-measured-safe-left, 0px), var(--hemma-rail-left, 16px)) + var(--hemma-rail-left, 16px))';
        const activeW = usesPeek
          ? `calc(100vw - ${gutters} - var(--np-peek, 26px))`
          : `calc(100vw - ${gutters})`;
        const activeGap = usesPeek ? 'var(--np-gap, 10px)' : '0px';

        const prevPeek = rowHost._npRowUsesPeek;
        const firstRun = prevPeek === undefined;
        rowHost._npRowUsesPeek = usesPeek;

        const curKeys = flipIds.map((_, i) => settled[i]?.key || null);
        const prevKeys = rowHost._npSlotKeys || [];
        const slotKeyChanged = new Set();
        curKeys.forEach((k, i) => { if (prevKeys[i] !== k) slotKeyChanged.add(flipIds[i]); });
        rowHost._npSlotKeys = curKeys;

        if (firstRun || prevPeek === usesPeek) {
          rowHost.style.setProperty('--np-active-w', activeW);
          rowHost.style.setProperty('--np-active-gap', activeGap);
          return;
        }

        if (rowHost._npFlipPending) {
          rowHost.style.setProperty('--np-active-w', activeW);
          rowHost.style.setProperty('--np-active-gap', activeGap);
          return;
        }
        rowHost._npFlipPending = true;

        const beforeRects = {};
        for (const id of flipIds) {
          const el = shadow.getElementById(id);
          if (el) beforeRects[id] = el.getBoundingClientRect();
        }

        rowHost.style.setProperty('--np-active-w', activeW);
        rowHost.style.setProperty('--np-active-gap', activeGap);

        const reduceMotion = window.matchMedia
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) { rowHost._npFlipPending = false; return; }

        requestAnimationFrame(() => {
          rowHost._npFlipPending = false;
          for (const id of flipIds) {
            if (slotKeyChanged.has(id)) continue;
            const el = shadow.getElementById(id);
            if (!el) continue;
            const before = beforeRects[id];
            if (!before || before.width < 2) continue;
            const after = el.getBoundingClientRect();
            if (after.width < 2) continue;
            if (Math.abs(before.width - after.width) < 1) continue;
            const ratio = before.width / after.width;
            el.style.transformOrigin = 'left center';
            try { el._npWidthFlip?.cancel(); } catch (e) {}
            el._npWidthFlip = el.animate(
              [{ transform: `scaleX(${ratio})` }, { transform: 'scaleX(1)' }],
              { duration: 460, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
            );
          }
        });
      };
    }

    if (!window._hemmaNPResizeGuardInstalled) {
      window._hemmaNPResizeGuardInstalled = true;
      window.addEventListener('resize', () => {
        const slots = window._hemmaNPSlotState || {};
        for (const key of Object.keys(slots)) {
          const s = slots[key];
          try { s._npChipAnim?.cancel(); } catch (e) {}
          try { s._npShiftAnim?.cancel(); } catch (e) {}
        }
      });
    }

    if (typeof window._hemmaNPMobileRecheck !== 'function') {
      window._hemmaNPMobileRecheck = function (states) {
        const rowHost = window._hemmaNPMobileRowHostCache;
        if (!rowHost || !rowHost.isConnected) return;
        window._hemmaNPSyncMobileRow({ getRootNode: () => ({ host: rowHost }) }, states);
      };
    }

    if (typeof window._hemmaNPDesktopSettle !== 'function') {
      window._hemmaNPDesktopSettle = function (states, V) {
        const DEPART_HOLD_MS = 500;

        const raw = window._hemmaNP(states, V);
        const rawByKey = new Map(raw.map(r => [r.key, r]));
        const rawKeys = raw.map(r => r.key);

        // Keys here are slot names (psn1, mp3), which every card shares.
        const state = window._hemmaNPStore(V, 'desktop');
        state.keys = state.keys || {};

        for (const key of rawKeys) {
          const k = state.keys[key] = state.keys[key] || {};
          k.lastRecord = rawByKey.get(key);
          k.departedAt = null;
        }

        let anyPending = false;
        for (const key of Object.keys(state.keys)) {
          if (rawByKey.has(key)) continue;
          const k = state.keys[key];
          if (!k.departedAt) k.departedAt = Date.now();
          if (Date.now() - k.departedAt >= DEPART_HOLD_MS) { delete state.keys[key]; continue; }
          anyPending = true;
        }

        const departingKeys = Object.keys(state.keys).filter(k => !rawByKey.has(k));
        const orderedKeys = rawKeys.concat(departingKeys);

        for (const key of rawKeys) {
          if (rawByKey.get(key)?.state === 'paused') { anyPending = true; break; }
        }

        return { list: orderedKeys.map(k => state.keys[k].lastRecord), pending: anyPending };
      };
    }


    if (typeof window._hemmaNPPlan !== 'function') {
      if (!window._hemmaNPSlot) {
        var npBuilt = new Set();
        window._hemmaNPSlot = function (key, src) { if (src) npBuilt.add(key); return npBuilt.has(key); };
        window._hemmaOnce = function (key, want) { return window._hemmaNPSlot('once:' + key, want); };
        if (!customElements.get('hemma-np-empty')) customElements.define('hemma-np-empty', class extends HTMLElement { setConfig() {} set hass(_v) {} getCardSize() { return 0; } connectedCallback() { this.style.display = 'none'; } });
      }
      window._hemmaNPPlan = function (states, V) {
        const EXIT_MS = 480;
        // The last source out holds until the phone row has finished closing around it.
        const LAST_EXIT_MS = 560;
        // Cap on waiting for artwork before opening an arrival anyway.
        const ART_CAP = 400;
        const OPEN_MIN = 60;
        const ANCHOR = 4;
        // Per card, like every other Now Playing store.
        const S = window._hemmaNPStore(V, 'plan');
        if (!S.order) Object.assign(S, {
          order: [], pos: {}, slotKeys: [], exits: [], exitSrc: {}, lastRec: {},
          changed: {}, done: {}, pending: {}, aliveN: -1, sig: null, timer: 0, gen: 0,
        });

        const live = (typeof window._hemmaNPView === 'function')
          ? window._hemmaNPView(states, V) : [];
        const now = Date.now();
        const liveKeys = live.map((x) => x && x.key).filter(Boolean);
        const sig = liveKeys.join(',');

        live.forEach((r) => {
          if (!r || !r.key) return;
          S.lastRec[r.key] = r;
          delete S.done[r.key];
        });

        const forceRender = () => {
          const targets = [window._hemmaNPRowCard, window._hemmaNPShell]
            .filter((t) => t && t.isConnected);
          for (const t of targets) {
            try {
              const h = t._hass || t.hass;
              if (h) t.hass = Object.assign({}, h);
              if (typeof t.requestUpdate === 'function') t.requestUpdate('_config', undefined);
            } catch (err) {}
          }
        };

        const alive = [];
        for (const e of S.exits) {
          if ((now - e.at) < (liveKeys.length ? EXIT_MS : LAST_EXIT_MS)) alive.push(e);
          else S.done[e.key] = 1;
        }

        if (S.sig !== sig || alive.length !== S.aliveN) {
          S.exits = alive;
          const liveSet = {};
          liveKeys.forEach((k) => { liveSet[k] = 1; });
          const exiting = {};
          S.exits.forEach((e) => { exiting[e.key] = 1; });

          const prevOrder = S.order.slice();

          for (const k of prevOrder) {
            if (!k || liveSet[k] || exiting[k] || S.done[k]) continue;
            if (!S.lastRec[k]) continue;
            S.exits.push({ key: k, at: now });
            S.exitSrc[k] = S.lastRec[k];
            exiting[k] = 1;
          }

          // Existing sources hold their relative order; only genuinely new keys are placed.
          const order = prevOrder.filter((k) => liveSet[k] || exiting[k]);
          const fresh = [];
          for (const k of liveKeys) {
            if (order.indexOf(k) !== -1) continue;
            const rk = liveKeys.indexOf(k);
            let at = order.length;
            for (let i = 0; i < order.length; i++) {
              const oi = liveKeys.indexOf(order[i]);
              if (oi !== -1 && oi > rk) { at = i; break; }
            }
            order.splice(at, 0, k);
            fresh.push(k);
          }

          let base = ANCHOR;
          if (order.length) {
            const head = order[0];
            if (S.pos[head] !== undefined) base = S.pos[head];
            else {
              const prevHead = prevOrder.filter((k) => S.pos[k] !== undefined)[0];
              base = (prevHead !== undefined) ? (S.pos[prevHead] - 1) : ANCHOR;
            }
          }
          if (base + order.length > 9) base = 9 - order.length;
          if (base < 0) base = 0;

          const next = new Array(9).fill(null);
          const pos = {};
          order.forEach((k, i) => {
            const idx = base + i;
            if (idx >= 0 && idx < 9) { next[idx] = k; pos[k] = idx; }
          });

          const changed = {};
          for (let i = 0; i < 9; i++) {
            if ((S.slotKeys[i] || null) !== (next[i] || null)) changed['media' + (i + 1)] = true;
          }

          for (const k of Object.keys(S.exitSrc)) if (!exiting[k]) delete S.exitSrc[k];
          for (const k of Object.keys(S.pending)) if (!liveSet[k]) delete S.pending[k];

          const rowWasEmpty = !prevOrder.length;
          for (const k of fresh) {
            if (rowWasEmpty) continue;
            S.pending[k] = 1;
            const rec = S.lastRec[k];
            const art = rec && rec.art;
            let fired = false;
            const open = () => {
              if (fired) return;
              fired = true;
              setTimeout(() => {
                if (!S.pending[k]) return;
                delete S.pending[k];
                forceRender();
              }, OPEN_MIN);
            };
            if (art) {
              try {
                const img = new Image();
                img.decoding = 'async';
                img.src = art;
                if (img.decode) img.decode().then(open).catch(open);
                else { img.onload = open; img.onerror = open; }
              } catch (err) { open(); }
              setTimeout(open, ART_CAP);
            } else {
              open();
            }
          }

          S.order = order;
          S.pos = pos;
          S.slotKeys = next;
          S.changed = changed;
          S.sig = sig;
          S.aliveN = S.exits.length;
          S.gen = (S.gen || 0) + 1;

          try { clearTimeout(S.timer); } catch (err) {}
          if (S.exits.length) {
            const due = Math.min.apply(null, S.exits.map((e) => e.at + (liveKeys.length ? EXIT_MS : LAST_EXIT_MS)));
            const delay = Math.max(30, (due - Date.now()) + 40);
            S.timer = setTimeout(() => {
              forceRender();
            }, delay);
          }
        }

        const byKey = {};
        live.forEach((r) => { if (r && r.key) byKey[r.key] = r; });
        return S.slotKeys.map((k) => (k ? (byKey[k] || S.exitSrc[k] || null) : null));
      };
    }


    // ── Plex session popup ─────────────────────────────────────────────────
    if (typeof window._hemmaPlexPopupCard !== 'function') {
      window._hemmaPlexPopupCard = function (sid, states) {
        const resolveTau = (id) => {
          if (!id) return null;
          const indexed = id.replace(/^(sensor\.)plex_stream_(\d+)$/, '$1plex_session_$2_tautulli');
          if (indexed !== id && states[indexed]) return indexed;
          const want = String(states[id]?.attributes?.full_title || '').trim();
          if (!want) return null;
          for (let n = 1; n <= 8; n++) {
            const cand = 'sensor.plex_session_' + n + '_tautulli';
            const ca = states[cand]?.attributes;
            if (ca && String(ca.full_title || '').trim() === want) return cand;
          }
          return null;
        };
        const tauEntity = resolveTau(sid) || sid || '';

        const a = states[tauEntity]?.attributes || {};

        /* Poster */
        const esc = (s) => String(s ?? '')
          .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
          .replace(/"/g,'&quot;').replace(/'/g,'&#39;');

        const resolveUrl = (raw) => {
          if (!raw) return null;
          const s = String(raw);
          return s.startsWith('/') ? location.origin + s : s;
        };

        const posterUrl = resolveUrl(a.image_url);

        const posterHtml = posterUrl
          ? '<div style="position:relative;width:90px;height:135px;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.32);">'
              + '<img src="' + esc(posterUrl) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:12px;display:block;" />'
              + '<div style="position:absolute;inset:0;border-radius:12px;pointer-events:none;'
                + 'box-shadow:var(--hemma-media-poster-highlight, inset 0 1px 1px -0.5px rgba(255,255,255,0.15), inset 0 -1px 1px -0.5px rgba(255,255,255,0.05));'
                + 'background:var(--hemma-media-poster-glow-top, linear-gradient(to bottom, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.12) 10%, rgba(255,255,255,0) 38%)), '
                + 'var(--hemma-media-poster-glow-bottom, linear-gradient(to top, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.07) 10%, rgba(255,255,255,0) 35%));"></div>'
            + '</div>'
          : '<div style="width:90px;height:135px;background:rgba(255,255,255,0.07);border-radius:12px;display:flex;align-items:center;justify-content:center;"><ha-icon icon="mdi:plex" style="--mdc-icon-size:32px;color:rgba(255,255,255,0.35);"></ha-icon></div>';

        const padTop = 24;
        const padBottom = 14;

        /* Card */
        const mainCard = {
          type: 'custom:button-card',
          entity: sid || tauEntity,
          tap_action: { action: 'none' },
          show_icon: false, show_name: false, show_label: false, show_state: false,
          variables: {
            tau_entity: tauEntity,
            pad_top: padTop,
            pad_bottom: padBottom,
          },
          styles: {
            card: [
              { border: 'none' },
              { padding: '0' },
              { background: 'var(--hemma-popup-chart-fill, rgba(0,0,0,0.26))' },
              { 'border-radius': 'var(--hemma-popup-row-radius, 20px)' },
              { 'backdrop-filter': 'var(--hemma-popup-plate-backdrop, none)' },
              { '-webkit-backdrop-filter': 'var(--hemma-popup-plate-backdrop, none)' },
              { 'box-shadow': 'var(--hemma-popup-plate-shadow, none)' },
              { '--ha-card-box-shadow': 'none' },
              { '--ha-card-border-color': 'transparent' },
            ],
            grid: [
              { 'grid-template-areas': '"c"' },
              { 'grid-template-columns': '1fr' },
            ],
            custom_fields: {
              poster: [
                { position: 'absolute' },
                { top: padTop + 'px' },
                { left: '28px' },
                { 'z-index': '2' },
              ],
              c: [{ 'justify-self': 'stretch' }],
            },
          },
          extra_styles: `[[[
            const tauEid = variables?.tau_entity || entity?.entity_id || '';
            const a = states[tauEid]?.attributes || entity?.attributes || {};
            const progress = Math.min(100, Math.max(0, parseFloat(a.progress_percent || '0') || 0));
            const remSecs = (() => {
              const t = String(a.stream_remaining || '');
              if (!t) return 0;
              const p = t.split(':').map(Number);
              return p.length === 3 ? p[0]*3600 + p[1]*60 + p[2] : p.length === 2 ? p[0]*60 + p[1] : 0;
            })();
            const isPlaying = (states[tauEid]?.state || '').toLowerCase() === 'playing';
            const totalSecs = (progress > 0 && progress < 100 && remSecs > 0)
              ? remSecs / (1 - progress / 100) : 0;
            const elapsedSecs = Math.max(0, totalSecs - remSecs);
            const animPart = (isPlaying && totalSecs > 0)
              ? \`animation: plexProgressFill \${totalSecs.toFixed(1)}s linear -\${elapsedSecs.toFixed(1)}s forwards;\`
              : '';
            return \`
              @keyframes plexProgressFill {
                from { width: 0%; }
                to { width: 100%; }
              }
              #plex-prog-fill { \${animPart} }
              :host {
                --ha-card-box-shadow: none !important;
                --button-card-box-shadow: none !important;
                --button-card-box-shadow-hover: none !important;
                --button-card-padding: 0px;
                overflow: visible !important;
              }
              ha-card {
                --ha-card-background: transparent !important;
                --card-background-color: transparent !important;
                --ha-card-box-shadow: none !important;
                --ha-card-border-color: transparent !important;
                overflow: visible !important;
                /* Here, not in styles.card: these are !important and beat an
                   inline style, so a transparent default left the player
                   floating on the room. will-change:auto because the theme's
                   will-change on ha-card makes the frost inert. */
                background: var(--hemma-popup-chart-fill, rgba(0,0,0,0.26)) !important;
                backdrop-filter: var(--hemma-popup-plate-backdrop, none) !important;
                -webkit-backdrop-filter: var(--hemma-popup-plate-backdrop, none) !important;
                border: none !important;
                border-radius: var(--hemma-popup-row-radius, 20px) !important;
                box-shadow: var(--hemma-popup-plate-shadow, none) !important;
                will-change: auto !important;
                cursor: default !important;
                position: relative !important;
                padding: 0 !important;
              }
              #container {
                padding: 0 !important;
                text-align: left !important;
                position: relative !important;
                z-index: 2 !important;
                overflow: visible !important;
              }
              /* button-card's .ellipsis class clips every custom_field tightly
               * to content, which cuts the poster's corner anti-aliasing and
               * shadow. Override #poster only - text truncation elsewhere still
               * relies on the shared class. */
              #poster { overflow: visible !important; }
              /* A phone sheet leaves the text column about 190px wide. The
                 avatar still says who is watching; the name is what does not
                 fit beside a title. */
              @media (max-width: 600px) {
                .plex-user-name { display: none !important; }
              }
              ha-ripple { display: none !important; }
              ha-card:hover { box-shadow: none !important; }
            \`;
          ]]]`,
          custom_fields: {
            poster: posterHtml,
            c: `[[[
              /* Resolution */
              const tauEid = variables?.tau_entity || entity?.entity_id || '';
              const a = states[tauEid]?.attributes || entity?.attributes || {};

              /* Helpers */
              const esc = (s) => String(s ?? '')
                .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
                .replace(/"/g,'&quot;').replace(/'/g,'&#39;');

              /* Media Data */
              const mediaType = (a.media_type || '').toLowerCase();
              const isEpisode = mediaType === 'episode';
              const showTitle = isEpisode
                ? (a.grandparent_title || a.full_title || _hemmaL('state.default.unknown', 'Unknown'))
                : (a.title || a.full_title || _hemmaL('state.default.unknown', 'Unknown'));
              const episodeTitle = isEpisode ? (a.title || '') : '';
              const seasonEpisode = isEpisode
                ? 'S' + (a.parent_media_index || '?') + ' · E' + (a.media_index || '?')
                : (a.year ? String(a.year) : '');

              const progress = Math.min(100, Math.max(0, parseFloat(a.progress_percent || '0') || 0));

              const remSecs = (() => {
                const t = String(a.stream_remaining || '');
                if (!t) return null;
                const p = t.split(':').map(Number);
                return p.length === 3 ? p[0]*3600 + p[1]*60 + p[2]
                     : p.length === 2 ? p[0]*60 + p[1] : null;
              })();
              const timeLeft = (remSecs == null || remSecs <= 0) ? ''
                : remSecs < 90   ? _hemmaT('time.less_than_min_left', 'Less than 1 min left')
                : remSecs < 3600 ? _hemmaT('time.min_left', '{n} min left', { n: Math.floor(remSecs/60) })
                : _hemmaT('time.hr_min_left', '{h} hr {m} min left', { h: Math.floor(remSecs/3600), m: Math.floor((remSecs%3600)/60) });

              /* Video / Audio Formatting */
              const fmtVCodec = (c) => {
                const m = {h264:'H.264',hevc:'H.265',h265:'H.265',av1:'AV1',vp9:'VP9',vc1:'VC1',mpeg4:'MPEG-4',mpeg2video:'MPEG-2'};
                return m[(c||'').toLowerCase()] || (c||'').toUpperCase();
              };
              const fmtACodec = (c) => {
                const m = {dts:'DTS',dca:'DTS','dts-hd ma':'DTS-HD MA','dts-hd':'DTS-HD',eac3:'EAC3','e-ac-3':'EAC3',ac3:'AC3',aac:'AAC',mp3:'MP3',truehd:'TrueHD',flac:'FLAC',opus:'Opus',pcm:'PCM'};
                return m[(c||'').toLowerCase()] || (c||'').toUpperCase();
              };
              const fmtCh = (l) => {
                const m = {'7.1':'7.1','5.1':'5.1','5.1(side)':'5.1','5.1(back)':'5.1',stereo:'Stereo','2.0':'Stereo',mono:'Mono','1.0':'Mono'};
                return m[(l||'').toLowerCase()] || l || '';
              };
              const fmtRes = (r) => { const m = {'4k':'4K','8k':'8K','2k':'2K'}; return m[(r||'').trim().toLowerCase()] || (r||''); };
              const fmtVideoDR = (dr) => {
                const d = (dr||'').toLowerCase();
                if (!d) return '';
                if (d.includes('dolby vision') && d.includes('hdr10+')) return 'Dolby Vision · HDR10+';
                if (d.includes('dolby vision') && d.includes('hdr10')) return 'Dolby Vision · HDR10';
                if (d.includes('dolby vision')) return 'Dolby Vision';
                if (d.includes('hdr10+')) return 'HDR10+';
                if (d.includes('hdr10')) return 'HDR10';
                if (d.includes('hdr')) return 'HDR';
                if (d === 'sdr') return 'SDR';
                return '';
              };
              const fmtAudioExtra = (prof) => {
                const p = (prof||'').toLowerCase();
                if (!p) return '';
                if (p.includes('atmos')) return 'Dolby Atmos';
                if (p.includes('truehd')) return 'TrueHD';
                if (p.includes('dts:x') || p.includes('dts-x')) return 'DTS:X';
                if (p.includes('auro-3d')) return 'Auro-3D';
                return '';
              };

              const videoRes = fmtRes(a.stream_video_full_resolution || (a.video_resolution ? a.video_resolution+'p' : ''));
              const videoCodec = fmtVCodec(a.stream_video_codec || a.video_codec || '');
              const vBrKbps = parseInt(a.stream_video_bitrate || '0');
              const videoBitrate = vBrKbps > 0 ? (vBrKbps >= 1000 ? window.hemmaNum(vBrKbps/1000, 1, 1)+' Mbps' : vBrKbps+' Kbps') : '';
              const videoDR = fmtVideoDR(a.stream_video_dynamic_range || a.video_dynamic_range || '');
              const hasDV = videoDR.startsWith('Dolby Vision');
              const videoDVExtra = hasDV ? 'Dolby Vision' : '';
              const videoDRLine = hasDV ? videoDR.replace('Dolby Vision · ', '').replace('Dolby Vision', '').trim() : videoDR;
              const videoStr = [videoRes, videoDRLine, videoCodec].filter(Boolean).join(' · ');

              const audioLang = a.stream_audio_language || a.audio_language || '';
              const audioCodec = fmtACodec(a.stream_audio_codec || a.audio_codec || '');
              const audioCh = fmtCh(a.stream_audio_channel_layout || a.audio_channel_layout || '');
              const audioStr = [audioLang, audioCodec, audioCh].filter(Boolean).join(' · ');
              const audioExtra = fmtAudioExtra(a.audio_profile || '');

              /* Stream Quality */
              const qualityProfile = a.quality_profile || '';
              const streamBrKbps = parseInt(a.stream_bitrate || a.bitrate || '0');
              const streamBrStr = streamBrKbps > 0
                ? (streamBrKbps >= 1000 ? window.hemmaNum(streamBrKbps/1000, 1, 1)+' Mbps' : streamBrKbps+' Kbps')
                : '';

              /* ip_address is NOT part of hasConn: without location or the local
               * flag an address cannot tell lan from wan. Geo is tooltip-only
               * and remote-only, since Tautulli derives it from the public ip
               * even on a lan session. */
              const locRaw = String(a.location || '').toLowerCase();
              const hasConn = !!(locRaw || a.local != null);
              const isLocal = locRaw ? locRaw === 'lan' : String(a.local ?? '') === '1';
              const relayed = String(a.relayed ?? '') === '1' || String(a.relay ?? '') === '1';
              const playerStr = String(a.player || a.device || a.platform || '').trim();
              const connValue = [
                hasConn ? (isLocal ? _hemmaT('media.local', 'Local') : _hemmaT('media.remote', 'Remote')) : '',
                playerStr,
              ].filter(Boolean).join(' · ');
              const connHint = [
                (hasConn && !isLocal)
                  ? ([a.geo_city || '', a.geo_region || ''].filter(Boolean).join(', ')
                     || String(a.geo_country || ''))
                  : '',
                relayed ? _hemmaT('media.relay_note', 'Proxied by Plex Relay rather than served directly') : '',
              ].filter(Boolean).join(' — ');

              /* Doubled backslashes, and they must stay: this block is a template
               * literal, so the JS engine consumes escapes BEFORE button-card
               * evals it. A single \\s arrives as a bare s and matches the wrong
               * thing silently. */
              const decisionLabel = (raw) => raw === 'direct play' ? _hemmaT('media.direct_play', 'Direct Play')
                : raw === 'direct stream' || raw === 'copy' ? _hemmaT('media.direct_stream', 'Direct Stream')
                : raw === 'transcode' ? _hemmaT('media.transcode', 'Transcode')
                : raw ? raw.replace(/(^|\\s)\\S/g, c => c.toUpperCase()) : '';
              const decisionColor = (raw) => raw === 'direct play'
                ? 'var(--hemma-popup-primary-color,#00c3d0)'
                : raw === 'direct stream' || raw === 'copy'
                ? 'var(--hemma-popup-yellow-color,#ffd600)'
                : raw === 'transcode' ? 'var(--hemma-popup-orange-color,#ff9230)'
                : 'rgba(255,255,255,0.4)';

              /* Transcode Chips - Video */
              const tdRaw = (a.transcode_decision || a.stream_video_decision || '').toLowerCase();
              const tdLabel = decisionLabel(tdRaw);
              const tdColor = decisionColor(tdRaw);

              /* Transcode Chips - Audio */
              const adRaw = (a.stream_audio_decision || a.audio_decision || '').toLowerCase();
              const adLabel = decisionLabel(adRaw);
              const adColor = decisionColor(adRaw);

              /* An indicator, not a control: a Plex session exposes no transport.
               * 14px against the text's 13px, and a shade more alpha: these
               * glyphs fill ~15 of 24 viewBox units, so matching the numbers
               * leaves the triangle reading weedy. Optical, not arithmetic. */
              const rawState = (states[tauEid]?.state || entity?.state || '').toLowerCase();
              const svgGlyph = (inner) => '<svg width="14" height="14" viewBox="0 0 24 24" style="flex-shrink:0;display:block;fill:rgba(255,255,255,0.58);">' + inner + '</svg>';
              const stateIconHtml = rawState === 'playing'   ? svgGlyph('<path d="M8.2 4.6a1.2 1.2 0 0 0-1.85 1.01v12.78A1.2 1.2 0 0 0 8.2 19.4l10.1-6.39a1.2 1.2 0 0 0 0-2.02L8.2 4.6z"/>')
                : rawState === 'paused'     ? svgGlyph('<rect x="6" y="4.5" width="4.2" height="15" rx="1.7"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.7"/>')
                : rawState === 'buffering'  ? svgGlyph('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>')
                : rawState === 'stopped'    ? svgGlyph('<rect x="6" y="6" width="12" height="12" rx="2.4"/>')
                : '';

              /* User. The device tooltip only earns its keep when device and
               * player actually differ ("Apple TV → Living Room") - the player
               * is on the Connection tile now, so when they match, as they do on
               * a phone, this was just "iPhone → iPhone". */
              const userName = a.user_friendly_name || a.user || '';
              const userThumb = a.user_thumb || '';
              const devName = String(a.device || '').trim();
              const deviceStr = (devName && devName !== playerStr)
                ? [devName, playerStr].filter(Boolean).join(' → ')
                : '';

              /* HTML Fragments */
              /* Rounded square rather than a circle, so the avatar matches the
               * poster beside it. The rim is an inset box-shadow - a border
               * would pull the background-image away from the rounded edge. */
              const thumbUrl = userThumb.replace(/[()'" ]/g, encodeURIComponent);
              const avatarHtml = userThumb
                ? '<div style="width:28px;height:28px;border-radius:20%;flex-shrink:0;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,0.14);background:rgba(255,255,255,0.1) url(' + thumbUrl + ') center/cover no-repeat;"></div>'
                : '<div style="width:28px;height:28px;border-radius:20%;background:rgba(255,255,255,0.1);flex-shrink:0;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(255,255,255,0.14);"><ha-icon icon="mdi:account" style="--mdc-icon-size:16px;width:16px;height:16px;color:rgba(255,255,255,0.45);"></ha-icon></div>';

              const userBlock = (userName || userThumb)
                ? '<div style="display:flex;align-items:center;gap:9px;flex-shrink:0;"'
                    + (deviceStr ? ' title="' + esc(deviceStr) + '"' : '') + '>'
                    + (userName ? '<span class="plex-user-name" style="font-size:13px;font-weight:500;letter-spacing:-0.08px;color:rgba(255,255,255,0.72);white-space:nowrap;">' + esc(userName) + '</span>' : '')
                    + avatarHtml
                  + '</div>'
                : '';

              /* Type scale */
              const fsTitle = 'clamp(18px, 4.6vw, 20px)';
              const fsMeta = '14px';
              const fsValue = '15px';
              const fsCaption = '13px';

              const tilePrimary = 'var(--hemma-popup-tiles-text-primary, rgba(255,255,255,0.95))';
              const tileSecondary = 'var(--hemma-popup-tiles-text-secondary, rgba(255,255,255,0.75))';
              const tileMuted = 'var(--hemma-popup-tiles-text-muted, rgba(255,255,255,0.52))';

              /* Glass tiles */
              /* Flat. These sit INSIDE the player's own plate, so they get a
                 fill and nothing else: a specular rim would make them read as
                 glass objects resting on a surface that is not glass, and a
                 drop shadow inside a shadowed plate just muddies both. */
              const tileStyle = 'display:flex;flex-direction:column;box-sizing:border-box;'
                + 'flex:1 1 calc(50% - 4px);min-width:min(100%, 220px);'
                + 'padding:18px 18px 16px 18px;'
                + 'border-radius:var(--hemma-popup-row-radius, 20px);'
                + 'background:var(--hemma-media-tile-fill, rgba(255,255,255,0.055));';

              const tileHead = (icon, label, status, statusColor) =>
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:9px;">'
                  + '<div style="display:flex;align-items:center;gap:7px;min-width:0;">'
                    + '<ha-icon icon="' + icon + '" style="--mdc-icon-size:14px;width:14px;height:14px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:' + tileMuted + ';"></ha-icon>'
                    + '<span style="font-size:' + fsCaption + ';font-weight:400;letter-spacing:-0.01em;white-space:nowrap;color:' + tileSecondary + ';">' + esc(label) + '</span>'
                  + '</div>'
                  + (status ? '<span style="font-size:' + fsCaption + ';font-weight:500;letter-spacing:-0.01em;white-space:nowrap;color:' + statusColor + ';">' + esc(status) + '</span>' : '')
                + '</div>';

              const tileValue = (text) =>
                '<span style="font-size:' + fsValue + ';font-weight:500;line-height:1.35;letter-spacing:-0.2px;color:' + tilePrimary + ';">' + esc(text) + '</span>';

              const tileSub = (text) => text
                ? '<span style="font-size:' + fsCaption + ';font-weight:400;line-height:1.3;margin-top:4px;color:' + tileMuted + ';">' + esc(text) + '</span>'
                : '';

              const videoTile = '<div style="' + tileStyle + '">'
                + tileHead('mdi:movie-open-outline', _hemmaT('media.video', 'Video'), tdLabel, tdColor)
                + tileValue(videoStr || '—')
                + tileSub(videoDVExtra)
              + '</div>';

              const audioTile = '<div style="' + tileStyle + '">'
                + tileHead('mdi:volume-high', _hemmaT('media.audio', 'Audio'), adLabel, adColor)
                + tileValue(audioStr || '—')
                + tileSub(audioExtra)
              + '</div>';

              const qualityTile = '<div style="' + tileStyle + '">'
                + tileHead('mdi:quality-high', _hemmaT('media.quality', 'Quality'), '', '')
                + tileValue([qualityProfile, streamBrStr].filter(Boolean).join(' · ') || '—')
              + '</div>';

              /* Relay gets the status slot rather than a line of its own - it is
               * the same kind of fact as Transcode, and worth the orange: a
               * relayed stream is proxied by Plex instead of coming from the
               * server directly, and is bandwidth-capped. */
              const connectionTile = '<div style="' + tileStyle + '"'
                  + (connHint ? ' title="' + esc(connHint) + '"' : '') + '>'
                + tileHead(isLocal ? 'mdi:lan-connect' : 'mdi:earth', _hemmaT('media.connection', 'Connection'),
                    relayed ? _hemmaT('media.relayed', 'Relayed') : '', 'var(--hemma-popup-orange-color,#ff9230)')
                + tileValue(connValue || '—')
              + '</div>';

              /* Scrubber */
              const progressHtml = '<div style="margin-top:14px;height:4px;border-radius:999px;overflow:hidden;background:var(--hemma-popup-progress-track, rgba(255,255,255,0.16));">'
                + '<div id="plex-prog-fill" style="height:100%;width:' + progress.toFixed(1) + '%;border-radius:999px;background:linear-gradient(90deg,#D28512,#e5a00d 55%,#F2BC1A);"></div>'
              + '</div>';

              /* Keep every line single-line: the poster is pinned 50px from the
               * top while this column centres against a 135px spacer, so a
               * taller column slides out from under it. */
              return '<div style="text-align:left;position:relative;">'
                + '<div style="padding:' + (variables?.pad_top ?? 24) + 'px 28px 26px 28px;display:flex;align-items:center;gap:20px;">'
                  + '<div style="width:90px;height:135px;flex-shrink:0;"></div>'
                  + '<div style="display:flex;flex-direction:column;min-width:0;flex:1;text-align:left;">'
                    /* The title gets the whole line - it is the one thing here that
                       must not be cut. Who is watching is secondary, so it drops
                       to the metadata line's trailing edge. */
                    /* The title wraps rather than truncating, which is what lets the
                       viewer share the row. On a phone the name drops and the
                       avatar stands alone. */
                    + '<div style="display:flex;align-items:flex-start;gap:12px;">'
                      + '<div style="flex:1;min-width:0;font-size:' + fsTitle + ';font-weight:700;letter-spacing:-0.4px;color:#fff;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">' + esc(showTitle) + '</div>'
                      + '<div style="flex:none;">' + userBlock + '</div>'
                    + '</div>'
                    + (episodeTitle ? '<div style="font-size:' + fsMeta + ';font-weight:500;letter-spacing:-0.2px;color:rgba(255,255,255,0.8);line-height:1.35;margin-top:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(episodeTitle) + '</div>' : '')
                    + (seasonEpisode ? '<div style="font-size:' + fsMeta + ';font-weight:400;letter-spacing:-0.2px;color:rgba(255,255,255,0.5);line-height:1.35;margin-top:10px;">' + esc(seasonEpisode) + '</div>' : '')
                    + progressHtml
                    + (timeLeft ? '<div style="display:flex;align-items:center;gap:6px;margin-top:9px;">'
                        + stateIconHtml
                        + '<span style="font-size:' + fsCaption + ';font-weight:400;letter-spacing:-0.08px;color:rgba(255,255,255,0.5);">' + esc(timeLeft) + '</span>'
                      + '</div>' : '')
                  + '</div>'
                + '</div>'
                + '<div style="padding:0 28px ' + (variables?.pad_bottom ?? 14) + 'px 28px;display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;">'
                  + videoTile
                  + audioTile
                  + qualityTile
                  + connectionTile
                + '</div>'
              + '</div>';
            ]]]`,
          },
        };

        return mainCard;
      };
    }
})();

// ── Mobile wallpaper ─────────────────────────────────────────────────────────
(function () {
  const MOBILE_MQ = window.matchMedia('(max-width: 767px), (max-height: 500px)');
  const MOBILE_RE = /^\/[^/]*[-_]mobile(\/|$)/i;
  const WALLPAPER_JS = 3;
  if ((window.__hemmaWallpaperJs || 0) >= WALLPAPER_JS) return;
  window.__hemmaWallpaperJs = WALLPAPER_JS;
  try {
    document.documentElement.style.setProperty(
      '--hemma-wallpaper-js', String(WALLPAPER_JS));
  } catch (e) {}

  // Phone landscape needs its own query: MOBILE_MQ matches 393x852 and 852x393 alike.
  const LANDSCAPE_MQ = window.matchMedia('(orientation: landscape) and (max-height: 500px)');

  // ── Background injection ─────────────────────────────────────────────────────

  const SAFE = 'var(--hemma-sat, env(safe-area-inset-top, 0px))';
  const off = (v) => `calc(${v} + ${SAFE})`;

  const BG = {
    image:
      'linear-gradient(to bottom,'
      + ' var(--hemma-mobile-hero-tint-top, rgba(170,170,170,0.30)) 0%,'
      + ' var(--hemma-mobile-hero-tint-bot, rgba(170,170,170,0.12))'
      + ` ${off('var(--hemma-mobile-hero-wash-mid, 34%)')},`
      + ` transparent ${off('var(--hemma-mobile-hero-wash-end, 70%)')}),`
      // Same order as the card's ::before, or the two meshes disagree.
      + ' radial-gradient('
      + ' var(--hemma-mobile-hero-mesh-a-size, 120% 46%) at'
      + ' var(--hemma-mobile-hero-mesh-a-pos, 18% 58%),'
      + ' var(--hemma-mobile-hero-mesh-a, transparent) 0%,'
      + ' transparent 72%),'
      + ' radial-gradient('
      + ' var(--hemma-mobile-hero-mesh-b-size, 130% 50%) at'
      + ' var(--hemma-mobile-hero-mesh-b-pos, 88% 92%),'
      + ' var(--hemma-mobile-hero-mesh-b, transparent) 0%,'
      + ' transparent 70%),'
      + ' linear-gradient(var(--hemma-mobile-hero-angle, 190deg),'
      + ` transparent ${off('var(--hemma-mobile-hero-fade-start, 0%)')},`
      + ' var(--hemma-mobile-hero-c-handoff, #967f67)'
      + ` ${off('var(--hemma-mobile-hero-p-handoff, 33%)')},`
      + ' var(--hemma-mobile-hero-c-upper, #7e6d59)'
      + ` ${off('var(--hemma-mobile-hero-p-upper, 43%)')},`
      + ' var(--hemma-mobile-hero-c-mid, #685a4b)'
      + ` ${off('var(--hemma-mobile-hero-p-mid, 63%)')},`
      + ' var(--hemma-mobile-hero-c-lower, #51473d)'
      + ` ${off('var(--hemma-mobile-hero-p-lower, 83%)')},`
      + ' var(--hemma-mobile-hero-c-base, #3b352e)'
      + ` ${off('var(--hemma-mobile-hero-p-base, 100%)')}),`
      + ' var(--hemma-mobile-hero-img, url("/Hemma/hemma_assets/rooms/home-demo.jpg"))',
    sizePortrait: '100% 100%, 100% 100%, 100% 100%, 100% 100%, auto '
      + off('var(--hemma-mobile-hero-height, 36.5%)'),
    sizeLandscape: '100% 100%, 100% 100%, 100% 100%, 100% 100%, 100% auto',
    position: '0 0, 0 0, 0 0, 0 0, '
      + 'var(--hemma-mobile-hero-x, 50%) var(--hemma-mobile-hero-y, 0%)',
    color: 'var(--hemma-mobile-hero-floor, #3b352e)',
  };

  function applyHtmlBackground() {
    if (!MOBILE_MQ.matches) return;
    const h = document.documentElement;
    if (!MOBILE_RE.test(__loc.pathname)) {
      h.style.backgroundImage = 'none';
      h.style.backgroundColor = 'var(--primary-background-color, #0d1117)';
      return;
    }
    h.style.backgroundImage    = BG.image;
    h.style.backgroundSize     = LANDSCAPE_MQ.matches ? BG.sizeLandscape : BG.sizePortrait;
    h.style.backgroundPosition = BG.position;
    h.style.backgroundRepeat   = 'no-repeat';
    h.style.backgroundColor    = BG.color;
  }

  // ── Gradient sampling ────────────────────────────────────────────────────────
  const SAMPLE_KEYS = ['handoff', 'upper', 'mid', 'lower', 'base'];
  // VERSIONED: bump this whenever paletteFrom's shape changes, or a cached palette wins forever.
  const CACHE_PREFIX = 'hemma-hero-sample:v2:';
  const CACHE_ROOT = 'hemma-hero-sample:';

  const CACHE_FIELDS = SAMPLE_KEYS.concat(['meshA', 'meshB']);

  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_ROOT) && !k.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(k);
      }
    }
  } catch (e) {}

  const clamp8 = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const hex = (c) => '#' + c.map((v) => clamp8(v).toString(16).padStart(2, '0')).join('');
  const mute = (c, k) => { const l = lum(c); return c.map((v) => v + (l - v) * k); };
  const atLum = (c, target) => { const l = lum(c) || 1; return c.map((v) => v * target / l); };
  const warmth = (c) => c[0] - c[2];

  function readVarUrl(name) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name);
    const m = raw && raw.match(/url\(\s*['"]?([^'")]+)['"]?\s*\)/);
    return m ? m[1] : null;
  }

  function handoffRow() {
    const cs = getComputedStyle(document.documentElement);
    const pct = (name, dflt) => {
      const v = parseFloat(cs.getPropertyValue(name));
      return Number.isFinite(v) ? v / 100 : dflt;
    };
    const photoFrac = pct('--hemma-mobile-hero-height', 0.31);
    const pHandoff = pct('--hemma-mobile-hero-p-handoff', 0.30);
    if (!Number.isFinite(photoFrac) || photoFrac <= 0) return 0.85;
    return Math.max(0.05, Math.min(1, pHandoff / photoFrac));
  }

  function paletteFrom(img, slot) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw || !ih) return null;
    const w = 64, h = Math.max(8, Math.round(w * ih / iw));
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    let data;
    try { data = ctx.getImageData(0, 0, w, h).data; } catch (e) { return null; }

    const band = (y0, y1) => {
      const a = Math.max(0, Math.floor(y0 * h));
      const b = Math.min(h, Math.max(a + 1, Math.ceil(y1 * h)));
      let r = 0, g = 0, bl = 0, n = 0;
      for (let y = a; y < b; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          r += data[i]; g += data[i + 1]; bl += data[i + 2]; n++;
        }
      }
      return n ? [r / n, g / n, bl / n] : [128, 128, 128];
    };

    const row = Math.min(handoffRow(), 0.92);
    const handoff = band(row - 0.06, row + 0.02);
    // The subject: the house fills the middle of a home photo.
    const body = band(0.30, 0.75);

    const cs = getComputedStyle(document.documentElement);
    const num = (name, dflt) => {
      const v = parseFloat(cs.getPropertyValue(name));
      return Number.isFinite(v) ? v : dflt;
    };
    const lift = num('--hemma-mobile-hero-sample-lift', 0.86);
    const depth = num('--hemma-mobile-hero-sample-depth-' + slot, slot === 'night' ? 0.47 : 0.60);
    const muteTop = num('--hemma-mobile-hero-sample-mute-top', 0.41);
    const muteBase = num('--hemma-mobile-hero-sample-mute-base', 0.63);

    const anchor = (slot === 'night')
      ? (warmth(handoff) <= warmth(body) ? handoff : body)
      : (warmth(body) >= warmth(handoff) ? body : handoff);

    const lStart = lift * (lum(handoff) + lum(body)) / 2;
    const lEnd = Math.max(16, lStart * depth);

    let meshOut = null;

    // ── Mesh fields ──────────────────────────────────────────────────────
    const cell = (x0, x1, y0, y1) => {
      const a = Math.max(0, Math.floor(y0 * h)), b = Math.min(h, Math.ceil(y1 * h));
      const c = Math.max(0, Math.floor(x0 * w)), d = Math.min(w, Math.ceil(x1 * w));
      let r = 0, g = 0, bl = 0, n = 0;
      for (let y = a; y < b; y++) {
        for (let x = c; x < d; x++) {
          const i = (y * w + x) * 4;
          r += data[i]; g += data[i + 1]; bl += data[i + 2]; n++;
        }
      }
      return n ? [r / n, g / n, bl / n] : null;
    };
    const mTop = num('--hemma-mobile-hero-mesh-sample-top', 55) / 100;
    const mBot = num('--hemma-mobile-hero-mesh-sample-bottom', 94) / 100;
    const ROWS = 3, COLS = 6;
    const span = Math.max(0.01, (mBot - mTop) / ROWS);
    const cells = [];
    for (let gy = 0; gy < ROWS; gy++) {
      for (let gx = 0; gx < COLS; gx++) {
        const c = cell(gx / COLS, (gx + 1) / COLS, mTop + gy * span, mTop + (gy + 1) * span);
        if (c) cells.push(c);
      }
    }
    if (cells.length >= 2) {
      cells.sort((p, q) => warmth(p) - warmth(q));
      const half = Math.max(1, Math.floor(cells.length / 2));
      const meanOf = (arr) => [0, 1, 2].map((i) =>
        arr.reduce((t, c) => t + c[i], 0) / arr.length);
      const cooler = meanOf(cells.slice(0, half));
      const warmer = meanOf(cells.slice(-half));

      const lMesh = lum(body) * num('--hemma-mobile-hero-mesh-lum', 0.95);
      const kMesh = num('--hemma-mobile-hero-mesh-mute', 0.45);
      const aA = num('--hemma-mobile-hero-mesh-a-alpha-' + slot, 0.46);
      const aB = num('--hemma-mobile-hero-mesh-b-alpha-' + slot, 0.42);
      const asRgba = (c, alpha) => {
        const v = mute(atLum(c, lMesh), kMesh).map(clamp8);
        return `rgba(${v[0]},${v[1]},${v[2]},${alpha})`;
      };
      meshOut = { a: asRgba(warmer, aA), b: asRgba(cooler, aB) };
    }

    const pal = {};
    if (meshOut) { pal.meshA = meshOut.a; pal.meshB = meshOut.b; }
    SAMPLE_KEYS.forEach((k, i) => {
      const t = i / (SAMPLE_KEYS.length - 1);
      pal[k] = hex(mute(atLum(anchor, lStart + (lEnd - lStart) * t),
                        muteTop + (muteBase - muteTop) * t));
    });
    return pal;
  }

  function publish(slot, pal) {
    if (!pal) return;
    const h = document.documentElement;
    SAMPLE_KEYS.forEach((k) => h.style.setProperty(`--hemma-sampled-${slot}-${k}`, pal[k]));
    if (pal.meshA) h.style.setProperty(`--hemma-sampled-${slot}-mesh-a`, pal.meshA);
    if (pal.meshB) h.style.setProperty(`--hemma-sampled-${slot}-mesh-b`, pal.meshB);
  }

  function sampleInto(slot, url) {
    if (!url) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const key = `${CACHE_PREFIX}${url}|${slot}|${handoffRow().toFixed(2)}`;
      let pal = null;
      try {
        const hit = JSON.parse(localStorage.getItem(key) || 'null');
        if (hit && CACHE_FIELDS.every((f) => typeof hit[f] === 'string')) pal = hit;
      } catch (e) {}
      if (!pal) {
        pal = paletteFrom(img, slot);
        try { if (pal) localStorage.setItem(key, JSON.stringify(pal)); } catch (e) {}
      }
      publish(slot, pal);
    };
    img.onerror = () => {};
    img.src = url;
  }

  let _sampledFor = null;
  function sampleWallpapers(attempt) {
    if (!MOBILE_MQ.matches) return;
    const day = readVarUrl('--hemma-mobile-hero-img-day');
    const night = readVarUrl('--hemma-mobile-hero-img-night');
    if (!day && !night) {
      if ((attempt || 0) < 20) setTimeout(() => sampleWallpapers((attempt || 0) + 1), 250);
      return;
    }
    const sig = `${day}|${night}|${handoffRow().toFixed(2)}`;
    if (sig === _sampledFor) return;
    _sampledFor = sig;
    sampleInto('day', day);
    sampleInto('night', night);
  }

  // ── Boot ─────────────────────────────────────────────────────────────────────
  function init() {
    applyHtmlBackground();
    sampleWallpapers();
  }

  function waitForHA() {
    if (document.querySelector('home-assistant')) {
      init();
    } else {
      requestAnimationFrame(waitForHA);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', waitForHA);
  } else {
    waitForHA();
  }

  window.addEventListener('location-changed', () => setTimeout(applyHtmlBackground, 50), true);
  window.addEventListener('popstate', () => setTimeout(applyHtmlBackground, 50), true);
  MOBILE_MQ.addEventListener('change', () => { applyHtmlBackground(); sampleWallpapers(); });
  window.addEventListener('orientationchange', () => setTimeout(() => {
    applyHtmlBackground();
    sampleWallpapers();
  }, 120));
  LANDSCAPE_MQ.addEventListener('change', applyHtmlBackground);
  // The wallpaper is keyed on dark mode, so repaint when the OS flips it.
  window.matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', applyHtmlBackground);
})();


// ── Navigation ───────────────────────────────────────────────────────────────
(function () {
  var _hemmaT = function (k, en, v) {
    if (typeof window._hemmaT === 'function') return window._hemmaT(k, en, v);
    var s = String(en);
    if (v) for (var p in v) s = s.split('{' + p + '}').join(String(v[p]));
    return s;
  };
  if (customElements.get('hemma-nav')) return;

  const CHEVRON =
    "data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%3E" +
    "%3Cpath%20d%3D'M8.59%2C16.58L13.17%2C12L8.59%2C7.41L10%2C6L16%2C12L10%2C18L8.59%2C16.58Z'%2F%3E%3C%2Fsvg%3E";

  const MENU_CSS = `
    .hemma-nav-menu > button { background: transparent; transition: background .12s ease; }
    .hemma-nav-menu > button:hover, .hemma-nav-menu > button:focus, .hemma-nav-menu > button.on {
      background: var(--hemma-menu-lit, rgba(255,255,255,0.18)); }
    @media (prefers-reduced-motion: reduce) {
      .hemma-nav-menu > button { transition: none; }
    }
  `;

  // The theme writes its vars inline on <html>, so the override sits on body.
  if (!document.getElementById('hemma-tablet-dialog-css')) {
    const el = document.createElement('style');
    el.id = 'hemma-tablet-dialog-css';
    el.textContent = '@media (pointer: coarse) and (min-width: 768px) and (min-height: 501px), (hover: none) and (min-width: 768px) and (min-height: 501px) {'
      + ' body { --dialog-surface-margin-top: initial; } }';
    document.head.appendChild(el);
  }

  // Safari's gray tap box over HA's switches and rows; it is inherited, so one rule reaches every dialog's shadow tree.
  if (!document.getElementById('hemma-tap-css')) {
    const el = document.createElement('style');
    el.id = 'hemma-tap-css';
    // The theme's clear divider color also cleared HA's form field outlines, which then showed only on hover.
    el.textContent = 'html { -webkit-tap-highlight-color: transparent; --ha-color-border-neutral-quiet: rgba(255,255,255,0.3) !important; }'
      + 'html.hemma-hv.hv-light { --ha-color-border-neutral-quiet: rgba(0,0,0,0.18) !important; }';
    document.head.appendChild(el);
  }

  // Glass Focus on Mac and iPad: the softened photo carries the blur, so the card adds none and no flat tint; Overview copies the card's recipe and keeps its own.
  if (!document.getElementById('hemma-glass-look-css')) {
    const el = document.createElement('style');
    el.id = 'hemma-glass-look-css';
    el.textContent = '@media (min-width: 768px) and (min-height: 501px) { html:not(.hemma-hv):not(.hv-ov) { --hero-tint: transparent !important; --hemma-hv-blur: 0px;'
      + ' --hemma-glass-wash-day: radial-gradient(70% 55% at 0% 58%, rgba(30,30,32,0.42) 0%, rgba(30,30,32,0.18) 50%, rgba(30,30,32,0) 80%), linear-gradient(to bottom, rgba(30,30,32,0.22) 0%, rgba(30,30,32,0) 15%), radial-gradient(70% 60% at 88% 6%, rgba(255,252,246,0.20) 0%, rgba(255,252,246,0) 65%), linear-gradient(to top, rgba(250,247,242,0.30) 0%, rgba(250,247,242,0.14) 22%, rgba(250,247,242,0) 45%);'
      + ' --hemma-glass-wash-night: radial-gradient(70% 55% at 0% 58%, rgba(20,19,18,0.50) 0%, rgba(20,19,18,0.22) 50%, rgba(20,19,18,0) 80%), linear-gradient(to bottom, rgba(20,19,18,0.28) 0%, rgba(20,19,18,0) 15%), radial-gradient(70% 60% at 88% 6%, rgba(255,236,214,0.12) 0%, rgba(255,236,214,0) 65%), linear-gradient(to top, rgba(255,236,214,0.18) 0%, rgba(255,236,214,0.08) 22%, rgba(255,236,214,0) 45%), linear-gradient(rgba(20,19,18,0.08), rgba(20,19,18,0.08)), linear-gradient(rgba(255,255,255,0.06), rgba(255,255,255,0.06)); } }';
    document.head.appendChild(el);
  }
  // Glass with dark text by day: light glass, dark ink.
  if (!document.getElementById('hemma-glass-ink-css')) {
    const el = document.createElement('style');
    el.id = 'hemma-glass-ink-css';
    el.textContent = '@media (min-width: 768px) and (min-height: 501px) { html.hg-ink-d:not(.hemma-hv) { --hemma-glass-wash-day: linear-gradient(to bottom, rgba(250,248,244,0.34) 0%, rgba(250,248,244,0.16) 45%, rgba(250,248,244,0.26) 100%) !important; --hv-wx-filter: brightness(0) opacity(0.82); --hemma-ov-scrim: rgba(250,248,244,0.30); --hemma-ov-top: none; --hero-tint: transparent !important; --hemma-ov-wx-shadow: none; --hemma-ov-wx-img: brightness(0) opacity(0.82); --hemma-ov-wx-sub: rgba(0,0,0,0.55); --hemma-puck-num-off: rgba(0,0,0,0.62); --badge-active-color: rgba(28,28,30,0.86) !important; --badge-active-title: #fff !important; --badge-active-sub: rgba(255,255,255,0.7) !important; --badge-title-inactive-selected: rgba(255,255,255,0.8) !important; --hemma-sel-badge-tone-yellow: #F8D849; --hemma-sel-badge-climate-color: #6DD0F9; --hemma-sel-badge-temp-very-cold-color: #7DA8FF; --hemma-sel-badge-temp-cool-color: #6DD0F9; --hemma-sel-badge-temp-comfortable-color: #65DB7C; --hemma-sel-badge-temp-warm-color: #F8D849; --hemma-sel-badge-temp-hot-color: #FFA552; --hemma-sel-badge-temp-very-hot-color: #FF6961; --hemma-sel-badge-presence-home-color: #65DB7C; --hemma-sel-badge-presence-away-color: #F8D849; --hemma-sel-badge-security-color: #63D7C3; --hemma-sel-badge-energy-color: #65DB7C; --hemma-sel-badge-energy-low-color: #65DB7C; --hemma-sel-badge-energy-medium-color: #F8D849; --hemma-sel-badge-energy-high-color: #FFA552; --hemma-sel-badge-energy-very-high-color: #FF6961; --hemma-hero-ink: #111; --hv-ink: #111; --hv-sub: rgba(0,0,0,0.55); --hv-np-ink: #111; --hv-np-sub2: rgba(0,0,0,0.55); --hv-np-track2: rgba(0,0,0,0.16); --hv-np-glyph: rgba(0,0,0,0.85); --hemma-badge-bg: rgba(255,255,255,0.72); --badge-blur: 20px; --hemma-badge-title-color: #111; --hemma-badge-sub-color: rgba(0,0,0,0.58); --badge-title-inactive: rgba(0,0,0,0.62) !important; --hv-tab-fill: rgba(255,255,255,0.55); --hv-nav-active: rgba(255,255,255,0.88); --hemma-nav-label-color: #111; --hemma-pill-fill: rgba(255,255,255,0.55) !important; --hemma-pill-divider: rgba(0,0,0,0.16) !important; --hemma-chrome-ink: #111; --hemma-status-shadow: none; --hv-sb-fill: #111; --hv-sb-track: rgba(0,0,0,0.32); --hemma-bell-filter: brightness(0) opacity(0.82); --hemma-assist-filter: brightness(0) opacity(0.82); --hemma-settings-ink: rgba(28,28,30,0.82); --hemma-entity-background: rgba(255,255,255,0.42) !important; --hemma-entity-name: rgba(0,0,0,0.85) !important; --hemma-entity-state: rgba(0,0,0,0.55) !important; --hemma-icon-circle-bg: rgba(0,0,0,0.08) !important; --hv-icon-off: rgba(0,0,0,0.62); --hv-icon-off-light: rgba(0,0,0,0.62); --hemma-icon-inactive-fallback-color: rgba(0,0,0,0.62) !important; --hemma-scene-name-off: rgba(0,0,0,0.85); --hemma-scene-icon-off: rgba(0,0,0,0.08); --hv-side-fill: rgba(255,255,255,0.55); --hv-side-on: rgba(255,255,255,0.7); } html:not(.hemma-hv):not(.hg-ink-d) { --hemma-badge-bg: rgba(0,0,0,0.30); --badge-blur: 20px; --hemma-badge-tone-yellow: #F8D849; --hemma-badge-climate-color: #6DD0F9 !important; --hemma-badge-temp-very-cold-color: #7DA8FF !important; --hemma-badge-temp-cool-color: #6DD0F9 !important; --hemma-badge-temp-comfortable-color: #65DB7C !important; --hemma-badge-temp-warm-color: #F8D849 !important; --hemma-badge-temp-hot-color: #FFA552 !important; --hemma-badge-temp-very-hot-color: #FF6961 !important; --hemma-badge-presence-home-color: #65DB7C !important; --hemma-badge-presence-away-color: #F8D849 !important; --hemma-badge-security-color: #63D7C3 !important; --hemma-badge-energy-color: #65DB7C !important; --hemma-badge-energy-low-color: #65DB7C !important; --hemma-badge-energy-medium-color: #F8D849 !important; --hemma-badge-energy-high-color: #FFA552 !important; --hemma-badge-energy-very-high-color: #FF6961 !important; } }';
    document.head.appendChild(el);
  }

  // A touch tablet's nav bar and corner capsule sit beside the notifications' glass, so their edge light is a step brighter there.
  if (!document.getElementById('hemma-tablet-pill-css')) {
    const el = document.createElement('style');
    el.id = 'hemma-tablet-pill-css';
    el.textContent = '@media (pointer: coarse) and (min-width: 768px) and (min-height: 501px), (hover: none) and (min-width: 768px) and (min-height: 501px) { html:not(.hemma-hv) body {'
      + ' --hemma-pill-highlight: brightness(1.5);'
      + ' --hemma-pill-rim: inset 0 0.5px 0 rgba(255,255,255,0.14), inset 0 -0.5px 0 rgba(255,255,255,0.14),'
      + ' inset 0 3px 4px -3px rgba(255,255,255,0.18), inset 0 -3px 4px -3px rgba(255,255,255,0.13); } }';
    document.head.appendChild(el);
  }

  function ensureMenuCss() {
    if (document.getElementById('hemma-nav-menu-css')) return;
    const el = document.createElement('style');
    el.id = 'hemma-nav-menu-css';
    el.textContent = MENU_CSS;
    document.head.appendChild(el);
  }

  const tplCache = new Map();

  function isTpl(v) {
    return typeof v === 'string' && v.trim().slice(0, 3) === '[[[';
  }

  function compile(src) {
    if (tplCache.has(src)) return tplCache.get(src);
    let fn = null;
    try {
      const body = String(src).trim().replace(/^\[\[\[/, '').replace(/\]\]\]$/, '');
      fn = new Function('hass', 'states', 'entity', 'variables', body);
    } catch (_) {}
    tplCache.set(src, fn);
    return fn;
  }

  function evalTpl(src, hass, fallback) {
    const fn = compile(src);
    if (!fn) return fallback;
    try {
      const r = fn(hass, hass && hass.states, null, {});
      return r === undefined ? fallback : r;
    } catch (_) {
      return fallback;
    }
  }

  function resolve(v, hass, fallback) {
    return isTpl(v) ? evalTpl(v, hass, fallback) : (v === undefined ? fallback : v);
  }

  function normalize(p) {
    return String(p || '').replace(/\/+$/, '') || '/';
  }

  function navigate(url) {
    if (!url) return;
    if (normalize(url) === normalize(__loc.pathname)) return;
    history.pushState(null, '', url);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  }

  function fire(node, type, detail) {
    node.dispatchEvent(new CustomEvent(type, {
      detail: detail, bubbles: true, composed: true,
    }));
  }

  // Stroked so its weight can match the desktop labels' text.
  const SIDEBAR_LINE_SVG = '<svg viewBox="0 0 24 19" fill="none" stroke="currentColor" stroke-width="2.3"'
    + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.4" y="1.4" width="21.2" height="16.2" rx="4.2"/>'
    + '<path d="M8.6 1.4v16.2"/></svg>';

  // The tablet navbar's: a touch over the labels' cap height (12px), with their 17px medium stem (~1.8px).
  const SIDEBAR_TAB_SVG = '<svg viewBox="0 0 24 19" fill="none" stroke="currentColor" stroke-width="2.65"'
    + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.45" y="1.45" width="21.1" height="16.1" rx="4.4"/>'
    + '<path d="M8.6 1.45v16.1"/></svg>';

  // Hemma's glyphs from hemma-icons.js when loaded, else the drawn fallback.
  const navGlyph = (name, fallback) => {
    const d = (window.HEMMA_ICONS && (window.HEMMA_ICONS[name] || (name === 'navbar' && window.HEMMA_ICONS.sidebar)))
      || (/^[a-z0-9_-]+$/.test(String(name || '')) ? '/Hemma/hemma_assets/icons/' + name + '.svg' : null);
    return d ? '<i class="gl" style="--g:url(&quot;' + d + '&quot;)"></i>' : fallback;
  };

  const FX_EASE = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
  const FX_SPRING = 'cubic-bezier(0.32, 0.72, 0, 1)';
  const CAT_CHEV = '<span></span><svg viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5 7.5 7.5 1.5 13.5"/></svg>';
  // Opacity below 1 makes an element the backdrop root of everything inside it, so glass would blur nothing.
  const FX_TEXT = (el) => el.id === 'name' || el.id === 'temperature';
  // The gap between the open sidebar and the content, on the dashboard and on category pages alike.

  // Shared by the Mac and iPad navigation bar and the phone's Energy card.
  const ENERGY_CSS = `
          .cat-en {
            border-radius: 26px; padding: 16px 18px 14px; background: rgba(12, 14, 19, 0.62);
            -webkit-backdrop-filter: var(--hemma-perf-none, blur(24px) saturate(1.8)); backdrop-filter: var(--hemma-perf-none, blur(24px) saturate(1.8));
            box-shadow: 0 18px 40px -22px rgba(0, 0, 0, 0.50);
          }
          .cat-cards.en-row { align-items: stretch; grid-template-columns: repeat(auto-fit, minmax(min(100%, 430px), 1fr)); max-width: 1250px; }
          .cat-en { position: relative; padding: 18px 22px 16px; display: flex; flex-direction: column; min-width: 0; }
          .cat-en .k { font-size: 13px; font-weight: 600; color: rgba(235, 235, 245, 0.6); letter-spacing: 0.02em; text-transform: uppercase; display: flex; align-items: center; gap: 8px; height: 22px; }
          .cat-en .k .all { display: none; align-items: center; gap: 6px; border: 0; background: rgba(255, 255, 255, 0.14); color: #fff; font: inherit; font-size: 13px; font-weight: 600; text-transform: none; letter-spacing: 0; padding: 5px 12px 5px 10px; margin-block: -8px; border-radius: 14px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
          @media (pointer: coarse) { .cat-en .k { height: 40px; margin-bottom: 10px; } .cat-en .k .all { font-size: 15px; padding: 8px 15px 8px 13px; margin-block: 0; border-radius: 999px; } }
          .cat-en .k .all::before { content: ""; width: 7px; height: 12px; background: currentColor;
            -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 14'%3E%3Cpath d='M6.5 1.5 1.5 7l5 5.5' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat;
            mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 14'%3E%3Cpath d='M6.5 1.5 1.5 7l5 5.5' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat; }
          .cat-en.f .k .all { display: inline-flex; margin-left: auto; }
          .cat-en .big { font-size: 34px; font-weight: 600; line-height: 1.1; margin-top: 4px; font-variant-numeric: tabular-nums; }
          .cat-en .big small { font-size: 20px; color: rgba(235, 235, 245, 0.6); margin-left: 4px; }
          .cat-en .sub { font-size: 15px; color: rgba(235, 235, 245, 0.6); margin-bottom: 10px; }
          .cat-en .seg { position: relative; display: flex; padding: 2px; border-radius: 999px; background: rgba(118, 118, 128, 0.24); margin-bottom: 14px; }
          .cat-en .seg button { flex: 1; }
          .cat-en .seg .sth { position: absolute; top: 2px; left: 2px; width: 0; height: calc(100% - 4px); border-radius: 999px; background: rgba(255, 255, 255, 0.22); pointer-events: none; transform-origin: center; }
          .cat-en .seg button { position: relative; z-index: 1; border: 0; background: none; color: rgba(255, 255, 255, 0.72); font: inherit; font-size: 13px; font-weight: 600; padding: 4px 12px; border-radius: 999px; cursor: pointer; transition: color .22s ease; -webkit-tap-highlight-color: transparent; }
          .cat-en .seg button[aria-pressed="true"] { color: #fff; }
          @media (pointer: coarse) { .cat-en .seg button { font-size: 14px; padding: 7px 14px; } }
          .cat-en svg { display: block; overflow: visible; touch-action: pan-y; }
          .cat-en .lgs { display: grid; grid-template-columns: repeat(var(--lgc, 3), minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
          .cat-en .lg { flex: 1 1 auto; display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; text-align: left; border: 0; font: inherit; font-size: 14px; font-weight: 500; padding: 7px 14px; border-radius: 17px; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; background: rgba(255, 255, 255, 0.08); color: var(--c); cursor: pointer;
            transition: opacity .3s ease, background-color .3s ease; -webkit-tap-highlight-color: transparent; }
          @media (pointer: coarse) { .cat-en .lg { font-size: 15px; padding: 10px 16px; border-radius: 21px; flex: 1 1 auto; max-width: 100%; } .cat-en .lgs { --lgd: flex; display: flex; flex-wrap: wrap; gap: 8px; } }
          .cat-en .lg span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
          .cat-en .lg b { flex: none; color: #fff; font-weight: 600; font-variant-numeric: tabular-nums; margin-left: 4px; }
          .cat-en.f .lg:not(.on) { opacity: 0.38; }
          .cat-en .lg.on { background: color-mix(in srgb, var(--c) 26%, transparent); }
          .cat-en .dvs { display: flex; flex-direction: column; flex: 1; justify-content: flex-start; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; margin: 0 -14px; }
          .cat-en .dvs::-webkit-scrollbar { display: none; }
          .cat-en .dvs.few { justify-content: flex-start; }
          .cat-en .dv { position: relative; flex: none; display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; column-gap: 12px; align-items: center; padding: 12px 14px 14px; border: 0; border-radius: 16px; background: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
            color: #fff; font: inherit; text-align: left; cursor: pointer; transition: opacity .3s ease, background-color .3s ease; -webkit-tap-highlight-color: transparent; }
          .cat-en .dv + .dv::before { content: ""; position: absolute; left: 14px; right: 14px; top: 0; border-top: 0.5px solid rgba(255, 255, 255, 0.12); }
          .cat-en .dv.on::before, .cat-en .dv.on + .dv::before { display: none; }
          .cat-en.f .dv:not(.on) { opacity: 0.38; }
          .cat-en .dv.on { background: rgba(255, 255, 255, 0.08); }
          :host(.hv) .cat-en { background: var(--hv-en-card); -webkit-backdrop-filter: blur(22px) saturate(1.2); backdrop-filter: blur(22px) saturate(1.2); box-shadow: none; color: var(--hv-en-ink); }
          :host(.hv) .cat-en :is(.k, .sub, .big small, .hv, .pc, .foot) { color: var(--hv-en-sub); }
          :host(.hv) .cat-en :is(.big, .dv, .lg b, .seg button[aria-pressed="true"]) { color: var(--hv-en-ink); }
          :host(.hv) .cat-en .seg button { color: var(--hv-en-sub); }
          :host(.hv) .cat-en :is(.seg, .k .all, .lg:not(.on), .hbar) { background: var(--hv-en-seg); }
          :host(.hv) .cat-en .k .all { color: var(--hv-en-ink); }
          :host(.hv) .cat-en .seg .sth { background: var(--hv-en-sth); box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
          :host(.hv) .cat-en .dv + .dv::before { border-top-color: var(--hv-en-line); }
          :host(.hv) .cat-en .dv.on { background: var(--hv-en-hi); }
          :host(.hv) .cat-en .lg span { color: var(--hv-en-ink) !important; display: block; position: relative; padding-left: 15px; }
          :host(.hv) .cat-en .lg span::before { content: ""; position: absolute; left: 0; top: 50%; width: 8px; height: 8px; margin-top: -4px; border-radius: 50%; background: var(--c); }
          :host(.hv) .cat-en svg line[stroke^="rgba(255"] { stroke: var(--hv-en-grid); }
          :host(.hv) .cat-en svg text[fill^="rgba(235"] { fill: var(--hv-en-sub); }
          .cat-en .ic { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; }
          .cat-en .ic i { width: 19px; height: 19px; background: #fff; -webkit-mask: var(--i) center / contain no-repeat; mask: var(--i) center / contain no-repeat; }
          .cat-en .hn { font-size: 16px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
          .cat-en .hv { font-size: 15px; color: rgba(235, 235, 245, 0.6); text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
          .cat-en .pc { font-size: 12px; color: rgba(235, 235, 245, 0.45); margin-left: 6px; }
          .cat-en .hbar { grid-column: 2 / 4; height: 5px; border-radius: 3px; background: rgba(255, 255, 255, 0.1); overflow: hidden; margin-top: 6px; }
          .cat-en .hbar i { display: block; height: 100%; border-radius: 3px; }
          .cat-en .split { height: 10px; border-radius: 5px; display: flex; gap: 2px; overflow: hidden; margin-top: 12px; flex: none; }
          .cat-en .split i { cursor: pointer; transition: opacity .3s ease; min-width: 2px; }
          .cat-en .foot { display: flex; justify-content: space-between; gap: 10px; margin-top: 8px; font-size: 13px; color: rgba(235, 235, 245, 0.6); }
  `;
  class HemmaNavBar extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._hass    = null;
      this._config  = null;
      this._routes  = [];
      this._els     = [];
      this._built   = false;
      this._path    = normalize(__loc.pathname);
      this._menu    = null;
      this._onRoute  = () => this._syncRoute();
      this._onContentLeft = () => { this._pushEdge = null; if (this._sideOpen) this._pushView(true, true); else this._placeClock(0); };
      this._onResize = () => {
        this._fold(); this._syncHeaderOffset(); this._placeIndicator(true);
        this._pushEdge = null;
        if (this._sideOpen) this._pushView(true, true);
        else this._placeClock(0);
        setTimeout(() => this._sortSoon(true), 500);
        this._syncCatPush();
        setTimeout(() => this._fitNP(), 450);
        clearTimeout(this._repaintT);
        this._repaintT = setTimeout(() => { this._repaintPhotos(); this._bgSync(); }, 400);
      };
      this._onVis = (e) => {
        if (document.hidden) { this._hidAt = this._hidAt || Date.now(); return; }
        const long = (e && e.persisted) || (this._hidAt && Date.now() - this._hidAt > 60000);
        this._hidAt = 0;
        clearTimeout(this._visT); clearTimeout(this._visT2);
        if (!long) return;
        this._visT = setTimeout(() => { this._repaintPhotos(); this._bgRenew(); }, 1200);
        this._visT2 = setTimeout(() => this._bgSync(), 2500);
      };
    }

    static getStubConfig() { return { variant: 'desktop', routes: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.routes)) {
        throw new Error('hemma-nav: routes array required');
      }
      this._config  = config;
      this._variant = config.variant === 'tablet' ? 'tablet' : 'desktop';
      this._routes  = config.routes.slice();
      this._sig     = HemmaNavBar._sigOf(config);
      // A rebuild drops the page and the sidebar with the old shadow root; reset, so Overview opens them again.
      if (this._built) {
        this._closeCat(true);
        this._baseMode = false;
        this._sideOpen = false;
        clearInterval(this._statusTick);
      }
      this._built   = false;
      this.shadowRoot.innerHTML = '';
      if (this.isConnected) { this._build(); if (this._hass) this._syncOverview(); }
    }

    // A room's motion dot arrives already evaluated, so it would change the config on every motion; it is not layout.
    static _sigOf(c) {
      return JSON.stringify([c.variant === 'tablet' ? 'tablet' : 'desktop',
        c.routes.map((r) => (r && r.badge ? { ...r, badge: { ...r.badge, show: undefined } } : r))]);
    }

    updateConfig(config) {
      if (!config || !Array.isArray(config.routes)) return;
      if (HemmaNavBar._sigOf(config) === this._sig) {
        this._config = config;
        this._routes = config.routes.slice();
        (this._els || []).forEach((el, i) => { el.route = this._routes[i] || el.route; });
        if (this._built) this._syncBadges();
        return;
      }
      this.setConfig(config);
      if (this.isConnected && !this._built) this._build();
      this._syncRoute();
    }

    set hass(hass) {
      this._hass = hass;
      this._keepSources(hass);
      if (window.hemmaRooms && !window.hemmaRooms.ready()) window.hemmaRooms.load(hass);
      const dark = hass.themes && hass.themes.darkMode;
      if (dark !== this._bgDark) { this._bgDark = dark; if (this._bg) this._bgSync(true); }
      if (!this._built) return;
      const vh = this._vh && this._vh.isConnected ? this._vh : null;
      if (vh && vh.style.userSelect !== 'none') {
        vh.style.webkitUserSelect = 'none';
        vh.style.userSelect = 'none';
        vh.style.webkitTouchCallout = 'none';
      }
      if (!this._sideAuto && this._side && this._sVars) {
        this._sideAuto = true;
        const want = this._sideWanted();
        try {
          const seg = String(__loc.pathname.split('/')[1] || '');
          if (this._sVars.sidebar_open === true) localStorage.setItem(this._sideBootKey(), seg);
          else if (localStorage.getItem(this._sideBootKey()) === seg) localStorage.removeItem(this._sideBootKey());
        } catch (_) {}
        if (want && !this._sideOpen) setTimeout(() => { if (!this._sideOpen) this._openSide(true); }, 0);
        else if (!want && this._sideOpen && this._sideBooted) this._closeSide();
      }
      if (this._side) {
        const sv = this._statusVars(), raw = sv.sidebar_icon_color || '', tint = sv.hemma_accent_artwork === true && raw.indexOf('hv-album-accent') < 0 ? 'var(--hv-album-accent, ' + (raw || 'currentColor') + ')' : sv.hemma_accent_artwork === false && raw.indexOf('hv-album-accent') >= 0 ? '' : raw;
        if (tint !== this._sideTint) {
          this._sideTint = tint;
          document.documentElement.toggleAttribute('data-hv-album-accent', tint.indexOf('hv-album-accent') >= 0);
          if (window._hemmaHV && window._hemmaHV.poke) window._hemmaHV.poke();
          if (tint) this.style.setProperty('--hemma-sidebar-icon', tint);
          else this.style.removeProperty('--hemma-sidebar-icon');
        }
        const hvOn = document.documentElement.classList.contains('hemma-hv');
        if (hvOn !== this.classList.contains('hv')) { this.classList.toggle('hv', hvOn); requestAnimationFrame(() => this._hvWx()); }
        const hc = document.documentElement.classList;
        const hvPhoto = hvOn && !hc.contains('hv-bd-gradient') && !hc.contains('hv-bd-color') && (window.innerWidth || 0) >= 768 && (window.innerHeight || 0) > 500;
        if (hvPhoto !== this.classList.contains('hvp')) { this.classList.toggle('hvp', hvPhoto); this._bgSync(); }
        // Minimal's icons follow the text unless a color is chosen, as HomeView's do.
        const hvIcon = !tint && document.documentElement.classList.contains('hemma-hv');
        if (hvIcon !== !!this._sideHv) {
          this._sideHv = hvIcon;
          if (hvIcon) this.style.setProperty('--hemma-sidebar-icon', 'currentColor');
          else if (!tint) this.style.removeProperty('--hemma-sidebar-icon');
        }
      }
      this._syncBadges();
      this._renderStatus();
      this._syncOverview();
      this._preloadPhotos();
      if (this._cat === 'home' && (this._titleStale || Date.now() - (this._titleAt || 0) > 30000)) {
        this._titleAt = Date.now();
        this._syncBaseTitle();
      }
      if (this._baseMode && !this._badgeVars) {
        this._readBadgeVars(this._heroBadgeRow());
        const pills = this._catPage && this._catPage.querySelector('.cat-pills');
        if (pills) this._applyBadgeVars(pills);
      }
      if (this._sideOpen) this._syncSideMotion();
      if (this._catEls) this._catHass();
      else if (this._warmBadge) { try { this._warmBadge.hass = window._hemmaFilter ? window._hemmaFilter.apply(hass) : hass; } catch (_) {} }
      if (!this._warmBadge && this._side) this._warmBadges();
      if (!this._npFitT) this._npFitT = setTimeout(() => { this._npFitT = 0; this._fitNP(); }, 2000);
      if (this._menu) this._menu._refresh && this._menu._refresh();
    }

    get hass() { return this._hass; }

    getCardSize() { return 1; }

    connectedCallback() {
      if (!this._bootSeen) {
        this._bootSeen = true;
        let ov = false;
        try { ov = this._overview(); } catch (_) {}
        if (ov) { this.classList.add('booting'); clearTimeout(this._bootT); this._bootT = setTimeout(() => this.classList.remove('booting'), 2500); }
      }
      window.addEventListener('location-changed', this._onRoute, true);
      window.addEventListener('popstate', this._onRoute, true);
      window.addEventListener('resize', this._onResize);
      window.addEventListener('hemma-content-left', this._onContentLeft);
      document.addEventListener('visibilitychange', this._onVis);
      window.addEventListener('pageshow', this._onVis);
      window.addEventListener('focus', this._onVis);
      if (this._onCategory) window.addEventListener('ll-custom', this._onCategory, true);
      if (!this._themeMo && window.MutationObserver) {
        let was = document.documentElement.className;
        this._themeMo = new MutationObserver(() => {
          const now = document.documentElement.className;
          if (now === was) return;
          was = now;
          clearTimeout(this._themeT);
          this._themeT = setTimeout(() => { if (this.isConnected && this._bg) this._bgSync(); }, 300);
        });
      }
      if (this._themeMo) this._themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      if (this._config && !this._built) this._build();
      this._syncRoute();
      this._syncHeaderOffset();
      requestAnimationFrame(() => {
        if (!this.isConnected) return;
        this._syncHeaderOffset();
        this._placeIndicator();
      });
      if (document.fonts && document.fonts.ready && !HemmaNavBar._fontsReady) {
        document.fonts.ready.then(() => {
          HemmaNavBar._fontsReady = true;
          this._placeIndicator(true);
        }).catch(() => {});
      }
    }

    disconnectedCallback() {
      if (this._themeMo) this._themeMo.disconnect();
      if (window.hemmaTuckHaSidebar) window.hemmaTuckHaSidebar(false);
      window.removeEventListener('location-changed', this._onRoute, true);
      window.removeEventListener('popstate', this._onRoute, true);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('hemma-content-left', this._onContentLeft);
      document.removeEventListener('visibilitychange', this._onVis);
      window.removeEventListener('pageshow', this._onVis);
      window.removeEventListener('focus', this._onVis);
      if (this._onCategory) window.removeEventListener('ll-custom', this._onCategory, true);
      if (this._barRO) { this._barRO.disconnect(); this._barRO = null; }
      this._closeMenu();
      this._closeSide();
    }

    // WebKit drops the half-point edge line on one side of a bar that ends between device pixels.
    _snapBar() {
      const bar = this._bar;
      if (!bar) return;
      bar.style.removeProperty('padding-left');
      bar.style.removeProperty('padding-right');
      const d = window.devicePixelRatio || 1;
      const w = parseFloat(getComputedStyle(bar).width);
      if (!w) return;
      let n = Math.ceil(w * d - 0.01);
      if (n % 2) n++;
      const extra = Math.round((n / d - w) * 64);
      if (!extra) return;
      const pad = (x) => 'calc(var(--hemma-nav-pill-inset-x-tablet, 4px) + ' + (x / 64) + 'px)';
      bar.style.paddingLeft = pad(Math.floor(extra / 2));
      bar.style.paddingRight = pad(extra - Math.floor(extra / 2));
    }


    _build() {
      const root = this.shadowRoot;
      root.innerHTML = '';

      const style = document.createElement('style');
      style.textContent = this._css();
      root.appendChild(style);

      const bar = document.createElement('div');
      bar.className = 'bar';
      // The glass is a SIBLING of the routes, never their ancestor: an ancestor kills backdrop-filter.
      const glass = document.createElement('div');
      glass.className = 'glass';
      bar.appendChild(glass);
      const rim = document.createElement('div');
      rim.className = 'rim';
      bar.appendChild(rim);
      bar.appendChild(Object.assign(document.createElement('div'), { className: 'rim-in' }));
      const scroller = document.createElement('div');
      scroller.className = 'scroller';
      bar.appendChild(scroller);
      if (this._variant === 'tablet') {
        const flash = document.createElement('div');
        flash.className = 'flash';
        bar.appendChild(flash);
        bar.addEventListener('pointerdown', (ev) => this._flash(ev), true);
        this._flashEl = flash;
      }
      root.appendChild(bar);

      const indicator = document.createElement('div');
      indicator.className = 'indicator instant';
      const fill = document.createElement('div');
      fill.className = 'fill';
      indicator.appendChild(fill);
      scroller.appendChild(indicator);
      this._fill = fill;

      this._bar       = bar;
      this._scroller  = scroller;
      this._indicator = indicator;
      this._els       = [];
      if (this._barRO) this._barRO.disconnect();
      if (this._variant === 'tablet' && window.ResizeObserver) {
        this._barRO = new ResizeObserver(() => this._snapBar());
        this._barRO.observe(scroller);
      }

      {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'route toggle';
        toggle.setAttribute('aria-label', _hemmaT('nav.sidebar', 'Sidebar'));
        toggle.innerHTML = '<span class="label">' + (this._variant === 'tablet' ? SIDEBAR_TAB_SVG : SIDEBAR_LINE_SVG) + '</span>';
        toggle.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this._toggleSide();
        });
        scroller.appendChild(toggle);
        this._toggle = toggle;
      }

      this._routes.forEach((route, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'route';
        btn.setAttribute('role', 'link');

        const label = document.createElement('span');
        label.className = 'label';
        label.textContent = route.menu === 'scenes' && route.label === 'Scenes'
          ? _hemmaT('nav.scenes', 'Scenes') : (route.label || '');
        btn.appendChild(label);

        const badge = document.createElement('span');
        badge.className = 'badge';
        btn.appendChild(badge);

        if (this._isMenuRoute(route)) btn.setAttribute('data-has-popup', '');

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this._activate(route, btn);
        });

        scroller.appendChild(btn);
        this._els.push({ btn: btn, label: label, badge: badge, route: route });
      });

      if (this._variant !== 'tablet') {
        this._buildSide();
        const status = document.createElement('div');
        status.className = 'status';
        root.appendChild(status);
        this._status = status;
        if (!this._onShortcut) {
          this._onShortcut = (e) => {
            if (!this.isConnected || !e.ctrlKey || !e.metaKey || String(e.key).toLowerCase() !== 's') return;
            e.preventDefault();
            this._toggleSide();
          };
          window.addEventListener('keydown', this._onShortcut);
        }
      }
      if (!this._onCategory) {
        this._onCategory = (ev) => {
          const d = ev.detail || {};
          const k = d.hemma_category;
          // The phone's badge row carries its own filter; button-card merges the template's category into it.
          if (!k || 'hemma_filter' in d || !this.isConnected || !this.getClientRects().length) return;
          ev.stopPropagation();
          const here = this._activeIdx > 0 && this._els[this._activeIdx];
          const room = here ? String(here.route.label || here.label.textContent || '') : null;
          if (this._cat !== k || (this._catRoom || null) !== room) this._openCat(k, room, true);
        };
        window.addEventListener('ll-custom', this._onCategory, true);
      }
      if (this._variant === 'tablet') {
        this._buildSide();
        const status = document.createElement('div');
        status.className = 'status';
        root.appendChild(status);
        this._status = status;
        this._renderStatus();
      }

      this._built = true;
      this._syncRoute();
      this._syncBadges();
      // The setting lives on the room card, which draws after this; the last answer opens it before the first paint.
      try {
        const seg = String(__loc.pathname.split('/')[1] || '');
        if (this._side && !this._sideOpen && seg && localStorage.getItem(this._sideBootKey()) === seg && this._sideRoom()) {
          this._sideBooted = true;
          this._openSide(true);
        }
      } catch (_) {}
    }

    // ── Tablet sidebar ───────────────────────────────────────────────────────
    _buildSide() {
      // The idle return to Home asks these, so a sidebar or category page left open is reset with the view.
      window._hemmaNavBusy = () => !!(this.isConnected && (this._cat || this._sideOpen !== this._sideWanted()));
      window._hemmaNavReset = () => {
        if (this._cat) this._closeCat();
        const want = this._sideWanted();
        if (this._sideOpen && !want) this._closeSide();
        else if (!this._sideOpen && want) this._openSide();
      };
      const side = document.createElement('nav');
      side.className = 'side';
      side.setAttribute('aria-label', _hemmaT('nav.sidebar', 'Sidebar'));
      const glass = document.createElement('div');
      glass.className = 'side-glass';
      side.appendChild(glass);
      this._sideGlass = glass;
      try {
        const saved = parseInt(localStorage.getItem('hemma-side-w'), 10);
        if (saved > 0) this.style.setProperty('--side-w', 'min(' + saved + 'px, 45vw)');
      } catch (_) {}
      const grip = document.createElement('div');
      grip.className = 'side-grip';
      side.appendChild(grip);
      this._sideGrip = grip;
      // iOS hands a touch to the scroll views under the edge before the grip, so the edge is caught on the document.
      const onEdge = (x) => {
        if (!this._sideOpen || !this._pushed) return false;
        return Math.abs(x - this._side.getBoundingClientRect().right) <= 16;
      };
      this._edgeTouch = (ev) => {
        const t = ev.touches && ev.touches[0];
        if (t && ev.touches.length === 1 && onEdge(t.clientX)) ev.preventDefault();
      };
      this._edgeDown = (ev) => {
        if (ev.isPrimary === false || !onEdge(ev.clientX)) return;
        this._dragSide(ev, grip);
      };
      const head = document.createElement('div');
      head.className = 'side-head';
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'side-close';
      close.setAttribute('aria-label', _hemmaT('nav.sidebar', 'Sidebar'));
      close.innerHTML = '<svg viewBox="0 0 25 19.5" fill="none" stroke="currentColor" stroke-width="2"'
        + ' stroke-linecap="round" aria-hidden="true"><rect x="1" y="1" width="23" height="17.5" rx="4"/><path d="M7.4 5.1h10.2"/></svg>';
      close.addEventListener('click', (e) => { e.stopPropagation(); this._closeSide(); });
      this._bloom(close);
      head.appendChild(close);
      side.appendChild(head);
      this._sideHead = head;
      document.documentElement.style.setProperty('--hemma-ha-menu', 'none');
      const list = document.createElement('div');
      list.className = 'side-list';
      list.addEventListener('scroll', () => list.classList.toggle('scrolled', list.scrollTop > 2), { passive: true });
      side.appendChild(list);
      // Until the ... menu with Home Assistant in it has drawn (templates saved before it existed), HA stays reachable here.
      const foot = document.createElement('div');
      foot.className = 'side-foot';
      foot.hidden = !!window._hemmaMenuHA;
      foot.appendChild(this._sideItem('mdi:home-assistant', _hemmaT('nav.home_assistant', 'Home Assistant'), false, () => this._openHaMenu()));
      side.appendChild(foot);
      window.addEventListener('hemma-menu-ha', () => { foot.hidden = true; });
      this.shadowRoot.appendChild(side);
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'side-back';
      back.setAttribute('aria-label', _hemmaT('nav.back', 'Back'));
      back.innerHTML = '<svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.4"'
        + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.4 1.6 1.8 10l8.6 8.4"/></svg>';
      back.addEventListener('click', (e) => {
        e.stopPropagation();
        this._backGone = true;
        back.classList.remove('on');
        back.getAnimations({ subtree: true }).forEach((a) => a.cancel());
        if (this._cat === 'home' && this._roomBack()) {
          const home = (this._sideRooms || []).find((r) => r.idx === 0);
          this._popNext = true;
          if (home) home.btn.click(); else if (this._els[0]) this._activate(this._els[0].route, this._els[0].btn);
          this._popNext = false;
          return;
        }
        this._closeCat();
      });
      this._bloom(back);
      this._onPress(back);
      this.shadowRoot.appendChild(back);
      this._sideBack = back;
      this._side = side;
      this._sideList = list;
      this._onAway = (ev) => {
        // Landscape makes room for the page, so the page stays usable; only portrait's overlay dismisses.
        if (this._pushed) return;
        const path = ev.composedPath();
        if (path.indexOf(this._side) >= 0 || path.indexOf(this._toggle) >= 0) return;
        this._closeSide();
      };
      this._onKey = (ev) => { if (ev.key === 'Escape') this._closeSide(); };
    }

    _dragSide(e, grip) {
      if (!this._sideOpen || !this._pushed) return;
      e.preventDefault();
      e.stopPropagation();
      try { grip.setPointerCapture(e.pointerId); } catch (_) {}
      grip.classList.add('drag');
      const id = e.pointerId;
      const x0 = e.clientX;
      const w0 = this._side.getBoundingClientRect().width;
      const max = Math.max(w0, Math.min(300, window.innerWidth * 0.45));
      const labels = [...this._side.querySelectorAll('.side-item > span:not(.side-motion)')].filter((l) => l.getClientRects().length);
      const range = document.createRange();
      // Fractional, with a margin: clientWidth rounds, and a label a fraction too narrow already shows its ellipsis.
      const slack = labels.reduce((m, l) => {
        range.selectNodeContents(l);
        return Math.min(m, l.getBoundingClientRect().width - range.getBoundingClientRect().width);
      }, Infinity);
      const min = Math.min(w0, Math.max(200, Math.ceil(w0 - (Number.isFinite(slack) ? Math.max(0, slack) : 0) + 4)));
      let w = w0;
      const els = this._pushed ? [...(this._pushedSet || [])] : [];
      els.forEach((el) => { el.style.transition = 'none'; });
      const move = (ev) => {
        if (ev.pointerId !== id) return;
        ev.preventDefault();
        w = Math.round(Math.max(min, Math.min(max, w0 + ev.clientX - x0)));
        this.style.setProperty('--side-w', w + 'px');
        const P = this._pushShift(w);
        this._setPushVars(P);
        els.forEach((el) => this._setPush(el, P));
        this._syncBack();
      };
      const up = (ev) => {
        if (ev && ev.pointerId !== id) return;
        window.removeEventListener('pointermove', move, true);
        window.removeEventListener('pointerup', up, true);
        window.removeEventListener('pointercancel', up, true);
        grip.classList.remove('drag');
        try { localStorage.setItem('hemma-side-w', String(w)); } catch (_) {}
        this.style.setProperty('--side-w', 'min(' + w + 'px, 45vw)');
      };
      window.addEventListener('pointermove', move, { capture: true, passive: false });
      window.addEventListener('pointerup', up, true);
      window.addEventListener('pointercancel', up, true);
    }

    // HA listens for its menu toggle from inside the dashboard view, which this layer is not.
    _openHaMenu() {
      const src = this._heroCardFor(this._activeIdx) || this._viewHost() || this;
      if (!this._pushed) this._closeSide();
      if (window.hemmaLiftHaSidebar && window.hemmaLiftHaSidebar()) return;
      src.dispatchEvent(new Event('hass-toggle-menu', { bubbles: true, composed: true }));
    }

    _sideItem(icon, label, active, onTap, badge) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'side-item' + (active ? ' on' : '');
      const data = window.HEMMA_ICONS && window.HEMMA_ICONS[icon];
      if (data) {
        const g = document.createElement('i');
        g.className = 'side-glyph';
        // Safari shares one decoded image per URL; tiles rebuilding the same icon blank this mask for a frame.
        g.style.setProperty('--g', 'url("' + data + '%3C%21--side--%3E")');
        b.appendChild(g);
      } else if (window.HEMMA_ICONS && /^[a-z0-9_-]+$/.test(String(icon || ''))) {
        // A user's own icon in www/hemma/icons, served beside the shipped ones.
        const g = document.createElement('i');
        g.className = 'side-glyph';
        g.style.setProperty('--g', 'url("/Hemma/hemma_assets/icons/' + icon + '.svg")');
        b.appendChild(g);
      } else if (!window.HEMMA_ICONS && String(icon || '').indexOf(':') < 0) {
        // hemma-icons.js can load after the sidebar first fills: hold the glyph's place, _fillSide redraws it.
        const g = document.createElement('i');
        g.className = 'side-glyph';
        g.style.visibility = 'hidden';
        b.appendChild(g);
      } else {
        const ic = document.createElement('ha-icon');
        ic.setAttribute('icon', String(icon || '').indexOf(':') > 0 ? icon : 'mdi:circle-small');
        b.appendChild(ic);
      }
      const t = document.createElement('span');
      t.textContent = label;
      b.appendChild(t);
      if (badge !== undefined) {
        const m = document.createElement('span');
        m.className = 'side-motion' + (badge ? ' on' : '');
        const url = typeof window.hemmaIconUrl === 'function' ? window.hemmaIconUrl('person-walking-motion') : '/Hemma/hemma_assets/icons/person-walking-motion.svg';
        m.innerHTML = '<img src="' + url + '" alt="">';
        b.appendChild(m);
        b._motion = m;
      }
      b.addEventListener('click', (e) => { e.stopPropagation(); onTap(b); });
      this._onPress(b);
      return b;
    }

    // A Mac sidebar and its back button act on the mouse going down, as the Mac's own do; the click that follows on release is swallowed.
    // That puts the press itself (about 100ms) toward the work a page change costs before it can move. Touch and keys keep the click.
    _onPress(el) {
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        el._pressed = performance.now();
        el.click();
        el._pressed = performance.now();
      });
      el.addEventListener('click', (e) => {
        if (el._pressed && e.isTrusted && performance.now() - el._pressed < 1500) { el._pressed = 0; e.stopImmediatePropagation(); e.preventDefault(); }
      }, true);
    }

    _sideSection(list, key, text) {
      const store = 'hemma-side-shut-' + key;
      let shut = false;
      try { shut = localStorage.getItem(store) === '1'; } catch (_) {}
      const h = document.createElement('button');
      h.type = 'button';
      h.className = 'side-heading';
      h.innerHTML = '<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"'
        + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      h.firstChild.textContent = text;
      const g = document.createElement('div');
      g.className = 'side-group';
      const paint = () => {
        h.setAttribute('aria-expanded', shut ? 'false' : 'true');
        g.classList.toggle('shut', shut);
      };
      paint();
      h.addEventListener('click', (e) => {
        e.stopPropagation();
        const from = g.offsetHeight;
        shut = !shut;
        try { localStorage.setItem(store, shut ? '1' : '0'); } catch (_) {}
        paint();
        const to = g.offsetHeight;
        if (!g.animate || from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (shut) g.classList.remove('shut');
        g.style.overflow = 'clip';
        // An even ease: a front-loaded curve dropped two thirds of the way in 50ms and then crawled.
        // The rows fade as they fold, so the moving edge never cuts through them.
        const a = g.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 340, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
        const f = g.animate(shut ? [{ opacity: 1 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }], { duration: 340, easing: 'linear' });
        const done = () => { g.style.overflow = ''; g.classList.toggle('shut', shut); };
        Promise.all([a.finished, f.finished]).then(done, done);
      });
      list.appendChild(h);
      list.appendChild(g);
      return g;
    }

    async _mobileConfig() {
      // Kept and refreshed behind the scenes: waiting on a connection that is still waking up held the first slide after a pause until it was too late to run.
      if (this._mobCfg) {
        if (Date.now() - this._mobCfgAt >= 60000 && !this._mobCfgBusy) {
          this._mobCfgBusy = true;
          this._mobileFetch().finally(() => { this._mobCfgBusy = false; });
        }
        return this._mobCfg;
      }
      return this._mobileFetch();
    }

    async _mobileFetch() {
      const seg = String(__loc.pathname.split('/')[1] || '');
      const path = seg.replace(/[-_]mobile$/i, '') + '-mobile';
      let cfg = null;
      try { cfg = await this._hass.callWS({ type: 'lovelace/config', url_path: path }); } catch (_) {}
      // Waking from the background, HA's connection is still coming back and the read fails; that failure is never kept.
      if (cfg) { this._mobCfg = cfg; this._mobCfgAt = Date.now(); }
      return cfg;
    }

    // The phone popup's own rule: an overlay's explicit sections, else every room's tiles in the category.
    _catSections(cfg, k) {
      const cats = window.HEMMA_FILTER_CATEGORIES || {};
      const catOf = (c) => {
        const d = c && c.variables && c.variables.mobile_filter_category;
        if (d !== null && d !== undefined) return d;
        for (const t of [].concat((c && c.template) || [])) if (t && cats[t]) return cats[t] === 'by_entity' ? window.hemmaEntityCategory(c.entity) : cats[t];
        return null;
      };
      const isHeader = (c) => [].concat((c && c.template) || []).indexOf('hemma_mobile_header') >= 0;
      let explicit = null;
      let favs = null;
      const rooms = [];
      let pending = null;
      const walk = (list) => {
        (list || []).forEach((c) => {
          if (!c || typeof c !== 'object') return;
          if (c.type === 'custom:hemma-filter-overlay') {
            if (c.filter_category === k && Array.isArray(c.sections) && c.sections.length) explicit = c.sections;
            return;
          }
          if (isHeader(c)) { pending = c.name; return; }
          if (k === 'home' && pending && [].concat(c.template || []).indexOf('hemma_scene_row') >= 0) {
            rooms.push({ name: pending, scenes: true });
            pending = null;
            return;
          }
          if (c.type === 'custom:hemma-smart-row' && pending) {
            const cards = (c.cards || []).filter((x) => k === 'home' || catOf(x) === k);
            if (pending === 'Favorites') { if (k !== 'lights' && cards.length) favs = cards; }
            else if (cards.length) rooms.push({ name: pending, cards });
            pending = null;
            return;
          }
          if (Array.isArray(c.cards)) walk(c.cards);
          if (c.card) walk([c.card]);
        });
      };
      ((cfg && cfg.views) || []).forEach((v) => walk(v.cards));
      if (explicit) return explicit;
      if (favs) rooms.unshift({ name: _hemmaT('mobile.favorites', 'Favorites'), cards: favs, fav: true });
      if (k !== 'lights') return rooms;
      return rooms.map((r) => ({ name: r.name, cards: this._expandLights(r.name, r.cards) }));
    }

    _expandLights(room, list) {
      return window.hemmaExpandLights((this._hass && this._hass.states) || {}, room, list);
    }

    async _openCat(k, room, fromBadge, base) {
      if (this._cat === k && (room || null) === (this._catRoom || null)) { this._closeCat(); return; }
      const fv = k === 'scenes' ? 'room_scenes' : k === 'home' ? 'all' : k;
      if (this._catPage) {
        this._cat = k;
        this._catRoom = room || null;
        this._catLift = false;
        this._markSide();
        this._syncBack();
        if (window._hemmaFilter) window._hemmaFilter.set(fv);
        this._fillCat(k);
        return;
      }
      const R = this.shadowRoot;
      if (this._catDefer) this._dropDeferred();
      this._closeCat(true);
      this._cat = k;
      this._catRoom = room || null;
      // From Home, or from a badge anywhere, the page lifts in; a sidebar category tapped in a room replaces it in place.
      const lift = !base && (this._activeIdx === 0 || !!fromBadge) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const fade = base === 'fade';
      this._catFrom = this._activeIdx === 0 || base ? 'home' : 'room';
      this._catLift = lift;
      this._markSide();
      const bg = document.createElement('div');
      bg.className = 'cat-bg';
      const page = document.createElement('div');
      page.className = 'cat';
      const veilWrap = document.createElement('div');
      veilWrap.className = 'cat-veilwrap';
      const veil = document.createElement('div');
      veil.className = 'cat-veil';
      veilWrap.appendChild(veil);
      const mini = document.createElement('div');
      mini.className = 'cat-mini';
      const inner = document.createElement('div');
      inner.className = 'cat-in';
      const title = document.createElement('h1');
      if (k === 'home') this._setH1(title, this._baseTitle());
      inner.appendChild(title);
      const pills = document.createElement('div');
      pills.className = 'cat-pills';
      inner.appendChild(pills);
      const body = document.createElement('div');
      body.className = 'cat-body';
      if (lift) body.style.visibility = 'hidden';
      // Held by opacity, never visibility: visibility is inherited and would hide the tiles from _pageDrawn.
      if (base === 'still') {
        inner.style.opacity = '0';
        this._bootReveal = inner;
        // The sidebar waits with the page, so the dashboard appears as one; never longer than the page's own wait allows.
        this.classList.add('booting');
        clearTimeout(this._bootT);
        this._bootT = setTimeout(() => this.classList.remove('booting'), 2500);
      }
      inner.appendChild(body);
      page.appendChild(veilWrap);
      page.appendChild(inner);
      if (this._sideOpen && this._pushed) [bg, page, mini].forEach((n) => n.classList.add('pushed'));
      [bg, page, mini].forEach((n) => R.appendChild(n));
      this._catEls = [bg, page, mini];
      // The badge row stays put while the page rises, so the page itself appears at once.
      if (lift) [page, mini].forEach((n) => n.classList.add('still'));
      else if (!fade) this._catEls.forEach((n) => n.classList.add('still'));
      if (lift) {
        this._glideStart();
        this._fxOut();
        this._titleRise = title.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 520, easing: FX_SPRING, fill: 'backwards' });
        if (this._sideBack && this._sideBack.animate) this._sideBack.animate([{ translate: '0 24px' }, { translate: '0 0' }], { duration: 520, easing: FX_SPRING, fill: 'backwards' });
      } else if (fade) this._fxOut();
      else this._fxHold('none');
      // HA runs a card's action only when hass-action reaches it from inside the dashboard view, which this layer is not.
      page.addEventListener('hass-action', (e) => {
        const src = this._heroCardFor(this._activeIdx) || this._viewHost();
        if (!src || !src.isConnected) return;
        e.stopPropagation();
        src.dispatchEvent(new CustomEvent('hass-action', { detail: e.detail, bubbles: true, composed: true }));
      });
      this._catPage = page;
      window._hemmaCatOpen = true;
      this._catCards = [];
      page.addEventListener('scroll', () => {
        const y = page.scrollTop;
        if (y > 2 && !veil.classList.contains('on')) this._sizeVeil();
        veil.classList.toggle('on', y > 2);
        mini.classList.toggle('on', y > 40);
        this.classList.toggle('under', y > 2 && !page.classList.contains('pushed'));
      }, { passive: true });
      this._syncCatPush();
      this._syncBack();
      const F = window._hemmaFilter;
      if (F) {
        F.set(fv);
        this._catFilterOff = F.onChange((v) => {
          this._catHass();
          if (!this._cat) return;
          v = v === 'people' ? 'presence' : v === 'room_scenes' ? 'scenes' : v;
          if (v === 'all' || v === 'none') { if (this._cat !== 'home') this._closeCat(); return; }
          if (v !== this._cat) {
            if (this._baseMode) this._catSwap = this._cat === 'home' ? 'rise' : 'swap';
            this._cat = v; this._markSide(); this._syncBack(); this._fillCat(v);
          }
        });
      }
      if (lift || fade) requestAnimationFrame(() => this._catEls && this._catEls.forEach((n) => n.classList.add('show')));
      else this._catEls.forEach((n) => n.classList.add('show'));
      this._bgSync();
      await this._fillCat(k);
    }

    // The veil holds no badges (they scroll): its height is the stylesheet's.
    _sizeVeil() {
      const veil = this._catPage && this._catPage.querySelector('.cat-veil');
      if (veil) veil.style.removeProperty('height');
    }

    // The Media page's players, one Now Playing tile each, from the same list the phone's card reads.
    _mountNP(box, cfg, np, helpers) {
      const tpl = cfg && cfg.button_card_templates && cfg.button_card_templates.hemma_mobile_now_playing;
      const src = tpl && tpl.variables && tpl.variables.cfg;
      let V = null;
      if (typeof src === 'string' && this._hass) {
        try {
          const body = src.trim().replace(/^\[\[\[/, '').replace(/\]\]\]$/, '');
          V = new Function('variables', 'states', 'hass', 'user', body)(np.variables || {}, this._hass.states, this._hass, this._hass.user);
        } catch (_) { V = null; }
      }
      if (!V || typeof window._hemmaNPView !== 'function') return;
      window._hemmaCatNPV = V;
      this._npBox = box;
      this._npHelpers = helpers;
      box._hemmaN = -1;
      this._syncNP();
    }

    _syncNP() {
      const box = this._npBox;
      if (!box || !box.isConnected || !this._hass) return;
      let n = 0;
      try { n = window._hemmaNPView(this._hass.states, window._hemmaCatNPV).filter(Boolean).length; } catch (_) { n = 0; }
      // Per box: a page back from the shelf holds the tiles of when it was left.
      if (n === box._hemmaN) return;
      const was = box._hemmaN;
      box._hemmaN = n;
      // Only a section on screen moves; a page being built or one on the shelf just changes.
      const move = was >= 0 && box.getClientRects().length > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (n || !move) box.classList.toggle('hv-np', n > 0);
      const h0 = move ? box.getBoundingClientRect().height : 0;
      if (!n && move && h0) {
        // Leaving, the tiles fade, then the section closes and what is below rises into its place.
        clearTimeout(box._npT);
        (box._npAnims || []).forEach((x) => { try { x.cancel(); } catch (_) {} });
        const out = box._npAnims = [];
        Object.assign(box.style, { overflow: 'clip', height: h0 + 'px' });
        const fade = { duration: 180, easing: 'ease-in', fill: 'forwards' };
        // --np-reveal fades the whole tile, glass included, without the opacity that would switch its blur off.
        box.querySelectorAll('.cat-np > *').forEach((el) => {
          const c = el.shadowRoot && el.shadowRoot.querySelector('ha-card');
          if (!c) return;
          const leave = { duration: 220, easing: 'ease-in', fill: 'forwards' };
          out.push(...this._npFade(el, c, leave, true));
          out.push(c.animate([{ transform: 'none' }, { transform: 'scale(0.98)' }], leave));
        });
        const head = box.querySelector('h2');
        // An even ease in and out: the whole page below moves with this, so it must start and land gently.
        const close = { duration: 400, delay: 40, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'forwards' };
        if (head) head.style.marginTop = '0px';
        const slack = this._npSlack(box);
        if (head) head.style.marginTop = '';
        // The heading's top margin reaches past the section, so it closes too, or it would vanish in one step at the end.
        if (head) {
          out.push(head.animate([{ opacity: 1 }, { opacity: 0 }], fade));
          out.push(head.animate([{ marginTop: getComputedStyle(head).marginTop }, { marginTop: '0px' }], close));
        }
        out.push(box.animate([{ height: h0 + 'px', marginBottom: '0px' }, { height: '0px', marginBottom: -slack + 'px' }], close));
        box._npT = setTimeout(() => { if (box._hemmaN === 0) { this._npClear(box); box.classList.remove('hv-np'); } }, 480);
        return;
      }
      this._npClear(box);
      if (!n) return;
      const h = document.createElement('h2');
      const one = box._npHome;
      if (one && n > 1) {
        h.className = 'cat-link';
        h.innerHTML = CAT_CHEV;
        h.firstChild.textContent = _hemmaT('now_playing.title', 'Now Playing');
        h.onclick = () => this._openCat('media', null, true);
      } else h.textContent = _hemmaT('now_playing.title', 'Now Playing');
      box.appendChild(h);
      if (one) n = 1;
      const row = document.createElement('div');
      row.className = 'cat-np';
      box.appendChild(row);
      const F = window._hemmaFilter;
      const hass = F ? F.apply(this._hass) : this._hass;
      for (let i = 0; i < n; i++) {
        let el = null;
        try {
          el = this._npHelpers.createCardElement({ type: 'custom:button-card', template: 'hemma_now_playing_primary',
            variables: { entry_direction: 'vertical', np_count: 1,
              src: '[[[ const L = (window._hemmaNPView && window._hemmaCatNPV) ? window._hemmaNPView(states, window._hemmaCatNPV).filter(Boolean) : []; return L[' + i + '] || null; ]]]' } });
        } catch (_) {}
        if (!el) continue;
        el._hemmaNP = true;
        try { el.hass = hass; } catch (_) {}
        row.appendChild(el);
        this._catCards.push(el);
      }
      this._npEqual();
      if (move) this._npGrow(box, h0, Math.max(0, was));
    }

    // A dashboard not yet saved since --np-reveal arrived has the old tile template; it gets the older fade, contents and blur only.
    _npFade(el, c, opts, leaving) {
      const k = c.querySelector('#container');
      el.style.setProperty('--np-reveal', '0');
      const reveal = !!k && parseFloat(getComputedStyle(k).opacity) < 0.5;
      el.style.removeProperty('--np-reveal');
      const ends = (name) => (leaving ? [{ [name]: 1 }, { [name]: 0 }] : [{ [name]: 0 }, { [name]: 1 }]);
      if (reveal) return [el.animate(ends('--np-reveal'), opts)];
      const out = [c.animate(ends('--np-inner-glass'), opts)];
      [...c.children].forEach((n) => { if (n.localName !== 'style') out.push(n.animate(ends('opacity'), opts)); });
      return out;
    }

    _npSlack(box) {
      const next = box.nextElementSibling;
      if (!next) return 0;
      const kids = [...box.children];
      const prev = box.style.height;
      box.style.height = '0px';
      const full = next.getBoundingClientRect().top;
      kids.forEach((k) => { k.style.display = 'none'; });
      const empty = next.getBoundingClientRect().top;
      kids.forEach((k) => { k.style.display = ''; });
      box.style.height = prev;
      return Math.round(full - empty);
    }

    _npClear(box) {
      clearTimeout(box._npT);
      (box._npAnims || []).forEach((x) => { try { x.cancel(); } catch (_) {} });
      box._npAnims = [];
      // In place: a page being built still holds this list.
      for (let i = this._catCards.length - 1; i >= 0; i--) if (this._catCards[i]._hemmaNP) this._catCards.splice(i, 1);
      box.innerHTML = '';
      box.style.height = '';
      box.style.overflow = '';
    }

    // Arriving, the section opens from its old height to its new one, pushing what is below, and the new tiles rise into it.
    // Each tile's own ha-card is faded, never an ancestor: an animated ancestor blanks the glass's blur.
    _npGrow(box, h0, was) {
      Object.assign(box.style, { overflow: 'clip', height: h0 + 'px' });
      const head = !was && box.querySelector('h2');
      if (head) head.style.marginTop = '0px';
      const tiles = [...box.querySelectorAll('.cat-np > *')];
      const anims = box._npAnims;
      const t0 = performance.now();
      const go = () => {
        if (box._npAnims !== anims) return;
        const ready = tiles.every((el) => el.shadowRoot && el.shadowRoot.querySelector('ha-card'));
        if (!ready && performance.now() - t0 < 800) { requestAnimationFrame(go); return; }
        box.style.height = '';
        const h1 = box.getBoundingClientRect().height;
        box.style.height = h0 + 'px';
        const open = { duration: 400, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' };
        const slack = was ? 0 : this._npSlack(box);
        const grow = box.animate([{ height: h0 + 'px', marginBottom: -slack + 'px' }, { height: h1 + 'px', marginBottom: '0px' }], open);
        anims.push(grow);
        grow.finished.then(() => { if (box._npAnims === anims) { box.style.height = ''; box.style.overflow = ''; } }, () => {});
        if (head) {
          head.style.marginTop = '';
          anims.push(head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 40, easing: 'ease-out', fill: 'backwards' }));
          anims.push(head.animate([{ marginTop: '0px' }, { marginTop: getComputedStyle(head).marginTop }], open));
        }
        tiles.forEach((el, i) => {
          const c = i >= was && el.shadowRoot && el.shadowRoot.querySelector('ha-card');
          if (!c) return;
          const enter = { duration: 300, delay: 100 + (i - was) * 40, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)', fill: 'backwards' };
          // A fade and a slight settle; the scale is on the glass itself, which keeps its blur.
          anims.push(...this._npFade(el, c, enter, false));
          anims.push(c.animate([{ transform: 'scale(0.98)' }, { transform: 'none' }], enter));
        });
      };
      requestAnimationFrame(go);
    }

    _catHass(force) {
      // State changes wait out a slide, as one update after it: every card re-rendering mid-slide costs frames.
      const left = (this._slideUntil || 0) - performance.now();
      if (left > 0 && !force) {
        clearTimeout(this._catHassT);
        this._catHassT = setTimeout(() => this._catHass(), left + 20);
        return;
      }
      if (this._npBox) this._syncNP();
      this._hvWxFill();
      this._hvBadges();
      this._syncBattery();
      this._edgeFade();
      this._npEqual();
      this._sortSoon();
      const F = window._hemmaFilter;
      const h = this._hass && F ? F.apply(this._hass) : this._hass;
      if (!h) return;
      (this._catHead || []).concat(this._catCards || [], this._catWx || [], this._catChrome || []).forEach((el) => { try { el.hass = h; } catch (_) {} });
      if (this._catChips && this._roomKey) { try { this._catChips.hass = this._roomHass(h); } catch (_) {} }
      if (this._catChips) this._fitChipRow();
    }

    _syncChips() {
      if (!this._catChips || !this._hass) return;
      const F = window._hemmaFilter;
      const h = F ? F.apply(this._hass) : this._hass;
      try { this._catChips.hass = this._roomKey ? this._roomHass(h) : h; } catch (_) {}
      this._fitChipRow();
    }

    // The last measured inset goes on a new row at once; measured later, the row moved left after it showed.
    _chipInset(ch) {
      let off = this._chipOff;
      if (!off) { try { off = parseInt(localStorage.getItem('hemma_chip_off_' + this._variant), 10) || 0; } catch (_) { off = 0; } }
      if (off) {
        this._chipOff = off;
        this._chipOffSet = true;
        ch._hemmaOff = off;
        ch.style.setProperty('--hemma-rail-left', 'calc(var(--cat-gutter, 20px) - ' + off + 'px)');
      } else {
        ch._hemmaHold = true;
        ch.style.opacity = '0';
        setTimeout(() => { if (ch._hemmaHold) { ch._hemmaHold = false; ch.style.removeProperty('opacity'); } }, 1500);
      }
    }

    // Safari sizes a chip row's inner grid short of its last chip; same fix as filter-overlay _fixRowWidths.
    _fitChipRow() {
      const ch = this._catChips;
      if (!ch || !window._hemmaFixRowWidths) return;
      if (!this._chipRO && window.ResizeObserver) {
        this._chipRO = new ResizeObserver(() => this._fitChipRow());
        this._chipRO.observe(ch);
      }
      clearTimeout(this._chipFitT);
      this._chipFitT = setTimeout(() => {
        const rows = [];
        const walk = (n, d) => {
          if (!n || d > 10) return;
          if (n.id === 'rooms_row' || n.id === 'climate_row') rows.push(n);
          if (n.shadowRoot) [...n.shadowRoot.children].forEach((c) => walk(c, d + 1));
          [...(n.children || [])].forEach((c) => walk(c, d + 1));
        };
        walk(ch, 0);
        rows.forEach((r) => { if (r.firstElementChild) r.firstElementChild.style.removeProperty('width'); });
        // The row's inset gives back a bare chip's left padding, measured, since it varies with the badge size.
        const row = rows.find((r) => r.clientWidth && getComputedStyle(r).display !== 'none');
        if (row) {
          const icons = [];
          const find = (n, d) => {
            if (!n || d > 10) return;
            if (n.id === 'img-cell' && n.getBoundingClientRect().width) icons.push(n.getBoundingClientRect().left);
            if (n.shadowRoot) [...n.shadowRoot.children].forEach((c) => find(c, d + 1));
            [...(n.children || [])].forEach((c) => find(c, d + 1));
          };
          find(row, 0);
          if (icons.length) {
            const off = Math.round(Math.min(...icons) - row.getBoundingClientRect().left - (parseFloat(getComputedStyle(row).paddingLeft) || 0) + row.scrollLeft);
            // Measured while the row is still hidden, then kept: Safari's text can land a pixel either way per room, and a row already showing would twitch sideways.
            if (off > 0 && off < 40 && off !== ch._hemmaOff && (ch._hemmaHold || !this._chipOffSet)) {
              this._chipOffSet = true;
              this._chipOff = off;
              ch._hemmaOff = off;
              ch.style.setProperty('--hemma-rail-left', 'calc(var(--cat-gutter, 20px) - ' + off + 'px)');
              try { localStorage.setItem('hemma_chip_off_' + this._variant, String(off)); } catch (_) {}
            }
          }
        }
        if (ch._hemmaHold && (!row || row.clientWidth)) { ch._hemmaHold = false; ch.style.removeProperty('opacity'); }
        try { window._hemmaFixRowWidths(ch); } catch (_) {}
      }, 150);
    }

    // The chip row reads its room from the phone's filter entity; this page's room, without touching the device's filter.
    _roomHass(h) {
      const c = this._roomHassC;
      if (c && c.h === h && c.key === this._roomKey) return c.out;
      const id = 'input_select.hemma_mobile_filter';
      const st = Object.assign({ entity_id: id, attributes: {} }, h.states[id] || {}, { state: this._roomKey });
      const out = Object.assign(Object.create(Object.getPrototypeOf(h)), h, { states: Object.assign({}, h.states, { [id]: st }) });
      this._roomHassC = { h, key: this._roomKey, out };
      return out;
    }

    // The phone's room view (filter-overlay's room mode): the room's scenes, then its tiles by category.
    _roomSections(sec) {
      if (!sec) return [];
      const cats = window.HEMMA_FILTER_CATEGORIES || {};
      const catOf = (c) => {
        const d = c && c.variables && c.variables.mobile_filter_category;
        if (d !== null && d !== undefined) return d;
        for (const t of [].concat((c && c.template) || [])) if (t && cats[t]) return cats[t] === 'by_entity' ? window.hemmaEntityCategory(c.entity) : cats[t];
        return null;
      };
      const ORDER = ['climate', 'lights', 'media', 'security', 'energy', 'presence', 'other'];
      const EN = { climate: 'Climate', lights: 'Lights', media: 'Media', security: 'Security', energy: 'Energy', presence: 'People', other: 'Other' };
      const buckets = new Map();
      (sec.cards || []).forEach((c) => {
        const k = EN[catOf(c)] ? catOf(c) : 'other';
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(c);
      });
      const out = [];
      let n = 0;
      try { n = window._hemmaSC ? window._hemmaSC.list(this._hass.states, this._hass, Object.assign({}, this._scenePick, { room: sec.name })).length : 0; } catch (_) { n = 0; }
      if (n) out.push({ scenes: true, room: sec.name, name: _hemmaT('nav.scenes', 'Scenes') });
      // Lights lists every light in the room, as the Lights page does, not the room's one group tile.
      if (buckets.has('lights')) buckets.set('lights', this._expandLights(sec.name, buckets.get('lights')));
      ORDER.forEach((k) => { if (buckets.has(k)) out.push({ name: _hemmaT('filter.' + k, EN[k]), cards: buckets.get(k), bucket: true }); });
      return out;
    }

    async _catHelpers() {
      if (window.hemmaLovelaceLoad) window.hemmaLovelaceLoad();
      for (let i = 0; i < 100 && !window.loadCardHelpers; i++) await new Promise((r) => setTimeout(r, 50));
      try { return window.loadCardHelpers ? await window.loadCardHelpers() : null; } catch (_) { return null; }
    }

    _catHeadCards(cfg) {
      const out = {};
      const walk = (list) => (list || []).forEach((c) => {
        if (!c || typeof c !== 'object') return;
        const t = [].concat(c.template || []);
        if (t.indexOf('hemma_mobile_filter_badges') >= 0 && !out.badges) out.badges = c;
        if (t.indexOf('hemma_mobile_sensor_chips') >= 0 && !out.chips) out.chips = c;
        if (t.indexOf('hemma_mobile_now_playing') >= 0 && !out.np) out.np = c;
        if (Array.isArray(c.cards)) walk(c.cards);
        if (c.card) walk([c.card]);
      });
      ((cfg && cfg.views) || []).forEach((v) => walk(v.cards));
      return out;
    }

    async _fillCat(k) {
      const page = this._catPage;
      if (!page) return;
      if (this._catSwap === 'push') this._holdPane();
      // A page changed in place still waits for its tiles to pack and draw their icons before it shows.
      if (!this._catSwap && this._pane && page.contains(this._pane) && this._pane.getClientRects().length) this._catSwap = 'swap';
      const inner = page.querySelector('.cat-in');
      const ICON = { climate: 'fan', lights: 'light', presence: 'person', media: 'media', security: 'lock-fill', energy: 'energy' };
      const COLOR = { climate: 'var(--hemma-badge-climate-color, #00C3D0)', lights: 'var(--hemma-badge-light-color, #FFCC00)',
        presence: 'var(--hemma-color-green, #30D158)', media: 'var(--hemma-color-blue, #0A84FF)',
        security: 'var(--hemma-color-mint, #00C8B3)', energy: 'var(--hemma-color-green, #30D158)' };
      const EN = { climate: 'Climate', lights: 'Lights', presence: 'People', media: 'Media', security: 'Security', energy: 'Energy' };
      const name = (c) => (c === 'scenes' ? _hemmaT('nav.scenes', 'Scenes') : _hemmaT('filter.' + c, EN[c] || c));
      const head1 = k === 'home' ? this._baseTitle() : name(k);
      // A swap shows the new title with its page, not over the page it is leaving.
      // Sliding, the page being left keeps its own badge or chip row to carry off with it.
      const slid = this._catSwap === 'push' || this._catSwap === 'pop';
      if (this._catSwap) this._swapSettle();
      if (slid) {
        const keep = (el) => el && el.getClientRects().length && el.offsetHeight ? { el, top: el.offsetTop, left: el.offsetLeft, width: el.offsetWidth, h: el.offsetHeight } : null;
        this._headWas = { pills: keep(inner.querySelector('.cat-pills')), chips: keep(inner.querySelector('.cat-chipcard')) };
      }
      if (slid || this._catSwap === 'rise' || this._catSwap === 'return') {
        const pin = this._pane && this._pane.getClientRects().length && (this._pane.querySelector('h2, .cat-grid, .cat-scenes') || this._pane);
        this._prevTop = pin ? { pin, y: pin.getBoundingClientRect().top } : null;
      }
      if (this._catSwap) this._swapTitle = head1;
      else this._setH1(inner.querySelector('h1'), head1);
      page.classList.toggle('scenes', k === 'scenes');
      page.classList.toggle('home', k === 'home');
      const mini = this.shadowRoot.querySelector('.cat-mini');
      if (mini) mini.classList.toggle('home', k === 'home' && !this._roomBack());
      // Overview on a desktop runs smaller; the tablet keeps its touch sizes.
      page.classList.toggle('compact', this._compact());
      // A room has its sensors where Home has its badges, from the phone's chip row for that room.
      const roomOn = k === 'home' && !!this._catRoom;
      this._roomKey = roomOn ? 'room_' + (function (s) { return s.replace(/[^a-z0-9]+/g, '') || s.replace(/[^\p{L}\p{N}]+/gu, ''); })(String(this._catRoom).trim().toLowerCase()) : null;
      // The chip row is one card and changes with the room, so it never waits for a slide as the tiles do.
      if (slid && !roomOn) this._chipsLater = true;
      // Sliding, the switch of header row waits for the slide, which first holds the page being left where it is: done now, it dropped that page for a frame.
      const headRow = () => { page.classList.toggle('room', roomOn); if (!(slid && !roomOn)) this._syncChips(); };
      if (slid) {
        this._headLater = headRow;
        setTimeout(() => { if (this._headLater === headRow) { this._headLater = null; headRow(); } }, 1500);
      } else headRow();
      // A category sheet brings its header rows in with its frost (_sheetRun); until then they stay out of sight.
      if (this._catSwap === 'rise') inner.querySelectorAll(':scope > .cat-chipcard').forEach((el) => { el.style.opacity = '0'; setTimeout(() => el.style.removeProperty('opacity'), 1500); });
      // A pushed page brings its own background in with it, so the page being left keeps its own until it is covered.
      this._bgWasClear = this._catEls[0].classList.contains('clear');
      if (this._catSwap === 'push' || this._catSwap === 'rise' || this._catSwap === 'return') this._clearAfterPush = k === 'home';
      else this._catEls[0].classList.toggle('clear', k === 'home');
      this._syncChrome();
      this._catEls[2].textContent = this._miniTitle(k, head1);
      const pills = inner.querySelector('.cat-pills');
      const body = inner.querySelector('.cat-body');
      const cfg = await this._mobileConfig();
      const helpers = await this._catHelpers();
      if (this._cat !== k || this._catPage !== page) return;
      // Without the config or HA's card helpers the page would read as empty; it keeps what it shows and tries again.
      if (!cfg || !helpers) {
        this._catRetry = (this._catRetry || 0) + 1;
        clearTimeout(this._catRetryT);
        if (this._catRetry <= 30) this._catRetryT = setTimeout(() => { if (this._cat === k && this._catPage === page) this._fillCat(k); }, Math.min(5000, 500 * this._catRetry));
        return;
      }
      this._catRetry = 0;
      const head = this._catHeadCards(cfg);
      if (helpers && head.badges && !this._catHead) {
        this._catHead = [];
        pills.innerHTML = '';
        pills.classList.add('cards');
        const mk = (c, cls) => {
          let el = null;
          try { el = helpers.createCardElement(JSON.parse(JSON.stringify(c))); } catch (_) {}
          if (!el) return null;
          el.classList.add(cls);
          this._catHead.push(el);
          return el;
        };
        let b = this._warmBadge || null;
        if (b) this._catHead.push(b);
        else b = mk(head.badges, 'cat-badgecard');
        if (b) pills.appendChild(b);
        if (!this._badgeVars) this._readBadgeVars(this._heroBadgeRow());
        this._applyBadgeVars(pills);
        if (b && this._glideFrom) { pills.style.visibility = 'hidden'; this._glideUp(b, pills); }
        const chips = head.chips && mk(head.chips, 'cat-chipcard');
        // A mouse wheel scrolls a room's chips sideways when they run past the page; a trackpad already does.
        if (chips) chips.addEventListener('wheel', (e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
          const row = e.composedPath().find((n) => n && (n.id === 'rooms_row' || n.id === 'climate_row'));
          if (!row || row.scrollWidth <= row.clientWidth + 1) return;
          const before = row.scrollLeft;
          row.scrollLeft += e.deltaY;
          if (row.scrollLeft !== before) e.preventDefault();
        }, { passive: false });
        if (chips) pills.after(chips);
        if (chips) this._chipInset(chips);
        if (chips && this._catLift) chips.style.visibility = 'hidden';
        else if (chips && this._catSwap && this._catSwap !== 'swap' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) chips.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: 260, easing: 'ease-out', fill: 'backwards' });
        this._catChips = chips || null;
        this._catHass(true);
      }
      if (helpers && !this._catWx) {
        const wx = this._wxCard(helpers);
        if (wx) {
          const box = document.createElement('div');
          box.className = 'cat-wx';
          box.appendChild(wx);
          box.appendChild(Object.assign(document.createElement('div'), { className: 'hvw', hidden: true }));
          inner.insertBefore(box, inner.firstChild);
          this._catWx = wx;
          requestAnimationFrame(() => this._hvWx());
        }
      }
      if (!this._catHead) pills.innerHTML = '';
      if (!this._catHead) this._sideCategories().forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cat-pill' + (c === k ? ' on' : '');
        const data = window.HEMMA_ICONS && window.HEMMA_ICONS[ICON[c]];
        if (data) {
          const g = document.createElement('i');
          g.className = 'cat-glyph';
          g.style.setProperty('--g', 'url("' + data + '%3C%21--side--%3E")');
          g.style.background = COLOR[c];
          b.appendChild(g);
        }
        const t = document.createElement('span');
        t.textContent = name(c);
        b.appendChild(t);
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          if (c === this._cat) return;
          this._cat = c;
          this._markSide();
          this._fillCat(c);
        });
        pills.appendChild(b);
      });
      const norm = (t) => String(t || '').trim().toLowerCase();
      const scope = this._catRoom && norm(this._catRoom);
      if (k === 'home' && !this._catRoom && !(inner.querySelector('h1').dataset.t || '').trim()) setTimeout(() => this._syncBaseTitle(), 600);
      // Moving a card out of the document and back would have UIX restyle it mid-slide, so panes are only hidden.
      const shelf = this._shelf(page, cfg);
      const swap = this._catSwap;
      this._catSwap = null;
      const prev = this._pane;
      if (this._bodyKey && this._pane) shelf.set(this._bodyKey, { pane: this._pane, cards: this._catCards, np: this._npBox });
      this._bodyKey = null;
      this._pane = null;
      const kept = new Set([...shelf.values()].map((v) => v.pane));
      // The page being left stays up until the swap, so a category built for the first time never shows a blank.
      [...body.children].forEach((c) => { if (swap && c === prev) return; if (kept.has(c) || c._hemmaPre) c.hidden = true; else c.remove(); });
      page.scrollTop = 0;
      const key = k + '|' + (scope || '');
      const hit = shelf.get(key);
      const reused = !!(hit && hit.pane.parentNode === body);
      if (reused) {
        shelf.delete(key);
        hit.pane.hidden = false;
        this._pane = hit.pane;
        this._catCards = hit.cards;
        this._npBox = hit.np;
      } else {
        shelf.delete(key);
        const pane = body.appendChild(Object.assign(document.createElement('div'), { className: 'cat-pane' + (k === 'home' && !scope ? ' hv-home' : ''), hidden: !!(swap && prev) || !prev }));
        pane._hemmaSorted = k === 'home';
        this._pane = pane;
        this._catCards = [];
        this._npBox = null;
        const ok = await this._buildBody(pane, k, scope, cfg, helpers, head, page, this._catCards);
        if (this._cat !== k || this._catPage !== page) return;
        if (!ok) { if (swap) this._swapPanes(prev, this._pane, swap); else if (!prev) this._pane.hidden = false; this._filled(); return; }
      }
      this._bodyKey = key;
      if (swap) this._swapPanes(prev, this._pane, swap, reused);
      else if (prev && prev !== this._pane && prev.parentNode === body) prev.hidden = true;
      if (!swap && !prev && !reused && this._pane.hidden) this._revealWhenReady(this._pane);
      // Its cards refresh a frame later, once the compositor is carrying the slide.
      if (reused) {
        const shown = this._pane;
        // Built in the background, or packed at another width (the sidebar moved), it is packed before it shows.
        const g = shown.querySelector('.cat-grid');
        if (g && g.offsetWidth && shown._hemmaPackW !== g.offsetWidth) this._sortSig = null;
        this._filled();
        requestAnimationFrame(() => setTimeout(() => {
          if (this._pane !== shown) return;
          this._catHass();
          this._sortSig = null;
          this._sortFilledAt = Date.now();
          this._sortSoon();
        }, 0));
      } else {
        this._catHass(true);
        this._sortSig = null;
        this._sortFilledAt = Date.now();
        this._sortSoon('fill');
        this._filled();
      }
      if (k === 'home' && !scope) this._prebuild(cfg, helpers, page);
      if (this._catLift) {
        this._catLift = false;
        body.style.visibility = '';
        if (this._catChips) this._catChips.style.visibility = '';
        const vh = window.innerHeight || 800;
        [this._catChips].filter((c) => c && c.isConnected).concat([...body.children]).forEach((el, i) => {
          if (el.animate) el.animate([{ transform: 'translateY(' + vh + 'px)' }, { transform: 'none' }],
            { duration: 550, delay: i * 40, easing: FX_SPRING, fill: 'backwards' });
        });
      }
    }

    async _buildBody(body, k, scope, cfg, helpers, head, page, cards) {
      const norm = (t) => String(t || '').trim().toLowerCase();
      // The scenes picked in Studio live on the scene row's template; a count must see them as the row will.
      const pick = (((cfg || {}).button_card_templates || {}).hemma_scene_row || {}).variables || {};
      this._scenePick = { scenes: pick.scenes, scene_exclude: pick.scene_exclude, scene_order: pick.scene_order };
      let sections = k === 'scenes' ? [{ scenes: true }]
        : this._catSections(cfg, k).filter((sec) => !scope || norm(sec.name) === scope);
      // Home is the phone's: Scenes, Favorites, then every room, so a wall tablet can reach everything from one screen.
      if (k === 'home' && !scope) sections = sections.filter((sec) => sec.scenes).concat(sections.filter((sec) => sec.fav), sections.filter((sec) => !sec.scenes && !sec.fav));
      if (k === 'home' && scope) sections = this._roomSections(sections[0]);
      // A category page leads with the scenes that set anything of its kind, as a room page leads with its own.
      if (k !== 'home' && k !== 'scenes' && !scope) {
        let n = 0;
        try { n = window._hemmaSC ? window._hemmaSC.list(this._hass.states, this._hass, Object.assign({}, this._scenePick, { category: k })).length : 0; } catch (_) { n = 0; }
        if (n) sections = [{ scenes: true, category: k, name: _hemmaT('nav.scenes', 'Scenes') }].concat(sections);
      }
      const devices = k === 'energy' && helpers && !scope ? await this._energyDevices() : false;
      if (scope && k !== 'home' && k !== 'scenes' && window.hemmaHome && !sections.some((sec) => sec.cards && sec.cards.length)) {
        const fill = window.hemmaHome.roomCards(this._hass, scope, k, await this._roomSlotIds(scope, k));
        if (fill.length) sections = sections.concat([{ cards: k === 'lights' ? this._expandLights(scope, fill) : fill }]);
      }
      if (this._cat !== k || this._catPage !== page) return false;
      if ((!sections.length && !devices) || !helpers) {
        body.style.visibility = '';
        const empty = document.createElement('div');
        empty.className = 'cat-empty';
        empty.textContent = k === 'home' ? _hemmaT('nav.room_empty', 'Nothing in this room yet') : _hemmaT('nav.category_empty', 'Nothing in this category yet');
        body.appendChild(empty);
        return false;
      }
      const group = () => body.appendChild(Object.assign(document.createElement('div'), { className: 'cat-sec' }));
      if ((k === 'media' || k === 'home') && !scope && head.np && cards === this._catCards) { const g = group(); g._npHome = k === 'home'; this._mountNP(g, cfg, head.np, helpers); }
      // Cameras sit under Now Playing on Home, first in a room (its own cameras) and first on Security.
      const CS = cfg && cfg.hemma_cameras, CV = window.hemmaCams;
      if (CV && CV.on(CS) && ((k === 'home') || (k === 'security' && !scope))) {
        const ids = CV.list(this._hass, k === 'security' && Array.isArray(CS.security_off) ? Object.assign({}, CS, { hidden: CS.security_off }) : CS, k === 'home' && scope ? { area: scope } : null);
        if (ids.length) {
          const box = group();
          const h = document.createElement('h2');
          h.className = 'cat-link';
          h.innerHTML = CAT_CHEV;
          h.firstChild.textContent = _hemmaT('cameras.title', 'Cameras');
          h.onclick = () => {
            let cams = null;
            const walk = (c) => { if (cams || !c || typeof c !== 'object') return; if ([].concat(c.template || []).indexOf('hemma_cameras') >= 0 && c.variables && Array.isArray(c.variables.cameras) && c.variables.cameras.length) { cams = c.variables.cameras; return; } (c.cards || []).forEach(walk); if (c.card) walk(c.card); };
            ((cfg && cfg.views) || []).forEach((v) => { (v.cards || []).forEach(walk); (v.sections || []).forEach((sec) => (sec.cards || []).forEach(walk)); });
            if (!cams) cams = Object.keys(this._hass.states).filter((id) => id.startsWith('camera.') && !/record|snapshot/.test(id));
            if (window.hemmaCameraView) window.hemmaCameraView.openAll(cams.length ? cams : CV.list(this._hass, CS));
          };
          box.appendChild(h);
          const el = document.createElement('hemma-camera-strip');
          el.setConfig({ cameras: ids });
          el.classList.add('cat-cams');
          box.classList.add('hv-cam');
          box.appendChild(el);
          try { el.hass = this._hass; } catch (_) {}
          cards.push(el);
        }
      }
      sections.forEach((sec) => {
        const box = group();
        if (sec.name && (!(k === 'home' && scope) || sec.bucket || sec.scenes)) {
          const h = document.createElement('h2');
          // On Home every section but Favorites leads somewhere, as the phone's headers do.
          const room = k === 'home' && !scope && !sec.fav && !sec.scenes ? this._els.findIndex((e, j) => j > 0 && norm(e.label.textContent) === norm(sec.name)) : -1;
          if (room > 0 || (k === 'home' && !scope && sec.scenes)) {
            h.className = 'cat-link';
            h.innerHTML = CAT_CHEV;
            h.firstChild.textContent = sec.name;
            h.onclick = () => {
              if (room < 0) {
                if (this._baseMode && this._catPage) { this._catSwap = 'push'; this._viaPush = true; }
                return this._openCat('scenes');
              }
              this._pushNext = !!this._baseMode;
              const side = (this._sideRooms || []).find((r) => r.idx === room);
              if (side) side.btn.click(); else this._activate(this._els[room].route, this._els[room].btn);
              this._pushNext = false;
            };
            this._onPress(h);
          } else h.textContent = sec.name;
          box.appendChild(h);
        }
        if (sec.scenes) {
          let el = null;
          // Home keeps the phone's one scrolling row; the Scenes page lays them all out.
          const sv = sec.category ? { category: sec.category } : k === 'home' ? (sec.room ? { room: sec.room } : {}) : { layout: 'grid' };
          try { el = helpers.createCardElement({ type: 'custom:button-card', template: 'hemma_scene_row', variables: Object.assign(sv, this._compact() ? { chip_width: 'min(41vw, 150px)' } : {}) }); } catch (_) {}
          if (!el) return;
          el.classList.add('cat-scenes');
          // The card pins its own width at 100% with !important, so the row reaches the edge through a wider wrapper.
          if (k === 'home' || sec.category) box.appendChild(Object.assign(document.createElement('div'), { className: 'cat-scenes-row' })).appendChild(el);
          else box.appendChild(el);
          cards.push(el);
          return;
        }
        const grid = document.createElement('div');
        grid.className = 'cat-grid';
        (sec.cards || []).forEach((cc) => {
          let el = null;
          try { el = helpers.createCardElement(JSON.parse(JSON.stringify(cc))); } catch (_) {}
          if (!el) return;
          el.classList.add('hemma-compact');
          const size = (window.hemmaCardSize && window.hemmaCardSize(cc))
            || (String((cc.variables && cc.variables.size) || '').toLowerCase() === 'large' ? 'large' : 'small');
          if (size === 'large') el.dataset.hemmaSize = 'large';
          grid.appendChild(el);
          cards.push(el);
        });
        box.appendChild(grid);
      });
      if (devices) {
        const box = group();
        const h = document.createElement('h2');
        h.textContent = _hemmaT('nav.energy_devices', 'Devices');
        box.appendChild(h);
        const row = document.createElement('div');
        row.className = 'cat-cards';
        box.appendChild(row);
        this._drawEnergy(row, devices);
      }
      return true;
    }

    // Shown before its cards draw and pack, a new page's first frame jumps from the stylesheet's columns to the packed ones.
    _swapPanes(prev, next, mode, reused) {
      const drawn = (p) => this._paneReady(p);
      if (!reused && prev && prev !== next && prev.isConnected && !drawn(next)) {
        const t0 = performance.now();
        const tok = this._swapWait = {};
        const wait = () => {
          if (this._swapWait !== tok || this._pane !== next) return;
          if (!drawn(next) && performance.now() - t0 < 600) { requestAnimationFrame(wait); return; }
          this._swapWait = null;
          this._swapRun(prev, next, mode, true);
        };
        requestAnimationFrame(wait);
        return;
      }
      this._swapRun(prev, next, mode, false);
    }

    _swapRun(prev, next, mode, late) {
      next.hidden = false;
      const slide = mode === 'push' || mode === 'pop';
      // The title and forecast stay with the window's top bar and simply change; only the page beneath them moves.
      const oldH1 = null, ghost = null;
      // Sliding, the new title arrives with the first frame of motion, not before it over the page still showing.
      const newTitle = this._swapTitle;
      this._swapTitle = null;
      if (newTitle != null && !slide) {
        const h1 = this._catPage && this._catPage.querySelector('.cat-in > h1');
        if (h1) this._setH1(h1, newTitle);
      }
      const g = next.querySelector('.cat-grid');
      if (late || (g && g.offsetWidth && next._hemmaPackW !== g.offsetWidth)) { this._sortSig = null; this._sortSoon('fill'); }
      const owed = () => {
        this._unholdPane();
        if (this._headLater) { const f = this._headLater; this._headLater = null; f(); }
        if (slide && newTitle != null) { const h1 = this._catPage && this._catPage.querySelector('.cat-in > h1'); if (h1) this._setH1(h1, newTitle); }
        this._headWas = null;
        if (this._chipsLater) { this._chipsLater = false; this._syncChips(); }
        if (this._clearAfterPush != null && this._catEls) { this._catEls[0].classList.toggle('clear', this._clearAfterPush); this._clearAfterPush = null; }
        const f = slide && this._afterPush; this._afterPush = null; if (f) f();
        if (this._backHold) { this._backHold = 0; this._syncBack(); }
      };
      if (!prev || prev === next || !prev.isConnected) return owed();
      if (mode === 'swap' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { prev.hidden = true; return owed(); }
      this._swapSettle();
      (this._swapAnims || []).forEach((a) => { try { a.cancel(); } catch (_) {} });
      const anims = this._swapAnims = [];
      if (slide) { this._slideRun(prev, next, mode === 'pop', anims, newTitle); return; }
      if (mode === 'rise' || mode === 'return') { this._sheetRun(prev, next, mode === 'return', anims); return; }
      const rise = mode === 'rise';
      this._slideUntil = performance.now() + (rise ? 760 : 660);
      prev.hidden = false;
      Object.assign(prev.style, { position: 'absolute', left: '0', right: '0', top: '0', pointerEvents: 'none', zIndex: rise ? '0' : '2' });
      Object.assign(next.style, { position: 'relative', zIndex: '1' });
      const back = 'translateY(20px) scale(0.93)';
      const out = rise
        ? prev.animate([{ transform: 'none', opacity: 1 }, { transform: back, opacity: 0 }], { duration: 420, easing: FX_EASE, fill: 'forwards' })
        : prev.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-out', fill: 'forwards' });
      anims.push(out);
      const vh = window.innerHeight || 800;
      const inner = this._catPage && this._catPage.querySelector('.cat-in');
      if (rise) [...next.children].forEach((el, i) => {
        if (el.animate) anims.push(el.animate([{ transform: 'translateY(' + vh + 'px)' }, { transform: 'none' }], { duration: 550, delay: i * 40, easing: FX_SPRING, fill: 'backwards' }));
      });
      // An even ease-out: a spring spends its travel in the first, slowest frames and reads as no motion.
      else if (inner && inner.animate) {
        anims.push(inner.animate([{ transform: back, transformOrigin: '50% 30%' }, { transform: 'none', transformOrigin: '50% 30%' }],
          { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }));
      }
      const done = () => {
        if (this._swapAnims !== anims) return;
        if (prev !== this._pane) prev.hidden = true;
        ['position', 'left', 'right', 'top', 'pointerEvents', 'zIndex'].forEach((p) => { prev.style[p] = ''; next.style[p] = ''; });
        out.cancel();
      };
      out.finished.then(() => setTimeout(done, rise ? 340 : 400), done);
    }

    // The category sheet, measured frame by frame on a Mac: a frost settles over Home where it stands (about 250ms), then each section
    // rises from just below the window on one exponential (a ~80ms time constant), the lower ones a little later. Going back, the sheet fades off
    // and the frost clears from Home in place.
    _sheetRun(prev, next, back, anims) {
      const page = this._catPage, inner = page && page.querySelector('.cat-in');
      const bgEl = this._catEls && this._catEls[0];
      if (!inner || !bgEl) { prev.hidden = true; return; }
      const pr = page.getBoundingClientRect(), H = window.innerHeight || 800;
      this._slideUntil = performance.now() + (back ? 520 : 820);
      const bcs = getComputedStyle(bgEl);
      const veil = document.createElement('div');
      Object.assign(veil.style, { position: 'fixed', left: pr.left + 'px', right: '0px', top: '0px', bottom: '0px', pointerEvents: 'none', zIndex: '1',
        background: bcs.backgroundColor, backdropFilter: bcs.backdropFilter, webkitBackdropFilter: bcs.webkitBackdropFilter || bcs.backdropFilter });
      if (this.classList.contains('hv') && !this.classList.contains('hvp')) veil.style.background = 'var(--hv-bg)';
      inner.appendChild(veil);
      const pTop = this._prevTop;
      this._prevTop = null;
      const r = prev.getBoundingClientRect();
      Object.assign(prev.style, { position: 'fixed', top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', right: 'auto', pointerEvents: 'none', zIndex: back ? '2' : '0' });
      if (pTop && pTop.pin.isConnected) prev.style.top = (r.top + pTop.y - pTop.pin.getBoundingClientRect().top) + 'px';
      Object.assign(next.style, { position: 'relative', zIndex: back ? '0' : '2' });
      const tops = [...inner.children].filter((el) => el !== veil && !el.classList.contains('cat-body') && el.getClientRects().length);
      const held = tops.map((el) => [el, el.style.position, el.style.zIndex]);
      tops.forEach((el) => { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.style.zIndex = '3'; });
      const out = [];
      // Depth: Home sinks about 3% under the frost and comes forward again on the way back, scaled about the window's middle.
      const depth = (el) => { const b = el.getBoundingClientRect(); el.style.transformOrigin = ((window.innerWidth || 0) / 2 - b.left) + 'px ' + (H / 2 - b.top) + 'px'; };
      if (back) {
        depth(next);
        out.push(next.animate([{ transform: 'scale(0.97)' }, { transform: 'none' }], { duration: 440, delay: 40, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'both' }));
        out.push(prev.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)', fill: 'both' }));
        out.push(veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, delay: 60, easing: 'cubic-bezier(0.25, 0.6, 0.3, 1)', fill: 'both' }));
        bgEl.style.transition = 'none';
        bgEl.classList.toggle('clear', this._clearAfterPush !== false);
        this._clearAfterPush = null;
      } else {
        const flat = this.classList.contains('hv') && !this.classList.contains('hvp');
        if (!flat) out.push(veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)', fill: 'both' }));
        // The sheet's own header rows (a category's sensor chips) come in with the frost; shown at once, they sat on Home's headings for a frame.
        tops.filter((el) => el.tagName !== 'H1' && !/\b(cat-pills|cat-wx|cat-chrome)\b/.test(el.className)).forEach((el) => {
          // Home's page is gone at 300ms; starting with it, the chips sat on its headings.
          if (flat) { el.getAnimations().forEach((x) => x.cancel()); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 280, easing: 'ease-out', fill: 'backwards' }); }
          else out.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 280, easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)', fill: 'both' }));
          el.style.removeProperty('opacity');
        });
        const D = 480, TAU = 80, N = 24, end = Math.exp(-D / TAU);
        // On the GPU: the sheet's tiles sit over the frost, which is already a blur, so nothing is lost if Safari drops theirs while they move.
        const rise = (A) => Array.from({ length: N + 1 }, (_, i) => ({ transform: 'translateY(' + (A * (Math.exp(-(i / N) * D / TAU) - end) / (1 - end)).toFixed(2) + 'px)', offset: i / N }));
        const secs = [...next.children].filter((el) => el.getClientRects().length);
        const top0 = secs.length ? secs[0].getBoundingClientRect().top : 0;
        secs.forEach((el) => {
          const lag = Math.min(150, Math.max(0, (el.getBoundingClientRect().top - top0) * 0.17));
          out.push(el.animate(rise(Math.round(H * 0.9)), { duration: D, delay: 230 + lag, easing: 'linear', fill: 'both' }));
        });
        depth(prev);
        out.push(prev.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.97)', opacity: 1, offset: 0.9 }, { transform: 'scale(0.97)', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)', fill: 'both' }));
      }
      out.forEach((a) => { a.pause(); anims.push(a); });
      // One start time for every layer: started one by one, WebKit can begin them a frame apart and the sheets tear.
      this._startWhenSmooth(anims);
      let settled = false;
      const done = (forced) => {
        if (settled || (!forced && this._swapAnims !== anims)) return;
        settled = true;
        if (this._swapFinish === finish) this._swapFinish = null;
        if (this._clearAfterPush != null) { bgEl.style.transition = 'none'; bgEl.classList.toggle('clear', this._clearAfterPush); this._clearAfterPush = null; }
        requestAnimationFrame(() => { bgEl.style.transition = ''; });
        veil.remove();
        if (prev !== this._pane) prev.hidden = true;
        ['position', 'left', 'right', 'top', 'width', 'pointerEvents', 'zIndex', 'transformOrigin'].forEach((k) => { prev.style[k] = ''; next.style[k] = ''; });
        held.forEach(([el, pos, z]) => { el.style.removeProperty('position'); if (pos) el.style.position = pos; el.style.zIndex = z; });
        anims.forEach((a) => { try { a.cancel(); } catch (_) {} });
      };
      const finish = () => done(true);
      this._swapFinish = finish;
      Promise.all(anims.map((a) => a.finished)).then(() => done(false), () => done(false));
    }

    // Overview's push and pop: the two pages slide side by side, each over its own room photo, the one left going out as the next comes in.
    // The photos ride as flat pictures already blurred the way the dashboard draws them: a live blurred photo moving cost a full-window blur every frame.
    _slideRun(prev, next, back, anims, title) {
      const page = this._catPage, inner = page && page.querySelector('.cat-in');
      const after = this._afterPush;
      this._afterPush = null;
      this._popFrom = null;
      const setTitle = () => {
        if (title != null && inner) { const h = inner.querySelector(':scope > h1'); if (h) this._setH1(h, title); }
        if (this._backHold) { this._backHold = 0; this._syncBack(); }
      };
      if (!inner) { setTitle(); prev.hidden = true; if (after) after(); return; }
      this._slideUntil = performance.now() + 1400;
      this._slideLive = true;
      const W = page.getBoundingClientRect().width;
      const bgEl = this._catEls && this._catEls[0];
      const fromIdx = this._shownIdx, toIdx = this._activeIdx;
      this._prevTop = null;
      let settled = false;
      const held = (this._held && this._held.pane === prev) ? this._held : this._holdPane();
      const prevWas = held ? [held.was.find((w) => w[0] === 'position')[1], held.was.find((w) => w[0] === 'zIndex')[1]] : [prev.style.position, prev.style.zIndex];
      if (this._headLater) { const f = this._headLater; this._headLater = null; f(); }
      // The leaving page's badge or chip row, if the arriving page shows the other one, is lifted out of the flow at its place and goes with its page.
      const was = this._headWas || {};
      this._headWas = null;
      const usesPills = !page.classList.contains('room') && !page.classList.contains('scenes'), usesChips = page.classList.contains('room') && !this._chipsLater;
      const lifted = [];
      [[was.pills, usesPills, 'flex'], [was.chips, usesChips, 'block']].forEach(([w, used, disp]) => {
        if (!w || used) return;
        const st = w.el.style;
        st.setProperty('display', disp, 'important');
        st.setProperty('position', 'absolute', 'important');
        st.pointerEvents = 'none';
        if (getComputedStyle(w.el).position === 'absolute') Object.assign(st, { top: w.top + 'px', left: w.left + 'px', width: w.width + 'px', margin: '0' });
        else {
          // Its height is fixed too: the chip card redraws for the page arriving, can empty to nothing mid-slide, and would pull everything under it up.
          const cs = getComputedStyle(w.el), mt = parseFloat(cs.marginTop) || 0, mb = parseFloat(cs.marginBottom) || 0, d = w.top - w.el.offsetTop, h = w.el.offsetHeight;
          st.setProperty('height', h + 'px', 'important');
          st.setProperty('min-height', h + 'px', 'important');
          st.setProperty('max-height', h + 'px', 'important');
          st.setProperty('box-sizing', 'border-box', 'important');
          st.setProperty('overflow', 'visible', 'important');
          st.marginTop = mt + d + 'px';
          st.marginBottom = (mb - d - h) + 'px';
        }
        lifted.push(w.el);
      });
      const head = [...inner.children].filter((el) => lifted.indexOf(el) < 0 && el.tagName !== 'H1' && !el.classList.contains('cat-wx') && !el.classList.contains('cat-body') && el.getClientRects().length);
      const still = [...inner.children].filter((el) => el.tagName === 'H1' || el.classList.contains('cat-wx'));
      const chrome = page.querySelector('.cat-chrome');
      const stacked = [prev, next].concat(head, lifted, still, chrome ? [chrome] : []);
      const zWas = stacked.map((el) => (el === prev ? prevWas : [el.style.position, el.style.zIndex]));
      Object.assign(next.style, { position: 'relative', zIndex: '1' });
      head.concat(still).forEach((el) => { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; });
      head.concat(lifted).forEach((el) => { el.style.zIndex = '2'; });
      still.forEach((el) => { el.style.zIndex = '3'; });
      if (chrome) chrome.style.zIndex = '4';
      const outs = [prev].concat(lifted), ins = [next].concat(head);
      const was0 = outs.concat(ins).map((el) => [el.style.transform, el.style.opacity]);
      outs.concat(ins).forEach((el) => { el.style.willChange = 'transform'; });
      // Browsers draw only what is on screen, so everything arriving is drawn where it will land while it cannot be seen; drawn mid-slide, a room's first visit froze it.
      ins.forEach((el) => { el.style.opacity = '0.003'; });
      if (held) held.repin();
      const dir = back ? -1 : 1, SD = 480, SLIDE = 'cubic-bezier(0.3, 0, 0, 1)', V = Math.max(W, window.innerWidth || 0);
      // Each page is a window-wide sheet carrying its own photo, the very layer Overview draws (_photoBuild): the two photos ride side by side
      // across the whole window, behind the sidebar too, and the pages move the same distance, their tiles cut off at the sidebar's edge.
      const R = this.shadowRoot;
      let lane = null, base = null;
      const photos = () => {
        if (fromIdx === toIdx || !this._bg || !this._catEls) return;
        const a = this._photoBuild(fromIdx), b = this._photoBuild(toIdx), nb = this._photoBuild(toIdx);
        if (!a || !b || !nb) return;
        lane = document.createElement('div');
        lane.className = 'cat-photo';
        Object.assign(lane.style, { zIndex: '38', opacity: '0.003' });
        const row = lane.appendChild(document.createElement('div'));
        Object.assign(row.style, { position: 'absolute', inset: '0', willChange: 'transform' });
        [[a, 0], [b, dir * V]].forEach(([p, x]) => {
          const cut = row.appendChild(document.createElement('div'));
          Object.assign(cut.style, { position: 'absolute', left: x + 'px', top: '0px', width: V + 'px', height: '100%', overflow: 'hidden' });
          cut.appendChild(p);
        });
        lane._row = row;
        base = document.createElement('div');
        base.className = 'cat-photo';
        base.appendChild(nb);
        base._key = nb._key;
        base.style.opacity = '0.003';
        R.insertBefore(base, this._catEls[0]);
        R.insertBefore(lane, this._catEls[0]);
        this._slideLive = true;
      };
      const go = () => {
        if (settled || this._swapAnims !== anims) return;
        const opt = { duration: SD, easing: SLIDE, fill: 'both' };
        ins.forEach((el) => { el.style.opacity = ''; });
        setTitle();
        if (bgEl && this._clearAfterPush != null) { bgEl.classList.toggle('clear', this._clearAfterPush); this._clearAfterPush = null; }
        outs.forEach((el) => anims.push(el.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(' + (-dir * V) + 'px)' }], opt)));
        ins.forEach((el) => anims.push(el.animate([{ transform: 'translateX(' + (dir * V) + 'px)' }, { transform: 'translateX(0px)' }], opt)));
        if (lane) {
          lane.style.opacity = '1';
          base.style.opacity = '1';
          anims.push(lane._row.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(' + (-dir * V) + 'px)' }], opt));
        }
        Promise.all(anims.map((a) => a.finished)).then(() => done(false), () => done(false));
      };
      // A photo already decoded is not waited on again: even a finished decode costs a frame before it answers.
      const known = this._decoded || (this._decoded = new Set());
      const urls = [fromIdx, toIdx].map((i) => { const ph = this._photoFor(i); return ph && ph.url; }).filter((u) => u && !known.has(u));
      const start = () => {
        if (settled || this._swapAnims !== anims) return;
        photos();
        this._whenDrawn(go);
      };
      if (!urls.length) start();
      else Promise.race([Promise.all(urls.map((u) => { const im = new Image(); im.src = u; return im.decode().then(() => known.add(u), () => {}); })), new Promise((r) => setTimeout(r, 600))]).then(start);
      // The page holds its scroll through the slide and the hand-off after it, unless the person scrolls.
      const sy = page.scrollTop;
      let touched = false;
      const mine = () => { touched = true; };
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => page.addEventListener(t, mine, { passive: true }));
      const hold = () => { if (!touched && page.scrollTop !== sy) page.scrollTop = sy; };
      page.addEventListener('scroll', hold, { passive: true });
      const release = () => { page.removeEventListener('scroll', hold); ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => page.removeEventListener(t, mine)); };
      const done = (forced) => {
        if (settled || (!forced && this._swapAnims !== anims)) return;
        settled = true;
        if (this._swapFinish === finish) this._swapFinish = null;
        setTitle();
        if (bgEl && this._clearAfterPush != null) { bgEl.classList.toggle('clear', this._clearAfterPush); this._clearAfterPush = null; }
        // The arriving photo is already the page's photo, built the same way under the strip, so the strip goes with nothing to change.
        if (lane) {
          base.style.opacity = '1';
          if (this._bg && this._bg !== base) this._bg.remove();
          this._bg = base;
          lane.remove();
        }
        this._slideLive = false;
        if (this._held === held) { this._held = null; if (held) held.ro.disconnect(); }
        if (!lane) this._bgSync(true);
        outs.concat(ins).forEach((el, i) => { el.style.removeProperty('will-change'); el.style.transform = was0[i][0]; el.style.opacity = was0[i][1]; });
        if (prev !== this._pane) prev.hidden = true;
        ['left', 'right', 'top', 'width', 'pointerEvents'].forEach((k) => { prev.style[k] = ''; next.style[k] = ''; });
        stacked.forEach((el, i) => { el.style.position = zWas[i][0]; el.style.zIndex = zWas[i][1]; });
        lifted.forEach((el) => ['display', 'position', 'top', 'left', 'width', 'height', 'min-height', 'max-height', 'box-sizing', 'overflow', 'margin', 'margin-top', 'margin-bottom', 'pointer-events'].forEach((k) => el.style.removeProperty(k)));
        if (this._chipsLater) { this._chipsLater = false; this._syncChips(); }
        anims.forEach((a) => { try { a.cancel(); } catch (_) {} });
        hold();
        if (forced) release(); else setTimeout(release, 1500);
        if (after && !forced) after();
      };
      const finish = () => done(true);
      this._swapFinish = finish;
    }

    // From the tap, the page being left is held where it is on screen, inside the page (pinned to the window, it slid out under the sidebar),
    // and held again whenever anything above it changes size: building the next page moved it 40-60px before the slide began.
    _holdPane() {
      const pane = this._pane, inner = this._catPage && this._catPage.querySelector('.cat-in');
      if (!pane || !inner || !pane.isConnected) return null;
      if (this._held && this._held.pane === pane) return this._held;
      this._unholdPane();
      const pin = pane.querySelector('h2, .cat-grid, .cat-scenes') || pane, y = pin.getBoundingClientRect().top;
      const was = ['position', 'left', 'right', 'top', 'pointerEvents', 'zIndex'].map((k) => [k, pane.style[k]]);
      Object.assign(pane.style, { position: 'absolute', left: '0', right: '0', top: '0', pointerEvents: 'none', zIndex: '1' });
      const held = { pane, was };
      held.repin = () => { if (this._held === held) pane.style.top = ((parseFloat(pane.style.top) || 0) + y - pin.getBoundingClientRect().top) + 'px'; };
      held.ro = new ResizeObserver(held.repin);
      [...inner.children].concat(inner.querySelector('.cat-body') ? [...inner.querySelector('.cat-body').children] : []).forEach((el) => held.ro.observe(el));
      this._held = held;
      held.repin();
      clearTimeout(this._holdT);
      this._holdT = setTimeout(() => { if (this._held === held && !this._slideLive) this._unholdPane(); }, 2500);
      return held;
    }

    _unholdPane() {
      const held = this._held;
      if (!held) return;
      this._held = null;
      held.ro.disconnect();
      held.was.forEach(([k, v]) => { held.pane.style[k] = v; });
    }

    // Frames stall while the browser is still drawing what was just shown; two on time in a row means it is done.
    _whenDrawn(fn, need = 2) {
      let last = 0, calm = 0, n = 0;
      const tick = (ts) => {
        if (last) calm = ts - last < 22 ? calm + 1 : 0;
        last = ts;
        if (++n < 10 && (n < need + 1 || calm < need)) requestAnimationFrame(tick);
        else fn();
      };
      requestAnimationFrame(tick);
    }

    // Started only once frames arrive on time again: building the arriving page stalls the first frames (most on a large desktop window),
    // and a clock already running through that stall shows its first frame part way across, a jump. Started together, so no layer lags another.
    _startWhenSmooth(anims, onStart) {
      let last = 0, calm = 0, n = 0;
      const tick = (ts) => {
        if (this._swapAnims !== anims) return;
        const dt = last ? ts - last : 99;
        last = ts;
        calm = dt < 22 ? calm + 1 : 0;
        if ((calm < 3 || n < 3) && ++n < 18) { requestAnimationFrame(tick); return; }
        if (onStart) onStart();
        const t0 = document.timeline.currentTime;
        anims.forEach((a) => { a.startTime = t0; });
      };
      requestAnimationFrame(tick);
    }

    // A slide cut short by the next one is wound up at once (copies gone, rows and panes back in place), never left half done.
    // A TV reports its inputs only while on; the TV popup lists the last ones seen.
    _keepSources(hass) {
      const seen = window._hemmaSrcSeen || (window._hemmaSrcSeen = new WeakSet());
      const n = Object.keys(hass.states).length;
      if (!this._mpIds || n !== this._mpN) { this._mpN = n; this._mpIds = Object.keys(hass.states).filter((id) => id.startsWith('media_player.')); }
      this._mpIds.forEach((id) => {
        const st = hass.states[id], l = st && st.attributes.source_list;
        if (!st || seen.has(st) || !Array.isArray(l) || !l.length) return;
        seen.add(st);
        try { localStorage.setItem('hemma_srcs:' + id, JSON.stringify(l)); } catch (e) {}
      });
    }

    _swapSettle() {
      const f = this._swapFinish;
      this._swapFinish = null;
      if (f) f();
    }

    // Each Overview card's own ha-card takes the top-edge fade (tablet stylesheet), so its glass keeps blurring.
    _edgeFade(tries) {
      const page = this._catPage;
      if (this._variant !== 'tablet' || !page) return;
      if (!window._hemmaCatEdge) {
        window._hemmaCatEdge = true;
        try { CSS.registerProperty({ name: '--cat-edge', syntax: '<number>', inherits: true, initialValue: '1' }); } catch (_) {}
      }
      // A card's first render can replace what was put in its shadow root, so the style is checked for, not remembered.
      let late = false;
      page.querySelectorAll('.cat-pills > *, .cat-chipcard, .cat-grid > *, .cat-scenes, .cat-np > *').forEach((el) => {
        const sr = el.shadowRoot;
        if (!sr || !sr.querySelector('ha-card')) { late = true; return; }
        if (sr.getElementById('hemma-edge')) return;
        sr.appendChild(Object.assign(document.createElement('style'), { id: 'hemma-edge', textContent: 'ha-card{opacity:var(--cat-edge,1)}' }));
      });
      if (late && (tries || 0) < 20) setTimeout(() => this._edgeFade((tries || 0) + 1), 150);
    }

    // Tiles in one Now Playing row share a height: one without controls stretches to match one with them.
    _npEqual(tries) {
      const page = this._catPage;
      if (!page) return;
      let late = false;
      page.querySelectorAll('.cat-np > *').forEach((el) => {
        const sr = el.shadowRoot;
        if (!sr || !sr.querySelector('ha-card')) { late = true; return; }
        if (sr.getElementById('hemma-np-fill')) return;
        sr.appendChild(Object.assign(document.createElement('style'), { id: 'hemma-np-fill',
          textContent: 'ha-card{height:100% !important;} #container{height:100%;}' }));
      });
      if (late && (tries || 0) < 20) setTimeout(() => this._npEqual((tries || 0) + 1), 150);
    }

    _filled() {
      const boot = this._bootReveal;
      if (boot) {
        this._bootReveal = null;
        const t0 = performance.now();
        // Shown once drawn and sorted: revealed a frame before Smart Sort, the tiles visibly reshuffle.
        const wait = () => {
          const page = this._catPage;
          if (page && performance.now() - t0 < 1200) {
            if (!this._pageDrawn(page) || !this._sceneIconsDrawn(page)) { requestAnimationFrame(wait); return; }
            if (this._sortSig == null) { this._sortSoon('fill'); if (this._sortSig == null) { requestAnimationFrame(wait); return; } }
            const backWanted = this.classList.contains('hv') && this._cat && (this._cat !== 'home' || this._roomBack());
            if (backWanted && !this._backPlaced) { this._syncBack(); requestAnimationFrame(wait); return; }
          }
          boot.style.removeProperty('opacity');
          clearTimeout(this._bootT);
          const bk = this._sideBack;
          if (bk) { bk.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => bk.style.removeProperty('transition'))); }
          this.classList.remove('booting');
        };
        wait();
      }
      document.documentElement.style.removeProperty('--hemma-fx-vis');
      this._edgeFade();
      const f = this._afterFill;
      this._afterFill = null;
      if (f) f();
    }

    _shelf(page, cfg) {
      if (this._shelfPage === page && this._shelfCfg === cfg && this._shelfMap) return this._shelfMap;
      const sig = JSON.stringify((cfg && cfg.views) || []);
      this._shelfCfg = cfg;
      if (this._shelfPage === page && this._shelfSig === sig && this._shelfMap) return this._shelfMap;
      this._shelfPage = page;
      this._shelfSig = sig;
      this._shelfMap = new Map();
      this._bodyKey = null;
      this._pane = null;
      const body = page.querySelector('.cat-body');
      if (body) body.replaceChildren();
      return this._shelfMap;
    }

    // Every room's cards, built while nothing else is going on, so the first visit to a room is as quick as the next.
    _prebuild(cfg, helpers, page) {
      const shelf = this._shelfMap;
      if (!helpers || !shelf || this._prebuilt === shelf) return;
      this._prebuilt = shelf;
      const norm = (t) => String(t || '').trim().toLowerCase();
      const rooms = this._catSections(cfg, 'home').filter((sec) => sec.name && !sec.scenes && !sec.fav).map((sec) => norm(sec.name));
      const body = page.querySelector('.cat-body');
      const idle = (f) => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 300));
      const next = () => {
        if (this._shelfMap !== shelf || this._catPage !== page) return;
        if (!rooms.length) return;
        const scope = rooms.shift();
        const key = 'home|' + scope;
        if (shelf.has(key) || this._bodyKey === key) { idle(next); return; }
        const box = body.appendChild(Object.assign(document.createElement('div'), { className: 'cat-pane', hidden: true }));
        box._hemmaPre = true;
        box._hemmaSorted = true;
        const cards = [];
        const ok = this._buildBody(box, 'home', scope, cfg, helpers, this._catHeadCards(cfg), page, cards);
        Promise.resolve(ok).then((built) => {
          box._hemmaPre = false;
          if (built && this._shelfMap === shelf && !shelf.has(key) && this._bodyKey !== key && box.parentNode === body) {
            const F = window._hemmaFilter;
            const h = this._hass && F ? F.apply(this._hass) : this._hass;
            cards.forEach((el) => { try { el.hass = h; } catch (_) {} });
            shelf.set(key, { pane: box, cards, np: null });
            // Laid out once now, while idle, so the first slide into this room does not pay for every tile at its start; its photo is decoded too.
            idle(() => {
              if (box.parentNode !== body || !box.hidden) return;
              Object.assign(box.style, { position: 'absolute', left: '-20000px', top: '0', width: body.clientWidth + 'px', visibility: 'hidden' });
              box.hidden = false;
              void box.offsetHeight;
              box.hidden = true;
              ['position', 'left', 'top', 'width', 'visibility'].forEach((k) => box.style.removeProperty(k));
            });
            const ri = this._els.findIndex((e, j) => j > 0 && norm(e.label.textContent) === scope), ph = ri > 0 && this._photoFor(ri);
            if (ph) { const im = new Image(); im.src = ph.url; if (im.decode) im.decode().then(() => (this._decoded || (this._decoded = new Set())).add(ph.url), () => {}); (this._warmPhotos = this._warmPhotos || []).push(im); }
          } else box.remove();
          idle(next);
        });
      };
      idle(next);
    }

    async _roomSlotIds(scope, k) {
      try {
        if (!this._deskCfg || Date.now() - this._deskCfgAt > 60000) {
          const seg = __loc.pathname.split('/')[1];
          this._deskCfg = await this._hass.callWS({ type: 'lovelace/config', url_path: seg && seg !== 'lovelace' ? seg : null });
          this._deskCfgAt = Date.now();
        }
        const key = window.hemmaHome.keyOf(scope);
        const room = window.hemmaHome.read(this._deskCfg, this._hass).rooms.filter((r) => r.key === key)[0];
        return (room && room.slots[k]) || [];
      } catch (_) { return []; }
    }

    async _energyDevices() {
      if (this._energyPrefs === undefined) {
        try { this._energyPrefs = await this._hass.callWS({ type: 'energy/get_prefs' }); } catch (_) { this._energyPrefs = null; }
      }
      const p = this._energyPrefs;
      const list = p && Array.isArray(p.device_consumption) ? p.device_consumption.filter((d) => d && d.stat_consumption) : [];
      return list.length ? list : false;
    }

    // Each device's change in long-term statistics, the same numbers Home Assistant's Energy dashboard reads.
    async _drawEnergy(row, devices) {
      // Rebuilding the cards would shrink the row for a frame, and the page scrolled up to follow it.
      if (row.offsetHeight) row.style.minHeight = row.offsetHeight + 'px';
      const COLORS = ['#00C3D0', '#FFCC00', '#0A84FF', '#FF453A', '#BF5AF2', '#30D158', '#FF9F0A', '#64D2FF', '#FF375F', '#5E5CE6', '#AC8E68', '#66D4CF'];
      const range = this._enRange || 'day';
      const days = range === 'week' ? 7 : range === 'month' ? 30 : 1, n = range === 'day' ? 24 : days;
      const CC = window.hemmaCal, W = (t) => (window.hemmaHere ? window.hemmaHere(t, true) : new Date(t));
      const day = W(Date.now()); day.setHours(0, 0, 0, 0);
      const start = new Date(day); start.setDate(start.getDate() - (days - 1));
      const from = CC ? new Date(CC.addDays(this._hass, Date.now(), 1 - days, CC.home(this._hass))) : start;
      let stats = {};
      try {
        stats = await this._hass.callWS({ type: 'recorder/statistics_during_period', start_time: from.toISOString(),
          period: range === 'day' ? 'hour' : 'day', statistic_ids: devices.map((d) => d.stat_consumption), types: ['change'], units: { energy: 'kWh' } });
      } catch (_) { stats = {}; }
      if (!row.isConnected || (this._enRange || 'day') !== range) return;
      const st = (this._hass && this._hass.states) || {};
      const lang = this._hass && this._hass.language;
      const slotOf = (t) => {
        const d = W(typeof t === 'number' ? t : Date.parse(t));
        if (range === 'day') return d.getHours();
        const m = new Date(d); m.setHours(0, 0, 0, 0);
        return Math.round((m - start) / 86400000);
      };
      const ICON = (nm) => /\btv\b|television/i.test(nm) ? 'tv' : /ps\d|playstation/i.test(nm) ? 'playstation' : /xbox/i.test(nm) ? 'xbox' : /nintendo/i.test(nm) ? 'nintendo' : /switch|console|game/i.test(nm) ? 'console' : /laptop|macbook/i.test(nm) ? 'laptop'
        : /office|desk|computer|\bpc\b|mac|imac/i.test(nm) ? 'desktop' : /lab|server|nas|rack|router|network/i.test(nm) ? 'network'
        : /fridge|freezer/i.test(nm) ? 'fridge' : /lamp|light/i.test(nm) ? 'lamp-table' : /speaker|sonos|homepod/i.test(nm) ? 'speaker' : /fan/i.test(nm) ? 'fan' : 'plug';
      const devs = devices.map((d, i) => {
        const id = d.stat_consumption, e = st[id];
        const name = d.name || (e && e.attributes && e.attributes.friendly_name) || id;
        const vals = new Array(n).fill(0);
        (stats[id] || []).forEach((r) => { const k = slotOf(r.start); if (k >= 0 && k < n) vals[k] += Math.max(0, Number(r.change) || 0); });
        const c0 = COLORS[i % COLORS.length];
        return { id, name, color: window.hemmaHarmonize ? window.hemmaHarmonize(c0) : c0, vals, total: vals.reduce((a, b) => a + b, 0), icon: ICON(name) };
      });
      const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const num = (v) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2));
      const sum = devs.reduce((a, d) => a + d.total, 0);
      const keep = row._en && row._en.range === range && row._en.n === n && row._en.count === devs.length;
      const E = row._en = { range, n, count: devs.length, sel: keep ? row._en.sel : null, cur: keep ? row._en.cur : null, shown: row._en ? row._en.shown : 0, raf: 0, nraf: 0 };
      const past = range === 'day' ? W(Date.now()).getHours() + 1 : n;
      const sub = range === 'day' ? _hemmaT('nav.energy_today', 'Today') : range === 'week' ? _hemmaT('nav.energy_past_week', 'Past 7 Days') : _hemmaT('nav.energy_past_month', 'Past 30 Days');
      const seg = [['day', _hemmaT('nav.energy_day', 'Day')], ['week', _hemmaT('nav.energy_week', 'Week')], ['month', _hemmaT('nav.energy_month', 'Month')]]
        .map(([k, l]) => '<button type="button" data-r="' + k + '" aria-pressed="' + (k === range) + '">' + esc(l) + '</button>').join('');
      const order = devs.map((_, k) => k).sort((a, b) => devs[b].total - devs[a].total);
      const big = Math.max(0.001, ...devs.map((d) => d.total));
      const pct = (v) => (sum > 0 ? Math.round((v / sum) * 100) : 0) + '%';
      const ico = (name) => window.hemmaIconUrl ? window.hemmaIconUrl(name) : '/Hemma/hemma_assets/icons/' + name + '.svg';
      row.classList.add('en-row');
      const hold = (row._segUntil || 0) - performance.now();
      if (hold > 0) await new Promise((r) => setTimeout(r, hold));
      if (!row.isConnected || (this._enRange || 'day') !== range) return;
      row.innerHTML = '<div class="cat-en"><div class="seg"><i class="sth"></i>' + seg + '</div><div class="k"><span class="ttl"></span><button type="button" class="all">' + esc(_hemmaT('nav.energy_all_devices', 'All Devices')) + '</button></div>'
        + '<div class="big"><span class="num"></span><small>kWh</small></div><div class="sub">' + esc(sub) + '</div><div class="chart"></div>'
        + '<div class="lgs" style="--lgc:' + Math.ceil(devs.length / Math.ceil(devs.length / 3)) + '">' + devs.map((d, k) => '<button type="button" class="lg" data-k="' + k + '" style="--c:' + d.color + '"><span>' + esc(d.name) + '</span><b>' + num(d.total) + '</b></button>').join('') + '</div></div>'
        + '<div class="cat-en"><div class="k">' + esc(_hemmaT('nav.energy_devices', 'Devices')) + '</div><div class="sub">' + esc(sub) + '</div><div class="dvs' + (devs.length < 4 ? ' few' : '') + '">'
        + order.map((k) => { const d = devs[k]; return '<button type="button" class="dv" data-k="' + k + '"><span class="ic" style="background:' + d.color + '"><i style="--i:url(\'' + ico(d.icon) + '\')"></i></span><span class="hn">' + esc(d.name) + '</span>'
          + '<span class="hv">' + num(d.total) + ' kWh<span class="pc">' + pct(d.total) + '</span></span><span class="hbar"><i style="width:' + Math.round((d.total / big) * 100) + '%;background:' + d.color + '"></i></span></button>'; }).join('')
        + '</div><div class="split">' + devs.map((d, k) => '<i data-k="' + k + '" style="flex-grow:' + d.total + ';background:' + d.color + '"></i>').join('') + '</div><div class="foot"><span class="fl"></span><span class="fr"></span></div></div>';
      const chartBox = row.querySelector('.chart');
      const marks = range === 'day' ? [0, 6, 12, 18] : range === 'week' ? [...Array(7).keys()] : [0, 7, 14, 21, 28];
      const label = (k) => {
        if (range === 'day') {
          const d = new Date(day); d.setHours(k);
          const t = window.hemmaFmtDT(d, lang, { hour: 'numeric' });
          return k % 12 ? t.replace(/\s*[AaPp]\.?\s?[Mm]\.?$/, '') : t;
        }
        const d = new Date(start); d.setDate(d.getDate() + k);
        return range === 'week' ? window.hemmaFmtDT(d, lang, { weekday: 'short' }) : window.hemmaFmtDT(d, lang, { month: 'short', day: 'numeric' });
      };
      const target = () => devs[0].vals.map((_, i) => devs.map((d, k) => (E.sel === null || E.sel === k ? d.vals[i] : 0)));
      const scaleOf = (vals) => {
        const per = vals.map((r) => r.reduce((a, b) => a + b, 0)), tot = per.reduce((a, b) => a + b, 0), avg = tot / Math.max(1, past);
        const top = Math.max(0.01, ...per, avg);
        return { step: [0.025, 0.05, 0.075, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10, 15, 20, 25, 50, 100].find((x) => x * 4 >= top) || Math.ceil(top / 4), avg, per, tot };
      };
      const ease = (p) => 1 - Math.pow(1 - p, 3);
      // Drawn at its real width so the type is 12px whatever the card's size.
      const draw = (animate) => {
        const inner = Math.max(260, chartBox.clientWidth || 480), R = 34, W = inner - R, H = 200, Y = 6, slot = W / n, bw = slot * (n > 24 ? 0.6 : 0.62);
        const to = target(), from = E.cur && animate ? E.cur : to, s0 = scaleOf(from), s1 = scaleOf(to);
        const t0 = performance.now(), dur = 460;
        cancelAnimationFrame(E.raf);
        const frame = (t) => {
          const p = animate ? ease(Math.max(0, Math.min(1, (t - t0) / dur))) : 1;
          const vals = to.map((r, i) => r.map((v, k) => from[i][k] + (v - from[i][k]) * p));
          const step = s0.step + (s1.step - s0.step) * p, max = step * 4, avg = s0.avg + (s1.avg - s0.avg) * p;
          let svg = '<svg class="enc" viewBox="0 0 ' + inner + ' ' + (H + Y + 22) + '" width="100%">';
          for (let i = 0; i <= 4; i++) {
            const y = Y + H - (H * i) / 4;
            svg += '<line x1="0" x2="' + W + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(255,255,255,' + (i ? '.16' : '.28') + ')"' + (i ? ' stroke-dasharray="2 3"' : '') + '/>'
              + '<text x="' + (W + 8) + '" y="' + (y + 4).toFixed(1) + '" fill="rgba(235,235,245,.6)" font-size="12">' + (i ? String(+(s1.step * i).toFixed(3)) : '0') + '</text>';
          }
          marks.forEach((k) => {
            const x = range === 'week' ? k * slot + slot / 2 : k * slot;
            if (range !== 'week') svg += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + Y + '" y2="' + (Y + H) + '" stroke="rgba(255,255,255,.12)" stroke-dasharray="2 3"/>';
            svg += '<text x="' + (range === 'week' ? x : x + 3).toFixed(1) + '" y="' + (Y + H + 17) + '"' + (range === 'week' ? ' text-anchor="middle"' : '') + ' fill="rgba(235,235,245,.6)" font-size="12">' + esc(label(k)) + '</text>';
          });
          vals.forEach((r, i) => {
            let y = Y + H;
            const segs = r.map((v, k) => [v, k]).filter(([v]) => v > max * 0.002);
            segs.forEach(([v, k], j) => {
              const hh = (H * v) / max, x = i * slot + (slot - bw) / 2;
              y -= hh;
              if (j === segs.length - 1) {
                const rr = Math.min(3, hh, bw / 2);
                svg += '<path d="M' + x.toFixed(1) + ' ' + (y + hh).toFixed(1) + 'V' + (y + rr).toFixed(1) + 'Q' + x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x + rr).toFixed(1) + ' ' + y.toFixed(1)
                  + 'H' + (x + bw - rr).toFixed(1) + 'Q' + (x + bw).toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x + bw).toFixed(1) + ' ' + (y + rr).toFixed(1) + 'V' + (y + hh).toFixed(1) + 'Z" fill="' + devs[k].color + '"/>';
              } else svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hh.toFixed(1) + '" fill="' + devs[k].color + '"/>';
            });
          });
          if (s1.tot > 0) {
            const ay = Y + H - (H * avg) / max;
            const avgC = window.hemmaHarmonize ? window.hemmaHarmonize('#30D158') : '#30D158';
            svg += '<line x1="0" x2="' + W + '" y1="' + ay.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="' + avgC + '" stroke-width="1.5" stroke-dasharray="5 4"/>'
              + '<text x="' + (W - 4) + '" y="' + (ay - 6).toFixed(1) + '" text-anchor="end" fill="' + avgC + '" font-size="12" font-weight="600">' + esc(_hemmaT('nav.energy_avg', 'avg')) + '</text>';
          }
          svg += '<g class="tip" visibility="hidden"><line stroke="rgba(255,255,255,.4)"/><rect rx="9" height="36" fill="rgba(60,60,64,.96)"/><text class="t1" fill="rgba(235,235,245,.6)" font-size="11" font-weight="600"/><text class="t2" fill="#fff" font-size="14" font-weight="600"/></g></svg>';
          chartBox.innerHTML = svg;
          E.cur = vals; E.geo = { inner, W, H, Y, slot, max: s1.step * 4, per: s1.per };
          if (p < 1) E.raf = requestAnimationFrame(frame);
        };
        if (animate) E.raf = requestAnimationFrame(frame); else frame(t0);
      };
      const count = (to) => {
        const el = row.querySelector('.num'), from = E.shown || 0, t0 = performance.now();
        cancelAnimationFrame(E.nraf);
        const step = (t) => { const p = ease(Math.max(0, Math.min(1, (t - t0) / 460))); E.shown = from + (to - from) * p; el.textContent = num(E.shown); if (p < 1) E.nraf = requestAnimationFrame(step); };
        if (!from || Math.abs(to - from) < 0.005) { E.shown = to; el.textContent = num(to); } else E.nraf = requestAnimationFrame(step);
      };
      const paint = () => {
        const f = E.sel !== null;
        row.querySelectorAll('.cat-en').forEach((c) => c.classList.toggle('f', f));
        row.querySelectorAll('.lg, .dv').forEach((el) => el.classList.toggle('on', Number(el.dataset.k) === E.sel));
        row.querySelectorAll('.split i').forEach((el) => { el.style.opacity = !f || Number(el.dataset.k) === E.sel ? '1' : '0.3'; });
        const ttl = row.querySelector('.ttl');
        ttl.textContent = f ? devs[E.sel].name : _hemmaT('nav.energy_total', 'Total');
        ttl.style.color = f ? devs[E.sel].color : '';
        const topK = order[0], k = f ? E.sel : topK;
        row.querySelector('.fl').textContent = f ? devs[k].name : (sum > 0 ? _hemmaT('nav.energy_highest', 'Highest: {name}', { name: devs[k].name }) : '');
        row.querySelector('.fr').textContent = sum > 0 ? _hemmaT('nav.energy_share', '{n} of all use', { n: pct(devs[k].total) }) : '';
        count(f ? devs[E.sel].total : sum);
      };
      const pick = (k) => { E.sel = k === E.sel ? null : k; paint(); draw(true); };
      row.querySelectorAll('.lg, .dv, .split i').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (el._held) { el._held = false; return; } pick(Number(el.dataset.k)); }; });
      row.querySelector('.all').onclick = (e) => { e.stopPropagation(); pick(null); };
      // The Day / Week / Month thumb slides with a slight stretch, as the energy popup's does; the page redraws once it lands.
      const segEl = row.querySelector('.seg');
      const slide = (animate) => {
        const th = segEl.querySelector('.sth'), on = segEl.querySelector('button[aria-pressed="true"]');
        if (!th || !on || !on.offsetWidth) return;
        const toX = on.offsetLeft - 2, toW = on.offsetWidth, from = row._segPos;
        th.style.transform = 'translateX(' + toX + 'px)'; th.style.width = toW + 'px';
        row._segPos = { x: toX, w: toW };
        if (!animate || !from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        th.animate([{ transform: 'translateX(' + from.x + 'px)', width: from.w + 'px' }, { transform: 'translateX(' + toX + 'px)', width: toW + 'px' }], { duration: 340, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      };
      requestAnimationFrame(() => slide(false));
      if (window.ResizeObserver && !segEl._ro) { segEl._ro = new ResizeObserver(() => slide(false)); segEl._ro.observe(segEl); }
      row.querySelectorAll('.seg button').forEach((b) => { b.onclick = () => {
        if (b.dataset.r === (this._enRange || 'day')) return;
        this._enRange = b.dataset.r;
        row.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        slide(true);
        row._segUntil = performance.now() + 270;
        this._drawEnergy(row, devices);
      }; });
      // A long press (or a right click) on a device opens Home Assistant's own dialog for its sensor; a tap filters.
      const info = (k) => { const id = devs[k] && devs[k].id; if (id && st[id] && window.hemmaPopup) window.hemmaPopup.moreInfo(id); };
      row.querySelectorAll('.lg, .dv').forEach((el) => {
        let t = 0;
        const k = Number(el.dataset.k);
        el.addEventListener('pointerdown', (e) => { if (e.button) return; el._held = false; clearTimeout(t); t = setTimeout(() => { el._held = true; info(k); }, 500); });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((x) => el.addEventListener(x, () => clearTimeout(t)));
        el.addEventListener('contextmenu', (e) => { e.preventDefault(); clearTimeout(t); info(k); });
      });
      // A tap on a bar shows its amount over it, as Health and Screen Time do; a tap on the empty chart clears a filter.
      chartBox.addEventListener('pointerdown', (e) => {
        const svg = chartBox.querySelector('svg.enc'), tip = svg && svg.querySelector('.tip'), G = E.geo;
        if (!svg || !tip || !G) return;
        const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * (G.inner / r.width), k = Math.floor(x / G.slot);
        if (x > G.W || k < 0 || k >= n || !G.per[k]) { tip.setAttribute('visibility', 'hidden'); if (E.sel !== null) pick(null); return; }
        const cx = k * G.slot + G.slot / 2, ty = G.Y + G.H - (G.H * G.per[k]) / G.max;
        const when = range === 'day' ? (() => { const d = new Date(day); d.setHours(k); return window.hemmaFmtDT(d, lang, { hour: 'numeric' }); })()
          : (() => { const d = new Date(start); d.setDate(d.getDate() + k); return window.hemmaFmtDT(d, lang, { weekday: 'short', month: 'short', day: 'numeric' }); })();
        const t1 = tip.querySelector('.t1'), t2 = tip.querySelector('.t2'), bx = tip.querySelector('rect'), ln = tip.querySelector('line');
        t1.textContent = when.toUpperCase(); t2.textContent = num(G.per[k]) + ' kWh';
        const w = 104, left = Math.max(0, Math.min(G.W - w, cx - w / 2)), top = Math.max(-34, ty - 52);
        bx.setAttribute('x', left); bx.setAttribute('y', top); bx.setAttribute('width', w);
        t1.setAttribute('x', left + 10); t1.setAttribute('y', top + 14); t2.setAttribute('x', left + 10); t2.setAttribute('y', top + 30);
        ln.setAttribute('x1', cx); ln.setAttribute('x2', cx); ln.setAttribute('y1', top + 36); ln.setAttribute('y2', ty - 2);
        tip.setAttribute('visibility', 'visible');
      });
      paint();
      draw(!!(keep && E.cur));
      if (!row._enRO && window.ResizeObserver) {
        let w0 = 0;
        row._enRO = new ResizeObserver(() => { const w = row.clientWidth; if (Math.abs(w - w0) < 2) return; w0 = w; if (row._enRedraw) row._enRedraw(); });
        row._enRO.observe(row);
      }
      // Side by side, the list keeps to the chart card's height and scrolls when there are more devices than fit; stacked, each card takes its own height.
      const fitList = () => {
        const [a, b] = row.querySelectorAll('.cat-en');
        if (!a || !b) return;
        const keep = row.style.minHeight;
        row.style.minHeight = row.offsetHeight + 'px';
        b.style.height = '0px';
        a.style.alignSelf = 'start';
        const side = Math.abs(a.offsetTop - b.offsetTop) < 2, h = a.offsetHeight;
        a.style.alignSelf = '';
        b.style.height = side ? h + 'px' : '';
        row.style.minHeight = keep;
      };
      requestAnimationFrame(() => { fitList(); requestAnimationFrame(() => { row.style.minHeight = ''; }); });
      row._enRedraw = () => { draw(false); fitList(); };
      clearTimeout(this._energyTick);
      this._energyTick = setTimeout(() => { if (row.isConnected && this._cat === 'energy') this._drawEnergy(row, devices); }, 300000);
    }

    _closeCat(instant) {
      this.classList.remove('under');
      if (this._baseMode && !instant && this._catPage) {
        if (this._cat !== 'home') { this._catSwap = this._viaPush && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'pop' : 'return'; this._viaPush = false; this._toBase(); }
        return;
      }
      const els = this._catEls;
      if (!els) { this._cat = null; return; }
      this._catEls = null;
      if (this._bg) { this._bg.remove(); this._bg = null; }
      this._catPage = null;
      window._hemmaCatOpen = false;
      this._catCards = [];
      this._catHead = null;
      this._catWx = null;
      this._catChrome = null;
      this._cat = null;
      if (this._catFilterOff) { this._catFilterOff(); this._catFilterOff = null; }
      if (window._hemmaFilter) window._hemmaFilter.set('all');
      this._markSide();
      this._syncBack();
      this._catRoom = null;
      if (instant) { this._parkBadge(els); els.forEach((n) => n.remove()); this._glideEnd(); return; }
      // A page opened from a room stays over it until the next room has painted, so the old one never shows.
      if (this._catFrom !== 'home' && Date.now() - (this._fxNoSlideAt || 0) < 50) {
        this._glideEnd();
        els.forEach((n) => { n.style.pointerEvents = 'none'; });
        this._catDefer = els;
        clearTimeout(this._catDeferT);
        this._catDeferT = setTimeout(() => this._dropDeferred(), 1500);
        return;
      }
      // The badges come forward with the rest of the header (_fxPlay), not down from the page's row.
      this._glideEnd();
      els.forEach((n) => n.classList.remove('still', 'show'));
      // The badge card stays in the fading page: taken out now, its row collapses and the page jumps up.
      setTimeout(() => { this._parkBadge(els); els.forEach((n) => n.remove()); }, 320);
      // Leaving for another room waits for that room, so the depth plays on what you land on.
      if (Date.now() - (this._fxNoSlideAt || 0) < 50) {
        this._fxAwait = true;
        this._fxAwaitT = setTimeout(() => { if (this._fxAwait) this._fxPlay(); }, 1500);
      } else this._fxPlay();
    }

    // The badge row is one row in both places: the page's badges start over the dashboard's and rise into place.
    _badgeMap(root) {
      const MAP = { hemma_badge_climate_group: 'climate', hemma_badge_light_group: 'lights', hemma_badge_presence_group: 'presence',
        hemma_badge_presence: 'presence', hemma_badge_media_group: 'media', hemma_badge_security_group: 'security',
        hemma_badge_lock_group: 'security', hemma_badge_energy_group: 'energy' };
      const found = [];
      try { walkFind(root, 'button-card', found, 0); } catch (_) {}
      const out = new Map();
      found.forEach((el) => {
        for (const t of [].concat((el._config || {}).template || [])) {
          const k = MAP[t];
          if (!k || out.has(k)) continue;
          if (el.getBoundingClientRect().width) out.set(k, el);
        }
      });
      return out;
    }

    // Building the page's badge row takes most of a second, so it is built once, parked out of sight, and moved in.
    async _warmBadges() {
      if (this._warmBadge || this._warming) return;
      this._warming = true;
      const cfg = await this._mobileConfig();
      const helpers = await this._catHelpers();
      const head = this._catHeadCards(cfg);
      let el = null;
      if (helpers && head.badges) { try { el = helpers.createCardElement(JSON.parse(JSON.stringify(head.badges))); } catch (_) {} }
      if (!el || !this.isConnected) { this._warming = false; return; }
      el.classList.add('cat-badgecard');
      const hold = document.createElement('div');
      hold.className = 'cat-warm';
      hold.appendChild(el);
      this.shadowRoot.appendChild(hold);
      this._warmHold = hold;
      this._warmBadge = el;
      const h = this._hass && window._hemmaFilter ? window._hemmaFilter.apply(this._hass) : this._hass;
      if (h) { try { el.hass = h; } catch (_) {} }
    }

    // Only from the page being removed: a page opened meanwhile has already taken the card.
    _parkBadge(from) {
      const el = this._warmBadge, hold = this._warmHold;
      if (!el || !hold || el.parentNode === hold) return;
      if (from && !from.some((n) => n.contains(el))) return;
      hold.appendChild(el);
    }

    // The budget ends 16px above whatever sits under the column, so a long stack shrinks instead of overlapping it.
    _fitNP() {
      const card = this._heroCardFor(this._activeIdx);
      const np = card && card.querySelector('#now_playing');
      if (!np) return;
      const found = [];
      try { walkFind(np, 'button-card', found, 0); } catch (_) {}
      const tpl = (el) => [].concat((el._config || {}).template || []);
      const host = found.find((el) => tpl(el).indexOf('hemma_now_playing') >= 0);
      const tile = found.find((el) => tpl(el).indexOf('hemma_now_playing_primary') >= 0 && el.getBoundingClientRect().height);
      if (!host || !tile) return;
      const col = tile.getBoundingClientRect();
      const under = [];
      ['#temperature', '#name'].forEach((sel) => { const e = card.querySelector(sel); if (e) under.push(e); });
      const row = card.querySelector('#badges');
      if (row) this._badgeMap(row).forEach((b) => under.push(b));
      try { const rows = []; walkFind(this._viewHost() || document, 'hemma-smart-row', rows, 0); rows.forEach((r) => under.push(r)); } catch (_) {}
      let floor = Infinity;
      under.forEach((e) => {
        const r = e.getBoundingClientRect();
        if (r.height && r.right > col.left - 8 && r.left < col.right && r.top > col.top) floor = Math.min(floor, r.top);
      });
      const budget = Number.isFinite(floor) ? Math.max(120, Math.round(floor - col.top - 16)) : null;
      if (host._npBudget === budget) return;
      host._npBudget = budget;
      if (budget == null) host.style.removeProperty('--np-stack-budget');
      else host.style.setProperty('--np-stack-budget', budget + 'px');
    }

    _heroBadgeRow() {
      const card = this._heroCardFor(this._activeIdx);
      return (card && card.querySelector('#badges')) || null;
    }

    // The room card's badge sizes, so the row glides into a page unchanged.
    _applyBadgeVars(pills) {
      (this._badgeVars || []).forEach(([n, v]) => pills.style.setProperty(n, v));
      if (!this._baseMode) return;
      // The gap between badges only: --badge-col-gap-current is the icon-to-text gap inside each one.
      pills.style.setProperty('--badge-gap-current', '11px');
      if (!(this._badgeVars || []).some(([n]) => n === '--badge-col-gap-current')) pills.style.removeProperty('--badge-col-gap-current');
      // layout-card gives every badge 4px either side as well.
      pills.style.setProperty('--masonry-view-card-margin', '4px 0 8px');
      // Plain px: Safari drops calc(clamp() * k), which is how the room card's own sizes are written.
      if (this._compact()) [['--badge-padding-current', '3px 12px 3px 7px'], ['--badge-min-height-current', '44px'],
        ['--badge-icon-size-current', '24px'], ['--badge-font-size-current', '13px'], ['--badge-btn-size-current', '18px']]
        .forEach(([n, v]) => pills.style.setProperty(n, v));
    }

    _compact() {
      return !!this._baseMode && this._variant !== 'tablet';
    }

    _readBadgeVars(row) {
      if (!row) return;
      const cs = getComputedStyle(row);
      const vars = ['--badge-gap-current', '--badge-col-gap-current', '--badge-padding-current', '--badge-min-height-current',
        '--badge-icon-size-current', '--badge-font-size-current', '--badge-btn-size-current']
        .map((n) => [n, cs.getPropertyValue(n).trim()]).filter(([, v]) => v);
      if (vars.length) this._badgeVars = vars;
    }

    _glideStart() {
      const row = this._heroBadgeRow();
      this._glideFrom = null;
      this._glideRow = row;
      if (!row) return;
      this._readBadgeVars(row);
      // Where the dashboard's row starts; the page's row starts there and rises with everything else.
      const r = row.getBoundingClientRect();
      this._glideFrom = { top: r.top, left: r.left };
      // Held in place and in view until the page's row takes over; the depth hold would otherwise hide it.
      row.style.visibility = 'visible';
      row.style.transform = 'none';
    }

    // The page's row moves as one container, so it needs nothing inside it measured or even drawn yet.
    _glideUp(card, pills) {
      const from = this._glideFrom;
      this._glideFrom = null;
      const row = this._glideRow;
      requestAnimationFrame(() => {
        if (!pills.isConnected) return;
        pills.style.visibility = '';
        if (from && pills.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const to = card.getBoundingClientRect();
          const inset = parseFloat(getComputedStyle(pills).getPropertyValue('--hemma-rail-left')) || 0;
          pills.animate([{ transform: 'translate(' + (from.left - to.left - inset) + 'px, ' + (from.top - to.top) + 'px)' }, { transform: 'none' }],
            { duration: 550, easing: FX_SPRING });
        }
        if (row) row.style.visibility = 'hidden';
      });
    }

    _glideEnd() {
      const row = this._glideRow;
      this._glideRow = null;
      this._glideFrom = null;
      if (row) { row.style.removeProperty('visibility'); row.style.removeProperty('transform'); }
    }

    // The view carries only a static start state, so a room HA builds mid-animation paints in place.
    _fxTargets() {
      const out = [];
      const card = this._heroCardFor(this._activeIdx);
      if (card) card.querySelectorAll('#name, #temperature, [id^="badges"], #now_playing').forEach((el) => { if (el !== this._glideRow) out.push(el); });
      const rows = [];
      try { walkFind(this._viewHost() || document, 'hemma-smart-row', rows, 0); } catch (_) {}
      rows.forEach((r) => { if (r.isConnected && r.getBoundingClientRect().width) out.push(r); });
      return { card, els: out, rows: rows.length };
    }

    _fxHold(xf) {
      const host = this._viewHost();
      if (!host) return;
      host.style.setProperty('--hemma-fx-xf', xf);
      host.style.setProperty('--hemma-fx-vis', 'hidden');
    }

    _fxRelease() {
      cancelAnimationFrame(this._fxRaf);
      clearTimeout(this._fxAwaitT);
      this._fxAwait = false;
      const host = this._viewHost();
      if (!host) return;
      host.style.removeProperty('--hemma-fx-xf');
      host.style.removeProperty('--hemma-fx-vis');
    }

    _fxStop() {
      (this._fxAnims || []).forEach((a) => { try { a.cancel(); } catch (_) {} });
      this._fxAnims = [];
    }

    _slideIn() {
      const dir = this._slideDir;
      this._slideDir = 0;
      if (!dir) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (this._baseMode) this._baseDir = dir;
    }

    // The photo a room's card will draw (hemma_room's --hero-img), worked out before HA has built that card.
    _photoFor(idx) {
      const el = this._els[idx];
      const map = this._roomPhotos;
      if (!el || !map || !el.route.url) return null;
      const v = map[normalize(el.route.url).split('/').pop()];
      if (!v) return null;
      const t = this._hass && this._hass.themes;
      const dark = t && typeof t.darkMode === 'boolean' ? t.darkMode : window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (v.hv && !this.classList.contains('hvp')) return { url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'/%3E", pos: 'center center' };
      const base = v.image || 'default';
      const u = '/Hemma/hemma_assets/' + (v.hv ? 'rooms-even/' : 'rooms/') + (dark ? (v.night || base + '-night') : base) + '.jpg';
      return { url: window.hemmaPhotoUrl ? window.hemmaPhotoUrl(u) : u, pos: v.pos || 'center center' };
    }

    // How the room card draws its photo behind the page, read off the card itself, so a layer built from it is drawn the same way by the same browser.
    _photoRecipe() {
      const card = this._heroCardFor(this._shownIdx) || this._heroCardFor(this._activeIdx);
      if (card && card.isConnected) {
        const r = card.getBoundingClientRect(), a = getComputedStyle(card, '::after'), d = getComputedStyle(card, '::before');
        if (r.width && /url\(/.test(a.backgroundImage)) {
          const pick = (cs, keys) => Object.fromEntries(keys.map((k) => [k, cs[k]]));
          this._bgRecipe = {
            left: r.left, top: r.top, width: r.width, height: r.height, radius: getComputedStyle(card).borderRadius,
            after: pick(a, ['backgroundImage', 'backgroundSize', 'backgroundRepeat', 'backgroundPosition', 'filter', 'transform', 'transformOrigin']),
            // Whichever room's card it was read from, the photo itself is swapped for the room asked for (_photoBuild).
            grain: d.backgroundImage && d.backgroundImage !== 'none' ? pick(d, ['backgroundImage', 'backgroundSize', 'backgroundRepeat', 'backgroundPosition', 'opacity', 'mixBlendMode']) : null,
          };
          this._bgRecipe.after.backgroundImage = this._bgRecipe.after.backgroundImage.replace(/url\([^)]*\)/g, 'url()');
          // Minimal's wash follows the cover, so it is kept as var() here; the computed value would freeze it.
          const hero = card.style.getPropertyValue('--hero-img');
          let dep = 0, cut = -1;
          for (let i = 0, b = this._bgRecipe.after.backgroundImage; i < b.length; i++) { if (b[i] === '(') dep++; else if (b[i] === ')') dep--; else if (b[i] === ',' && !dep) { cut = i; break; } }
          this._bgRecipe.live = cut > 0 && /var\(--hv-photo-wash\)/.test(hero) ? this._bgRecipe.after.backgroundImage.slice(0, cut) + ', ' + hero.replace(/url\([^)]*\)/g, 'url()') : null;
        }
      }
      return this._bgRecipe || null;
    }

    // A room photo built as the card builds it: the photo layer (its tint, blur and zoom) with the card's grain blended over it, and nothing else.
    _photoBuild(idx, at) {
      const rc = this._photoRecipe(), ph = this._photoFor(idx);
      if (!rc || !ph) return null;
      const box = document.createElement('div');
      box.className = 'cat-pbox';
      Object.assign(box.style, { position: 'absolute', left: (rc.left - (at ? at.left : 0)) + 'px', top: (rc.top - (at ? at.top : 0)) + 'px', width: rc.width + 'px', height: rc.height + 'px',
        borderRadius: rc.radius, overflow: 'hidden', isolation: 'isolate', pointerEvents: 'none' });
      const img = box.appendChild(document.createElement('div'));
      Object.assign(img.style, rc.after, { position: 'absolute', inset: '0' });
      img.style.backgroundImage = (rc.live || rc.after.backgroundImage).replace(/url\([^)]*\)/g, 'url("' + ph.url + '")');
      img.style.backgroundPosition = rc.after.backgroundPosition.split(',').map((p, i) => (i ? ph.pos : p)).join(',');
      if (rc.grain) { const g = box.appendChild(document.createElement('div')); Object.assign(g.style, rc.grain, { position: 'absolute', inset: '0' }); }
      box._key = [ph.url, ph.pos, JSON.stringify(rc).replace(/-?\d+\.\d+/g, (n) => (+n).toFixed(2))].join('|');
      box._url = ph.url;
      return box;
    }

    // Overview draws the room photo itself and keeps it: pages slide over it bringing their own, and nothing is swapped behind them when they land.
    _bgSync(fade) {
      const R = this.shadowRoot, els = this._catEls;
      if (!this._baseMode || !els || !els[0].isConnected || (this.classList.contains('hv') && !this.classList.contains('hvp'))) { if (this._bg) { this._bg.remove(); this._bg = null; } return; }
      if (this._slideLive) return;
      const box = this._photoBuild(this._activeIdx);
      clearTimeout(this._bgRetryT);
      // The room's card can arrive after the page: the photo is built from it, so it waits for it.
      if (!box) { if ((this._bgTries = (this._bgTries || 0) + 1) < 40) this._bgRetryT = setTimeout(() => this._bgSync(fade), 150); return; }
      this._bgTries = 0;
      if (this._bg && this._bg.isConnected && this._bg._key === box._key) return;
      // Same photo, new geometry: a fresh layer re-decodes and re-blurs it, and WebKit shows a blank frame meanwhile.
      const cur = this._bg && this._bg.isConnected && this._bg.firstChild;
      if (cur && cur._url === box._url && cur.children.length === box.children.length) {
        cur.style.cssText = box.style.cssText;
        [...box.children].forEach((c, i) => { cur.children[i].style.cssText = c.style.cssText; });
        cur._key = box._key; this._bg._key = box._key;
        return;
      }
      const host = document.createElement('div');
      host.className = 'cat-photo';
      host.appendChild(box);
      host._key = box._key;
      R.insertBefore(host, els[0]);
      const old = this._bg;
      this._bg = host;
      if (!old) return;
      if (!fade || !host.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const pic = new Image(); pic.src = box._url;
        const drop = () => requestAnimationFrame(() => requestAnimationFrame(() => old.remove()));
        (pic.decode ? pic.decode() : Promise.resolve()).then(drop, drop);
        return;
      }
      host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }).finished.then(() => old.remove(), () => old.remove());
    }

    // WebKit (iPad HA app) can come back with the photo's tiles past 1024px never repainted; a new layer has no stale tiles to keep.
    _bgRenew() {
      const old = this._bg;
      if (!old || !old.isConnected || this._slideLive) return;
      this._bg = null;
      this._bgSync();
      if (!this._bg || this._bg === old) { if (!this._bg) this._bg = old; return; }
      const url = this._bg.firstChild && this._bg.firstChild._url, im = new Image();
      if (url) im.src = url;
      const drop = () => requestAnimationFrame(() => requestAnimationFrame(() => old.remove()));
      (url && im.decode ? im.decode() : Promise.resolve()).then(drop, drop);
    }

    // HA's switch to the room's view is the heaviest step; run on the tap, it held the first frame for a quarter second.
    _baseGo(idx, to) {
      const prev = this._activeIdx;
      const fromCat = !!this._cat && this._cat !== 'home';
      // Overview navigation: into a room is a push, back to Home a pop, from a title, the sidebar or a tab alike.
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const cross = !fromCat && prev >= 0 && (prev === 0) !== (idx === 0);
      const titled = this._pushNext;
      const push = !calm && (titled || (cross && idx !== 0));
      const pop = !calm && !push && (this._popNext || (cross && idx === 0));
      this._pushNext = false;
      this._popNext = false;
      this._roomViaPush = push && titled ? idx : null;
      if (push) this._catSwap = 'push';
      else if (pop) this._catSwap = 'pop';
      else if (fromCat) this._catSwap = 'return';
      if (!push && !pop) requestAnimationFrame(() => this._bgSync(true));
      this._els.forEach((el, i) => el.btn.classList.toggle('active', i === idx));
      this._activeIdx = idx;
      if (this._variant === 'tablet') { this._fold(); this._placeIndicator(); }
      if (this._sideOpen) this._markSide();
      this._earlyIdx = idx;
      clearTimeout(this._navT);
      const token = this._navTok = {};
      const nav = () => { if (this._navTok === token) { this._navTok = null; navigate(to); } };
      if (push || pop) {
        this._swapSettle();
        this._holdPane();
        // The back button comes and goes with the title, on the slide's first frame.
        this._backHold = performance.now() + 2000;
        setTimeout(() => { if (this._backHold && performance.now() >= this._backHold) { this._backHold = 0; this._syncBack(); } }, 2050);
        this._afterPush = nav;
        this._navT = setTimeout(nav, 1800);
        this._toBase();
        return;
      }
      this._toBase();
      this._navT = setTimeout(nav, 120);
    }

    // Overview's page changes the frame the room's own card appears, so the photo and the page change together.
    _baseSwap(idx) {
      cancelAnimationFrame(this._baseRaf);
      const dir = this._baseDir || 0;
      this._baseDir = 0;
      const t0 = performance.now();
      const early = this._earlyIdx === idx;
      this._earlyIdx = null;
      const tick = () => {
        if (this._activeIdx !== idx || !this._baseMode) return;
        if (!this._heroCardFor(idx) && performance.now() - t0 < 600) { this._baseRaf = requestAnimationFrame(tick); return; }
        this._bgSync(true);
        // Moved already (_baseGo): only the photo was waiting for HA.
        if (early) { this._bgSync(); return; }
        // A room change from outside Overview's own controls (the browser's back, a link) pushes and pops the same way.
        if (dir && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this._catSwap = dir > 0 ? 'push' : 'pop'; this._popFrom = this._prevShown; }
        this._toBase();
      };
      tick();
    }

    // The scene chips' ha-icons fetch their paths after the chips draw; shown before that, the row comes up without them.
    _sceneIconsDrawn(page) {
      const row = page.querySelector('.cat-scenes');
      if (!row || !row.shadowRoot) return !row;
      const icons = [];
      const walk = (r) => r.querySelectorAll('*').forEach((e) => { if (e.tagName === 'HA-ICON') icons.push(e); else if (e.shadowRoot) walk(e.shadowRoot); });
      walk(row.shadowRoot);
      return icons.every((i) => {
        const svg = i.shadowRoot && i.shadowRoot.querySelector('ha-svg-icon');
        const path = svg && svg.shadowRoot && svg.shadowRoot.querySelector('path');
        return !!(path && path.getAttribute('d'));
      });
    }

    _paneReady(p) {
      const shown = (el) => { const c = el.shadowRoot && el.shadowRoot.querySelector('ha-card'); return !!c && (c._hemmaShown || (c._hemmaShown = getComputedStyle(c).visibility !== 'hidden')); };
      return [...p.querySelectorAll('.cat-grid')].every((g) => [...g.children].every((el) => el.hidden || shown(el))) && this._iconsDrawn(p);
    }

    // A page opened with nothing before it is built hidden and shown once its tiles are drawn, so it never shows unpacked.
    _revealWhenReady(pane) {
      const t0 = performance.now();
      const step = () => {
        if (this._pane !== pane || !pane.isConnected) return;
        if (!this._paneReady(pane) && performance.now() - t0 < 600) { requestAnimationFrame(step); return; }
        pane.hidden = false;
        this._sortSig = null;
        this._sortSoon('fill');
      };
      step();
    }

    _iconsDrawn(root) {
      const icons = [];
      const walk = (r, d) => { if (d > 4) return; r.querySelectorAll('*').forEach((e) => { if (e.tagName === 'HA-ICON') icons.push(e); else if (e.shadowRoot) walk(e.shadowRoot, d + 1); }); };
      const imgs = [];
      const walk2 = (r, d) => { if (d > 4) return; r.querySelectorAll('*').forEach((e) => { if (e.tagName === 'IMG' && e.getAttribute('src')) imgs.push(e); else if (e.shadowRoot) walk2(e.shadowRoot, d + 1); }); };
      root.querySelectorAll('.cat-grid > *').forEach((el) => { if (!el.hidden && el.shadowRoot) { walk(el.shadowRoot, 0); walk2(el.shadowRoot, 0); } });
      // An icon image not yet decoded paints as an empty circle for a frame or two.
      if (!imgs.every((im) => { if (!im._hemmaDec && im.decode) { im._hemmaDec = 1; im.decode().then(() => { im._hemmaDec = 2; }, () => { im._hemmaDec = 2; }); } return im.complete && im.naturalWidth > 0; })) return false;
      return icons.every((i) => {
        if (!i.icon) return true;
        const svg = i.shadowRoot && i.shadowRoot.querySelector('ha-svg-icon');
        const path = svg && svg.shadowRoot && svg.shadowRoot.querySelector('path');
        return !!(path && path.getAttribute('d'));
      });
    }

    // The pane on show, not every unhidden one: mid-swap the outgoing pane is unhidden too, to animate out.
    _pageDrawn(page) {
      const pane = this._pane && page.contains(this._pane) ? this._pane : null;
      // A card's ha-card exists a few frames before its first styles let it show.
      const shown = (el) => {
        const c = el.shadowRoot && el.shadowRoot.querySelector('ha-card');
        if (!c) return false;
        if (c._hemmaShown) return true;
        return (c._hemmaShown = getComputedStyle(c).visibility !== 'hidden');
      };
      return [...(pane ? pane.querySelectorAll('.cat-grid') : [])].every((g) => [...g.children].every((el) => el.hidden || shown(el)));
    }

    // It starts with the page's own fill, so the photo and the cards change in the same frame.
    _slidePage(dir) {
      const page = this._catPage;
      const inner = page && page.querySelector('.cat-in');
      if (!inner) return;
      (this._slideAnims || []).forEach((a) => { try { a.cancel(); } catch (_) {} });
      this._slideAnims = [];
      clearTimeout(this._slideT);
      const token = this._slideTok = {};
      inner.style.opacity = '0';
      const go = () => {
        if (this._slideTok !== token) return;
        this._slideTok = null;
        this._afterFill = null;
        clearTimeout(this._slideT);
        if (this._sortSig == null) this._sortSoon('fill');
        inner.style.removeProperty('opacity');
        if (this._catPage !== page) return;
        this._slideUntil = performance.now() + 660;
        // An even ease-out: the frames right after a room change are the slow ones, and a front-loaded curve jumps.
        const ease = 'cubic-bezier(0.33, 1, 0.68, 1)';
        const move = (el, d, fade) => {
          if (!el.animate || !el.getClientRects().length) return;
          this._slideAnims.push(el.animate([{ translate: dir * d + 'px 0px' }, { translate: '0px 0px' }], { duration: 640, easing: ease }));
          if (fade) this._slideAnims.push(el.animate([{ opacity: 0, offset: 0 }], { duration: 320, easing: 'ease-out' }));
        };
        inner.querySelectorAll(':scope > h1, :scope > .cat-wx').forEach((el) => move(el, 32, true));
        inner.querySelectorAll(':scope > .cat-pills, :scope > .cat-chipcard').forEach((el) => move(el, 32, false));
        inner.querySelectorAll(':scope > .cat-body > .cat-pane:not([hidden]) > *').forEach((el) => move(el, 70, false));
        const after = this._afterSlide;
        this._afterSlide = null;
        if (after) Promise.all(this._slideAnims.map((a) => a.finished)).then(after, after);
      };
      // A room built before is back at once; a new one waits until its cards have drawn, so none appear mid-slide.
      this._afterFill = () => {
        const t0 = performance.now();
        const wait = () => {
          if (this._slideTok !== token) return;
          if (!this._pageDrawn(page) && performance.now() - t0 < 600) { requestAnimationFrame(wait); return; }
          go();
        };
        wait();
      };
      this._slideT = setTimeout(go, 900);
    }

    // Two-row bands that never leave a hole before a later tile; a band with large tiles is only as wide as it fills.
    _packGrid(g, list, w0) {
      // Layout width, not the drawn one: a page coming back from a filter is still scaled down by its entrance.
      const w = (w0 != null ? w0 : g.offsetWidth) + (this._packDW || 0);
      if (!w) return;
      // A rotation can settle after the resize handler has looked, so the grid re-lays itself out whenever its own width moves.
      g._packedW = g.offsetWidth;
      if (!g._packRO && window.ResizeObserver) {
        g._packRO = new ResizeObserver(() => { const nw = g.offsetWidth; if (nw && Math.abs(nw - (g._packedW || 0)) > 20 && performance.now() > (this._slideUntil || 0) && !this._sideAnim) { this._sortSig = null; this._sortSoon('fill'); } });
        g._packRO.observe(g);
      }
      const pane = g.closest('.cat-pane');
      if (pane) pane._hemmaPackW = w;
      const hc = document.documentElement.classList, tw = window.matchMedia('(hover: hover) and (pointer: fine)').matches ? (hc.contains('hemma-tw-xwide') ? 1.3 : hc.contains('hemma-tw-wide') ? 1.15 : 1) : 1;
      const cols = Math.max(1, Math.floor((w + 10) / ((this.classList.contains('hv') ? 230 : this._compact() ? 175 : 200) * tw)));
      g.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
      if (pane) pane.style.setProperty('--cat-two-tiles', (2 * (w - 10 * (cols - 1)) / cols + 10).toFixed(2) + 'px');
      const big = (el) => el.dataset.hemmaSize === 'large';
      const all = list || [...g.children];
      all.forEach((el) => { el.style.gridColumn = ''; el.style.gridRow = ''; el.style.order = ''; });
      const left = all.filter((el) => !el.hidden);
      let row = 1;
      while (left.length) {
        const band = [];
        let cells = 0;
        left.forEach((el) => { const n = big(el) ? 2 : 1; if (cells + n <= 2 * cols) { band.push(el); cells += n; } });
        if (!band.length) band.push(left[0]);
        band.forEach((el) => left.splice(left.indexOf(el), 1));
        const bigs = band.filter(big).length;
        if (!bigs) {
          band.forEach((el, i) => { el.style.gridColumn = String((i % cols) + 1); el.style.gridRow = String(row + Math.floor(i / cols)); });
          row += Math.ceil(band.length / cols);
          continue;
        }
        // A band that fits one row stays one row, large tiles first; a wider one pairs smalls under each other.
        const fits = band.length <= cols;
        let top = (fits ? band.length : Math.min(cols, bigs + Math.ceil((band.length - bigs) / 2))) - bigs;
        const row1 = [], row2 = [];
        (fits ? band.filter(big).concat(band.filter((el) => !big(el))) : band).forEach((el) => { if (big(el)) row1.push(el); else if (top > 0) { row1.push(el); top--; } else row2.push(el); });
        row1.forEach((el, c) => { el.style.gridColumn = String(c + 1); el.style.gridRow = big(el) ? row + ' / span 2' : String(row); });
        const under = row1.map((el, c) => (big(el) ? -1 : c)).filter((c) => c >= 0);
        row2.forEach((el, k) => { el.style.gridColumn = String(under[k] + 1); el.style.gridRow = String(row + 1); });
        row += 2;
      }
    }

    // Moved a moment after the change, never mid-tap.
    _sortSoon(now) {
      const page = this._catPage;
      if (!page) return;
      // Reading every tile's style mid-slide costs frames; the sort catches up once the page has landed.
      if (now !== 'fill' && performance.now() < (this._slideUntil || 0)) {
        clearTimeout(this._sortLateT);
        this._sortLateT = setTimeout(() => this._sortSoon(), this._slideUntil - performance.now() + 20);
        return;
      }
      // Only the pane on show, by its own rule: the outgoing one is unhidden mid-swap and was scrambled for the next visit.
      const pane = this._pane;
      if (!pane || !page.contains(pane)) return;
      const sorted = !!pane._hemmaSorted;
      const active = (el) => this._tileActive(el);
      const grids = [...pane.querySelectorAll('.cat-grid')];
      // Sorted before the cards draw, every tile reads as off, so the first sort waits for them and never animates.
      const drawn = this._pageDrawn(page);
      if (!drawn) {
        clearTimeout(this._sortWaitT);
        if (Date.now() - (this._sortWaitAt || (this._sortWaitAt = Date.now())) < 600) {
          this._sortWaitT = setTimeout(() => this._sortSoon(now), 60);
          return;
        }
      }
      this._sortWaitAt = 0;
      const sig = grids.map((g) => [...g.children].map((el) => (el.hidden ? 'h' : sorted && active(el) ? 1 : 0)).join('')).join('|')
        + '@' + Math.round(page.getBoundingClientRect().width);
      if (sig === this._sortSig) return;
      const first = this._sortSig == null;
      this._sortSig = sig;
      clearTimeout(this._sortT);
      const run = (quiet) => {
        if (this._catPage !== page || this._pane !== pane) return;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || first || quiet === true;
        grids.forEach((g) => {
          this._watchShowWhen(g, pane);
          const kids = [...g.children];
          const before = still ? null : new Map(kids.map((el) => [el, el.getBoundingClientRect()]));
          this._packGrid(g, sorted ? kids.filter(active).concat(kids.filter((el) => !active(el))) : kids);
          if (!before) return;
          kids.forEach((el) => {
            const a = before.get(el), b = el.getBoundingClientRect();
            const dx = a.left - b.left, dy = a.top - b.top;
            if ((dx || dy) && el.animate) el.animate([{ transform: 'translate(' + dx + 'px, ' + dy + 'px)' }, { transform: 'none' }],
              { duration: 420, easing: FX_SPRING });
          });
        });
      };
      // A tile that shows only while active (Plex, Updates) appears a moment after the page: in place, not moved later.
      const fresh = Date.now() - (this._sortFilledAt || 0) < 4000;
      if (first || now || !sorted || fresh) run(fresh);
      else this._sortT = setTimeout(run, 2500);
    }

    // Re-sorted in the same task, before paint, so a show_when tile first appears among the active tiles.
    _watchShowWhen(g, pane) {
      if (g._hemmaShowMO || !window.MutationObserver) return;
      g._hemmaShowMO = new MutationObserver(() => {
        if (this._pane !== pane || !g.isConnected) return;
        const kids = [...g.children];
        const active = (el) => this._tileActive(el);
        this._packGrid(g, pane._hemmaSorted ? kids.filter(active).concat(kids.filter((el) => !active(el))) : kids);
      });
      g._hemmaShowMO.observe(g, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    }

    _tileActive(el) {
      if (el.hidden) return false;
      // Shown at all means active, even before its card has drawn the active look.
      if (((el._config || {}).variables || {}).show_when === 'active') return true;
      const ha = el.shadowRoot && el.shadowRoot.querySelector('ha-card');
      if (!ha) return false;
      const v = ha.style.getPropertyValue('--hemma-active-overlay-opacity').trim()
        || getComputedStyle(ha).getPropertyValue('--hemma-active-overlay-opacity').trim();
      return v === '1';
    }

    // The page glides to its new edge, so its columns are counted for where it lands, as the sidebar starts to move.
    _packFor(left) {
      const page = this._catPage;
      if (!page || this._sortSig == null) return;
      const pane = this._pane;
      if (!pane || !page.contains(pane)) return;
      this._packDW = Math.round(page.getBoundingClientRect().left - left);
      const sorted = !!pane._hemmaSorted;
      // Every tile is read before any grid is written, or each grid's write forces the next read to restyle the page.
      const plans = [...pane.querySelectorAll('.cat-grid')].map((g) => {
        const kids = [...g.children];
        const on = sorted ? new Set(kids.filter((el) => this._tileActive(el))) : null;
        return [g, on ? [...on].concat(kids.filter((el) => !on.has(el))) : kids, g.offsetWidth];
      });
      plans.forEach(([g, list, w]) => this._packGrid(g, list, w));
      this._packDW = 0;
      this._sortSig = null;
    }

    // Every room's photo, fetched once, so a room change never waits on one.
    async _preloadPhotos() {
      if (this._photosAsked || !this._hass) return;
      this._photosAsked = true;
      const seg = String(__loc.pathname.split('/')[1] || '');
      let cfg = null;
      try { cfg = await this._hass.callWS({ type: 'lovelace/config', url_path: seg }); } catch (_) { return; }
      const urls = new Set();
      const rooms = this._roomPhotos = {};
      let view = null;
      const walk = (c) => {
        if (!c || typeof c !== 'object') return;
        if ([].concat(c.template || []).indexOf('hemma_room') >= 0) {
          const v = c.variables || {};
          if (view != null && !rooms[view]) rooms[view] = { image: v.image, night: v.image_night, pos: v.image_position, bg: v.hemma_bg_color, hv: v.hemma_style === 'homeview', hvc: v.hemma_hv_color };
          const base = v.image || 'default';
          urls.add('/Hemma/hemma_assets/rooms/' + base + '.jpg');
          urls.add('/Hemma/hemma_assets/rooms/' + (v.image_night || base + '-night') + '.jpg');
          if ((window.innerWidth || 0) >= 768 && (window.innerHeight || 0) > 500) {
            const hv = v.hemma_style === 'homeview', soft = '/Hemma/hemma_assets/' + (hv ? 'rooms-soft/' : 'rooms-glass/'), q = hv ? '?v=3' : '?v=5';
            urls.add(soft + base + '.jpg' + q);
            urls.add(soft + (v.image_night || base + '-night') + '.jpg' + q);
            if (hv) { urls.add('/Hemma/hemma_assets/rooms-even/' + base + '.jpg'); urls.add('/Hemma/hemma_assets/rooms-even/' + (v.image_night || base + '-night') + '.jpg'); }
          }
        }
        (c.cards || []).forEach(walk);
        if (c.card) walk(c.card);
      };
      ((cfg && cfg.views) || []).forEach((v, i) => { view = String(v.path || i); (v.cards || []).forEach(walk); });
      this._photos = [...urls].map((u) => { const i = new Image(); i.src = window.hemmaPhotoUrl ? window.hemmaPhotoUrl(u) : u; if (i.decode) i.decode().catch(() => {}); return i; });
    }

    _dropDeferred() {
      clearTimeout(this._catDeferT);
      cancelAnimationFrame(this._catDeferRaf);
      const els = this._catDefer;
      this._catDefer = null;
      if (els) { this._parkBadge(els); els.forEach((n) => n.remove()); }
      if (!this._cat) this._fxRelease();
    }

    _dropDeferredWhenPainted() {
      const tick = () => {
        if (!this._catDefer) return;
        if (this._heroCardFor(this._activeIdx)) { this._dropDeferred(); return; }
        this._catDeferRaf = requestAnimationFrame(tick);
      };
      tick();
    }

    _fxOut() {
      this._fxStop();
      cancelAnimationFrame(this._fxRaf);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this._fxHold('none'); return; }
      const xf = 'translateY(20px) scale(0.93)';
      const anims = [];
      this._fxTargets().els.forEach((el) => {
        if (!el.animate) return;
        if (FX_TEXT(el)) anims.push(el.animate([{ opacity: 0 }], { duration: 300, easing: FX_EASE, fill: 'forwards' }));
        anims.push(el.animate([{ transform: xf }], { duration: 420, easing: FX_EASE, fill: 'forwards' }));
      });
      this._fxAnims = anims;
      const settle = () => { if (this._fxAnims !== anims || !this._cat) return; this._fxHold(xf); this._fxStop(); };
      if (!anims.length) settle();
      else Promise.all(anims.map((a) => a.finished)).then(settle, () => {});
    }

    _fxPlay() {
      this._fxStop();
      cancelAnimationFrame(this._fxRaf);
      clearTimeout(this._fxAwaitT);
      this._fxAwait = false;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this._fxRelease(); return; }
      const from = 'translateY(20px) scale(0.93)';
      this._fxHold(from);
      const start = performance.now();
      const go = () => {
        const t = this._fxTargets();
        const waited = performance.now() - start;
        // Rows can land a frame or two after the hero card; starting without them would leave them to pop in.
        if ((!t.card || (!t.rows && waited < 400)) && waited < 2000) { this._fxRaf = requestAnimationFrame(go); return; }
        const anims = [];
        t.els.forEach((el) => {
          if (!el.animate) return;
          if (FX_TEXT(el)) anims.push(el.animate([{ opacity: 0, offset: 0 }], { duration: 500, easing: FX_EASE }));
          anims.push(el.animate([{ transform: from, offset: 0 }], { duration: 620, easing: FX_SPRING }));
        });
        this._fxAnims = anims;
        this._fxRelease();
      };
      this._fxRaf = requestAnimationFrame(go);
    }

    // Pages start where the dashboard does, so Home Assistant's own docked sidebar stays reachable.
    _syncCatLeft() {
      const vh = this._viewHost();
      const left = vh ? Math.max(0, Math.round(vh.getBoundingClientRect().left)) : 0;
      if (left === this._catLeft) return;
      this._catLeft = left;
      this.shadowRoot.host.style.setProperty('--cat-left', left + 'px');
    }

    _syncCatPush(instant) {
      this._syncCatLeft();
      const vh = this._viewHost();
      if (vh && window.ResizeObserver && this._catLeftHost !== vh) {
        if (this._catLeftRO) this._catLeftRO.disconnect();
        this._catLeftHost = vh;
        this._catLeftRO = new ResizeObserver(() => this._syncCatLeft());
        this._catLeftRO.observe(vh);
      }
      const pushed = !!(this._sideOpen && this._pushed), lift = pushed || this._liftFits();
      (this._catEls || []).forEach((n) => {
        if (instant && n.classList.contains('pushed') !== pushed) {
          n.style.transition = 'none';
          requestAnimationFrame(() => requestAnimationFrame(() => n.style.removeProperty('transition')));
        }
        n.classList.toggle('pushed', pushed);
      });
      const low = !pushed && this._variant !== 'tablet' && !['hv', 'base', 'compact'].some((c) => this.classList.contains(c));
      if (this._sideBack) this._sideBack.classList.toggle('low', low);
      const page = this._catPage;
      if (!page) return;
      page.classList.toggle('low', low);
      clearTimeout(this._liftT);
      if (instant) { page.classList.add('now'); page.classList.toggle('lifted', lift); requestAnimationFrame(() => requestAnimationFrame(() => { page.classList.remove('now'); this._hvBackPos(); })); }
      else if (page.classList.contains('lifted') !== lift) { this._liftAt = performance.now() + 700; this._liftT = setTimeout(() => {
        if (this._catPage !== page) return;
        page.classList.toggle('lifted', !!(this._sideOpen && this._pushed) || this._liftFits());
        const t0 = performance.now(), follow = () => { this._hvBackPos(); if (performance.now() - t0 < 600) requestAnimationFrame(follow); };
        follow();
        const h1 = page.querySelector('.cat-in > h1');
        if (h1) this._hvSideAlign(h1, parseFloat(getComputedStyle(h1).lineHeight) || 62);
      }, 500); }
      const card = !pushed && this._heroCardFor(this._activeIdx);
      const n = card && card.querySelector('#name');
      const r = n && n.getBoundingClientRect();
      // Overview without the sidebar keeps even margins: the left gutter is the right one.
      const x = pushed ? this._sideGap() : this._baseMode ? 22 : r && r.width ? Math.round(r.left - (parseFloat(n.style.translate) || 0)) : 0;
      const mini = this.shadowRoot.querySelector('.cat-mini');
      [page, mini].forEach((el) => { if (!el) return; if (pushed || x > 20) el.style.setProperty('--cat-gutter', x + 'px'); else el.style.removeProperty('--cat-gutter'); });
      this._syncBack();
    }

    _catHasContent(k) {
      if (this._catSections(this._mobCfg, k).length) return true;
      if (k !== 'energy') return false;
      if (this._energyPrefs === undefined) {
        if (!this._energyAsk && this._hass) {
          this._energyAsk = true;
          this._energyDevices().then((d) => { if (d && this._sideList) this._fillSide(); });
        }
        return false;
      }
      const p = this._energyPrefs;
      return !!(p && Array.isArray(p.device_consumption) && p.device_consumption.some((d) => d && d.stat_consumption));
    }

    _sideCategories() {
      const ALL = ['climate', 'lights', 'presence', 'media', 'security', 'energy'];
      if (this._mobCfg) {
        const b = this._catHeadCards(this._mobCfg).badges;
        if (b) {
          const order = (b.variables && Array.isArray(b.variables.badge_order) && b.variables.badge_order.length)
            ? b.variables.badge_order : ALL;
          const v = b.variables || {};
          return order.map((k) => (k === 'people' ? 'presence' : k)).filter((k, i, a) => ALL.indexOf(k) >= 0 && a.indexOf(k) === i
            && v['show_' + (k === 'presence' ? 'people' : k)] !== false && this._catHasContent(k));
        }
      } else if (this._hass && !this._mobCfgAsk) {
        this._mobCfgAsk = true;
        this._mobileConfig().then((c) => { if (c && this._sideList) this._fillSide(); });
      }
      const MAP = { climate_group: 'climate', light_group: 'lights', presence_group: 'presence',
        media_group: 'media', security_group: 'security', lock_group: 'security', energy_group: 'energy' };
      const found = [];
      try { walkFind(document, 'button-card', found, 0); } catch (_) {}
      const have = new Set();
      found.forEach((el) => {
        const t = [].concat((el._config || {}).template || []).join(' ');
        for (const k in MAP) {
          if (t.indexOf('hemma_badge_' + k) >= 0 && el.getBoundingClientRect().width > 0) have.add(MAP[k]);
        }
      });
      return ['climate', 'lights', 'presence', 'media', 'security', 'energy'].filter((k) => have.has(k));
    }

    _sceneCount() {
      if (!this._hass) return 0;
      try { return this._menuItems({ menu: 'scenes' }).length; } catch (_) { return 0; }
    }

    _fillSide() {
      if (!window.HEMMA_ICONS && !this._iconWait) {
        const t0 = Date.now();
        this._iconWait = setInterval(() => {
          if (!window.HEMMA_ICONS && Date.now() - t0 < 10000) return;
          clearInterval(this._iconWait);
          if (window.HEMMA_ICONS && this._sideList) this._fillSide();
        }, 100);
      }
      const list = this._sideList;
      if (!list) return;
      list.innerHTML = '';
      const hass = this._hass;
      // The sidebar stays open and the room swaps beside it.
      const go = (idx) => () => {
        const el = this._els[idx];
        if (!el) return;
        if (this._baseMode) {
          if (!this._pushed) this._closeSide();
          if (idx !== this._activeIdx) this._activate(el.route, el.btn);
          else if (this._cat && this._cat !== 'home') this._closeCat();
          else this._toBase();
          return;
        }
        const was = !!this._cat;
        if (was && idx !== this._activeIdx) this._fxNoSlideAt = Date.now();
        this._closeCat();
        if (idx === this._activeIdx) { if (was) this._markSide(); return; }
        if (!this._pushed) {
          // Portrait overlays the page: close and change room together.
          this._closeSide();
          this._activate(el.route, el.btn, true);
          return;
        }
        this._activate(el.route, el.btn);
        this._markSide();
      };
      const badgeOf = (route) => {
        const cfg = route.badge;
        if (!cfg) return undefined;
        return !!(hass && resolve(cfg.show, hass, false));
      };
      this._sideRooms = [];
      const rooms = [];
      this._els.forEach((el, i) => {
        if (i === 0 || this._isMenuRoute(el.route)) return;
        rooms.push(i);
      });
      if (this._els[0]) {
        const r = this._els[0].route;
        const home = this._sideItem(r.glyph || 'home', this._els[0].label.textContent,
          this._activeIdx === 0, go(0), badgeOf(r));
        this._sideRooms.push({ idx: 0, btn: home });
        list.appendChild(home);
      }
      // Overview has the scenes on Home and in every room, so the sidebar leaves them out.
      if (this._sceneCount() && !(this._baseMode || this._overview())) {
        const sc = this._sideItem('scenes', _hemmaT('nav.scenes', 'Scenes'), this._cat === 'scenes', () => {
          if (!this._pushed) this._closeSide();
          this._openCat('scenes');
        });
        sc.dataset.cat = 'scenes';
        sc.classList.add('side-cat');
        list.appendChild(sc);
      }
      if (rooms.length) {
        const group = this._sideSection(list, 'rooms', _hemmaT('nav.rooms', 'Rooms'));
        rooms.forEach((i) => {
          const el = this._els[i];
          const auto = { 'living room': 'living-room', kitchen: 'kitchen', 'dining room': 'dining', dining: 'dining', bedroom: 'bedroom', office: 'desktop' };
          const item = this._sideItem(el.route.glyph || auto[String(el.label.textContent).toLowerCase()]
            || el.route.icon || 'default', el.label.textContent,
            this._activeIdx === i, go(i), badgeOf(el.route));
          this._sideRooms.push({ idx: i, btn: item });
          group.appendChild(item);
        });
      }
      const cats = this._sideCategories();
      if (cats.length) {
        const group = this._sideSection(list, 'categories', _hemmaT('nav.categories', 'Categories'));
        const ICON = { climate: 'fan', lights: 'light', presence: 'person',
          media: 'media', security: 'lock-fill', energy: 'energy' };
        const EN = { climate: 'Climate', lights: 'Lights', presence: 'People', media: 'Media',
          security: 'Security', energy: 'Energy' };
        cats.forEach((k) => {
          const cat = this._sideItem(ICON[k], _hemmaT('filter.' + k, EN[k]), this._cat === k, () => {
            if (!this._pushed) this._closeSide();
            this._openCat(k);
          });
          cat.dataset.cat = k;
          cat.classList.add('side-cat');
          group.appendChild(cat);
        });
      }
    }

    // Landscape folds rooms from the end once the pill reaches the chrome buttons' reserve.
    _fold() {
      if (this._variant !== 'tablet' || !this._scroller) return false;
      const was = this._els.map((el) => el.btn.classList.contains('folded'));
      const land = window.matchMedia('(orientation: landscape)').matches;
      const keep = (i) => i === 0 || i === this._activeIdx || this._isMenuRoute(this._els[i].route);
      this._els.forEach((el, i) => el.btn.classList.toggle('folded', !land && !keep(i)));
      if (land) {
        const sc = this._scroller;
        for (let i = this._els.length - 1; i > 0 && sc.scrollWidth > sc.clientWidth + 1; i--) {
          if (!keep(i)) this._els[i].btn.classList.add('folded');
        }
      }
      // Hidden behind the sidebar the pill is shifted and scaled, so a tab animated there is measured wrong.
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || this._sideOpen || (this._bar && this._bar.classList.contains('away'));
      if (!this._folded || still) { this._folded = true; requestAnimationFrame(() => this._placeIndicator(true)); return false; }
      let moved = false;
      this._els.forEach((el, i) => {
        const now = el.btn.classList.contains('folded');
        if (now === was[i] || !el.btn.animate) return;
        moved = true;
        const b = el.btn;
        if (now) b.classList.remove('folded');
        const w = b.getBoundingClientRect().width;
        const shut = { maxWidth: '0px', opacity: 0, paddingLeft: '0px', paddingRight: '0px', marginLeft: '0px' };
        const full = { maxWidth: w + 'px', opacity: 1 };
        b.style.overflow = 'hidden';
        const anim = b.animate(now ? [full, shut] : [shut, full], { duration: 240, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' });
        const done = () => { b.style.overflow = ''; if (now) b.classList.add('folded'); this._placeIndicator(true); };
        anim.finished.then(done, done);
      });
      if (moved) requestAnimationFrame(() => this._placeIndicator(true));
      return moved;
    }

    // The view moves over and narrows, so right-anchored chrome stays put.
    _viewHost() {
      if (this._vh && this._vh.isConnected) return this._vh;
      let found = null;
      const walk = (root, d) => {
        if (!root || d > 14 || found || !root.querySelector) return;
        const hit = root.querySelector('hui-view-container') || root.querySelector('hui-view');
        if (hit) { found = hit; return; }
        root.querySelectorAll('*').forEach((el) => { if (!found && el.shadowRoot) walk(el.shadowRoot, d + 1); });
      };
      try { walk(this.getRootNode(), 0); } catch (_) {}
      if (!found) { try { walk(document, 0); } catch (_) {} }
      this._vh = found;
      return found;
    }

    // WebKit can stop painting the photo at a 1024px tile edge after a resize; only a blur change forces a redraw.
    _repaintPhotos() {
      const found = [];
      try { walkFind(this._viewHost() || document, 'button-card', found, 0); } catch (_) {}
      found.forEach((el) => {
        if ([].concat((el._config || {}).template || []).indexOf('hemma_room') < 0) return;
        const hc = el.isConnected && el.shadowRoot && el.shadowRoot.querySelector('ha-card');
        if (!hc) return;
        // --hero-img-filter arrives resolved from the host, so it is replaced whole, a hundredth of a pixel softer.
        const f = getComputedStyle(hc, '::after').filter;
        hc.style.setProperty('--hero-img-scale-current', 'calc(var(--hero-img-scale, 1.08) + 0.0002)');
        if (/blur\(/.test(f)) hc.style.setProperty('--hero-img-filter', f.replace(/blur\(([\d.]+)px\)/, (m, v) => 'blur(' + (+v + 0.01) + 'px)'));
        setTimeout(() => {
          hc.style.removeProperty('--hero-img-scale-current');
          hc.style.removeProperty('--hero-img-filter');
        }, 150);
      });
    }

    _pushTargets() {
      const out = [];
      const card = this._heroCardFor(this._activeIdx);
      if (card) card.querySelectorAll('#name, #temperature, [id^="badges"]').forEach((el) => out.push(el));
      const rows = [];
      try { walkFind(this._viewHost() || document, 'hemma-smart-row', rows, 0); } catch (_) {}
      rows.forEach((r) => { if (r.isConnected && r.getBoundingClientRect().width) out.push(r); });
      return out;
    }

    // Overview uses a fixed gap (20pt on an iPad, 15pt on a Mac); Focus is mostly photo and needs more.
    _sideGap() {
      if (!this._baseMode) return this._variant === 'tablet' ? 26 : 24;
      return this._variant === 'tablet' ? 20 : 15;
    }

    _pushShift(w) {
      if (!w) return 0;
      if (this._pushEdge == null) {
        const card = this._heroCardFor(this._activeIdx);
        const n = card && card.querySelector('#name');
        if (!n) return w;
        // Measured at rest: read while pushed or mid-entrance, the header pushed the page too little, often not at all.
        const st = n.style, keep = [st.translate, st.transform, st.transition];
        st.transition = 'none'; st.translate = 'none'; st.transform = 'none';
        const r = n.getBoundingClientRect();
        st.translate = keep[0]; st.transform = keep[1];
        void n.offsetWidth;
        st.transition = keep[2];
        if (!r.width) return w;
        this._pushEdge = r.left;
      }
      return Math.max(0, Math.round(w - Math.max(0, this._pushEdge - this._sideGap())));
    }

    _setPush(el, px) {
      el.style.translate = px + 'px 0px';
      if (el.tagName === 'HEMMA-SMART-ROW') { el.style.setProperty('--hemma-push-end', px + 'px'); el.style.setProperty('--hemma-push-start', px + 'px'); }
    }

    // translate:none is the only value that leaves fixed descendants alone, so each is unset when idle.
    _setPushVars(P) {
      const vh = this._viewHost();
      if (!vh) return;
      const names = ['--hemma-side-push', '--hemma-side-shift', '--hemma-side-origin'];
      if (!P) { names.forEach((n) => vh.style.removeProperty(n)); return; }
      vh.style.setProperty('--hemma-side-push', P + 'px');
      vh.style.setProperty('--hemma-side-shift', P + 'px 0px');
      vh.style.setProperty('--hemma-side-origin', '0 0');
    }

    // The card's own clock stays hidden behind the nav's, which slides into the sidebar with it.
    _placeClock(T, E) {
      const st = this._status;
      if (!st || this._variant === 'tablet') return;
      const card = this._heroCardFor(this._activeIdx);
      const t = card && card.querySelector('#time');
      const r = t && t.getBoundingClientRect();
      if (r && r.width) { this._clockX = Math.round(r.left - 22); this._clockY = Math.round(r.top); }
      // Overview lines everything up on its own gap, the clock included.
      if (this._baseMode && this._clockX != null) this._clockX = this._sideGap() - 22 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hemma-content-left')) || 0);
      if (this._clockX == null) return;
      const vh = this._viewHost();
      if (vh) vh.style.setProperty('--hemma-side-time', 'hidden');
      const barEl = this.shadowRoot && this.shadowRoot.querySelector('.bar'), bar = barEl && barEl.getBoundingClientRect();
      st.style.top = this._clockY + 'px';
      if (bar && bar.height && !this._baseMode && st.firstChild) {
        const rg = document.createRange(); rg.selectNodeContents(st);
        const tx = rg.getBoundingClientRect();
        if (tx.height) st.style.top = Math.round(this._clockY + bar.top + bar.height / 2 - (tx.top + tx.height / 2)) + 'px';
      }
      st.style.transition = T ? 'transform ' + T + 'ms ' + E : 'none';
      st.style.transform = this._sideOpen && this._pushed ? 'none' : 'translateX(' + this._clockX + 'px)';
      st.classList.add('on');
      this._fitClock();
    }

    // As the card's clock does, the date gives way rather than run into the first tab.
    _fitClock() {
      const st = this._status;
      if (!st || this._clockX == null || this._variant === 'tablet') return;
      st.classList.remove('tight');
      const edge = window._hemmaNavEdge;
      const span = window._hemmaNavSpan;
      if (this._sideOpen && this._pushed || typeof edge !== 'number' || !st.querySelector('.extra')) return;
      const r = st.getBoundingClientRect();
      const sameRow = !span || (r.bottom > span[0] && r.top < span[1]);
      if (sameRow && 22 + this._clockX + r.width > edge - 24) st.classList.add('tight');
    }

    _pushView(on, instant) {
      this._pushUntil = performance.now() + 700;
      const land = this._variant === 'tablet' ? window.matchMedia('(orientation: landscape)').matches : window.innerWidth >= 900;
      const still = instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const T = still ? 0 : (on ? 520 : 480);
      const E = 'cubic-bezier(0.32, 0.72, 0, 1)';
      const W = on && land ? Math.round(this._side.getBoundingClientRect().width) : 0;
      const seen = this._pushedSet || (this._pushedSet = new Set());
      clearTimeout(this._pushClear);
      // Every element ever pushed: HA keeps each room's view, so a room left while pushed would come back shifted.
      const els = W ? this._pushTargets() : [...seen];
      const P = this._pushShift(W);
      els.forEach((el) => {
        seen.add(el);
        el.style.transition = T ? 'translate ' + T + 'ms ' + E : 'none';
        if (W && !el.style.translate) { el.style.translate = '0px 0px'; void el.offsetWidth; }
        this._setPush(el, P);
      });
      // Focus's top-right buttons keep the hero's wide gutter; pushed, they come in to the title's gap.
      if (this._variant !== 'tablet') {
        const card = this._heroCardFor(this._activeIdx);
        // The waveform and its players hang off the same right edge, so they move by the same amount.
        const btns = card ? [...card.querySelectorAll('#settings, #assist, #notifications, #battery, #chrome_pill, #now_playing')] : [];
        const ref = card && card.querySelector('#settings, #notifications');
        const d = W && ref ? Math.max(0, Math.round((parseFloat(getComputedStyle(ref).right) || 0) - this._sideGap())) : 0;
        btns.forEach((el) => {
          // button-card stamps its own transition inline; keep it beside ours.
          if (el._hemmaTr == null) el._hemmaTr = el.style.transition || '';
          el.style.transition = [T ? 'translate ' + T + 'ms ' + E : '', el._hemmaTr].filter(Boolean).join(', ');
          el.style.translate = d + 'px 0px';
        });
      }
      // translate:none is the only value that leaves fixed descendants alone, so the var is unset when idle.
      this._setPushVars(W ? P : 0);
      this._pushed = !!W;
      this._placeClock(T, E);
      this._packFor(W || this._catLeft || 0);
      this._syncCatPush(!T);
      setTimeout(() => this._fitNP(), T + 60);
      setTimeout(() => this._sortSoon(true), T + 80);
      // Only when the sidebar moves: a room change pushes instantly, and re-rastering the blurred photo then blanks it mid-slide.
      if (this._variant === 'tablet' && T) setTimeout(() => this._repaintPhotos(), T + 80);
      if (!W) {
        const clear = () => {
          if (this._pushed) return;
          seen.forEach((el) => { el.style.translate = ''; el.style.transition = ''; el.style.removeProperty('--hemma-push-end'); });
          this._pushEdge = null;
          seen.clear();
        };
        if (!T) clear(); else this._pushClear = setTimeout(clear, T);
      }
      this._syncBack();
    }

    // A tablet left on "Same as desktop" follows the desktop's layout.
    _overview() {
      const V = this._statusVars();
      // Before the room card exists its settings are unknown, so the last known layout stands in rather than Focus.
      if (!this._sRoom) { try { return localStorage.getItem('hemma_ov_boot') === String(__loc.pathname.split('/')[1] || ''); } catch (_) { return false; } }
      const t = this._variant === 'tablet' ? V.home_layout_tablet : '';
      if (t === 'focus') return false;
      if (t === 'overview') return true;
      return V.home_layout === 'overview';
    }

    // Desktop Overview keeps the sidebar open; a tablet can still switch.
    _sideLocked() {
      return !!this._baseMode && this._variant !== 'tablet' && window.innerWidth >= 900;
    }

    _syncOverview() {
      const on = this._overview();
      window._hemmaOverview = on;
      try {
        const seg = String(__loc.pathname.split('/')[1] || '');
        if (this._sRoom) { if (on) localStorage.setItem('hemma_ov_boot', seg); else if (localStorage.getItem('hemma_ov_boot') === seg) localStorage.removeItem('hemma_ov_boot'); }
      } catch (_) {}
      if (window._hemmaOvBoot) {
        window._hemmaOvBoot = false;
        // The view host takes these over; --hemma-fx-vis is let go once the page is up (_baseSwap's first fill).
        ['--hemma-page-chrome', '--hemma-anim-name', '--hero-img-blur', '--hemma-hero-anim-dur', '--hemma-hero-anim-delay'].forEach((k) => document.documentElement.style.removeProperty(k));
        if (!on) document.documentElement.style.removeProperty('--hemma-fx-vis');
        this._bootOpen = true;
      }
      const vh = this._viewHost();
      this.classList.toggle('side-locked', on && this._variant !== 'tablet' && window.innerWidth >= 900);
      document.documentElement.classList.toggle('hemma-hv-lock', this.classList.contains('side-locked'));
      this.classList.toggle('compact', on && this._variant !== 'tablet');
      if (on && !this._baseMode) {
        // Overview lays far more over the photo, so it blurs it a little more than Focus (4px).
        if (vh) {
          vh.style.setProperty('--hemma-page-chrome', 'hidden'); vh.style.setProperty('--hemma-anim-name', 'none'); vh.style.setProperty('--hero-img-blur', '7px');
          // Overview draws and changes its wallpaper itself (_bgSync); the photo's own drift is Focus's.
          vh.style.setProperty('--hemma-hero-anim-dur', '0s'); vh.style.setProperty('--hemma-hero-anim-delay', '0s');
        }
        this._openBase(true);
        if (this._sideOpen) this._fillSide();
        this._syncSceneTab();
      }
      if (this._sideLocked() && !this._sideOpen && this._side) this._openSide(this._bootOpen || !this._everSynced);
      this._everSynced = true;
      this._bootOpen = false;
      if (!on && this._baseMode) {
        this._baseMode = false;
        this.classList.remove('base');
        document.documentElement.classList.remove('hv-ov');
        if (vh) ['--hemma-page-chrome', '--hemma-anim-name', '--hero-img-blur', '--hemma-hero-anim-dur', '--hemma-hero-anim-delay'].forEach((k) => vh.style.removeProperty(k));
        // A room card drawn by the save that switched to Focus still read the Overview boot mark and hid its chrome.
        const rooms = [];
        try { walkFind(vh || document, 'button-card', rooms, 0); } catch (_) {}
        rooms.forEach((el) => {
          if ([].concat((el._config || {}).template || []).indexOf('hemma_room') < 0) return;
          const card = el.shadowRoot && el.shadowRoot.querySelector('ha-card');
          if (card && card.style.getPropertyValue('--hemma-boot-ov') === 'hidden') card.style.setProperty('--hemma-boot-ov', 'visible');
        });
        this._closeCat(true);
        this._fxRelease();
        this._shelfMap = null;
        if (this._sideOpen) this._fillSide();
        this._syncSceneTab();
      }
    }

    // Overview has the scenes on Home and in every room, so the navbar's Scenes tab goes with it.
    _syncSceneTab() {
      (this._els || []).forEach((el) => { if (el.route && el.route.menu === 'scenes') el.btn.style.display = this._baseMode ? 'none' : ''; });
      this._placeIndicator(true);
    }

    _openBase(instant) {
      this._baseMode = true;
      this.classList.add('base');
      document.documentElement.classList.add('hv-ov');
      if (this._catPage) { this._syncBack(); this._syncChrome(); return; }
      this._openCat('home', this._baseRoom(), false, instant ? 'still' : 'fade');
    }

    _toBase() {
      if (!this._catPage) return;
      this._cat = 'home';
      this._catRoom = this._baseRoom();
      this._catLift = false;
      if (window._hemmaFilter) window._hemmaFilter.set('all');
      this._markSide();
      this._syncBack();
      this._fillCat('home');
    }

    _baseRoom() {
      const el = this._activeIdx > 0 && this._els[this._activeIdx];
      return el ? String(el.route.label || el.label.textContent || '').trim() || null : null;
    }

    _baseTitle() {
      this._titleStale = false;
      if (this._catRoom) { if (!this._greetVars && !this._heroCardFor(0)) this._greetLoad(); return this._catRoom; }
      const card = this._heroCardFor(0);
      // The greeting comes from its own function: the card's name reads its room name until its template has run.
      const host = card && card.getRootNode && card.getRootNode().host;
      const cfg = (host && host._config) || {};
      // Remembered: going Home, the title is set before Home's card has drawn.
      if (card) { this._greetVars = String(cfg.name || '').indexOf('hemmaGreeting') >= 0 ? (cfg.variables || {}) : null; this._greetMark(!!this._greetVars); }
      // Opened in a room, Home's card never drew: the dashboard's own config says whether Home greets, and the last visit is remembered meanwhile.
      if (!card && !this._greetVars) { this._greetLoad(); if (this._greetMark() && window.hemmaGreeting) this._greetVars = {}; }
      const vars = this._greetVars;
      if (vars && window.hemmaGreeting && this._hass) {
        const g = String(window.hemmaGreeting(this._hass, this._hass.states, vars)).replace(/&lt;/g, '<').replace(/&amp;/g, '&');
        if (g) return g;
      }
      const n = card && card.querySelector('#name');
      const t = n && n.textContent.trim();
      this._titleStale = !t;
      return t || _hemmaT('filter.all', 'Home');
    }

    // The page covers the room card, so it carries the card's top-right buttons and battery, in the card's place.
    async _syncChrome() {
      const page = this._catPage;
      if (!page) return;
      if (page.querySelector('.cat-chrome')) return;
      const card = this._heroCardFor(this._activeIdx);
      const helpers = await this._catHelpers();
      if (!helpers || this._catPage !== page || page.querySelector('.cat-chrome')) return;
      const V = this._statusVars();
      const tablet = this._variant === 'tablet';
      const assist = V.show_assist !== false && ((this._hass && this._hass.config && this._hass.config.components) || []).includes('conversation');
      const box = document.createElement('div');
      box.className = 'cat-chrome cap';
      const add = (template, variables) => {
        let el = null;
        try { el = helpers.createCardElement({ type: 'custom:button-card', template, variables }); } catch (_) {}
        if (el) { box.appendChild(el); this._catChrome.push(el); }
        return el;
      };
      this._catChrome = [];
      if (V.show_notifications !== false) add('hemma_notifications_button', { shown: true });
      // A tablet keeps Assist in the dots menu, as its room card does.
      if (assist && !tablet) add('hemma_assist_button', { shown: true });
      if (box.childElementCount) box.appendChild(Object.assign(document.createElement('i'), { className: 'sep' }));
      add('hemma_settings_button', { shown: true, assist_available: assist, hemma_ui_managed: !!V.hemma_ui_managed });
      if (!this._catChrome.length) return;
      ['cap-rim', 'cap-rim-in'].forEach((c) => box.appendChild(Object.assign(document.createElement('i'), { className: c })));
      const ref = card && [...card.querySelectorAll('#chrome_pill')]
        .map((e) => e.getBoundingClientRect()).filter((r) => r.width).sort((a, b) => b.right - a.right)[0];
      if (ref) { box.style.right = Math.max(0, Math.round(window.innerWidth - ref.right)) + 'px'; page.style.setProperty('--cat-chrome-r', box.style.right); }
      page.appendChild(box);
      if (!tablet) {
        page.style.setProperty('--cat-chrome-w', (this._catChrome.length * 46 + 1) + 'px');
        setTimeout(() => { const w = box.getBoundingClientRect().width; if (w > 40) page.style.setProperty('--cat-chrome-w', Math.round(w) + 'px'); }, 400);
      }
      if (tablet) {
        const b = document.createElement('div');
        b.className = 'cat-batt';
        page.appendChild(b);
        this._catBattId = V.status_battery || '';
        this._syncBattery();
      }
      this._catHass();
    }

    _syncBattery() {
      const b = this._catPage && this._catPage.querySelector('.cat-batt');
      if (!b || !this._hass) return;
      const html = window.hemmaBatterySvg ? window.hemmaBatterySvg(this._hass.states, this._catBattId) : '';
      if (b._html !== html) { b._html = html; b.innerHTML = html; }
    }

    // The greeting is Home's large title only; scrolled, the bar names the page as the tab does.
    _miniTitle(k, title) {
      if (k !== 'home' || this._catRoom) return title;
      const el = this._els && this._els[0];
      return String((el && (el.route.label || el.label.textContent)) || '').trim() || _hemmaT('nav.home', 'Home');
    }

    _greetMark(on) {
      const key = 'hemma_greet:' + String(__loc.pathname.split('/')[1] || '');
      try {
        if (on === undefined) return localStorage.getItem(key) === '1';
        localStorage.setItem(key, on ? '1' : '0');
      } catch (_) {}
      return !!on;
    }

    async _greetLoad() {
      if (this._greetTried || !this._hass) return;
      this._greetTried = true;
      let cfg = null;
      try { cfg = await this._hass.callWS({ type: 'lovelace/config', url_path: String(__loc.pathname.split('/')[1] || '') }); } catch (_) { this._greetTried = false; return; }
      const view = cfg && (cfg.views || [])[0];
      let hit = null;
      const walk = (list) => (list || []).forEach((c) => {
        if (hit || !c || typeof c !== 'object') return;
        if ([].concat(c.template || []).indexOf('hemma_room') >= 0) { hit = c; return; }
        walk(c.cards); if (c.card) walk([c.card]); (c.sections || []).forEach((sec) => walk(sec.cards));
      });
      walk(view && view.cards);
      (view && view.sections || []).forEach((sec) => walk(sec.cards));
      if (!hit) return;
      const greets = String(hit.name || '').indexOf('hemmaGreeting') >= 0;
      this._greetMark(greets);
      if (!this._heroCardFor(0)) this._greetVars = greets ? (hit.variables || {}) : null;
      this._syncBaseTitle();
    }

    _setH1(h1, t) {
      if (!h1) return;
      t = String(t == null ? '' : t);
      let d = h1.querySelector(':scope > .hvd');
      if (!d) { h1.textContent = ''; d = document.createElement('span'); d.className = 'hvd'; if (this._variant !== 'tablet' && !this.classList.contains('side-locked')) d.style.display = 'none'; d.innerHTML = '<b></b> <span></span>'; h1.append(d, document.createTextNode('')); }
      h1.lastChild.nodeValue = t;
      h1.dataset.t = t;
      const full = (window.hemmaDate ? window.hemmaDate(this._hass, 'short') : '') || '';
      const day = (window.hemmaDate ? window.hemmaDate(this._hass, 'long') : '').split(/[\s,]/)[0];
      const cut = full.search(/[\s,]/);
      d.firstChild.textContent = (day || (cut > 0 ? full.slice(0, cut) : full)) + ',';
      d.lastChild.textContent = cut > 0 ? full.slice(cut).replace(/^[\s,]+/, '') : '';
      if (!h1._hvRO && window.ResizeObserver) { h1._hvRO = new ResizeObserver(() => this._hvWx()); h1._hvRO.observe(h1); }
      requestAnimationFrame(() => this._hvWx());
    }
    _hvWx() {
      const page = this._catPage, wx = page && page.querySelector('.cat-wx'), h1 = page && page.querySelector('.cat-in > h1');
      if (!wx || !h1) return;
      const hvOn = document.documentElement.classList.contains('hemma-hv'), ovw = this.classList.contains('compact') || this._overview();
      wx.classList.toggle('d2', ovw);
      if (!hvOn && !ovw) { wx.style.removeProperty('top'); return; }
      const lh = parseFloat(getComputedStyle(h1).lineHeight) || 62;
      const d = h1.querySelector(':scope > .hvd');
      const dd = this._variant === 'tablet' || this.classList.contains('side-locked') ? '' : 'none';
      if (d && d.style.display !== dd) d.style.display = dd;
      if (this._hvWxPage !== h1) { this._hvWxPage = h1; clearTimeout(this._hvdT); this._hvdT = setTimeout(() => this._hvWx(), 700); }
      const rg = d && d.offsetHeight && document.createRange();
      if (rg) rg.selectNodeContents(d);
      const dw = rg ? rg.getBoundingClientRect().width : 0;
      if (d) d.style.visibility = 'hidden';
      wx.classList.remove('ond', 'abv', 'nod', 'sm', 'row');
      wx.classList.add('big');
      wx.classList.toggle('inroom', !!this._catRoom || this._cat !== 'home');
      wx.style.removeProperty('left'); wx.style.removeProperty('right');
      // As Glass: Focus has the forecast on a line above the greeting, Overview beside the toolbar buttons.
      const ovTab = !this.classList.contains('compact') && this._overview();
      wx.classList.toggle('ovtab', ovTab);
      if (ovTab && d) { d.style.display = ''; d.style.visibility = 'hidden'; }
      if (ovTab) wx.style.top = Math.round(h1.offsetTop + h1.offsetHeight - lh) + 'px';
      if (!this.classList.contains('compact') && !ovTab) {
        const V = this._statusVars(), dateUp = V.hero_line === 'date', both = V.hero_line === 'both' && !!d;
        wx.classList.remove('big', 'ci-none', 'ci-text', 'both');
        wx.classList.add('abv');
        if (V.conditions === 'none') wx.classList.add('ci-none');
        else if (V.conditions === 'text') wx.classList.add('ci-text');
        wx.style.display = dateUp ? 'none' : '';
        if (d) { d.style.display = dateUp || both ? '' : 'none'; d.style.visibility = dateUp || both ? 'visible' : 'hidden'; }
        wx.style.right = 'auto';
        if (both) {
          // Beside the weather the date shortens to "MON NOV 2", unless Date style asks for the full one.
          if (V.date_style !== 'long' && d.firstChild && window.hemmaDate) {
            const sh = window.hemmaDate(this._hass, 'short') || '', cut = sh.search(/[\s,]/);
            if (cut > 0) { d.firstChild.textContent = sh.slice(0, cut); d.lastChild.textContent = sh.slice(cut).replace(/^[\s,]+/, ''); }
          }
          wx.classList.add('both');
          const rg2 = document.createRange(); rg2.selectNodeContents(d);
          const dr = rg2.getBoundingClientRect(), hr = h1.getBoundingClientRect();
          wx.style.left = Math.round(h1.offsetLeft + (dr.right - hr.left)) + 'px';
          wx.style.top = Math.round(h1.offsetTop + d.offsetTop + (d.offsetHeight - 26) / 2) + 'px';
        } else {
          wx.style.left = Math.round(h1.offsetLeft - (parseFloat(getComputedStyle(h1).marginLeft) || 0)) + 'px';
          wx.style.top = Math.round(h1.offsetTop - 34) + 'px';
        }
        this._hvWxFill();
        return;
      }
      const lockRow = false;
      if (!ovTab) wx.style.removeProperty('top');
      this._hvWxFill();
      this._rowFitArgs = [wx, !!lockRow, lockRow ? null : h1];
      this._hvRowFit(...this._rowFitArgs);
      const gt = h1.lastChild, gr = !wx.classList.contains('d2') && gt && gt.nodeType === 3 && document.createRange();
      if (gr) {
        gr.selectNodeContents(gt);
        const end = lockRow ? lockRow.right : gr.getBoundingClientRect().right, clear = () => wx.getBoundingClientRect().left > end + 20;
        if (!clear()) { wx.classList.add('nod'); if (!clear()) { wx.classList.add('sm'); const sb = wx.querySelector('.hvw .r > b'); if (sb) { sb.style.removeProperty('font-size'); sb.style.removeProperty('translate'); } } }
      }
      if (this._variant === 'tablet' && d && d.offsetHeight) {
        const page = this._catPage, inner = page && page.querySelector('.cat-in');
        if (!this.style.getPropertyValue('--hv-date-fs')) { this.style.setProperty('--hv-date-fs', '17px'); this.style.setProperty('--hv-date-lh', '22px'); }
        const it = this._sideList && this._sideList.querySelector('.side-item'), ir = it && it.getBoundingClientRect();
        if (ir && ir.height) {
          this._homeMid = ir.top + ir.height / 2 - (parseFloat(this._sideList.style.getPropertyValue('--hv-side-dy')) || 0);
          try { localStorage.setItem('hemma_hv_home_mid', String(Math.round(this._homeMid * 2) / 2)); } catch (e) {}
        }
        if (this._homeMid == null) { let v = NaN; try { v = parseFloat(localStorage.getItem('hemma_hv_home_mid')); } catch (e) {} this._homeMid = Number.isFinite(v) ? v : 119; }
        const mid0 = parseFloat(getComputedStyle(this).getPropertyValue('--hemma-chrome-row-center-tablet')) || 54.5;
        const gap = Math.max(4, Math.min(48, Math.round((this._homeMid - (mid0 + d.offsetHeight / 2 + lh / 2)) * 2) / 2));
        if (Math.abs((parseFloat(this.style.getPropertyValue('--hv-date-gap')) || 0) - gap) > 0.9) this.style.setProperty('--hv-date-gap', gap + 'px');
        if (inner && !(page.scrollTop > 1) && !page.classList.contains('pushed') && performance.now() > (this._pushUntil || 0)) {
          const cs = getComputedStyle(this), mid = parseFloat(cs.getPropertyValue('--hemma-chrome-row-center-tablet')) || 54.5;
          const shift = parseFloat(getComputedStyle(inner).translate.split(' ')[1]) || 0;
          const top = d.getBoundingClientRect().top - shift - page.getBoundingClientRect().top;
          const up = Math.max(0, Math.round(top - (mid - d.offsetHeight / 2)) - 16);
          if (Math.abs((parseFloat(this.style.getPropertyValue('--hv-push-up')) || 0) - up) > 1) this.style.setProperty('--hv-push-up', up + 'px');
        }
        if (page && performance.now() > (this._liftAt || 0) && page.classList.contains('lifted') !== (!!(this._sideOpen && this._pushed) || this._liftFits())) this._syncCatPush(true);
      }
      this._hvClockAlign(d, dw);
      this._hvSideAlign(h1, lh);
      if (performance.now() >= (this._slideUntil || 0)) this._hvBackAlign(h1);
    }
    _liftFits() {
      const page = this._catPage;
      return this._variant === 'tablet' && this.classList.contains('hv') && !!page;
    }
    _hvBackAlign(h1) {
      const t = h1.lastChild, page = this._catPage;
      if (!t || t.nodeType !== 3 || !t.nodeValue || (page && page.scrollTop > 1)) return;
      const g = document.createRange();
      g.selectNodeContents(t);
      const A = (this._swapAnims || []).concat(this._titleRise || []).filter((a) => a.playState === 'running' && a.effect), at = A.map((a) => a.currentTime);
      A.forEach((a) => { a.currentTime = a.effect.getComputedTiming().endTime; });
      const r = g.getBoundingClientRect();
      A.forEach((a, i) => { a.currentTime = at[i]; });
      if (!r.height || r.top <= 0) return;
      const cs = getComputedStyle(h1), font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      if (!this._capM || this._capM.font !== font) {
        const c = document.createElement('canvas').getContext('2d');
        c.font = font;
        const m = c.measureText('H');
        this._capM = { font, asc: m.fontBoundingBoxAscent, cap: m.actualBoundingBoxAscent };
      }
      if (!this._capM.asc) return;
      const inn = page && page.querySelector('.cat-in'), lift = inn ? parseFloat(getComputedStyle(inn).translate.split(' ')[1]) || 0 : 0;
      this._backBase = r.top - lift + this._capM.asc - this._capM.cap / 2 - 22;
      this.style.setProperty('--hv-back-top', Math.round(this._backBase) + 'px');
      if (page && !page._hvBk) { page._hvBk = true; page.addEventListener('scroll', () => this._hvBackPos(), { passive: true }); }
      this._hvBackPos();
      if (this._backPlaced || this._backWait) return;
      this._backWait = true;
      const t0 = performance.now(), seen = () => { let o = 1; for (let e = page; e && o > 0.5; e = e.parentElement || (e.parentNode && e.parentNode.host)) o *= parseFloat(getComputedStyle(e).opacity); return o > 0.5; };
      const tick = () => { if (!page || seen() || performance.now() - t0 > 4000) { this._backWait = false; this._backPlaced = true; this._syncBack(); } else requestAnimationFrame(tick); };
      tick();
    }
    _hvBackPos() {
      const b = this._sideBack, page = this._catPage;
      if (!b || !page || this._backBase == null || !this.classList.contains('hv')) return;
      const inn = page.querySelector('.cat-in');
      // Focus with the sidebar open moves the title up into the toolbar row; the back button follows it there frame by frame.
      if (inn && !inn._hvBkT) {
        inn._hvBkT = true;
        let raf = 0;
        const h1 = () => inn.querySelector(':scope > h1');
        const step = () => { const h = h1(); if (h) this._hvBackAlign(h); raf = requestAnimationFrame(step); };
        inn.addEventListener('transitionstart', (e) => { if (e.target === inn && e.propertyName === 'padding-top' && !raf) raf = requestAnimationFrame(step); });
        inn.addEventListener('transitionend', (e) => { if (e.target === inn && e.propertyName === 'padding-top') { cancelAnimationFrame(raf); raf = 0; const h = h1(); if (h) this._hvBackAlign(h); } });
      }
      if (this._variant !== 'tablet' || !inn) { b.style.top = Math.round(this._backBase) + 'px'; return; }
      let hold = inn.querySelector(':scope > .hv-bk');
      if (!hold) { hold = document.createElement('div'); hold.className = 'hv-bk'; inn.prepend(hold); }
      if (b.parentNode !== hold) hold.appendChild(b);
      const lift = parseFloat(getComputedStyle(inn).translate.split(' ')[1]) || 0;
      const off = this._backBase - (inn.getBoundingClientRect().top + (parseFloat(getComputedStyle(inn).paddingTop) || 0) - lift + page.scrollTop);
      const mid = parseFloat(getComputedStyle(this).getPropertyValue('--hemma-chrome-row-center-tablet')) || 54.5;
      hold.style.setProperty('--bk-off', Math.round(off) + 'px');
      hold.style.setProperty('--bk-t', Math.round(mid - 22 - off) + 'px');
    }
    // The temperature's digits span the two text lines beside it, cap top to baseline, and the glyph fits the digits.
    _wxD2Fit(row, h1) {
      if (!h1 || !h1.lastChild || h1.lastChild.nodeType !== 3) return;
      const cs = getComputedStyle(h1), c = document.createElement('canvas').getContext('2d');
      c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      const mH = c.measureText('H'), mg = c.measureText('g');
      if (!mH.fontBoundingBoxAscent) return;
      const g = document.createRange(); g.selectNodeContents(h1.lastChild);
      const base = g.getBoundingClientRect().top + mH.fontBoundingBoxAscent, cap = mH.actualBoundingBoxAscent;
      const mid = base - cap / 2;
      row.style.setProperty('--wxt', (cap * 0.74).toFixed(1) + 'px');
      row.style.setProperty('--wxc', (cap * 0.48).toFixed(1) + 'px');
      row.style.setProperty('--wxh', (cap + mg.actualBoundingBoxDescent).toFixed(1) + 'px');
      row.style.translate = '';
      const im = row.querySelector('img'), tb = row.querySelector('.s b'), ti = row.querySelector('.s i') || tb;
      const band = (el) => {
        const k = getComputedStyle(el), x = document.createElement('canvas').getContext('2d');
        x.font = k.fontWeight + ' ' + k.fontSize + ' ' + k.fontFamily;
        const m = x.measureText('H'), q = document.createRange(); q.selectNodeContents(el);
        const b0 = q.getBoundingClientRect().top + m.fontBoundingBoxAscent;
        return [b0 - m.actualBoundingBoxAscent, b0];
      };
      [im, tb && tb.parentNode].forEach((el) => el && (el.style.translate = ''));
      if (im) { const r = im.getBoundingClientRect(); im.style.translate = '0 ' + (mid - (r.top + r.height / 2)).toFixed(1) + 'px'; }
      if (tb) { const t0 = band(tb)[0], t1 = band(ti)[1]; tb.parentNode.style.translate = '0 ' + (mid - (t0 + t1) / 2).toFixed(1) + 'px'; }
    }
    _hvRowFit(wx, on, h1) {
      const d2 = wx.querySelector('.hvw .r.d2');
      if (d2) { this._wxD2Fit(d2, h1); return; }
      const row = wx.querySelector('.hvw .r'), b = row && row.querySelector(':scope > b'), i = row && row.querySelector('.d i'), sm = row && row.querySelector('.d small');
      if (!b) return;
      const dd = row.querySelector('.d');
      if (h1 && h1.lastChild && h1.lastChild.nodeType === 3 && b.firstChild && !wx.classList.contains('inroom')) {
        const met = (el, ch) => { const cs = getComputedStyle(el), c = document.createElement('canvas').getContext('2d'); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const m = c.measureText(ch); return { asc: m.fontBoundingBoxAscent, cap: m.actualBoundingBoxAscent, fs: parseFloat(cs.fontSize) }; };
        const top = (n) => { const g = document.createRange(); g.selectNodeContents(n); return g.getBoundingClientRect().top; };
        const mg = met(h1, 'H');
        if (!mg.asc) return;
        const gTop = top(h1.lastChild) + mg.asc - mg.cap, gBase = top(h1.lastChild) + mg.asc;
        b.style.translate = ''; if (dd) dd.style.translate = '';
        const m0 = met(b, '0');
        if (!m0.cap) return;
        b.style.fontSize = (mg.cap * m0.fs / m0.cap).toFixed(1) + 'px';
        const m1 = met(b, '0');
        b.style.translate = '0 ' + (gBase - (top(b.firstChild) + m1.asc)).toFixed(1) + 'px';
        if (dd && i && sm && i.firstChild && sm.firstChild && getComputedStyle(dd).display !== 'none') {
          const mi = met(i, 'H'), ms = met(sm, 'H'), a = top(i.firstChild) + mi.asc - mi.cap, z = top(sm.firstChild) + ms.asc;
          dd.style.translate = '0 ' + ((gTop + gBase) / 2 - (a + z) / 2).toFixed(1) + 'px';
        }
        const im0 = row.querySelector('img');
        if (im0 && window.hemmaWxFit) window.hemmaWxFit(im0, b);
        return;
      }
      if (dd) dd.style.removeProperty('translate');
      if (!on || !i || !sm || !i.firstChild || !sm.firstChild || getComputedStyle(row.querySelector('.d')).display === 'none') { b.style.removeProperty('font-size'); b.style.removeProperty('translate'); return; }
      const met = (el, ch) => { const cs = getComputedStyle(el), c = document.createElement('canvas').getContext('2d'); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const m = c.measureText(ch); return { asc: m.fontBoundingBoxAscent, cap: m.actualBoundingBoxAscent, fs: parseFloat(cs.fontSize) }; };
      const top = (n) => { const g = document.createRange(); g.selectNodeContents(n); return g.getBoundingClientRect().top; };
      const mi = met(i, 'H'), ms = met(sm, 'H');
      if (!mi.asc || !ms.asc) return;
      const capTop = top(i.firstChild) + mi.asc - mi.cap, base = top(sm.firstChild) + ms.asc, H = base - capTop;
      const m0 = met(b, '0');
      if (!(H > 8) || !m0.cap) return;
      b.style.translate = '';
      b.style.fontSize = (H * m0.fs / m0.cap).toFixed(1) + 'px';
      const m1 = met(b, '0'), bTop = top(b.firstChild) + m1.asc - m1.cap;
      b.style.translate = '0 ' + (capTop - bTop).toFixed(1) + 'px';
      const im = row.querySelector('img');
      if (im && window.hemmaWxFit) window.hemmaWxFit(im, b);
    }
    _hvBadgeBox(page) {
      const host = page && page.querySelector('.cat-pills button-card');
      if (!host || !host.shadowRoot) return null;
      let top = Infinity, bottom = -Infinity, right = -Infinity;
      const walk = (root, d) => {
        if (!root || d > 6) return;
        root.querySelectorAll('ha-card.button-card-main').forEach((c) => {
          const b = c.getBoundingClientRect();
          if (b.width > 20 && b.width < 320 && b.height > 24 && b.height < 80) { top = Math.min(top, b.top); bottom = Math.max(bottom, b.bottom); right = Math.max(right, b.right); }
        });
        root.querySelectorAll('*').forEach((n) => { if (n.shadowRoot) walk(n.shadowRoot, d + 1); });
      };
      walk(host.shadowRoot, 0);
      return isFinite(top) ? { mid: (top + bottom) / 2, right } : null;
    }
    _hvLockAlign() {
      const st = this._status, page = this._catPage, tn = st && [...st.childNodes].find((n) => n.nodeType === 3);
      if (!tn || !st.classList.contains('on') || !page || page.scrollTop > 1) return;
      const asc = (el) => { const cs = getComputedStyle(el), f = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; this._ascM = this._ascM || {}; if (this._ascM[f] == null) { const c = document.createElement('canvas').getContext('2d'); c.font = f; this._ascM[f] = c.measureText('H').fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.95; } return this._ascM[f]; };
      const a = document.createRange(); a.selectNodeContents(tn);
      const ra = a.getBoundingClientRect();
      if (!ra.height) return;
      const mid = parseFloat(getComputedStyle(this).getPropertyValue('--hemma-nav-row-center')) || 60;
      const cur = parseFloat(this.style.getPropertyValue('--hv-clock-dy')) || 0, next = Math.round((cur + mid - (ra.top + ra.height / 2)) * 2) / 2;
      if (Math.abs(next - cur) > 0.5 && Math.abs(next) < 60) this.style.setProperty('--hv-clock-dy', next + 'px');
      const h1 = page.querySelector('.cat-in > h1'), gt = h1 && h1.lastChild;
      if (gt && gt.nodeType === 3 && performance.now() >= (this._slideUntil || 0)) {
        const g = document.createRange(); g.selectNodeContents(gt);
        const tr = g.getBoundingClientRect();
        if (tr.height) {
          const c0 = parseFloat(this.style.getPropertyValue('--hv-desk-dy')) || 0;
          // The greeting's capitals are centered on the toolbar row, as the clock and buttons are; a shared baseline let the larger type ride high.
          const capH = (el) => { const cs = getComputedStyle(el), f = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; this._capH = this._capH || {}; if (this._capH[f] == null) { const c = document.createElement('canvas').getContext('2d'); c.font = f; this._capH[f] = c.measureText('H').actualBoundingBoxAscent || parseFloat(cs.fontSize) * 0.72; } return this._capH[f]; };
          const c1 = Math.max(-60, Math.min(80, Math.round(c0 + mid - (tr.top + asc(h1) - capH(h1) / 2))));
          if (Math.abs(c1 - c0) > 1) { this.style.setProperty('--hv-desk-dy', c1 + 'px'); requestAnimationFrame(() => this._hvWx()); }
        }
      }
    }
    _hvClockAlign(d, dw) {
      if (this.classList.contains('side-locked')) { this._hvLockAlign(); return; }
      const st = this._status, page = this._catPage;
      if (!d || !dw) { this.style.removeProperty('--hv-clock-dy'); return; }
      if (!st || !d || !dw || !st.classList.contains('on') || (page && page.scrollTop > 1)) return;
      const a = document.createRange(), b = document.createRange();
      a.selectNodeContents(st); b.selectNodeContents(d);
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      if (!ra.height || !rb.height) return;
      const cur = parseFloat(this.style.getPropertyValue('--hv-clock-dy')) || 0, next = Math.round((cur + rb.bottom - ra.bottom) * 2) / 2;
      if (Math.abs(next - cur) > 0.5 && Math.abs(next) < 60) this.style.setProperty('--hv-clock-dy', next + 'px');
      const it = this._sideList && this._sideList.querySelector('.side-item');
      const h1 = page && page.querySelector('.cat-in > h1');
      if (it && h1 && h1.lastChild && h1.lastChild.nodeType === 3 && this.classList.contains('compact') && this._cat === 'home' && !this._catRoom && performance.now() >= (this._slideUntil || 0)) {
        const g = document.createRange(); g.selectNodeContents(h1.lastChild);
        const tr = g.getBoundingClientRect(), sr = it.getBoundingClientRect();
        if (tr.height && sr.height) {
          const c0 = parseFloat(this.style.getPropertyValue('--hv-desk-dy')) || 0;
          const c1 = Math.max(0, Math.min(60, Math.round(c0 + (sr.top + sr.height / 2) - (tr.top + tr.height / 2))));
          if (Math.abs(c1 - c0) > 1) this.style.setProperty('--hv-desk-dy', c1 + 'px');
        }
      }
      const mini = this._catEls && this._catEls[2];
      if (mini && this.classList.contains('compact')) {
        const m = document.createRange(); m.selectNodeContents(mini);
        const mr = m.getBoundingClientRect(), ca = document.createRange(); ca.selectNodeContents(st);
        const cr = ca.getBoundingClientRect();
        if (mr.height && cr.height) { const mc = parseFloat(this.style.getPropertyValue('--hv-mini-dy')) || 0, mn = Math.round((mc + cr.bottom - mr.bottom) * 2) / 2; if (Math.abs(mn - mc) > 0.5 && Math.abs(mn) < 40) this.style.setProperty('--hv-mini-dy', mn + 'px'); }
      }
    }
    // The sidebar's Home row sits on the greeting's line, as HomeView sets them; measured on Home only, so it never shifts between pages.
    _hvSideAlign(h1, lh) {
      const list = this._sideList, it = list && list.querySelector('.side-item');
      if (!list || !it || !this._sideOpen || this._cat !== 'home' || this._catRoom || list.scrollTop) return;
      if (performance.now() < (this._slideUntil || 0)) { clearTimeout(this._hvSideT); this._hvSideT = setTimeout(() => this._hvSideAlign(h1, lh), 300); return; }
      const r = it.getBoundingClientRect(), b = h1.getBoundingClientRect();
      if (!r.height || !b.height) return;
      const page = this._catPage, inn = page && page.querySelector('.cat-in');
      const bb = this.classList.contains('side-locked') && this._hvBadgeBox(page);
      if (bb) {
        const cur0 = parseFloat(list.style.getPropertyValue('--hv-side-dy')) || 0;
        const d0 = Math.max(0, Math.min(220, Math.round(cur0 + bb.mid - (r.top + r.height / 2))));
        if (Math.abs(d0 - cur0) > 1) list.style.setProperty('--hv-side-dy', d0 + 'px');
        return;
      }
      const now = inn ? parseFloat(getComputedStyle(inn).translate.split(' ')[1]) || 0 : 0;
      const want = page && page.classList.contains('lifted') ? -(parseFloat(this.style.getPropertyValue('--hv-push-up')) || 0) : 0;
      const cur = parseFloat(list.style.getPropertyValue('--hv-side-dy')) || 0;
      const d = Math.max(0, Math.min(220, Math.round(cur + (b.bottom - now + want - lh / 2) - (r.top + r.height / 2))));
      if (Math.abs(d - cur) > 1) list.style.setProperty('--hv-side-dy', d + 'px');
    }
    // Minimal's badges carry their icon in a white circle with an ink glyph, as the clock screensaver's rows do.
    _hvBadges() {
      const page = this._catPage;
      if (!page) return;
      page.querySelectorAll('.cat-pills, .cat-chipcard').forEach((row) => {
        const st = [row];
        for (let i = 0; i < st.length && i < 400; i++) {
          const r = st[i];
          (r.querySelectorAll ? r.querySelectorAll('button-card') : []).forEach((b) => {
            if (window._hemmaHvBadge) window._hemmaHvBadge(b);
          });
          (r.querySelectorAll ? r.querySelectorAll('*') : []).forEach((n) => { if (n.shadowRoot) st.push(n.shadowRoot); });
        }
      });
    }
    _hvWxFill() {
      const box = this._catPage && this._catPage.querySelector('.cat-wx > .hvw'), h = this._hass;
      const d2 = !!(box && box.parentNode.classList.contains('d2'));
      if (!box || !h || !(d2 || document.documentElement.classList.contains('hemma-hv'))) return;
      if (!this._hvFcOn) { this._hvFcOn = true; window.addEventListener('hemma-wx-fc', () => this._hvWxFill()); }
      const V = this._statusVars();
      const wid = window.hemmaWx ? window.hemmaWx(V, 'entity') : V.weather_entity, tid = window.hemmaWx ? window.hemmaWx(V, 'temp') : V.weather_temp_sensor;
      const x = window.hemmaWxLine && window.hemmaWxLine(h, wid, tid);
      if (!x) { box.hidden = true; box._sig = null; return; }
      box._wid = wid;
      if (!box._tap) { box._tap = true; box.addEventListener('click', (e) => { e.stopPropagation(); const ha = document.querySelector('home-assistant'); if (box._wid && ha) ha.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: box._wid }, bubbles: true, composed: true })); }); }
      const sig = [x.t, x.state, x.cond, x.hl, d2].join('|');
      if (box._sig === sig) return;
      box._sig = sig;
      const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      box.hidden = false;
      if (d2) box.innerHTML = `<div class="r d2"><span class="s"><b>${x.t}°</b>${x.cond ? `<i>${esc(x.cond)}</i>` : ''}</span>${x.file ? `<img alt="" src="/Hemma/hemma_assets/weather/${x.file}-fill.svg?v=3">` : ''}</div>`;
      else box.innerHTML = `<div class="r">${x.cond || x.hl ? `<span class="d"><i>${esc(x.cond || '')}</i><small>${esc(x.hl || '')}</small></span>` : ''}${x.file ? `<img alt="" src="/Hemma/hemma_assets/weather/${x.file}-fill.svg?v=3">` : ''}<b>${x.t}°</b><span class="c">${esc(x.cond || '')}</span></div>`;
      const im = box.querySelector('img');
      if (im && !d2 && window.hemmaWxFit) window.hemmaWxFit(im, box.querySelector('.r b'));
      const fa = this._rowFitArgs;
      if (fa && fa[0].isConnected && fa[0].contains(box)) requestAnimationFrame(() => this._hvRowFit(...fa));
    }
    _syncBaseTitle() {
      const page = this._catPage;
      if (!page || this._cat !== 'home' || performance.now() < (this._backHold || 0)) return;
      const t = this._baseTitle();
      const h1 = page.querySelector('.cat-in h1');
      if (h1 && h1.dataset.t !== t) this._setH1(h1, t);
      const m = this._miniTitle('home', t);
      if (this._catEls && this._catEls[2].textContent !== m) this._catEls[2].textContent = m;
    }

    // The phone's corner weather, from the room card's settings.
    _wxCard(helpers) {
      const V = this._statusVars();
      const wx = (w) => (window.hemmaWx ? window.hemmaWx(V, w) : (w === 'entity' ? V.weather_entity : V.weather_temp_sensor)) || '';
      const entity = wx('entity');
      if (!entity && V.hero_line !== 'date') return null;
      try {
        return helpers.createCardElement({ type: 'custom:button-card', template: 'hemma_weather', entity,
          variables: { hero_mode: false, weather_temp_sensor: wx('temp') } });
      } catch (_) { return null; }
    }

    _syncBack() {
      const b = this._sideBack;
      if (!b || performance.now() < (this._backHold || 0)) return;
      // A category page goes back, and so does a room pushed in from its title on Home.
      const room = this._roomBack();
      if (this._catPage) this._catPage.classList.toggle('backable', room);
      const want = !!(this._cat && this._catPage && (this._cat !== 'home' || room));
      const mini = this.shadowRoot.querySelector('.cat-mini');
      if (mini && this._cat) mini.classList.toggle('home', !want);
      // A tap on back hides it for good: until the page it leads to has landed, the old page still says it wants one.
      if (this._backGone) { if (want) { b.classList.remove('on'); return; } this._backGone = false; }
      if (want && !this._backPlaced && !this._backWait && this.classList.contains('hv')) {
        const wait = (this._slideUntil || 0) - performance.now();
        const h1 = this._catPage.querySelector('.cat-in > h1');
        if (h1 && wait <= 0) this._hvBackAlign(h1);
        if (!this._backPlaced && !this._backWait && (this._backTries = (this._backTries || 0) + 1) < 40) {
          clearTimeout(this._backRetry);
          this._backRetry = setTimeout(() => this._syncBack(), Math.max(wait, 0) + 50);
        }
      }
      if (this._backPlaced) this._backTries = 0;
      const show = want && (this._backPlaced || !this.classList.contains('hv'));
      if (show) {
        const edge = this._sideOpen && this._pushed ? this._side.getBoundingClientRect().width : (this._catLeft || 0);
        const g = parseFloat(this._catPage.style.getPropertyValue('--cat-gutter')) || 20;
        if (!b.parentNode.classList || !b.parentNode.classList.contains('hv-bk')) b.style.left = Math.round(edge + g) + 'px';
      }
      b.classList.toggle('on', show);
    }

    _roomBack() { return !!(this._baseMode && this._cat === 'home' && this._activeIdx > 0); }

    // Matched by name: mid room change HA keeps the previous view, so the first visible card is often the one just left.
    _heroCardFor(idx) {
      const el0 = this._els[idx];
      if (!el0) return null;
      const label = String(el0.route.label || '').trim().toLowerCase();
      // The walk below covers every shadow root; a card found before is reused while it is still in place and drawn.
      const hit = (this._heroCache || {})[idx];
      if (hit && hit.isConnected && hit.getRootNode().host && hit.getRootNode().host.isConnected && hit.getBoundingClientRect().width) return hit;
      const found = [];
      try { walkFind(this._viewHost() || document, 'button-card', found, 0); } catch (_) {}
      for (const el of found) {
        const c = el._config || {};
        if ([].concat(c.template || []).indexOf('hemma_room') < 0) continue;
        const n = String(c.name || '');
        if (n.trim().toLowerCase() !== label && !(idx === 0 && n.indexOf('hemmaGreeting') >= 0)) continue;
        const card = el.isConnected && el.shadowRoot && el.shadowRoot.querySelector('ha-card');
        if (card && card.getBoundingClientRect().width) { (this._heroCache = this._heroCache || {})[idx] = card; return card; }
      }
      return null;
    }

    // A room change brings a new card: push it the frame it appears, without animating.
    _watchPush() {
      cancelAnimationFrame(this._pushRaf);
      const start = performance.now();
      const tick = () => {
        if (!this._sideOpen || !this._pushed) return;
        if (this._heroCardFor(this._activeIdx)) { this._pushView(true, true); return; }
        if (performance.now() - start < 4000) this._pushRaf = requestAnimationFrame(tick);
      };
      tick();
    }

    _markSide() {
      (this._sideRooms || []).forEach((r) => r.btn.classList.toggle('on', (!this._cat || this._cat === 'home') && r.idx === this._activeIdx));
      if (this._sideList) this._sideList.querySelectorAll('.side-cat').forEach((b) => b.classList.toggle('on', b.dataset.cat === this._cat));
    }

    _syncSideMotion() {
      const hass = this._hass;
      (this._sideRooms || []).forEach((r) => {
        const cfg = this._els[r.idx] && this._els[r.idx].route.badge;
        if (!r.btn._motion || !cfg) return;
        r.btn._motion.classList.toggle('on', !!(hass && resolve(cfg.show, hass, false)));
      });
    }

    _toggleSide() { if (this._sideOpen) this._closeSide(); else this._openSide(); }

    _sideBootKey() { return 'hemma_side_boot_' + this._variant; }

    _sideRoom() {
      return this._variant === 'tablet' ? window.matchMedia('(orientation: landscape)').matches : window.innerWidth >= 900;
    }

    _sideWanted() {
      return this._sideRoom() && this._statusVars().sidebar_open === true;
    }

    _statusVars() {
      // A save rebuilds the room card, so a cached answer from the old one would keep the old layout.
      const live = this._sRoom && this._sRoom.isConnected && (this._sRoom._config || {}).variables === this._sVars;
      if (this._sVars && live && this._sVarsAt > Date.now() - 5000) return this._sVars;
      const found = [];
      try { walkFind(this._viewHost() || document, 'button-card', found, 0); } catch (_) {}
      const room = found.find((el) => [].concat((el._config || {}).template || []).indexOf('hemma_room') >= 0);
      if (room) { this._sRoom = room; this._sVars = (room._config && room._config.variables) || {}; this._sVarsAt = Date.now(); }
      return this._sVars || {};
    }

    _renderStatus() {
      const out = this._status, hass = this._hass;
      if (!out || !hass) return;
      const V = this._statusVars();
      const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      let html = '';
      const tid = V.time_entity || (V.hemma_ui_managed ? '' : 'sensor.time');
      const ts = tid && hass.states[tid];
      if (ts) {
        let t = String(ts.state || '');
        if (t.indexOf(',') >= 0) t = (t.split(',')[1] || '').trim() || t;
        const m = t.match(/^(\d{1,2}):(\d{2})$/);
        if (m && V.use_12h !== false) {
          const h = parseInt(m[1], 10);
          t = ((h % 12) || 12) + ':' + m[2] + ' ' + (h >= 12 ? _hemmaT('time.pm', 'PM') : _hemmaT('time.am', 'AM'));
        }
        const suffix = String(V.time_suffix || '').trim();
        if (suffix) t += ' ' + suffix;
        if (String(hass.language || 'en').indexOf('en') === 0) t = t.toUpperCase();
        html = esc(t);
        const dateUp = V.hero_line === 'date';
        if (!dateUp && V.show_date === true && V.date_on !== (this._variant === 'tablet' ? 'desktop' : 'tablet') && window.hemmaDate) {
          const d = window.hemmaDate(hass, V.date_style === 'long' ? 'long' : 'short');
          if (d) html += '<span class="extra">' + esc(d) + '</span>';
        }
        if (dateUp && V.weather_entity) {
          const w = hass.states[V.weather_entity];
          const tsn = V.weather_temp_sensor && hass.states[V.weather_temp_sensor];
          let deg = null;
          if (tsn && tsn.state !== '' && Number.isFinite(Number(tsn.state))) deg = Math.round(Number(tsn.state));
          if (deg === null && w && Number.isFinite(Number((w.attributes || {}).temperature))) deg = Math.round(Number(w.attributes.temperature));
          if (deg !== null) {
            let unit = '';
            if (V.show_temp_unit === true) {
              unit = String((tsn && tsn.attributes.unit_of_measurement) || (w && w.attributes.temperature_unit)
                || (hass.config && hass.config.unit_system && hass.config.unit_system.temperature) || '').replace('°', '').trim();
            }
            html += '<span class="extra">' + deg + '°' + (unit ? '&nbsp;' + esc(unit) : '') + '</span>';
          }
        }
      }
      if (html !== this._statusHtml) { this._statusHtml = html; out.innerHTML = html; this._fitClock(); }
      if (this._clockX == null && this._variant !== 'tablet') this._placeClock(0);
    }

    _syncSideStatus() { this._sVars = null; this._renderStatus(); this._syncBaseTitle(); }

    // Only the glass's clip-path animates: an animated opacity or transform on an ancestor drops backdrop-filter.
    _morph(open) {
      const side = this._side, bar = this._bar, glass = this._sideGlass;
      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!glass || !glass.animate || still) return null;
      const gr = glass.getBoundingClientRect();
      const sr = side.getBoundingClientRect();
      const pg = bar.querySelector(':scope > .glass'), tab = this._variant === 'tablet' || (!!pg && getComputedStyle(pg).display !== 'none' && pg.getBoundingClientRect().width > 120);
      const glyph = !tab && this._toggle && this._toggle.querySelector('svg, .gl');
      const gb = (tab ? bar : (glyph || this._toggle || bar)).getBoundingClientRect();
      // Desktop lands on a small plate around the icon, under the raised tab row, as the tablet lands under its pill.
      const pr = tab ? gb : { left: gb.left - 8, top: gb.top - 8, width: gb.width + 16, height: gb.height + 16 };
      const r0 = tab ? pr.height / 2 : 10;
      const VW = gr.width, VH = gr.height, SW = sr.width;
      const spring = (t) => { const x = Math.max(0, Math.min(1, t)); return 1 - (1 + 8 * x) * Math.exp(-8 * x); };
      const norm = spring(1);
      const ease = (t) => spring(t) / norm;
      const seg = (t, a, b) => ease((t - a) / (b - a));
      const lerp = (a, b, k) => a + (b - a) * k;
      const rgba = (c) => (String(c).match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number).concat([1]).slice(0, 4);
      const c0 = rgba(getComputedStyle(this).getPropertyValue('--hemma-pill-fill').trim() || 'rgba(255,255,255,0.10)');
      const c1 = rgba(getComputedStyle(glass).backgroundColor || 'rgba(28,28,32,0.74)');
      const N = 28, frames = [], barFrames = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        // k = how far from pill toward panel, per axis. Closing runs the curves backwards in time.
        const kx = open ? seg(t, 0, 0.78) : 1 - seg(t, 0.22, 1);
        const ky = open ? seg(t, 0.28, 1) : 1 - seg(t, 0, 0.72);
        const x = lerp(pr.left, 0, kx), w = lerp(pr.width, SW, kx);
        const y = lerp(pr.top, 0, ky), h = lerp(pr.height, VH, ky);
        const r = lerp(r0, 0, Math.max(kx, ky));
        const c = c0.map((v, j) => lerp(v, c1[j], ky));
        // Crossfade with the pill's own glass at the pill end, so its rim never pops in.
        const hand = open ? Math.min(1, t / 0.2) : Math.min(1, (1 - t) / (tab ? 0.25 : 0.35));
        frames.push({
          opacity: hand,
          clipPath: 'inset(' + y + 'px ' + (VW - x - w) + 'px ' + (VH - y - h) + 'px ' + x + 'px round ' + r + 'px)',
          backgroundColor: 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + c[3].toFixed(3) + ')',
        });
        // The labels ride the shape, blurring out as it grows and back in as it settles.
        const lv = open ? Math.max(0, 1 - t / 0.5) : Math.max(0, (t - 0.5) / 0.5);
        barFrames.push({
          transform: 'translateX(' + ((x - pr.left) + (w - pr.width) / 2) + 'px)',
          opacity: lv,
          filter: 'blur(' + ((1 - lv) * 10).toFixed(2) + 'px)',
        });
      }
      const T = 480;
      const a = glass.animate(frames, { duration: T, easing: 'linear' });
      if (!tab) {
        bar.classList.add('morphing');
        const off = () => bar.classList.remove('morphing');
        a.finished.then(off, off);
      }
      if (tab) {
        bar.classList.add('morphing');
        bar.querySelectorAll('.glass, .rim, .rim-in').forEach((g) => g.animate(open
          ? [{ opacity: 1 }, { opacity: 0, offset: 0.2 }, { opacity: 0 }]
          : [{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }], { duration: T, easing: 'linear' }));
        const ba = bar.animate(barFrames, { duration: T, easing: 'linear' });
        const off = () => bar.classList.remove('morphing');
        ba.finished.then(off, off);
      }
      [this._sideList, this._sideHead].filter(Boolean).forEach((n) => n.animate(open
        ? [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }]
        : [{ opacity: 1 }, { opacity: 0, offset: 0.22 }, { opacity: 0 }], { duration: T, easing: 'ease-out' }));
      return a;
    }

    _openSide(still) {
      const side = this._side;
      if (!side || this._sideOpen) return;
      this._closeMenu();
      this._fillSide();
      this._sideOpen = true;
      side.classList.add('open');
      setTimeout(() => this._hvWx(), 420);
      this._syncSideStatus();
      this._statusTick = setInterval(() => this._syncSideStatus(), 15000);
      // On load it is simply there; the morph is for a tap.
      if (!still) this._morph(true);
      this._pushView(true, still);
      if (still) {
        this._bar.style.transition = 'none';
        requestAnimationFrame(() => requestAnimationFrame(() => this._bar && this._bar.style.removeProperty('transition')));
      }
      this._bar.classList.add('away');
      document.addEventListener('pointerdown', this._onAway, true);
      document.addEventListener('keydown', this._onKey, true);
      document.addEventListener('touchstart', this._edgeTouch, { capture: true, passive: false });
      document.addEventListener('pointerdown', this._edgeDown, true);
    }

    _closeSide() {
      const side = this._side;
      if (!side || !this._sideOpen || this._sideLocked()) return Promise.resolve();
      this._sideOpen = false;
      if (!this._baseMode && this._cat) this._closeCat();
      clearInterval(this._statusTick);
      document.removeEventListener('pointerdown', this._onAway, true);
      document.removeEventListener('keydown', this._onKey, true);
      document.removeEventListener('touchstart', this._edgeTouch, true);
      document.removeEventListener('pointerdown', this._edgeDown, true);
      this._bar.classList.remove('away');
      const done = () => {
        if (this._sideOpen) return;
        side.classList.remove('open');
        this._placeIndicator(true);
      };
      this._pushView(false);
      const a = this._morph(false);
      if (!a) { done(); return Promise.resolve(); }
      return a.finished.then(done, done);
    }

    _isMenuRoute(route) {
      if (route.menu) return true;
      const ta = route.tap_action;
      return !!(ta && ta.action === 'open-popup');
    }

    _activate(route, btn, now) {
      if (this._isMenuRoute(route)) {
        if (this._menu && this._menu._owner === btn) { this._closeMenu(); return; }
        this._closeMenu();
        this._openMenu(route, btn);
        return;
      }
      const ta = route.tap_action;
      const to = route.url || (ta && ta.action === 'navigate' && ta.navigation_path) || null;
      if (!to) return;
      if (this._cat && !this._baseMode) {
        if (this._els.findIndex((el) => el.btn === btn) !== this._activeIdx) this._fxNoSlideAt = Date.now();
        this._closeCat();
      }
      const idx = this._els.findIndex((el) => el.btn === btn);
      // From a category page the room comes forward in depth, as closing the page does; only room and Home slide.
      if (this._baseMode && idx >= 0 && idx === this._activeIdx && this._cat && this._cat !== 'home') { this._closeCat(); return; }
      if (this._baseMode && idx >= 0 && idx !== this._activeIdx && this._photoFor(idx)) { this._baseGo(idx, to); return; }
      if (this._variant !== 'tablet') { navigate(to); return; }
      let folding = false;
      if (idx >= 0 && idx !== this._activeIdx) {
        this._els.forEach((el, i) => el.btn.classList.toggle('active', i === idx));
        this._activeIdx = idx;
        // Fold before navigating: HA's view rebuild would otherwise stall the width animation mid-way.
        folding = this._fold();
        this._placeIndicator();
      }
      if (folding && !now) setTimeout(() => navigate(to), 250);
      else requestAnimationFrame(() => requestAnimationFrame(() => navigate(to)));
    }

    // The phone capsule's tap: light blooms from the thumb, rises fast and leaves slowly.
    _flash(ev, f = this._flashEl, host = this._bar, size = 90) {
      if (!f || !host || !f.animate) return;
      // Minimal has no glass to light up: what was pressed dims for a moment.
      if (document.documentElement.classList.contains('hemma-hv')) {
        // A tab answers with its selection moving; only the round buttons dim.
        const t = host === this._bar ? null : host;
        if (t && t.animate && !t.classList.contains('side-back')) t.animate([{ opacity: 1 }, { opacity: 0.55, offset: 0.25 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
        return;
      }
      const r = host.getBoundingClientRect();
      const x = r.width ? Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100)) : 50;
      f.style.background = 'radial-gradient(' + size + 'px circle at ' + x.toFixed(1) + '% 50%,'
        + ' rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.12) 55%, rgba(255,255,255,0) 100%)';
      f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25, easing: 'cubic-bezier(0.4,0,0.6,1)' }, { opacity: 0 }],
        { duration: 560, easing: 'ease-out' });
      const lab = host === this._bar && ev.composedPath && ev.composedPath().find((n) => n.classList && n.classList.contains('label'));
      if (lab && lab.animate) lab.animate([{ opacity: 1 }, { opacity: 0.65, offset: 0.25 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    }

    _bloom(btn) {
      const f = document.createElement('span');
      f.className = 'flash';
      btn.appendChild(f);
      btn.addEventListener('pointerdown', (ev) => this._flash(ev, f, btn, 58));
    }

    _syncRoute() {
      if (!this._built) return;
      const path = normalize(__loc.pathname);
      this._path = path;

      let bestIdx = -1;
      let bestLen = -1;
      this._els.forEach((el, i) => {
        const u = el.route.url ? normalize(el.route.url) : null;
        if (!u) return;
        if (path === u || path.indexOf(u + '/') === 0) {
          if (u.length > bestLen) { bestLen = u.length; bestIdx = i; }
        }
      });

      this._els.forEach((el, i) => {
        el.btn.classList.toggle('active', i === bestIdx);
      });

      this._activeIdx = bestIdx;
      if (window.hemmaTuckHaSidebar) window.hemmaTuckHaSidebar(bestIdx >= 0);
      const prev = this._shownIdx;
      this._prevShown = prev;
      this._shownIdx = bestIdx;
      requestAnimationFrame(() => this._bgSync(true));
      if (prev != null && prev >= 0 && bestIdx >= 0 && prev !== bestIdx && (!this._baseMode || (prev === 0) !== (bestIdx === 0))
        && !this._fxAwait && !(Date.now() - (this._fxNoSlideAt || 0) < 1500)) this._slideDir = bestIdx > prev ? 1 : -1;
      if (this._fxAwait && prev !== bestIdx) this._fxPlay();
      if (this._catDefer && prev !== bestIdx) this._dropDeferredWhenPainted();
      this._fold();
      this._slideIn();
      if (this._baseMode && prev !== bestIdx) this._baseSwap(bestIdx);
      setTimeout(() => this._fitNP(), 700);
      if (this._sideOpen) {
        this._markSide();
        if (this._pushed) this._watchPush();
        this._syncBack();
        setTimeout(() => { if (this._sideOpen) this._syncSideStatus(); }, 400);
      }
      this._syncHeaderOffset();
      this._placeIndicator();
    }

    _syncHeaderOffset() {
      let view = null;
      // The bar lives in ha-app-layout, inside hui-root's shadow root.
      try {
        const near = this.getRootNode();
        if (near && near.querySelector) {
          view = near.querySelector('hui-view, hui-view-container');
        }
      } catch (_) {}

      const walk = (root, depth) => {
        if (!root || depth > 12 || view || !root.querySelectorAll) return;
        const hit = root.querySelector('hui-view, hui-view-container');
        if (hit) { view = hit; return; }
        root.querySelectorAll('*').forEach((el) => {
          if (!view && el.shadowRoot) walk(el.shadowRoot, depth + 1);
        });
      };
      if (!view) { try { walk(document, 0); } catch (_) {} }

      let px = 0;
      if (view) {
        const t = view.getBoundingClientRect().top;
        if (isFinite(t) && t > 0 && t < 240) px = Math.round(t);
      }
      if (px !== this._headerPx) {
        this._headerPx = px;
        this.style.setProperty('--hemma-nav-header-offset', px + 'px');
        this._placeIndicator(true);
      }
    }

    _labelBox(idx) {
      const el = this._els[idx];
      const sc = this._scroller;
      if (!el || !sc) return null;
      const sRect = sc.getBoundingClientRect();
      const lRect = el.label.getBoundingClientRect();
      if (!lRect.width || !sRect.width) return null;
      return { left: lRect.left - sRect.left + sc.scrollLeft, width: lRect.width };
    }

    // The clock hides its date rather than run into the first tab.
    _publishEdge() {
      let left = Infinity, top = Infinity, bottom = -Infinity;
      this._els.forEach((el) => {
        const r = el && el.btn && el.btn.isConnected ? el.btn.getBoundingClientRect() : null;
        if (r && r.width > 0) {
          left = Math.min(left, r.left);
          top = Math.min(top, r.top);
          bottom = Math.max(bottom, r.bottom);
        }
      });
      if (!isFinite(left)) return;
      window._hemmaNavSpan = [top, bottom];
      if (window._hemmaNavEdge === left) return;
      window._hemmaNavEdge = left;
      window.dispatchEvent(new CustomEvent('hemma-nav-edge'));
      this._fitClock();
    }

    _placeIndicator(instant) {
      this._publishEdge();
      const ind  = this._indicator;
      const fill = this._fill;
      if (!ind || !fill || !this._scroller) return;

      if (this._activeIdx < 0 || !this._els[this._activeIdx]) {
        ind.classList.remove('on');
        return;
      }

      const to = this._labelBox(this._activeIdx);
      if (!to) return;

      const from = this._from;
      if (!instant && from && from.left === to.left && from.width === to.width
          && ind.classList.contains('on')) return;

      ind.classList.remove('to-right', 'to-left');

      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // No travel on any surface. The underline has nothing to move alongside:
      // the tap replaces the whole view, so a journey competing with that
      // rebuild lands late however it is eased. It leaves one name and arrives
      // under the other instead, which is what a sidebar selection does.
      if (!instant && from && ind.classList.contains('on') && ind.animate && !still) {
        const ghost = ind.cloneNode(true);
        ghost.classList.add('instant');
        ghost.classList.remove('on');
        ghost.style.opacity = '1';
        this._scroller.insertBefore(ghost, ind);
        const gone = () => ghost.remove();
        ghost.animate([{ opacity: 1 }, { opacity: 0 }],
          { duration: 110, easing: 'ease-out', fill: 'forwards' }).finished.then(gone, gone);
        ind.classList.add('instant');
        ind.style.width = to.width + 'px';
        ind.style.transform = 'translateX(' + to.left + 'px)';
        fill.style.transform = 'scaleX(1)';
        void ind.offsetWidth;
        ind.classList.remove('instant');
        // A whisper of width on the way in, so it reads as arriving rather than
        // being switched on. Anchored center: from the left edge it looks like
        // a short slide, which is the thing being removed.
        ind.animate(
          [{ opacity: 0, transform: ind.style.transform + ' scaleX(0.88)' },
           { opacity: 1, transform: ind.style.transform + ' scaleX(1)' }],
          { duration: 150, easing: 'cubic-bezier(0.2,0.8,0.2,1)' });
        this._from = to;
        return;
      }

      ind.style.width = to.width + 'px';

      if (instant || !from) {
        ind.classList.add('instant');
        ind.style.transform  = 'translateX(' + to.left + 'px)';
        fill.style.transform = 'scaleX(1)';
        ind.classList.add('on');
        void ind.offsetWidth;
        ind.classList.remove('instant');
      } else {
        ind.classList.add('instant');
        ind.style.transform  = 'translateX(' + from.left + 'px)';
        fill.style.transform = 'scaleX(' + (from.width / to.width) + ')';
        ind.classList.add('on');
        void ind.offsetWidth;
        ind.classList.remove('instant');

        if (to.left !== from.left) {
          ind.classList.add(to.left > from.left ? 'to-right' : 'to-left');
        }
        ind.style.transform  = 'translateX(' + to.left + 'px)';
        fill.style.transform = 'scaleX(1)';
      }

      this._from = to;
    }

    _syncBadges() {
      const hass = this._hass;
      this._els.forEach((el) => {
        const cfg = el.route.badge;
        let show = false;
        if (cfg && hass) show = !!resolve(cfg.show, hass, false);
        el.badge.style.display = show ? 'block' : 'none';
        if (show && cfg.color) el.badge.style.background = cfg.color;
      });
    }

    // ── Scenes menu ──────────────────────────────────────────────────────────
    _menuItems(route) {
      const hass = this._hass;
      const SC = window._hemmaSC;

      if (route.menu === 'scenes' || !route.popup) {
        if (SC && SC.list) {
          const ids = SC.list(hass.states, hass, this._config || {});
          if (SC.noteColors) SC.noteColors((this._config || {}).scene_colors);
          if (SC.prefetch) { try { SC.prefetch(ids, hass.states); } catch (_) {} }
          return ids.map((id) => ({
            id: id,
            label: (hass.states[id].attributes || {}).friendly_name
              || id.replace('scene.', '').replace(/_/g, ' '),
            icon: (hass.states[id].attributes || {}).icon || 'mdi:layers',
            active: SC.isActive ? !!SC.isActive(id, hass.states) : false,
            run: () => SC.apply(id, this._transition()),
          }));
        }
        return this._sceneFallback();
      }

      const items = evalTpl(route.popup, hass, []) || [];
      return items.map((it) => ({
        id: it.entity || null,
        label: it.label || '',
        icon: it.icon || 'mdi:layers',
        active: false,
        run: () => {
          const ta = it.tap_action || {};
          if (ta.action === 'call-service' || ta.action === 'perform-action') {
            const svc = String(ta.service || ta.perform_action || '');
            const dot = svc.indexOf('.');
            if (dot > 0) {
              hass.callService(svc.slice(0, dot), svc.slice(dot + 1),
                ta.service_data || ta.data || {});
            }
          } else if (ta.action === 'navigate' && ta.navigation_path) {
            navigate(ta.navigation_path);
          }
        },
      }));
    }

    _transition() {
      const t = (this._config || {}).scene_transition;
      return t === undefined ? 3 : t;
    }

    _sceneFallback() {
      const hass = this._hass;
      const states = hass.states || {};
      const reg = hass.entities || {};
      const getReg = (id) => reg[id] || (reg.get && reg.get(id)) || null;
      return Object.keys(states)
        .filter((id) => id.indexOf('scene.') === 0 && id.indexOf('scene.hemma') !== 0)
        .filter((id) => {
          const e = getReg(id);
          return e && !(e.hidden || e.hidden_by || e.disabled || e.disabled_by);
        })
        .map((id) => ({
          id: id,
          label: (states[id].attributes || {}).friendly_name
            || id.replace('scene.', '').replace(/_/g, ' '),
          icon: (states[id].attributes || {}).icon || 'mdi:layers',
          active: false,
          run: () => hass.callService('scene', 'turn_on',
            { entity_id: id, transition: this._transition() }),
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
    }

    _openMenu(route, btn) {
      const hass = this._hass;
      if (!hass) return;

      const menu = document.createElement('div');
      menu.className = 'hemma-nav-menu';
      menu._owner = btn;
      Object.assign(menu.style, {
        position: 'fixed', zIndex: '99999', boxSizing: 'border-box',
        padding: '6px',
        maxHeight: 'calc(100vh - 140px)', overflowY: 'auto', overflowX: 'hidden',
        width: 'max-content', maxWidth: 'calc(100vw - 24px)',
        display: 'flex', flexDirection: 'column', alignItems: 'stretch', rowGap: '2px',
        scrollbarWidth: 'none',
      });
      window.hemmaMenuGlass.apply(menu);

      const build = () => {
        const items = this._menuItems(route);
        const sig = items.map((i) => [i.id, i.label, i.icon, i.active].join('\u0001')).join('\u0002');
        if (sig === menu._sig) return;
        menu._sig = sig;
        menu.textContent = '';
        items.forEach((it) => {
          const row = document.createElement('button');
          row.type = 'button';
          row.setAttribute('role', 'menuitem');
          if (it.active) row.className = 'on';
          Object.assign(row.style, {
            display: 'flex', alignItems: 'center', gap: '14px', width: '100%',
            padding: '9px 13px',
            borderRadius: 'calc(var(--hemma-menu-radius, 28px) - 6px)',
            border: '0', textAlign: 'left',
            font: 'inherit', fontSize: '14px', fontWeight: '500', letterSpacing: '-0.01em', lineHeight: '1.35',
            color: 'var(--hemma-menu-ink, #fff)',
            cursor: 'default', outline: 'none', boxSizing: 'border-box',
          });

          const ico = document.createElement('ha-icon');
          ico.setAttribute('icon', it.icon);
          Object.assign(ico.style, {
            width: '21px', height: '21px', color: 'currentColor', flex: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          });
          // Object.assign cannot set a custom property; it fails silently.
          ico.style.setProperty('--mdc-icon-size', '21px');

          const txt = document.createElement('span');
          txt.textContent = it.label;
          Object.assign(txt.style, {
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            maxWidth: '100%',
          });

          row.appendChild(ico);
          row.appendChild(txt);

          row.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            try { it.run(); } catch (_) {}
            close();
          };
          menu.appendChild(row);
        });
      };

      ensureMenuCss();
      build();
      menu._refresh = build;
      document.body.appendChild(menu);

      const place = () => {
        const r = btn.getBoundingClientRect();
        const w = menu.offsetWidth;
        const cx = r.left + r.width / 2;
        menu.style.top = window.hemmaMenuGlass.dropTop(r, 10) + 'px';
        menu.style.left = Math.round(
          Math.max(12, Math.min(cx - w / 2, window.innerWidth - w - 12))
        ) + 'px';
      };
      place();

      window.hemmaMenuGlass.enter(menu);

      btn.setAttribute('data-popup-open', '');

      const onKey = (e) => { if (e.key === 'Escape') close(); };
      const onAway = (e) => {
        const t = e.composedPath ? e.composedPath()[0] : e.target;
        if (!menu.contains(t) && t !== btn && !btn.contains(t)) close();
      };
      const close = () => {
        if (menu._closing) return;
        menu._closing = true;
        btn.removeAttribute('data-popup-open');
        window.removeEventListener('keydown', onKey, true);
        document.removeEventListener('pointerdown', onAway, true);
        window.removeEventListener('resize', close);
        window.removeEventListener('location-changed', close, true);
        window.hemmaMenuGlass.exit(menu, () => {
          if (menu.parentNode) menu.remove();
        });
        if (this._menu === menu) this._menu = null;
      };
      menu._close = close;

      setTimeout(() => {
        window.addEventListener('keydown', onKey, true);
        document.addEventListener('pointerdown', onAway, true);
        window.addEventListener('resize', close);
        window.addEventListener('location-changed', close, true);
      }, 0);

      this._menu = menu;
    }

    _closeMenu() {
      if (this._menu && this._menu._close) this._menu._close();
      this._menu = null;
    }

    _css() {
      const shared = `
        :host {
          position: fixed;
          left: 0;
          right: 0;
          height: 0;
          z-index: 50;
          display: block;
          pointer-events: none;
          text-size-adjust: 100%;
          -webkit-text-size-adjust: 100%;
        }

        .bar {
          position: relative;
          pointer-events: auto;
          box-sizing: border-box;
        }

        .glass {
          position: absolute;
          inset: 0;
          z-index: 0;
          border-radius: inherit;
          pointer-events: none;
        }

        .scroller {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: row;
          align-items: center;
          max-width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          touch-action: pan-x;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }

        .scroller::-webkit-scrollbar { height: 0; width: 0; }

        /* Placed by TRANSFORM, a compositor property: left/right are layout, and
           on tablet they also re-blur the glass pill behind it. */
        .indicator {
          position: absolute;
          left: 0;
          z-index: 0;
          opacity: 0;
          pointer-events: none;
          transform-origin: left center;
          will-change: transform;
          transition:
            transform var(--hemma-nav-indicator-duration, 0.42s) var(--hemma-nav-indicator-ease, cubic-bezier(0.32, 0.72, 0, 1)),
            opacity 0.2s ease;
        }

        .indicator .fill {
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          transform-origin: left center;
          will-change: transform;
          transition: transform var(--hemma-nav-indicator-duration, 0.42s) var(--hemma-nav-indicator-ease, cubic-bezier(0.32, 0.72, 0, 1));
        }

        .indicator.on { opacity: 1; }

        .indicator.to-right       { transition-delay: var(--hemma-nav-indicator-lead, 0.07s), 0s; }
        .indicator.to-left .fill  { transition-delay: var(--hemma-nav-indicator-lead, 0.07s); }

        .indicator.instant,
        .indicator.instant .fill  { transition: none; }

        @media (prefers-reduced-motion: reduce) {
          .indicator,
          .indicator .fill { transition: opacity 0.2s ease !important; }
        }

        .route {
          position: relative;
          z-index: 1;
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin: 0;
          padding: 0;
          border: 0;
          background: transparent;
          box-shadow: none;
          font: inherit;
          color: inherit;
          cursor: pointer;
          overflow: visible;
          -webkit-tap-highlight-color: transparent;
        }

        .route:focus-visible { outline: none; }

        .label {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          white-space: nowrap;
          color: var(--hemma-nav-label-color, #fff);
          /* Per variant, not shared: how far an unselected label drops depends
             on how much work the indicator is doing. */
          opacity: var(--hemma-nav-label-inactive-opacity, 0.82);
        }

        .route.active .label { opacity: 1; }

        .route[data-has-popup] .label::after {
          content: "";
          display: inline-block;
          flex: none;
          width: 20px;
          height: 20px;
          margin-left: 2px;
          background-color: color-mix(in srgb, currentColor 42%, transparent);
          -webkit-mask: url("${CHEVRON}") no-repeat center / contain;
          mask: url("${CHEVRON}") no-repeat center / contain;
          transform: rotate(0deg);
          transition: transform 0.34s cubic-bezier(0.32, 0.72, 0, 1);
        }

        .route[data-has-popup][data-popup-open] .label::after {
          transform: rotate(90deg);
        }

        :host(.hv) .route[data-has-popup] .label::after {
          background-color: color-mix(in srgb, var(--hemma-nav-label-color, #fff) 55%, transparent);
        }

        @keyframes hemma-badge-pulse {
          0%, 100% { opacity: .9; transform: scale(1); }
          50%      { opacity: 0;  transform: scale(0.85); }
        }

        .badge {
          position: absolute;
          display: none;
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #ffd700;
          pointer-events: none;
          animation: hemma-badge-pulse 3s ease-in-out infinite;
        }
      `;

      const tabletCss = `
          /* The clock and chrome buttons are custom fields of the room card, whose
             position:fixed is captured by a transformed ancestor, so they ride
             down under HA's header. This bar hangs off the viewport and would
             not - hence the offset. */
          /* One row center for the pill, the capsule and the back button, each placed by its own half height. */
          :host {
            --hemma-nav-row-center: var(--hemma-chrome-row-center-tablet, 66px);
            top: calc(var(--hemma-nav-row-center) - var(--hemma-nav-pill-height-tablet, 46px) / 2
              + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            --hemma-nav-reserve-current: var(--hemma-chrome-side-reserve-tablet, 188px);
          }

          /* Both orientation-dependent values ride the one block that is known
             to match here. A second bar rule in its own media query is the same
             cascade on paper and was not worth the doubt. */
          @media (orientation: portrait) {
            :host {
              --hemma-nav-row-center: var(--hemma-chrome-row-center-tablet-portrait, 66px);
              top: calc(var(--hemma-nav-row-center) - var(--hemma-nav-pill-height-tablet, 46px) / 2
                + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
              --hemma-nav-reserve-current:
                var(--hemma-chrome-side-reserve-tablet-portrait, 108px);
            }
          }

          .bar {
            width: fit-content;
            max-width: var(--hemma-nav-bar-max, min(
              calc(75vw - 35px),
              calc(100vw - 2 * (var(--hero-gutter, 23px)
                + var(--hemma-nav-reserve-current, 188px)))
            ));
            margin: var(--hemma-nav-bar-margin, 0 auto);
            height: var(--hemma-nav-pill-height-tablet, 46px);
            padding: 0 var(--hemma-nav-pill-inset-x-tablet, 4px);
            border-radius: 9999px;
            overflow: hidden;
          }

          /* The capsule the phone dashboard and the panel share, from the same theme variables. */
          .glass {
            background: var(--hemma-pill-fill, rgba(255,255,255,0.10));
            -webkit-backdrop-filter: var(--hemma-pill-backdrop, blur(12px) saturate(1.4));
            backdrop-filter: var(--hemma-pill-backdrop, blur(12px) saturate(1.4));
            box-shadow: var(--hemma-pill-rim, inset 0 0.5px 0 rgba(255,255,255,0.10), inset 0 -0.5px 0 rgba(255,255,255,0.10)),
              inset 1px 0 0 var(--hemma-pill-edge, rgba(0,0,0,0.50)), inset -1px 0 0 var(--hemma-pill-edge, rgba(0,0,0,0.50));
          }

          .rim {
            position: absolute;
            inset: 0;
            z-index: 0;
            border-radius: inherit;
            pointer-events: none;
            -webkit-backdrop-filter: var(--hemma-pill-highlight, brightness(1.45));
            backdrop-filter: var(--hemma-pill-highlight, brightness(1.45));
            padding: 1px;
            box-sizing: border-box;
            -webkit-mask: linear-gradient(to bottom, #000 0, rgba(0,0,0,.45) 13%, transparent 31%, transparent 69%, rgba(0,0,0,.45) 87%, #000 100%), linear-gradient(#000 0 0), linear-gradient(#000 0 0) content-box;
            -webkit-mask-composite: source-in, source-out;
            mask: linear-gradient(to bottom, #000 0, rgba(0,0,0,.45) 13%, transparent 31%, transparent 69%, rgba(0,0,0,.45) 87%, #000 100%), linear-gradient(#000 0 0), linear-gradient(#000 0 0) content-box;
            mask-composite: intersect, subtract;
          }

          .flash {
            position: absolute;
            inset: 0;
            z-index: 2;
            border-radius: inherit;
            opacity: 0;
            pointer-events: none;
          }

          .scroller { height: 100%; }

          .route + .route { margin-left: var(--hemma-nav-route-gap-tablet, 4px); }

          .label {
            box-sizing: border-box;
            height: calc(var(--hemma-nav-pill-height-tablet, 46px)
              - 2 * var(--hemma-nav-pill-inset-y-tablet, 4px));
            padding: 0 var(--hemma-nav-label-pad-x-tablet, 16px);
            border-radius: 9999px;
            font-size: 16px;
            font-weight: var(--hemma-chrome-font-weight, 500);
            /* The pill fill is the selection cue, so the labels barely drop. */
            opacity: var(--hemma-nav-label-inactive-opacity, 0.84);
            background: transparent;
            transition: opacity .18s ease;
          }

          .indicator {
            top: var(--hemma-nav-pill-inset-y-tablet, 4px);
            height: calc(var(--hemma-nav-pill-height-tablet, 46px)
              - 2 * var(--hemma-nav-pill-inset-y-tablet, 4px));
          }

          .indicator .fill {
            background: var(--hemma-nav-active-fill, rgba(0,0,0,0.26));
          }

          .route[data-has-popup] .label::after {
            margin-left: -1px;
            margin-right: -6px;
          }

          /* Clear of the label's cap height in the 41px pill. */
          .badge { top: 4px; right: 12px; }

          .route.folded { display: none; }
          .route.toggle .label { display: flex; align-items: center; padding: 0 12px; opacity: 0.9; }
          .route.toggle svg { width: 16.7px; height: 13.2px; display: block; }
          /*SIDE-START*/
          .side-close svg { width: 25px; height: 19.5px; display: block; }

          .bar { transition: opacity .24s ease, transform .34s cubic-bezier(0.32, 0.72, 0, 1); }
          .bar.away { opacity: 0; transform: translateX(-14px) scale(0.96); pointer-events: none; }
          .bar.morphing { position: relative; z-index: 62; }
          .bar.morphing .glass, .bar.morphing .rim, .bar.morphing .rim-in { opacity: 0; }

          .side {
            position: fixed;
            z-index: 60;
            display: none;
            flex-direction: column;
            box-sizing: border-box;
            left: 0;
            top: 0;
            bottom: 0;
            width: var(--side-w, min(264px, 38vw));
            padding-top: calc(var(--hemma-chrome-row-top-tablet, 46px) - 8px
              + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            transform-origin: top left;
            color: var(--hv-ink, #fff);
            font-family: var(--primary-font-family, system-ui);
          }
          @media (orientation: portrait) {
            .side { padding-top: calc(var(--hemma-chrome-row-top-tablet-portrait, 46px) - 8px
              + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
          }
          .status {
            position: fixed; z-index: 63; pointer-events: none; white-space: nowrap;
            left: 16px;
            top: calc(var(--hemma-sat, env(safe-area-inset-top, 0px)) + 7px
              + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            line-height: 18px; font-size: 13.5px; font-weight: 600;
            color: var(--hemma-hero-ink, #fff); opacity: var(--hemma-nav-label-inactive-opacity, 0.84);
            font-family: var(--primary-font-family, system-ui);
          }
          .status .extra { text-transform: none; }
          .status .extra { margin-left: .9em; }
          .side.open { display: flex; pointer-events: auto; }
          :host(.booting) :is(.side, .status, .cat-chrome, .cat-batt, .bar, .side-back) { opacity: 0; }
          .side, .side * { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
          .side-grip {
            position: absolute; top: 0; bottom: 0; right: -14px; width: 28px; z-index: 2;
            cursor: col-resize; touch-action: none;
          }
          @media (orientation: portrait) {
            .side { --side-w: min(264px, 38vw); }
            .side-grip { display: none; }
          }
          .side-glass {
            position: absolute; left: 0; top: 0; bottom: 0; width: 100vw; z-index: -1;
            pointer-events: none;
            clip-path: inset(0px calc(100% - var(--side-w, min(264px, 38vw))) 0px 0px);
            background: var(--hv-side-fill, var(--hemma-sidebar-fill, rgba(28,28,32,0.74)));
            -webkit-backdrop-filter: var(--hemma-sidebar-backdrop, blur(40px) saturate(1.15));
            backdrop-filter: var(--hemma-sidebar-backdrop, blur(40px) saturate(1.15));
          }
          :host(.hv) .side-glass { background: var(--hv-bg-solid, var(--hv-bg, rgba(28,28,32,0.74))) !important; box-shadow: var(--hv-side-shadow, none); -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
          @media (orientation: portrait) {
            .side-glass { background: var(--hv-bg-solid, var(--hv-side-fill, var(--hemma-sidebar-fill, rgba(28,28,32,0.74)))); box-shadow: var(--hv-side-shadow, none); }
          }
          .side-head { display: flex; justify-content: flex-end; padding: calc(var(--hemma-nav-row-center, 66px) - var(--hemma-chrome-row-top-tablet, 46px) - 14px) 10px 10px; }
          .side-close, .side-back {
            position: relative; width: 44px; height: 44px; border-radius: 50%; border: 0; padding: 0;
            display: grid; place-items: center; color: var(--hemma-chrome-ink, #fff); cursor: pointer;
            background-color: rgba(255,255,255,0.07);
            background-image: radial-gradient(140% 90% at 50% -20%, rgba(255,255,255,0.14), rgba(255,255,255,0.04) 45%, transparent 62%);
            -webkit-backdrop-filter: var(--hemma-perf-none, blur(10px) saturate(1.2));
            backdrop-filter: var(--hemma-perf-none, blur(10px) saturate(1.2));
          }
          .side-close::before, .side-back::before {
            content: ""; position: absolute; inset: 0; border-radius: 50%; padding: 1px; pointer-events: none;
            /* Lit from the top-left: a top and bottom glint reads as a tall oval. */
            background: conic-gradient(from 0deg, rgba(255,255,255,0.10) 0deg, rgba(255,255,255,0.05) 60deg,
              rgba(255,255,255,0.10) 100deg, rgba(255,255,255,0.26) 135deg, rgba(255,255,255,0.10) 170deg,
              rgba(255,255,255,0.05) 240deg, rgba(255,255,255,0.10) 280deg, rgba(255,255,255,0.46) 315deg,
              rgba(255,255,255,0.10) 350deg 360deg);
            -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            -webkit-mask-composite: xor;
            mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            mask-composite: exclude;
          }
          .side-close::after, .side-back::after {
            content: ""; position: absolute; inset: -0.5px; border-radius: 50%; padding: 0.5px; pointer-events: none;
            background: rgba(0,0,0,0.30);
            -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            -webkit-mask-composite: xor;
            mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            mask-composite: exclude;
          }
          .side-close > .flash, .side-back > .flash { position: absolute; inset: 0; border-radius: 50%; opacity: 0; pointer-events: none; }
          :host(.hv) :is(.side-close, .side-back) { color: var(--hv-cap-ink, var(--hemma-chrome-ink, var(--hv-ink, #fff))); background: var(--hemma-chrome-fill, rgba(255,255,255,0.14)); -webkit-backdrop-filter: none; backdrop-filter: none; }
          :host(.hv) :is(.side-close, .side-back)::before, :host(.hv) :is(.side-close, .side-back)::after { display: none; }
          .side-close:active { transform: scale(0.94); }
          .side-close { transition: transform .15s ease; }
          .gl {
            display: block; width: 23px; height: 18px; background: currentColor;
            -webkit-mask: var(--g) center / contain no-repeat; mask: var(--g) center / contain no-repeat;
          }
          .route.toggle .gl { width: 21px; height: 16.5px; }
          .side-list {
            flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
            padding: 4px 10px calc(14px + var(--hemma-sab, env(safe-area-inset-bottom, 0px)));
            -webkit-overflow-scrolling: touch; scrollbar-width: none;
          }
          .side-list::-webkit-scrollbar { display: none; }
          .side-foot {
            flex: none; padding: 6px 10px calc(10px + var(--hemma-sab, env(safe-area-inset-bottom, 0px)));
            border-top: 0.5px solid rgba(255, 255, 255, 0.10);
          }
          .side-foot[hidden] { display: none; }
          .side-list.scrolled {
            -webkit-mask-image: linear-gradient(to bottom, transparent, #000 18px);
            mask-image: linear-gradient(to bottom, transparent, #000 18px);
          }
          .side-heading, .side-close, .side-back { -webkit-tap-highlight-color: transparent; }
          .side-heading {
            display: flex; align-items: center; justify-content: space-between; width: 100%;
            border: 0; background: none; cursor: pointer; text-align: left; font: inherit;
            font-size: 15px; font-weight: 600; letter-spacing: -0.01em;
            color: var(--hv-sub, rgba(255,255,255,0.55)); padding: 18px 12px 6px;
          }
          .side-heading svg { width: 17px; height: 17px; flex: none; transition: transform .34s cubic-bezier(0.4, 0, 0.2, 1); }
          .side-heading[aria-expanded="false"] svg { transform: rotate(-90deg); }
          .side-group.shut { display: none; }
          .side-item {
            position: relative; display: flex; align-items: center; gap: 14px; width: 100%;
            height: 44px; padding: 0 12px; box-sizing: border-box; border: 0; border-radius: 22px;
            background: transparent; color: var(--hv-ink, #fff); cursor: pointer; text-align: left;
            font: inherit; font-size: 17px; font-weight: 500; letter-spacing: -0.01em;
            -webkit-tap-highlight-color: transparent;
          }
          .side-item > * { transition: opacity .12s ease; }
          .side-item:active > :not(.side-motion), .side-item:active > .side-motion.on { opacity: 0.35; transition: none; }
          .side-item ha-icon { --mdc-icon-size: 22px; width: 22px; flex: none; color: var(--hemma-sidebar-icon, #33CFD9); }
          .side-glyph {
            width: 24px; height: 24px; flex: none; background: var(--hemma-sidebar-icon, #33CFD9);
            -webkit-mask: var(--g) center / contain no-repeat; mask: var(--g) center / contain no-repeat;
          }
          .side-item + .side-item { margin-top: 4px; }
          /* Home Assistant's own sidebar rows on a desktop: smaller than the tablet's touch rows, like the compact page. */
          :host(.compact) .side-item { height: 40px; gap: 12px; border-radius: 20px; font-size: 14px; }
          :host(.compact) .side-glyph { width: 22px; height: 22px; }
          :host(.compact) .side-item ha-icon { --mdc-icon-size: 22px; width: 22px; }
          :host(.compact) .side-heading { font-size: 13px; padding: 16px 12px 6px; }
          :host(.compact) .side-heading svg { width: 14px; height: 14px; }
          :host(.compact) .side-motion { width: 22px; height: 22px; }
          :host(.compact) .side-motion img { height: 12px; }
          .side-item.on { background: var(--hv-side-on, rgba(255,255,255,0.12)); }
          :host(.hv) .side-list { padding-top: calc(4px + var(--hv-side-dy, 0px)); transition: padding-top .42s cubic-bezier(0.25, 0.1, 0.25, 1); }
          :host(.hv) .side-item { height: 48px; gap: 15px; font-size: 18px; font-weight: 600; border-radius: 24px; }
          :host(.hv) .side-glyph { width: 26px; height: 26px; }
          :host(.hv) .side-item ha-icon { --mdc-icon-size: 25px; width: 25px; }
          :host(.hv.compact) .side-item { height: 44px; gap: 13px; font-size: 16px; border-radius: 22px; }
          :host(.hv.compact) .side-glyph { width: 24px; height: 24px; }
          :host(.hv.compact) .side-item ha-icon { --mdc-icon-size: 23px; width: 23px; }
          :host(.hv.compact) .side-heading { font-size: 14px; }
          .side-item > span:not(.side-motion) { flex: 1 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
          .side-motion {
            width: 26px; height: 26px; border-radius: 9999px; flex: none; box-sizing: border-box;
            display: flex; align-items: center; justify-content: center;
            background: rgba(0,0,0,0.35);
            opacity: 0; transform: scale(0.5);
            transition: opacity .4s cubic-bezier(.34,1.56,.64,1), transform .4s cubic-bezier(.34,1.56,.64,1);
          }
          .side-motion.on { opacity: 1; transform: scale(1); }
          :host(.hv) .side-back { top: var(--hv-back-top, calc(var(--hemma-nav-row-center, 66px) + 38px)); }
          .side-back {
            position: fixed; z-index: 61;
            top: calc(var(--hemma-nav-row-center, 66px) - 22px + var(--hv-back-dy, 0px)
              + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            opacity: 0; transform: scale(0.8); pointer-events: none;
            transition: opacity .28s ease, transform .4s cubic-bezier(.34,1.56,.64,1);
          }
          .side-back.on { opacity: 1; transform: none; pointer-events: auto; }
          .side-back.low { top: calc(var(--hemma-nav-row-center, 66px) + 20px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
          .cat.low:not(.home) .cat-in { padding-top: calc(var(--hemma-chrome-row-top-tablet, 46px) + 96px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
          /* Gone at once, never fading: the greeting arrives where it stood in the same frame and would show through it. */
          .side-back:not(.on) { transition: none; }
          .side-back svg { width: 12px; height: 20px; display: block; margin-right: 3px; }
          .side-motion img { height: 14px; width: auto; display: block; }
          .bar { position: relative; z-index: 50; }
          .cat-bg, .cat, .cat-mini {
            position: fixed; top: 0; bottom: 0; right: 0; left: var(--cat-left, 0px);
            transition: opacity .28s cubic-bezier(0.25, 0.46, 0.45, 0.94), left .48s cubic-bezier(0.32, 0.72, 0, 1);
          }
          .cat-bg.show, .cat.show { transition: opacity .25s ease, left .48s cubic-bezier(0.32, 0.72, 0, 1); }
          .cat-bg.still, .cat.still, .cat-mini.still { transition: left .48s cubic-bezier(0.32, 0.72, 0, 1); }
          .cat-bg.pushed, .cat.pushed, .cat-mini.pushed { left: var(--side-w, min(264px, 38vw)); }
          .cat-bg {
            z-index: 39; opacity: 0; pointer-events: none;
            background: var(--hemma-perf-scrim, var(--hemma-ov-scrim, rgba(0, 0, 0, 0.22)));
            -webkit-backdrop-filter: var(--hemma-perf-none, blur(40px)); backdrop-filter: var(--hemma-perf-none, blur(40px));
          }
          .cat-bg.show { opacity: 1; }
          :host(.hv:not(.hvp)) .cat-bg { background: var(--hv-bg, #49575c); -webkit-backdrop-filter: none; backdrop-filter: none; }
          :host(.hv:not(.base)) .cat-bg { background: color-mix(in oklab, var(--hv-bg, #49575c) 40%, transparent); -webkit-backdrop-filter: blur(40px) saturate(1.1); backdrop-filter: blur(40px) saturate(1.1); }
          :host(.hv) .cat-bg.show { transition: left .48s cubic-bezier(0.32, 0.72, 0, 1); }
          :host(.hvp) { --hv-veil: none; --hv-veil-bf: blur(28px) saturate(1.2); --hv-veil-mask: linear-gradient(to bottom, #000 55%, transparent); --hv-veil-mask-d: linear-gradient(to bottom, #000 60%, transparent); }
          .cat-photo { position: fixed; inset: 0; z-index: 37; overflow: hidden; pointer-events: none; }
          :host(:not(.hv)) .cat-pbox::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: var(--hemma-ov-top, linear-gradient(to bottom, rgba(20, 20, 22, 0.36) 0%, rgba(20, 20, 22, 0.16) 28%, rgba(20, 20, 22, 0) 52%)); }
          .cat {
            z-index: 40; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
            overscroll-behavior: contain; scrollbar-width: none; color: var(--hv-ink, #fff);
            font-family: var(--primary-font-family, system-ui);
            opacity: 0; pointer-events: none;
          }
          .cat::-webkit-scrollbar { display: none; }
          .cat.show { opacity: 1; transform: none; pointer-events: auto; }
          .cat-in {
            padding: calc(var(--hemma-chrome-row-top-tablet, 46px) + 51px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))) 22px
              calc(40px + var(--hemma-sab, env(safe-area-inset-bottom, 0px))) var(--cat-gutter, 20px);
          }
          .cat-in { --hemma-anim-name: none; --hemma-anim-delay: -1s; --hemma-anim-duration: 0.001s; position: relative; }
          :host(.hv:not(.base)) .cat:not(.home) .cat-in { transition: padding-top .42s cubic-bezier(0.25, 0.1, 0.25, 1), translate .42s cubic-bezier(0.25, 0.1, 0.25, 1); }
          :host(.hv:not(.base)) .cat.pushed:not(.home) .cat-in { padding-top: calc(var(--hemma-nav-row-center, 66px) - 22.5px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))) !important; }
          /* Under the top-right buttons on the tiles' edge. */
          .cat-wx { display: none; position: absolute; right: 22px; transform: translateY(-50%);
            top: calc(var(--hemma-chrome-row-top-tablet, 46px) + 51px + 20.5px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
          .cat.home .cat-wx { display: block; }
          .cat-in > h1 > .hvd { display: none; }
          .cat-wx > .hvw { display: none; }
          :host(.hv) .cat .cat-wx { display: block; transform: none; }
          :host(.hv) .cat.compact .cat-wx { transform: translateY(-50%); }
          :host(.hv) .cat .cat-wx.ovtab { right: 22px; }
          :host(.hv) .cat .cat-wx.abv .hvw .r .c { text-transform: none; letter-spacing: 0; display: none; }
          :host(.hv) .cat .cat-wx.abv.ci-text .hvw .r .c { display: block; }
          :host(.hv) .cat .cat-wx.abv.both .hvw .r { font-size: var(--hv-date-fs, 20px); }
          :host(.hv) .cat .cat-wx.abv.both .hvw .r::before { content: "·"; margin: 0 2px 0 8px; font-weight: 600; color: var(--hv-sub, rgba(235,235,245,.6)); }
          :host(.hv) .cat .cat-wx.abv:is(.ci-none, .ci-text) .hvw .r img { display: none; }
          :host(.hv) .cat .cat-wx > :not(.hvw) { display: none; }
          :host(.hv) .cat .cat-wx > .hvw:not([hidden]) { display: grid; justify-items: end; color: var(--hv-ink, currentColor); cursor: pointer; pointer-events: auto; -webkit-tap-highlight-color: transparent; }
          :host(.hv) .cat .cat-wx > .hvw:active { opacity: .6; }
          .hvw .r { display: flex; align-items: center; gap: 10px; height: var(--hv-h1-lh, 62px); }
          .hvw .r img { width: 54px; height: 44px; object-fit: contain; filter: var(--hv-wx-filter, brightness(0) invert(1)); }
          .hvw .r b { font-size: var(--hv-h1, 56px); font-weight: 600; letter-spacing: -0.03em; line-height: 1; }
          .hvw .r .c { display: none; }
          :host(.hv) .cat .cat-wx.ond > .hvw:not([hidden]), :host(.hv) .cat .cat-wx.abv > .hvw:not([hidden]) { justify-items: start; }
          .cat-wx.abv .hvw .r { height: 26px; gap: 7px; font-size: 20px; letter-spacing: 0.02em; }
          .cat-wx.abv .hvw .r img { width: 26px; height: 22px; opacity: .6; }
          .cat-wx.abv .hvw .r b { font-size: 20px; font-weight: 600; letter-spacing: 0.02em; }
          .cat-wx.abv .hvw .r .c { display: block; font-size: 20px; font-weight: 600; letter-spacing: 0.02em; text-transform: uppercase; color: var(--hv-sub, rgba(235,235,245,.6)); white-space: nowrap; }
          .cat-wx .hvw .r .d, .status .hvdt { display: none; }
          :host(.hv) .cat-wx.big.inroom, :host(.hv) .cat-wx.abv.inroom { display: none !important; }
          .cat-wx.big { opacity: var(--hv-wx-op, 1); transition: opacity .26s ease; z-index: 4; }
          :host(.nc-open) .cat-wx.ovtab { opacity: 0; pointer-events: none; }
          .cat-wx.big .hvw .r { gap: 12px; }
          .cat-wx.big .hvw .r b { font-weight: 300; letter-spacing: -0.02em; }
          .cat-wx.big .hvw .r .c { display: none; }
          .cat-wx.big .hvw .r .d { display: grid; justify-items: end; line-height: 1.25; margin-right: 2px; white-space: nowrap; }
          .cat-wx.big .hvw .r .d i { font-style: normal; font-size: calc(var(--hv-h1, 56px) * 0.4); font-weight: 600; }
          .cat-wx.big .hvw .r .d small { font-size: calc(var(--hv-h1, 56px) * 0.36); font-weight: 600; color: var(--hv-sub, rgba(235,235,245,.6)); }
          .cat-wx.big.nod .hvw .r .d { display: none; }
          .cat-wx.big.sm .hvw .r b { font-size: calc(var(--hv-h1, 56px) * 0.7); }
          .cat .cat-wx.d2 > :not(.hvw) { display: none; }
          .cat .cat-wx.d2 > .hvw:not([hidden]) { display: grid; justify-items: end; color: var(--hv-ink, #fff); cursor: pointer; pointer-events: auto; -webkit-tap-highlight-color: transparent; }
          .cat .cat-wx.d2 > .hvw:active { opacity: .6; }
          .cat .cat-wx.d2.ovtab { right: 22px; transform: none; }
          .cat-wx.d2 .hvw .r.d2 { height: auto; gap: calc(var(--wxt, 28px) * 0.36); }
          .cat-wx.d2 .hvw .r.d2 .s { display: grid; justify-items: end; white-space: nowrap; }
          .cat-wx.d2 .hvw .r.d2 .s b { font-size: var(--wxt, 28px); font-weight: 600; letter-spacing: -0.01em; line-height: 1.05; }
          .cat-wx.d2 .hvw .r.d2 .s i { font-style: normal; font-size: var(--wxc, 17px); font-weight: 600; line-height: 1.15; color: var(--hv-sub, rgba(235,235,245,.6)); }
          .cat-wx.d2 .hvw .r.d2 img { width: auto; height: var(--wxh, 40px); flex: none; }
          :host(:not(.hv)) .cat-wx.d2 .hvw { text-shadow: var(--hemma-ov-wx-shadow, 0 1px 10px rgba(0,0,0,.3)); }
          :host(:not(.hv)) .cat-wx.d2 .hvw .r.d2 img { filter: var(--hemma-ov-wx-img, brightness(0) invert(1) drop-shadow(0 1px 8px rgba(0,0,0,.3))); }
          :host(:not(.hv)) .cat-wx.d2 .hvw .r.d2 .s i { color: var(--hemma-ov-wx-sub, rgba(255,255,255,.72)); }
          :host(.hv.side-locked) .cat-in > h1 > .hvd { display: none; }
          :host(.hv.side-locked) .cat-wx.row .hvw .r { height: 44px; }
          :host(.hv.side-locked) .cat-wx.row .hvw .r b { font-size: 30px; }
          :host(.hv.side-locked) .cat-wx.row .hvw .r .d i { font-size: 15px; }
          :host(.hv.side-locked) .cat-wx.row .hvw .r .d small { font-size: 13px; }
          .cat-wx.ond .hvw .r { height: var(--hv-date-lh, 32px); gap: 7px; font-size: var(--hv-date-fs, 26px); letter-spacing: 0.02em; }
          .cat-wx.ond .hvw .r::before { content: "·"; margin: 0 4px 0 9px; font-weight: 600; color: var(--hv-sub, rgba(235,235,245,.6)); }
          .cat-wx.ond .hvw .r img { width: calc(var(--hv-date-fs, 26px) * 1.23); height: calc(var(--hv-date-fs, 26px) * 1.04); opacity: .6; }
          .cat-wx.ond .hvw .r b { font-size: var(--hv-date-fs, 26px); font-weight: 600; letter-spacing: 0.02em; }
          .cat-wx.ond .hvw .r .c { display: none; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; color: var(--hv-sub, rgba(235,235,245,.6)); white-space: nowrap; }
          .hvw > span { margin-top: 2px; font-size: 15px; font-weight: 600; opacity: .55; white-space: nowrap; }
          :host(.hv) .cat.home .cat-wx { --weather-icon-size-tablet: 62px; --weather-icon-size-desktop: 62px; --weather-icon-size-mobile: 62px; --hero-weather-title-size: 48px; --hero-weather-title-size-mobile: 48px; --hero-weather-sub-size: 17px; --hero-weather-sub-size-mobile: 17px; }
          :host(.hv) .cat-in > h1 > .hvd { display: block; font-size: var(--hv-date-fs, 26px); line-height: var(--hv-date-lh, 32px); font-weight: 600; letter-spacing: 0.02em; text-transform: uppercase; margin: 0 0 var(--hv-date-gap, 12px); color: var(--hv-sub, rgba(235,235,245,.6)); }
          :host(.hv) .cat-in > h1 > .hvd b { font-weight: 600; color: var(--hv-ink, #fff); }
          :host(.hv) .cat.backable .cat-in > h1, :host(.hv) .cat:not(.home) .cat-in > h1 { margin-left: 58px; }
          :host(.hv) .cat.backable .cat-in > h1 > .hvd, :host(.hv) .cat:not(.home) .cat-in > h1 > .hvd { margin-left: -58px; }
          :host(.hv) .cat-in > h1 > .hvd > span { opacity: 1; }
          .cat-pane.hv-home { display: grid; grid-template-columns: min(var(--cat-two-tiles, 466px), 400px) min(var(--cat-two-tiles, 466px), 400px) minmax(0, 1fr); column-gap: 10px; grid-auto-flow: row dense; --hv-np-w: min(var(--cat-two-tiles, 466px), 400px); --hv-cam-w: min(var(--cat-two-tiles, 466px), 400px); --hv-cam-h: 140px; }
          .cat-pane.hv-home > * { grid-column: 1 / -1; min-width: 0; }
          .cat-pane.hv-home > .cat-sec.hv-np { grid-column: auto; }
          .cat-pane.hv-home > .cat-sec.hv-np + .cat-sec.hv-cam { grid-column: 2 / -1; }
          .cat-pane.hv-home > .cat-sec.hv-np:first-child + .cat-sec.hv-cam h2, .cat-pane.hv-home > .cat-sec:first-child h2 { margin-top: 7px; }
          .cat-pane.hv-home .cat-sec > .cat-cams { margin: 0; --hemma-cam-pad: 0px; --hemma-cam-pad-r: 0px; }
          .cat-bg.show.clear { opacity: 0; }
          .cat-chrome {
            position: fixed; z-index: 4; right: 22px; display: flex; align-items: center; gap: 12px;
            top: calc(var(--hemma-nav-row-center, 66px) + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            transform: translateY(-50%); --hemma-chrome-btn-size: 34px;
          }
          .cat-chrome > :is(.cap-rim, .cap-rim-in) { position: absolute; pointer-events: none; }
          @media (pointer: coarse) { .cat-chrome { --hemma-bell-count-top: 0px; --hemma-bell-count-right: 1px; } }
          :host(.hv) .cat-chrome { --hemma-bell-count-top: 1.5px; --hemma-bell-count-right: 2.5px; --hemma-settings-ink: var(--hv-cap-ink, var(--hemma-chrome-ink, #111)); }
          .cat-chrome > :not(.sep) { flex: none; width: var(--hemma-chrome-btn-size); height: var(--hemma-chrome-btn-size); }
          .cat-chrome.cap {
            --hemma-chrome-btn-size: var(--hemma-chrome-btn-size-tablet, 34px);
            padding: 6px; border-radius: 9999px; --hemma-chrome-capsule: 1;
            --hemma-chrome-fill: transparent; --hemma-chrome-fill-hover: rgba(255,255,255,0.10);
            --hemma-bell-fill: transparent; --hemma-settings-fill: transparent; --hemma-assist-fill: transparent;
          }
          /* The navbar's two layers, side by side: a blur inside a blurring parent samples the parent, not the photo. */
          .cat-chrome.cap::before, .cat-chrome.cap::after {
            content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
          }
          .cat-chrome.cap::before {
            background: var(--hemma-pill-fill, rgba(255,255,255,0.10));
            -webkit-backdrop-filter: var(--hemma-pill-backdrop, blur(12px) saturate(1.4));
            backdrop-filter: var(--hemma-pill-backdrop, blur(12px) saturate(1.4));
            box-shadow: var(--hemma-pill-rim, inset 0 0.5px 0 rgba(255,255,255,0.10), inset 0 -0.5px 0 rgba(255,255,255,0.10)),
              inset 1px 0 0 var(--hemma-pill-edge, rgba(0,0,0,0.50)), inset -1px 0 0 var(--hemma-pill-edge, rgba(0,0,0,0.50));
          }
          .cat-chrome.cap::after {
            -webkit-backdrop-filter: var(--hemma-pill-highlight, brightness(1.45));
            backdrop-filter: var(--hemma-pill-highlight, brightness(1.45));
            padding: 1px; box-sizing: border-box;
            -webkit-mask: linear-gradient(to bottom, #000 0, rgba(0,0,0,.45) 13%, transparent 31%, transparent 69%, rgba(0,0,0,.45) 87%, #000 100%), linear-gradient(#000 0 0), linear-gradient(#000 0 0) content-box;
            -webkit-mask-composite: source-in, source-out;
            mask: linear-gradient(to bottom, #000 0, rgba(0,0,0,.45) 13%, transparent 31%, transparent 69%, rgba(0,0,0,.45) 87%, #000 100%), linear-gradient(#000 0 0), linear-gradient(#000 0 0) content-box;
            mask-composite: intersect, subtract;
          }
          .cat-chrome .sep { flex: none; width: 1px; height: 18px; margin: 0 -6.5px; background: var(--hemma-pill-divider, rgba(60,60,67,0.36)); }
          .cat-batt {
            position: fixed; z-index: 4; right: 15px; top: calc(var(--hemma-sat, env(safe-area-inset-top, 0px)) + 7px); height: 18px;
            display: flex; align-items: center; pointer-events: none; opacity: var(--hemma-nav-label-inactive-opacity, 0.84);
          }
          .cat-in h1 { margin: 0; font-size: var(--hv-h1, 34px); font-weight: 700; letter-spacing: var(--hv-h1-ls, 0.01em); line-height: var(--hv-h1-lh, 41px); }
          .cat-pills {
            position: sticky; top: calc(var(--hemma-chrome-row-top-tablet, 46px) + 58px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            z-index: 3; display: flex; gap: 8px; margin: 18px 0 4px; overflow-x: auto; scrollbar-width: none;
          }
          .cat-pills::-webkit-scrollbar { display: none; }
          .cat-pills.cards { display: block; overflow: visible; margin: 14px -20px 0 calc(-1 * var(--cat-gutter, 20px)); --hemma-rail-left: var(--cat-gutter, 20px); }
          .cat-chipcard { display: block; margin: 4px -20px 6px calc(-1 * var(--cat-gutter, 20px)); --hemma-rail-left: var(--cat-gutter, 20px); }
          /* Bare chips read further apart than filled ones: layout-card's 4px either side of each goes. */
          .cat-chipcard { --masonry-view-card-margin: 4px 0 8px; }
          /* A button-card's #container is z-index 2, which would tie the veil's and paint over it. */
          .cat-chipcard { position: relative; z-index: 0; }
          /* Pinned to the page's width: sized to its chips, the row would never be narrower than them and so never scroll. */
          .cat.room .cat-chipcard {
            width: calc(100% + 20px + var(--cat-gutter, 20px)) !important; max-width: calc(100% + 20px + var(--cat-gutter, 20px)) !important;
            min-width: 0 !important; box-sizing: border-box;
          }
          .cat-pill {
            flex: none; display: flex; align-items: center; gap: 7px; height: 40px; padding: 0 14px 0 11px;
            border: 0; border-radius: 20px; cursor: pointer; font: inherit; font-size: 13px; font-weight: 600;
            color: var(--hv-ink, #fff); background: var(--hv-off, rgba(0, 0, 0, 0.40));
            -webkit-backdrop-filter: var(--hemma-perf-none, blur(20px) saturate(1.2)); backdrop-filter: var(--hemma-perf-none, blur(20px) saturate(1.2));
            transition: background-color .2s ease, color .2s ease;
          }
          .cat-pill.on { background: rgba(255, 255, 255, 0.94); color: #1c1c1e; }
          .cat-glyph { width: 20px; height: 20px; flex: none; -webkit-mask: var(--g) center / contain no-repeat; mask: var(--g) center / contain no-repeat; }
          .cat-body h2 { margin: var(--hv-h2-m, 36px 0 12px); font-size: var(--hv-h2, 20px); font-weight: var(--hv-h2-w, 600); letter-spacing: 0.01em; line-height: var(--hv-h2-lh, 24px); }
          .cat-pane > .cat-sec:first-child h2, .cat-pane > .cat-sec:first-child:empty + .cat-sec h2 { margin-top: 22px; }
          /* Home's badge row already carries 16px of air under the badges, so its first section sits as close as the phone's (measured 48px against 36px between sections). */
          .cat:not(.room) .cat-pane > .cat-sec:first-child h2, .cat:not(.room) .cat-pane > .cat-sec:first-child:empty + .cat-sec h2 { margin-top: 7px; }
          /* A room's chips sit where Home's badges do, so a page pushed in lines up with the one it covers. */
          .cat.room .cat-chipcard { margin-top: 14px; }
          .cat-grid {
            display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
            grid-auto-rows: 72px; grid-auto-flow: row dense; gap: 10px;
            --hemma-entity-inner-pad-current: 10px;
            --hemma-entity-name-font-current: 14px;
            --hemma-entity-state-font-current: 14px;
          }
          .cat-grid > [data-hemma-size="large"] { grid-row: span 2; }
          /* button-card hides a card with the host's hidden attribute, which its own :host display outranks. */
          .cat-grid > [hidden] { display: none; }
          .cat-pane[hidden] { display: none !important; }
          /* Safari otherwise shifts the scroll when the page left behind a slide is taken away, carrying the first section under the header. */
          .cat { overflow-anchor: none; }
          /* Its own block, so a section's top margin never folds into the chips' above: a pane laid out alone and one beside a parked pane sit at the same height. */
          .cat-body { display: flow-root; }
          /* Hidden but still laid out, so showing Home again does not rebuild every tile's layout. */
          @supports (content-visibility: hidden) {
            .cat-pane[hidden] { display: block !important; content-visibility: hidden; }
          }
          .cat.compact .cat-grid {
            grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
            grid-auto-rows: 62px; --hemma-entity-inner-pad-current: 8px; --hemma-entity-icon-size-current: 28px;
            --hemma-entity-name-font-current: 13px; --hemma-entity-state-font-current: 13px;
          }
          .cat.compact .cat-grid > [data-hemma-size="large"] { --hemma-entity-inner-pad-current: 10px; }
          :host(.hv) .cat-grid { grid-auto-rows: 76px; --hemma-entity-name-font-current: 15px; --hemma-entity-state-font-current: 15px; }
          :host(.hv) .cat.compact .cat-grid { grid-auto-rows: 66px; --hemma-entity-name-font-current: 15px; --hemma-entity-state-font-current: 15px; --hemma-entity-icon-size-current: 30px; }
          :host(.hv) :is(.cat-pills, .cat-chipcard) { --badge-font-size-current: 16px !important; --badge-font-size-tablet: 16px; --badge-icon-size-current: 40px !important; --badge-icon-size-tablet: 40px; --hv-bi-size: 40px; --hemma-badge-icon-override: 40px; --badge-col-gap-current: 11px !important; --badge-min-height-current: 46px !important; }
          :host(.hv.compact) :is(.cat-pills, .cat-chipcard) { --badge-icon-size-current: 38px !important; --hv-bi-size: 38px; --hemma-badge-icon-override: 38px; --badge-col-gap-current: 10px !important; --badge-min-height-current: 44px !important; }
          :host(.hv) .cat-pills { --badge-padding-current: 7px 18px 8px 7px !important; --badge-padding-tablet: 7px 18px 8px 7px; }
          :host(.hv.compact) .cat-pills { --badge-padding-current: 3px 17px 3px 7px !important; }
          .cat.compact .cat-body h2 { font-size: var(--hv-h2, 17px); line-height: var(--hv-h2-lh, 21px); }
          /* A Mac's title sits in the toolbar row: level with the clock and the buttons, the forecast beside them. */
          .cat.compact .cat-in { padding-top: calc(var(--hemma-nav-row-center, 66px) - 20.5px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
          .cat.compact:not(.home) .cat-in > h1, .cat.compact.backable .cat-in > h1 { margin-left: 58px; }
          .cat.compact .cat-wx { top: calc(var(--hemma-nav-row-center, 66px) + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            right: calc(var(--cat-chrome-r, var(--cat-gutter, 20px)) + var(--cat-chrome-w, 80px) + 18px); }
          :host(.compact) .cat-chrome { right: var(--cat-gutter, 20px); }
          /* A dashboard is tapped, not read: a double tap on a title must not select it. */
          .bar, .side, .cat, .cat-mini, .cat-chrome { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
          .cat.compact .cat-np { --np-col: var(--hv-np-w, min(var(--cat-two-tiles, 366px), 332px, 100%)); }
          .cat.compact .cat-np > * { --np-tile-width: var(--hv-np-w, min(var(--cat-two-tiles, 366px), 332px, 100%)); --np-inner-radius: 20px; }
          /* On a Mac: 19px corners on 54px tiles, so 20 on these 62px ones. */
          .cat.compact { --hemma-tile-radius-phone: 20px; --hemma-scene-tile-radius: 20px; }
          .cat.room .cat-pills { display: none; }
          .cat-body { position: relative; }
          .cat.scenes .cat-pills, .cat.scenes .cat-chipcard { display: none; }
          .cat-warm { position: fixed; left: -10000px; top: 0; visibility: hidden; pointer-events: none; }
          /* The tile's #container is z-index 2, which would tie the veil's and paint over it: keep it in here. */
          .cat-np { position: relative; z-index: 0; display: grid; grid-template-columns: repeat(auto-fill, var(--np-col, var(--hv-np-w, min(352px, 100%)))); grid-auto-rows: 1fr; gap: var(--hv-gap, 10px); --np-elevation: 0 0 #0000; }
          /* The tile's :host sizes it with !important, so it is fed variables instead. */
          .cat-np > * { flex: none; --np-tile-width: var(--hv-np-w, min(352px, 100%)); --np-max-w: 100%; --np-inner-radius: 26px; margin: 0 !important; }
          .cat-scenes-row { margin: 0 -22px 0 calc(-1 * var(--cat-gutter, 20px)); }
          .cat-body h2.cat-link { display: flex; align-items: center; gap: 7px; cursor: pointer; width: max-content; -webkit-tap-highlight-color: transparent; }
          .cat-body h2.cat-link svg { width: 0.53em; height: 0.88em; flex: none; opacity: .5; margin-top: 0.06em; }
          .cat-cams { margin: 0 -22px 0 calc(-1 * var(--cat-gutter, 20px)); --hemma-cam-pad: var(--cat-gutter, 20px); --hemma-cam-pad-r: 22px; --hemma-cam-w: var(--hv-cam-w, min(352px, 100%)); --hemma-cam-h: var(--hv-cam-h, 140px); --hemma-cam-r: 26px; }
          .cat.compact .cat-cams { --hemma-cam-w: var(--hv-cam-w, min(var(--cat-two-tiles, 366px), 332px, 100%)); --hemma-cam-r: 20px; }
          .cat-scenes-row > .cat-scenes { --hemma-rail-left: var(--cat-gutter, 20px); }
          .cat-scenes { display: block; margin-top: 14px; --hemma-rail-left: 0px; --hemma-measured-safe-left: 0px;
            --hemma-scene-grid-cols: repeat(auto-fill, minmax(190px, 1fr)); --hemma-scene-grid-col-gap: 10px; --hemma-scene-grid-row-gap: 10px; }
          .cat-empty { margin-top: 40px; font-size: 17px; opacity: 0.6; }
          .cat-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 560px)); gap: 10px; align-items: start; }
          ${ENERGY_CSS}
          .cat-veilwrap { position: sticky; top: 0; height: 0; z-index: 2; pointer-events: none; }
          .cat-veil {
            position: fixed; top: 0; left: var(--cat-left, 0px); right: 0; pointer-events: none; opacity: 0;
            height: calc(var(--hemma-chrome-row-top-tablet, 46px) + 58px + 40px + 12px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            -webkit-backdrop-filter: var(--hv-veil-bf, var(--hemma-perf-none, blur(30px) saturate(1.3) brightness(0.72)));
            backdrop-filter: var(--hv-veil-bf, var(--hemma-perf-none, blur(30px) saturate(1.3) brightness(0.72)));
            background: var(--hv-veil, none);
            -webkit-mask-image: var(--hv-veil-mask-d, none); mask-image: var(--hv-veil-mask-d, none);
            transition: opacity 220ms ease-in-out, left .48s cubic-bezier(0.32, 0.72, 0, 1);
          }
          .cat-veil.on { opacity: 1; }
          .cat.pushed .cat-veil { left: var(--side-w, min(264px, 38vw)); }
          .cat-mini {
            z-index: 42; bottom: auto; pointer-events: none; opacity: 0; text-align: center;
            top: calc(var(--hemma-chrome-row-top-tablet, 46px) - 3px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            font-family: var(--primary-font-family, system-ui); font-size: 17px; font-weight: 600; color: var(--hv-ink, #fff);
            transition: opacity 200ms ease, left .48s cubic-bezier(0.32, 0.72, 0, 1);
          }
          .cat-mini.show.on.pushed { opacity: 1; }
          /* On a desktop the small title takes the big one's place in the toolbar row: same left edge, same center line. */
          :host(.compact) .cat-mini { text-align: left; padding-left: var(--cat-gutter, 20px); line-height: 22px;
            top: calc(var(--hemma-nav-row-center, 66px) - 11px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
          :host(.compact) .cat-mini:not(.home) { padding-left: calc(var(--cat-gutter, 20px) + 58px); }
          :host(.hv) .cat.compact .cat-in { padding-top: calc(var(--hemma-nav-row-center, 66px) - 20.5px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)) + var(--hv-desk-dy, 0px)); }
          :host(.hv.compact) .cat-mini { font-size: var(--hv-clock, 26px); font-weight: 600; letter-spacing: -0.01em; line-height: 30px; top: calc(var(--hemma-nav-row-center, 66px) - 15px + var(--hv-mini-dy, 0px) + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
          /*SIDE-END*/
          /* On an iPad: badges scroll; the veil is a thin fading band under the navbar, button-row deep with the sidebar. */
          .cat-pills { position: relative; top: auto; z-index: 0; }
          /* Top edge: what scrolls up fades into the wallpaper as it reaches the clock, under only a light blur. */
          .cat-veil {
            height: var(--hv-veil-h, calc(var(--hemma-sat, env(safe-area-inset-top, 0px)) + 34px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))));
            background: var(--hv-veil, none);
            -webkit-backdrop-filter: var(--hv-veil-bf, var(--hemma-perf-none, blur(6px))); backdrop-filter: var(--hv-veil-bf, var(--hemma-perf-none, blur(6px)));
            -webkit-mask-image: var(--hv-veil-mask, linear-gradient(to bottom, #000 40%, transparent)); mask-image: var(--hv-veil-mask, linear-gradient(to bottom, #000 40%, transparent));
          }
          /* Fades a registered --cat-edge, never opacity on the card: an animated ancestor opacity kills the tile's own glass blur. */
          @supports (animation-timeline: view()) {
            @keyframes cat-edge { to { --cat-edge: 0; } }
            .cat:not(.pushed) :is(.cat-in > h1, .cat-pills, .cat-chipcard, .cat-body h2, .cat-grid > *, .cat-scenes-row, .cat-np > *, .cat-cams) {
              animation: cat-edge linear both; animation-timeline: view(block 0px 0px);
              animation-range: exit calc(50% - 45px) exit calc(50% + 5px);
            }
            .cat:not(.pushed) :is(.cat-in > h1, .cat-body h2) { opacity: var(--cat-edge, 1); }
          }
          :host(.under) :is(.status, .cat-batt) { opacity: 1; text-shadow: var(--hemma-status-shadow, 0 0 6px rgba(0,0,0,0.30), 0 0.5px 1.5px rgba(0,0,0,0.22)); }
          :host(.under) .cat-batt { filter: drop-shadow(0 0 3px rgba(0,0,0,0.30)); }
          :host(.hv.under) :is(.status, .cat-batt) { text-shadow: none; filter: none; }
          /* Tablet glass, matched pixel for pixel against a reference (harnesses/glasslab): a blur mixed 26% toward a
             NEUTRAL gray (a tinted gray turned every room photo blue); one crisp light pixel top and bottom with a softer one inside it and a faint glow. Half-point shadows,
             not masked rings: those round to two device pixels wherever the pill lands on a fraction. */
          :host {
            --hemma-pill-backdrop: var(--hemma-perf-none, blur(12px) saturate(1.45));
            --hemma-pill-fill: var(--hv-tab-fill, var(--hemma-perf-pill, rgba(108,108,108,0.26)));
            --hemma-nav-active-fill: var(--hv-nav-active, rgba(0,0,0,0.26));
            --hemma-pill-edge: transparent;
            /* The glass is flat a couple of pixels inside the edge: only a short falloff, no deep glow band. */
            --hemma-pill-rim: inset 0 2px 2px -1px rgba(255,255,255,0.07), inset 0 -2px 2px -1px rgba(255,255,255,0.07);
            --hemma-nav-label-inactive-opacity: 1;
          }
          .bar { font-family: var(--primary-font-family, -apple-system, system-ui); }
          .label { font-weight: 500; font-size: 17px; }
          .route.toggle .label { opacity: 1; }
          /* The edge, placed and toned against reference pixels (glasslab option H): a light line on the glass's outermost
             row along the top and bottom, and a dark line on the pixel just OUTSIDE the glass, strongest mid-end; both full
             half-point rings faded by vertical masks, so they follow the curve without a seam. */
          .glass::after, .cat-chrome.cap::after {
            content: ""; position: absolute; border-radius: 9999px; pointer-events: none; z-index: 0;
            padding: 0; border: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none;
          }
          /* The light line is the glass itself brightened (1.2x what is behind it, so it takes that color): a
             half-point ring of backdrop brightness beside the glass, faded out a quarter of the way round the curve. */
          .bar > .rim, .cat-chrome > .cap-rim, .bar > .rim-in, .cat-chrome > .cap-rim-in {
            display: block; position: absolute; inset: 0.5px; z-index: 0; border-radius: 9999px; pointer-events: none;
            width: auto; height: auto; padding: 1px; box-sizing: border-box; background: none; box-shadow: none;
            -webkit-backdrop-filter: var(--hemma-perf-none, brightness(1.3)); backdrop-filter: var(--hemma-perf-none, brightness(1.3));
            -webkit-mask: linear-gradient(to bottom, #000 0%, rgba(0,0,0,.3) 10%, transparent 22%, transparent 78%, rgba(0,0,0,.3) 90%, #000 100%), linear-gradient(#000 0 0), linear-gradient(#000 0 0) content-box;
            -webkit-mask-composite: source-in, source-out;
            mask: linear-gradient(to bottom, #000 0%, rgba(0,0,0,.3) 10%, transparent 22%, transparent 78%, rgba(0,0,0,.3) 90%, #000 100%), linear-gradient(#000 0 0), linear-gradient(#000 0 0) content-box;
            mask-composite: intersect, subtract;
          }
          /* iOS WebKit draws a half-point ring as one crisp pixel; Chrome rounds its bottom edge away, so it keeps a full point. */
          .bar > .rim-in, .cat-chrome > .cap-rim-in { display: none; }
          /* On iOS, two rows: the outer pixel at 1.315x, the one inside it at 1.16x. */
          @supports (-webkit-touch-callout: none) {
            .bar > .rim, .cat-chrome > .cap-rim { padding: 0.5px; -webkit-backdrop-filter: var(--hemma-perf-none, brightness(1.38)); backdrop-filter: var(--hemma-perf-none, brightness(1.38)); }
            .bar > .rim-in, .cat-chrome > .cap-rim-in { display: block; inset: 1px; padding: 0.5px;
              -webkit-backdrop-filter: var(--hemma-perf-none, brightness(1.2)); backdrop-filter: var(--hemma-perf-none, brightness(1.2)); }
          }
          .glass::after, .cat-chrome.cap::after {
            inset: -0.5px; box-shadow: inset 0 0 0 0.5px rgba(0,0,0,0.58);
            -webkit-mask: linear-gradient(to bottom, transparent 8%, rgba(0,0,0,.6) 20%, #000 32%, #000 68%, rgba(0,0,0,.6) 80%, transparent 92%); mask: linear-gradient(to bottom, transparent 8%, rgba(0,0,0,.6) 20%, #000 32%, #000 68%, rgba(0,0,0,.6) 80%, transparent 92%);
          }
          /* The bar clips to its shape, so the glass gives up half a point and the dark line lands on the bar's own edge. */
          .bar > .glass { inset: 0.5px; }
          .cat-chrome.cap::before { inset: 0.5px; }
          .cat-chrome.cap::after { inset: 0; }
          :host(.hv) :is(.glass, .cat-chrome.cap)::after, :host(.hv) .bar > :is(.rim, .rim-in), :host(.hv) .cat-chrome > :is(.cap-rim, .cap-rim-in) { display: none !important; }
          :host(.hv) .bar > .glass, :host(.hv) .cat-chrome.cap::before { box-shadow: none !important; }

          .cat.pushed .cat-veil {
            height: calc(var(--hemma-chrome-row-center-tablet, 54.5px) + 30.5px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
            background: none; -webkit-backdrop-filter: var(--hemma-perf-none, blur(30px) saturate(1.3) brightness(0.72)); backdrop-filter: var(--hemma-perf-none, blur(30px) saturate(1.3) brightness(0.72));
            -webkit-mask-image: none; mask-image: none;
          }
          :host(.hv) .cat.pushed .cat-veil { height: calc(var(--hemma-chrome-row-center-tablet, 54.5px) + 44px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); background: var(--hv-veil, none); }
          :host(.hv) .cat .cat-in { transition: translate .42s cubic-bezier(0.25, 0.1, 0.25, 1); }
          :host(.hv) .cat.lifted .cat-in { translate: 0 calc(-1 * var(--hv-push-up, 0px)); }
          .hv-bk { position: sticky; top: var(--bk-t, 0px); height: 0; z-index: 3; pointer-events: none; transition: top .42s cubic-bezier(0.25, 0.1, 0.25, 1); }
          .cat.lifted .hv-bk { top: calc(var(--bk-t, 0px) + var(--hv-push-up, 0px)); }
          .hv-bk > .side-back { position: absolute !important; left: 0 !important; top: var(--bk-off, 0px) !important; }
          :host(.hv) .cat.lifted.now .cat-in { transition: none; }
          .cat-mini { line-height: 22px;
            top: calc(var(--hemma-chrome-row-center-tablet, 54.5px) - 11px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
        `;
      if (this._variant === 'tablet') return shared + tabletCss;
      const sideCss = tabletCss.slice(tabletCss.indexOf('/*SIDE-START*/'), tabletCss.indexOf('/*SIDE-END*/'));
      // The Mac draws the iPad's pill; only its row, clock and sidebar stay its own.
      const pillCss = tabletCss.slice(tabletCss.indexOf('          .bar {'), tabletCss.indexOf('/*SIDE-START*/'))
        + tabletCss.slice(tabletCss.indexOf('          :host {\n            --hemma-pill-backdrop'), tabletCss.indexOf('          .cat.pushed .cat-veil {'))
        + `
        :host {
          top: calc(var(--hemma-chrome-row-center-desktop, 56px) - var(--hemma-nav-pill-height-tablet, 46px) / 2
            + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
          left: var(--hemma-content-left, 0px);
          --hemma-nav-reserve-current: var(--hemma-chrome-side-reserve-desktop, 240px);
          --hemma-nav-bar-max: min(calc(75vw - 35px), calc(100vw - var(--hemma-content-left, 0px)
            - 2 * (var(--hero-gutter, 23px) + var(--hemma-nav-reserve-current, 188px))));
        }
        :host(.hv:not(.base)) .cat:not(.home) .cat-in {
          padding-top: calc(var(--hemma-chrome-row-top-tablet, 46px) + 83px + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px)));
        }
        :host(.hv) .route:not(.active) .label:hover { background: color-mix(in srgb, var(--hemma-nav-active-fill, rgba(0,0,0,0.26)) 45%, transparent); }
      `;
      return shared + pillCss + sideCss + `
        :host { --hemma-chrome-row-top-tablet: calc(var(--hemma-chrome-row-center-desktop, 56px) - 20px);
          --hemma-nav-row-center: var(--hemma-chrome-row-center-desktop, 56px); }
        /* As the tablet: the badges scroll with the page, so the veil only covers the toolbar row. */
        .cat-pills { position: relative; top: auto; z-index: 0; }
        .cat-veil { height: calc(var(--hemma-nav-row-center, 66px) + 30.5px + var(--hv-veil-pad, 0px) + var(--hemma-nav-header-offset, var(--hemma-header-offset, 0px))); }
        /* The room card's clock, rule for rule (hemma_time), so one element can stand in for it everywhere. */
        .status {
          left: 22px; top: 0; z-index: 63; line-height: 1; padding-block: .16em; margin-block: -.16em;
          font-size: var(--hv-clock, var(--hemma-chrome-font-size, 18px)); font-weight: var(--hemma-chrome-font-weight, 700);
          letter-spacing: var(--hv-clock-ls, var(--hemma-time-letter-spacing, 1px)); color: var(--hemma-hero-ink, var(--primary-text-color, #fff)); opacity: 0;
        }
        .status.on { opacity: var(--hemma-time-opacity, 1); }
        :host(.hv) .status { font-weight: 600; translate: 0 var(--hv-clock-dy, 0px); }
        :host(.hv.side-locked) .status { font-size: 22px; }
        :host(.hv.side-locked) .status .hvdt { display: block; position: absolute; left: 0; bottom: 100%; margin-bottom: 2px; font-size: 13px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--hv-sub, rgba(235,235,245,.6)); white-space: nowrap; }
        .status .extra { margin-left: 0; text-transform: none; font-weight: 500; letter-spacing: var(--hemma-time-sub-spacing, .2px); }
        .status .extra::before { content: "\\00b7"; margin: 0 .4em; }
        .status.tight .extra { display: none; }
        :host(.side-locked) .side-close { visibility: hidden; pointer-events: none; }
        .route.toggle { padding: 0 14px 0 0; }
        .route.toggle .label { display: flex; align-items: center; }
        .route.toggle svg { width: 18px; height: 14.25px; display: block; }
      `;
    }
  }

  customElements.define('hemma-nav-bar', HemmaNavBar);
  // The phone's Energy page: the Mac's two cards drawn as one, the total and chart above each device and its bar.
  class HemmaEnergyCard extends HTMLElement {
    setConfig() {}
    getCardSize() { return 8; }
    set hass(h) {
      this._hass = h;
      if (this._started) return;
      this._started = true;
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>
        :host { display: block; padding: 0 var(--hemma-rail-left, 16px); }
        ${ENERGY_CSS}
        .cat-cards.en-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
        .cat-cards.en-row > .cat-en:first-child { border-bottom-left-radius: 0; border-bottom-right-radius: 0; padding-bottom: 4px; }
        .cat-cards.en-row > .cat-en:first-child .lgs { display: none; }
        .cat-cards.en-row > .cat-en + .cat-en { border-top-left-radius: 0; border-top-right-radius: 0; padding-top: 0; }
        .cat-cards.en-row > .cat-en + .cat-en > :is(.k, .sub, .split, .foot) { display: none; }
        .cat-cards.en-row > .cat-en + .cat-en .dvs { overflow: visible; }
      </style><div class="cat-cards"></div>`;
      const row = sr.querySelector('.cat-cards');
      this._cat = 'energy';
      const hv = () => this.classList.toggle('hv', document.documentElement.classList.contains('hemma-hv'));
      hv();
      this._hvMo = new MutationObserver(hv);
      this._hvMo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      this._enRow = row;
      this._energyDevices().then((devices) => { if (devices) { this._enDevs = devices; this._enFresh(true); } else this.style.display = 'none'; });
      this._onVis = () => { if (!document.hidden) this._enFresh(); };
      document.addEventListener('visibilitychange', this._onVis);
    }
    _enFresh(force) {
      if (!this._enDevs || !this._enRow || (!force && (!this.isConnected || Date.now() - (this._enAt || 0) < 60000))) return;
      this._enAt = Date.now();
      this._drawEnergy(this._enRow, this._enDevs);
    }
    disconnectedCallback() { if (this._hvMo) this._hvMo.disconnect(); clearTimeout(this._energyTick); this._cat = null; }
    connectedCallback() {
      if (!this._started) return;
      this._cat = 'energy';
      if (this._hvMo) this._hvMo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      this.classList.toggle('hv', document.documentElement.classList.contains('hemma-hv'));
      this._enFresh();
    }
  }
  HemmaEnergyCard.prototype._energyDevices = HemmaNavBar.prototype._energyDevices;
  HemmaEnergyCard.prototype._drawEnergy = HemmaNavBar.prototype._drawEnergy;
  if (!customElements.get('hemma-energy-card')) customElements.define('hemma-energy-card', HemmaEnergyCard);

  function walkFind(root, selector, out, depth) {
    if (!root || depth > 20 || !root.querySelectorAll) return;
    root.querySelectorAll(selector).forEach((el) => out.push(el));
    root.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) walkFind(el.shadowRoot, selector, out, depth + 1);
    });
  }

  function persistentHost() {
    const found = [];
    walkFind(document, 'ha-app-layout', found, 0);
    for (const el of found) if (el.isConnected) return el;
    return document.body;
  }

  class HemmaNav extends HTMLElement {
    static getStubConfig() { return { variant: 'desktop', routes: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.routes)) {
        throw new Error('hemma-nav: routes array required');
      }
      this._config = config;
      if (this._adoptReady) this._adopt();
    }

    set hass(hass) {
      this._hass = hass;
      if (this._bar) this._bar.hass = hass;
    }

    get hass() { return this._hass; }

    getCardSize() { return 0; }

    connectedCallback() {
      this.style.display = 'none';
      (HemmaNav._live || (HemmaNav._live = new Set())).add(this);
      // HA 2026.10 attaches a conditional's card before checking its condition; the nav bar swapped and the sidebar reopened.
      cancelAnimationFrame(this._adoptRaf);
      this._adoptReady = false;
      this._adoptRaf = requestAnimationFrame(() => { this._adoptRaf = requestAnimationFrame(() => {
        if (!this.isConnected) return;
        this._adoptReady = true;
        this._adopt();
      }); });
    }

    disconnectedCallback() {
      cancelAnimationFrame(this._adoptRaf);
      this._adoptReady = false;
      if (HemmaNav._live) HemmaNav._live.delete(this);
      requestAnimationFrame(() => {
        if (HemmaNav._live && HemmaNav._live.size) return;
        if (HemmaNav._bar) { HemmaNav._bar.remove(); HemmaNav._bar = null; }
      });
    }

    _adopt() {
      if (!this._config || !this.isConnected) return;
      const variant = this._config.variant === 'tablet' ? 'tablet' : 'desktop';

      let bar = HemmaNav._bar;
      if (bar && bar._variant !== variant) { bar.remove(); bar = null; }

      if (!bar) {
        bar = document.createElement('hemma-nav-bar');
        bar.setConfig(this._config);
        HemmaNav._bar = bar;
      } else {
        bar.updateConfig(this._config);
      }

      const host = persistentHost();
      if (bar.parentNode !== host) host.appendChild(bar);

      this._bar = bar;
      if (this._hass) bar.hass = this._hass;
    }
  }

  customElements.define('hemma-nav', HemmaNav);

  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'hemma-nav',
    name: 'Hemma Navigation',
    description: 'Hemma navigation bar — desktop labels or tablet glass pill',
  });
})();

(function () {
  // The table may load before or after this file, so look it up per call.
  var _hemmaT = function (k, en, v) {
    if (typeof window._hemmaT === 'function') return window._hemmaT(k, en, v);
    var s = String(en);
    if (v) for (var p in v) s = s.split('{' + p + '}').join(String(v[p]));
    return s;
  };
  var _hemmaL = function (k, en) {
    var h = document.querySelector('home-assistant');
    var v = h && h.hass && h.hass.localize && h.hass.localize(k);
    return (v && v !== k) ? v : en;
  };
  if (window.hemmaPopup) return;

  var SHEET_MAX = 768;

  function morphOn() {
    try {
      var q = new URLSearchParams(location.search).get('hemma_morph');
      if (q === '1' || q === '0') localStorage.setItem('hemma_morph', q);
      return localStorage.getItem('hemma_morph') !== '0';
    } catch (e) { return false; }
  }
  morphOn();

  function flagOn() {
    if (typeof window.HEMMA_POPUP === 'boolean') return window.HEMMA_POPUP;
    try {
      var q = new URLSearchParams(location.search).get('hemma_popup');
      if (q === '1') return true;
      if (q === '0') return false;
      return localStorage.getItem('hemma_popup') !== '0';
    } catch (e) { return true; }
  }


  var FOREIGN = /([^\w.#-]|^)(ha-adaptive-dialog|ha-bottom-sheet|ha-dialog|wa-dialog|wa-drawer)(?![\w-])/g;
  function retarget(css) { return String(css == null ? '' : css).replace(FOREIGN, '$1.surface'); }

  var BASE_CSS = `
    .tip { position: fixed; z-index: 1000; transform: translate(-50%, -100%); padding: 4px 8px; border-radius: 6px; background: #fff; color: #111;
      font: 400 14px/1.25 var(--hemma-font, -apple-system, system-ui, sans-serif); white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity .12s ease;
      box-shadow: 0 2px 8px rgba(0,0,0,0.25); }
    .cornerx { position: absolute; top: 16px; left: 16px; z-index: 6; transform: translateZ(0); -webkit-backface-visibility: hidden; width: 44px; height: 44px; border: 0; padding: 0; border-radius: 50%; display: none; place-items: center; cursor: pointer; color: #fff;
      background-color: rgba(255,255,255,0.135); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Cdefs%3E%3ClinearGradient id='t' x1='0' x2='1'%3E%3Cstop offset='0.000' stop-color='white' stop-opacity='0.000'/%3E%3Cstop offset='0.030' stop-color='white' stop-opacity='0.060'/%3E%3Cstop offset='0.067' stop-color='white' stop-opacity='0.080'/%3E%3Cstop offset='0.117' stop-color='white' stop-opacity='0.085'/%3E%3Cstop offset='0.179' stop-color='white' stop-opacity='0.210'/%3E%3Cstop offset='0.250' stop-color='white' stop-opacity='0.305'/%3E%3Cstop offset='0.329' stop-color='white' stop-opacity='0.330'/%3E%3Cstop offset='0.413' stop-color='white' stop-opacity='0.415'/%3E%3Cstop offset='0.500' stop-color='white' stop-opacity='0.500'/%3E%3Cstop offset='0.587' stop-color='white' stop-opacity='0.415'/%3E%3Cstop offset='0.671' stop-color='white' stop-opacity='0.330'/%3E%3Cstop offset='0.750' stop-color='white' stop-opacity='0.305'/%3E%3Cstop offset='0.821' stop-color='white' stop-opacity='0.210'/%3E%3Cstop offset='0.883' stop-color='white' stop-opacity='0.085'/%3E%3Cstop offset='0.933' stop-color='white' stop-opacity='0.080'/%3E%3Cstop offset='0.970' stop-color='white' stop-opacity='0.060'/%3E%3Cstop offset='1.000' stop-color='white' stop-opacity='0.000'/%3E%3C/linearGradient%3E%3ClinearGradient id='b' x1='0' x2='1'%3E%3Cstop offset='0.000' stop-color='white' stop-opacity='0.000'/%3E%3Cstop offset='0.117' stop-color='white' stop-opacity='0.000'/%3E%3Cstop offset='0.179' stop-color='white' stop-opacity='0.030'/%3E%3Cstop offset='0.250' stop-color='white' stop-opacity='0.305'/%3E%3Cstop offset='0.329' stop-color='white' stop-opacity='0.320'/%3E%3Cstop offset='0.413' stop-color='white' stop-opacity='0.455'/%3E%3Cstop offset='0.500' stop-color='white' stop-opacity='0.450'/%3E%3Cstop offset='0.587' stop-color='white' stop-opacity='0.455'/%3E%3Cstop offset='0.671' stop-color='white' stop-opacity='0.320'/%3E%3Cstop offset='0.750' stop-color='white' stop-opacity='0.305'/%3E%3Cstop offset='0.821' stop-color='white' stop-opacity='0.030'/%3E%3Cstop offset='0.883' stop-color='white' stop-opacity='0.000'/%3E%3Cstop offset='1.000' stop-color='white' stop-opacity='0.000'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M.5 22A21.5 21.5 0 0 1 43.5 22' fill='none' stroke='url(%23t)'/%3E%3Cpath d='M43.5 22A21.5 21.5 0 0 1 .5 22' fill='none' stroke='url(%23b)'/%3E%3C/svg%3E"), linear-gradient(to bottom, rgba(255,255,255,0.15), rgba(255,255,255,0.07) 6%, rgba(255,255,255,0.025) 12%, rgba(255,255,255,0) 18%), linear-gradient(to top, rgba(255,255,255,0.11), rgba(255,255,255,0.05) 6%, rgba(255,255,255,0.015) 12%, rgba(255,255,255,0) 18%); background-size: 100% 100%;
      box-shadow: -1px 0 0 -0.4px rgba(0,0,0,0.28), 1px 0 0 -0.4px rgba(0,0,0,0.28);; -webkit-tap-highlight-color: transparent; }
    .cornerx i.sfx { display: block; width: 16.5px; height: 16.5px; background: currentColor; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 15.4919 15.5008\'%3E%3Cpath d=\'M14.0014 0.270525L0.25774 14.0121C-0.069664 14.3395-0.0800148 14.9113 0.25774 15.2491C0.603734 15.5847 1.16518 15.5847 1.50294 15.2491L15.2363 1.51572C15.5719 1.17797 15.5823 0.606169 15.2363 0.270525C14.8882-0.0568789 14.3371-0.0672297 14.0014 0.270525ZM15.2363 14.0121L1.50294 0.270525C1.16518-0.0568789 0.593384-0.0672297 0.25774 0.270525C-0.069664 0.616519-0.069664 1.17797 0.25774 1.51572L14.0014 15.2491C14.3267 15.5847 14.8985 15.5847 15.2363 15.2491C15.5719 14.901 15.5719 14.3395 15.2363 14.0121Z\'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 15.4919 15.5008\'%3E%3Cpath d=\'M14.0014 0.270525L0.25774 14.0121C-0.069664 14.3395-0.0800148 14.9113 0.25774 15.2491C0.603734 15.5847 1.16518 15.5847 1.50294 15.2491L15.2363 1.51572C15.5719 1.17797 15.5823 0.606169 15.2363 0.270525C14.8882-0.0568789 14.3371-0.0672297 14.0014 0.270525ZM15.2363 14.0121L1.50294 0.270525C1.16518-0.0568789 0.593384-0.0672297 0.25774 0.270525C-0.069664 0.616519-0.069664 1.17797 0.25774 1.51572L14.0014 15.2491C14.3267 15.5847 14.8985 15.5847 15.2363 15.2491C15.5719 14.901 15.5719 14.3395 15.2363 14.0121Z\'/%3E%3C/svg%3E") center / contain no-repeat; }
    :host([hv]:not([hvl])) .cornerx { background-color: rgba(255,255,255,0.14); background-image: none; box-shadow: none; }
    :host([hvl]) .cornerx { background-color: var(--hv-btn-c, rgba(255,255,255,0.5)); background-image: none; box-shadow: none; color: #1c1c1e; }
    :host([corner-x]:not([deep])) .cornerx { display: grid; }
    :host([picking]) .cornerx, :host([picking]) .grab { display: none !important; }
    @media (hover: hover) { .cornerx:hover { filter: brightness(1.12); } }
    :host {
      position: fixed;
      inset: 0;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
      z-index: var(--hemma-popup-z, 2147483000);
      display: none;
      color: var(--primary-text-color, #fff);
      --hemma-popup-grain-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='discrete' tableValues='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
    }
    :host([open]) { display: block; }

    .scrim {
      position: absolute;
      inset: 0;
      background: var(--hemma-popup-scrim, var(--mdc-dialog-scrim-color, rgba(0, 0, 0, 0.40)));
      backdrop-filter: var(--hemma-popup-scrim-backdrop, var(--hemma-scrim-backdrop, blur(6px) saturate(1.35)));
      -webkit-backdrop-filter: var(--hemma-popup-scrim-backdrop, var(--hemma-scrim-backdrop, blur(6px) saturate(1.35)));
      opacity: 0;
      /* Deliberately slower than the pane and on its own curve: the panel
         arrives, then the room settles back behind it. Sharing the pane's
         260ms is what made the blur read as a snap. */
      transition: opacity var(--hemma-popup-scrim-enter, 480ms)
                  var(--hemma-popup-scrim-ease, cubic-bezier(0.25, 0.6, 0.3, 1));
    }
    :host([shown]) .scrim { opacity: 1; }
    /* Grown from a tile, the panel dims the room: measured at 34% black, no blur. */
    :host([morph]) .scrim {
      background: var(--hemma-morph-scrim, rgba(0, 0, 0, 0.32));
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      transition-duration: var(--hemma-morph-scrim-enter, 280ms);
      transition-timing-function: ease-out;
    }
    /* Out faster than in, and inside the 400ms teardown or it gets cut off. */
    :host([closing]) .scrim {
      transition-duration: var(--hemma-popup-scrim-exit, 200ms);
      transition-timing-function: ease-in;
    }

    .layer {
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      pointer-events: none;
    }

    .surface {
      pointer-events: auto;
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: var(--popup-min-width, 580px);
      max-width: min(var(--popup-max-width, 600px), calc(100vw - 16px));
      margin-top: var(--hemma-popup-top, 112px);
      max-height: calc(100svh - var(--hemma-popup-top, 112px) - 8px - var(--safe-area-inset-bottom, 0px));
      border-radius: var(--hemma-popup-radius, 38px);
      background: transparent;
      overflow: hidden;
    }
    /* Below the two-column breakpoint fluid content has no intrinsic width; a popup that sizes to its content names what to use. */
    @media (max-width: 900px) {
      .surface { width: var(--popup-min-width-narrow, var(--popup-min-width, 580px)); }
    }
    /* A landscape tablet is wide but short: 112px above the sheet plus the
       header was 22% of the screen gone before any content. The offset follows
       the height it has to fit into, not the width. */
    @media (max-height: 900px) and (min-width: 601px) {
      :host { --hemma-popup-top: 64px; }
    }
    @media (max-height: 720px) and (min-width: 601px) {
      :host { --hemma-popup-top: 40px; }
    }

    /* The frost is a sibling of the content, not a wrapper around it. As an
       ancestor it would make every backdrop-filter inside the popup a silent
       no-op, which is what pinned --hemma-glass-pill-backdrop to none. */
    .glass {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      animation: hemma-popup-fade var(--hemma-popup-enter, 260ms) ease-out;
      isolation: isolate;
      box-shadow: var(--hemma-popup-shadow,
        0 12px 32px -16px rgba(0, 0, 0, 0.32));
      background: var(--hemma-perf-popup, var(--hemma-popup-tint,
        rgba(0, 0, 5, 0.16)));
    }
    :host(:not([flat])) .glass {
      backdrop-filter: var(--hemma-perf-popup-bf, var(--hemma-popup-backdrop,
        var(--hemma-surface-backdrop, blur(28px) saturate(60%) brightness(0.78))));
      -webkit-backdrop-filter: var(--hemma-perf-popup-bf, var(--hemma-popup-backdrop,
        var(--hemma-surface-backdrop, blur(28px) saturate(60%) brightness(0.78))));
    }
    :host([hv]) { --hemma-perf-popup: initial; --hemma-perf-popup-bf: initial; --hemma-perf-stage: initial; }
    :host([solid]) .glass { background: linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.3) 100%), rgb(var(--hemma-popup-solid)) !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
    :host([solid]) .glass::before, :host([solid]) .glass::after { display: none; }
    :host([solid]) .cornerx { background-color: rgba(255,255,255,0.2) !important; background-image: none !important; box-shadow: none !important; color: #fff !important; }
    :host([flat]) .glass { background: var(--hemma-popup-tint-flat, rgba(8, 8, 12, 0.24)); }
    /* HomeView by day: a light flat card, and the panels inside swap their white ink for dark. */
    :host([hv]:not([hvl])) { --hemma-popup-tint: color-mix(in oklab, var(--hv-bg) 90%, rgb(255 255 255)) !important; --hemma-popup-backdrop: none !important; --hv-pd: 255,255,255; --hemma-popup-shadow: 0 28px 64px -18px rgba(0,0,0,.55), 0 10px 22px -10px rgba(0,0,0,.35), 0 0 0 .5px rgba(255,255,255,.12) !important; }
    :host([hv][hvd]) { --hemma-popup-tint: color-mix(in oklab, var(--hv-bg) 22%, rgb(28 28 30)) !important; --hv-pd: 118,118,128; }
    :host([hv][hvd]) { --hv-slab: color-mix(in oklab, var(--hv-bg) 40%, rgb(52 54 52)); --hv-slab-group: rgba(255,255,255,0.06); --hv-plant-slab: var(--hv-slab); --hv-tile: var(--hv-slab-group); }
    :host([hv][hvl]) { --hv-slab: color-mix(in oklab, var(--hv-bg) 8%, #fff); --hv-slab-group: rgba(0,0,0,0.04); }
    :host([hv]:not([hvd]):not([hvl])) { --hv-slab: color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 90%, #fff) 70%, #000); --hv-slab-group: rgba(255,255,255,0.07); }
    :host([hv][stage]) { --hemma-stage-dim: var(--hemma-popup-tint); --hemma-stage-backdrop: blur(0px) saturate(1); }
    :host([hvl]) { --hv-glyph: #1c1c1e; --hv-pk: 0,0,0; --hv-pk2: 60,60,67; --hv-pd: 120,120,128; --hv-pi: #1c1c1e;
      --primary-text-color: #1c1c1e; --secondary-text-color: rgba(60,60,67,0.6); --hemma-popup-grain: 0; --hemma-popup-grain-dark: 0; }
    :host([hvl]) { --hv-tile: #fff; --hv-tile-head: #1c1c1e; --hv-photo-sh: none; --hv-plant-slab: transparent; --hv-pill-bg: #fff; --hv-pill-ink: #0a8a94; --hv-glow-op: .3; --hv-spk-bg: color-mix(in oklab, var(--hv-bg, #97a9ae) 10%, rgb(252,252,253)); --hv-spk-bf: none; --hv-spk-sh: 0 0 0 0.5px rgba(0,0,0,0.08), 0 18px 40px -16px rgba(0,0,0,0.3); --hv-spk-row: rgba(0,0,0,0.05); --hv-spk-on: #fff; --hv-spk-f: rgba(0,0,0,0.05); --hv-spk-fon: rgba(0,0,0,0.07); --hv-veil-bg: color-mix(in oklab, var(--hv-bg, #97a9ae) var(--hv-pop-mix, 40%), rgba(248,247,245,0.9)); --hv-veil-bf: blur(20px) saturate(1.2); --hv-veil-line: rgba(0,0,0,0.1); --hv-sub2: rgba(60,60,67,0.6); --hemma-stage-dim: color-mix(in oklab, var(--hv-bg, #97a9ae) var(--hv-pop-mix, 40%), rgb(248,247,245)); --hemma-stage-backdrop: none; --hv-btn-c: rgba(0,0,0,0.06); --hv-btn-img: none; --hv-btn-sh: none; --hv-pm-sh: none; --hv-pm-bg: rgba(0,0,0,0.07); --hemma-popup-tint: color-mix(in oklab, var(--hv-bg, #97a9ae) var(--hv-pop-mix, 40%), rgb(248,247,245)) !important; --hemma-popup-tint-flat: color-mix(in oklab, var(--hv-bg, #97a9ae) var(--hv-pop-mix, 40%), rgb(248,247,245)) !important; --hemma-popup-backdrop: none !important; --hemma-surface-backdrop: none !important; }
    :host([hv]) { --hv-batt-chg-ink: rgba(var(--hv-pk2, 235,235,245),0.6); }
    :host([hv]:not([hvl]):not([hvd])) { --hv-plant-list: rgba(0,0,0,0.24); --hv-plant-pill: rgba(0,0,0,0.22); --hv-plant-bad: #FFC27A; --hv-plant-ico: rgba(255,255,255,0.88); --hv-plant-pill-ink: rgba(255,255,255,0.92); --hv-plant-btn: rgba(255,255,255,0.9); --hv-plant-btn-ink: #0a7d86; }
    :host([hv]:not([hvl])) { --hv-btn-img: none; --hv-btn-sh: none; --hv-btn-c: rgba(255,255,255,0.14); }
    :host([hv]) { --hv-lpill-img: none; --hv-lpill-rim: none; }
    :host([hvl][morph]) .scrim, :host([hvl]) .scrim { background: rgba(0,0,0,0.18); }
    /* A third of the room's contrast washed out, toward dark gray so the screen never brightens. localStorage hemma_glass = 'dark' restores the black dim. */
    :host([lightglass][morph]) .scrim { background: var(--hemma-popup-veil, rgba(46, 46, 50, 0.33)); }

    /* A mix-blend-mode layer makes the browser read the backdrop back and
       composite the subtree as one group, and zero opacity does not remove it -
       an invisible grain costs exactly what a visible one costs. Every widget
       popup runs at grain 0, so the layer has to be able to go entirely. */
    .glass::before, .glass::after {
      content: var(--hemma-popup-grain-content, none);
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background-image: var(--hemma-popup-grain-image);
      background-size: 180px 180px;
    }
    /* overlay is midpoint-relative and goes weak on dark ground; screen falls
       off the opposite way, so the pair holds roughly flat across the ramp. */
    .glass::before { mix-blend-mode: overlay; opacity: var(--hemma-popup-grain, 0.10); }
    .glass::after  { mix-blend-mode: screen;  opacity: var(--hemma-popup-grain-dark, 0.04); }

    /* Decoration, off by default - the popups read flat now, matching HA's
       dialogs. Set --hemma-popup-rim to a box-shadow to bring it back. */
    .rim {
      display: var(--hemma-popup-rim-display, none);
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      animation: hemma-popup-fade var(--hemma-popup-enter, 260ms) ease-out;
      box-shadow: var(--hemma-popup-rim,
        inset 0 1px 0 -0.5px rgba(255, 255, 255, 0.34),
        inset 0 8px 14px -12px rgba(255, 255, 255, 0.22),
        inset 0 -1px 0 -0.5px rgba(255, 255, 255, 0.11),
        inset 1px 0 0 -0.5px rgba(255, 255, 255, 0.13),
        inset -1px 0 0 -0.5px rgba(255, 255, 255, 0.13));
    }

    :host([closing]) .surface { animation: hemma-popup-out 140ms ease-in forwards; }
    .sbveil { position: absolute; left: 0; right: 0; top: 0; height: var(--hemma-sat, env(safe-area-inset-top, 0px)); z-index: 20; pointer-events: none; opacity: 0; transition: opacity .22s ease;
      -webkit-backdrop-filter: blur(20px) saturate(1.3); backdrop-filter: blur(20px) saturate(1.3); background: rgba(36,36,40,0.32); }
    /* The same veil as a popup's pinned title (hemma-cards VEIL), so the status bar and the title read as one band. */
    .surface.sbv .sbveil { opacity: 1; }

    @keyframes hemma-popup-fade {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes hemma-popup-out {
      from { opacity: 1; }
      to   { opacity: 0; }
    }
    /* Transform, deliberately - a margin slide relayouts every frame and drops
       them. No opacity here: opacity below 1 makes the surface a backdrop root
       and kills the frost inside it, which is what HA's own drawer does wrong. */
    @keyframes hemma-sheet-in {
      from { transform: translateY(100%); }
      to   { transform: translateY(0); }
    }
    @keyframes hemma-sheet-out {
      from { transform: translateY(0); }
      to   { transform: translateY(100%); }
    }

    /* The entrance starts off-screen, so anything that stalls the animation
       clock would strand the surface there. Opting out restores the resting
       state, which is the laid-out one. */
    @media (prefers-reduced-motion: reduce) {
      .surface, .glass, .rim, .content { animation: none !important; }
      .scrim { transition: none !important; }
    }

    .grab { display: none; }

    /* .glass is absolutely positioned, so it paints above in-flow siblings.
       .content escapes that only because animating opacity makes it paint in
       the positioned step; the header has no animation, so it needs this or
       the frost fades in over the title. */
    /* The header was never part of the entrance. .content animates, and in a
       widget popup even that is off because each plate animates itself - so the
       close, the actions and the title were simply present on frame one while
       everything under them faded in. They arrive with the first plate now. */
    /* The same depth entrance the plates use, so the chrome arrives as part of
       the popup rather than ahead of it. */
    @keyframes hemma-popup-chrome-in {
      from { opacity: 0; transform: perspective(900px) translateZ(-70px); }
      to   { opacity: 1; transform: perspective(900px) translateZ(0); }
    }
    .header {
      flex: 0 0 auto;
      position: relative;
      z-index: 1;
    }
    /* On each control, never on .header. An animated opacity on an ANCESTOR
       paints the subtree into its own layer and every backdrop-filter inside it
       has nothing left to sample - animating the bar would flatten the close
       button's frost for the length of its own entrance. */
    .header-close,
    .header-content,
    .header-actions {
      animation: var(--hemma-popup-chrome-enter, none);
    }
    @media (prefers-reduced-motion: reduce) {
      .header-close, .header-content, .header-actions { animation: none; }
    }
    .header[hidden] { display: none; }
    .header-bar {
      position: relative;
      display: flex;
      flex-direction: row;
      align-items: center;
      /* The close control set this height; without it the title would sit against the top edge. */
      min-height: 44px;
      /* The close glyph's ink sits on the same left margin as the body content
         (8px container + 26px card gutter = 34px), so the popup has one left
         edge instead of three. Measured, not derived: the glyph's ink starts
         5/24 into its own box, so 17px of bar padding is what lands it on 34. */
      /* The SAME gutter the content pads by. These were two independent
         numbers, so every popup that padded its content differently put the
         close button somewhere else, and each one had to be found and tuned by
         hand. One value, read by both, cannot disagree. */
      padding: 0 var(--hemma-popup-gutter, 26px);
      box-sizing: border-box;
    }
    /* Room under the row, so the close control is not against the edge of the
       header and the title has somewhere to breathe. */
    .header { padding-bottom: var(--hemma-popup-header-gap, 10px); }
    .header-nav, .header-actions {
      flex: none;
      min-width: 0;
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 4px;
    }
    /* The close glyph sits 25px in because a 24px icon is centered in a 48px
       target. An action pill has no such target, so without this it lands 8px
       from the edge and crowds the 28px corner radius. */
    .header-actions { padding-right: var(--hemma-popup-header-actions-pad, 12px); }
    /* Centered on the BAR, not between the nav and the actions - those are
       different widths, so centering between them is off by half the difference.
       Absolute, so the actions cannot push it; pointer-events off so it never
       eats a tap meant for the close control. */
    .header-content {
      position: absolute;
      /* Centered with auto margins, NOT a translate. The chrome entrance
         animates transform, and its final keyframe replaced a centering
         translateX(-50%) outright - which shifted the title right by half its
         own width once the animation settled. Nothing here may use transform. */
      left: 0;
      right: 0;
      margin-inline: auto;
      width: fit-content;
      max-width: calc(100% - 132px);
      padding: 10px 4px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 48px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
      pointer-events: none;
    }
    /* .header-content is out of the flow now, so the actions need to be told
       to hold the trailing edge rather than sliding up against the close. */
    .header-actions { margin-left: auto; }
    .header-eyebrow {
      font-size: var(--ha-font-size-m, 14px);
      line-height: 16px;
      color: var(--hemma-popup-header-subtitle-color,
        var(--secondary-text-color, rgba(255, 255, 255, 0.55)));
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .header-title {
      font-size: var(--hemma-popup-header-title-size, 22px);
      line-height: var(--ha-line-height-condensed, 1.2);
      font-weight: var(--ha-font-weight-medium, 500);
      color: var(--hemma-popup-header-title-color,
        var(--primary-text-color, #fff));
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .header-eyebrow:empty, .header-title:empty { display: none; }
    /* A circle and a rectangle set to the same x do not read as aligned: the
       circle's edge is a tangent and only its widest point reaches the margin,
       so it looks further left than the flat edge beside it. A few pixels of
       indent is what makes them read as one gutter. */
    /* One gutter, two widths. A popup sets the desktop value; the phone value
       is the same for all of them because the content cards narrow together. */
    :host { --hemma-popup-gutter: var(--hemma-popup-gutter-wide, 26px);
            --hemma-popup-value-gap: var(--hemma-popup-value-gap-wide, 0px); }
    @media (max-width: 600px) {
      :host { --hemma-popup-gutter: var(--hemma-popup-gutter-phone, 14px);
              --hemma-popup-value-gap: 0px; }
    }
    .header-close {
      transition: opacity 0.16s ease;
      appearance: none;
      -webkit-appearance: none;
      background: none;
      border: 0;
      margin: 0;
      padding: 0;
      width: 48px;
      height: 48px;
      flex: none;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      cursor: pointer;
      position: relative;
      isolation: isolate;
      color: var(--hemma-popup-header-title-color,
        var(--primary-text-color, #fff));
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    }
    .header-close[hidden] { display: none; }
    .header-close svg {
      width: 24px;
      height: 24px;
      display: block;
      fill: currentColor;
    }
    /* HA's ha-icon-button: a currentColor disc at opacity 0 that comes up to
       0.1 on hover. Never visible at rest, so it never shows on a phone. */
    .header-close::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 50%;
      background-color: currentColor;
      opacity: 0;
      pointer-events: none;
      z-index: -1;
    }
    @media (hover: hover) {
      .header-close:hover:not([disabled])::after { opacity: 0.1; }
    }

    /* A chart fetches history first, so the shell is hidden and cross-dissolves
       in. The rule cannot live here - a popup's chart sits inside a
       button-card's shadow root, so this selector matches nothing. What stays
       is the safety net below, which walks shadow roots. */

    .content {
      /* Every ha-card inherits the theme's --ha-card-backdrop-filter and lays a
         SECOND one over .glass - the haze under the header. Null the VARIABLE,
         not the property: it is what ha-card's own :host rule reads, and it
         inherits through shadow boundaries to nested cards. */
      --ha-card-backdrop-filter: none;
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
      outline: none !important;
      /* Above the absolutely positioned glass by order, not only while an animation happens to lift it. */
      position: relative;
      z-index: 1;
      scrollbar-width: none;
      -ms-overflow-style: none;
      animation: hemma-popup-fade var(--hemma-popup-enter, 260ms) ease-out;
    }
    .content::-webkit-scrollbar { display: none; }
    .content .container {
      padding: 8px 8px 20px 8px;
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
      outline: none !important;
    }

    hemma-popup-hass { display: none; }

    /* A frameless popup's surface is invisible, so its edges must never show: full screen, content in the old column. */
    @media (min-width: 769px) {
      :host([frameless]) .surface {
        width: 100vw; max-width: none; margin-top: 0; max-height: 100svh; border-radius: 0;
      }
      :host([frameless]) .header {
        position: absolute; top: 0; left: 0; right: 0; z-index: 2;
        padding-top: var(--hemma-popup-top, 112px); padding-bottom: 14px;
      }
      :host([frameless]) .header-bar {
        max-width: var(--popup-max-width, 600px); margin: 0 auto; box-sizing: border-box;
      }
      :host([frameless]) .header::before {
        content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
        opacity: 0; transition: opacity 220ms ease-in-out;
        backdrop-filter: blur(30px) saturate(1.3) brightness(0.72);
        -webkit-backdrop-filter: blur(30px) saturate(1.3) brightness(0.72);
      }
      :host([frameless]) .surface.scrolled .header::before { opacity: 1; }
      :host([frameless]) .content { padding-top: var(--hemma-popup-head-h, 132px); }
      :host([frameless]) .content .container {
        box-sizing: border-box; max-width: var(--popup-max-width, 600px); margin: 0 auto;
        padding-bottom: calc(48px + var(--hemma-sab, env(safe-area-inset-bottom, 0px))) !important;
      }
    }

    @media (max-width: 768px) {
      .layer { align-items: flex-end; }

      /* The sheet's top edge IS the line the popup is cut off at, and the header
         bar has no vertical padding - so the close control sits hard against
         it. A negative value moves the clearance above the button instead. */
      .header-bar { padding-top: var(--hemma-popup-header-top-mobile, 10px); }
      .surface {
        width: 100%;
        max-width: none;
        margin-top: 0;
        /* Full height on every popup, the way more-info sizes its mobile sheet.
           Detents were tried and rejected: a sheet that is sometimes short and
           sometimes tall reads as a bug, and the hero needs the room. */
        height: var(--hemma-sheet-height, calc(100dvh - var(--hemma-sat, env(safe-area-inset-top, 0px))));
        min-height: var(--hemma-sheet-min, calc(100dvh - var(--hemma-sat, env(safe-area-inset-top, 0px))));
        max-height: calc(100dvh - var(--hemma-sat, env(safe-area-inset-top, 0px)));
        border-radius: var(--hemma-sheet-radius, 24px) var(--hemma-sheet-radius, 24px) 0 0;
        box-shadow: none;
        animation: hemma-sheet-in 300ms cubic-bezier(0.32, 0.72, 0, 1);
      }
      .glass, .rim, .content { animation: none; }

      :host([closing]) .surface {
        animation: hemma-sheet-out 220ms ease-in forwards;
      }
      /* A swipe has already put the sheet where the keyframe would end. */
      :host([swipe-out]) .surface { animation: none !important; }
      .grab {
        display: block;
        flex: 0 0 auto;
        padding: 10px 0 2px;
        touch-action: none;
      }
      .grab span {
        display: block;
        width: 36px;
        height: 4px;
        margin: 0 auto;
        border-radius: 2px;
        background: var(--hemma-popup-grabber, rgba(255, 255, 255, 0.28));
      }
      :host([stage]) .layer { align-items: stretch; }
      :host([stage]) .surface {
        height: 100dvh; min-height: 100dvh; max-height: 100dvh; border-radius: 0; animation: none;
        padding: 0; box-sizing: border-box;
      }
      /* Both bars' room is inside the content, so lists scroll under them instead of being cut at the home indicator (--hemma-stage-top). */
      :host([stage]) .content { padding-top: var(--hemma-sat, env(safe-area-inset-top, 0px)); padding-bottom: var(--hemma-sab, env(safe-area-inset-bottom, 0px)); --hemma-stage-top: var(--hemma-sat, env(safe-area-inset-top, 0px)); }
      :host([stage][closing]) .surface { animation: none; }
      /* A phone stage has no glass, so Minimal's solid player color goes on the content, which reaches under both bars and morphs with the popup. */
      :host([stage][solid]) .surface { padding-bottom: 0; }
      :host([stage][solid]) .content { padding-bottom: var(--hemma-sab, env(safe-area-inset-bottom, 0px)); --hemma-stage-solid: none; background: linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.3) 100%), rgb(var(--hemma-popup-solid)); }
      :host([stage]) .glass, :host([stage]) .rim, :host([stage]) .grab { display: none; }
      /* Blur and dim animate as values, never through opacity: iOS shows a fading backdrop-filter as all or nothing. */
      :host([stage]) .scrim {
        opacity: 1; transition: none; background: rgba(0, 0, 0, 0);
        backdrop-filter: blur(0px) saturate(1); -webkit-backdrop-filter: blur(0px) saturate(1);
      }
    }
  `;

  var LIVE_SCAN_MS = 2000;

  function collectLive(root, out) {
    var nodes;
    try { nodes = root.querySelectorAll('[data-hemma-live]'); } catch (e) { return out; }
    for (var i = 0; i < nodes.length; i++) out.push(nodes[i]);
    var kids;
    try { kids = root.querySelectorAll('*'); } catch (e) { return out; }
    for (var j = 0; j < kids.length; j++) {
      if (kids[j].shadowRoot) collectLive(kids[j].shadowRoot, out);
    }
    return out;
  }

  function refreshLive(root, hass, cache) {
    if (!root || !hass) return;
    // A popup with no live markers in its config never scans at all.
    if (cache && cache.none) return;
    var now = Date.now();
    if (!cache) {
      cache = { nodes: null, at: 0 };
    }
    if (!cache.nodes || now - cache.at > LIVE_SCAN_MS) {
      cache.nodes = collectLive(root, []);
      cache.at = now;
    }
    paintLive(cache.nodes, hass);
  }

  function paintLive(nodes, hass) {
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var st = hass.states[el.dataset.hemmaEnt];
      if (!st && el.dataset.hemmaLive !== 'fill') continue;
      if (el.dataset.hemmaLive === 'share') {
        var shSt = hass.states[el.dataset.hemmaEnt];
        var shTot = hass.states[el.dataset.hemmaTotal];
        if (!shSt || !shTot) continue;
        var shV = Number(shSt.state);
        var shT = Number(shTot.state);
        if (isNaN(shV) || isNaN(shT) || shT <= 0) { el.textContent = ''; continue; }
        var shPct = Math.round((shV / shT) * 100);
        var shSfx = el.dataset.hemmaSuffix || '%';
        el.textContent = shPct <= 0 ? ''
          : shSfx.indexOf('{n}') >= 0 ? shSfx.split('{n}').join(String(shPct)) : shPct + shSfx;
        continue;
      }
      if (el.dataset.hemmaLive === 'fill') {
        var fIds;
        try { fIds = JSON.parse(el.dataset.hemmaEnts || '[]'); } catch (e) { continue; }
        var fAttr = el.dataset.hemmaAttr || 'current_position';
        var fVals = [];
        for (var f = 0; f < fIds.length; f++) {
          var fSt = hass.states[fIds[f]];
          if (!fSt) continue;
          var fv = Number((fSt.attributes || {})[fAttr]);
          if (!isNaN(fv)) fVals.push(fv);
        }
        if (!fVals.length) continue;
        var fAvg = 0;
        for (var g = 0; g < fVals.length; g++) fAvg += fVals[g];
        fAvg = Math.max(0, Math.min(100, Math.round(fAvg / fVals.length)));
        el.style.height = (el.dataset.hemmaInvert === '1' ? 100 - fAvg : fAvg) + '%';
        continue;
      }
      if (el.dataset.hemmaLive === 'act') {
        var aspec;
        try { aspec = JSON.parse(el.dataset.hemmaAct || '{}'); } catch (e) { continue; }
        var arules = aspec.rules || [];
        var atest = function (c) {
          var v = c.attr === 'state' ? st.state : (st.attributes || {})[c.attr];
          if (c.has !== undefined) {
            return String(v == null ? '' : v).toLowerCase()
              .indexOf(String(c.has).toLowerCase()) !== -1;
          }
          if (c.eq !== undefined) return v === c.eq;
          return !!v;
        };
        var apick = null;
        for (var ai = 0; ai < arules.length && !apick; ai++) {
          var ar = arules[ai];
          if (atest(ar) && (ar.and || []).every(atest)) apick = ar;
        }
        if (!apick) apick = aspec;
        el.textContent = apick.text != null ? apick.text : '';
        if (apick.color) el.style.color = apick.color;
        el.style.display = apick.text === '' ? 'none' : '';
        continue;
      }
      if (el.dataset.hemmaLive === 'word') {
        var spec;
        try { spec = JSON.parse(el.dataset.hemmaWords || '{}'); } catch (e) { continue; }
        var sw = spec.state && spec.state[st.state];
        if (sw) { el.textContent = sw; continue; }
        var av = Number((st.attributes || {})[spec.attr]);
        if (isNaN(av)) {
          var fw = spec.fallbackState && spec.fallbackState[st.state];
          if (fw) el.textContent = fw;
          continue;
        }
        av = Math.round(av);
        var ex = spec.exact && spec.exact[String(av)];
        el.textContent = ex != null ? ex
          : String(spec.tpl || '{n}').replace('{n}', String(av));
        continue;
      }
      var raw = el.dataset.hemmaAttr === 'state'
        ? st.state : (st.attributes || {})[el.dataset.hemmaAttr];
      var n = Number(raw);
      if (isNaN(n)) continue;
      if (el.dataset.hemmaLive === 'bar') {
        el.style.width = Math.max(0, Math.min(100, n)) + '%';
      } else {
        el.textContent = window.hemmaNum(Math.round(n), 0, 0) + (el.dataset.hemmaSuffix || '');
      }
    }
  }

  class HemmaPopupHass extends HTMLElement {
    set hass(h) {
      this._hass = h;
      var t = this._targets || [];
      for (var i = 0; i < t.length; i++) { if (t[i]) t[i].hass = h; }
      var host = this.getRootNode && this.getRootNode();
      if (host) refreshLive(host, h, this._liveCache || (this._liveCache = {}));
    }
    get hass() { return this._hass; }
    set target(el) { this._targets = el ? [el] : []; }
    get target() { return (this._targets || [])[0] || null; }
    set targets(list) { this._targets = list || []; }
  }
  customElements.define('hemma-popup-hass', HemmaPopupHass);

  class HemmaPopup extends HTMLElement {
    constructor() {
      super();
      // One tooltip for every popup: an icon-only button names itself on hover, as HA's do.
      var tipFor = function (path) {
        for (var i = 0; i < path.length; i++) {
          var n = path[i];
          if (!n || n.nodeType !== 1) continue;
          if (n === this || n.tagName === 'HEMMA-MEDIA-PANEL') return null;
          if (n.dataset && n.dataset.tip) return { el: n, text: n.dataset.tip };
          if (n.hasAttribute('data-notip') || n.classList.contains('back') || n.classList.contains('rback') || n.classList.contains('tg')) return null;
          if ((n.tagName === 'BUTTON' || n.getAttribute('role') === 'button') && n.getAttribute('aria-label') && !n.hasAttribute('data-i')) {
            var r = n.getBoundingClientRect();
            if (r.width > 64 || r.height > 64 || n.textContent.trim()) return null;
            return { el: n, text: n.getAttribute('aria-label') };
          }
        }
        return null;
      }.bind(this);
      var tipT = 0, tipEl = null, tipOn = null;
      var hideTip = function () { clearTimeout(tipT); tipOn = null; if (tipEl) tipEl.style.opacity = '0'; };
      var onTip = (e) => {
        if (e.pointerType !== 'mouse') return;
        var hit = tipFor(e.composedPath());
        if (hit && hit.el === tipOn) return;
        hideTip();
        if (!hit) return;
        tipOn = hit.el;
        tipT = setTimeout(() => {
          if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; this.shadowRoot.appendChild(tipEl); }
          tipEl.textContent = hit.text;
          var r = hit.el.getBoundingClientRect();
          tipEl.style.left = (r.left + r.width / 2) + 'px';
          tipEl.style.top = (r.top - 8) + 'px';
          tipEl.style.opacity = '1';
        }, 400);
      };
      // Move as well as over: a quick pass can skip the over event for a small button.
      this.addEventListener('pointerover', onTip);
      this.addEventListener('pointermove', onTip);
      this.addEventListener('pointerleave', hideTip);
      this.addEventListener('pointerdown', hideTip);
      // HA hands focus back to whatever opened its dialog, and Safari rings that row in blue on return.
      this.addEventListener('hass-more-info', function () {
        var a = document.activeElement;
        while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
        if (a && a !== document.body && a.blur) a.blur();
      }, true);
      var root = this.attachShadow({ mode: 'open' });
      root.innerHTML =
        '<style>' + BASE_CSS + '</style><style id="dyn"></style>' +
        '<div class="scrim" part="scrim"></div>' +
        '<div class="layer">' +
          '<div class="surface" part="surface">' +
          '<div class="sbveil"></div>' +
            '<button type="button" class="cornerx" aria-label="Close"><i class="sfx" aria-hidden="true"></i></button>' +
            '<div class="glass" part="glass"></div>' +
            '<div class="grab"><span></span></div>' +
            '<div class="header" hidden>' +
              '<div class="header-bar">' +
                '<section class="header-nav">' +
                  '<button class="header-close" type="button" aria-label="' + _hemmaL('ui.common.close', 'Close') + '">' +
                    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
                      '<path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"></path>' +
                    '</svg>' +
                  '</button>' +
                '</section>' +
                '<section class="header-content">' +
                  '<div class="header-eyebrow"></div>' +
                  '<div class="header-title"></div>' +
                '</section>' +
                '<section class="header-actions"></section>' +
              '</div>' +
            '</div>' +
            '<div class="content" tabindex="-1"><div class="container"></div></div>' +
            '<div class="rim" part="rim"></div>' +
            '<hemma-popup-hass></hemma-popup-hass>' +
          '</div>' +
        '</div>';

      this.scrim = root.querySelector('.scrim');
      this.surface = root.querySelector('.surface');
      // A panel's header veil stops where its page does, under the status bar; this band carries it to the screen's edge.
      this.addEventListener('hemma-veil', (e) => this.surface.classList.toggle('sbv', !!e.detail));
      const content = this.surface.querySelector('.content');
      if (content) content.addEventListener('scroll', () => this.surface.classList.toggle('sbv', content.scrollTop > 2), { passive: true });
      this.addEventListener('hemma-deep', () => this.surface.classList.remove('sbv'));
      this.container = root.querySelector('.container');
      this.content = root.querySelector('.content');
      this._header = root.querySelector('.header');
      this._headerTitle = root.querySelector('.header-title');
      this._headerEyebrow = root.querySelector('.header-eyebrow');
      this._headerActions = root.querySelector('.header-actions');
      this._headerClose = root.querySelector('.header-close');
      this._headerContent = root.querySelector('.header-content');
      this._dyn = root.querySelector('#dyn');
      this._bridge = root.querySelector('hemma-popup-hass');
      this.content.addEventListener('scroll', () => {
        this.surface.classList.toggle('scrolled', this.content.scrollTop > 2);
      }, { passive: true });
      if (window.ResizeObserver) {
        new ResizeObserver(() => {
          this.surface.style.setProperty('--hemma-popup-head-h', this._header.offsetHeight + 'px');
        }).observe(this._header);
      }

      this._dismissable = true;

      this._onKey = (e) => {
        if (e.key !== 'Escape' && e.key !== 'Esc') return;
        e.stopPropagation();
        this.dismiss();
      };
      this._onNav = () => {
        if (__loc.pathname === this._navPath) return;
        // Leaving the dashboard (Device Info, a Settings link) always closes; the more-info guards are for moves within it.
        var away = (String(__loc.pathname || '').split('/')[1] || '') !== (String(this._navPath || '').split('/')[1] || '');
        var ha = document.querySelector('home-assistant');
        if (!away && ha && ha.shadowRoot && ha.shadowRoot.querySelector('ha-more-info-dialog')) return;
        if (!away && Date.now() - (this._miOpenedAt || 0) < 1000) return;
        this.close();
      };

      // Only a gesture that BEGAN on the scrim dismisses. A tap on a tile can
      // finish on the scrim: the tile re-renders while the tap is dispatching,
      // so the click lands on whatever is underneath. Timing flags have to win
      // that race; where the finger went down does not.
      this.scrim.addEventListener('pointerdown', () => { this._scrimDown = true; }, true);
      document.addEventListener('pointerdown', (e) => {
        if (e.target !== this.scrim) this._scrimDown = false;
      }, true);
      this.scrim.addEventListener('click', () => {
        var began = this._scrimDown;
        this._scrimDown = false;
        if (began) this.dismiss();
      });

      this.content.addEventListener('pointerdown', (e) => {
        this._bgTap = { x: e.clientX, y: e.clientY,
                        slop: e.pointerType === 'mouse' ? 10 : 24 };
      }, true);
      this.content.addEventListener('click', (e) => {
        if (!this._bgDismiss || !this._dismissable) return;
        var d = this._bgTap;
        this._bgTap = null;
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > (d.slop || 10)) return;
        if (this._overWidget(e)) return;
        this.dismiss();
      });
      var closeTap = (e) => {
        var now = Date.now();
        if (now - (this._lastClose || 0) < 400) return;
        this._lastClose = now;
        e.preventDefault();
        e.stopPropagation();
        this.close();
      };
      var cx = root.querySelector('.cornerx');
      cx.addEventListener('click', closeTap);
      cx.addEventListener('touchend', closeTap, { passive: false });
      this.addEventListener('hemma-deep', (e) => this.toggleAttribute('deep', !!e.detail));
      // A panel can ask for a new width; after the first, the change grows out from the center as the morph does.
      this.addEventListener('hemma-width', (e) => {
        var w = Math.round(Number(e.detail) || 0);
        if (!w) return;
        var sf = this.surface, first = !this._widthSet;
        this._widthSet = true;
        var r0 = sf.getBoundingClientRect();
        var set = () => ['--popup-min-width', '--popup-max-width', '--popup-min-width-narrow'].forEach((v) => this.style.setProperty(v, w + 'px'));
        if (first || this._isSheet()) { set(); if (e.measure) e.measure(); return; }
        (this._widthAnim || []).forEach(function (a) { a.cancel(); });
        set();
        var r1 = sf.getBoundingClientRect(), dw = r1.width - r0.width;
        if (e.measure) e.measure();
        if (!dw) return;
        var l0 = parseFloat(sf.style.left) || 0, l1 = l0;
        if (sf.style.left) {
          var b = window.hemmaMorph && window.hemmaMorph.bounds ? window.hemmaMorph.bounds() : { left: 0, right: window.innerWidth };
          var to = Math.max(b.left + 16, Math.min(b.right - 16 - r1.width, r0.left - dw / 2));
          l1 = l0 + (to - r1.left);
          sf.style.left = l1 + 'px';
        }
        var from = { width: r0.width + 'px', maxWidth: 'none' }, to1 = { width: r1.width + 'px', maxWidth: 'none' };
        if (sf.style.left) { from.left = l0 + 'px'; to1.left = l1 + 'px'; }
        this._widthAnim = [sf.animate([from, to1], { duration: 380, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' })];
      });
      this._headerClose.addEventListener('click', closeTap);
      this._headerClose.addEventListener('touchend', closeTap, { passive: false });
      this._bindSheetDrag(this.surface, root.querySelector('.grab'), this.content);
      this.surface.addEventListener('click', (e) => {
        if (!this.hasAttribute('stage') || !this._dismissable || Date.now() - (this._dragAt || 0) < 400) return;
        if (this._stageBackground(e)) this.close();
      });
    }

    async open(data, origin) {
      var cfg = data || {};
      var wasOpen = this.hasAttribute('open');
      // Focus pins its tiles to the bottom edge, so there the popup simply opens centered and the tile stays put; its category pages are laid out like Overview and morph like it.
      var focus = typeof cfg.focus === 'boolean' ? cfg.focus : window._hemmaOverview === false && !window._hemmaCatOpen;
      var morph = !wasOpen && origin && !cfg.sheet && morphOn() && window.hemmaMorph && !focus
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? origin : null;
      // A control that pins itself visible (the thermostat's - and +) reads this, or it shows through before the morph.
      if (morph) { this.surface.style.visibility = 'hidden'; this.surface.style.setProperty('--hemma-pop-hidden', 'hidden'); }
      if (!wasOpen) this.toggleAttribute('morph', !!morph);
      // On a phone a tile opens with no card: the room blurs behind and the tile becomes the control.
      if (!wasOpen) this.toggleAttribute('stage', !!morph && this._isSheet());
      if (!wasOpen) {
        var dark = false;
        try { dark = localStorage.getItem('hemma_glass') === 'dark'; } catch (e) {}
        this.toggleAttribute('lightglass', !this._isSheet() && !dark);
        const ct = String(((cfg.content || {}).type) || '');
        this.toggleAttribute('hvl', document.documentElement.classList.contains('hv-light'));
        this.toggleAttribute('hv', document.documentElement.classList.contains('hemma-hv'));
        this.toggleAttribute('hvd', document.documentElement.classList.contains('hv-dark'));
        this.removeAttribute('solid');
      }

      this._dismissable = cfg.dismissable !== false;
      // Only a sheet that slides up, short of full screen, closes from an X.
      this.toggleAttribute('corner-x', !morph && this._dismissable && this._isSheet());
      // Focus leaves the whole page open behind a centered popup, so it is drawn larger to use the room.
      this.toggleAttribute('roomy', !morph && !this._isSheet() && focus && window.matchMedia('(hover: hover) and (min-width: 1100px) and (min-height: 760px)').matches);
      ['--popup-min-width', '--popup-max-width', '--popup-min-width-narrow'].forEach((v) => this.style.removeProperty(v));
      this._widthSet = false;
      this.removeAttribute('deep');
      this._bgDismiss = cfg.dismiss_on_background === true;

      var isCard = !!cfg.content && typeof cfg.content === 'object';
      this.toggleAttribute('card', isCard);
      this.toggleAttribute('flat', cfg.flat === true);
      this.toggleAttribute('frameless', cfg.frameless === true);
      var hasHeader = !!(cfg.title || cfg.eyebrow);
      this._headerTitle.textContent = cfg.title || '';
      this._headerEyebrow.textContent = cfg.eyebrow || '';
      this._headerClose.hidden = cfg.close === false;
      this._header.hidden = !hasHeader;
      this._headerActions.textContent = '';
      this._dyn.textContent = this._dynamicCss(cfg);

      this.container.textContent = '';
      this._bridge.target = null;

      if (!wasOpen) {
        this.setAttribute('open', '');
        if (this.hasAttribute('stage') && window._hemmaStatusTint) {
          var probe = document.createElement('i');
          probe.style.cssText = 'position:absolute;width:0;height:0;background:color-mix(in srgb, var(--hemma-popup-tint) 100%, transparent)';
          this.shadowRoot.appendChild(probe);
          var tc = getComputedStyle(probe).backgroundColor;
          probe.remove();
          var tm = /rgba?\(([^)]+)\)/.exec(tc), ts = /color\(srgb ([-\d.e]+) ([-\d.e]+) ([-\d.e]+)(?: \/ ([\d.]+))?\)/.exec(tc);
          var tp = tm ? tm[1].split(/[ ,/]+/).filter(Boolean).map(Number) : ts ? [ts[1] * 255, ts[2] * 255, ts[3] * 255].concat(ts[4] ? [Number(ts[4])] : []) : [];
          if (tp.length >= 3 && (tp.length < 4 || tp[3] >= 0.99)) { this._tinted = true; window._hemmaStatusTint('rgb(' + tp.slice(0, 3).map(function (v) { return Math.max(0, Math.min(255, Math.round(v))); }).join(',') + ')'); }
        }
        this.surface.classList.remove('sbv');
        if (!morph) requestAnimationFrame(() => this.setAttribute('shown', ''));
        // Pinned invisible, entrance replayed below once the cards are in.
        this._holdChrome();
        document.addEventListener('keydown', this._onKey, true);
        this._navPath = __loc.pathname;
        window.addEventListener('location-changed', this._onNav, true);
        window.addEventListener('popstate', this._onNav, true);
        this._prevOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
      }

      if (hasHeader && cfg.header_actions && typeof cfg.header_actions === 'object') {
        await this._buildCard(cfg.header_actions, this._headerActions);
      }

      if (isCard) await this._buildCard(cfg.content);
      else if (cfg.content) this.container.textContent = String(cfg.content);
      if (window.ResizeObserver && !this._growRO) {
        this._growRO = new ResizeObserver(() => { cancelAnimationFrame(this._growF); this._growF = requestAnimationFrame(() => { this._rescroll(); this._fitRoomy(); }); });
        this._growRO.observe(this.container);
      }

      if (!wasOpen) this._replayChrome();
      requestAnimationFrame(() => this._fitRoomy());
      if (morph) this._morphIn(morph);
      // On a phone the sheet is full height, so a panel is told how much room it has and spreads into it.
      if (this._isSheet()) {
        var fit = () => { if (this.hasAttribute('open')) this.style.setProperty('--hemma-panel-h', (this.content.clientHeight - (parseFloat(getComputedStyle(this.content).paddingBottom) || 0)) + 'px'); };
        requestAnimationFrame(fit);
      } else this.style.removeProperty('--hemma-panel-h');

      setTimeout(() => this._probe(), 900);   // after card_mod has landed
    }

    _probe() {
      if (!/[?&]hemmaprobe=1/.test(location.search)) return;
      var rows = [];
      var seen = new Set();
      var walk = (root, depth) => {
        if (!root || depth > 12 || seen.has(root)) return;
        seen.add(root);
        var els;
        try { els = root.querySelectorAll('*'); } catch (e) { return; }
        els.forEach((el) => {
          var cs, r;
          try { cs = getComputedStyle(el); r = el.getBoundingClientRect(); }
          catch (e) { return; }
          if (el.shadowRoot) walk(el.shadowRoot, depth + 1);
          if (r.width * r.height < 20000) return;
          var bg = cs.backgroundColor || '';
          var bd = cs.backdropFilter || cs.webkitBackdropFilter || 'none';
          var bl = cs.mixBlendMode || 'normal';
          var wc = cs.willChange || 'auto';
          var op = cs.opacity;
          var painted = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
          if (!painted && bd === 'none' && bl === 'normal' && wc === 'auto' && op === '1') return;
          rows.push([
            el.tagName.toLowerCase() + (el.id ? '#' + el.id : '')
              + (typeof el.className === 'string' && el.className.trim()
                  ? '.' + el.className.trim().split(/\s+/).join('.') : ''),
            Math.round(r.width) + 'x' + Math.round(r.height)
              + '@' + Math.round(r.left) + ',' + Math.round(r.top),
            painted ? 'bg=' + bg : '',
            bd !== 'none' ? 'backdrop=' + bd : '',
            bl !== 'normal' ? 'blend=' + bl : '',
            wc !== 'auto' ? 'wc=' + wc : '',
            op !== '1' ? 'opacity=' + op : '',
          ].filter(Boolean).join('  '));
        });
      };
      walk(this.shadowRoot, 0);
      var box = document.createElement('div');
      box.setAttribute('style', 'position:fixed;left:0;right:0;bottom:0;max-height:62vh;'
        + 'overflow:auto;z-index:2147483647;background:#000;color:#0f0;'
        + 'font:10px/1.35 ui-monospace,Menlo,monospace;padding:8px;white-space:pre-wrap;');
      box.textContent = 'HEMMA PROBE  (' + rows.length + ' painting elements, tap to dismiss)\n\n'
        + rows.join('\n');
      box.addEventListener('click', function () { box.remove(); });
      document.body.appendChild(box);
    }

    // Positional, not path-based: composedPath fails on a retargeted event.
    _overWidget(ev) {
      var x = ev.clientX, y = ev.clientY;
      if (typeof x !== 'number' || typeof y !== 'number') return false;
      var box;
      try { box = this.content.getBoundingClientRect(); } catch (e) { return true; }
      if (!box || !box.width || !box.height) return true;
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) return true;
      var hit = false;
      (function walk(root) {
        if (hit || !root || !root.querySelectorAll) return;
        var all;
        try { all = root.querySelectorAll('*'); } catch (e) { return; }
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (el.shadowRoot) walk(el.shadowRoot);
          if (hit) return;
          var r;
          try { r = el.getBoundingClientRect(); } catch (e) { continue; }
          if (!r.width || !r.height) continue;
          if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
          if (el.dataset && el.dataset.hemmaNodismiss !== undefined) { hit = true; return; }
          if (el.classList && el.classList.contains('hui-plate')) { hit = true; return; }
          var cs;
          try { cs = window.getComputedStyle(el); } catch (e) { continue; }
          if (!cs || cs.visibility === 'hidden' || cs.display === 'none') continue;
          var bd = cs.backdropFilter || cs.webkitBackdropFilter;
          if (bd && bd !== 'none') { hit = true; return; }
          var m = /^rgba?\(([^)]+)\)/.exec(cs.backgroundColor || '');
          if (!m) continue;
          var parts = m[1].split(',');
          if ((parts.length > 3 ? parseFloat(parts[3]) : 1) > 0.01) { hit = true; return; }
        }
      })(this.content);
      return hit;
    }

    // animation-name before opacity, never the other way round.
    _holdChrome() {
      var els = [this._headerClose, this._headerContent, this._headerActions];
      for (var i = 0; i < els.length; i++) {
        if (!els[i]) continue;
        els[i].style.animationName = 'none';
        els[i].style.opacity = '0';
      }
    }

    _replayChrome() {
      var els = [this._headerClose, this._headerContent, this._headerActions];
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (!el) continue;
        el.style.animationName = 'none';
        el.style.opacity = '';
        // Read it back, or the two writes coalesce and nothing restarts.
        void el.offsetWidth;
        el.style.animationName = '';
      }
    }

    dismiss() {
      if (Date.now() < (window._hemmaSuppressDismiss || 0)) return;
      if (this._dismissable) this.close();
    }

    // Grown out of the tapped tile: the glass animates its own box from the tile's, never by scale or opacity, so the blur stays live.
    async _morphIn(card) {
      var s = this.surface;
      var M = window.hemmaMorph;
      var h = -1;
      for (var i = 0; i < 15; i++) {
        await new Promise(function (r) { requestAnimationFrame(r); });
        var nh = s.offsetHeight;
        if (nh === h && nh > 60) break;
        h = nh;
      }
      if (!this.hasAttribute('open') || this.hasAttribute('closing')) { s.style.visibility = ''; s.style.removeProperty('--hemma-pop-hidden'); return; }
      var look = M.look(card);
      s.style.visibility = '';
      s.style.removeProperty('--hemma-pop-hidden');
      if (!look) { this.setAttribute('shown', ''); return; }
      if (this.hasAttribute('stage')) return this._stageIn(card, look);
      var root = this.shadowRoot;
      var g = root.querySelector('.glass');
      var S = s.getBoundingClientRect();
      var t = look.rect, m = 16;
      var at = M.place(t, S.width, S.height), x = at.x, y = at.y;
      s.style.left = (x - S.left) + 'px';
      s.style.top = (y - S.top) + 'px';
      // A panel that grows after it opens (a second page) moves up to stay on screen.
      if (window.ResizeObserver && !this._keepIn) {
        this._keepIn = new ResizeObserver(() => {
          if (!this._morph || this.hasAttribute('closing')) return;
          var r = s.getBoundingClientRect(), b = M.bounds ? M.bounds() : { top: 0, bottom: window.innerHeight };
          var over = r.bottom - (b.bottom - 16);
          var room = r.top - (b.top + 16);
          var shift = over > 0 ? -Math.min(over, room) : 0;
          if (shift) {
            s.style.transition = 'top .38s cubic-bezier(0.2, 0.9, 0.25, 1)';
            s.style.top = (parseFloat(s.style.top) || 0) + shift + 'px';
            this._morph.box.y += shift;
          }
        });
      }
      if (this._keepIn) this._keepIn.observe(s);
      var gcs = getComputedStyle(g);
      var end = { bg: gcs.backgroundColor, filter: gcs.backdropFilter || gcs.webkitBackdropFilter || 'none',
        shadow: gcs.boxShadow, radius: parseFloat(getComputedStyle(s).borderTopLeftRadius) || 38 };
      var box = { x: x, y: y, w: S.width, h: S.height };
      this._morph = { card: card, look: look, box: box, end: end, root: card.getRootNode ? card.getRootNode() : null, key: this._morphKey(card) };
      s.style.overflow = 'visible';
      s.style.animation = 'none';
      var rim = root.querySelector('.rim');
      [g, rim, this.content].forEach(function (e) { if (e) e.style.animation = 'none'; });
      Object.assign(g.style, { inset: 'auto', left: '0px', top: '0px', width: S.width + 'px', height: S.height + 'px', overflow: 'hidden', boxShadow: 'none' });
      var G = M.timed ? M.timed(M.grow, t, x, y, S.width, S.height) : M.grow;
      var mo = this._morph;
      // The first frame rasterizes the blur and the clones; started live, it ate the opening third of the spring.
      var held = [], ends = [], animate = Element.prototype.animate;
      Element.prototype.animate = function () { var a = animate.apply(this, arguments); a.pause(); held.push(a); return a; };
      try { this._morphStart(card, g, s, root, look, end, box, mo, G, t, x, y, S, ends); } finally { Element.prototype.animate = animate; }
      if (this.hasAttribute('hv') && end.shadow && end.shadow !== 'none') ends.push(() => { if (!g.isConnected || this._morph !== mo || g.style.boxShadow !== 'none') return; g.style.boxShadow = ''; try { g.animate([{ boxShadow: end.shadow.replace(/rgba?\([^)]*\)/g, 'rgba(0, 0, 0, 0)') }, { boxShadow: end.shadow }], { duration: 220, easing: 'ease-out' }); } catch (e) {} });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        held.forEach(function (a) { if (a.playState === 'paused') a.play(); });
        ends.forEach(function (f) { setTimeout(f, G.dur); });
        this.setAttribute('shown', '');
      }));
    }

    _morphStart(card, g, s, root, look, end, box, mo, G, t, x, y, S, ends) {
      var M = window.hemmaMorph;
      var hero = M.heroFly && this._heroOf(), face = hero && hero.face ? 'face' : false;
      mo.fade = M.tileFade(card, G.dur, false, face);
      M.material(g, look, end.bg, end.filter, G.dur, false, face);
      g.animate([M.geometry(this._morphFrame(t, box, look, 0)), M.geometry(this._morphFrame(null, box, look, 1))], { duration: G.dur, easing: G.ease, fill: 'backwards' })
        .finished.then(() => {
          if (this._morph !== mo) return;
          ['inset', 'left', 'top', 'width', 'height', 'overflow'].forEach(function (k) { g.style.removeProperty(k); });
          s.style.removeProperty('overflow');
          this._rescroll();
        }).catch(function () {});
      if (hero) {
        var flight = document.createElement('div');
        flight.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;';
        root.appendChild(flight);
        // A card the tile grows into (the media player) is real content that fades in with the morph; only a control the tile flies into waits hidden.
        if (!hero.card) this._heroHide(hero, true);
        M.heroFly(card, look, Object.assign({ glass: g }, hero), true, G.dur, G.ease, flight);
        ends.push(() => { this._heroHide(hero, false); flight.remove(); });
      }
      var self = this;
      var full = { left: x, top: y, right: x + S.width, bottom: y + S.height };
      [this._header, this.content, root.querySelector('.grab')].forEach(function (e) {
        if (!e || e.hidden) return;
        e.animate([{ clipPath: self._morphClip(e, t, look.radius) }, { clipPath: self._morphClip(e, full, end.radius) }],
          { duration: G.dur, easing: G.ease, fill: 'backwards' });
        e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: G.dur * 0.45, delay: G.dur * 0.5, easing: 'ease-out', fill: 'backwards' });
      });
    }

    _stageIn(card, look) {
      var M = window.hemmaMorph, root = this.shadowRoot, G = M.grow;
      var mo = this._morph = { card: card, look: look, stage: true, root: card.getRootNode ? card.getRootNode() : null, key: this._morphKey(card) };
      var held = [], ends = [], animate = Element.prototype.animate;
      Element.prototype.animate = function () { var a = animate.apply(this, arguments); a.pause(); held.push(a); return a; };
      try {
        var hero = M.heroFly && this._heroOf(true);
        mo.fade = M.tileFade(card, G.dur, false, hero && hero.face ? 'face' : false);
        var layer = document.createElement('div');
        layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;';
        root.appendChild(layer);
        var t = look.rect;
        if (hero && hero.card && M.solid && M.solid(getComputedStyle(hero.el).backgroundColor)) { hero.under = true; layer.style.zIndex = '0'; }
        if (hero) {
          if (!hero.card) this._heroHide(hero, true);
          M.heroFly(card, look, hero, true, G.dur, G.ease, layer);
        }
        ends.push(() => { if (hero) this._heroHide(hero, false); layer.remove(); this._rescroll(); });
        // Minimal's sheet keeps following the dashboard color while it is open, rather than the color it opened with.
        if (this.hasAttribute('hvl')) ends.push(() => { const sc = root.querySelector('.scrim'); if (!sc || !this._morph) return; sc.style.backgroundColor = 'var(--hemma-stage-dim)'; sc.getAnimations().forEach((a) => a.cancel()); });
        // Corner buttons are fixed to the screen, which a scaling popup turns into fixed to itself: they wait for it to land, then fade in where they belong.
        var corners = [], q = [this.content];
        while (q.length) {
          var r0 = q.shift();
          if (!r0 || !r0.querySelectorAll) continue;
          r0.querySelectorAll('.corner').forEach(function (c) { corners.push(c); });
          r0.querySelectorAll('*').forEach(function (n) { if (n.shadowRoot) q.push(n.shadowRoot); });
        }
        corners.forEach(function (c) { c.style.transition = 'none'; c.style.opacity = '0'; });
        var landed = false, goal = corners.map(function (c) { return c.getBoundingClientRect(); });
        var pin = () => {
          if (landed) return;
          corners.forEach(function (c, i) {
            var t = parseFloat((c.style.translate || '0 0').split(' ')[1]) || 0, r = c.getBoundingClientRect();
            if (goal[i].height) c.style.translate = '0 ' + (t + goal[i].top - r.top).toFixed(1) + 'px';
          });
          requestAnimationFrame(pin);
        };
        corners.forEach(function (c) { c.style.opacity = ''; c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out', fill: 'backwards' }); });
        ends.push(() => { landed = true; corners.forEach(function (c) { c.style.translate = ''; c.style.transition = ''; }); });
        requestAnimationFrame(() => requestAnimationFrame(() => { if (!landed) pin(); }));
        root.querySelector('.scrim').animate([this._stageVeil(false), this._stageVeil(true)], { duration: G.dur * 0.8, easing: 'ease-out', fill: 'both' });
        var zoom = hero ? null : this._stageZoom(t);
        var fadeOpts = { duration: G.dur * 0.45, delay: G.dur * (hero ? (hero.card ? 0.45 : 0.35) : 0.15), easing: 'ease-out', fill: 'backwards' };
        var holds = function (n) { return corners.some(function (c) { var x = c; while (x) { if (x === n) return true; x = x.parentNode || x.host; } return false; }); };
        var fadeBut = function (n) {
          if (corners.indexOf(n) >= 0 || n.tagName === 'STYLE') return;
          if (!holds(n)) {
            var cs = getComputedStyle(n), op = parseFloat(cs.opacity);
            if (!(op > 0) || cs.visibility === 'hidden' || cs.display === 'none') return;
            n.animate([{ opacity: 0 }, { opacity: op }], fadeOpts);
            return;
          }
          Array.prototype.forEach.call(n.children || [], fadeBut);
          if (n.shadowRoot) Array.prototype.forEach.call(n.shadowRoot.children, fadeBut);
        };
        [this._header, this.content].forEach(function (e) {
          if (!e || e.hidden) return;
          if (zoom) e.animate([{ transform: zoom }, { transform: 'none' }], { duration: G.dur, easing: G.ease, fill: 'backwards' });
          if (e === this.content && corners.length) fadeBut(e); else e.animate([{ opacity: 0 }, { opacity: 1 }], fadeOpts);
        }, this);
      } finally { Element.prototype.animate = animate; }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        held.forEach(function (a) { if (a.playState === 'paused') a.play(); });
        ends.forEach(function (f) { setTimeout(f, G.dur); });
        this.setAttribute('shown', '');
      }));
    }

    _stageOut() {
      var mo = this._morph, card = mo.card, M = window.hemmaMorph, root = this.shadowRoot;
      var back = M.look(card) || mo.look, S = M.shrink;
      card.style.visibility = '';
      if (mo.fade) mo.fade.cancel();
      var hero = M.heroFly && this._heroOf(true);
      mo.fade = M.tileFade(card, S.dur, true, hero ? (hero.card ? 'card' : hero.face ? 'face' : 'land') : false);
      root.querySelector('.scrim').style.removeProperty('background-color');
      root.querySelector('.scrim').animate([this._stageVeil(true), this._stageVeil(false)], { duration: S.dur * 0.85, easing: 'ease-in-out', fill: 'forwards' });
      var holder = document.createElement('div');
      holder.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;';
      root.appendChild(holder);
      mo.holder = holder;
      if (M.bounce && !(hero && hero.face)) M.bounce(holder, back.rect, S.dur);
      if (hero && hero.card && M.solid && M.solid(getComputedStyle(hero.el).backgroundColor)) { hero.under = true; holder.style.zIndex = '0'; }
      if (hero) {
        if (!hero.card) this._heroHide(hero, true);
        M.heroFly(card, back, Object.assign({ land: true }, hero), false, S.dur, S.ease, holder);
      }
      var zoom = hero ? null : this._stageZoom(back.rect);
      [this._header, this.content].forEach(function (e) {
        if (!e || e.hidden) return;
        if (zoom) e.animate([{ transform: 'none' }, { transform: zoom }], { duration: S.dur, easing: S.ease, fill: 'forwards' });
        e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: S.dur * (hero && hero.card ? 0.15 : hero && hero.face ? 0.25 : 0.5), easing: 'ease-in', fill: 'forwards' });
      });
      return S.dur;
    }

    // Safari sizes a scroller's layer once; content that grew since, or a morph that just ended, leaves its lower part blank until hover.
    _rescroll() {
      var c = this.content;
      if (!c) return;
      c.style.overflowY = 'hidden';
      void c.offsetHeight;
      c.style.removeProperty('overflow-y');
    }

    _stageVeil(on) {
      var cs = getComputedStyle(this);
      var pf = cs.getPropertyValue('--hemma-perf-stage').trim();
      var dim = pf || cs.getPropertyValue('--hemma-stage-dim').trim() || 'rgba(0, 0, 0, 0.24)';
      var bf = pf ? 'blur(0px) saturate(1)' : cs.getPropertyValue('--hemma-stage-backdrop').trim() || 'blur(34px) saturate(1.5)';
      return on ? { backgroundColor: dim, backdropFilter: bf, webkitBackdropFilter: bf }
        : { backgroundColor: 'rgba(0, 0, 0, 0)', backdropFilter: 'blur(0px) saturate(1)', webkitBackdropFilter: 'blur(0px) saturate(1)' };
    }

    // A popup with no control to fly into grows out of its tile instead.
    _stageZoom(t) {
      var c = this.content.getBoundingClientRect();
      if (!c.width || !c.height) return null;
      return 'translate(' + (t.left + t.width / 2 - (c.left + c.width / 2)) + 'px, ' + (t.top + t.height / 2 - (c.top + c.height / 2)) + 'px) scale('
        + Math.max(0.05, t.width / c.width).toFixed(3) + ')';
    }

    // A phone popup dismisses from anywhere that is not a control or a block of content.
    _stageBackground(e) {
      var path = e.composedPath(), stop = path.indexOf(this.surface);
      for (var i = 0; i < stop; i++) {
        var n = path[i];
        if (!n || n.nodeType !== 1) continue;
        if (n.matches('[data-hemma-nodismiss], button, a, input, select, textarea, label, svg, canvas, img, video, [role], .ctl, .menu, .list, .tiles, .t, .li, .w, .dial, .ctiles, .mini, .acts, .fpow, .ptile, .row, .shelf, .det, .lr')) return false;
        if (n.tagName.indexOf('-') > 0 && n.tagName.indexOf('HEMMA-') !== 0) return false;
      }
      return true;
    }

    _morphFrame(t, box, look, k) {
      var e = this._morph.end;
      if (k) return { left: '0px', top: '0px', width: box.w + 'px', height: box.h + 'px', borderRadius: e.radius + 'px',
        backgroundColor: e.bg, backdropFilter: e.filter, webkitBackdropFilter: e.filter, boxShadow: 'none' };
      var f = 'blur(' + look.blur + 'px) saturate(100%)';
      return { left: (t.left - box.x) + 'px', top: (t.top - box.y) + 'px', width: t.width + 'px', height: t.height + 'px',
        borderRadius: look.radius + 'px', backgroundColor: look.fill, backdropFilter: f, webkitBackdropFilter: f,
        boxShadow: 'none' };
    }

    _morphClip(el, t, radius) {
      var r = el.getBoundingClientRect();
      return 'inset(' + (t.top - r.top) + 'px ' + (r.right - t.right) + 'px ' + (r.bottom - t.bottom) + 'px '
        + (t.left - r.left) + 'px round ' + radius + 'px)';
    }

    _morphKey(card) {
      var a = ['data-e', 'data-np', 'data-c', 'data-id'];
      for (var i = 0; i < a.length; i++) { var v = card.getAttribute && card.getAttribute(a[i]); if (v != null) return [a[i], v]; }
      return null;
    }

    _morphOut() {
      var mo = this._morph;
      if (!mo) return 0;
      var card = mo.card;
      if (!card.isConnected) {
        card.style.visibility = '';
        var nu = null;
        if (mo.key && mo.root && mo.root.querySelectorAll) {
          var esc = window.CSS && CSS.escape ? CSS.escape(mo.key[1]) : mo.key[1];
          nu = Array.prototype.find.call(mo.root.querySelectorAll('[' + mo.key[0] + '="' + esc + '"]'), function (n) {
            if (n.closest && n.closest('.prev')) return false;
            var r = n.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
          }) || null;
        }
        if (!nu) {
          var sc = this.shadowRoot.querySelector('.scrim'), o = { duration: 260, easing: 'ease-out', fill: 'forwards' };
          this.surface.animate([{ opacity: 1 }, { opacity: 0 }], o);
          if (sc) sc.animate([{ opacity: 1 }, { opacity: 0 }], o);
          return 260;
        }
        mo.card = card = nu;
        if (card.style.visibility !== 'hidden' && mo.stage) card.style.visibility = 'hidden';
      }
      var M = window.hemmaMorph;
      if (mo.stage) return this._stageOut();
      var back = M.look(card) || mo.look;
      card.style.visibility = '';
      var root = this.shadowRoot;
      var g = root.querySelector('.glass');
      var R = this.surface.getBoundingClientRect();
      var S = M.timed ? M.timed(M.shrink, back.rect, R.left, R.top, R.width, R.height) : M.shrink;
      if (mo.fade) mo.fade.cancel();
      var hero = M.heroFly && this._heroOf();
      mo.fade = M.tileFade(card, S.dur, true, hero ? (hero.card ? 'card' : hero.face ? 'face' : 'land') : false);
      mo.box = { x: R.left, y: R.top, w: R.width, h: R.height };
      this.surface.style.animation = 'none';
      this.surface.style.overflow = 'visible';
      g.getAnimations().forEach(function (a) { a.cancel(); });
      Object.assign(g.style, { inset: 'auto', left: '0px', top: '0px', width: R.width + 'px', height: R.height + 'px', overflow: 'hidden' });
      g.animate([M.geometry(this._morphFrame(null, mo.box, back, 1)), M.geometry(this._morphFrame(back.rect, mo.box, back, 0))],
        { duration: S.dur, easing: S.ease, fill: 'forwards' });
      M.material(g, back, mo.end.bg, mo.end.filter, S.dur, true, hero && hero.face ? 'face' : !!hero, S.ease);
      mo.look = back;
      var self = this;
      var full = { left: R.left, top: R.top, right: R.right, bottom: R.bottom };
      var radius = mo.end.radius;
      [this._header, this.content, root.querySelector('.grab')].forEach(function (e) {
        if (!e || e.hidden) return;
        e.animate([{ clipPath: self._morphClip(e, full, radius) }, { clipPath: self._morphClip(e, back.rect, back.radius) }],
          { duration: S.dur, easing: S.ease, fill: 'forwards' });
        e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: S.dur * (hero && hero.face ? 0.18 : 0.3), easing: hero && hero.face ? 'ease-out' : 'ease-in', fill: 'forwards' });
      });
      var holder = document.createElement('div');
      holder.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;';
      root.appendChild(holder);
      mo.holder = holder;
      if (M.bounce && !(hero && hero.face)) M.bounce(holder, back.rect, S.dur);
      // The control is what lands as the tile, so the glass clears early and the control takes the tile's fill.
      if (hero) {
        if (!hero.card) this._heroHide(hero, true);
        M.heroFly(card, back, Object.assign({ land: true, glass: g }, hero), false, S.dur, S.ease, holder);
      }
      return S.dur;
    }

    // A cover's shadow belongs to the box around it, which would stay behind as an empty frame.
    _heroHide(hero, on) {
      hero.el.style.visibility = on ? 'hidden' : '';
      if (hero.shade) hero.shade.style.boxShadow = on ? 'none' : '';
    }

    // A phone popup with no control to fly into names a card instead; desktop keeps growing from the tile.
    _heroOf(stage) {
      var found = null;
      var walk = function (n, d) {
        if (found || !n || d > 8) return;
        if (typeof n.hemmaHero === 'function' || (stage && typeof n.hemmaAnchor === 'function')) { found = n; return; }
        Array.prototype.forEach.call(n.children || [], function (k) { walk(k, d + 1); });
        if (n.shadowRoot) Array.prototype.forEach.call(n.shadowRoot.children, function (k) { walk(k, d + 1); });
      };
      walk(this.content, 0);
      var h = found && typeof found.hemmaHero === 'function' ? found.hemmaHero() : null;
      if (!h && found && stage && typeof found.hemmaAnchor === 'function') h = found.hemmaAnchor();
      return h && h.el && h.el.getBoundingClientRect().width ? h : null;
    }

    _morphReset() {
      var mo = this._morph;
      if (!mo) return;
      this._morph = null;
      if (this._keepIn) this._keepIn.disconnect();
      mo.card.style.visibility = '';
      this.shadowRoot.querySelector('.scrim').getAnimations().forEach(function (a) { a.cancel(); });
      this.shadowRoot.querySelector('.scrim').style.removeProperty('background-color');
      if (mo.fade) mo.fade.cancel();
      if (mo.holder) mo.holder.remove();
      var root = this.shadowRoot;
      var g = root.querySelector('.glass');
      var rim = root.querySelector('.rim');
      [this.surface, g, this._header, this.content, root.querySelector('.grab')].forEach(function (e) {
        if (e) e.getAnimations().forEach(function (a) { a.cancel(); });
      });
      ['inset', 'left', 'top', 'width', 'height', 'overflow', 'animation', 'box-shadow', 'visibility'].forEach(function (k) { g.style.removeProperty(k); });
      ['left', 'top', 'overflow', 'animation', 'visibility', 'transition', 'transform'].forEach((k) => this.surface.style.removeProperty(k));
      if (rim) rim.style.removeProperty('animation');
      this.content.style.removeProperty('animation');
    }

    // A more-info over the popup dims the whole room behind it by color and blur, never opacity, so no glass loses its frost.
    _veil(on) {
      var root = this.shadowRoot, v = root.querySelector('.veil');
      var cs = getComputedStyle(this);
      var dim = cs.getPropertyValue('--hemma-stacked-veil').trim() || 'rgba(0, 0, 0, 0.4)';
      var bf = cs.getPropertyValue('--hemma-stacked-veil-backdrop').trim() || 'blur(6px) saturate(1.35)';
      var off = { backgroundColor: 'rgba(0, 0, 0, 0)', backdropFilter: 'blur(0px) saturate(1)', webkitBackdropFilter: 'blur(0px) saturate(1)' };
      var lit = { backgroundColor: dim, backdropFilter: bf, webkitBackdropFilter: bf };
      if (on) {
        if (!v) {
          v = document.createElement('div');
          v.className = 'veil';
          v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:20;';
          root.appendChild(v);
        }
        v.getAnimations().forEach(function (a) { a.cancel(); });
        Object.assign(v.style, lit);
        v.animate([off, lit], { duration: 250, easing: 'ease-out' });
      } else if (v) {
        v.getAnimations().forEach(function (a) { a.cancel(); });
        v.animate([lit, off], { duration: 240, easing: 'ease-in', fill: 'forwards' })
          .finished.then(function () { v.remove(); }).catch(function () {});
      }
    }

    close() {
      if (!this.hasAttribute('open') || this.hasAttribute('closing')) return;
      if (this._tinted) { this._tinted = false; if (window._hemmaStatusTint) window._hemmaStatusTint(null); }
      var veil = this.shadowRoot.querySelector('.veil');
      if (veil) veil.remove();
      document.removeEventListener('keydown', this._onKey, true);
      window.removeEventListener('location-changed', this._onNav, true);
      window.removeEventListener('popstate', this._onNav, true);
      document.documentElement.style.overflow = this._prevOverflow || '';

      this.removeAttribute('shown');
      this.setAttribute('closing', '');
      this.removeAttribute('solid');

      var done = false;
      var finish = () => {
        if (done) return;
        done = true;
        this.removeAttribute('closing');
        this.removeAttribute('swipe-out');
        this.removeAttribute('open');
        this.removeAttribute('roomy');
        this.surface.style.removeProperty('zoom');
        this.surface.style.removeProperty('transform');
        this.surface.style.removeProperty('transition');
        this.container.textContent = '';
        this._bridge.target = null;
        this._dyn.textContent = '';
        this.dispatchEvent(new CustomEvent('hemma-popup-closed', { bubbles: true, composed: true }));
      };
      // Held like the open: the setup's first frames would otherwise eat the start of the shrink.
      var held = [], animate = Element.prototype.animate, morphMs;
      Element.prototype.animate = function () { var a = animate.apply(this, arguments); a.pause(); held.push(a); return a; };
      try { morphMs = this._morphOut(); } finally { Element.prototype.animate = animate; }
      if (morphMs) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          held.forEach(function (a) { if (a.playState === 'paused') a.play(); });
          setTimeout(() => { finish(); this._morphReset(); }, morphMs);
        }));
        return;
      }
      held.forEach(function (a) { a.play(); });
      this._morphReset();
      var settle = () => Promise.all(this.scrim.getAnimations().map((a) => a.finished.catch(() => {}))).then(finish);
      this.surface.addEventListener('animationend', settle, { once: true });
      setTimeout(finish, 400);
    }

    _dynamicCss(cfg) {
      var out = ':host {\n' + (cfg.style || '') + '\n}\n';
      var ty = cfg.content && cfg.content.type;
      if (/^custom:hemma-[a-z-]+-panel$/.test(ty || ''))
        out += '@media (min-width: 769px) { :host { --popup-min-width: 340px; --popup-max-width: 340px; --hemma-panel-h: min(600px, calc(100svh - 64px)); } }\n'
          + '@media (min-width: 769px) and (pointer: coarse) { :host { --popup-min-width: 376px; --popup-max-width: 376px; --hemma-panel-h: min(660px, calc(100svh - 160px)); } }\n';
      // Popups that hold one control and fit the screen never scroll or bounce; the rest scroll with a small title.
      var still = { phone: ['light', 'cover', 'vacuum', 'plant', 'fan', 'humidifier'], tablet: ['cover', 'lock', 'fan', 'humidifier', 'vacuum', 'energy'] };
      var kindOf = (ty || '').replace(/^custom:hemma-|-panel$/g, '');
      var lock = '.content, .container { overflow: hidden !important; overscroll-behavior: none !important; touch-action: pan-x pinch-zoom; }';
      // The phone's frame is the screen itself; the inner box starts below the status bar and must not clip a header band reaching up under it.
      if (still.phone.indexOf(kindOf) >= 0) out += '@media (max-width: 768px) { ' + lock + ' .container { overflow: visible !important; } }\n';
      if (still.tablet.indexOf(kindOf) >= 0) out += '@media (min-width: 769px) and (pointer: coarse) { ' + lock + ' }\n';
      // Temperature, humidity and air quality lay their sensors out three across, in a fixed-size popup.
      if (ty === 'custom:hemma-sensor-panel')
        out += '@media (min-width: 769px) and (pointer: fine) { :host { --popup-min-width: min(514px, calc(100vw - 40px)); --popup-max-width: min(514px, calc(100vw - 40px)); --hemma-panel-h: min(520px, calc(100svh - 64px)); } }\n';
      if (ty === 'custom:hemma-camera-panel')
        out += '@media (min-width: 769px) { :host { --popup-min-width: min(760px, calc(100vw - 40px)); --popup-max-width: min(760px, calc(100vw - 40px)); } }\n'
          + '@media (min-width: 769px) and (pointer: coarse) { :host { --popup-min-width: min(820px, calc(100vw - 40px)); --popup-max-width: min(820px, calc(100vw - 40px)); } }\n';
      var list = Array.isArray(cfg.popup_styles) ? cfg.popup_styles : [];
      for (var i = 0; i < list.length; i++) {
        var e = list[i];
        if (!e || !e.styles) continue;
        var sel = (!e.style || e.style === 'all') ? ':host' : ':host([' + e.style + '])';
        out += sel + ' {\n' + retarget(e.styles) + '\n}\n';
      }
      return out;
    }

    async _buildCard(config, host) {
      var target = host || this.container;
      if (this._bridge) {
        var hasLive = false;
        try { hasLive = JSON.stringify(config || '').indexOf('data-hemma-live') > -1; }
        catch (e) { hasLive = true; }
        this._bridge._liveCache = { none: !hasLive, nodes: null, at: 0 };
      }

      var helpers = await cardHelpers();
      if (!helpers || !this.hasAttribute('open')) return;

      var el;
      try {
        el = await helpers.createCardElement(config);
      } catch (err) {
        console.error('hemma-popup: could not build the popup card', err);
        return;
      }
      if (!this.hasAttribute('open')) return;

      var ha = document.querySelector('home-assistant');
      if (ha && !this._bridge._provided) {
        this._bridge._provided = true;
        try { ha.provideHass(this._bridge); } catch (e) { this._bridge._provided = false; }
      }
      el.hass = (this._bridge.hass || (ha && ha.hass));
      if (document.documentElement.classList.contains('hemma-gl')) el.classList.add('gl');

      el.addEventListener('ll-rebuild', () => {
        if (this.hasAttribute('open')) this._buildCard(config, target);
      }, { once: true });

      target.textContent = '';
      target.appendChild(el);
      this._syncTargets();

      if (!customElements.get(el.localName)) {
        customElements.whenDefined(el.localName).then(() => {
          if (this.hasAttribute('open')) this._buildCard(config, target);
        });
      }
    }

    _syncTargets() {
      var list = [];
      var a = this.container.firstElementChild;
      var b = this._headerActions && this._headerActions.firstElementChild;
      if (a) list.push(a);
      if (b) list.push(b);
      this._bridge.targets = list;
    }

    // Up to a quarter larger, but never taller than the window.
    _fitRoomy() {
      var sf = this.surface;
      if (!this.hasAttribute('roomy') || !this.hasAttribute('open')) { sf.style.removeProperty('zoom'); return; }
      var z = Number(sf.style.zoom) || 1, h = sf.getBoundingClientRect().height / z;
      if (!h) return;
      var next = Math.max(1, Math.min(1.25, (window.innerHeight - 140) / h));
      if (Math.abs(next - z) > 0.01) sf.style.zoom = next.toFixed(3);
      this._textZoom(Number(sf.style.zoom) || 1);
    }

    // The popup grows, its words do not: each piece of text is set back to the size it has at 1x, so it reads like the tiles and HA's dialogs.
    _textZoom(z) {
      this._tz = z;
      var seen = new Set(), self = this;
      var fix = function (el) {
        if (!el.__fz) el.__fz = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = z > 1 ? (el.__fz / z).toFixed(2) + 'px' : '';
      };
      var walk = function (root) {
        if (!root || seen.has(root)) return;
        seen.add(root);
        if (root !== self.container && !(root.__tzObs) && window.MutationObserver) {
          root.__tzObs = new MutationObserver(function () { if (self._tz > 1) { cancelAnimationFrame(self._tzF); self._tzF = requestAnimationFrame(function () { self._textZoom(self._tz); }); } });
          root.__tzObs.observe(root, { childList: true, subtree: true });
        }
        root.querySelectorAll('*').forEach(function (el) {
          if (el.shadowRoot) walk(el.shadowRoot);
          if (el.closest('svg') || /^(STYLE|SCRIPT|SVG)$/.test(el.tagName)) return;
          for (var i = 0; i < el.childNodes.length; i++) {
            var n = el.childNodes[i];
            if (n.nodeType === 3 && n.textContent.trim()) { fix(el); return; }
          }
        });
      };
      walk(this.container);
    }

    _isSheet() {
      try { return window.matchMedia('(max-width: ' + SHEET_MAX + 'px)').matches; }
      catch (e) { return window.innerWidth <= SHEET_MAX; }
    }

    _bindSheetDrag(surface, grab, content) {
      var y0 = 0, dy = 0, tracking = false, dragging = false, lastY = 0, lastT = 0, speed = 0;

      // The iPad's centered popups dismiss with the same downward swipe.
      var touchCard = () => !this._isSheet() && window.matchMedia('(pointer: coarse) and (min-width: 769px)').matches;
      var held = false;
      var start = (e) => {
        held = false;
        if (!this._dismissable || (!this._isSheet() && !touchCard())) return;
        var t = e.touches ? e.touches[0] : e;
        y0 = t.clientY;
        dy = 0;
        dragging = false;
        var path = e.composedPath ? e.composedPath() : [];
        var onGrab = path.indexOf(grab) !== -1;
        var mine = path.indexOf(surface) >= 0 ? path.slice(0, path.indexOf(surface)) : [];
        var inner = mine.some((n) => n !== content && n.nodeType === 1 && n.scrollTop > 0 && n.scrollHeight > n.clientHeight);
        var onCtl = mine.some((n) => n.nodeType === 1 && getComputedStyle(n).touchAction === 'none');
        var onMenu = mine.some((n) => n.classList && (n.classList.contains('gmenu') || n.classList.contains('lbp')));
        tracking = onGrab || (content.scrollTop <= 0 && !inner && !onCtl && !onMenu);
        // On the iPad nothing in a popup scrolls, so a vertical drag there would only bounce the page behind it.
        var scrolls = mine.some((n) => n.nodeType === 1 && n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY));
        held = touchCard() && !scrolls && !onCtl;
      };

      // Upward pull on an iPad popup: the content rides up with resistance, the title shrinks into a pinned header over a frosted band, and it all springs back.
      var pull = null;
      var findHd = () => {
        var q = [content];
        while (q.length) {
          var r = q.shift();
          var hit = r.querySelector && r.querySelector('.hd, .h, .lhd');
          if (hit && hit.offsetHeight) return hit;
          (r.querySelectorAll ? [...r.querySelectorAll('*')] : []).forEach((n) => { if (n.shadowRoot) q.push(n.shadowRoot); });
        }
        return null;
      };
      var pullTo = (d) => {
        // A popup that is one full-bleed picture (Recently Added) stays put.
        if (content.querySelector('hemma-recent-panel')) return;
        if (!pull) {
          var hd = findHd();
          if (!hd) return;
          // The same band a scrolling popup pins (hemma-cards' .hvbar): 58pt, the name 17pt semibold over the state 17pt gray, centered.
          var veil = document.createElement('div');
          var sr = surface.getBoundingClientRect(), hr = hd.getBoundingClientRect();
          var tEl = hd.querySelector('b'), sEl = hd.querySelector('span, small');
          var title = (tEl || hd).textContent.trim(), sub = sEl ? sEl.textContent.trim() : '';
          veil.style.cssText = 'position:absolute;left:0;right:0;top:' + (sr.top - hr.top + hd.offsetTop) + 'px;height:58px;box-sizing:border-box;pointer-events:none;z-index:6;opacity:0;'
            + 'display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:' + (sub ? 'start;padding-top:6.5px;' : 'center;')
            + '-webkit-backdrop-filter:blur(20px) saturate(1.3);backdrop-filter:blur(20px) saturate(1.3);background:rgba(36,36,40,0.32);box-shadow:inset 0 -0.5px 0 rgba(255,255,255,0.32);color:#fff;';
          var tb = document.createElement('b');
          tb.style.cssText = 'font-size:17px;font-weight:600;line-height:22px;letter-spacing:-0.01em;white-space:nowrap;max-width:80%;overflow:hidden;text-overflow:ellipsis;';
          tb.textContent = title;
          veil.appendChild(tb);
          if (sub) {
            var sb = document.createElement('small');
            sb.style.cssText = 'font-size:17px;font-weight:500;line-height:22px;margin-top:5px;color:rgba(235,235,245,0.6);white-space:nowrap;font-variant-numeric:tabular-nums;';
            sb.textContent = sub;
            veil.appendChild(sb);
          }
          // At the end, so the title keeps any :first-child spacing it has.
          hd.parentNode.appendChild(veil);
          // The content rides up only until what follows the title reaches the band, never under it.
          var nx = hd.nextElementSibling;
          while (nx && (!nx.offsetHeight || nx === veil)) nx = nx.nextElementSibling;
          var nt = nx ? nx.getBoundingClientRect().top : hr.bottom;
          pull = { hd: hd, veil: veil, R: Math.max(24, Math.min(140, nt - sr.top - 66)) };
        }
        var r = pull.R * (1 - Math.exp(d / pull.R));
        var k = Math.min(1, r / (pull.R * 0.7));
        content.style.transform = 'translateY(' + (-r) + 'px)';
        pull.hd.style.opacity = (1 - k).toFixed(3);
        pull.veil.style.transform = 'translateY(' + r + 'px)';
        pull.veil.style.opacity = k.toFixed(3);
      };
      var pullBack = () => {
        if (!pull) return;
        var P = pull, opts = { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' };
        pull = null;
        [[content, content.style.transform], [P.veil, P.veil.style.transform]].forEach(([el, from]) => {
          el.animate([{ transform: from }, { transform: 'none' }], opts);
          el.style.transform = '';
        });
        P.hd.animate([{ opacity: P.hd.style.opacity }, { opacity: 1 }], opts);
        P.hd.style.opacity = '';
        P.veil.animate([{ opacity: P.veil.style.opacity }, { opacity: 0 }], opts).finished.then(() => P.veil.remove(), () => P.veil.remove());
      };
      var move = (e) => {
        if (held && e.cancelable && !dragging) e.preventDefault();
        if (held && !dragging && touchCard()) {
          var tt = e.touches ? e.touches[0] : e, dd = tt.clientY - y0;
          if (dd < -4 || pull) { tracking = false; pullTo(Math.min(0, dd)); return; }
        }
        if (!tracking) return;
        var t = e.touches ? e.touches[0] : e;
        var d = t.clientY - y0;
        if (!dragging) {
          if (d < -4) { tracking = false; return; }
          if (d < 8) return;
          dragging = true;
          surface.style.transition = 'none';
        }
        dy = Math.max(0, d);
        var now = performance.now();
        if (lastT) speed = (t.clientY - lastY) / Math.max(1, now - lastT);
        lastY = t.clientY; lastT = now;
        if (e.cancelable) e.preventDefault();
        surface.style.transform = 'translateY(' + dy + 'px)';
      };

      var end = () => {
        pullBack();
        if (!tracking) return;
        var moved = dragging, traveled = dy;
        tracking = false;
        dragging = false;
        if (!moved) return;

        var flick = speed > 0.5 && traveled > 40;
        lastT = 0; speed = 0;
        this._dragAt = Date.now();
        if ((this.hasAttribute('stage') || touchCard()) && (flick || traveled > 120)) { this.close(); return; }
        if (flick || traveled > Math.min(120, surface.offsetHeight * 0.25)) {
          this.setAttribute('swipe-out', '');
          surface.style.transition = 'transform 200ms ease-in';
          surface.style.transform = 'translateY(100%)';
          setTimeout(() => this.close(), 170);
          return;
        }
        surface.style.transition = 'transform 240ms cubic-bezier(0.32, 0.72, 0, 1)';
        surface.style.transform = 'translateY(0)';
        setTimeout(() => {
          surface.style.removeProperty('transform');
          surface.style.removeProperty('transition');
        }, 260);
      };

      surface.addEventListener('touchstart', start, { passive: true });
      surface.addEventListener('touchmove', move, { passive: false });
      surface.addEventListener('touchend', end);
      surface.addEventListener('touchcancel', end);
    }
  }
  customElements.define('hemma-popup', HemmaPopup);

  // A cold load straight into a Hemma panel never loads HA's dashboard code, which is what defines loadCardHelpers.
  window.hemmaLovelaceLoad = window.hemmaLovelaceLoad || function () {
    if (window.loadCardHelpers) return Promise.resolve();
    if (!window.__hemmaLL) window.__hemmaLL = (async function () {
      try {
        await customElements.whenDefined('partial-panel-resolver');
        var pr = document.createElement('partial-panel-resolver');
        pr.hass = { panels: [{ url_path: 'tmp', component_name: 'lovelace' }] };
        pr._updateRoutes();
        await pr.routerOptions.routes.tmp.load();
      } catch (e) {}
    })();
    return window.__hemmaLL;
  };

  async function cardHelpers() {
    if (window.hemmaLovelaceLoad) window.hemmaLovelaceLoad();
    for (var i = 0; i < 120 && !window.loadCardHelpers; i++) {
      await new Promise((r) => setTimeout(r, 50));
    }
    return window.loadCardHelpers ? window.loadCardHelpers() : null;
  }

  function popupHost() {
    var ha = document.querySelector('home-assistant');
    return (ha && ha.shadowRoot) || document.body;
  }

  var _el = null;
  function instance() {
    if (!_el) _el = document.createElement('hemma-popup');
    var host = popupHost();
    if (_el.parentNode !== host) host.appendChild(_el);
    return _el;
  }

  window.hemmaPopupAction = function () {
    return window.hemmaPopup ? 'fire-dom-event' : 'more-info';
  };

  window.hemmaPopup = {
    open: function (data, origin) {
      var c = data && data.content;
      // A camera tile grows into a popup with its live feed, which opens the full camera view from there.
      if (c && c.type === 'custom:hemma-camera-panel' && customElements.get('hemma-cam-popup-panel')) data = Object.assign({}, data, { content: Object.assign({}, c, { type: 'custom:hemma-cam-popup-panel' }) });
      // A Now Playing tile opens the full-screen player, its artwork growing out of the tile; other media tiles keep the popup.
      var tpl = origin && origin._config && [].concat(origin._config.template || []);
      if (c && c.type === 'custom:hemma-media-panel' && window.hemmaMediaFull && tpl && tpl.some(function (t) { return /now_playing/.test(String(t)); })) {
        window.hemmaMediaFull.open(Object.assign({}, c, { type: undefined }), origin);
        return;
      }
      return instance().open(data || {}, origin);
    },
    close: function () { if (_el) _el.close(); },
    moreInfo: function (entityId, view) {
      var ha = document.querySelector('home-assistant');
      if (!ha || !entityId) return;
      ha.dispatchEvent(new CustomEvent('hass-more-info', {
        bubbles: true, composed: true, detail: { entityId: entityId, view: view },
      }));
    },
    get element() { return _el; },
    get surface() { return _el && _el.hasAttribute('open') ? _el.surface : null; },
    get enabled() { return flagOn(); },
    setEnabled: function (on) {
      window.HEMMA_POPUP = !!on;
      try { localStorage.setItem('hemma_popup', on ? '1' : '0'); } catch (e) {}
    },
  };

  window.addEventListener('ll-custom', function (ev) {
    if (!flagOn()) return;
    var cfg = ev.detail && ev.detail.hemma_popup;
    if (!cfg) return;
    // A tap that sets the mobile filter is not a tap that opens a popup. The
    // badge inherits its popup from hemma_popup_base, and button-card merges a
    // card's tap_action over the template's rather than replacing it, so one
    // event can carry both intentions.
    if (ev.detail.hemma_filter !== undefined || ev.detail.hemma_category !== undefined) return;
    ev.stopPropagation();
    var from = _lastTap && Date.now() - _lastTap.at < 1000 ? _lastTap.card : null;
    // Only a tile morphs; a badge's popup opens centered, as Home Assistant's dialogs do.
    if (from && from.shadowRoot && from.shadowRoot.querySelector('.badge-wrap')) from = null;
    _lastTap = null;
    window.hemmaPopup.open(cfg, from);
  }, true);

  // ll-custom is fired from <home-assistant>, so the tile that asked for the popup is read off the hass-action before it.
  var _lastTap = null;
  window.addEventListener('hass-action', function (ev) {
    var card = ev.composedPath().find(function (n) { return n && n.tagName === 'BUTTON-CARD' && (n._stateObj || (n._config && n._config.tap_action && n._config.tap_action.hemma_popup)); });
    if (card) _lastTap = { card: card, at: Date.now() };
  }, true);
})();

(function () {
  if (window._hemmaDialogChrome) return;
  window._hemmaDialogChrome = true;

  var MARK = '_hemmaChrome';

  var SHEET_RADIUS =
    ':host([placement="bottom"]) dialog {' +
    '  border-start-start-radius: var(--hemma-sheet-radius, 24px) !important;' +
    '  border-start-end-radius: var(--hemma-sheet-radius, 24px) !important;' +
    '}';

  var GRAIN = `
    dialog { isolation: isolate; }
    dialog::before, dialog::after {
      content: var(--hemma-dialog-grain-content, none); position: absolute; inset: 0; border-radius: inherit;
      pointer-events: none; background-size: 180px 180px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='discrete' tableValues='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
    }
    dialog::before { mix-blend-mode: overlay; opacity: var(--hemma-popup-grain, 0.10); }
    dialog::after  { mix-blend-mode: screen;  opacity: var(--hemma-popup-grain-dark, 0.04); }
  `;

  var NO_ENTRANCE =
    'dialog::backdrop { animation: none !important; transition: none !important; }';

  var STACKED_SCRIM =
    ':host([hemma-stacked]) dialog::backdrop {' +
    '  background-color: var(--hemma-stacked-scrim, transparent) !important;' +
    '  background-image: none !important;' +
    '  backdrop-filter: var(--hemma-stacked-scrim-backdrop, none) !important;' +
    '  -webkit-backdrop-filter: var(--hemma-stacked-scrim-backdrop, none) !important;' +
    '}';

  var POPUP_SHADOW = 'var(--hemma-popup-shadow, 0 12px 32px -16px rgba(0, 0, 0, 0.32))';
  var POPUP_GLASS =
    'dialog { box-shadow: ' + POPUP_SHADOW + ' !important; }' +
    ':host(:not([placement])) dialog, :host([placement="center"]) dialog { border-radius: var(--hemma-dialog-radius, 34px) !important; }' +
    ':host([placement="bottom"]) .body {' +
    '  border-start-start-radius: var(--hemma-sheet-radius, 24px) !important;' +
    '  border-start-end-radius: var(--hemma-sheet-radius, 24px) !important;' +
    '}';

  var DRAWER_SLIDE =
    '@keyframes hemma-drawer-in { from { translate: 0 100%; } to { translate: 0 0; } }' +
    ':host([placement="bottom"]) dialog { animation-name: hemma-drawer-in !important; }';

  var CSS_BY_HOST = {
    'wa-dialog':
      '@media (min-width: 451px) and (min-height: 501px) { dialog {' +
      '  margin-block-start: var(--hemma-popup-top, 112px) !important;' +
      '  max-block-size: calc(100dvh - var(--hemma-popup-top, 112px)' +
      '                  - var(--hemma-dialog-bottom-gap, 16px)) !important;' +
      '} }' + NO_ENTRANCE + STACKED_SCRIM + GRAIN + POPUP_GLASS,
    'wa-drawer': NO_ENTRANCE + STACKED_SCRIM + DRAWER_SLIDE + SHEET_RADIUS + GRAIN + POPUP_GLASS,
  };

  // The sidebar is a wa-drawer too; only the bottom sheet counts as a dialog.
  function isDialogHost(el) {
    if (!el || !CSS_BY_HOST[el.localName]) return false;
    return el.localName !== 'wa-drawer' || el.getAttribute('placement') === 'bottom';
  }

  // Only on Hemma's own pages, or over a Hemma popup: HA's settings dialogs (Repairs, #132) keep their own layout.
  function ours() {
    var hp = window.hemmaPopup && window.hemmaPopup.element;
    return !document.documentElement.classList.contains('hv-ha') || !!(hp && hp.hasAttribute('open'));
  }

  function injectInto(el) {
    if (!el || !el.shadowRoot || !isDialogHost(el)) return false;
    var st = el[MARK];
    if (!ours()) { if (st && st.isConnected) st.remove(); return false; }
    if (st && st.isConnected) return true;
    if (!st) { st = el[MARK] = document.createElement('style'); st.textContent = CSS_BY_HOST[el.localName]; }
    el.shadowRoot.appendChild(st);
    return true;
  }

  function inject(root, depth) {
    if (!root || depth > 12 || !root.querySelectorAll) return;
    root.querySelectorAll('*').forEach(function (el) {
      if (CSS_BY_HOST[el.localName]) injectInto(el);
      if (el.shadowRoot) inject(el.shadowRoot, depth + 1);
    });
  }

  function sweep() { inject(document, 0); }

  function patchShowModal() {
    var P = window.HTMLDialogElement && HTMLDialogElement.prototype;
    if (!P || P._hemmaPatched) return;
    P._hemmaPatched = true;
    var orig = P.showModal;
    P.showModal = function () {
      try {
        var root = this.getRootNode();
        if (root && root.host && isDialogHost(root.host)) {
          injectInto(root.host);
          var hp = window.hemmaPopup && window.hemmaPopup.element;
          root.host.toggleAttribute('hemma-stacked', !!(hp && hp.hasAttribute('open')));
          if (hp && hp.hasAttribute('open') && hp._veil) {
            var host = root.host, dlg = this, gone = false;
            var lift = function () {
              if (gone) return;
              gone = true;
              host.removeEventListener('wa-hide', lift);
              dlg.removeEventListener('close', lift);
              hp._veil(false);
            };
            hp._veil(true);
            host.addEventListener('wa-hide', lift);
            dlg.addEventListener('close', lift);
          }
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
  }

  // A view transition shows the page as flat snapshots, and backdrop blur is missing from them until it ends.
  function glassOnScreen() {
    var hp = window.hemmaPopup && window.hemmaPopup.element;
    if (hp && hp.hasAttribute('open')) return true;
    return !!getComputedStyle(document.documentElement).getPropertyValue('--hemma-glass-background');
  }

  function patchViewTransitions() {
    [window.Document && Document.prototype, window.Element && Element.prototype].forEach(function (P) {
      if (!P || !P.startViewTransition || P._hemmaVT) return;
      P._hemmaVT = true;
      var orig = P.startViewTransition;
      P.startViewTransition = function () {
        var vt = orig.apply(this, arguments);
        try {
          if (vt && glassOnScreen()) {
            if (vt.ready) vt.ready.catch(function () {});
            vt.skipTransition();
          }
        } catch (e) {}
        return vt;
      };
    });
  }

  function patchClass() {
    if (!window.customElements || !customElements.whenDefined) return;
    customElements.whenDefined('wa-dialog').then(function () {
      var C = customElements.get('wa-dialog');
      if (!C || C.prototype._hemmaPatched) return;
      C.prototype._hemmaPatched = true;
      var orig = C.prototype.connectedCallback;
      C.prototype.connectedCallback = function () {
        if (orig) orig.apply(this, arguments);
        var self = this;
        if (injectInto(self)) return;
        requestAnimationFrame(function () { injectInto(self); });
        [0, 8, 30, 120].forEach(function (d) {
          setTimeout(function () { injectInto(self); }, d);
        });
      };
    }).catch(function () {});
  }

  function boot() {
    var ha = document.querySelector('home-assistant');
    if (!ha || !ha.shadowRoot) { setTimeout(boot, 200); return; }
    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        for (var j = 0; j < recs[i].addedNodes.length; j++) {
          var n = recs[i].addedNodes[j];
          if (n.localName && /-dialog$/.test(n.localName)) {
            [0, 30, 120, 300].forEach(function (d) { setTimeout(sweep, d); });
            return;
          }
        }
      }
    }).observe(ha.shadowRoot, { childList: true });
    patchShowModal();
    patchClass();
    sweep();
  }

  // A backdrop-filter's first paint builds its texture, so it cannot be animated from nothing.
  var WARM = ['--hemma-scrim-backdrop, blur(6px) saturate(1.35)'];

  function warmFilter() {
    try {
      WARM.forEach(function (f, i) {
        var w = document.createElement('div');
        w.style.cssText =
          'position:fixed;left:' + i + 'px;bottom:0;width:1px;height:1px;'
          + 'z-index:0;pointer-events:none;'
          + 'backdrop-filter:var(' + f + ');'
          + '-webkit-backdrop-filter:var(' + f + ');';
        document.body.appendChild(w);
        w.getBoundingClientRect();
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { w.remove(); });
        });
      });
    } catch (e) {}
  }

  patchShowModal();
  patchViewTransitions();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(); warmFilter(); });
  } else {
    boot();
    warmFilter();
  }
})();

(function () {
  // The table may load before or after this file, so look it up per call.
  var _hemmaT = function (k, en, v) {
    if (typeof window._hemmaT === 'function') return window._hemmaT(k, en, v);
    var s = String(en);
    if (v) for (var p in v) s = s.split('{' + p + '}').join(String(v[p]));
    return s;
  };
  var _hemmaL = function (k, en) {
    var h = document.querySelector('home-assistant');
    var v = h && h.hass && h.hass.localize && h.hass.localize(k);
    return (v && v !== k) ? v : en;
  };
  if (window._hemmaUI) return;

  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var T = {
    ink:  'var(--hemma-popup-tiles-text-primary, #fff)',
    ink2: 'var(--hemma-popup-tiles-text-secondary, rgba(255,255,255,0.56))',
    ink3: 'var(--hemma-popup-ui-tertiary, rgba(255,255,255,0.42))',
    fill: 'var(--hemma-popup-ui-fill, rgba(255,255,255,0.06))',
    fill2:'var(--hemma-popup-ui-fill-2, rgba(255,255,255,0.10))',
    div:  'var(--hemma-popup-ui-divider, rgba(255,255,255,0.08))',
    blue: 'var(--hemma-popup-ui-action, var(--hemma-color-teal, #00C3D0))',
    green:'var(--hemma-popup-ui-good, #30D158)',
    amber:'var(--hemma-popup-ui-warn, #FF9F0A)',
    red:  'var(--hemma-popup-ui-bad, #FF453A)',
    accent: 'var(--hemma-color-teal, #00C3D0)',
    font: 'var(--primary-font-family, system-ui)',
    controlH: 314,
    controlW: 120,
  };

  var tone = function (t) {
    return t === 'good' ? T.green : t === 'warn' ? T.amber : t === 'bad' ? T.red
      : t === 'accent' ? T.accent : null;
  };

  function headline(o) {
    o = o || {};
    if (o.barTitle && !o.state) return '';
    var out = '<div style="font-family:' + T.font + ';text-align:center;'
      + 'padding:' + (o.padTop != null ? o.padTop : 2) + 'px 8px '
      + (o.barTitle ? ((o.caption != null || o.captionSlot) ? 3 : 10) : 18)
      + 'px;">';
    if (!o.barTitle) {
      out += '<div style="font-size:clamp(28px, 4.2vw, 38px);font-weight:700;'
        + 'letter-spacing:-0.02em;line-height:1.1;color:' + T.ink + ';">'
        + esc(o.title || '') + '</div>';
    }
    if (o.state) {
      var sheet = o.measure === 'sheet';
      out += '<div style="font-size:' + (sheet ? '22px' : 'clamp(17px, 2.1vw, 21px)')
        + ';font-weight:400;letter-spacing:' + (sheet ? '-0.5px' : '-0.01em')
        + ';margin-top:3px;color:'
        + (tone(o.stateTone) || (sheet ? T.ink : T.ink2)) + ';">'
        + esc(o.state) + '</div>';
    }
    if (o.caption != null || o.captionSlot) {
      out += '<div' + (o.captionId ? ' id="' + esc(o.captionId) + '"' : '')
        + ' style="font-size:' + (o.measure === 'sheet' ? '15px' : '14px')
        + ';font-weight:400;letter-spacing:-0.006em;'
        + 'margin-top:5px;min-height:18px;color:' + T.ink3 + ';'
        + 'transition:opacity .3s ease;opacity:' + (o.caption ? '1' : '0') + ';">'
        + esc(o.caption || '') + '</div>';
    }
    return out + '</div>';
  }

  function hero(o) {
    o = o || {};
    if (o.compact) {
      var cInk = tone(o.subTone);
      var out = '<div style="font-family:' + T.font + ';text-align:left;'
        + 'display:flex;align-items:flex-start;justify-content:space-between;'
        + 'gap:12px;padding:2px 2px 10px;">'
        + '<div style="display:flex;flex-direction:column;gap:1px;min-width:0;">';
      if (o.label) {
        out += '<div style="font-size:var(--hemma-popup-hero-label-size, 13px);'
          + 'letter-spacing:-0.01em;color:' + T.ink2 + ';">'
          + esc(o.label) + '</div>';
      }
      out += '<div style="font-size:var(--hemma-popup-hero-value-size,'
        + ' clamp(21px, 3.4vw, 28px));font-weight:600;letter-spacing:-0.02em;'
        + 'line-height:1.1;min-width:0;color:' + T.ink + ';">' + esc(o.value);
      if (o.unit) {
        out += '<span style="font-size:var(--hemma-popup-hero-unit-size,'
          + ' clamp(13px, 1.9vw, 17px));font-weight:400;letter-spacing:0;'
          + 'color:' + T.ink2 + ';"> ' + esc(o.unit) + '</span>';
      }
      out += '</div>';
      if (o.sub) {
        out += '<div style="font-size:13px;margin-top:2px;color:'
          + (cInk || T.ink2) + ';">' + esc(o.sub) + '</div>';
      }
      out += '</div>';
      if (o.trailing) {
        out += '<div style="flex:none;text-align:right;white-space:nowrap;'
          + 'display:flex;flex-direction:column;gap:1px;">';
        if (o.trailingLabel) {
          out += '<div style="font-size:var(--hemma-popup-hero-label-size, 13px);'
            + 'letter-spacing:-0.01em;color:' + T.ink3 + ';">'
            + esc(o.trailingLabel) + '</div>';
        }
        out += '<div style="font-size:17px;font-weight:600;letter-spacing:-0.01em;'
          + 'color:' + T.ink2 + ';">' + esc(o.trailing) + '</div></div>';
      }
      return out + '</div>';
    }
    var c = !!o.center;
    var left = '<div style="display:flex;flex-direction:column;min-width:0;'
      + 'gap:' + (c ? '6px' : '2px') + ';'
      + (c ? 'align-items:center;text-align:center;' : '') + '">';
    if (o.label) {
      left += '<div style="font-size:15px;font-weight:400;letter-spacing:-0.01em;'
        + 'color:' + T.ink2 + ';">' + esc(o.label) + '</div>';
    }
    var big = String(o.value == null ? '' : o.value).length <= 6;
    left += '<div style="font-size:' + (c ? '36px' : big ? '40px' : '28px') + ';'
      + 'font-weight:' + (c ? '400' : '600') + ';'
      + 'letter-spacing:' + (c ? '-0.01em' : '-0.025em') + ';line-height:1.08;'
      + 'font-variant-numeric:tabular-nums;display:flex;align-items:baseline;gap:7px;'
      + (c ? 'justify-content:center;' : '') + 'color:' + T.ink + ';">'
      + esc(o.value);
    if (o.unit) {
      left += '<span style="font-size:19px;font-weight:400;letter-spacing:0;color:' + T.ink2 + ';">'
        + esc(o.unit) + '</span>';
    }
    left += '</div>';
    if (o.sub) {
      left += '<div style="font-size:' + (c ? '16px' : '14px') + ';'
        + 'color:' + (tone(o.subTone) || (c ? T.ink : T.ink2)) + ';">'
        + esc(o.sub) + '</div>';
    }
    left += '</div>';

    var right = '';
    if (o.chip && o.chip.text) {
      var chipInk = tone(o.chip.tone) || T.ink2;
      right = '<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;'
        + 'font-weight:500;padding:5px 11px;border-radius:999px;background:' + T.fill + ';color:' + chipInk + ';">'
        + '<span style="width:7px;height:7px;border-radius:50%;background:currentColor;"></span>'
        + esc(o.chip.text) + '</span>';
    }

    return '<div style="font-family:' + T.font + ';display:flex;'
      + (c
          ? 'flex-direction:column;align-items:center;justify-content:center;gap:10px;'
            + 'padding:2px 4px 18px;text-align:center;'
          : 'align-items:flex-end;justify-content:space-between;gap:20px;'
            + 'padding:6px 4px 2px;text-align:left;')
      + '">' + left + right + '</div>';
  }

  var ICON_HUE = {
    light: 'var(--hemma-color-yellow, #FFCC00)',
    lamp: 'var(--hemma-color-yellow, #FFCC00)',
    bulb: 'var(--hemma-color-yellow, #FFCC00)',
    plex: 'var(--hemma-color-yellow, #FFCC00)',
    battery: 'var(--hemma-color-green, #30D158)',
    plant: 'var(--hemma-color-green, #30D158)',
    leaf: 'var(--hemma-color-green, #30D158)',
    energy: 'var(--hemma-color-green, #30D158)',
    power: 'var(--hemma-color-green, #30D158)',
    motion: 'var(--hemma-color-purple, #9333ea)',
    occupancy: 'var(--hemma-color-purple, #9333ea)',
    presence: 'var(--hemma-color-purple, #9333ea)',
    cellphone: 'var(--hemma-color-blue, #0A84FF)',
    phone: 'var(--hemma-color-blue, #0A84FF)',
    tablet: 'var(--hemma-color-blue, #0A84FF)',
    sunny: 'var(--hemma-color-yellow, #FFCC00)',
    beaker: 'var(--hemma-color-purple, #9333ea)',
  };

  function hueFor(name) {
    var n = String(name || '').toLowerCase();
    var keys = Object.keys(ICON_HUE);
    for (var i = 0; i < keys.length; i++) {
      if (n.indexOf(keys[i]) !== -1) return ICON_HUE[keys[i]];
    }
    return T.accent;
  }

  function icon(name, t) {
    if (!name) return '';
    var literal = (typeof t === 'string' && /^(var\(|#|rgb|hsl)/.test(t)) ? t : null;
    var fill = tone(t) || literal || hueFor(name);
    var tsz = 'var(--hemma-popup-icon-tile, 29px)';
    var tile = 'width:' + tsz + ';height:' + tsz + ';border-radius:7px;background:' + fill + ';flex:none;'
      + 'display:flex;align-items:center;justify-content:center;line-height:0;pointer-events:none;';
    if (String(name).indexOf(':') !== -1) {
      return '<div style="' + tile + '"><ha-icon icon="' + esc(name) + '" style="--mdc-icon-size:calc(' + tsz + ' * .62);'
        + 'width:calc(' + tsz + ' * .62);height:calc(' + tsz + ' * .62);color:#fff;display:flex;align-items:center;justify-content:center;'
        + 'line-height:0;"></ha-icon></div>';
    }
    var url = (typeof window.hemmaIconUrl === 'function')
      ? window.hemmaIconUrl(name) : '/Hemma/hemma_assets/icons/' + name + '.svg';
    return '<div style="' + tile + '"><div style="width:calc(' + tsz + ' * .586);height:calc(' + tsz + ' * .586);'
      + 'background-color:#fff;'
      + "-webkit-mask:url('" + url + "') center / contain no-repeat;"
      + "mask:url('" + url + "') center / contain no-repeat;\"></div></div>";
  }

  function group(rows, label, labelAction, opts) {
    rows = rows || [];
    var inside = !!(opts && opts.labelInside);
    var out = '';
    if (label && !inside) {
      out += '<div style="display:flex;align-items:baseline;justify-content:space-between;'
        + 'gap:12px;padding:0 4px 8px;">'
        + '<div style="font-size:15px;font-weight:600;letter-spacing:-0.01em;'
        + 'color:' + T.ink + ';">' + esc(label) + '</div>';
      if (labelAction && labelAction.text) {
        out += '<div class="hui-ga" style="font-size:15px;font-weight:500;'
          + 'color:' + (tone(labelAction.tone) || T.blue) + ';'
          + 'cursor:pointer;white-space:nowrap;letter-spacing:-0.01em;"'
          + (labelAction.svc ? ' data-hemma-svc="' + esc(JSON.stringify(labelAction.svc)) + '"' : '')
          + '>' + esc(labelAction.text) + '</div>';
      }
      out += '</div>';
    }
    out += '<style>'
      + 'ha-card.disabled{pointer-events:auto!important;}'
      + '.hui-row{transition:background-color .18s ease;}'
      + '@keyframes hemma-plate-hold{from,to{opacity:0;}}'
      + '@keyframes hemma-plate-in{'
      + 'from{opacity:0;transform:perspective(900px) translateZ(-70px);}'
      + 'to{opacity:1;transform:perspective(900px) translateZ(0);}}'
      + '.hui-plate{animation:var(--hemma-popup-plate-enter, none);'
      + 'animation-delay:var(--hemma-popup-plate-delay, 0ms);}'
      + '.hui-div{transition:opacity .18s ease;}'
      + '.hui-tap:active{background:' + T.fill2 + ';}'
      + '.hui-tap:active + .hui-div{opacity:0;}'
      + '.hui-div:has(+ .hui-tap:active){opacity:0;}'
      + '@media (hover:hover){'
      +   '.hui-tap:hover{background:var(--hemma-popup-row-hover, rgba(255,255,255,0.045));}'
      +   '.hui-tap:hover + .hui-div{opacity:0;}'
      +   '.hui-div:has(+ .hui-tap:hover){opacity:0;}'
      + '}'
      + '.hui-chev{opacity:var(--hemma-popup-chev-opacity, .35);'
      +   'flex:none;pointer-events:none;'
      +   'margin-inline-start:var(--hemma-popup-chev-gap, 0px);}'
      + '@media (min-width: 340px){'
      +   '.hui-sub{display:inline-block;max-width:100%;vertical-align:bottom;'
      +     'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
      +   '.hui-sub2::before{content:"\\00b7";opacity:.6;margin:0 .4em}'
      + '}'
      + '.hui-row{overflow:hidden;position:relative;--cf-w:88px;}'
      + '.hui-cf{position:absolute;top:12px;bottom:12px;right:8px;width:var(--cf-w);'
      +   'border-radius:calc(var(--hemma-popup-row-radius, 20px) - 9px);'
      +   'background:' + T.blue + ';color:#fff;font-size:14px;'
      +   'font-weight:560;display:grid;place-items:center;cursor:pointer;'
      +   'transform:translateX(calc(var(--cf-w) + 16px));'
      +   'transition:transform .36s cubic-bezier(.36,0,.16,1);}'
      // It is a button, so it answers the pointer like one.
      + '@media (hover:hover){.hui-cf:hover{filter:brightness(1.12);}}'
      + '.hui-cf:active{filter:brightness(0.94);}'
      + '.hui-row:not(.armed) .hui-cf{pointer-events:none;}'
      + '.hui-row.armed .hui-cf{transform:none;}'
      + '.hui-inner{display:flex;align-items:center;gap:12px;flex:1;min-width:0;'
      +   '--armed-x:0px;transform:translateX(var(--armed-x));'
      +   'transition:transform .36s cubic-bezier(.36,0,.16,1);}'
      + '.hui-row.armed .hui-inner{--armed-x:calc((var(--cf-w) + 16px) * -1);}'
      + '@media (prefers-reduced-motion:reduce){.hui-cf,.hui-inner{transition:none;}}'
      + '</style>';
    out += '<div class="hui-plate" style="background:var(--hemma-popup-row-fill, rgba(255,255,255,0.10));'
      + 'border-radius:var(--hemma-popup-row-radius, 20px);overflow:hidden;'
      + 'box-shadow:var(--hemma-popup-plate-shadow, none);'
      + 'backdrop-filter:var(--hemma-popup-plate-backdrop, none);'
      + '-webkit-backdrop-filter:var(--hemma-popup-plate-backdrop, none);">';
    if (label && inside) {
      out += '<div style="padding:var(--hemma-popup-row-pad-y, 8px)'
        + ' var(--hemma-popup-row-pad-x, 16px)'
        + ' var(--hemma-popup-group-label-gap, 10px);'
        + 'font-size:var(--hemma-popup-group-label-size, 15px);font-weight:600;'
        + 'letter-spacing:-0.01em;color:' + T.ink + ';">' + esc(label) + '</div>';
    }
    rows.forEach(function (r, i) {
      if (i) {
        out += '<div class="hui-div" style="height:1px;background:' + T.div
          + ';margin-left:calc(var(--hemma-popup-row-pad-x, 16px)'
          + ' + var(--hemma-popup-divider-inset, 0px));'
          + 'margin-right:var(--hemma-popup-row-pad-x, 16px);"></div>';
      }

      var arming = !!(r.svc && r.confirm);
      var armOnAction = !!(arming && r.entity && r.action);
      var tap = armOnAction
        ? ' data-hemma-mi="' + esc(r.entity) + '"'
        : arming
          ? ' data-hemma-arm=""'
          : (r.svc ? ' data-hemma-svc="' + esc(JSON.stringify(r.svc)) + '"'
                   : (r.entity ? ' data-hemma-mi="' + esc(r.entity) + '"' : ''));
      var tappable = arming || r.svc || r.entity || r.tappable;

      var lead;
      if (r.image !== undefined) {
        var plate = tone(r.iconTone)
          || ((typeof r.iconTone === 'string' && /^(var\(|#|rgb|hsl)/.test(r.iconTone))
                ? r.iconTone : null)
          || T.fill2;
        var psz = 'var(--hemma-popup-lead-plate, 32px)';
        lead = '<div style="width:' + psz + ';height:' + psz + ';border-radius:9px;flex:none;'
          + 'background:' + plate + ';display:grid;place-items:center;overflow:hidden;">'
          + (r.image
              ? '<img src="' + esc(r.image) + '" alt="" '
                + 'style="' + (r.imageFit === 'cover'
                    ? 'width:calc(' + psz + ' * .875);height:calc(' + psz + ' * .875);'
                      + 'border-radius:7px;object-fit:cover;'
                    : 'width:calc(' + psz + ' * .875);height:calc(' + psz + ' * .875);'
                      + 'object-fit:contain;')
                + 'display:block;">'
              : '<ha-icon icon="mdi:package-variant" style="--mdc-icon-size:19px;'
                + 'width:19px;height:19px;color:' + T.ink3 + ';"></ha-icon>')
          + '</div>';
      } else {
        lead = icon(r.icon, r.iconTone);
      }

      out += '<div class="hui-row' + (tappable ? ' hui-tap' : '') + '"' + tap
        + ' style="' + (tappable ? 'cursor:pointer;' : '')
        + 'display:flex;align-items:center;gap:12px;'
        + 'min-height:var(--hemma-popup-row-min, 52px);'
        + 'padding:var(--hemma-popup-row-pad-y, 8px) var(--hemma-popup-row-pad-x, 16px);">'
        + '<div class="hui-inner">'
        + lead
        + '<div style="flex:1;min-width:0;pointer-events:none;">'
        + '<div style="font-size:var(--hemma-popup-row-label-size, 17px);'
        + 'font-weight:var(--hemma-popup-row-label-weight, 400);line-height:1.15;'
        + 'letter-spacing:-0.022em;color:'
        + (tone(r.labelTone) || T.ink) + ';overflow:hidden;'
        + 'text-overflow:ellipsis;white-space:nowrap;">'
        // A dot stays visible beside a title that is cut short, so it sits outside the ellipsis.
        + (r.dot ? '<span style="display:flex;align-items:center;min-width:0;">'
          + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;">' + esc(r.label) + '</span>'
          + '<span style="flex:none;width:7px;height:7px;border-radius:50%;background:' + r.dot
          + ';margin-inline-start:7px;"></span></span>' : esc(r.label)) + '</div>';

      if (r.sub) {
        var subs = Array.isArray(r.sub) ? r.sub : [r.sub];
        subs.forEach(function (line, si) {
          var sLive = '';
          if (si === 0 && r.subLive && r.entity && r.subLive.total) {
            sLive = ' data-hemma-live="share" data-hemma-ent="' + esc(r.entity) + '"'
              + ' data-hemma-total="' + esc(r.subLive.total) + '"'
              + ' data-hemma-suffix="' + esc(r.subLive.suffix || '%') + '"';
          }
          out += '<div class="hui-sub' + (si ? ' hui-sub2' : '') + '"' + sLive
            + ' style="font-size:var(--hemma-popup-sub-size, 13px);line-height:1.15;margin-top:var(--hemma-popup-sub-gap, -3px);'
            + 'color:var(--hemma-popup-sub-color, ' + T.ink3 + ');overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'
            + esc(line) + '</div>';
        });
      }
      if (r.bar != null) {
        var bt = tone(r.barTone) || T.ink2;
        var pct = Math.max(0, Math.min(1, r.bar)) * 100;
        var live = r.liveAttr && r.entity
          ? ' data-hemma-live="bar" data-hemma-ent="' + esc(r.entity)
            + '" data-hemma-attr="' + esc(r.liveAttr) + '"'
          : '';
        out += '<div style="height:4px;border-radius:999px;background:' + T.fill2
          + ';margin-top:7px;overflow:hidden;">'
          + '<div' + live + ' style="height:100%;width:' + pct.toFixed(1) + '%;'
          + 'border-radius:999px;background:' + bt + ';'
          + 'transition:width .3s cubic-bezier(.36,0,.16,1);"></div></div>';
      }
      out += '</div>';

      if (r.action) {
        var aLive = '';
        if (r.actionLive && r.entity) {
          aLive = ' data-hemma-live="act" data-hemma-ent="' + esc(r.entity) + '"'
            + ' data-hemma-act="' + esc(JSON.stringify(r.actionLive)) + '"';
        }
        out += '<div' + aLive + (armOnAction ? ' data-hemma-arm=""' : '')
          + ' style="font-size:var(--hemma-popup-row-action-size, 16px);'
          + 'font-weight:500;color:'
          + (tone(r.actionTone) || T.blue) + ';white-space:nowrap;'
          + (armOnAction
              ? 'pointer-events:auto;cursor:pointer;padding:8px 10px;margin:-8px -10px;'
              : 'pointer-events:none;')
          + '">' + esc(r.action) + '</div>';
      }
      if (r.value != null && r.value !== '') {
        var vlive = '';
        if (r.liveWords && r.entity) {
          vlive = ' data-hemma-live="word" data-hemma-ent="' + esc(r.entity)
            + '" data-hemma-words="' + esc(JSON.stringify(r.liveWords)) + '"';
        } else if (r.liveAttr && r.entity) {
          vlive = ' data-hemma-live="text" data-hemma-ent="' + esc(r.entity)
            + '" data-hemma-attr="' + esc(r.liveAttr) + '"'
            + ' data-hemma-suffix="' + esc(r.liveSuffix || '') + '"';
        }
        out += '<div' + vlive + ' style="font-size:var(--hemma-popup-row-value-size, 17px);'
          + 'letter-spacing:-0.022em;color:'
          + (tone(r.valueTone) || r.valueColor || T.ink2)
          + ';margin-inline-start:var(--hemma-popup-value-gap, 0px)'
          + ';white-space:nowrap;pointer-events:none;">'
          + esc(r.value) + '</div>';
      }
      if ((r.entity || r.tappable) && (!r.svc || armOnAction) && r.chev !== false) {
        out += '<svg class="hui-chev" width="7" height="12" viewBox="0 0 7 12" aria-hidden="true">'
          + '<path d="M1 1L6 6L1 11" fill="none" stroke="' + T.ink3 + '" stroke-width="2" '
          + 'stroke-linecap="round" stroke-linejoin="round"/></svg>';
      }
      out += '</div>';   // .hui-inner

      if (arming) {
        out += '<div class="hui-cf" data-hemma-cf="' + esc(JSON.stringify(r.svc)) + '">'
          + esc(r.confirm === true ? _hemmaT('common.confirm', 'Confirm') : r.confirm) + '</div>';
      }
      out += '</div>';   // .hui-row
    });
    out += '</div>';

    return '<div style="font-family:' + T.font + ';text-align:left;">' + out + '</div>';
  }

  // series: [{ color, value, label }]
  function legend(series) {
    var out = '<div style="font-family:' + T.font + ';display:flex;gap:16px;padding:8px 4px 0;">';
    (series || []).forEach(function (s) {
      out += '<div style="display:flex;align-items:center;gap:6px;font-size:13px;color:' + T.ink2 + ';'
        + 'font-variant-numeric:tabular-nums;">'
        + '<span style="width:8px;height:8px;border-radius:2px;background:' + s.color + ';"></span>'
        + '<b style="color:' + T.ink + ';font-weight:500;">' + esc(s.value) + '</b> ' + esc(s.label) + '</div>';
    });
    return out + '</div>';
  }

  if (!window._hemmaUIBound) {
    window._hemmaUIBound = true;
    var closeMediaOverlay = function (ov) {
      if (!ov || ov.hidden) return;
      if (ov._hemmaHidX) {
        ov._hemmaHidX.style.removeProperty('visibility');
        ov._hemmaHidX = null;
      }
      ov.classList.add('hui-closing');
      setTimeout(function () {
        ov.hidden = true;
        ov.classList.remove('hui-closing');
      }, 190);
    };
    var fire = function (ev) {
      if (Date.now() - (window._hemmaLastScrollTs || 0) < 400) return;
      var path = (ev.composedPath && ev.composedPath()) || [ev.target];
      for (var i = 0; i < path.length; i++) {
        var t = path[i];
        if (t && t.classList && t.classList.contains('hui-cf')) {
          if (Date.now() - (window._hemmaUILastTap || 0) < 400) return;
          window._hemmaUILastTap = Date.now();
          try {
            var cs = JSON.parse(t.dataset.hemmaCf);
            var ha3 = document.querySelector('home-assistant');
            if (ha3 && ha3.hass && cs && cs.domain) {
              ha3.hass.callService(cs.domain, cs.service, cs.data || {}, cs.target || undefined);
            }
          } catch (err) { console.error('hemma: bad confirm row', err); }
          if (t.parentNode && t.parentNode.classList) t.parentNode.classList.remove('armed');
          ev.preventDefault(); ev.stopPropagation();
          return;
        }
        if (t && t.dataset && t.dataset.hemmaMedia !== undefined) {
          if (Date.now() - (window._hemmaUILastTap || 0) < 400) return;
          window._hemmaUILastTap = Date.now();
          window._hemmaSuppressDismiss = Date.now() + 600;
          var shelf = t.closest && t.closest('.hui-mrow');
          var wrapM = shelf && shelf.parentElement;
          var ov = wrapM && wrapM.querySelector && wrapM.querySelector('.hui-mov');
          if (ov) {
            var vv = window.visualViewport;
            var vw = (vv && vv.width) || window.innerWidth;
            var vh = (vv && vv.height) || window.innerHeight;
            var place = function () {
              ov.style.left = '0px'; ov.style.top = '0px';
              ov.style.right = 'auto'; ov.style.bottom = 'auto';
              ov.style.width = vw + 'px';
              ov.style.height = vh + 'px';
              var r0 = ov.getBoundingClientRect();
              ov.style.left = (r0.left ? -r0.left : 0) + 'px';
              ov.style.top = (r0.top ? -r0.top : 0) + 'px';
              var host = ov.getRootNode && ov.getRootNode().host;
              var pop = host;
              while (pop && !(pop.shadowRoot
                     && pop.shadowRoot.querySelector('.header-close'))) {
                pop = pop.parentElement
                  || (pop.getRootNode && pop.getRootNode().host);
              }
              var cls = pop && pop.shadowRoot.querySelector('.header-close');
              if (cls) {
                var cr = cls.getBoundingClientRect();
                if (cr.height) {
                  ov.style.paddingTop = Math.max(0, cr.top) + 'px';
                  var bk = ov.querySelector('.hui-mback');
                  var col = ov.querySelector('.hui-movin');
                  if (bk && col) {
                    bk.style.marginLeft = '0px';
                    var br = col.getBoundingClientRect();
                    bk.style.marginLeft = (cr.left - br.left) + 'px';
                  }
                  ov._hemmaHidX = cls;
                  cls.style.visibility = 'hidden';
                }
              }
            };
            ov.hidden = false;
            place();
            requestAnimationFrame(place);
            if (ov._hemmaPlace) window.removeEventListener('resize', ov._hemmaPlace);
            ov._hemmaPlace = function () {
              if (ov.hidden) return;
              vw = (vv && vv.width) || window.innerWidth;
              vh = (vv && vv.height) || window.innerHeight;
              place();
            };
            window.addEventListener('resize', ov._hemmaPlace);
            var want = t.dataset.hemmaMedia;
            ov.querySelectorAll('.hui-mdet').forEach(function (d) {
              d.hidden = d.dataset.i !== want;
              if (!d.hidden) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
            });
            ov.hidden = false;
          }
          ev.preventDefault(); ev.stopPropagation();
          return;
        }
        if (t && t.classList && t.classList.contains('hui-mback')) {
          window._hemmaSuppressDismiss = Date.now() + 600;
          closeMediaOverlay(t.closest ? t.closest('.hui-mov') : null);
          ev.preventDefault(); ev.stopPropagation();
          return;
        }
        // Anywhere on the overlay that is not the detail itself closes it.
        if (t && t.classList && t.classList.contains('hui-mov')) {
          window._hemmaSuppressDismiss = Date.now() + 600;
          closeMediaOverlay(t);
          ev.preventDefault(); ev.stopPropagation();
          return;
        }
        if (t && t.dataset && t.dataset.hemmaArm !== undefined) {
          if (Date.now() - (window._hemmaUILastTap || 0) < 400) return;
          window._hemmaUILastTap = Date.now();
          // The marker may sit on the row or on its action label.
          var armRow = (t.classList && t.classList.contains('hui-row')) ? t
            : (t.closest ? t.closest('.hui-row') : null);
          if (!armRow) return;
          var rt = t.getRootNode && t.getRootNode();
          if (rt && rt.querySelectorAll) {
            rt.querySelectorAll('.hui-row.armed').forEach(function (o) {
              if (o !== armRow) o.classList.remove('armed');
            });
          }
          armRow.classList.toggle('armed');
          ev.preventDefault(); ev.stopPropagation();
          return;
        }
        if (t && t.dataset && t.dataset.hemmaSvc) {
          if (Date.now() - (window._hemmaUILastTap || 0) < 400) return;
          window._hemmaUILastTap = Date.now();
          try {
            var spec = JSON.parse(t.dataset.hemmaSvc);
            var ha2 = document.querySelector('home-assistant');
            if (ha2 && ha2.hass && spec && spec.domain && spec.service) {
              ha2.hass.callService(spec.domain, spec.service, spec.data || {}, spec.target || undefined);
            }
          } catch (err) { console.error('hemma: bad service row', err); }
          ev.preventDefault(); ev.stopPropagation();
          return;
        }
        if (t && t.dataset && t.dataset.hemmaMi) {
          if (Date.now() - (window._hemmaUILastTap || 0) < 400) return;
          window._hemmaUILastTap = Date.now();
          var ha = document.querySelector('home-assistant');
          if (ha) {
            var el = window.hemmaPopup && window.hemmaPopup.element;
            if (el) el._miOpenedAt = Date.now();
            ha.dispatchEvent(new CustomEvent('hass-more-info', {
              bubbles: true, composed: true, detail: { entityId: t.dataset.hemmaMi },
            }));
          }
          return;
        }
      }
    };
    var TAP_SLOP = 10;
    var tp = null;
    document.addEventListener('touchstart', function (ev) {
      var t0 = ev.touches && ev.touches[0];
      tp = t0 ? { x: t0.clientX, y: t0.clientY, moved: false } : null;
    }, { capture: true, passive: true });
    document.addEventListener('touchmove', function (ev) {
      if (!tp) return;
      var t1 = ev.touches && ev.touches[0];
      if (!t1) return;
      if (Math.abs(t1.clientX - tp.x) > TAP_SLOP
        || Math.abs(t1.clientY - tp.y) > TAP_SLOP) {
        tp.moved = true;
        window._hemmaLastScrollTs = Date.now();
      }
    }, { capture: true, passive: true });
    document.addEventListener('touchcancel', function () { tp = null; },
      { capture: true, passive: true });
    document.addEventListener('click', fire, true);
    document.addEventListener('touchend', function (ev) {
      var moved = !!(tp && tp.moved);
      tp = null;
      if (moved) return;
      fire(ev);
    }, true);

    var drag = null;
    var pctFrom = function (el, clientY) {
      var b = el.getBoundingClientRect();
      if (!b.height) return 0;
      var p = (b.bottom - clientY) / b.height * 100;
      return Math.max(0, Math.min(100, Math.round(p)));
    };
    var paint = function (el, pct) {
      var fill = el.querySelector('.hui-sl-fill');
      if (!fill) return;
      var inv = false;
      try { inv = !!JSON.parse(el.dataset.hemmaSlider).invert; } catch (e) {}
      fill.style.height = (inv ? 100 - pct : pct) + '%';
    };
    document.addEventListener('pointerdown', function (ev) {
      var path = (ev.composedPath && ev.composedPath()) || [ev.target];
      for (var i = 0; i < path.length; i++) {
        var el = path[i];
        if (el && el.dataset && el.dataset.hemmaSlider !== undefined) {
          drag = { el: el, pct: pctFrom(el, ev.clientY) };
          el.classList.add('drag');
          paint(el, drag.pct);
          ev.preventDefault();
          return;
        }
      }
    }, true);
    document.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      drag.pct = pctFrom(drag.el, ev.clientY);
      paint(drag.el, drag.pct);
      ev.preventDefault();
    }, true);
    var endDrag = function () {
      if (!drag) return;
      var d = drag; drag = null;
      d.el.classList.remove('drag');
      try {
        var spec = JSON.parse(d.el.dataset.hemmaSlider);
        var ha = document.querySelector('home-assistant');
        if (ha && ha.hass && spec && spec.domain) {
          var data = {};
          data[spec.field || 'position'] = d.pct;
          ha.hass.callService(spec.domain, spec.service, data, spec.target || undefined);
        }
      } catch (err) { console.error('hemma: bad slider', err); }
    };
    document.addEventListener('pointerup', endDrag, true);
    document.addEventListener('pointercancel', endDrag, true);
  }

  function shelf(items, label) {
    items = items || [];
    var out = '';
    if (label) {
      out += '<div style="font-size:15px;font-weight:600;letter-spacing:-0.01em;color:'
        + T.ink + ';padding:0 4px 10px;">' + esc(label) + '</div>';
    }
    out += '<style>'
      + '.hui-shelf{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;'
      +   '-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:2px 4px 4px;}'
      + '.hui-shelf::-webkit-scrollbar{display:none;}'
      + '.hui-art{flex:0 0 auto;width:136px;scroll-snap-align:start;}'
      + '.hui-art .p{position:relative;width:136px;height:204px;border-radius:12px;'
      +   'overflow:hidden;background:' + T.fill + ';'
      +   'box-shadow:0 8px 22px -10px rgba(0,0,0,.75);'
      +   'transition:transform .2s cubic-bezier(.36,0,.16,1);}'
      + '.hui-art .p::after{content:"";position:absolute;inset:0;border-radius:inherit;'
      +   'box-shadow:inset 0 0 0 1px rgba(255,255,255,.10);pointer-events:none;}'
      + '.hui-art img{width:100%;height:100%;object-fit:cover;display:block;}'
      + '.hui-art .t{font-size:15px;font-weight:500;color:' + T.ink + ';margin-top:9px;'
      +   'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
      + '.hui-cap{display:flex;align-items:center;gap:6px;margin-top:4px;}'
      + '.hui-pill{font-size:11px;font-weight:600;letter-spacing:.02em;padding:2px 7px;'
      +   'border-radius:999px;white-space:nowrap;flex:none;background:' + T.fill2 + ';'
      +   'color:' + T.ink2 + ';font-variant-numeric:tabular-nums;}'
      + '.hui-when{font-size:13px;color:' + T.ink3 + ';overflow:hidden;'
      +   'text-overflow:ellipsis;white-space:nowrap;}'
      + '.hui-art .n{position:absolute;top:8px;right:8px;width:10px;height:10px;'
      +   'border-radius:50%;background:' + T.blue + ';box-shadow:0 0 0 2px rgba(0,0,0,.45);}'
      + '@media (hover:hover){.hui-art:hover .p{transform:scale(1.035);}}'
      + '@media (prefers-reduced-motion:reduce){.hui-art .p{transition:none;}}'
      + '</style>';
    out += '<div class="hui-shelf">';
    items.forEach(function (it) {
      out += '<div class="hui-art"><div class="p">'
        + (it.image
            ? '<img src="' + esc(it.image) + '" loading="lazy" alt=""/>'
            : '<div style="width:100%;height:100%;display:flex;align-items:center;'
              + 'justify-content:center;color:' + T.ink3 + ';font-size:24px;">\u25b6</div>')
        + (it.unwatched ? '<div class="n"></div>' : '')
        + '</div>'
        + '<div class="t">' + esc(it.title) + '</div>';
      if (it.badge || it.meta) {
        out += '<div class="hui-cap">';
        if (it.badge) out += '<span class="hui-pill">' + esc(it.badge) + '</span>';
        if (it.meta) out += '<span class="hui-when">' + esc(it.meta) + '</span>';
        out += '</div>';
      }
      out += '</div>';
    });
    out += '</div>';
    return '<div style="font-family:' + T.font + ';text-align:left;">' + out + '</div>';
  }

  function prime(urls) {
    var seen = window._hemmaImgPrimed || (window._hemmaImgPrimed = new Set());
    var todo = [];
    (urls || []).forEach(function (u) {
      if (!u || seen.has(u)) return;
      seen.add(u);
      todo.push(u);
    });
    if (!todo.length) return;
    var go = function () {
      todo.forEach(function (u) {
        var im = new Image();
        try { im.fetchPriority = 'low'; } catch (e) {}
        im.decoding = 'async';
        im.src = u;
      });
    };
    if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1200);
  }

  function mediaRow(items, label, opts) {
    items = items || [];
    opts = opts || {};
    var base = opts.base == null ? 0.08 : Number(opts.base);
    var step = opts.step == null ? 0.028 : Number(opts.step);
    var first = Number(opts.index) || 0;
    var delay = function (i) { return (base + (first + i) * step).toFixed(3) + 's'; };
    var out = '';
    if (label) {
      out += '<div class="hui-mlabel" style="--hui-d:' + delay(0) + ';">'
        + esc(label) + '</div>';
    }
    out += '<style>'
      + '.hui-mrow{display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));'
      +   'gap:26px 30px;padding:2px var(--hui-gutter, var(--hemma-popup-gutter, 26px)) 4px;}'
      + '@media (max-width: 900px){.hui-mrow{grid-template-columns:repeat(2, minmax(0, 1fr));}}'
      + '@media (max-width: 640px){.hui-mrow{grid-template-columns:minmax(0, 1fr);'
      +   'gap:var(--hui-mrow-gap-phone, 32px);}}'
      + '.hui-m{min-width:0;padding:0;border-radius:18px;}'
      + '.hui-m .fa{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;'
      +   'overflow:hidden;background:' + T.fill + ';'
      +   'box-shadow:0 10px 26px -12px rgba(0,0,0,.8);}'
      + '.hui-m .fa::after{content:"";position:absolute;inset:0;border-radius:inherit;'
      +   'box-shadow:inset 0 0 0 1px rgba(255,255,255,.10);pointer-events:none;}'
      + '.hui-m img{width:100%;height:100%;object-fit:cover;display:block;}'
      + '.hui-m .w{font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;'
      +   'color:' + T.ink3 + ';margin-top:10px;overflow:hidden;'
      +   'text-overflow:ellipsis;white-space:nowrap;}'
      + '.hui-m .h,.hui-m .hm{font-size:16px;font-weight:600;letter-spacing:-0.01em;'
      +   'color:' + T.ink + ';margin-top:2px;overflow:hidden;'
      +   'text-overflow:ellipsis;white-space:nowrap;}'
      + '.hui-m .e{font-size:13px;color:' + T.ink2 + ';margin-top:2px;overflow:hidden;'
      +   'text-overflow:ellipsis;white-space:nowrap;}'
      + '.hui-m .hm,.hui-m .e{display:none;}'
      + '.hui-m .s{font-size:14px;line-height:1.42;color:' + T.ink2 + ';margin-top:4px;'
      +   'white-space:normal !important;overflow-wrap:anywhere;'
      +   'display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;'
      +   'overflow:hidden;max-height:calc(1.42em * 5);}'
      + '.hui-m .ck{position:absolute;top:8px;right:8px;width:26px;height:26px;'
      +   'border-radius:50%;background:rgba(0,0,0,.64);display:grid;'
      +   'place-items:center;box-shadow:0 1px 3px rgba(0,0,0,.30),'
      +   'inset 0 0 0 0.5px rgba(255,255,255,.18);}'
      + '.hui-m .ck svg{width:15px;height:15px;display:block;}'
      + '@media (max-width: 640px){'
      +   '.hui-m.split .h{display:none;}'
      +   '.hui-m .hm,.hui-m .e{display:block;}'
      +   '.hui-m .s{display:none;}'
      +   '.hui-mlabel{--hui-label-size:24px;--hui-label-gap:10px;'
      +     '--hui-label-weight:700;--hui-label-track:-0.02em;}}'
      + '@media (max-width: 640px){.hui-mlabel{--hui-label-size:17px;}}'
      + '@keyframes hui-m-in{from{opacity:0;transform:translateY(10px) scale(0.986);}'
      +   'to{opacity:1;transform:none;}}'
      + '@keyframes hui-tx-in{from{opacity:0.2;transform:scale(0.972) translateY(5px);}'
      +   'to{opacity:1;transform:none;}}'
      + '.hui-mlabel{font-size:var(--hui-label-size, 17px);'
      +   'font-weight:var(--hui-label-weight, 600);'
      +   'letter-spacing:var(--hui-label-track, -0.01em);color:' + T.ink + ';'
      +   'padding:0 var(--hui-gutter, var(--hemma-popup-gutter, 26px)) var(--hui-label-gap, 10px);'
      +   'transform-origin:0% 40%;'
      +   'animation:hui-tx-in var(--hui-tx-dur, .28s) cubic-bezier(0.32, 0.72, 0, 1) both;'
      +   'animation-delay:var(--hui-d, 0s);}'
      + '.hui-m{animation:hui-m-in var(--hui-cell-dur, .28s) cubic-bezier(0.16, 1, 0.3, 1) backwards;'
      +   'animation-delay:var(--hui-d, 0s);}'
      + '.hui-m .w,.hui-m .h,.hui-m .hm,.hui-m .e,.hui-m .s{transform-origin:0% 40%;'
      +   'animation:hui-tx-in var(--hui-tx-dur, .28s) cubic-bezier(0.32, 0.72, 0, 1) both;}'
      + '.hui-m .w{animation-delay:calc(var(--hui-d, 0s) + .03s);}'
      + '.hui-m .h,.hui-m .hm{animation-delay:calc(var(--hui-d, 0s) + .045s);}'
      + '.hui-m .e,.hui-m .s{animation-delay:calc(var(--hui-d, 0s) + .06s);}'
      + '.hui-m .fa img{opacity:0;transition:opacity .24s ease;}'
      + '.hui-m .fa.rdy img{opacity:1;}'
      + '@media (prefers-reduced-motion:reduce){'
      +   '.hui-mlabel,.hui-m,.hui-m .w,.hui-m .h,.hui-m .hm,.hui-m .e,'
      +   '.hui-m .s{animation:none;}'
      +   '.hui-m .fa img{transition:none;}}'
      + (opts.tiles
          ? '.hui-m{position:relative;border-radius:var(--hemma-popup-row-radius, 20px);'
          +   'overflow:hidden;box-shadow:var(--hemma-popup-plate-shadow, none);'
          +   'background:var(--hemma-popup-row-fill, rgba(255,255,255,0.10));}'
          + '.hui-m .fa{position:relative;width:100%;aspect-ratio:16/9;'
          +   'border-radius:0;margin:0;overflow:hidden;}'
          + '.hui-m .fa img{width:100%;height:100%;object-fit:cover;display:block;}'
          + '.hui-m .ph{width:100%;height:100%;display:flex;align-items:center;'
          +   'justify-content:center;color:' + T.ink3 + ';font-size:26px;}'
          + '.hui-m .sc{position:absolute;inset:auto 0 0 0;height:48%;'
          +   'background:linear-gradient(to top,'
          +     'rgba(0,0,0,0.72) 0%,rgba(0,0,0,0.44) 38%,'
          +     'rgba(0,0,0,0.16) 70%,rgba(0,0,0,0) 100%);'
          +   'pointer-events:none;}'
          + '.hui-m .cap{position:absolute;left:0;right:0;bottom:0;'
          +   'padding:0 14px 12px;pointer-events:none;}'
          + '.hui-m .cap .t{font-size:16px;font-weight:600;letter-spacing:-0.01em;'
          +   'color:#fff;text-shadow:0 1px 4px rgba(0,0,0,0.5);'
          +   'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
          + '.hui-m .cap .yr{font-weight:400;color:rgba(255,255,255,0.72);}'
          + '.hui-m .cap .l2{font-size:13px;margin-top:1px;'
          +   'color:rgba(255,255,255,0.62);text-shadow:0 1px 3px rgba(0,0,0,0.5);'
          +   'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
          + '.hui-m .rt{position:absolute;top:10px;left:10px;'
          +   'font-size:12px;font-weight:600;color:#fff;'
          +   'padding:4px 9px;border-radius:999px;'
          +   'background:rgba(0,0,0,0.55);'
          +   'backdrop-filter:var(--hemma-popup-tile-backdrop, none);'
          +   '-webkit-backdrop-filter:var(--hemma-popup-tile-backdrop, none);}'
          + '.hui-m .ck{top:10px;right:10px;}'
          + '.hui-m{transition:transform .2s ease, box-shadow .2s ease;'
          +   'transform:scale(1);}'
          + '@media (hover:hover){'
          +   '.hui-m:hover{transform:scale(1.014);'
          +     'box-shadow:var(--hemma-popup-plate-shadow-hover,'
          +     ' 0 22px 48px -20px rgba(0,0,0,0.58), 0 3px 10px -5px rgba(0,0,0,0.34));}'
          + '}'
          + '@media (hover:hover){.hui-m:hover .fa img{transform:scale(1.022);}}'
          + '.hui-m .fa img{transition:transform .3s cubic-bezier(0.16, 1, 0.3, 1);}'
          + '.hui-m:active{transform:scale(0.99);}'
          + '.hui-m{cursor:pointer;}'
          + '.hui-mov{position:fixed;inset:0;z-index:20;display:grid;'
          +   'align-items:start;justify-items:center;padding:24px;'
          +   'box-sizing:border-box;'
          // Blur only - the darkening read as a scrim on top of the popup's own.
          +   'backdrop-filter:var(--hemma-media-overlay-backdrop,blur(18px));'
          +   '-webkit-backdrop-filter:var(--hemma-media-overlay-backdrop,blur(18px));}'
          + '.hui-mov[hidden]{display:none;}'
          + '.hui-mov{transition:opacity .19s ease,'
          +   'backdrop-filter .19s ease,-webkit-backdrop-filter .19s ease;}'
          + '.hui-mov.hui-closing{opacity:0;'
          +   'backdrop-filter:var(--hemma-media-overlay-backdrop,blur(0px));'
          +   '-webkit-backdrop-filter:var(--hemma-media-overlay-backdrop,blur(0px));}'
          + '.hui-mdet{transition:transform .19s cubic-bezier(0.4, 0, 1, 1);}'
          + '.hui-mov.hui-closing .hui-mdet{transform:scale(0.97);}'
          + '.hui-mdet[hidden]{display:none;}'
          + '.hui-movin{width:min(760px, 100%);max-height:100%;min-height:0;'
          +   'display:flex;flex-direction:column;align-items:flex-start;gap:18px;}'
          + '.hui-mback{width:48px;height:48px;border-radius:50%;position:relative;'
          +   'flex:none;display:flex;align-items:center;justify-content:center;'
          +   'cursor:pointer;pointer-events:auto;transition:transform .15s ease;'
          +   'background:var(--hemma-popup-row-fill, rgba(255,255,255,0.10));'
          +   'backdrop-filter:var(--hemma-popup-plate-backdrop, none);'
          +   '-webkit-backdrop-filter:var(--hemma-popup-plate-backdrop, none);'
          +   'box-shadow:var(--hemma-popup-plate-shadow, none);}'
          + '.hui-mback:active{transform:scale(0.94);}'
          + '.hui-mdet{width:100%;flex:1 1 auto;min-height:0;overflow:auto;'
          +   'scrollbar-width:none;'
          +   'border-radius:var(--hemma-popup-row-radius, 20px);'
          +   'background:var(--hemma-popup-row-fill, rgba(255,255,255,0.10));'
          +   'box-shadow:var(--hemma-popup-detail-shadow,'
          +   ' 0 10px 30px -22px rgba(0,0,0,0.45));'
          // The same depth entrance everything else uses.
          +   'animation:hemma-plate-in 320ms cubic-bezier(0.2,0.8,0.3,1) both;}'
          + '.hui-mdet::-webkit-scrollbar{display:none;}'
          + '.hui-mdet .fa{width:100%;aspect-ratio:16/9;overflow:hidden;'
          +   'border-radius:var(--hemma-popup-row-radius, 20px)'
          +   ' var(--hemma-popup-row-radius, 20px) 0 0;}'
          + '.hui-mdet .fa img{width:100%;height:100%;object-fit:cover;display:block;}'
          + '.hui-mdet .meta{padding:18px 22px 22px;}'
          + '.hui-mdet .t{font-size:24px;font-weight:700;letter-spacing:-0.02em;'
          +   'color:' + T.ink + ';}'
          + '.hui-mdet .yr{font-weight:400;color:' + T.ink2 + ';}'
          + '.hui-mdet .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}'
          + '.hui-mdet .c{font-size:12px;font-weight:600;color:' + T.ink2 + ';'
          +   'background:' + T.fill2 + ';border-radius:999px;padding:5px 10px;}'
          + '.hui-mdet .t,.hui-mdet .s,.hui-mdet .c{white-space:normal;'
          +   'overflow:visible;text-overflow:clip;}'
          + '.hui-mdet .s{overflow-wrap:anywhere;'
          +   'font-size:15px;line-height:1.45;margin-top:14px;'
          +   'color:' + T.ink2 + ';}'
          + '@keyframes hemma-plate-in{'
          +   'from{opacity:0;transform:perspective(900px) translateZ(-70px);}'
          +   'to{opacity:1;transform:perspective(900px) translateZ(0);}}'
          + '.hui-m{animation:hemma-plate-in var(--hui-cell-dur, .42s) '
          +   'cubic-bezier(0.16, 1, 0.3, 1) backwards;animation-delay:0s;}'
          + '.hui-mlabel{animation-delay:0s;}'
          + '.hui-m,.hui-mrow,.hui-mov{pointer-events:auto;}'
          + '.hui-mrow{grid-template-columns:'
          +   'repeat(var(--hui-cols, 3), var(--hui-tile-w, min(381px, (min(1260px, 94vw) - 116px) / 3)));}'
          + '@media (max-width: 900px){.hui-mrow{'
          +   'grid-template-columns:repeat(2, minmax(0, 1fr));}}'
          + '@media (max-width: 640px){.hui-mrow{'
          +   'grid-template-columns:minmax(0, 1fr);}}'
          + '@media (max-width: 640px){'
          +   '.hui-mrow{grid-template-columns:minmax(0, 1fr);}'
          +   '.hui-m,.hui-m:first-child{grid-column:auto;}}'
          : '')
      + '</style>';
    var nT = items.length;
    out += '<div class="hui-mrow"'
      + (opts.tiles ? ' style="--hui-cols:' + Math.min(nT, 3) + ';"' : '')
      + '>';
    if (opts.tiles) {
      items.forEach(function (it, i) {
        out += '<div class="hui-m" data-hemma-media="' + i + '"'
          + ' style="--hui-d:' + delay(i + 1) + ';">'
          + '<div class="fa">'
          + (it.image
              ? '<img src="' + esc(it.image) + '" alt="" decoding="async" '
                + 'onload="this.parentNode.classList.add(\'rdy\')" '
                + 'onerror="this.onerror=null;this.style.display=\'none\'"/>'
              : '<div class="ph">\u25b6</div>')
          + '<div class="sc"></div>'
          + (it.rating ? '<div class="rt">' + esc(it.rating) + '</div>' : '')
          + (it.watched
              ? '<div class="ck"><svg viewBox="0 0 24 24" aria-hidden="true">'
                + '<path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" fill="none" stroke="#fff" '
                + 'stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
                + '</svg></div>'
              : '')
          + '<div class="cap">'
          + (it.title ? '<div class="t">' + esc(it.title)
              + (it.year ? '<span class="yr"> \u00b7 ' + esc(it.year) + '</span>' : '')
              + '</div>' : '')
          + (it.line2 ? '<div class="l2">' + esc(it.line2) + '</div>' : '')
          + '</div></div></div>';
      });
      out += '</div>';
      out += '<div class="hui-mov" hidden><div class="hui-movin">'
        + '<div class="hui-mback" role="button" aria-label="' + _hemmaL('ui.common.back', 'Back') + '">'
        +   '<svg width="14" height="24" viewBox="0 0 14 24" fill="none"'
        +   ' style="margin-right:2px;pointer-events:none;">'
        +   '<path d="M12 2.5 L2.8 12 L12 21.5" stroke="#fff" stroke-width="3"'
        +   ' stroke-linecap="round" stroke-linejoin="round"/></svg>'
        + '</div>';
      items.forEach(function (it, i) {
        out += '<div class="hui-mdet" data-i="' + i + '" hidden>'
          + '<div class="fa">'
          + (it.image ? '<img src="' + esc(it.image) + '" alt=""/>' : '')
          + '</div>'
          + '<div class="meta">'
          + (it.title ? '<div class="t">' + esc(it.title)
              + (it.year ? '<span class="yr"> \u00b7 ' + esc(it.year) + '</span>' : '')
              + '</div>' : '')
          + '<div class="chips">'
          +   (it.rating ? '<span class="c">' + esc(it.rating) + '</span>' : '')
          +   (it.line2 ? '<span class="c">' + esc(it.line2) + '</span>' : '')
          +   (it.runtime ? '<span class="c">' + esc(it.runtime) + '</span>' : '')
          +   (it.added ? '<span class="c">' + esc(it.added) + '</span>' : '')
          + '</div>'
          + (it.summary ? '<div class="s">' + esc(it.summary) + '</div>' : '')
          + '</div></div>';
      });
      out += '</div></div>';
      return '<div style="font-family:' + T.font + ';text-align:left;">'
        + out + '</div>';
    }

    items.forEach(function (it, i) {
      var tm = it.titleMobile && it.titleMobile !== it.title ? it.titleMobile : null;
      out += '<div class="hui-m' + (tm ? ' split' : '')
        + '" style="--hui-d:' + delay(i + 1) + ';"><div class="fa">'
        + (it.image
            ? '<img src="' + esc(it.image) + '" alt="" decoding="async" '
              + 'onload="this.parentNode.classList.add(\'rdy\')" '
              + 'onerror="this.onerror=null;this.style.display=\'none\'"/>'
            : '<div style="width:100%;height:100%;display:flex;align-items:center;'
              + 'justify-content:center;color:' + T.ink3 + ';font-size:26px;">\u25b6</div>')
        + (it.watched
            ? '<div class="ck"><svg viewBox="0 0 24 24" aria-hidden="true">'
              + '<path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" fill="none" stroke="#fff" '
              + 'stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
              + '</svg></div>'
            : '')
        + '</div>';
      if (it.when)    out += '<div class="w">' + esc(it.when) + '</div>';
      if (it.title)   out += '<div class="h">' + esc(it.title) + '</div>';
      if (tm)         out += '<div class="hm">' + esc(tm) + '</div>';
      if (it.sub)     out += '<div class="e">' + esc(it.sub) + '</div>';
      if (it.summary) out += '<div class="s">' + esc(it.summary) + '</div>';
      out += '</div>';
    });
    out += '</div>';
    if (opts.plate) {
      return '<div class="hui-plate" style="font-family:' + T.font + ';text-align:left;'
        + 'background:var(--hemma-popup-row-fill, rgba(255,255,255,0.10));'
        + 'border-radius:var(--hemma-popup-row-radius, 20px);'
        + 'box-shadow:var(--hemma-popup-plate-shadow, none);'
        + 'backdrop-filter:var(--hemma-popup-plate-backdrop, none);'
        + '-webkit-backdrop-filter:var(--hemma-popup-plate-backdrop, none);'
        + 'padding:var(--hemma-popup-shelf-pad, 18px 0 22px);">' + out + '</div>';
    }
    return '<div style="font-family:' + T.font + ';text-align:left;">' + out + '</div>';
  }

  // A row of preset pills. items: [{ label, svc, active }]
  function segments(items, label) {
    items = items || [];
    var out = '';
    if (label) {
      out += '<div style="font-size:15px;font-weight:600;letter-spacing:-0.01em;color:'
        + T.ink + ';padding:0 4px 8px;">' + esc(label) + '</div>';
    }
    out += '<style>'
      + 'ha-card.disabled{pointer-events:auto!important;}'
      + '.hui-seg{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap;}'
      + '.hui-sg{flex:1 1 0;min-width:0;text-align:center;'
      +   'font-size:14px;font-weight:600;letter-spacing:-0.01em;'
      +   'padding:10px 4px;border-radius:var(--hemma-popup-seg-radius, 999px);'
      +   'background:var(--hemma-popup-seg-fill, rgba(255,255,255,0.16));'
      +   'color:' + T.ink + ';'
      +   'cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'
      +   'transition:background-color .16s ease;}'
      + '.hui-sg.on{background:' + T.ink + ';color:#000;}'
      + '@media (hover:hover){.hui-sg:not(.on):hover{background:var(--hemma-popup-seg-fill-hover, rgba(255,255,255,0.24));}}'
      + '@media (prefers-reduced-motion:reduce){.hui-sg{transition:none;}}'
      + '</style>';
    out += '<div class="hui-seg">';
    items.forEach(function (it) {
      out += '<div class="hui-sg' + (it.active ? ' on' : '') + '"'
        + (it.svc ? ' data-hemma-svc="' + esc(JSON.stringify(it.svc)) + '"' : '')
        + '>' + esc(it.label) + '</div>';
    });
    out += '</div>';
    return '<div style="font-family:' + T.font + ';text-align:left;">' + out + '</div>';
  }

  function slider(o) {
    o = o || {};
    var v = Math.max(0, Math.min(100, Number(o.value) || 0));
    var inv = !!o.invert;
    var h = o.height || T.controlH;
    var w = o.width || T.controlW;
    var fillPct = inv ? (100 - v) : v;
    var payload = esc(JSON.stringify(Object.assign({ invert: inv }, o.svc || {})));

    var glyph = '';
    if (o.icon) {
      var url = (typeof window.hemmaIconUrl === 'function')
        ? window.hemmaIconUrl(o.icon) : '/Hemma/hemma_assets/icons/' + o.icon + '.svg';
      glyph = '<div class="hui-sl-ic" style="-webkit-mask:url(\'' + url + '\') center / contain no-repeat;'
        + 'mask:url(\'' + url + '\') center / contain no-repeat;"></div>';
    }

    var live = '';
    if (o.live && o.live.entities && o.live.entities.length) {
      live = ' data-hemma-live="fill"'
        + ' data-hemma-ents="' + esc(JSON.stringify(o.live.entities)) + '"'
        + ' data-hemma-attr="' + esc(o.live.attr || 'current_position') + '"'
        + (inv ? ' data-hemma-invert="1"' : '');
    }

    var out = '<style>'
      + 'ha-card.disabled{pointer-events:auto!important;}'
      + '.hui-sl-wrap{display:flex;justify-content:center;}'
      + '.hui-sl{position:relative;width:' + w + 'px;height:' + h + 'px;'
      +   'border-radius:var(--hemma-popup-control-radius, 37px);overflow:hidden;'
      +   'background:var(--hemma-popup-slider-track, rgba(0,0,0,0.34));'
      +   'cursor:default;touch-action:none;user-select:none;-webkit-user-select:none;}'
      + '.hui-sl-fill{position:absolute;left:0;right:0;'
      +   (inv ? 'top:0;' : 'bottom:0;')
      +   'background:var(--hemma-popup-slider-fill, var(--hemma-color-teal, #00C3D0));'
      +   'transition:height .18s cubic-bezier(.36,0,.16,1);}'
      + '.hui-sl.drag .hui-sl-fill{transition:none;}'
      + '.hui-sl-ic{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);'
      +   'width:30px;height:30px;pointer-events:none;'
      +   'background-color:var(--hemma-popup-slider-icon, #ffffff);}'
      + '@media (prefers-reduced-motion:reduce){.hui-sl-fill{transition:none;}}'
      + '</style>'
      + '<div class="hui-sl-wrap"><div class="hui-sl" data-hemma-slider="' + payload + '">'
      +   '<div class="hui-sl-fill"' + live + ' style="height:' + fillPct + '%"></div>'
      +   glyph
      + '</div></div>';
    return '<div style="font-family:' + T.font + ';">' + out + '</div>';
  }

  function note(text) {
    return '<div style="font-family:' + T.font + ';font-size:13px;color:' + T.ink3
      + ';padding:2px 4px 0;text-align:left;">' + esc(text) + '</div>';
  }

  var COVER_KINDS = {
    curtain: { key: 'curtain', get label() { return _hemmaT('covers.kind.curtain', 'Curtains'); }, open: 'curtain-open',         closed: 'curtain-closed' },
    blind:   { key: 'blind',   get label() { return _hemmaT('covers.kind.blind', 'Blinds'); },   open: 'blinds-vertical-open', closed: 'blinds-vertical-closed' },
    shade:   { key: 'shade',   get label() { return _hemmaT('covers.kind.shade', 'Shades'); },   open: 'roller-shade-open',    closed: 'roller-shade-closed' },
    shutter: { key: 'shutter', get label() { return _hemmaT('covers.kind.shutter', 'Shutters'); }, open: 'window-shade-open',    closed: 'window-shade-closed' },
    awning:  { key: 'awning',  get label() { return _hemmaT('covers.kind.awning', 'Awnings'); },  open: 'window-shade-open',    closed: 'window-shade-closed' },
    window:  { key: 'window',  get label() { return _hemmaT('covers.kind.window', 'Windows'); },  open: 'window-shade-open',    closed: 'window-shade-closed' },
    door:    { key: 'door',    get label() { return _hemmaT('covers.kind.door', 'Doors'); },    open: 'door-open',            closed: 'door-closed' },
    garage:  { key: 'garage',  get label() { return _hemmaT('covers.kind.garage', 'Garage'); },   open: 'door-open',            closed: 'door-closed' },
    gate:    { key: 'gate',    get label() { return _hemmaT('covers.kind.gate', 'Gates'); },    open: 'door-open',            closed: 'door-closed' },
  };
  // device_class first, then a guess from the entity_id, then curtain.
  window.hemmaCoverKind = function (dc, id) {
    var k = String(dc == null ? '' : dc).toLowerCase();
    if (COVER_KINDS[k]) return COVER_KINDS[k];
    var n = String(id == null ? '' : id).toLowerCase();
    var keys = Object.keys(COVER_KINDS);
    for (var i = 0; i < keys.length; i++) {
      if (n.indexOf(keys[i]) !== -1) return COVER_KINDS[keys[i]];
    }
    return COVER_KINDS.curtain;
  };


  var PLANT_CACHE_V = 1;
  function plantWater(node, entityId, dryPct) {
    if (!node || !entityId) return;
    var hass = (document.querySelector('home-assistant') || {}).hass;
    if (!hass || !hass.callWS) return;
    var key = 'v' + PLANT_CACHE_V + ':' + entityId;
    window._hemmaPlantW = window._hemmaPlantW || {};
    var hit = window._hemmaPlantW[key];
    if (hit && Date.now() - hit.at < 300000) { paintPlant(node, hit.txt); return; }

    var end = new Date();
    var start = new Date(end.getTime() - 14 * 86400000);
    var stat = hass.callWS({
      type: 'recorder/statistics_during_period',
      start_time: start.toISOString(), end_time: end.toISOString(),
      statistic_ids: [entityId], period: 'hour', types: ['mean'],
    }).then(function (r) {
      var pts = (r && r[entityId]) || [];
      return pts.map(function (p) { return { t: p.start, v: p.mean }; });
    }).catch(function () { return []; });

    stat.then(function (pts) {
      if (pts.length >= 6) return pts;
      // Statistics are not being kept for this sensor - take what history has.
      return hass.callWS({
        type: 'history/history_during_period',
        start_time: start.toISOString(), end_time: end.toISOString(),
        entity_ids: [entityId], minimal_response: true, no_attributes: true,
      }).then(function (r) {
        var raw = (r && r[entityId]) || [];
        return raw.map(function (p) {
          return { t: (p.lu != null ? p.lu * 1000 : p.last_updated), v: parseFloat(p.s || p.state) };
        }).filter(function (p) { return isFinite(p.v); });
      }).catch(function () { return []; });
    }).then(function (pts) {
      var txt = readPlant(pts, dryPct);
      window._hemmaPlantW[key] = { at: Date.now(), txt: txt };
      paintPlant(node, txt);
    });
  }

  function paintPlant(node, txt) {
    if (!node) return;
    node.textContent = txt || '';
    node.style.opacity = txt ? '1' : '0';
  }

  function readPlant(pts, dryPct) {
    pts = (pts || []).filter(function (p) { return p && isFinite(p.v) && p.t; })
      .sort(function (a, b) { return new Date(a.t) - new Date(b.t); });
    if (pts.length < 4) return '';
    var ms = function (p) { return new Date(p.t).getTime(); };
    var watered = null;
    for (var i = pts.length - 1; i > 0; i--) {
      if (pts[i].v - pts[i - 1].v >= 8) { watered = pts[i]; break; }
    }
    var bits = [];
    if (watered) {
      var here = window.hemmaHere || function (t) { return new Date(t); };
      var d0 = here(Date.now()); d0.setHours(0, 0, 0, 0);
      var dw = here(ms(watered)); dw.setHours(0, 0, 0, 0);
      var days = Math.round((d0 - dw) / 86400000);
      bits.push(days <= 0 ? _hemmaT('plant.watered_today', 'Watered today')
        : days === 1 ? _hemmaT('plant.watered_yesterday', 'Watered yesterday') : _hemmaT('plant.watered_days_ago', 'Watered {n} days ago', { n: days }));
    }
    // Drying rate from the tail since the last watering, in points per day.
    var tail = watered ? pts.filter(function (p) { return ms(p) >= ms(watered); }) : pts;
    if (tail.length >= 4) {
      var first = tail[0], last = tail[tail.length - 1];
      var spanD = (ms(last) - ms(first)) / 86400000;
      var drop = first.v - last.v;
      if (spanD >= 0.4 && drop > 0.5) {
        var perDay = drop / spanD;
        var floorPct = isFinite(dryPct) ? dryPct : 20;
        var left = (last.v - floorPct) / perDay;
        if (left >= 1 && left < 60) {
          bits.push(Math.round(left) === 1 ? _hemmaT('plant.dry_in_day', 'dry in about {n} day', { n: 1 }) : _hemmaT('plant.dry_in_days', 'dry in about {n} days', { n: Math.round(left) }));
            
        }
      }
    }
    return bits.join(' · ');
  }

  window._hemmaUI = { hero: hero, headline: headline, group: group, legend: legend, note: note, shelf: shelf, mediaRow: mediaRow, segments: segments, slider: slider, icon: icon, esc: esc, prime: prime, plantWater: plantWater, tokens: T, v: 146 };
})();
(function () {
  // The table may load before or after this file, so look it up per call.
  var _hemmaT = function (k, en, v) {
    if (typeof window._hemmaT === 'function') return window._hemmaT(k, en, v);
    var s = String(en);
    if (v) for (var p in v) s = s.split('{' + p + '}').join(String(v[p]));
    return s;
  };
  var _hemmaL = function (k, en) {
    var h = document.querySelector('home-assistant');
    var v = h && h.hass && h.hass.localize && h.hass.localize(k);
    return (v && v !== k) ? v : en;
  };
  if (window._hemmaNotify) return;

  var HOURS = 24;
  var MAX_ROWS = 40;
  var DEDUPE_MS = 5 * 60 * 1000;
  // One flapping device must not be able to fill the panel on its own.
  var PER_ENTITY_MAX = 3;
  var POLL_MS = 60000;
  // A battery has to read low for this long before it counts; devices glitch.
  var BATTERY_HOLD_MIN = 30;
  var KEY = 'hemma_notify_read_v1';
  var COUNT_IN_BADGE = true;
  var NOTCH_X = 15.496;

  function iconUrl(name) {
    return (typeof window.hemmaIconUrl === 'function')
      ? window.hemmaIconUrl(name) : '/Hemma/hemma_assets/icons/' + name + '.svg';
  }

  function ha() { return document.querySelector('home-assistant'); }
  function hassOf() { var h = ha(); return h && h.hass; }

  var READ_ENTITY = 'input_datetime.hemma_notifications_read';

  function readEntityId() {
    if (window.HEMMA_NOTIFY_READ_ENTITY) return window.HEMMA_NOTIFY_READ_ENTITY;
    var h = hassOf();
    if (h && h.states && h.states[READ_ENTITY]) return READ_ENTITY;
    return null;
  }

  function sharedRead() {
    var id = readEntityId();
    if (!id) return null;
    var h = hassOf();
    var st = h && h.states && h.states[id];
    if (!st) return null;
    var ms;
    if (id.indexOf('input_datetime.') === 0) {
      var ts = st.attributes && Number(st.attributes.timestamp);
      ms = isFinite(ts) ? ts * 1000 : NaN;
    } else {
      ms = parseFloat(st.state);
    }
    if (!isFinite(ms)) return null;
    if (ms < Date.now() - 90 * 864e5) return null;
    return ms;
  }

  function writeShared(ts) {
    var id = readEntityId();
    if (!id) return false;
    var h = hassOf();
    if (!h || !h.callWS) return false;
    // A write while Core shuts down fails, and callService turns that into an error toast.
    if (h.connection && h.connection.connected === false) return false;
    var dom = String(id).split('.')[0];
    var service, data;
    if (dom === 'input_datetime') {
      service = 'set_datetime';
      data = { entity_id: id, timestamp: Math.round(ts / 1000) };
    } else if (dom === 'input_text') {
      service = 'set_value';
      data = { entity_id: id, value: String(ts) };
    } else if (dom === 'input_number') {
      service = 'set_value';
      data = { entity_id: id, value: ts };
    } else {
      return false;
    }
    try {
      Promise.resolve(h.callWS({ type: 'call_service', domain: dom, service: service, service_data: data }))
        .catch(function () {
          try { localStorage.setItem(KEY, String(ts)); } catch (e) {}
        });
    } catch (e) { return false; }
    return true;
  }

  var _sealedAt = 0;

  function watermark() {
    var shared = sharedRead();
    if (shared !== null) return Math.max(shared, _sealedAt);
    if (_sealedAt) return _sealedAt;
    try {
      var v = parseFloat(localStorage.getItem(KEY));
      if (isFinite(v)) return v;
    } catch (e) {}
    // A first run must not open on 24 hours of red.
    var now = Date.now();
    try { localStorage.setItem(KEY, String(now)); } catch (e) {}
    return now;
  }

  function setWatermark(ts) {
    _sealedAt = ts;
    if (writeShared(ts)) return;
    try { localStorage.setItem(KEY, String(ts)); } catch (e) {}
  }

  function nameOf(st) {
    return (st && st.attributes && st.attributes.friendly_name) || (st && st.entity_id) || '';
  }

  function tidyName(n) {
    var s = String(n || '').trim().replace(/\s+/g, ' ');
    var out = s.replace(/\s+(sensor|contact)$/i, '');
    var w = out.split(' ');
    while (w.length > 1
      && w[w.length - 1].toLowerCase() === w[w.length - 2].toLowerCase()) {
      w.pop();
    }
    out = w.join(' ');
    return out || s;
  }

  function dc(st) {
    return (st && st.attributes && st.attributes.device_class) || '';
  }

  // The room a device is in, from Home Assistant's areas (the entity's own, else its device's).
  function roomOf(id) {
    var h = hassOf();
    var e = h && h.entities && id && h.entities[id];
    if (!e) return null;
    var aid = e.area_id || (e.device_id && h.devices && h.devices[e.device_id] && h.devices[e.device_id].area_id);
    var a = aid && h.areas && h.areas[aid];
    return (a && a.name) || null;
  }

  function ago(ms) {
    var s = Math.max(0, (Date.now() - ms) / 1000);
    if (s < 60) return _hemmaT('time.now', 'now');
    if (s < 3600) return _hemmaT('time.short.minutes', '{n}m ago', { n: Math.floor(s / 60) });
    var h = hassOf();
    var loc = (h && h.locale) || {};
    var lang = loc.language || (h && h.language) || undefined;
    var hour12 = loc.time_format === '12' ? true : loc.time_format === '24' ? false : undefined;
    var here = window.hemmaHere || function (t) { return new Date(t); };
    var d = here(ms);
    var now = here(Date.now());
    var day = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
    var days = Math.round((day(now) - day(d)) / 864e5);
    try {
      if (days === 0) return window.hemmaFmtDT(d, lang, { hour: 'numeric', minute: '2-digit', hour12: hour12 });
      if (days === 1) return _hemmaT('time.yesterday', 'Yesterday');
      if (days < 7) return window.hemmaFmtDT(d, lang, { weekday: 'long' });
      return window.hemmaFmtDT(d, lang, { month: 'short', day: 'numeric' });
    } catch (e) {
      return d.toLocaleTimeString();
    }
  }


  var ALARM_WORD = {
    get armed_home() { return _hemmaT('notify.alarm.armed_home', 'Alarm armed (Home)'); },
    get armed_away() { return _hemmaT('notify.alarm.armed_away', 'Alarm armed (Away)'); },
    get armed_night() { return _hemmaT('notify.alarm.armed_night', 'Alarm armed (Night)'); },
    get armed_vacation() { return _hemmaT('notify.alarm.armed_vacation', 'Alarm armed (Vacation)'); },
    get armed_custom_bypass() { return _hemmaT('notify.alarm.armed_custom_bypass', 'Alarm armed (Custom)'); },
    get disarmed() { return _hemmaT('notify.alarm.disarmed', 'Alarm disarmed'); },
    get triggered() { return _hemmaT('notify.alarm.triggered', 'Alarm triggered'); },
  };

  var VACUUM_BUSY = { cleaning: 1, returning: 1 };
  var VACUUM_DONE = { docked: 1, idle: 1 };

  // Every category is on unless a dashboard turns it off.
  function on(type) {
    var t = window.HEMMA_NOTIFY_TYPES;
    return !t || t[type] !== false;
  }

  function appliances() {
    var list = window.HEMMA_NOTIFY_APPLIANCES;
    if (!Array.isArray(list)) return [];
    return list.filter(Boolean).map(function (a) {
      return typeof a === 'string' ? { entity: a } : a;
    }).filter(function (a) { return a && a.entity; });
  }

  function applianceFor(id) {
    var all = appliances();
    for (var i = 0; i < all.length; i++) if (all[i].entity === id) return all[i];
    return null;
  }

  function minutesLeft(st) {
    if (!st) return null;
    var a = st.attributes || {};
    if (a.device_class === 'timestamp') {
      var t = Date.parse(st.state);
      if (!isFinite(t)) return null;
      return Math.max(0, Math.round((t - Date.now()) / 60000));
    }
    var n = parseFloat(st.state);
    if (!isFinite(n)) return null;
    var u = String(a.unit_of_measurement || '').toLowerCase();
    if (u === 's' || u === 'sec' || u === 'seconds') return Math.round(n / 60);
    if (u === 'h' || u === 'hr' || u === 'hours') return Math.round(n * 60);
    return Math.round(n);
  }

  var PLANT_WORD = {
    get 'moisture:Low'() { return _hemmaT('notify.plant.needs_water', '{name} needs water'); },
    get 'moisture:High'() { return _hemmaT('notify.plant.overwatered', '{name} is overwatered'); },
    get 'conductivity:Low'() { return _hemmaT('notify.plant.needs_feeding', '{name} needs feeding'); },
    get 'conductivity:High'() { return _hemmaT('notify.plant.too_much_fertilizer', '{name} is overfed'); },
    get 'illuminance:Low'() { return _hemmaT('notify.plant.needs_light', '{name} needs light'); },
    get 'illuminance:High'() { return _hemmaT('notify.plant.too_much_light', '{name} needs shade'); },
    get 'dli:Low'() { return _hemmaT('notify.plant.needs_light', '{name} needs light'); },
    get 'dli:High'() { return _hemmaT('notify.plant.too_much_light', '{name} needs shade'); },
    get 'temperature:Low'() { return _hemmaT('notify.plant.too_cold', '{name} is too cold'); },
    get 'temperature:High'() { return _hemmaT('notify.plant.too_warm', '{name} is too warm'); },
    get 'humidity:Low'() { return _hemmaT('notify.plant.air_too_dry', '{name} needs humidity'); },
    get 'humidity:High'() { return _hemmaT('notify.plant.air_too_humid', '{name} needs drier air'); },
  };

  var APPLIANCE_DONE = /^(off|idle|finished|complete|completed|standby|end|ready)$/i;
  var APPLIANCE_BUSY = /^(on|run|running|active|washing|rinsing|spinning|drying|printing|busy)$/i;

  function isDoorbell(id, st) {
    if (id.indexOf('event.') === 0) return dc(st) === 'doorbell';
    if (id.indexOf('binary_sensor.') === 0) {
      return dc(st) === 'occupancy' && /doorbell|ding|chime/i.test(id) && window.hemmaIsRing(id, 'occupancy');
    }
    return false;
  }

  // Entities whose past matters. Everything else is read from current state.
  // Custom notification sources, so a letterbox or a bin collection does not
  // mean patching this file and merging it again on every update. See #71.
  function exts() {
    var x = window.HEMMA_NOTIFY_EXTENSIONS;
    return Array.isArray(x) ? x : [];
  }

  function extApi() {
    return { on: on, nameOf: nameOf, tidyName: tidyName, dc: dc };
  }

  function eachExt(name, fn) {
    exts().forEach(function (e) {
      if (!e || typeof e[name] !== 'function') return;
      try { fn(e); } catch (err) {
        console.warn('Hemma notify extension (' + name + '):', err);
      }
    });
  }

  function watched(hass) {
    var out = [];
    var appl = appliances().map(function (a) { return a.entity; });
    Object.keys(hass.states).forEach(function (id) {
      var st = hass.states[id];
      if (on('locks') && id.indexOf('lock.') === 0) return void out.push(id);
      if (on('alarm') && id.indexOf('alarm_control_panel.') === 0) return void out.push(id);
      if (on('vacuum') && id.indexOf('vacuum.') === 0) return void out.push(id);
      if (on('doorbell') && isDoorbell(id, st)) return void out.push(id);
      if (on('people') && id.indexOf('person.') === 0) return void out.push(id);
      if (on('appliances') && appl.indexOf(id) !== -1) return void out.push(id);
    });
    eachExt('watch', function (e) {
      (e.watch(hass, extApi()) || []).forEach(function (id) {
        if (out.indexOf(id) === -1) out.push(id);
      });
    });
    return out;
  }

  // entry: a logbook row. prev: that entity's previous state in the window.
  function describe(entry, st, prev) {
    // undefined means "not mine", so the built-in rules still run. null means
    // "mine, and deliberately not a row".
    var ex = exts();
    for (var xi = 0; xi < ex.length; xi++) {
      if (!ex[xi] || typeof ex[xi].describe !== 'function') continue;
      try {
        var xr = ex[xi].describe(entry, st, prev, extApi());
        if (xr !== undefined) return xr;
      } catch (err) { console.warn('Hemma notify extension (describe):', err); }
    }
    var id = entry.entity_id || '';
    var s = String(entry.state == null ? '' : entry.state);
    var name = entry.name || nameOf(st);

    if (id.indexOf('lock.') === 0) {
      var lk = { opens: ['hemma_badge_lock_group', 'hemma_popup_lock'] };
      var lkRoom = roomOf(id);
      if (s === 'locked') return { label: _hemmaT('notify.lock_locked', '{name} locked', { name }), sub: lkRoom, icon: 'lock-fill', tone: 'good', opens: lk.opens };
      if (s === 'unlocked') return { label: _hemmaT('notify.lock_unlocked', '{name} unlocked', { name }), sub: lkRoom, icon: 'lock-open-fill', tone: 'warn', opens: lk.opens };
      if (s === 'jammed') return { label: _hemmaT('notify.lock_jammed', '{name} jammed', { name }), sub: lkRoom, icon: 'exclamation', tone: 'bad', opens: lk.opens };
      return null;
    }

    if (id.indexOf('person.') === 0) {
      // You may have a second account, like an admin login, with its own person under your name; that's still you.
      var me = !on('people_mine') && hassOf(), uid = me && me.user && me.user.id, uname = me && me.user && String(me.user.name || '').trim().toLowerCase();
      var sa = (st && st.attributes) || {};
      if (uid && (sa.user_id === uid || (uname && String(sa.friendly_name || '').trim().toLowerCase() === uname))) return null;
      var AWAY = 'var(--hemma-color-blue, #0A84FF)';
      var pic = st && st.attributes && st.attributes.entity_picture;
      var who = {
        once: 'person:' + name, icon: 'person',
        image: pic || undefined, imageFit: 'cover',
      };
      if (s === 'home') {
        return { label: _hemmaT('notify.arrived', '{name} arrived', { name }), tone: 'good', icon: who.icon,
          image: who.image, imageFit: who.imageFit, once: who.once };
      }
      if (s === 'not_home') {
        return { label: _hemmaT('notify.left', '{name} left', { name }), tone: AWAY, icon: who.icon,
          image: who.image, imageFit: who.imageFit, once: who.once };
      }
      if (s && s !== 'unknown' && s !== 'unavailable') {
        return { label: _hemmaT('notify.is_at', '{name} is at {place}', { name, place: s }), tone: AWAY, icon: who.icon,
          image: who.image, imageFit: who.imageFit, once: who.once };
      }
      return null;
    }

    if (id.indexOf('alarm_control_panel.') === 0) {
      var word = ALARM_WORD[s];
      if (!word) return null;
      return {
        label: word,
        icon: s === 'disarmed' ? 'lock-open-fill' : 'lock-fill',
        tone: s === 'triggered' ? 'bad' : s === 'disarmed' ? 'warn' : 'good',
        urgent: s === 'triggered' && !!st && st.state === 'triggered',
      };
    }

    if (id.indexOf('vacuum.') === 0) {
      if (VACUUM_DONE[s] && VACUUM_BUSY[prev]) {
        return { label: _hemmaT('notify.finished_cleaning', '{name} finished cleaning', { name }), icon: 'vacuum-charge', tone: 'good' };
      }
      if (s === 'error') {
        var verr = st && st.attributes && st.attributes.error;
        return { label: _hemmaT('notify.needs_attention', '{name} needs attention', { name }),
          sub: typeof verr === 'string' && verr.trim() ? verr.trim() : null, icon: 'vacuum', tone: 'bad' };
      }
      return null;
    }

    if (isDoorbell(id, st)) {
      // A restart logs the event entity as unknown; only a timestamp (or a sensor turning on) is a press.
      var pressed = id.indexOf('event.') === 0 ? (!isNaN(Date.parse(s)) && s !== prev) : s === 'on';
      if (!pressed) return null;
      // "Front Door Ding" is the entity, "Front Door" is the thing that rang.
      var who = name.replace(/\s+(ding|doorbell|chime|button)$/i, '');
      return { label: _hemmaT('notify.rang', '{name} rang', { name: who || name }), sub: roomOf(id), icon: 'doorbell', tone: 'accent' };
    }

    var appl = applianceFor(id);
    if (appl) {
      var done = appl.done ? new RegExp('^' + appl.done + '$', 'i') : APPLIANCE_DONE;
      if (done.test(s) && APPLIANCE_BUSY.test(prev || '')) {
        return { label: _hemmaT('notify.finished', '{name} finished', { name: appl.name || name }), sub: roomOf(id), icon: 'default', tone: 'good' };
      }
      return null;
    }

    return null;
  }


  // When each sensor's current run of bad readings began, read from HA's history so every device agrees.
  var _since = {};
  var _wantSince = {};

  function sinceOf(id, isBad) {
    if (_since[id] != null) return _since[id];
    _wantSince[id] = isBad;
    return null;
  }

  function fetchSince(hass) {
    var want = _wantSince;
    _wantSince = {};
    var ids = Object.keys(want);
    if (!ids.length || !hass.callWS) return Promise.resolve(false);
    var settle = function (id, at) {
      var st = hass.states[id];
      _since[id] = at != null ? at : (Date.parse((st && st.last_changed) || '') || Date.now());
    };
    return hass.callWS({
      type: 'history/history_during_period',
      start_time: new Date(Date.now() - 7 * 864e5).toISOString(),
      entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false,
    }).then(function (res) {
      ids.forEach(function (id) {
        var list = (res && res[id]) || [];
        var at = null;
        for (var i = list.length - 1; i >= 0; i--) {
          var v = list[i].s;
          if (v === 'unavailable' || v === 'unknown') continue;
          if (!want[id](v)) break;
          at = Math.round(Number(list[i].lc || list[i].lu) * 1000) || at;
        }
        settle(id, at);
      });
      return true;
    }).catch(function () {
      ids.forEach(function (id) { settle(id, null); });
      return true;
    });
  }

  // New on Plex, from the Plex Recently Added sensors the Plex tile reads; `airdate` is when it was added, `aired` its release.
  var PLEX_DAYS = 3;
  function plexRows(hass) {
    if (!on('plex')) return [];
    var rows = [];
    var since = Date.now() - PLEX_DAYS * 864e5;
    [['sensor.recently_added_movies', false], ['sensor.recently_added_tv', true]].forEach(function (src) {
      var st = hass.states[src[0]];
      var list = st && st.attributes && Array.isArray(st.attributes.data) ? st.attributes.data.slice(1) : [];
      list.forEach(function (it) {
        if (!it || !it.title) return;
        var when = Date.parse(it.airdate);
        if (!isFinite(when) || when < since) return;
        var tv = src[1];
        var num = String(it.number || '').replace(/^S0*(\d+)E0*(\d+)$/i, 'S$1 E$2');
        var year = String(it.aired || '').slice(0, 4);
        rows.push({
          id: 'hemma:plex:' + it.title + (it.number ? '|' + it.number : '') + '@' + when,
          when: when,
          label: it.title,
          sub: tv ? [num, it.episode].filter(Boolean).join(' \u00b7 ') || null
            : [_hemmaT('notify.plex.movie', 'Movie'), /^\d{4}$/.test(year) ? year : ''].filter(Boolean).join(' \u00b7 '),
          icon: 'plex',
          tone: 'accent',
          image: it.poster || null,
          imageFit: 'cover',
          entity: src[0],
          opens: ['hemma_plex_recently_added', 'hemma_popup_recent_panel'],
        });
      });
    });
    return rows.sort(function (a, b) { return b.when - a.when; }).slice(0, 12);
  }

  // Home Assistant's open repairs (Settings > Repairs), admins only, like HA's own list.
  var REPAIRS = [], repairsSig = '', REPAIRS_SEEN = {};
  function fetchRepairs(hass) {
    if (!hass.callWS || !(hass.user && hass.user.is_admin) || !on('repairs')) return Promise.resolve(false);
    return hass.callWS({ type: 'repairs/list_issues' }).then(function (res) {
      var rank = { critical: 0, error: 1, warning: 2 };
      var list = ((res && res.issues) || []).filter(function (i) { return !i.ignored && i.active !== false && !i.dismissed_version; });
      list.sort(function (a, b) { return (rank[a.severity] == null ? 3 : rank[a.severity]) - (rank[b.severity] == null ? 3 : rank[b.severity]) || String(b.created || '').localeCompare(String(a.created || '')); });
      var doms = [].concat.apply([], list.map(function (i) { return [i.domain, i.issue_domain]; })).filter(function (d) { return d; }).filter(function (d, k, all) { return all.indexOf(d) === k; });
      var load = doms.length && hass.loadBackendTranslation ? Promise.all(['issues', 'title'].map(function (c) { return Promise.resolve(hass.loadBackendTranslation(c, doms)).catch(function () {}); })) : Promise.resolve();
      return load.then(function () {
        var H = hassOf() || hass;
        REPAIRS = list.map(function (i) {
          var t = '';
          [i.domain, i.issue_domain].forEach(function (dom) { if (!t && dom) try { t = H.localize('component.' + dom + '.issues.' + i.translation_key + '.title', i.translation_placeholders || {}); } catch (e) {} });
          if (!t) { t = String(i.translation_key || i.issue_id).replace(/_/g, ' '); t = t.charAt(0).toUpperCase() + t.slice(1); }
          return { id: i.domain + '/' + i.issue_id, severity: i.severity, title: t, when: Date.parse(i.created || '') || Date.now(), issue: i };
        });
        var sig = REPAIRS.map(function (r) { return r.id; }).join('|');
        var changed = sig !== repairsSig;
        repairsSig = sig;
        return changed;
      });
    }).catch(function () { return false; });
  }
  window._hemmaRepairs = function () { return REPAIRS.slice(); };
  window._hemmaRepairs.load = function () {
    var h = hassOf();
    return h ? fetchRepairs(h).then(function (changed) { if (changed) { window.dispatchEvent(new CustomEvent('hemma-repairs')); collect(); } }) : Promise.resolve();
  };

  function standing(hass) {
    var rows = [];
    var S = hass.states;
    var ids = Object.keys(S);

    var updates = [];
    var restarts = [];
    ids.forEach(function (id) {
      if (id.indexOf('update.') !== 0) return;
      var st = S[id];
      var a = st.attributes || {};
      if (st.state === 'on' && !a.in_progress) { updates.push(st); return; }
      var rs = String(a.release_summary || '').toLowerCase();
      if (rs.indexOf('restart') !== -1 && st.state === 'off'
        && a.installed_version && a.installed_version === a.latest_version) {
        restarts.push(st);
      }
    });

    var newest = function (list) {
      return list.reduce(function (t, st) {
        var v = Date.parse(st.last_changed || '') || 0;
        return v > t ? v : t;
      }, 0);
    };

    if (updates.length && on('updates')) {
      rows.push({
        id: 'hemma:updates',
        when: newest(updates) || Date.now(),
        // The name goes under a short title: in the title it ran past the row. Several are only counted.
        label: updates.length === 1
          ? _hemmaT('notify.update_one', 'Update available')
          : _hemmaT('notify.updates_available', '{n} updates available', { n: updates.length }),
        sub: updates.length === 1 ? nameOf(updates[0]).replace(/\s+Update$/i, '') : null,
        icon: 'updates',
        tone: 'accent',
        entity: updates[0].entity_id,
        opens: ['hemma_updates', 'hemma_popup_updates'],
      });
    }

    if (REPAIRS.length && on('repairs')) {
      rows.push({
        id: 'hemma:repairs:' + repairsSig,
        when: (REPAIRS_SEEN[repairsSig] = REPAIRS_SEEN[repairsSig] || Math.max(Date.now() - 1000, REPAIRS.reduce(function (t, r) { return Math.max(t, r.when); }, 0))),
        label: REPAIRS.length === 1 ? _hemmaT('notify.repair_one', 'Repair needed') : _hemmaT('notify.repairs_n', '{n} repairs needed', { n: REPAIRS.length }),
        sub: REPAIRS[0].title,
        icon: 'exclamation',
        tone: 'warn',
        repair: REPAIRS.length === 1 ? REPAIRS[0].id : 'all',
        nav: '/config/repairs',
      });
    }

    var tdone = window._hemmaTimerDone || {};
    Object.keys(tdone).forEach(function (id) {
      if (Date.now() - tdone[id] > 3600000 || !S[id]) return;
      rows.push({
        id: 'hemma:timer:' + id + '@' + tdone[id],
        when: tdone[id],
        label: _hemmaT('notify.timer_done', 'Timer done'),
        sub: nameOf(S[id]),
        icon: 'timer',
        tone: 'warn',
        entity: id,
      });
    });

    if (restarts.length && on('restart')) {
      rows.push({
        id: 'hemma:restart',
        when: newest(restarts) || Date.now(),
        label: _hemmaT('notify.restart_pending', 'Restart pending'),
        sub: restarts.length === 1
          ? _hemmaT('notify.finishes_one', 'Finishes the {name} update', { name: nameOf(restarts[0]).replace(/\s+Update$/i, '') })
          : _hemmaT('notify.finishes_n', 'Finishes {n} updates', { n: restarts.length }),
        icon: 'exclamation',
        tone: 'warn',
        entity: restarts[0].entity_id,
        opens: ['hemma_updates', 'hemma_popup_updates'],
      });
    }

    var lowPct = window.hemmaBatLow();
    var holdMin = Number(window.HEMMA_NOTIFY_BATTERY_HOLD);
    if (!isFinite(holdMin) || holdMin < 0) holdMin = BATTERY_HOLD_MIN;
    var nowMs = Date.now();
    var low = [];
    ids.forEach(function (id) {
      var st = S[id];
      if (dc(st) !== 'battery') return;
      var pct = null;
      var lowAt;
      if (id.indexOf('sensor.') === 0) {
        pct = parseFloat(st.state);
        // Unavailable is no news: hold the clock rather than start it over.
        if (!isFinite(pct)) return;
        lowAt = function (v) { var n = parseFloat(v); return isFinite(n) && n <= lowPct; };
      } else if (id.indexOf('binary_sensor.') === 0) {
        if (st.state !== 'on' && st.state !== 'off') return;
        lowAt = function (v) { return v === 'on'; };
      } else {
        return;
      }
      if (!lowAt(st.state)) { delete _since[id]; return; }
      var since = sinceOf(id, lowAt);
      if (since != null && nowMs - since >= holdMin * 60000) low.push({ st: st, pct: pct, since: since });
    });
    if (low.length && on('battery')) {
      low.sort(function (a, b) { return (a.pct == null ? -1 : a.pct) - (b.pct == null ? -1 : b.pct); });
      rows.push({
        id: 'hemma:battery',
        when: Math.max.apply(null, low.map(function (x) { return x.since; })),
        label: low.length === 1
          ? _hemmaT('notify.battery_low_one', '{name} battery low', { name: nameOf(low[0].st).replace(/\s+Battery$/i, '') })
          : _hemmaT('notify.battery_low_n', '{n} devices low on battery', { n: low.length }),
        sub: low.length === 1 && low[0].pct != null ? _hemmaT('notify.battery_left', '{n}% left', { n: low[0].pct }) : null,
        icon: 'battery',
        tone: 'bad',
        entity: low.length === 1 ? low[0].st.entity_id : null,
        opens: ['hemma_battery', 'hemma_popup_battery'],
      });
    }

    var SAFETY = {
      moisture: { word: _hemmaT('notify.safety.moisture', 'Water detected'), icon: 'exclamation' },
      smoke: { word: _hemmaT('notify.safety.smoke', 'Smoke detected'), icon: 'exclamation' },
      gas: { word: _hemmaT('notify.safety.gas', 'Gas detected'), icon: 'gas' },
      carbon_monoxide: { word: _hemmaT('notify.safety.carbon_monoxide', 'Carbon monoxide detected'), icon: 'exclamation' },
      safety: { word: _hemmaT('notify.safety.safety', 'Safety alert'), icon: 'exclamation' },
      tamper: { word: _hemmaT('notify.safety.tamper', 'Tampering detected'), icon: 'exclamation' },
    };
    if (on('safety') || on('tamper')) {
      ids.forEach(function (id) {
        if (id.indexOf('binary_sensor.') !== 0) return;
        var st = S[id];
        if (st.state !== 'on') return;
        var cls = dc(st), kind = SAFETY[cls], tam = cls === 'tamper';
        if (!kind || !on(tam ? 'tamper' : 'safety')) return;
        var ep = HAZ.open[id];
        rows.push({
          id: 'hemma:safety:' + id,
          when: (ep && ep.start) || Date.parse(st.last_changed || '') || Date.now(),
          label: kind.word,
          sub: tam ? nameOf(st).replace(/\s+tamper(ing)?( detection| alarm)?$/i, '') : roomOf(id) || nameOf(st),
          icon: kind.icon,
          tone: 'bad',
          entity: id,
          rank: 1,
          urgent: !tam,
        });
      });
    }

    var clock = function (ms) { return (window.hemmaHere ? window.hemmaHere(ms) : new Date(ms)).toLocaleTimeString((hass.locale && hass.locale.language) || undefined, { hour: 'numeric', minute: '2-digit' }); };
    HAZ.ended.forEach(function (e) {
      if (HAZ.open[e.entity] || !on(e.kind === 'alarm' || e.kind === 'tamper' ? e.kind : 'safety')) return;
      var kind = e.kind === 'alarm' ? { word: _hemmaT('notify.safety.alarm', 'Alarm triggered'), icon: 'alarm-fill' } : SAFETY[e.kind];
      if (!kind) return;
      rows.push({
        id: 'hemma:hazard:' + e.id,
        when: e.end,
        label: kind.word,
        sub: (e.kind === 'tamper' ? e.name || e.room || '' : e.room || e.name || '') + ' · ' + _hemmaT('notify.hazard_span', '{a} to {b}', { a: clock(e.start), b: clock(e.end) }),
        icon: kind.icon,
        tone: 'accent',
        entity: S[e.entity] ? e.entity : null,
      });
    });

    var openMins = Number(window.HEMMA_NOTIFY_OPEN_MINUTES);
    if (!isFinite(openMins)) openMins = 10;
    if (on('doors') && openMins > 0) {
      var openSeen = {};
      ids.forEach(function (id) {
        if (id.indexOf('binary_sensor.') !== 0) return;
        var st = S[id];
        if (st.state !== 'on') return;
        var kind = dc(st);
        if (kind !== 'door' && kind !== 'window' && kind !== 'garage_door'
          && kind !== 'opening') return;
        var since = Date.parse(st.last_changed || '');
        if (!isFinite(since)) return;
        var mins = Math.round((Date.now() - since) / 60000);
        if (mins < openMins) return;
        // A lock's door sensor and a contact sensor on the same door report twice.
        var openName = tidyName(nameOf(st));
        if (openSeen[openName]) return;
        openSeen[openName] = true;
        rows.push({
          id: 'hemma:open:' + id,
          when: since,
          label: _hemmaT('notify.is_open', '{name} is open', { name: tidyName(nameOf(st)) }),
          // The time on the right already says how long; the room says where.
          sub: roomOf(id),
          icon: kind === 'window' ? 'window-shade-open' : 'door-open',
          tone: 'warn',
          entity: id,
          // Door and window sensors sit beside their lock in that popup.
          opens: ['hemma_badge_lock_group', 'hemma_popup_lock'],
        });
      });
    }

    var co2Limit = Number(window.HEMMA_NOTIFY_CO2);
    if (!isFinite(co2Limit)) co2Limit = 1800;
    if (on('air') && co2Limit > 0) {
      var plants = ids.filter(function (id) { return id.indexOf('plant.') === 0; })
        .map(function (id) { return id.slice(6); });
      ids.forEach(function (id) {
        if (id.indexOf('sensor.') !== 0) return;
        var st = S[id];
        if (dc(st) !== 'carbon_dioxide') return;
        var bare = id.slice(7);
        if (plants.some(function (n) { return bare.indexOf(n) === 0; })) return;
        var ppm = parseFloat(st.state);
        if (!isFinite(ppm)) return;
        if (ppm < co2Limit) { delete _since[id]; return; }
        var bad = ppm >= 2000;
        var crossed = sinceOf(id, function (v) { var n = parseFloat(v); return isFinite(n) && n >= co2Limit; });
        if (crossed == null) return;
        rows.push({
          id: 'hemma:co2:' + id,
          when: crossed,
          label: _hemmaT('notify.co2_high', 'Carbon dioxide is high'),
          sub: (function () {
            var where = roomOf(id) || nameOf(st)
              .replace(/\s*(carbon dioxide|co2)\s*/gi, ' ')
              .replace(/\s+/g, ' ').trim();
            return where ? _hemmaT('notify.co2_in', '{ppm} ppm in {where}', { ppm: Math.round(ppm), where }) : _hemmaT('notify.co2', '{ppm} ppm', { ppm: Math.round(ppm) });
          })(),
          icon: 'co2-fill',
          tone: bad ? 'bad' : 'warn',
          entity: id,
          opens: ['hemma_badge_air_quality'],
        });
      });
    }

    if (on('plants')) {
      var midnight = new Date();
      if (window.hemmaCal) midnight = new Date(window.hemmaCal.dayStart(hass, Date.now())); else midnight.setHours(0, 0, 0, 0);
      ids.forEach(function (id) {
        if (id.indexOf('plant.') !== 0) return;
        var st = S[id];
        if (st.state !== 'problem') return;
        var probs = (st.attributes || {}).problems;
        if (!Array.isArray(probs) || !probs.length) return;
        // Watering is the one you can act on standing there, so it leads.
        var first = probs.filter(function (x) { return x.sensor_type === 'moisture'; })[0]
          || probs[0];
        var word = PLANT_WORD[first.sensor_type + ':' + first.status];
        if (!word) return;
        var cur = parseFloat(first.current);
        rows.push({
          id: 'hemma:plant:' + id,
          when: Math.max(Date.parse(st.last_changed || '') || 0, midnight.getTime()),
          label: word.split('{name}').join(nameOf(st)),
          // The reading where a number means something at a glance; light and feeding values do not.
          sub: !isFinite(cur) ? null
            : first.sensor_type === 'moisture' ? _hemmaT('notify.soil_at', 'Soil at {n}%', { n: Math.round(cur) })
            : first.sensor_type === 'humidity' ? _hemmaT('notify.humidity_at', 'Humidity {n}%', { n: Math.round(cur) })
            : first.sensor_type === 'temperature' ? _hemmaT('notify.degrees', '{n}°', { n: Math.round(cur) })
            : null,
          icon: 'plant',
          tone: 'warn',
          entity: id,
          opens: ['hemma_plant', 'hemma_popup_plant'],
        });
      });
    }

    if (on('appliances')) {
      appliances().forEach(function (a) {
        var st = S[a.entity];
        if (!st) return;
        var done = a.done ? new RegExp('^' + a.done + '$', 'i') : APPLIANCE_DONE;
        if (done.test(st.state)) return;
        var left = a.remaining ? minutesLeft(S[a.remaining]) : null;
        if (left == null) return;
        rows.push({
          id: 'hemma:appliance:' + a.entity,
          when: Date.now(),
          label: left > 0 ? _hemmaT('notify.appliance_running', '{name} is running', { name: a.name || nameOf(st) }) : _hemmaT('notify.appliance_finishing', '{name} is finishing up', { name: a.name || nameOf(st) }),
          sub: left > 0
            ? (left < 60 ? _hemmaT('time.min_left', '{n} min left', { n: left })
               : _hemmaT('time.hr_min_left', '{h} hr {m} min left', { h: Math.floor(left / 60), m: left % 60 }))
            : _hemmaT('notify.almost_done', 'Almost done'),
          icon: 'default',
          tone: 'accent',
          entity: a.entity,
        });
      });
    }

    if (on('appliances') && window.hemmaAppliance && window.hemmaApplianceTiles) {
      var told = {};
      appliances().forEach(function (a) { told[a.entity] = 1; });
      window.hemmaApplianceTiles().forEach(function (t) {
        var V = t.variables || {}, m;
        if (V.finished_notify === false) return;
        m = window.hemmaAppliance.model(hass, t.entity, V);
        if (!m.id || told[m.id] || told[t.entity]) return;
        told[m.id] = 1;
        var row = { name: t.name || window.hemmaAppliance.typeName(m.type) };
        var out = { icon: m.type, entity: t.entity || m.id, opens: ['hemma_appliance', 'hemma_popup_appliance'] };
        if (m.state === 'finished') {
          out.id = 'hemma:appliance-done:' + m.id; out.when = m.finishedAt; out.tone = 'good';
          out.label = _hemmaT('notify.finished', '{name} finished', row); out.sub = roomOf(m.id);
        } else if (m.state === 'problem') {
          out.id = 'hemma:appliance-problem:' + m.id; out.when = Date.parse((S[m.id] || {}).last_changed || '') || Date.now(); out.tone = 'warn';
          out.label = _hemmaT('notify.needs_attention', '{name} needs attention', row); out.sub = (m.problems[0] || {}).title || null;
        } else if (m.state === 'running' && m.left != null && m.started) {
          out.id = 'hemma:appliance:' + m.id; out.when = m.started; out.tone = 'accent';
          out.label = m.left > 0 ? _hemmaT('notify.appliance_running', '{name} is running', row) : _hemmaT('notify.appliance_finishing', '{name} is finishing up', row);
          out.sub = m.sub;
        } else return;
        rows.push(out);
      });
    }

    eachExt('standing', function (e) {
      var next = e.standing(hass, rows, extApi());
      if (Array.isArray(next)) rows = next;
    });

    return rows;
  }

  // ── Collection ─────────────────────────────────────────────────────────────

  var _all = [];
  var _rows = [];
  var _busy = null;

  function collect() {
    var hass = hassOf();
    if (!hass) return Promise.resolve(_rows);
    if (_busy) return _busy;

    var live = standing(hass);
    var ids = watched(hass);
    var crossings = Promise.all([fetchSince(hass), fetchRepairs(hass)]).then(function (r) { if (r[0] || r[1]) live = standing(hass); });
    var since = new Date(Date.now() - HOURS * 3600 * 1000).toISOString();

    var fetch = (ids.length && hass.callWS)
      ? hass.callWS({ type: 'logbook/get_events', start_time: since, entity_ids: ids })
      : Promise.resolve([]);

    _busy = Promise.all([fetch.catch(function () { return []; }), crossings]).then(function (got) {
      var entries = got[0];
      var prev = {};
      var events = [];
      var asked = {};
      ids.forEach(function (id) { asked[id] = 1; });
      (entries || []).forEach(function (e) {
        var id = e.entity_id;
        if (!id || !asked[id]) return;
        var st = hass.states[id];
        var was = prev[id];
        prev[id] = String(e.state == null ? '' : e.state);
        var d = describe(e, st, was);
        if (!d) return;
        // `when` is epoch seconds, and float on some HA versions.
        var when = Math.round(Number(e.when) * 1000);
        if (!isFinite(when)) return;
        events.push({
          id: id + '@' + when,
          when: when,
          label: d.label,
          sub: d.sub || null,
          icon: d.icon,
          tone: d.tone,
          image: d.image,
          imageFit: d.imageFit,
          entity: id,
          opens: d.opens || null,
          once: d.once || null,
          urgent: !!d.urgent,
        });
      });

      events.sort(function (a, b) { return b.when - a.when; });

      var kept = [];
      var perEntity = {};
      var onlyOnce = {};
      events.forEach(function (e) {
        if (e.once) {
          if (onlyOnce[e.once]) return;
          onlyOnce[e.once] = 1;
          kept.push(e);
          return;
        }
        var n = (perEntity[e.entity] || 0);
        if (n >= PER_ENTITY_MAX) return;
        var dupe = kept.some(function (k) {
          return k.label === e.label && Math.abs(k.when - e.when) < DEDUPE_MS;
        });
        if (dupe) return;
        perEntity[e.entity] = n + 1;
        kept.push(e);
      });

      // Only the latest trigger of an alarm that is still going off stays pinned.
      var pinned = {};
      kept.forEach(function (e) {
        if (!e.urgent) return;
        if (pinned[e.entity]) { e.urgent = false; return; }
        pinned[e.entity] = 1;
        e.rank = 1;
      });

      kept = kept.concat(plexRows(hass)).sort(function (a, b) { return b.when - a.when; });
      var room = Math.max(0, MAX_ROWS - live.length);
      _all = live.concat(kept.slice(0, room))
        .sort(function (a, b) {
          return ((b.rank || 0) - (a.rank || 0)) || (b.when - a.when);
        });
      _busy = null;
      shown();
      return _rows;
    });

    return _busy;
  }

  function unread() {
    var w = watermark();
    return _rows.filter(function (r) { return r.when > w; }).length;
  }


  var _bells = [];
  var _lastCount = -1;

  function mountCount(glyph) {
    var root = glyph.getRootNode();
    if (!root || !root.querySelector || !root.appendChild) return null;
    var have = root.querySelector('.hemma-bell-count');
    // Set off from the bell by a ring of the button's own fill, as iOS cuts a badge out of an icon; only Minimal sets the ring.
    if (have) { have.style.setProperty('box-shadow', 'var(--hemma-bell-badge-ring, none)', 'important'); return have; }
    var span = document.createElement('span');
    span.className = 'hemma-bell-count';
    span.style.setProperty('box-shadow', 'var(--hemma-bell-badge-ring, none)', 'important');
    span.style.display = 'none';
    root.appendChild(span);
    return span;
  }

  function findBells() {
    var out = [];
    (function walk(root, depth) {
      if (!root || depth > 14 || !root.querySelectorAll) return;
      root.querySelectorAll('.hemma-bell').forEach(function (glyph) {
        var el = mountCount(glyph);
        if (el && out.indexOf(el) === -1) out.push(el);
      });
      root.querySelectorAll('*').forEach(function (el) {
        if (el.shadowRoot) walk(el.shadowRoot, depth + 1);
      });
    })(document, 0);
    return out;
  }

  function bells() {
    _bells = _bells.filter(function (el) { return el.isConnected; });
    if (!_bells.length) _bells = findBells();
    return _bells;
  }

  function announce() {
    var n = unread();
    var text = n > 99 ? '99+' : String(n);
    var inBadge = COUNT_IN_BADGE && !isPhone();
    // The phone shows a dot, not a count: a bell with a cut-out and the dot drawn over it, red in Glass and the bell's own ink in Minimal.
    var dot = !inBadge && n > 0;
    var show = n > 0 ? 'grid' : 'none';
    var src = iconUrl(dot ? 'bell-notch' : 'bell');
    bells().forEach(function (el) {
      var want = dot ? '' : text;
      if (el.textContent !== want) el.textContent = want;
      if (el.style.display !== show) el.style.display = show;
      var glyph = el.parentNode && el.parentNode.querySelector('.hemma-bell');
      if (glyph && glyph.getAttribute('src') !== src) glyph.setAttribute('src', src);
      if (glyph) glyph.classList.toggle('badged', dot);
      el.classList.toggle('dot', dot);
      ['width', 'min-width', 'height', 'padding', 'top', 'right', 'box-shadow'].forEach(function (k) { if (!dot) el.style.removeProperty(k); });
      if (!dot) { el.style.setProperty('box-shadow', 'var(--hemma-bell-badge-ring, none)', 'important'); return; }
      var host = el.getRootNode().host, hr = host && host.getBoundingClientRect(), gr = glyph && glyph.getBoundingClientRect();
      if (!hr || !gr || !gr.width) return;
      var d = gr.height * (8.8 / 23.3761), cx = gr.left + gr.width * (NOTCH_X / 19.042), cy = gr.top + gr.height * (4.731 / 23.3761);
      [['width', d + 'px'], ['min-width', d + 'px'], ['height', d + 'px'], ['padding', '0'], ['box-shadow', 'none'],
       ['top', (cy - d / 2 - hr.top).toFixed(2) + 'px'], ['right', (hr.right - cx - d / 2).toFixed(2) + 'px']].forEach(function (kv) { el.style.setProperty(kv[0], kv[1], 'important'); });
    });
    if (n !== _lastCount) {
      _lastCount = n;
      window.dispatchEvent(new CustomEvent('hemma-notify-count', { detail: { count: n } }));
    }
  }

  // ── Panel body ─────────────────────────────────────────────────────────────

  function configure(cfg) {
    cfg = cfg || {};
    if (cfg.types !== undefined) window.HEMMA_NOTIFY_TYPES = cfg.types;
    if (cfg.appliances !== undefined) window.HEMMA_NOTIFY_APPLIANCES = cfg.appliances;
    if (cfg.battery !== undefined) window.HEMMA_NOTIFY_BATTERY = cfg.battery;
    if (cfg.battery_hold !== undefined) window.HEMMA_NOTIFY_BATTERY_HOLD = cfg.battery_hold;
    if (cfg.open_minutes !== undefined) window.HEMMA_NOTIFY_OPEN_MINUTES = cfg.open_minutes;
    if (cfg.co2 !== undefined) window.HEMMA_NOTIFY_CO2 = cfg.co2;
    if (cfg.read_entity !== undefined) {
      window.HEMMA_NOTIFY_READ_ENTITY = cfg.read_entity || null;
    }
    return true;
  }

  function templatesOf(cfg) {
    var t = cfg && cfg.template;
    return Array.isArray(t) ? t : (t ? [t] : []);
  }

  function wants(cfg, names, entityId) {
    var list = templatesOf(cfg);
    var hit = names.some(function (n) { return list.indexOf(n) !== -1; });
    if (!hit) return false;
    if (!entityId) return true;
    var v = cfg.variables || {};
    return cfg.entity === entityId
      || Object.keys(v).some(function (k) { return v[k] === entityId; });
  }

  function cardWithTemplate(names, entityId) {
    var out = null;
    var scan = function (id) {
      (function walk(root, depth) {
        if (!root || out || depth > 14 || !root.querySelectorAll) return;
        root.querySelectorAll('button-card').forEach(function (el) {
          if (!out && wants(el._config, names, id)) out = el;
        });
        root.querySelectorAll('*').forEach(function (el) {
          if (!out && el.shadowRoot) walk(el.shadowRoot, depth + 1);
        });
      })(document, 0);
    };
    if (entityId) scan(entityId);
    if (!out) scan(null);
    return out;
  }

  function cardFromConfig(names, entityId) {
    var h = hassOf();
    if (!h || !h.callWS) return Promise.resolve(null);
    var seg = (__loc.pathname || '').split('/').filter(Boolean);
    var url = seg[0] || 'lovelace';
    return h.callWS({ type: 'lovelace/config', url_path: url }).then(function (cfg) {
      var found = null;
      (function walk(cards) {
        (cards || []).forEach(function (c) {
          if (found || !c || typeof c !== 'object') return;
          if (wants(c, names, entityId)) { found = c; return; }
          walk(c.cards);
        });
      })((cfg.views || []).reduce(function (a, v) {
        return a.concat(v.cards || []);
      }, []));
      if (!found && entityId) {
        (function walk(cards) {
          (cards || []).forEach(function (c) {
            if (found || !c || typeof c !== 'object') return;
            if (wants(c, names, null)) { found = c; return; }
            walk(c.cards);
          });
        })((cfg.views || []).reduce(function (a, v) {
          return a.concat(v.cards || []);
        }, []));
      }
      if (!found) return null;
      var el = document.createElement('button-card');
      try { el.setConfig(JSON.parse(JSON.stringify(found))); } catch (e) { return null; }
      el.hass = h;
      el.style.cssText = 'position:fixed;left:-9999px;top:0;'
        + 'width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(el);
      return el;
    }).catch(function () { return null; });
  }

  function tapCard(card, done) {
    if (!card || typeof card._handleAction !== 'function' || !card._config) {
      return done(false);
    }
    if (typeof card._isActionDoingSomething === 'function') {
      try {
        if (!card._isActionDoingSomething(card._stateObj, card._config.tap_action)) {
          return done(false);
        }
      } catch (e) {}
    }
    var settled = false;
    var take = function (ev) {
      var cfg = ev.detail && ev.detail.config;
      var act = cfg && cfg[((ev.detail && ev.detail.action) || 'tap') + '_action'];
      if (act && act.hemma_popup && window.hemmaPopup) {
        // Only ours gets intercepted; anything else stays HA's to handle.
        ev.stopPropagation();
        window.hemmaPopup.open(act.hemma_popup);
        return finish(true);
      }
      finish(false);
    };
    var finish = function (ok) {
      if (settled) return;
      settled = true;
      card.removeEventListener('hass-action', take, true);
      done(ok);
    };
    card.addEventListener('hass-action', take, true);
    try {
      card._handleAction({ detail: { action: 'tap' } }, { isIcon: false });
    } catch (e) { return finish(false); }
    // hass-action arrives a microtask later, so the miss cannot be decided yet.
    setTimeout(function () { finish(false); }, 400);
  }


  function showEntity(id) {
    if (window.hemmaSensorPop && window.hemmaSensorPop(id)) return;
    var h = hassOf(), st = h && h.states[id];
    if (st && st.state !== 'unavailable' && id.indexOf('person.') === 0 && window.hemmaPopup && customElements.get('hemma-person-panel')) {
      window.hemmaPopup.open({ title: '', dismissable: true, close: false,
        style: '--popup-min-width: 300px; --popup-max-width: 300px; --popup-min-width-narrow: 300px; --hemma-popup-radius: 34px; --hemma-popup-tint: rgba(0, 0, 5, 0.16);',
        content: { type: 'custom:hemma-person-panel', entity: id, name: '' } });
      return;
    }
    var ha = document.querySelector('home-assistant');
    if (ha) ha.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } }));
  }

  function openTarget(what, fallbackEntity) {
    // dataset stringifies an array, so a retagged row arrives comma-joined.
    var names = Array.isArray(what) ? what
      : (what ? String(what).split(',').map(function (n) { return n.trim(); })
                .filter(Boolean)
              : []);
    var fall = function () {
      if (fallbackEntity && window.hemmaPopup) window.hemmaPopup.moreInfo(fallbackEntity);
    };
    if (!names.length) return fall();
    if (window.hemmaOpenTile && window.hemmaOpenTile(names, fallbackEntity)) return;
    if (names.indexOf('hemma_updates') !== -1 && window.hemmaOpenUpdates && window.hemmaOpenUpdates(fallbackEntity)) return;
    tapCard(cardWithTemplate(names, fallbackEntity), function (hit) {
      if (hit) return;
      cardFromConfig(names, fallbackEntity).then(function (el) {
        if (!el) return fall();
        // One frame for button-card to evaluate its config before the tap.
        setTimeout(function () {
          tapCard(el, function (ok) {
            if (!ok) fall();
            setTimeout(function () { if (el.parentNode) el.remove(); }, 1500);
          });
        }, 80);
      });
    });
  }

  // ── Cleared ────────────────────────────────────────────────────────────────

  var CLEARED_KEY = 'hemma_notify_cleared_v1';
  var _cleared = { cleared_at: 0, ids: {} };
  var HAZ = { open: {}, ended: [] };
  var _synced = false;
  var _subConn = null;

  try {
    var savedClear = JSON.parse(localStorage.getItem(CLEARED_KEY) || 'null');
    if (savedClear && typeof savedClear === 'object') {
      _cleared = { cleared_at: Number(savedClear.cleared_at) || 0, ids: savedClear.ids || {} };
    }
  } catch (e) {}

  function isCleared(r) {
    if (r.when <= _cleared.cleared_at) return true;
    var at = _cleared.ids[r.id];
    return at != null && at >= r.when;
  }

  function shown() {
    _rows = _all.filter(function (r) { return !isCleared(r); });
    announce();
    if (_center) _center._sync();
  }

  function keepCleared() {
    var ids = _cleared.ids;
    var keys = Object.keys(ids).sort(function (a, b) { return ids[a] - ids[b]; });
    var horizon = Date.now() - 30 * 864e5;
    var kept = {};
    keys.slice(-200).forEach(function (k) { if (ids[k] >= horizon) kept[k] = ids[k]; });
    _cleared.ids = kept;
    try { localStorage.setItem(CLEARED_KEY, JSON.stringify(_cleared)); } catch (e) {}
  }

  // The integration keeps the list, so a clear lands on every open dashboard at once.
  function subscribeCleared() {
    var h = hassOf();
    var conn = h && h.connection;
    if (!conn || conn === _subConn || typeof conn.subscribeMessage !== 'function') return;
    _subConn = conn;
    Promise.resolve(conn.subscribeMessage(function (msg) {
      _synced = true;
      _cleared = { cleared_at: Number(msg && msg.cleared_at) || 0, ids: (msg && msg.ids) || {} };
      keepCleared();
      shown();
      window.dispatchEvent(new CustomEvent('hemma-appliance'));
    }, { type: 'hemma/notify/subscribe' })).catch(function () {});
    Promise.resolve(conn.subscribeMessage(function (msg) {
      HAZ = { open: (msg && msg.open) || {}, ended: (msg && msg.ended) || [] };
      collect();
    }, { type: 'hemma/hazard/subscribe' })).catch(function () {});
  }

  function clearRows(list, all) {
    var ids = {};
    var now = Date.now();
    list.forEach(function (r) { if (r.id) ids[r.id] = Math.max(r.when, now); });
    if (all) _cleared.cleared_at = Math.max(_cleared.cleared_at, Date.now());
    Object.keys(ids).forEach(function (k) { _cleared.ids[k] = ids[k]; });
    keepCleared();
    var h = hassOf();
    if (_synced && h && h.callWS) {
      Promise.resolve(h.callWS({ type: 'hemma/notify/clear', ids: ids, all: !!all }))
        .catch(function () {});
    }
    shown();
  }

  // ── Notification Center ────────────────────────────────────────────────────

  function isPhone() {
    try {
      return window.matchMedia('(max-width: 767px), (max-height: 500px)').matches;
    } catch (e) { return false; }
  }

  function seal() {
    setWatermark(Date.now());
    announce();
  }

  function capsuled(anchor) {
    try {
      return getComputedStyle(anchor).getPropertyValue('--hemma-chrome-capsule').trim() === '1';
    } catch (e) { return false; }
  }

  function lift(anchor, on) {
    if (!anchor || !anchor.style) return;
    if (isPhone() || capsuled(anchor)) return;
    if (on) {
      anchor.style.setProperty('--hemma-bell-fill', '#fff');
      anchor.style.setProperty('--hemma-bell-filter', 'brightness(0)');
    } else {
      anchor.style.removeProperty('--hemma-bell-fill');
      anchor.style.removeProperty('--hemma-bell-filter');
    }
  }

  var EASE = 'cubic-bezier(0.22,1,0.36,1)';
  var X_SVG = '<svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true" style="display:block;flex:none;">'
    + '<path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function centerStyle() {
    if (document.getElementById('hemma-nc-style')) return;
    var glass = 'background:var(--hemma-perf-pill, rgba(150,152,158,0.08));'
      + '-webkit-backdrop-filter:var(--hemma-perf-none, blur(32px) saturate(1.1));'
      + 'backdrop-filter:var(--hemma-perf-none, blur(32px) saturate(1.1));';
    var rim = '{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;'
      + 'background:linear-gradient(to bottom, rgba(255,255,255,0.40), rgba(255,255,255,0.10) 22%,'
      + ' rgba(255,255,255,0.04) 50%, rgba(255,255,255,0.07) 78%, rgba(255,255,255,0.20));'
      + '-webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);-webkit-mask-composite:xor;'
      + 'mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);mask-composite:exclude;}';
    var MORPH = '420ms cubic-bezier(0.4,0,0.2,1)';
    // A hairline just outside the card, darker down the sides, and a one-pixel highlight inside top and bottom.
    // WebKit drops a masked border along curves; a half-pixel shadow ring on the card itself stays continuous.
    var EDGE = '0 0 0 var(--nc-edge, 0.5px) rgba(0,0,0,0.42)';
    var st = document.createElement('style');
    st.id = 'hemma-nc-style';
    var HVC = 'html.hemma-hv .hemma-nc :is(.hemma-nc-card, .hemma-nc-x, .hemma-nc-pill, .hemma-nc-ghost, .hemma-nc-clear, .hemma-nc-close)';
    var HVT = ' :is(.hemma-nc-title, .hemma-nc-ghead b, .hemma-nc-t, .hemma-nc-s, .hemma-nc-x, .hemma-nc-pill, .hemma-nc-empty, .hemma-nc-close)';
    st.textContent = ''
      + 'html.hemma-perf:not(.hemma-hv) .hemma-nc{--hemma-perf-none:initial;--hemma-perf-pill:initial;}'
      + 'html.hemma-hv .hemma-nc{--hv-nc-fill:color-mix(in oklab, var(--hv-bg) 12%, #ffffff);--hv-nc-ink:#1c1c1e;--hv-nc-dim:rgba(60,60,67,0.6);}'
      + 'html.hemma-hv:not(.hv-light) .hemma-nc{--hv-nc-fill:color-mix(in oklab, var(--hv-bg) 45%, rgb(95,95,99));--hv-nc-ink:#fff;--hv-nc-dim:rgba(235,235,245,0.6);}'
      + 'html.hemma-hv.hv-ink-w .hemma-nc{--hv-nc-fill:color-mix(in oklab, var(--hv-bg) 12%, #ffffff);--hv-nc-ink:#1c1c1e;--hv-nc-dim:rgba(60,60,67,0.6);}'
      + 'html.hemma-hv.hv-dark .hemma-nc{--hv-nc-fill:color-mix(in oklab, color-mix(in oklab, var(--hv-bg) 40%, rgb(22 22 24)) 78%, transparent);}'
      + 'html.hemma-hv.hv-ink-w .hemma-nc :is(.hemma-nc-title, .hemma-nc-empty, .hemma-nc-ghead b){color:#fff !important;}'
      + HVC + '{background:var(--hv-nc-fill) !important;-webkit-backdrop-filter:none !important;backdrop-filter:none !important;box-shadow:0 0 0 0.5px rgba(0,0,0,0.08), 0 6px 20px rgba(0,0,0,0.10) !important;}'
      + HVC + '::before{display:none !important;}'
      + 'html.hemma-hv .hemma-nc' + HVT + '{color:var(--hv-nc-ink) !important;text-shadow:none !important;}'
      + 'html.hemma-hv .hemma-nc :is(.hemma-nc-when, .hemma-nc-tag){color:var(--hv-nc-dim) !important;}'
      + '@media (min-width: 768px) and (min-height: 501px){html.hemma-hv .hemma-nc:not(.phone) .hemma-nc-x{height:34px !important;min-width:34px !important;padding:0 10px !important;border-radius:17px !important;font-size:13px !important;}html.hemma-hv .hemma-nc:not(.phone) .hemma-nc-x:not(.open) svg{width:14px;height:14px;}html.hemma-hv .hemma-nc:not(.phone) .hemma-nc-x.open svg{height:14px;}'
      + 'html.hemma-hv .hemma-nc:not(.phone) .hemma-nc-title{font-size:26px !important;font-weight:700 !important;letter-spacing:0.01em !important;}'
      + 'html.hemma-hv .hemma-nc.phone .hemma-nc-title{font-size:26px !important;font-weight:700 !important;letter-spacing:0.01em !important;text-transform:none;}}'
      + 'html.hemma-hv .hemma-nc .hemma-nc-count{background:var(--hv-nc-ink, #1c1c1e) !important;color:var(--hv-nc-fill, #fff) !important;font-weight:700 !important;}'
      + '.hemma-nc-scrim{position:fixed;inset:0;z-index:99998;}'
      + '.hemma-nc-scrim.phone{background:rgba(0,0,0,0.12);-webkit-backdrop-filter:blur(12px) saturate(1.1);backdrop-filter:blur(12px) saturate(1.1);opacity:0;transition:opacity .3s ease;}'
      + 'html.hemma-hv .hemma-nc-scrim.phone{background:color-mix(in oklab, var(--hv-bg, #49575c) 20%, transparent);}'
      + '.hemma-nc.handset .hemma-nc-halo{display:none !important;}'
      + '.hemma-nc-scrim.wide > i{display:none;}'
      + 'html.hemma-hv .hemma-nc-scrim.wide > i{display:block;position:absolute;inset:0;opacity:0;transition:opacity .34s ease;-webkit-backdrop-filter:blur(var(--b)) saturate(1.08);backdrop-filter:blur(var(--b)) saturate(1.08);}'
      + 'html.hemma-hv .hemma-nc-scrim.wide.on > i{opacity:1;}'
      + '.hemma-nc-scrim.wide > b{opacity:0;transition:opacity .2s ease;cursor:pointer;}.hemma-nc-scrim.wide.on > b{opacity:1;}'
      + '.hemma-nc-scrim.wide > b.bt, .hemma-nc-scrim.wide.on > b.bt{opacity:var(--o, 1);transition:none;}'
      + '.hemma-nc-scrim.phone.on{opacity:1;}'
      // 0.5px is 1.5 device pixels at 3x, which WebKit draws as one on the top and left and two on the bottom and right.
      + '@media (min-resolution: 2.5dppx){.hemma-nc{--nc-edge:0.3333px;}}'
      + '.hemma-nc{position:fixed;z-index:99999;box-sizing:border-box;display:flex;flex-direction:column;'
      + 'color:#fff;-webkit-text-size-adjust:100%;text-size-adjust:100%;}'
      + '.hemma-nc, .hemma-nc *, .hemma-nc-scrim{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}'
      + '.hemma-nc-halo{position:absolute;left:-30px;right:-30px;top:-30px;bottom:-30px;z-index:-2;pointer-events:none;}'
      + '.hemma-nc-halo > div{position:absolute;inset:0;}'
      + '.hemma-nc-shades{position:absolute;inset:-200px;z-index:-3;pointer-events:none;'
      // Faded out above the panel, so the cards' shadow never dims the bell's pill or buttons above it.
      + '-webkit-mask-image:linear-gradient(to bottom, transparent 194px, #000 230px);mask-image:linear-gradient(to bottom, transparent 194px, #000 230px);}'
      + '.hemma-nc-shades > div{position:absolute;border-radius:22px;box-shadow:var(--hemma-perf-none, 0 32px 180px rgba(0,0,0,0.5));}'
      // An outer shadow leaves its own box clear, which bare text cannot cover.
      + '.hemma-nc-shades > div.text{box-shadow:none;border-radius:50%;background:var(--hemma-perf-none, rgba(0,0,0,0.24));filter:blur(26px);}'
      + '.hemma-nc-head{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;'
      + 'min-height:26px;padding:0 0 0 8px;}'
      + '.hemma-nc-title{margin:0;font-size:18px;font-weight:700;letter-spacing:-0.01em;'
      + 'text-shadow:0 1px 8px rgba(0,0,0,0.30);white-space:nowrap;}'
      + '.hemma-nc-x{display:inline-flex;align-items:center;justify-content:center;gap:0;flex:none;'
      + 'position:relative;height:24px;min-width:24px;padding:0 7.5px;border:0;border-radius:12px;cursor:pointer;'
      + 'font:inherit;font-size:11px;font-weight:500;letter-spacing:0;color:rgba(255,255,255,0.8);'
      + glass + 'box-shadow:' + EDGE + ';transition:background-color 160ms ease, padding ' + MORPH + ';-webkit-tap-highlight-color:transparent;}'
      + '.hemma-nc-x::before' + rim
      // The highlight is brightest along the top and bottom, fading into the corners and on faintly down the sides.
      + '.hemma-nc-card::before, .hemma-nc-clear::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;'
      + 'background:linear-gradient(to right, rgba(255,255,255,0) 24px, rgba(255,255,255,var(--nc-hl-t, 0.15)) 62px, rgba(255,255,255,var(--nc-hl-t, 0.15)) calc(100% - 62px), rgba(255,255,255,0) calc(100% - 24px)) 0 0/100% 0.5px no-repeat,'
      + ' linear-gradient(to right, rgba(255,255,255,0) 24px, rgba(255,255,255,var(--nc-hl-2, 0.14)) 62px, rgba(255,255,255,var(--nc-hl-2, 0.14)) calc(100% - 62px), rgba(255,255,255,0) calc(100% - 24px)) 0 0.5px/100% 0.5px no-repeat,'
      + ' linear-gradient(to right, rgba(255,255,255,0) 24px, rgba(255,255,255,var(--nc-hl-b, 0.26)) 62px, rgba(255,255,255,var(--nc-hl-b, 0.26)) calc(100% - 62px), rgba(255,255,255,0) calc(100% - 24px)) 0 100%/100% 0.5px no-repeat,'
      + ' linear-gradient(to right, rgba(255,255,255,0) 24px, rgba(255,255,255,var(--nc-hl-2, 0.14)) 62px, rgba(255,255,255,var(--nc-hl-2, 0.14)) calc(100% - 62px), rgba(255,255,255,0) calc(100% - 24px)) 0 calc(100% - 0.5px)/100% 0.5px no-repeat,'
      + ' linear-gradient(rgba(255,255,255,var(--nc-hl-s, 0.06)), rgba(255,255,255,var(--nc-hl-s, 0.06)));'
      + '-webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);-webkit-mask-composite:xor;'
      + 'mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);mask-composite:exclude;}'
      + '.hemma-nc-x span{display:block;max-width:0;overflow:hidden;white-space:nowrap;opacity:0;'
      + 'transition:max-width ' + MORPH + ', opacity 200ms ease;}'
      + '.hemma-nc-x svg{transition:width ' + MORPH + ', opacity 240ms ease 160ms;}'
      + '.hemma-nc-x.open{padding:0 10px;}'
      + '.hemma-nc-x.open svg{width:0;opacity:0;transition:width ' + MORPH + ', opacity 180ms ease;}'
      + '.hemma-nc-x.open span{opacity:1;transition:max-width ' + MORPH + ', opacity 280ms ease 140ms;}'
      + '.hemma-nc-list{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;'
      // A scroller clips: the padding holds the cards' shadow, the margins put the cards back where they were.
      + 'pointer-events:none;padding:30px 64px 60px 138px;margin:-24px -64px -44px -130px;scrollbar-width:none;-webkit-overflow-scrolling:touch;}'
      + '.hemma-nc-list::-webkit-scrollbar{display:none;}'
      + '.hemma-nc-slot{position:relative;margin-bottom:7px;pointer-events:auto;}'
      + '.hemma-nc-slot.fresh-in > .hemma-nc-card{animation:hemma-nc-in 320ms ' + EASE + ' backwards;}'
      + '@keyframes hemma-nc-in{from{opacity:0;transform:translateY(-6px);}}'
      + '.hemma-nc-card{position:relative;z-index:1;display:flex;gap:11px;align-items:center;'
      + 'padding:12px 14px 12px 12px;border-radius:22px;min-height:56px;' + glass
      + 'box-shadow:' + EDGE + ', 0 4px 16px rgba(0,0,0,0.10);'
      + 'touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;'
      + 'transition:background-color 160ms ease, transform 300ms ' + EASE + ', opacity 220ms ease;}'
      + '.hemma-nc-card.tap{cursor:pointer;}'
      + '.hemma-nc-lead{flex:none;width:32px;height:32px;border-radius:8px;overflow:hidden;'
      + 'display:grid;place-items:center;--hemma-popup-icon-tile:32px;}'
      + '.hemma-nc-lead > div{border-radius:8px !important;}'
      + '.hemma-nc-lead img{display:block;width:100%;height:100%;object-fit:cover;}'
      + '.hemma-nc-lead.contain{background:rgba(255,255,255,0.12);}'
      + '.hemma-nc-lead.contain img{width:86%;height:86%;object-fit:contain;}'
      + '.hemma-nc-txt{flex:1;min-width:0;}'
      + '.hemma-nc-leadwrap{position:relative;flex:none;}'
      + '.hemma-nc-count{position:absolute;right:-6px;top:-6px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;'
      + 'font-size:10.5px;font-weight:600;line-height:16px;text-align:center;color:#fff;background:rgba(60,64,72,0.92);'
      + 'box-shadow:0 0 0 0.5px rgba(0,0,0,0.45), inset 0 0.5px 0 rgba(255,255,255,0.3);}'
      + '.hemma-nc-tag{font-size:11px;font-weight:600;line-height:14px;letter-spacing:0.02em;text-transform:uppercase;'
      + 'color:rgba(255,255,255,0.45);margin-bottom:1px;}'
      + '.hemma-nc-slot.stack{margin-bottom:16px;}'
      + '.hemma-nc-slot.stack.deep{margin-bottom:23px;}'
      // Clipped to what peeks out below: the card in front is glass, so the rest would show through it.
      + '.hemma-nc-ghost{position:absolute;left:9px;right:9px;top:9px;bottom:-9px;border-radius:20px;z-index:0;pointer-events:none;clip-path:inset(calc(100% - 14px) -24px -28px -24px);'
      + glass.replace('0.08)', '0.13)') + 'box-shadow:' + EDGE + ', inset 0 -1px 0 rgba(255,255,255,0.22), 0 4px 16px rgba(0,0,0,0.10);}'
      + '.hemma-nc-ghost.far{left:18px;right:18px;top:16px;bottom:-16px;z-index:-1;clip-path:inset(calc(100% - 12px) -24px -28px -24px);' + glass.replace('0.08)', '0.09)') + '}'
      + '.hemma-nc-ghead{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 0 1px 4px;}'
      + '.hemma-nc-ghead b{font-size:15px;font-weight:700;letter-spacing:-0.01em;color:rgba(255,255,255,0.92);'
      // Ellipsis clips at the padding box, so the padding makes room for the shadow and the margin takes it back.
      + 'text-shadow:0 1px 8px rgba(0,0,0,0.3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:10px 12px;margin:-10px -12px;}'
      + '.hemma-nc-pills{display:flex;gap:6px;flex:none;}'
      + '.hemma-nc-pill{position:relative;height:24px;min-width:24px;padding:0 10px;border:0;border-radius:12px;cursor:pointer;'
      + 'display:inline-flex;align-items:center;justify-content:center;font:inherit;font-size:11px;font-weight:500;'
      + 'color:rgba(255,255,255,0.8);' + glass + 'box-shadow:' + EDGE + ';-webkit-tap-highlight-color:transparent;}'
      + '.hemma-nc-pill.round{padding:0;width:24px;}'
      + '.hemma-nc-pill:not(.round){padding-left:8px;}'
      + '.hemma-nc-pill svg.chev{display:inline-block;vertical-align:baseline;margin-right:5px;}'
      + '.hemma-nc-pill svg{width:8px;height:8px;}'
      + '.hemma-nc-pill::before' + rim
      + '.hemma-nc-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;}'
      + '.hemma-nc-t{display:flex;align-items:center;gap:6px;min-width:0;font-size:13px;font-weight:600;color:rgba(255,255,255,0.92);'
      + 'letter-spacing:-0.005em;line-height:16px;}'
      + '.hemma-nc-t b{font-weight:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
      + '.hemma-nc-t i{flex:none;width:6px;height:6px;border-radius:50%;background:var(--hemma-color-teal, #00C3D0);}'
      + '.hemma-nc-when{flex:none;font-size:11px;color:rgba(255,255,255,0.55);white-space:nowrap;}'
      + '.hemma-nc-s{margin-top:1px;font-size:13px;line-height:16px;letter-spacing:-0.005em;color:rgba(255,255,255,0.85);'
      + 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
      + '.hemma-nc-close{position:absolute;left:-6px;top:-6px;z-index:2;width:20px;height:20px;padding:0;'
      + 'border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:rgba(255,255,255,0.62);'
      + glass + 'box-shadow:' + EDGE + ';'
      + 'opacity:0;pointer-events:none;transition:opacity 140ms ease;}'
      + '.hemma-nc-close::before' + rim
      + '.hemma-nc-close svg{width:8px;height:8px;}'
      // Clear is a glass tile like the card, not a red button. Above the card, so the card's blur cannot pull it in.
      + '.hemma-nc-clear{position:absolute;right:0;top:0;bottom:0;z-index:2;width:0;border:0;border-radius:22px;overflow:hidden;white-space:nowrap;'
      + 'padding:0;cursor:pointer;font:inherit;font-size:15px;font-weight:400;letter-spacing:-0.01em;color:rgba(255,255,255,0.92);'
      + glass + 'box-shadow:' + EDGE + ', 0 4px 16px rgba(0,0,0,0.10);opacity:0;pointer-events:none;-webkit-tap-highlight-color:transparent;}'
      + '@keyframes hemma-nc-fade{from{opacity:0;}}'
      + '.hemma-nc-empty > span{display:inline-block;animation:hemma-nc-in 320ms ' + EASE + ' backwards;}'
      + '.hemma-nc-empty > .hemma-nc-halo > div{animation:hemma-nc-fade 320ms ' + EASE + ' backwards;}'
      + '.hemma-nc-empty{position:relative;width:fit-content;margin:2px 0 0 auto;padding:4px 2px;border-radius:22px;'
      + 'font-size:15px;font-weight:600;letter-spacing:-0.01em;white-space:nowrap;'
      + 'color:rgba(255,255,255,0.92);text-shadow:0 1px 8px rgba(0,0,0,0.35);}'
      + '.hemma-nc.light .hemma-nc-card, .hemma-nc.light .hemma-nc-clear, .hemma-nc.light .hemma-nc-x, .hemma-nc.light .hemma-nc-close, .hemma-nc.light .hemma-nc-pill{'
      + 'background:var(--hemma-perf-pill, rgba(250,250,252,0.46));-webkit-backdrop-filter:var(--hemma-perf-none, blur(32px) saturate(1.2));'
      + 'backdrop-filter:var(--hemma-perf-none, blur(32px) saturate(1.2));color:rgba(0,0,0,0.7);}'
      + '.hemma-nc.light .hemma-nc-card, .hemma-nc.light .hemma-nc-clear{box-shadow:0 0.5px 0 rgba(255,255,255,0.13), ' + EDGE + ', 0 4px 16px rgba(0,0,0,0.08);}'
      + '.hemma-nc.light .hemma-nc-ghost{background:rgba(250,250,252,0.32);box-shadow:' + EDGE + ', inset 0 -1px 0 rgba(255,255,255,0.5), 0 4px 16px rgba(0,0,0,0.08);}'
      + '.hemma-nc.light .hemma-nc-ghost.far{background:rgba(250,250,252,0.22);}'
      + '.hemma-nc.light .hemma-nc-x::before, .hemma-nc.light .hemma-nc-close::before, .hemma-nc.light .hemma-nc-pill::before{'
      + 'background:linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.3) 22%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.18) 78%, rgba(255,255,255,0.45));}'
      + '.hemma-nc.light .hemma-nc-t{color:rgba(0,0,0,0.88);}'
      + '.hemma-nc.light .hemma-nc-s{color:rgba(0,0,0,0.8);}'
      + '.hemma-nc.light .hemma-nc-when{color:rgba(0,0,0,0.5);}'
      + '.hemma-nc.light .hemma-nc-tag{color:rgba(0,0,0,0.45);}'
      + '@media (hover:hover) and (pointer:fine){'
      + '.hemma-nc.light .hemma-nc-card:hover{background-color:var(--hemma-perf-pill, rgba(250,250,252,0.6));}'
      + '.hemma-nc.light .hemma-nc-x:hover{background:rgba(250,250,252,0.62);}}'
      + '@media (hover:hover) and (pointer:fine){'
      + '.hemma-nc-card:hover{background-color:var(--hemma-perf-pill, rgba(160,162,168,0.14));}'
      + '.hemma-nc-slot:hover .hemma-nc-close{opacity:1;pointer-events:auto;}'
      + '.hemma-nc-x:hover{background:rgba(160,162,168,0.16);}}'
      + '.hemma-nc.light{--nc-hl-t:0.9;--nc-hl-b:0.75;--nc-hl-2:0.45;--nc-hl-s:0.13;--nc-glow-t:0.22;--nc-glow-b:0.16;}'
      + 'html:not(.hemma-hv) .hemma-nc.light:not(.phone){--nc-hl-t:0.55;--nc-hl-b:0.55;--nc-hl-2:0.28;--nc-glow-t:0.12;--nc-glow-b:0.11;}'
      + '.hemma-nc .hemma-nc-card, .hemma-nc.light .hemma-nc-card, .hemma-nc .hemma-nc-clear, .hemma-nc.light .hemma-nc-clear{'
      + 'background-image:linear-gradient(to bottom, rgba(255,255,255,var(--nc-glow-t, 0.03)), rgba(255,255,255,0) 12px,'
      + ' rgba(255,255,255,0) calc(100% - 8px), rgba(255,255,255,var(--nc-glow-b, 0.05)));'
      + '-webkit-backdrop-filter:var(--hemma-perf-none, blur(16px) saturate(1.3));backdrop-filter:var(--hemma-perf-none, blur(16px) saturate(1.3));}'
      // The phone follows the iPhone's lock screen notifications, measured off iOS 27.
      + '.hemma-nc.phone .hemma-nc-head{min-height:34px;padding-left:20px;margin-bottom:5px;}'
      + '.hemma-nc.phone .hemma-nc-slot{margin-bottom:8px;}'
      + '.hemma-nc.phone .hemma-nc-slot.stack{margin-bottom:17px;}'
      + '.hemma-nc.phone .hemma-nc-slot.stack.deep{margin-bottom:24px;}'
      + '.hemma-nc.phone .hemma-nc-title{font-size:27px;font-weight:400;letter-spacing:-0.015em;}'
      + '.hemma-nc.phone.handset .hemma-nc-title{font-size:22px;font-weight:700;letter-spacing:-0.01em;}'
      + '.hemma-nc.phone .hemma-nc-x{height:34px;min-width:34px;padding:0 10px;border-radius:17px;font-size:15px;}'
      + '.hemma-nc.phone:not(.light) .hemma-nc-x{color:#fff;}'
      + '.hemma-nc.phone .hemma-nc-ghead{padding:12px 0 2px 12px;gap:12px;}'
      + '.hemma-nc.phone .hemma-nc-ghead b{font-size:20px;letter-spacing:-0.01em;}'
      + '.hemma-nc.phone .hemma-nc-pills{gap:8px;}'
      + '.hemma-nc.phone .hemma-nc-pill{height:34px;min-width:34px;padding:0 14px;border-radius:17px;font-size:15px;}'
      + '.hemma-nc.phone .hemma-nc-pill.round{width:34px;padding:0;}'
      // Measured off iOS 27's Show less: 13pt text, a 13.7 by 7.7pt chevron on the baseline, 10pt from the text.
      + '.hemma-nc.phone .hemma-nc-pill:not(.round){padding:0 13px 0 11px;font-size:12.5px;}'
      + '.hemma-nc.phone .hemma-nc-pill svg.chev{margin-right:9px;vertical-align:-0.67px;}'
      + '.hemma-nc.phone .hemma-nc-pill svg.chev{width:13.7px;height:7.7px;}'
      + '.hemma-nc.phone .hemma-nc-pill svg.chev path{stroke-width:1.6;}'
      + '.hemma-nc.phone .hemma-nc-pill svg{width:14px;height:14px;}'
      + '.hemma-nc.phone .hemma-nc-pill path{stroke-width:1.35;}'
      + '.hemma-nc.phone:not(.light) .hemma-nc-pill{color:#fff;}'
      + '.hemma-nc.phone .hemma-nc-x::after, .hemma-nc.phone .hemma-nc-pill::after{content:"";position:absolute;inset:-5px;}'
      + '.hemma-nc.phone.light .hemma-nc-card, .hemma-nc.phone.light .hemma-nc-clear{--nc-glow-t:0.19;background-image:linear-gradient(to bottom, rgba(255,255,255,var(--nc-glow-t, 0.03)), rgba(255,255,255,0) 8px,'
      + ' rgba(255,255,255,0) calc(100% - 8px), rgba(255,255,255,var(--nc-glow-b, 0.05)));}'
      + '.hemma-nc.phone.light .hemma-nc-x, .hemma-nc.phone.light .hemma-nc-pill{background-image:linear-gradient(to bottom, rgba(255,255,255,0.19), rgba(255,255,255,0) 8px,'
      + ' rgba(255,255,255,0) calc(100% - 8px), rgba(255,255,255,0.05));box-shadow:0 0.5px 0 rgba(255,255,255,0.13), ' + EDGE + ', 0 4px 16px rgba(0,0,0,0.08);}'
      + '.hemma-nc.phone .hemma-nc-x.open{padding:0 14px;}'
      + '.hemma-nc.phone .hemma-nc-x svg{width:14px;height:14px;}'
      + '.hemma-nc.phone .hemma-nc-x.open svg{width:0;}'
      + '.hemma-nc.phone .hemma-nc-x path{stroke-width:1.35;}'
      + '.hemma-nc.phone .hemma-nc-card{padding:14px 18px 14px 13px;border-radius:23px;min-height:66px;gap:13px;}'
      + '.hemma-nc.phone .hemma-nc-clear{border-radius:23px;}'
      + '.hemma-nc-clear span{display:inline-block;opacity:0;transition:opacity 160ms ease;}'
      // The card's edge light fades over fixed lengths that cross on a tile this narrow; here they are proportions.
      + '.hemma-nc .hemma-nc-clear::before{background:linear-gradient(to right, rgba(255,255,255,0) 12%, rgba(255,255,255,var(--nc-hl-t, 0.15)) 40%, rgba(255,255,255,var(--nc-hl-t, 0.15)) 60%, rgba(255,255,255,0) 88%) 0 0/100% 0.5px no-repeat, linear-gradient(to right, rgba(255,255,255,0) 12%, rgba(255,255,255,var(--nc-hl-2, 0.14)) 40%, rgba(255,255,255,var(--nc-hl-2, 0.14)) 60%, rgba(255,255,255,0) 88%) 0 0.5px/100% 0.5px no-repeat, linear-gradient(to right, rgba(255,255,255,0) 12%, rgba(255,255,255,var(--nc-hl-b, 0.26)) 40%, rgba(255,255,255,var(--nc-hl-b, 0.26)) 60%, rgba(255,255,255,0) 88%) 0 100%/100% 0.5px no-repeat, linear-gradient(to right, rgba(255,255,255,0) 12%, rgba(255,255,255,var(--nc-hl-2, 0.14)) 40%, rgba(255,255,255,var(--nc-hl-2, 0.14)) 60%, rgba(255,255,255,0) 88%) 0 calc(100% - 0.5px)/100% 0.5px no-repeat, linear-gradient(rgba(255,255,255,var(--nc-hl-s, 0.06)), rgba(255,255,255,var(--nc-hl-s, 0.06)));}'
      + '.hemma-nc.phone:not(.light) .hemma-nc-clear::before{background:linear-gradient(to bottom, rgba(255,255,255,0.5) 0.3333px, rgba(255,255,255,0.325) 0.3333px 0.6667px, rgba(255,255,255,0.175) 0.6667px) 50% 0/20% 1px no-repeat, linear-gradient(to right, rgba(255,255,255,0), rgba(255,255,255,0.335)) 16.67% 0/28% 1px no-repeat, linear-gradient(to left, rgba(255,255,255,0), rgba(255,255,255,0.335)) 83.33% 0/28% 1px no-repeat, linear-gradient(to top, rgba(255,255,255,0.38) 0.3333px, rgba(255,255,255,0.24) 0.3333px 0.6667px, rgba(255,255,255,0.13) 0.6667px) 50% 100%/20% 1px no-repeat, linear-gradient(to right, rgba(255,255,255,0), rgba(255,255,255,0.25)) 16.67% 100%/28% 1px no-repeat, linear-gradient(to left, rgba(255,255,255,0), rgba(255,255,255,0.25)) 83.33% 100%/28% 1px no-repeat, linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0.05));}'
      + '.hemma-nc.phone .hemma-nc-shades > div{border-radius:23px;}'
      + '.hemma-nc.phone .hemma-nc-ghost{border-radius:21px;}'
      + '.hemma-nc.phone .hemma-nc-lead{width:38px;height:38px;border-radius:9.5px;--hemma-popup-icon-tile:38px;}'
      + '.hemma-nc.phone .hemma-nc-lead > div{border-radius:9.5px !important;}'
      + '.hemma-nc.phone .hemma-nc-t{font-size:15px;line-height:20px;}'
      + '.hemma-nc.phone .hemma-nc-when{font-size:15px;}'
      + '.hemma-nc.phone .hemma-nc-s{font-size:15px;line-height:18px;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}'
      + '.hemma-nc.phone .hemma-nc-tag{font-size:12px;line-height:15px;}'
      // iOS 27's edge: one bright row stepping down fast, then a soft glow into the glass.
      + '.hemma-nc.phone:not(.light) .hemma-nc-card::before{background:linear-gradient(to bottom, rgba(255,255,255,0.5) 0.3333px, rgba(255,255,255,0.325) 0.3333px 0.6667px, rgba(255,255,255,0.175) 0.6667px) 62px 0/calc(100% - 124px) 1px no-repeat,'
      + ' linear-gradient(to right, rgba(255,255,255,0), rgba(255,255,255,0.335)) 24px 0/38px 1px no-repeat,'
      + ' linear-gradient(to left, rgba(255,255,255,0), rgba(255,255,255,0.335)) right 24px top/38px 1px no-repeat,'
      + ' linear-gradient(to top, rgba(255,255,255,0.38) 0.3333px, rgba(255,255,255,0.24) 0.3333px 0.6667px, rgba(255,255,255,0.13) 0.6667px) 62px 100%/calc(100% - 124px) 1px no-repeat,'
      + ' linear-gradient(to right, rgba(255,255,255,0), rgba(255,255,255,0.25)) 24px 100%/38px 1px no-repeat,'
      + ' linear-gradient(to left, rgba(255,255,255,0), rgba(255,255,255,0.25)) right 24px bottom/38px 1px no-repeat,'
      + ' linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0.05));}'
      + '.hemma-nc.phone:not(.light) .hemma-nc-card, .hemma-nc.phone:not(.light) .hemma-nc-clear{background-color:var(--hemma-perf-pill, rgba(255,255,255,0.1));'
      + 'background-image:linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, rgba(255,255,255,0.07) 2px, rgba(255,255,255,0.035) 3.5px,'
      + ' rgba(255,255,255,0.015) 5.5px, rgba(255,255,255,0) 8px, rgba(255,255,255,0) calc(100% - 5.5px), rgba(255,255,255,0.012) calc(100% - 4.3px),'
      + ' rgba(255,255,255,0.031) calc(100% - 3.3px), rgba(255,255,255,0.066) calc(100% - 2px), rgba(255,255,255,0.12) calc(100% - 1px));}'
      + '.hemma-nc.phone:not(.light) .hemma-nc-x, .hemma-nc.phone:not(.light) .hemma-nc-pill{'
      + 'background-image:linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, rgba(255,255,255,0.035) 3.5px, rgba(255,255,255,0) 8px,'
      + ' rgba(255,255,255,0) calc(100% - 5.5px), rgba(255,255,255,0.031) calc(100% - 3.3px), rgba(255,255,255,0.12) calc(100% - 1px));'
      + 'box-shadow:' + EDGE + ', 0 4px 16px rgba(0,0,0,0.10);}'
      // Measured off iOS 27: a crisp dark hairline down the sides, a bright line along the top and a brighter one along the bottom.
      + '.hemma-nc.phone.handset.light .hemma-nc-card, .hemma-nc.phone.handset.light .hemma-nc-clear{--nc-glow-b:0.12;box-shadow:inset 0 var(--nc-edge, 0.5px) 0 rgba(255,255,255,0.6),'
      + ' inset 0 calc(-1 * var(--nc-edge, 0.5px)) 0 rgba(255,255,255,0.75), 0 0 0 var(--nc-edge, 0.5px) rgba(0,0,0,0.42), 0 4px 16px rgba(0,0,0,0.08);}'
      // A full-strength ring on the sides draws half as dark where it turns the corner, which reads as a cut; the extra darkness fades out before the curve.
      + '.hemma-nc.phone.handset.light .hemma-nc-card::after, .hemma-nc.phone.handset.light .hemma-nc-clear::after{content:"";position:absolute;inset:calc(-1 * var(--nc-edge, 0.5px));border-radius:inherit;pointer-events:none;'
      + 'box-shadow:inset 0 0 0 var(--nc-edge, 0.5px) rgba(0,0,0,0.3);'
      + '-webkit-mask:linear-gradient(to bottom, transparent 6%, #000 42%, #000 58%, transparent 94%);mask:linear-gradient(to bottom, transparent 6%, #000 42%, #000 58%, transparent 94%);}'
      + '.hemma-nc.phone.handset.light .hemma-nc-ghost{box-shadow:inset 0 calc(-1 * var(--nc-edge, 0.5px)) 0 rgba(255,255,255,0.6), 0 0 0 var(--nc-edge, 0.5px) rgba(0,0,0,0.6);}'
      + '.hemma-nc.phone.handset.light .hemma-nc-x, .hemma-nc.phone.handset.light .hemma-nc-pill{box-shadow:0 0.5px 0 rgba(255,255,255,0.13), 0 0 0 var(--nc-edge, 0.5px) rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.08);}'
      // Measured off macOS's light notifications: a light gray pill with mid-gray digits, a little smaller than the dark one.
      + '.hemma-nc.light .hemma-nc-count{min-width:14px;height:14px;line-height:14px;padding:0 3.5px;border-radius:7px;right:-5px;top:-5px;'
      + 'background:rgb(231,231,232);color:rgb(128,128,130);font-weight:500;box-shadow:0 0 0 0.5px rgba(0,0,0,0.06);}'
      // macOS spreads what is behind far wider, so a bright tile under a card reads as a faint glow rather than a shape.
      + '.hemma-nc:not(.phone):not(.light) .hemma-nc-card, .hemma-nc:not(.phone):not(.light) .hemma-nc-ghost{'
      + '-webkit-backdrop-filter:var(--hemma-perf-none, blur(60px) saturate(1.3));backdrop-filter:var(--hemma-perf-none, blur(60px) saturate(1.3));}'
      + '';
    (document.head || document.documentElement).appendChild(st);
  }

  function chromeRect(anchor) {
    var card = anchor && anchor.shadowRoot && anchor.shadowRoot.querySelector('ha-card');
    var r = (card || anchor).getBoundingClientRect();
    for (var up = anchor, i = 0; up && i < 6; i++) {
      var rootNode = up.getRootNode && up.getRootNode();
      up = rootNode && rootNode.host;
      var tpl = up && up._config && up._config.template;
      if (tpl && [].concat(tpl).indexOf('hemma_mobile_chrome') >= 0) {
        var cap = up.shadowRoot && up.shadowRoot.querySelector('ha-card');
        if (cap) r = cap.getBoundingClientRect();
        break;
      }
      if (capsuled(anchor) && tpl && [].concat(tpl).indexOf('hemma_room') >= 0) {
        var pill = up.shadowRoot && up.shadowRoot.querySelector('#chrome_pill');
        if (pill && pill.getBoundingClientRect().width) r = pill.getBoundingClientRect();
        break;
      }
    }
    return r;
  }

  function rowRight(anchor, r) {
    var right = r.right;
    var root = anchor && anchor.getRootNode && anchor.getRootNode();
    if (!root || !root.querySelectorAll) return right;
    var pill = anchor.closest && anchor.closest('.pill');
    if (pill && pill.getBoundingClientRect().width) return Math.max(right, pill.getBoundingClientRect().right - 3);
    root.querySelectorAll('button-card').forEach(function (c) {
      var t = c._config && c._config.template;
      if (!t || [].concat(t).indexOf('hemma_settings_button') < 0) return;
      var card = c.shadowRoot && c.shadowRoot.querySelector('ha-card');
      var b = (card || c).getBoundingClientRect();
      if (b.width && Math.abs(b.top - r.top) < 30 && b.right > right) right = b.right;
    });
    return right;
  }

  function groupOf(r) {
    if (r.urgent) return r.id;
    var id = String(r.id || '');
    if (id.indexOf('hemma:') === 0) return id.split(':').slice(0, 2).join(':');
    return r.entity || id;
  }

  function groupName(rows) {
    var r = rows[0];
    var KIND = {
      'hemma:co2': _hemmaT('notify.group.co2', 'Carbon dioxide'),
      'hemma:plex': _hemmaT('notify.group.plex', 'Plex'),
      'hemma:open': _hemmaT('notify.group.open', 'Open doors'),
      'hemma:plant': _hemmaT('notify.group.plants', 'Plants'),
      'hemma:appliance': _hemmaT('notify.group.appliances', 'Appliances'),
    };
    var g = groupOf(r).replace(/^(hemma:appliance)-\w+$/, '$1');
    if (KIND[g]) return KIND[g];
    var h = hassOf();
    var st = h && h.states && h.states[r.entity];
    return tidyName(nameOf(st)).replace(/\s+(ding|doorbell|chime|button)$/i, '') || r.label;
  }

  function leadHtml(r) {
    var UI = window._hemmaUI;
    if (r.image) {
      return '<div class="hemma-nc-lead' + (r.imageFit === 'cover' ? '' : ' contain') + '">'
        + '<img src="' + UI.esc(r.image) + '" alt=""></div>';
    }
    var ic = r.icon || 'bell';
    if (ic === 'updates' && document.documentElement.classList.contains('hemma-hv')) ic = 'update-fill';
    return '<div class="hemma-nc-lead">' + UI.icon(ic, r.tone) + '</div>';
  }

  function cardHtml(r, fresh, count) {
    var esc = window._hemmaUI.esc;
    return '<span class="hemma-nc-leadwrap">' + leadHtml(r)
      + (count > 1 ? '<span class="hemma-nc-count">' + count + '</span>' : '') + '</span>'
      + '<div class="hemma-nc-txt">'
      + (r.urgent ? '<div class="hemma-nc-tag">' + esc(_hemmaT('notify.time_sensitive', 'Time Sensitive')) + '</div>' : '')
      + '<div class="hemma-nc-top">'
      + '<span class="hemma-nc-t"><b>' + esc(r.label) + '</b>' + (fresh ? '<i></i>' : '') + '</span>'
      + '<span class="hemma-nc-when">' + esc(ago(r.when)) + '</span></div>'
      + (r.sub ? '<div class="hemma-nc-s">' + esc(r.sub) + '</div>' : '')
      + '</div>';
  }

  var _center = null;

  function openCenter(anchor) {
    if (!window._hemmaUI) return;
    centerStyle();
    var phone = isPhone();
    var r = chromeRect(anchor);
    var mark = watermark();

    var scrim = document.createElement('div');
    scrim.className = 'hemma-nc-scrim' + (phone ? ' phone' : ' wide');

    var nc = document.createElement('div');
    var themes = (hassOf() || {}).themes;
    var dark = themes && typeof themes.darkMode === 'boolean' ? themes.darkMode
      : !(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
    // A touchscreen tablet gets the phone's notifications; the Mac's, sized for a mouse, are too small to tap.
    var touch = !phone && !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    var mobile = phone || touch;
    nc.className = 'hemma-nc' + (mobile ? ' phone' : '') + (phone ? ' handset' : '') + (dark ? '' : ' light');
    document.documentElement.classList.add('hemma-nc-open');
    var ncBar = document.querySelector('hemma-nav-bar');
    if (ncBar) ncBar.classList.add('nc-open');
    nc.setAttribute('role', 'dialog');
    nc.setAttribute('aria-label', _hemmaT('notify.title', 'Notifications'));
    nc.style.fontFamily = window._hemmaUI.tokens.font;
    var top = Math.round(r.bottom + (phone ? 12 : 14));
    var rn = anchor && anchor.getRootNode && anchor.getRootNode(), nativePill = phone && rn && rn.host && rn.host.tagName === 'HEMMA-NATIVE-LAYER' && anchor.closest && anchor.closest('.pill');
    if (nativePill) top = Math.round(nativePill.getBoundingClientRect().top);
    else if (phone) {
      // The scrolled header's veil ends on this line (filter-overlay's st(52)); the head row keeps clear of it.
      var probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;left:0;width:0;height:0;visibility:hidden;'
        + 'top:calc(var(--hemma-sat, env(safe-area-inset-top, 0px)) + var(--hemma-mobile-chrome-drop, 4px) + 8px * var(--hemma-landscape-phone, 0) + 52px);';
      document.body.appendChild(probe);
      top = Math.max(top, Math.round(probe.getBoundingClientRect().top) + 6);
      probe.remove();
    }
    nc.style.top = top + 'px';
    nc.style.maxHeight = 'calc(100% - ' + (top + 12) + 'px)';
    var gutter = Math.max(12, Math.round(window.innerWidth - rowRight(anchor, r)));
    nc.style.width = Math.min(phone ? 460 : 346, window.innerWidth - 2 * gutter + 8) + 'px';
    nc.style.right = gutter + 'px';

    var head = document.createElement('div');
    head.className = 'hemma-nc-head';
    var title = document.createElement('h3');
    title.className = 'hemma-nc-title';
    title.textContent = _hemmaT('notify.title', 'Notifications');
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'hemma-nc-x';
    x.setAttribute('aria-label', _hemmaT('notify.clear', 'Clear'));
    x.innerHTML = X_SVG + '<span>' + window._hemmaUI.esc(_hemmaT('notify.clear', 'Clear')) + '</span>';
    head.appendChild(title);
    head.appendChild(x);

    var list = document.createElement('div');
    list.className = 'hemma-nc-list';
    var empty = document.createElement('div');
    empty.className = 'hemma-nc-empty';
    var emptyText = document.createElement('span');
    emptyText.textContent = _hemmaT('notify.none', 'No recent notifications');
    empty.appendChild(emptyText);

    // The column blur grows in strength toward the cards; one blur faded by opacity shows a sharp and a soft copy at once.
    var ramp = function (from, len) {
      var r = function (dir) {
        return 'linear-gradient(' + dir + ', transparent ' + from + 'px, #000 ' + (from + len) + 'px, #000 calc(100% - '
          + (from + len) + 'px), transparent calc(100% - ' + from + 'px))';
      };
      return r('to right') + ', ' + r('to bottom');
    };
    // Over a white page: a wide soft shadow, heavier below, and only a hint of blur near the card.
    var halo = function () {
      var h = document.createElement('div');
      h.className = 'hemma-nc-halo';
      var soft = document.createElement('div');
      var f = 'var(--hemma-nc-halo-blur, var(--hemma-perf-none, blur(2px)))';
      soft.style.backdropFilter = f;
      soft.style.webkitBackdropFilter = f;
      var m = ramp(0, 30);
      soft.style.webkitMaskImage = m;
      soft.style.maskImage = m;
      soft.style.webkitMaskComposite = 'source-in';
      soft.style.maskComposite = 'intersect';
      h.appendChild(soft);
      return h;
    };
    // The bell is always on screen, so on the phone the title can open over tiles; it carries its own halo like a card.
    var textHalo = function (top, bottom, dark, mid, blur) {
      var h = halo();
      h.style.top = top;
      h.style.bottom = bottom;
      var d = h.lastChild;
      d.style.webkitMaskImage = d.style.maskImage = 'radial-gradient(closest-side, #000 30%, transparent 100%)';
      d.style.webkitMaskComposite = d.style.maskComposite = '';
      d.style.backdropFilter = d.style.webkitBackdropFilter = 'var(--hemma-nc-halo-blur, var(--hemma-perf-none, blur(' + blur + 'px)))';
      d.style.background = 'var(--hemma-perf-none, radial-gradient(closest-side, rgba(0,0,0,' + dark + '), rgba(0,0,0,' + mid + ') 60%, rgba(0,0,0,0)))';
      return h;
    };
    if (mobile) {
      // The small empty line needs a faint rounded patch as well; the shared shadow layer fades out where it sits.
      var eh = textHalo('-14px', '-14px', 0.14, 0.06, 6);
      eh.style.left = '-34px';
      eh.style.right = '-34px';
      empty.insertBefore(eh, emptyText);
    }
    nc.appendChild(head);
    nc.appendChild(list);
    document.body.appendChild(scrim);
    document.body.appendChild(nc);
    _center = nc;
    var twin = !phone && document.documentElement.classList.contains('hemma-hv') && !capsuled(anchor);
    if (!twin) lift(anchor, true);

    var slots = {};
    var opened = {};
    var swiped = null;
    var clearing = false;
    var idle = null;
    var idleOut = false;
    var bump = function () {
      clearTimeout(idle);
      idle = setTimeout(function () { idleOut = true; nc._close(); }, 30000);
    };

    var frost = function (slot) {
      var h = slot.querySelector(':scope > .hemma-nc-halo');
      return h ? [].slice.call(h.children) : [];
    };
    // A stack swipes as one, so the cards behind never sit over the Clear button.
    // Clear grows out of the card's edge into the room the card leaves, joined at first, so the two never overlap.
    var clearSize = function (btn, off) {
      var room = Math.max(0, -off);
      var w = Math.max(0, room - Math.min(9, room * 0.25));
      btn.style.width = w + 'px';
      var label = btn.firstChild;
      if (label && label.style) label.style.opacity = String(Math.max(0, Math.min(1, (w - 40) / 30)));
      return w;
    };
    var riders = function (slot) {
      return frost(slot).concat([].slice.call(slot.querySelectorAll(':scope > .hemma-nc-ghost')));
    };

    var collapse = function (slot, dir) {
      if (slot._gone) return;
      slot._gone = true;
      if (swiped === slot) swiped = null;
      delete slots[slot._ukey];
      var card = slot.firstChild;
      slot.style.height = slot.offsetHeight + 'px';
      slot.style.overflow = 'visible';
      card.style.transition = 'transform 200ms ' + EASE + ', opacity 150ms ease';
      card.style.transform = 'translateX(' + (dir < 0 ? '-110%' : '40px') + ')';
      card.style.opacity = '0';
      var btn = slot.querySelector('.hemma-nc-clear');
      if (btn) { btn.style.transition = 'opacity 120ms ease'; btn.style.opacity = '0'; }
      [].concat([].slice.call(slot.querySelectorAll('.hemma-nc-ghost')), frost(slot)).forEach(function (gh) {
        gh.style.transition = card.style.transition;
        gh.style.transform = card.style.transform;
        gh.style.opacity = '0';
      });
      var x1 = slot.querySelector('.hemma-nc-close');
      if (x1) {
        x1.style.pointerEvents = 'none';
        x1.style.transition = card.style.transition;
        x1.style.transform = card.style.transform;
        x1.style.opacity = '0';
      }
      setTimeout(function () {
        slot.style.transition = 'height 200ms ' + EASE + ', margin-bottom 200ms ' + EASE;
        slot.style.height = '0px';
        slot.style.marginBottom = '0px';
      }, 110);
      setTimeout(function () { if (slot.parentNode) slot.remove(); }, 330);
    };

    var settle = function (slot, off) {
      var card = slot.firstChild;
      var btn = slot.querySelector('.hemma-nc-clear');
      var bounce = '420ms cubic-bezier(0.3, 1.35, 0.5, 1)';
      var spring = 'background-color 160ms ease, transform ' + bounce + ', opacity 220ms ease';
      card.style.transition = spring;
      btn.style.transition = 'opacity 200ms ease, width ' + bounce;
      clearSize(btn, off || 0);
      card.style.transform = off ? 'translateX(' + off + 'px)' : '';
      riders(slot).forEach(function (f) {
        f.style.transition = spring;
        f.style.transform = card.style.transform;
      });
      btn.style.opacity = off ? '1' : '0';
      btn.style.pointerEvents = off ? 'auto' : 'none';
      swiped = off ? slot : (swiped === slot ? null : swiped);
    };

    var activate = function (row) {
      nc._close();
      if (row.repair && window.hemmaOpenUpdates && window.hemmaOpenUpdates(null, row.repair)) return;
      if (row.nav) { history.pushState(null, '', row.nav); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); return; }
      if (row.opens) { openTarget(row.opens, row.entity); return; }
      if (!row.entity) return;
      showEntity(row.entity);
    };

    var makeHead = function (u) {
      var slot = document.createElement('div');
      slot.className = 'hemma-nc-slot hemma-nc-ghead-slot';
      var head1 = document.createElement('div');
      head1.className = 'hemma-nc-ghead';
      var name = document.createElement('b');
      var pills = document.createElement('span');
      pills.className = 'hemma-nc-pills';
      var less = document.createElement('button');
      less.type = 'button';
      less.className = 'hemma-nc-pill';
      // Inside the text line, so the chevron rests on the baseline as iOS's does.
      less.innerHTML = '<span><svg class="chev" viewBox="0 0 13.7 7.7" width="10" height="5.6" aria-hidden="true">'
        + '<path d="M0.8 0.8L6.85 6.9L12.9 0.8" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        + window._hemmaUI.esc(_hemmaT('notify.show_less', 'Show less')) + '</span>';
      var drop = document.createElement('button');
      drop.type = 'button';
      drop.className = 'hemma-nc-pill round';
      drop.setAttribute('aria-label', _hemmaT('notify.clear', 'Clear'));
      drop.innerHTML = X_SVG;
      pills.appendChild(less);
      pills.appendChild(drop);
      head1.appendChild(name);
      head1.appendChild(pills);
      slot.appendChild(head1);
      // The phone's header row has no card behind it, so it gets one's halo, blurred enough to quiet the badges under it.
      if (mobile) {
        var fr = halo();
        fr.lastChild.style.backdropFilter = fr.lastChild.style.webkitBackdropFilter = 'var(--hemma-perf-none, blur(10px))';
        slot.appendChild(fr);
      }
      slot._name = name;
      less.addEventListener('click', function (e) { e.stopPropagation(); fold(slot._group); });
      drop.addEventListener('click', function (e) { e.stopPropagation(); clearRows(slot._rows, false); });
      return slot;
    };

    var make = function (u) {
      if (u.head) return makeHead(u);
      var row = u.row;
      var slot = document.createElement('div');
      slot.className = 'hemma-nc-slot';
      var card = document.createElement('div');
      card.className = 'hemma-nc-card' + ((u.stack || row.opens || row.entity) ? ' tap' : '');
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'hemma-nc-close';
      close.setAttribute('aria-label', _hemmaT('notify.clear', 'Clear'));
      close.innerHTML = X_SVG;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hemma-nc-clear';
      btn.innerHTML = '<span>' + window._hemmaUI.esc(_hemmaT('notify.clear', 'Clear')) + '</span>';
      slot.appendChild(card);
      slot.appendChild(close);
      slot.appendChild(btn);
      slot.appendChild(halo());

      close.addEventListener('click', function (e) {
        e.stopPropagation();
        clearRows(slot._rows, false);
      });
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        slot._dir = -1;
        clearRows(slot._rows, false);
      });

      var g = null;
      var blockClick = 0;
      var OPEN = -94;
      card.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' || slot._gone) return;
        if (swiped && swiped !== slot) settle(swiped, 0);
        var m = /translateX\((-?[\d.]+)px\)/.exec(card.style.transform || '');
        g = { x: e.clientX, y: e.clientY, base: m ? parseFloat(m[1]) : 0, off: 0, mode: null, id: e.pointerId };
      });
      card.addEventListener('pointermove', function (e) {
        if (!g || e.pointerId !== g.id) return;
        var dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (!g.mode) {
          if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { g = null; return; }
          if (Math.abs(dx) < 8) return;
          g.mode = 'drag';
          try { card.setPointerCapture(e.pointerId); } catch (err) {}
          card.style.transition = 'none';
          btn.style.transition = 'none';
        }
        var off = g.base + dx;
        if (off > 0) off = off * 0.25;
        // Past the Clear button the card only stretches a little, so it never runs off the panel.
        else if (off < OPEN) off = OPEN - 28 * (1 - Math.exp((off - OPEN) / 80));
        g.off = off;
        card.style.transform = 'translateX(' + off + 'px)';
        riders(slot).forEach(function (f) { f.style.transition = 'none'; f.style.transform = card.style.transform; });
        btn.style.opacity = String(Math.min(1, clearSize(btn, off) / 24));
      });
      var end = function (e) {
        if (!g || e.pointerId !== g.id) return;
        var was = g;
        g = null;
        if (was.mode !== 'drag') return;
        blockClick = Date.now();
        bump();
        settle(slot, was.off < -40 ? OPEN : 0);
      };
      card.addEventListener('pointerup', end);
      card.addEventListener('pointercancel', end);
      card.addEventListener('click', function (e) {
        e.stopPropagation();
        if (Date.now() - blockClick < 400) return;
        if (swiped) { settle(swiped, 0); return; }
        if (slot._stack) { spread(slot._stack); return; }
        // Opening a notification clears it.
        var rows = slot._rows;
        activate(slot._row);
        if (rows && rows.length) clearRows(rows, false);
      });
      return slot;
    };

    var paintSlot = function (slot, u) {
      slot._ukey = u.key;
      slot._group = u.group;
      slot._rows = u.rows;
      if (u.head) {
        var n = groupName(u.rows);
        if (slot._name.textContent !== n) slot._name.textContent = n;
        return;
      }
      var row = u.row;
      var count = u.stack ? u.rows.length : 0;
      var fresh = row.when > mark;
      var key = row.label + '|' + (row.sub || '') + '|' + ago(row.when) + '|' + fresh + '|' + (row.image || row.icon)
        + '|' + count + '|' + !!row.urgent;
      slot._row = row;
      slot._stack = u.stack || null;
      var depth = count > 2 ? 2 : count > 1 ? 1 : 0;
      if (slot._depth !== depth) {
        slot._depth = depth;
        slot.classList.toggle('stack', depth > 0);
        slot.classList.toggle('deep', depth > 1);
        [].forEach.call(slot.querySelectorAll('.hemma-nc-ghost'), function (gh) { gh.remove(); });
        for (var d = depth; d > 0; d--) {
          var gh = document.createElement('div');
          gh.className = 'hemma-nc-ghost' + (d > 1 ? ' far' : '');
          gh.style.transform = slot.firstChild.style.transform;
          slot.appendChild(gh);
        }
      }
      if (slot._key === key) return;
      slot._key = key;
      slot.firstChild.innerHTML = cardHtml(row, fresh, count);
    };

    var units = function () {
      var order = [];
      var by = {};
      _rows.forEach(function (row) {
        var g = groupOf(row);
        if (!by[g]) { by[g] = []; order.push(g); }
        by[g].push(row);
      });
      var out = [];
      order.forEach(function (g) {
        var rows = by[g];
        if (rows.length < 2) {
          delete opened[g];
          out.push({ key: rows[0].id, row: rows[0], rows: rows });
        } else if (opened[g]) {
          out.push({ key: 'head:' + g, head: true, group: g, rows: rows });
          rows.forEach(function (row, i) { out.push({ key: row.id, row: row, rows: [row], group: g, index: i }); });
        } else {
          out.push({ key: 'stack:' + g, row: rows[0], rows: rows, stack: g, group: g });
        }
      });
      return out;
    };

    nc._sync = function (first, quiet) {
      if (clearing) return;
      var all = units();
      var want = {};
      all.forEach(function (u) { want[u.key] = 1; });
      Object.keys(slots).forEach(function (k) {
        if (!want[k]) collapse(slots[k], slots[k]._dir || 1);
      });
      var ref = list.firstChild;
      all.forEach(function (u) {
        var slot = slots[u.key];
        if (!slot) {
          slot = slots[u.key] = make(u);
          if (!first && !quiet) slot.classList.add('fresh-in');
        }
        slot._index = u.index || 0;
        paintSlot(slot, u);
        while (ref && ref._gone) ref = ref.nextSibling;
        if (slot !== ref) list.insertBefore(slot, ref);
        else ref = ref.nextSibling;
      });
      var none = !_rows.length;
      // Cleared down to nothing, it closes; the empty line is only for opening with nothing there.
      if (!none) nc._had = true;
      if (!none && nc._yield) { var later = nc._yield; nc._yield = null; later(); }
      if (none && nc._had) {
        var leaving = [].some.call(list.children, function (el) { return el._gone; });
        setTimeout(function () { if (_center === nc && !_rows.length) nc._close(); }, leaving ? 220 : 0);
        taper();
        return;
      }
      head.style.display = none ? 'none' : '';
      if (none && !empty.parentNode) {
        setTimeout(function () {
          if (_center === nc && !_rows.length && !empty.parentNode) list.appendChild(empty);
        }, (first || !list.querySelector('.hemma-nc-slot')) ? 0 : 380);
      } else if (!none && empty.parentNode) {
        empty.remove();
      }
      taper();
    };

    // Children move, never the slot: an animated ancestor blanks the glass's blur.
    var SPRING = (function () {
      var zeta = 0.78;
      var w = 2 * Math.PI / 0.4;
      var a = zeta * w;
      var wd = w * Math.sqrt(1 - zeta * zeta);
      var dur = Math.log(1000) / a;
      var pts = [];
      for (var i = 0; i <= 48; i++) {
        var t = dur * i / 48;
        pts.push((1 - Math.exp(-a * t) * (Math.cos(wd * t) + (a / wd) * Math.sin(wd * t))).toFixed(4));
      }
      pts[48] = '1';
      var ok = window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)');
      return { ease: ok ? 'linear(' + pts.join(', ') + ')' : 'cubic-bezier(0.34,1.36,0.64,1)', ms: Math.round(dur * 1000) };
    })();
    var drift = function (slot, frames, opts) {
      [].forEach.call(slot.children, function (el) {
        if (!el.animate) return;
        // The swipe Clear and the hover ✕ only travel with the card; animating their opacity shows them.
        if (el.classList.contains('hemma-nc-halo')) {
          [].forEach.call(el.children, function (f) { f.animate(frames, opts); });
          return;
        }
        if (el.classList.contains('hemma-nc-ghead')) {
          [].forEach.call(el.querySelectorAll(':scope > b, .hemma-nc-pill'), function (f) { f.animate(frames, opts); });
          return;
        }
        if (el.classList.contains('hemma-nc-clear') || el.classList.contains('hemma-nc-close')) {
          if (!frames[0].transform) return;
          el.animate(frames.map(function (f) { return { transform: f.transform }; }), opts);
          return;
        }
        el.animate(frames, opts);
      });
    };
    var flip = function (change, enter) {
      var before = new Map();
      [].forEach.call(list.children, function (el) { if (!el._gone) before.set(el, el.getBoundingClientRect().top); });
      change();
      [].forEach.call(list.children, function (el) {
        if (el._gone || !el.classList.contains('hemma-nc-slot')) return;
        var top = el.getBoundingClientRect().top;
        if (before.has(el)) {
          var dy = before.get(el) - top;
          if (Math.abs(dy) > 0.5) drift(el, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: SPRING.ms, easing: SPRING.ease });
        } else if (enter) {
          enter(el, top);
        }
      });
    };
    var layer = function (slot, i) {
      var card = slot.firstChild;
      card.style.zIndex = String(10 - Math.min(i, 8));
      clearTimeout(card._zt);
      card._zt = setTimeout(function () { card.style.zIndex = ''; }, 800);
    };
    var drop = function (slot) {
      slot._gone = true;
      delete slots[slot._ukey];
      if (swiped === slot) swiped = null;
      slot.remove();
    };

    var spread = function (g) {
      var stack = slots['stack:' + g];
      if (!stack) return;
      settle2(SPRING.ms + 160);
      var from = stack.getBoundingClientRect().top;
      flip(function () {
        drop(stack);
        opened[g] = true;
        nc._sync(false, true);
      }, function (el, top) {
        if (el.classList.contains('hemma-nc-ghead-slot')) {
          drift(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 120, easing: 'ease', fill: 'backwards' });
          return;
        }
        var i = el._index || 0;
        layer(el, i);
        drift(el, [
          { transform: 'translateY(' + (from - top) + 'px) scale(' + (i ? 0.94 : 1) + ')', opacity: i ? 0 : 1 },
          { transform: 'none', opacity: 1 },
        ], { duration: SPRING.ms, delay: Math.min(i, 4) * 25, easing: SPRING.ease, fill: 'backwards' });
      });
    };

    var fold = function (g) {
      var group = [].filter.call(list.children, function (el) { return !el._gone && el._group === g && !el._stack; });
      var cards = group.filter(function (el) { return !el.classList.contains('hemma-nc-ghead-slot'); });
      if (!cards.length) return;
      var lead = cards[0];
      var leadTop = lead.getBoundingClientRect().top;
      // A positioned scroller would make WebKit blur only what is inside it, so these anchor to the panel.
      var box = nc.getBoundingClientRect();
      var spots = group.filter(function (el) { return el !== lead; }).map(function (el) {
        var b = el.getBoundingClientRect();
        return { el: el, top: b.top - box.top, left: b.left - box.left, width: b.width };
      });
      var landed = leadTop;
      settle2(SPRING.ms + 60);
      flip(function () {
        drop(lead);
        spots.forEach(function (p) {
          var el = p.el;
          el._gone = true;
          delete slots[el._ukey];
          if (swiped === el) swiped = null;
          el.style.position = 'absolute';
          el.style.top = p.top + 'px';
          el.style.left = p.left + 'px';
          el.style.width = p.width + 'px';
          el.style.margin = '0';
          el.style.pointerEvents = 'none';
        });
        delete opened[g];
        nc._sync(false, true);
      }, function (el, top) {
        landed = top;
        layer(el, 0);
        drift(el, [{ transform: 'translateY(' + (leadTop - top) + 'px)' }, { transform: 'none' }],
          { duration: SPRING.ms, easing: SPRING.ease });
      });
      spots.forEach(function (p, n) {
        var el = p.el;
        if (el.classList.contains('hemma-nc-ghead-slot')) {
          drift(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease', fill: 'forwards' });
        } else {
          layer(el, n + 1);
          drift(el, [
            { transform: 'none', opacity: 1 },
            { transform: 'translateY(' + (landed - el.getBoundingClientRect().top) + 'px) scale(0.94)', opacity: 0 },
          ], { duration: SPRING.ms, easing: SPRING.ease, fill: 'forwards' });
        }
        setTimeout(function () { if (el.parentNode) el.remove(); }, SPRING.ms + 40);
      });
    };

    var label = x.querySelector('span');
    var expand = function (on) {
      // The label's own width, not a generous cap, or the morph spends most of its time on nothing.
      label.style.maxWidth = on ? label.scrollWidth + 'px' : '';
      x.classList.toggle('open', !!on);
      clearTimeout(x._t);
      if (on) x._t = setTimeout(function () { expand(false); }, 3000);
    };
    x.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') expand(true); });
    x.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') expand(false); });
    x.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!x.classList.contains('open')) { expand(true); return; }
      if (clearing) return;
      clearing = true;
      clearTimeout(x._t);
      var all = _rows.slice();
      var live = [].slice.call(list.querySelectorAll('.hemma-nc-slot'));
      var DUR = 480, STEP = 40, OUT = 'cubic-bezier(0.4,0,0.2,1)';
      var fadeX = x.animate ? x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: OUT, fill: 'forwards' }) : null;
      var headOut = [title].concat([].slice.call(head.querySelectorAll('.hemma-nc-halo > div'))).filter(function (el) { return el.animate; })
        .map(function (el) { return el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: away }], { duration: DUR, easing: OUT, fill: 'forwards' }); });
      // The header and weather come back as the cards go, one cross-fade instead of waiting for the panel to close.
      var back = yielded.splice(0);
      back.forEach(function (y) {
        if (y.glass) { y.glass.undo(); y.glass = null; return; }
        y.anim.cancel();
        y.anim = y.el.animate(y.dim ? y.dim.slice().reverse() : [{ opacity: 0 }, { opacity: 1 }], { duration: DUR, easing: OUT });
      });
      live.forEach(function (slot, i) {
        slot._gone = true;
        delete slots[slot._ukey];
        var cx = slot.querySelector('.hemma-nc-close');
        if (cx) cx.style.opacity = '0';
        drift(slot, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(56px)' }],
          { duration: DUR, delay: Math.min(i, 8) * STEP, easing: OUT, fill: 'forwards' });
      });
      setTimeout(function () {
        live.forEach(function (slot) { slot.remove(); });
        clearing = false;
        expand(false);
        clearRows(all, true);
        if (_rows.length) {
          if (fadeX) fadeX.cancel();
          headOut.forEach(function (an) { an.cancel(); });
          back.forEach(function (y) {
            if ('glass' in y) y.glass = window.hemmaGlassDim(y.el, 240, 'ease');
            else { y.anim.cancel(); y.anim = y.el.animate(y.dim || [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease', fill: 'forwards' }); }
            yielded.push(y);
          });
        }
      }, DUR + Math.min(Math.max(live.length - 1, 0), 8) * STEP);
    });

    var TAPER = 100;
    var tapering = 0;
    var settling = 0;
    var settle2 = function (ms) {
      settling++;
      setTimeout(function () { settling--; taper(); }, ms);
    };

    function taper() {
      if (settling) return;
      var lb = list.getBoundingClientRect();
      var edge = Math.min(lb.bottom, window.innerHeight) - 8;
      var left = list.scrollHeight - list.clientHeight - list.scrollTop;
      var room = Math.max(0, Math.min(1, left / TAPER));
      [].forEach.call(list.children, function (slot) {
        if (slot._gone || !slot.classList.contains('hemma-nc-slot') || slot.classList.contains('hemma-nc-ghead-slot')) return;
        var card = slot.firstChild;
        var b = card.getBoundingClientRect();
        var t = room * Math.max(0, Math.min(1, (b.bottom - (edge - TAPER)) / TAPER));
        var op = t ? (1 - 0.85 * t).toFixed(3) : '';
        var sc = t ? (1 - 0.07 * t).toFixed(4) : '';
        if (card.style.opacity !== op && swiped !== slot) card.style.opacity = op;
        if (card.style.scale !== sc) { card.style.scale = sc; card.style.transformOrigin = '50% 0'; }
        [].concat([].slice.call(slot.querySelectorAll('.hemma-nc-ghost')), frost(slot)).forEach(function (gh) { gh.style.opacity = op; });
      });
    }
    list.addEventListener('scroll', function () {
      if (tapering) return;
      tapering = requestAnimationFrame(function () { tapering = 0; taper(); });
    }, { passive: true });

    nc.addEventListener('click', function () { if (swiped) settle(swiped, 0); });
    nc.addEventListener('pointerdown', bump, true);
    nc.addEventListener('wheel', bump, { passive: true, capture: true });
    scrim.addEventListener('click', function (e) { e.stopPropagation(); nc._close(); });
    empty.style.cursor = 'pointer';
    nc.addEventListener('click', function (e) {
      if (list.querySelector('.hemma-nc-card') || swiped) return;
      if (e.composedPath().some(function (n) { return n.tagName === 'BUTTON' || (n.classList && n.classList.contains('hemma-nc-card')); })) return;
      e.stopPropagation(); nc._close();
    });

    // A scroller clips, so the shadows live outside it and copy each card's place and fade every frame.
    var shades = document.createElement('div');
    shades.className = 'hemma-nc-shades';
    var shadeOf = new Map();
    var shadeRaf = 0;
    var mirror = function () {
      shadeRaf = requestAnimationFrame(mirror);
      var sb = shades.getBoundingClientRect();
      var lb = list.getBoundingClientRect();
      var seen = new Set();
      [].forEach.call(list.children, function (slot) {
        if (mobile && slot.classList.contains('hemma-nc-ghead-slot') && !slot._gone) {
          var gb = slot.firstChild.getBoundingClientRect();
          var gs = shadeOf.get(slot);
          if (!gs) { gs = shades.appendChild(document.createElement('div')); gs.className = 'text'; shadeOf.set(slot, gs); }
          seen.add(slot);
          var gcss = 'left:' + (gb.left - sb.left - 16) + 'px;top:' + (gb.top - sb.top - 6) + 'px;width:' + (gb.width + 32) + 'px;height:' + (gb.height + 12)
            + 'px;opacity:' + Number(getComputedStyle(slot.firstChild).opacity).toFixed(3);
          if (gs._css !== gcss) { gs._css = gcss; gs.style.cssText = gcss; }
          return;
        }
        if (!slot.classList.contains('hemma-nc-slot') || slot.classList.contains('hemma-nc-ghead-slot')) return;
        var card = slot.firstChild;
        var b = card.getBoundingClientRect();
        var extra = 0;
        var sh = shadeOf.get(slot);
        if (!sh) { sh = shades.appendChild(document.createElement('div')); shadeOf.set(slot, sh); }
        seen.add(slot);
        var shown = Math.max(0, Math.min(b.bottom, lb.bottom) - Math.max(b.top, lb.top)) / Math.max(1, b.height);
        var op = (Number(getComputedStyle(card).opacity) * shown).toFixed(3);
        var css = 'left:' + (b.left - sb.left) + 'px;top:' + (b.top - sb.top) + 'px;width:' + b.width + 'px;height:' + (b.height + extra) + 'px;opacity:' + op;
        if (sh._css !== css) { sh._css = css; sh.style.cssText = css; }
      });
      if (!mobile && empty.isConnected) {
        var eb = empty.getBoundingClientRect();
        var es = shadeOf.get(empty);
        if (!es) { es = shades.appendChild(document.createElement('div')); es.className = 'text'; shadeOf.set(empty, es); }
        seen.add(empty);
        var ecss = 'left:' + (eb.left - sb.left - 24) + 'px;top:' + (eb.top - sb.top - 14) + 'px;width:' + (eb.width + 48) + 'px;height:' + (eb.height + 28)
          + 'px;opacity:' + Number(getComputedStyle(emptyText).opacity).toFixed(3);
        if (es._css !== ecss) { es._css = ecss; es.style.cssText = ecss; }
      }
      shadeOf.forEach(function (sh, slot) {
        if (seen.has(slot)) return;
        sh.remove();
        shadeOf.delete(slot);
      });
    };
    nc.insertBefore(shades, nc.firstChild);
    mirror();
    nc._sync(true);
    bump();
    // Each glass piece moves on its own: an animated ancestor leaves their blur blank until it settles.
    var pieces = function () {
      var clears = [].slice.call(list.querySelectorAll('.hemma-nc-clear')).filter(function (el) { return Number(getComputedStyle(el).opacity) > 0.05; });
      return [title, x, emptyText].concat(clears, [].slice.call(head.querySelectorAll('.hemma-nc-halo > div')), [].slice.call(list.querySelectorAll('.hemma-nc-card, .hemma-nc-ghost, .hemma-nc-ghead, .hemma-nc-halo > div')));
    };
    var away = phone ? 'translateY(-14px)' : 'translateX(28px)';
    pieces().forEach(function (el) {
      if (!el.animate) return;
      el.animate([{ opacity: 0, transform: away }, { opacity: 1, transform: 'none' }],
        { duration: 420, easing: EASE, fill: 'backwards' });
    });
    requestAnimationFrame(function () { scrim.classList.add('on'); });

    var yielded = [];
    var box = nc.getBoundingClientRect();
    if (!phone) {
      var ar = anchor.getBoundingClientRect(), mid = ar.top + ar.height / 2, hole = { l: ar.left, t: ar.top, r: ar.right, b: ar.bottom }, holes = [];
      var grow = function (q) { if (!q || !q.width || q.width > 300 || q.height > 70 || Math.abs(q.top + q.height / 2 - mid) > 8 || q.left < window.innerWidth / 2) return; holes.push(q); hole.l = Math.min(hole.l, q.left); hole.t = Math.min(hole.t, q.top); hole.r = Math.max(hole.r, q.right); hole.b = Math.max(hole.b, q.bottom); };
      (function walk(root, depth) {
        if (!root || depth > 3 || !root.querySelectorAll) return;
        root.querySelectorAll('button-card, #chrome_pill, #np_head').forEach(function (e) {
          var wv = e.shadowRoot && e.shadowRoot.querySelector('.np-head-wave');
          if (!wv || parseFloat(getComputedStyle(wv).opacity) > 0.05) grow(e.getBoundingClientRect()); if (e.shadowRoot && depth < 3) walk(e.shadowRoot, depth + 1); });
      })(anchor.getRootNode(), 0);
      // The tablet's buttons share one capsule, so one capsule-shaped hole; the Mac's are separate circles, each its own.
      var cuts = [];
      if (capsuled(anchor)) {
        // The capsule is wider and taller than the buttons in it; the hole takes its full shape so its rim never blurs.
        var capEl = anchor.parentElement && anchor.parentElement.classList.contains('cat-chrome') ? anchor.parentElement : null, cq = capEl && capEl.getBoundingClientRect();
        var ins = document.documentElement.classList.contains('hemma-hv') ? 0.5 : 0;
        if (cq && cq.width) cuts.push({ l: cq.left + ins, t: cq.top + ins, r: cq.right - ins, b: cq.bottom - ins, exact: true });
        else { var pad = Math.max(0, (44 - (hole.b - hole.t)) / 2); cuts.push({ l: hole.l - pad, t: hole.t - pad, r: hole.r + pad, b: hole.b + pad }); }
      }
      else {
        var cr = (anchor.shadowRoot && anchor.shadowRoot.querySelector('ha-card') || anchor).getBoundingClientRect();
        holes.forEach(function (q) {
          var mine = Math.abs(q.left - ar.left) < 2 && Math.abs(q.width - ar.width) < 2;
          if (twin && mine) return;
          var d = Math.min(q.width, q.height), x = q.left + q.width / 2, y = q.top + q.height / 2;
          if (mine) { d = Math.min(cr.width, cr.height); x = cr.left + cr.width / 2; y = cr.top + cr.height / 2; }
          cuts.push({ l: x - d / 2, t: y - d / 2, r: x + d / 2, b: y + d / 2 });
        });
      }
      var nbar0 = document.querySelector('hemma-nav-bar'), tabs = nbar0 && nbar0.shadowRoot && nbar0.shadowRoot.querySelector('.bar'), tq = tabs && tabs.getBoundingClientRect();
      if (tq && tq.width && tq.height) cuts.push({ l: tq.left, t: tq.top, r: tq.right, b: tq.bottom, exact: true });
      var hsvg = cuts.map(function (c) { var m = c.exact ? 0 : 2, w2 = c.exact ? +(c.r - c.l).toFixed(2) : Math.ceil(c.r - c.l) + 4, h2 = c.exact ? +(c.b - c.t).toFixed(2) : Math.ceil(c.b - c.t) + 4; return { x: c.exact ? +c.l.toFixed(2) : Math.floor(c.l) - m, y: c.exact ? +c.t.toFixed(2) : Math.floor(c.t) - m, w: w2, h: h2, u: 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w2 + '" height="' + h2 + '"><rect width="' + w2 + '" height="' + h2 + '" rx="' + h2 / 2 + '"/></svg>') + '")' }; });
      var cut = function (i, m) {
        var st = i.style;
        st.webkitMaskImage = st.maskImage = [m || 'linear-gradient(#000 0 0)'].concat(hsvg.map(function (h) { return h.u; })).join(', ');
        st.webkitMaskSize = st.maskSize = ['100% 100%'].concat(hsvg.map(function (h) { return h.w + 'px ' + h.h + 'px'; })).join(', ');
        st.webkitMaskPosition = st.maskPosition = ['0 0'].concat(hsvg.map(function (h) { return h.x + 'px ' + h.y + 'px'; })).join(', ');
        st.webkitMaskRepeat = st.maskRepeat = 'no-repeat';
        st.webkitMaskComposite = hsvg.length ? ['source-out'].concat(hsvg.slice(1).map(function () { return 'source-over'; })).join(', ') : 'source-over';
        st.maskComposite = hsvg.length ? ['subtract'].concat(hsvg.slice(1).map(function () { return 'add'; })).join(', ') : 'add';
      };
      var fall = function (a, b) {
        var k = [0, 0.03, 0.12, 0.25, 0.5, 0.75, 0.88, 0.97, 1], n = k.length - 1;
        return 'radial-gradient(circle at ' + cx + 'px ' + cy + 'px, ' + k.map(function (v, j) { return 'rgba(0,0,0,' + (1 - v).toFixed(2) + ') ' + Math.round(a + (b - a) * j / n) + 'px'; }).join(', ') + ')';
      };
      if (!list.querySelector('.hemma-nc-slot, .hemma-nc-card') && !empty.parentNode) list.appendChild(empty);
      var lone = empty.parentNode && !list.querySelector('.hemma-nc-card') && emptyText.getClientRects().length ? emptyText.getBoundingClientRect() : null, gb = lone || box;
      var cx = Math.round(gb.left + gb.width / 2), cy = Math.round(gb.top + Math.min(gb.height, 320) / 2), r0 = Math.round(Math.max(gb.width, Math.min(gb.height, 320)) / 2);
      // Each step fades out only where the next lighter one is fully on, so the page never shows sharp and blurred at once.
      var k = lone ? 0.5 : 1, steps = [[1.5, 120, 220], [3, 80, 170], [6, 40, 120], [12, 0, 80], [20, -40, 40]].map(function (L) { return [L[0], r0 + L[1] * k, r0 + L[2] * k]; });
      var nbar = document.querySelector('hemma-nav-bar');
      // Minimal blurs as Glass does, behind each card (its halo), and needs no page-wide layer.
      if (!document.documentElement.classList.contains('hemma-hv')) steps.forEach(function (L) {
        var i = document.createElement('i');
        i.style.setProperty('--b', L[0] + 'px');
        cut(i, fall(L[1], L[2]));
        scrim.appendChild(i);
      });
      var batt = !document.documentElement.classList.contains('hemma-hv') && nbar && nbar.shadowRoot && nbar.shadowRoot.querySelector('.cat-batt'), bq = batt && batt.getBoundingClientRect();
      if (bq && bq.width && batt.innerHTML) {
        var bc = document.createElement('b');
        bc.style.cssText = 'position:fixed;left:' + bq.left + 'px;top:' + bq.top + 'px;width:' + bq.width + 'px;height:' + bq.height + 'px;display:flex;align-items:center;pointer-events:none;';
        bc.style.setProperty('--o', getComputedStyle(batt).opacity);
        bc.className = 'bt';
        bc.innerHTML = batt.innerHTML;
        scrim.appendChild(bc);
        batt.style.visibility = 'hidden';
        scrim._batt = batt;
      }
      // The open bell is drawn over the blur, so the blur never spreads its white across the toolbar.
      var bimg = twin && anchor.shadowRoot && anchor.shadowRoot.querySelector('img.hemma-bell');
      if (bimg) {
        var hc = anchor.shadowRoot.querySelector('ha-card') || anchor, br = hc.getBoundingClientRect(), ir = bimg.getBoundingClientRect();
        var bb = document.createElement('b');
        bb.style.cssText = 'position:fixed;left:' + br.left + 'px;top:' + br.top + 'px;width:' + br.width + 'px;height:' + br.height + 'px;border-radius:50%;background:#fff;display:grid;place-items:center;';
        var bi = document.createElement('img');
        bi.src = bimg.currentSrc || bimg.src;
        bi.style.cssText = 'width:' + ir.width + 'px;height:' + ir.height + 'px;filter:brightness(0);display:block;';
        bb.appendChild(bi);
        scrim.appendChild(bb);
        var cnt = anchor.shadowRoot.querySelector('.hemma-bell-count');
        if (cnt && cnt.getClientRects().length && cnt.textContent.trim()) {
          // A white badge (Minimal's) would vanish into the white bell, so it turns dark there.
          var cq = cnt.getBoundingClientRect(), cs = getComputedStyle(cnt), pale = /255, 255, 255/.test(cs.backgroundColor);
          var bn = document.createElement('b');
          bn.textContent = cnt.textContent.trim();
          bn.style.cssText = 'position:fixed;left:' + cq.left + 'px;top:' + cq.top + 'px;width:' + cq.width + 'px;height:' + cq.height + 'px;box-sizing:border-box;display:grid;place-items:center;'
            + 'border-radius:' + cs.borderRadius + ';font:' + cs.font + ';letter-spacing:' + cs.letterSpacing + ';font-variant-numeric:tabular-nums;'
            + 'background:' + (pale ? '#1c1c1e' : cs.backgroundColor) + ';color:' + (pale ? '#fff' : cs.color) + ';';
          scrim.appendChild(bn);
        }
      }
    }
    // The phone's header card holds the title as well as the weather: the weather always steps aside, the title only for cards.
    // The blur behind the panel covers the weather now, so nothing steps aside for it.
    var yieldTo = function () {};
    var yieldAll = function (whole) {
      var each = function (c) { yieldTo(c, whole); };
      var bar = document.querySelector('hemma-nav-bar');
      [bar && bar.shadowRoot, anchor && anchor.getRootNode && anchor.getRootNode()].forEach(function (root) {
        if (root && root.querySelectorAll) root.querySelectorAll('button-card').forEach(each);
      });
      // The phone's header card sits in the view, out of the bell's reach.
      if (phone) {
        (function walk(root, depth) {
          if (!root || depth > 12 || !root.querySelectorAll) return;
          root.querySelectorAll('*').forEach(function (el) {
            if (el.tagName === 'BUTTON-CARD') each(el);
            if (el.shadowRoot) walk(el.shadowRoot, depth + 1);
          });
        })(document, 0);
      }
    };
    yieldAll(false);
    // Now Playing is the one card that reaches under the panel; it steps back behind it rather than staying sharp.
    if (!phone && anchor && anchor.getRootNode && !(anchor.getRootNode().host && anchor.getRootNode().host.tagName === 'HEMMA-NATIVE-LAYER')) {
      var nb = nc.getBoundingClientRect();
      [].forEach.call(anchor.getRootNode().querySelectorAll('#now_playing'), function (np) {
        var bc = np.querySelector('button-card'), el = (bc && bc.shadowRoot && bc.shadowRoot.querySelector('#np_main')) || np;
        var q = el.getBoundingClientRect();
        if (!q.width || q.bottom < nb.top || q.top > nb.bottom || q.right < nb.left || q.left > nb.right) return;
        yielded.push({ el: el, glass: window.hemmaGlassDim(el, 320, EASE) });
      });
    }
    var seat = function (n) {
      var e = nc.querySelector('.hemma-nc-empty'), w = nc._wxRow;
      if (!w || !w.height || w.top < nc.getBoundingClientRect().top - 4) return;
      if (!e || !e.getBoundingClientRect().height) { if (n < 20) requestAnimationFrame(function () { seat(n + 1); }); return; }
      e.style.translate = '';
      var q = e.getBoundingClientRect();
      e.style.translate = '0 ' + Math.round(w.top + w.height / 2 - (q.top + q.height / 2)) + 'px';
    };
    requestAnimationFrame(function () { seat(0); });
    if (_rows.length) yieldAll(true); else nc._yield = function () { yieldAll(true); };

    var width = window.innerWidth;
    var onKey = function (e) { if (e.key === 'Escape') nc._close(); };
    var onResize = function () { if (window.innerWidth !== width) nc._close(); };
    // Like a popover, scrolling anywhere else closes it; the dashboard would otherwise slide under cards meant to float over it.
    var outside = function (e) { return (e.composedPath ? e.composedPath() : []).indexOf(nc) < 0; };
    var touch0 = null;
    var onTouchStart = function (e) {
      var p = e.touches && e.touches[0];
      touch0 = p && outside(e) ? { x: p.clientX, y: p.clientY } : null;
    };
    var onTouchMove = function (e) {
      var p = touch0 && e.touches && e.touches[0];
      if (p && (Math.abs(p.clientY - touch0.y) > 8 || Math.abs(p.clientX - touch0.x) > 8)) { touch0 = null; nc._close(); }
    };
    var onWheel = function (e) { if (outside(e)) nc._close(); };

    nc._close = function () {
      setTimeout(function () { cancelAnimationFrame(shadeRaf); }, 460);
      if (_center !== nc) return;
      _center = null;
      scrim.style.pointerEvents = 'none';
      nc.style.pointerEvents = 'none';
      try {
      clearTimeout(idle);
      clearTimeout(x._t);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchmove', onTouchMove, true);
      window.removeEventListener('wheel', onWheel, true);
      lift(anchor, false);
      if (!idleOut) seal();
      scrim.classList.remove('on');
      nc.style.pointerEvents = 'none';
      document.documentElement.classList.remove('hemma-nc-open');
      if (ncBar) ncBar.classList.remove('nc-open');
      yielded.forEach(function (y) {
        if ('glass' in y) { if (y.glass) y.glass.undo(); return; }
        y.anim.reverse();
        y.anim.onfinish = function () { y.anim.cancel(); };
      });
      pieces().forEach(function (el) {
        if (!el.animate) { el.style.opacity = '0'; return; }
        el.animate([{ opacity: getComputedStyle(el).opacity, transform: 'none' }, { opacity: 0, transform: away }],
          { duration: 260, easing: 'ease-in', fill: 'forwards' });
      });
      } finally {
        setTimeout(function () {
          if (scrim._batt) scrim._batt.style.visibility = '';
          if (scrim.parentNode) scrim.remove();
          if (nc.parentNode) nc.remove();
        }, 440);
      }
    };

    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
    window.addEventListener('touchmove', onTouchMove, { capture: true, passive: true });
    window.addEventListener('wheel', onWheel, { capture: true, passive: true });
  }

  function open(anchor) {
    if (_center) { _center._close(); return; }
    var pop = window.hemmaPopup && window.hemmaPopup.element;
    if (pop && pop.hasAttribute('open')) { window.hemmaPopup.close(); return; }

    var show = function () { openCenter(anchor); };
    // Opening waits on the network only the very first time.
    if (_all.length) { show(); collect(); } else { collect().then(show); }
  }

  // The categories a dashboard can switch off, as the panel writes them.
  var TYPES = ['safety', 'tamper', 'air', 'locks', 'alarm', 'doorbell', 'doors', 'people', 'people_mine',
    'vacuum', 'appliances', 'plants', 'battery', 'updates', 'restart', 'plex'];

  function configureFrom(V) {
    V = V || {};
    var types = {};
    TYPES.forEach(function (k) {
      if (V['notify_' + k] === false) types[k] = false;
    });

    var list = Array.isArray(V.notification_appliances) ? V.notification_appliances : [];
    var timers = (V.notification_appliance_timers
      && typeof V.notification_appliance_timers === 'object')
      ? V.notification_appliance_timers : {};

    var num = function (x) {
      if (x === null || x === undefined || x === '') return undefined;
      var n = Number(x);
      return isFinite(n) ? n : undefined;
    };

    return configure({
      types: types,
      appliances: list.filter(Boolean).map(function (e) {
        return { entity: e, remaining: timers[e] || undefined };
      }),
      battery: num(V.notification_battery_threshold),
      battery_hold: num(V.notification_battery_hold_minutes),
      open_minutes: num(V.notification_open_minutes),
      co2: num(V.notification_co2_ppm),
      read_entity: V.notification_read_entity || null,
    });
  }

  if (window._hemmaNotifyCfg) {
    try { configureFrom(window._hemmaNotifyCfg); } catch (e) {}
  }

  window._hemmaNotify = {
    open: open,
    close: function () { if (_center) _center._close(); },
    clearAll: function () { clearRows(_rows.slice(), true); },
    clear: function (list) { clearRows(list || [], false); },
    refresh: collect,
    hazardPreview: function (snap) { HAZ = { open: (snap && snap.open) || {}, ended: (snap && snap.ended) || [] }; return collect(); },
    configure: configure,
    configureFrom: configureFrom,
    markAll: seal,
    get count() { return unread(); },
    get rows() { return _rows.slice(); },
    clearedAt: function (id) { return _cleared.ids[id] || 0; },
    setCleared: function (id, at) { clearRows([{ id: id, when: at }], false); },
    // What a tap on the row does in the notification center, for places that list the same rows (the screensaver).
    activate: function (row) {
      if (!row) return;
      if (_center) _center._close();
      if (row.repair && window.hemmaOpenUpdates && window.hemmaOpenUpdates(null, row.repair)) return;
      if (row.nav) { history.pushState(null, '', row.nav); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); return; }
      if (row.opens) { openTarget(row.opens, row.entity); return; }
      if (!row.entity) return;
      showEntity(row.entity);
    },
  };

  function boot() {
    var tick = function () { if (!document.hidden) collect(); };
    var wait = setInterval(function () {
      if (!hassOf()) return;
      clearInterval(wait);
      subscribeCleared();
      tick();
      setInterval(tick, POLL_MS);
      // A new bell arrives with every view change and starts out empty.
      window.addEventListener('location-changed', function () {
        _bells = [];
        setTimeout(announce, 120);
      }, true);
      setInterval(announce, 2000);
    }, 400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// HACS serves button-card cached, so some cards render before this file runs.
(function () {
  var waiting = window._hemmaCoreWaiters;
  window._hemmaCoreWaiters = null;
  // Retained so a sibling resource landing after this flush can re-kick them.
  window._hemmaKicked = waiting;
  if (!waiting || typeof window.hemmaKick !== 'function') return;
  setTimeout(function () {
    waiting.forEach(function (el) { window.hemmaKick(el); });
  }, 0);
})();

// Minimal's badge look is applied as each badge card renders, so a colored badge is never drawn first.
(function () {
  if (window._hemmaHvBadgeCss) return;
  window._hemmaHvBadgeCss = ''
    + 'ha-card #img-cell::before,ha-card .img-cell::before{-webkit-mask-size:contain!important;mask-size:contain!important;-webkit-mask-position:center!important;mask-position:center!important;background-color:var(--hv-bi-ink,#1c1c1e)!important;inset:var(--hv-bi-in-o,10%)!important;scale:var(--hv-bi-s,1);}'
    + 'ha-card #img-cell #icon,ha-card #img-cell ha-icon,ha-card #img-cell ha-state-icon{color:var(--hv-bi-ink,#1c1c1e)!important;--icon-primary-color:var(--hv-bi-ink,#1c1c1e)!important;--state-icon-color:var(--hv-bi-ink,#1c1c1e)!important;--state-climate-active-color:var(--hv-bi-ink,#1c1c1e)!important;--state-active-color:var(--hv-bi-ink,#1c1c1e)!important;transform:scale(.85);}'
    + 'ha-card{--hv-bi-inset:max(3px,calc((var(--hv-bi-pill,46px) - var(--hv-bi-size,40px)) / 2));padding-left:var(--hv-bi-inset)!important;left:calc(-1 * var(--hv-bi-inset))!important;}'
    + ':host([hvhome]) #img-cell,:host([hvhome]) .img-cell{background:transparent!important;overflow:visible!important;width:var(--hv-bi-size,40px)!important;height:var(--hv-bi-size,40px)!important;}'
    + ':host([hvhome]) ha-card #img-cell::before,:host([hvhome]) ha-card .img-cell::before{inset:var(--hv-bi-in-h,24%)!important;}'
    + '#container{column-gap:8px!important;}'
    + ':host([hvhome]) ha-card #img-cell #icon,:host([hvhome]) ha-card #img-cell ha-icon,:host([hvhome]) ha-card #img-cell ha-state-icon{transform:scale(.8);}'
    + ':host([hvhome]) #img-cell,:host([hvhome]) .img-cell{transition:background-color .2s ease;}'
    + 'ha-card{--badge-active-color:transparent!important;}'
    + '@media (min-width: 768px) and (min-height: 501px){:host([hvhome]){--hemma-badge-icon-override:var(--hv-bi-size,40px);--badge-icon-size-current:var(--hv-bi-size,40px);}}'
    + ':host([hvhome]) ha-card{background:var(--hv-bi-bg,#fff)!important;border-radius:999px!important;padding-right:16px!important;transition:background-color .2s ease;}'
    + ':host([hvhome]) #container{column-gap:8px!important;}'
    + ':host([hvhome]){--hv-bi-ic:25px;--hemma-badge-icon-override:var(--hv-bi-ic);--badge-icon-size-current:var(--hv-bi-ic);--hv-bi-size:var(--hv-bi-ic);--hv-bi-in-h:0%;--hv-bi-h:48px;}'
    + '@media (hover: hover){:host([hvhome]){--hv-bi-h:44px;}:host([hvhome]) .badge-title{font-size:14px!important;}:host([hvhome]) .badge-sub{font-size:13px!important;}}'
    + '@media (min-width: 768px) and (hover: none), (min-width: 768px) and (pointer: coarse){:host([hvhome]){--hv-bi-ic:23px;--hv-bi-h:48px;}:host([hvhome]) .badge-title{font-size:14px!important;}:host([hvhome]) .badge-sub{font-size:13px!important;}}'
    + '@media (max-width: 767px), (max-height: 500px){:host([hvhome]){--hv-bi-ic:23px;--hv-bi-h:42px;}:host([hvhome]) #container{column-gap:7px!important;}}'
    + ':host([hvhome]) ha-card{--hv-bi-inset:3px!important;min-height:0!important;padding-left:12px!important;padding-top:0!important;padding-bottom:0!important;height:var(--hv-bi-h,44px)!important;align-content:center!important;}'
    + ':host([hvhome]:not([hvsel])) #name,:host([hvhome]:not([hvsel])) .badge-title{color:var(--hv-ink,#fff)!important;}'
    + ':host([hvhome]:not([hvsel])) .badge-sub{color:var(--hv-sub,rgba(235,235,245,0.6))!important;opacity:1!important;}'
    + ':host([hvsel]) ha-card{background:var(--hv-bi-sel,#1c1c1e)!important;box-shadow:none!important;}'
    + ':host([hvsel]) #name,:host([hvsel]) #name *,:host([hvsel]) .badge-title{color:var(--hv-bi-sel-ink,#fff)!important;}'
    + ':host([hvsel]) .badge-sub,:host([hvsel]) ha-card .badge-sub,:host([hvsel]) #name .badge-sub{color:var(--hv-bi-sel-sub,rgba(60,60,67,0.6))!important;opacity:1!important;}'
    + ':host([hvsel]) ha-card #img-cell::before,:host([hvsel]) ha-card .img-cell::before{background-color:var(--hv-bi-cat,var(--hv-bi-sel-ink,#fff))!important;}'
    + ':host([hvsel]) ha-card #img-cell ha-state-icon,:host([hvsel]) ha-card #img-cell #icon{color:var(--hv-bi-cat,var(--hv-bi-sel-ink,#fff))!important;--icon-primary-color:var(--hv-bi-cat,var(--hv-bi-sel-ink,#fff))!important;}';
  const tplOf = (b) => [].concat(((b && b._config) || {}).template || []).join();
  const isBadge = (b) => { const t = tplOf(b); return /badge/.test(t) && !/filter_badges/.test(t); };
  // The climate gauges keep their ring, without a circle behind it and without color.
  const GAUGE = /badge_(temp|humidity|air_quality)\b/;
  const GAUGE_CSS = '#img-cell,.img-cell{filter:grayscale(1) brightness(var(--hv-gauge-b,.5));}ha-card{padding-right:6px!important;}';
  const INK = new Map();
  const inkOf = (u) => {
    if (INK.has(u)) return INK.get(u);
    const p = new Promise((res) => {
      const img = new Image();
      img.onerror = () => res(null);
      img.onload = () => {
        try {
          const S = 200, c = document.createElement('canvas'), x = c.getContext('2d');
          c.width = c.height = S;
          const iw = img.naturalWidth || 100, ih = img.naturalHeight || 100, k = Math.min(S / iw, S / ih);
          x.drawImage(img, (S - iw * k) / 2, (S - ih * k) / 2, iw * k, ih * k);
          const d = x.getImageData(0, 0, S, S).data;
          let x0 = S, y0 = S, x1 = -1, y1 = -1;
          for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) if (d[(yy * S + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
          res(x1 < 0 ? null : { w: (x1 - x0 + 1) / S, h: (y1 - y0 + 1) / S });
        } catch (e) { res(null); }
      };
      img.src = u;
    });
    INK.set(u, p);
    return p;
  };
  window._hemmaHvInk = inkOf;
  const optical = (b, sr) => {
    if (b._hvbT) return;
    b._hvbT = requestAnimationFrame(() => {
      b._hvbT = 0;
      const cell = sr.querySelector('#img-cell, .img-cell');
      if (!cell) return;
      const be = getComputedStyle(cell, '::before'), m = be.webkitMaskImage || be.maskImage || '';
      const u = (m.match(/url\("?(.*?)"?\)/) || [])[1];
      if (!u || u === b._hvbU) return;
      b._hvbU = u;
      inkOf(u).then((q) => { if (q && b._hvbU === u) b.style.setProperty('--hv-bi-s', Math.min(0.8 / Math.sqrt(q.w * q.h), 0.86 / Math.max(q.w, q.h)).toFixed(3)); });
    });
  };
  window._hemmaHvBadge = (b) => {
    const sr = b && b.shadowRoot;
    if (!sr || !isBadge(b)) return;
    const on = document.documentElement.classList.contains('hemma-hv'), has = sr.querySelector('style[data-hvb]');
    const cfg = b._config || {}, cat = (cfg.tap_action || {}).hemma_category || (cfg.variables || {}).hemma_category;
    const st = cat && (b._stateObj || (b.hass && cfg.entity && b.hass.states[cfg.entity]));
    let nb = null;
    for (let r = b.getRootNode(), i = 0; r && r.host && i < 12; r = r.host.getRootNode(), i++) if (r.host.tagName === 'HEMMA-NAV-BAR') { nb = r.host; break; }
    const phone = window.matchMedia('(max-width: 767px), (max-height: 500px)').matches;
    const fv = phone && st && /^input_select\./.test(st.entity_id || '') ? st.state : nb && nb._cat && window._hemmaFilter ? window._hemmaFilter.get() : 'all';
    const sel = !!(on && cat && fv === cat), was = b.hasAttribute('hvsel');
    if (sel !== was) b.toggleAttribute('hvsel', sel);
    // A selected category lights up white with its own color in the icon.
    const CAT = { climate: 'teal', lights: 'yellow', presence: 'blue', people: 'blue', media: 'pink', security: 'mint', energy: 'green' };
    if (sel && CAT[cat]) b.style.setProperty('--hv-bi-cat', 'var(--hemma-color-' + CAT[cat] + ')'); else b.style.removeProperty('--hv-bi-cat');
    let chip = false;
    for (let e = b; e && !chip; e = e.parentElement || (e.getRootNode && e.getRootNode().host)) if (e.classList && e.classList.contains('cat-chipcard')) chip = true;
    const home = on && !chip;
    if (home !== b.hasAttribute('hvhome')) b.toggleAttribute('hvhome', home);
    const gauge = GAUGE.test(tplOf(b));
    if (on && !has) { const el = document.createElement('style'); el.dataset.hvb = ''; el.textContent = gauge ? GAUGE_CSS : window._hemmaHvBadgeCss; sr.appendChild(el); }
    else if (!on && has) { has.remove(); b.style.removeProperty('--hv-bi-s'); b._hvbU = null; }
    if (on && !gauge) optical(b, sr);
    // The template clips the icon to a circle, which cut the corners off square glyphs once the circle fill went away.
    const cell = home && sr.querySelector('#img-cell');
    if (cell && cell.style.getPropertyValue('overflow') !== 'visible') { cell.style.setProperty('overflow', 'visible', 'important'); cell.style.setProperty('border-radius', '0', 'important'); }
  };
  const restyle = () => {
    const st = [document];
    for (let i = 0; i < st.length; i++) st[i].querySelectorAll('*').forEach((n) => { if (n.tagName === 'BUTTON-CARD') window._hemmaHvBadge(n); if (n.shadowRoot) st.push(n.shadowRoot); });
  };
  const listen = () => { if (window._hemmaFilter) window._hemmaFilter.onChange(() => requestAnimationFrame(restyle)); else setTimeout(listen, 200); };
  listen();
  if (window.customElements && customElements.whenDefined) customElements.whenDefined('button-card').then(() => {
    const P = customElements.get('button-card').prototype;
    if (P._hemmaHvb) return;
    P._hemmaHvb = true;
    const up = P.updated;
    P.updated = function (c) { if (up) up.call(this, c); try { window._hemmaHvBadge(this); } catch (e) {} };
  });
})();

// Return to Home after a spell without input, for wall tablets. Off unless a
// dashboard asks for it in Hemma Studio under General > Dashboard.
(function () {
  if (window._hemmaIdleHome) return;
  window._hemmaIdleHome = true;

  var POLL_MS = 10000;
  var OFF = /[?&]hemma_idle=0/.test(location.search);
  // The tablet navbar's own test, so one dashboard reads the same under either.
  var TABLET = window.matchMedia
    ? window.matchMedia('(pointer: coarse) and (min-width: 600px), (hover: none) and (min-width: 600px)')
    : null;

  var last = Date.now();
  function bump() { last = Date.now(); }

  ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'].forEach(function (t) {
    window.addEventListener(t, bump, { capture: true, passive: true });
  });
  window.addEventListener('location-changed', bump, true);

  function deep(root, tag, depth) {
    if (!root || depth > 10 || !root.querySelector) return null;
    var hit = root.querySelector(tag);
    if (hit) return hit;
    var kids = root.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].shadowRoot) {
        var f = deep(kids[i].shadowRoot, tag, depth + 1);
        if (f) return f;
      }
    }
    return null;
  }

  var _root = null;
  function huiRoot() {
    if (_root && _root.isConnected) return _root;
    _root = deep(document, 'hui-root', 0);
    return _root;
  }

  function config() {
    var root = huiRoot();
    var ll = (root && root.lovelace) || {};
    return ll.editMode ? null : (ll.config || null);
  }

  // The setting is a room variable, like every other dashboard-scoped one, so
  // it rides along in the hero card of each view.
  function minutes(cfg) {
    var views = (cfg && cfg.views) || [];
    for (var i = 0; i < views.length; i++) {
      var card = ((views[i].cards || [])[0]) || {};
      var v = (card.variables || {}).hemma_idle_home;
      if (v !== undefined && v !== null && v !== '') return parseFloat(v) || 0;
    }
    return 0;
  }

  // Never hard-code the path: dashboards get renamed and people run more than one.
  function homePath(cfg) {
    var views = (cfg && cfg.views) || [];
    if (!views.length) return null;
    var home = null;
    for (var i = 0; i < views.length; i++) {
      if (views[i].path === 'home') { home = views[i]; break; }
    }
    if (!home) home = views[0];
    var parts = String(__loc.pathname).split('/').filter(Boolean);
    if (!parts.length) return null;
    return '/' + parts[0] + '/' + (home.path || '');
  }

  function norm(p) { return String(p || '').replace(/\/+$/, '') || '/'; }

  function check() {
    if (OFF || !TABLET || !TABLET.matches) return bump();
    var cfg = config();
    if (!cfg) return bump();
    var mins = minutes(cfg);
    if (!mins) return bump();
    var home = homePath(cfg);
    var busy = typeof window._hemmaNavBusy === 'function' && window._hemmaNavBusy();
    var away = norm(__loc.pathname) !== norm(home);
    if (!home || (!away && !busy)) return bump();
    // Never pull the view out from under someone reading a popup, nor from under the screensaver.
    if (window.hemmaPopup && window.hemmaPopup.surface) return bump();
    if (window.hemmaSaver && window.hemmaSaver.on) return bump();
    if (Date.now() - last < mins * 60000) return;
    if (busy && typeof window._hemmaNavReset === 'function') window._hemmaNavReset();
    if (away) {
      history.pushState(null, '', home);
      window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
    }
    bump();
  }

  setInterval(check, POLL_MS);
  // A tablet coming back from sleep has been idle the whole time.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) check();
  });
})();

// Safari drops decoded images from a background tab, so photos and icons are handed their images again on return.
(function () {
  if (window._hemmaPillPress) return;
  window._hemmaPillPress = true;
  document.addEventListener('pointerdown', function (e) {
    if (!document.documentElement.classList.contains('hemma-hv')) return;
    var path = e.composedPath();
    for (var i = 0; i < path.length; i++) {
      var n = path[i], t = n && n._config && n._config.template;
      if (t && [].concat(t).some(function (x) { return /hemma_(notifications|settings|assist)_button/.test(x); })) {
        if (n.animate) n.animate([{ opacity: 1 }, { opacity: 0.55, offset: 0.25 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
        return;
      }
    }
  }, true);
})();

// Home Assistant's toasts are dark with accent-colored buttons; in light Minimal the accent is dark ink, so the toast turns light to match.
(function () {
  if (window._hemmaToast) return;
  window._hemmaToast = true;
  var CSS = '.toast{background-color:var(--hemma-toast-bg,#2a2a2d)!important;color:var(--hemma-toast-ink,#fff)!important;box-shadow:var(--hemma-toast-shadow,var(--wa-shadow-l))!important;}'
    + '::slotted(ha-button),::slotted(ha-icon-button){--wa-color-on-normal:var(--hemma-toast-ink,var(--primary-color));--wa-color-brand-on-normal:var(--hemma-toast-ink,var(--primary-color));--wa-color-on-quiet:var(--hemma-toast-ink,var(--primary-color));--wa-color-brand-on-quiet:var(--hemma-toast-ink,var(--primary-color));--wa-color-fill-quiet:var(--hemma-toast-hover,var(--wa-color-neutral-fill-quiet));--wa-color-brand-fill-quiet:var(--hemma-toast-hover,var(--wa-color-brand-fill-quiet));color:var(--hemma-toast-ink,inherit);}';
  var dress = function () {
    var ha = document.querySelector('home-assistant'), nm = ha && ha.shadowRoot && ha.shadowRoot.querySelector('notification-manager');
    var t = nm && nm.shadowRoot && nm.shadowRoot.querySelector('ha-toast');
    if (!t || !t.shadowRoot || t.shadowRoot.getElementById('hemma-toast')) return;
    var st = document.createElement('style');
    st.id = 'hemma-toast';
    st.textContent = CSS;
    t.shadowRoot.appendChild(st);
  };
  window.addEventListener('hass-notification', function () { setTimeout(dress, 0); setTimeout(dress, 300); }, true);
  setInterval(dress, 4000);
})();

// iOS often reloads the app's page after a while in the background; that reload is a return, not a launch, so the dashboard shows as it was left.
(function () {
  if (window._hemmaReturn) return;
  window._hemmaReturn = true;
  window._hemmaAnimSetup = true;
  var K = 'hemma_bg_at', back = false;
  try { var at = Number(sessionStorage.getItem(K) || 0); back = !!at && Date.now() - at < 864e5; sessionStorage.removeItem(K); } catch (_) {}
  window._hemmaFromBg = back;
  window._hemmaLastPath = __loc.pathname;
  var hidAt = 0, leaving = false;
  var drop = function () { try { sessionStorage.removeItem(K); } catch (_) {} };
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { hidAt = 0; drop(); return; }
    window._hemmaFromBg = true;
    if (leaving) { drop(); return; }
    hidAt = Date.now();
    try { sessionStorage.setItem(K, String(hidAt)); } catch (_) {}
  });
  // A refresh hides the page on its way out, before or after pagehide; only a page already in the background counts as a return.
  window.addEventListener('pagehide', function () { leaving = true; if (!hidAt || Date.now() - hidAt < 1500) drop(); });
  window.addEventListener('location-changed', function () {
    if (__loc.pathname !== window._hemmaLastPath) window._hemmaFromBg = false;
    window._hemmaLastPath = __loc.pathname;
  });
  if (!back || !document.getAnimations) return;
  var ENTER = /^(hemmaFadeIn|hemmaFadeInRight|titleFadeIn|heroNameFade|hemmaRoomParallax)$/, t0 = Date.now();
  var skip = setInterval(function () {
    if (Date.now() - t0 > 2500) { clearInterval(skip); return; }
    var all = document.getAnimations(), st = [document];
    for (var i = 0; i < st.length && i < 4000; i++) st[i].querySelectorAll('*').forEach(function (n) { if (n.shadowRoot) { st.push(n.shadowRoot); all = all.concat(n.shadowRoot.getAnimations ? n.shadowRoot.getAnimations() : []); } });
    all.forEach(function (an) { if (ENTER.test(an.animationName || '')) { try { an.finish(); } catch (_) {} } });
  }, 150);
})();

// A docked HA sidebar sits under Hemma's page, and HA's menu toggle would only flip (and save) its docked/collapsed setting.
// Instead its drawer is held in the slide-over form "Always hide" uses, until it closes; nothing is saved.
(function () {
  if (window.hemmaLiftHaSidebar) return;
  var find = function () {
    var ha = document.querySelector('home-assistant');
    var main = ha && ha.shadowRoot && ha.shadowRoot.querySelector('home-assistant-main');
    var dr = main && main.shadowRoot && main.shadowRoot.querySelector('ha-drawer');
    return dr ? { ha: ha, main: main, dr: dr } : null;
  };
  var hold = function (dr, on) {
    if (!dr._hemmaHeld) {
      dr._hemmaHeld = true;
      ['type', 'open'].forEach(function (k) {
        var proto = Object.getPrototypeOf(dr), d = null;
        while (proto && !(d = Object.getOwnPropertyDescriptor(proto, k))) proto = Object.getPrototypeOf(proto);
        if (!d || !d.get) return;
        Object.defineProperty(dr, k, {
          configurable: true,
          get: function () { return dr._hemmaLift ? (k === 'type' ? 'modal' : true) : d.get.call(this); },
          set: function (v) { d.set.call(this, v); }
        });
      });
    }
    dr._hemmaLift = on;
    if (!on) dr.removeAttribute('hemma-lift');
    dr.requestUpdate('type');
    dr.requestUpdate('open');
  };
  var release = function () {
    var f = find();
    if (f && f.dr._hemmaLift) hold(f.dr, false);
    window.removeEventListener('location-changed', release);
  };
  // On Hemma's own dashboards a docked HA sidebar is taken out of the layout, as "Always hide" would; HA's pages keep it.
  window.hemmaTuckHaSidebar = function (on) {
    var f = find(), sr = f && f.dr.shadowRoot;
    if (!sr) { if (on) setTimeout(function () { window.hemmaTuckHaSidebar(on); }, 300); return; }
    // An adopted sheet: the drawer re-renders its whole shadow root when it changes form, which would drop a <style>.
    if (!f.dr._hemmaTuckSheet && sr.adoptedStyleSheets) {
      try {
        var sh = new CSSStyleSheet();
        sh.replaceSync(':host([hemma-tuck]:not([type="modal"])) .sidebar-shell{display:none!important;}:host([hemma-tuck]:not([type="modal"])) .app-content{padding-inline-start:0!important;transition:none!important;}');
        sr.adoptedStyleSheets = sr.adoptedStyleSheets.concat([sh]);
        f.dr._hemmaTuckSheet = sh;
      } catch (_) {}
    }
    f.dr.toggleAttribute('hemma-tuck', !!on);
  };
  window.hemmaLiftHaSidebar = function () {
    var f = find();
    if (!f || !f.dr.requestUpdate) return false;
    var mode = f.ha.hass && f.ha.hass.dockedSidebar;
    if (f.dr._hemmaLift) { release(); return true; }
    if (mode === 'always_hidden' || f.dr.type === 'modal') return false;
    // The dashboard keeps the docked sidebar's room while the drawer slides over it, so nothing under it moves.
    var shell = f.dr.shadowRoot && f.dr.shadowRoot.querySelector('.sidebar-shell');
    var sw = shell ? shell.getBoundingClientRect().width : 0;
    if (!f.main.shadowRoot.getElementById('hemma-lift-css')) {
      var st = document.createElement('style');
      st.id = 'hemma-lift-css';
      st.textContent = 'ha-drawer[hemma-lift] > [slot="appContent"]{margin-inline-start:var(--hemma-lift-w,0px)!important;}';
      f.main.shadowRoot.appendChild(st);
    }
    f.dr.style.setProperty('--hemma-lift-w', sw + 'px');
    f.dr.setAttribute('hemma-lift', '');
    hold(f.dr, true);
    var tries = 0;
    var wire = function () {
      var w = f.dr.shadowRoot && f.dr.shadowRoot.querySelector('wa-drawer');
      if (!w) { if (++tries < 20) requestAnimationFrame(wire); return; }
      w.addEventListener('wa-after-hide', release, { once: true });
    };
    requestAnimationFrame(wire);
    window.addEventListener('location-changed', release);
    return true;
  };
})();

(function () {
  if (window._hemmaSettle) return;
  window._hemmaSettle = true;
  var hiddenAt = document.hidden ? Date.now() : 0, busy = false;
  var css = document.createElement('style');
  css.textContent = 'html.hemma-settling *, html.hemma-settling *::before, html.hemma-settling *::after { transition: none !important; animation-duration: 0s !important; animation-delay: 0s !important; }';
  document.head.appendChild(css);
  var settle = function () {
    var ha = document.querySelector('home-assistant');
    if (!ha || busy) return;
    busy = true;
    var root = document.documentElement, t0 = Date.now(), last = ha.hass, quiet = Date.now();
    root.classList.add('hemma-settling');
    var watch = setInterval(function () {
      var h = ha.hass;
      if (h !== last) { last = h; quiet = Date.now(); }
      var ready = h && h.connected !== false;
      var waited = Date.now() - t0;
      if (waited < 450 || (!(ready && Date.now() - quiet > 400) && waited < 3000)) return;
      clearInterval(watch);
      // One more frame so whatever the last update changed is laid out before it shows.
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        root.classList.remove('hemma-settling');
        busy = false;
      }); });
    }, 50);
  };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 60000) settle();
    hiddenAt = 0;
  });
  window.hemmaSettle = settle;
})();

(function () {
  if (window._hemmaWake) return;
  window._hemmaWake = true;
  var hiddenAt = document.hidden ? Date.now() : 0;
  // Each replacement waits until its image is decoded, so nothing is ever drawn empty in between.
  var ready = function (url, fn) {
    if (!url) return fn();
    var im = new Image(); im.src = url;
    (im.decode ? im.decode() : Promise.resolve()).then(fn, fn);
  };
  var wake = function () {
    var stack = [document], n = 0, stamp = Date.now();
    while (stack.length && n < 20000) {
      var root = stack.pop();
      var els = root.querySelectorAll ? root.querySelectorAll('*') : [];
      for (var i = 0; i < els.length; i++, n++) {
        var el = els[i];
        if (el.shadowRoot) stack.push(el.shadowRoot);
        // Only Hemma's own files and inline images: a camera picture's address carries an access token that has expired by the time the tab comes back.
        if (el.tagName === 'IMG') {
          if (el.src && el.getBoundingClientRect().width && (/^data:/.test(el.src) || /\/hemma_(assets|scripts)\//.test(el.src)) && !/token=/.test(el.src)) ready(el.src, (function (e, src) { return function () { if (e.src === src) { e.removeAttribute('src'); e.src = src; } }; })(el, el.src));
          continue;
        }
        var cs = null;
        if (el.tagName === 'HA-CARD') {
          cs = getComputedStyle(el);
          var h = cs.getPropertyValue('--hero-img').trim();
          if (/url\(/.test(h)) { var nh = h.replace(/(\.jpg)(#w\d+)?/g, '$1#w' + stamp), u = /url\(["']?([^"')]+)/.exec(nh); ready(u && u[1], (function (e, v) { return function () { e.style.setProperty('--hero-img', v); }; })(el, nh)); }
        }
        if (el.style && /\/hemma_assets\//.test(el.style.backgroundImage)) el.style.backgroundImage = el.style.backgroundImage.replace(/(\.jpg)(#w\d+)?/g, '$1#w' + stamp);
        if (el.getBoundingClientRect().width === 0) continue;
        cs = cs || getComputedStyle(el);
        var m = cs.webkitMaskImage || cs.maskImage;
        if (m && m !== 'none' && /url\(/.test(m) && !el.style.translate && cs.translate === 'none') {
          (function (e) {
            e.style.translate = '0 0.01px';
            requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.removeProperty('translate'); }); });
          })(el);
        }
      }
    }
  };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 60000) setTimeout(wake, 400);
    hiddenAt = 0;
  });
  window.hemmaWake = wake;
})();

// The mobile filter, per device. It lives in an input_select so the button-card
// templates re-render when it changes, but an entity is one value for the whole
// house, so two phones open at once drove each other. Each device now keeps its
// own and the entity is rewritten on the way to the cards, which leaves the
// templates untouched and the helper still correct for automations.
(function () {
  if (window._hemmaFilter) return;

  var ENTITY = 'input_select.hemma_mobile_filter';
  var KEY = 'hemma_mobile_filter';
  var listeners = [];
  var current = null;

  function get() {
    if (current !== null) return current;
    try { current = localStorage.getItem(KEY) || 'all'; } catch (e) { current = 'all'; }
    return current;
  }

  function set(v) {
    v = String(v == null ? 'all' : v) || 'all';
    if (get() === v) return v;
    current = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    listeners.slice().forEach(function (fn) { try { fn(v); } catch (e) {} });
    return v;
  }

  // One hass object arrives per update and is handed to every card, so the
  // rewrite is memoized on it rather than repeated down the tree.
  var lastIn = null, lastVal = null, lastOut = null;

  function apply(hass) {
    if (!hass || !hass.states) return hass;
    var ent = hass.states[ENTITY];
    if (!ent) return hass;                    // no helper: nothing to stand in for
    var v = get();
    if (ent.state === v) return hass;
    if (hass === lastIn && v === lastVal) return lastOut;
    var states = Object.assign({}, hass.states);
    states[ENTITY] = Object.assign({}, ent, { state: v });
    var out = Object.assign({}, hass);
    out.states = states;
    lastIn = hass; lastVal = v; lastOut = out;
    return out;
  }

  // Keeps the helper current for anyone automating on it. The other devices
  // ignore it, because each one rewrites it with its own value on the way in.
  function share(hass, v) {
    if (!hass || typeof hass.callWS !== 'function') return;
    if (hass.connection && hass.connection.connected === false) return;
    var ent = hass.states && hass.states[ENTITY];
    if (!ent || ent.state === v) return;
    try {
      Promise.resolve(hass.callWS({ type: 'call_service', domain: 'input_select',
        service: 'select_option', service_data: { entity_id: ENTITY, option: v } }))
        .catch(function () {});
    } catch (e) {}
  }

  // The badge row and the room headers tap through this, since a button-card
  // tap_action cannot call a function directly.
  window.addEventListener('ll-custom', function (ev) {
    var d = ev.detail || {};
    if (!('hemma_filter' in d)) return;
    ev.stopPropagation();
    var v = set(d.hemma_filter);
    var ha = document.querySelector('home-assistant');
    share(ha && ha.hass, v);
  }, true);

  window._hemmaFilter = {
    ENTITY: ENTITY,
    get: get,
    set: set,
    apply: apply,
    share: share,
    onChange: function (fn) {
      listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (x) { return x !== fn; });
      };
    },
  };
})();
(function () {
  if (window.hemmaHome) return;

  var CATS = ['climate', 'lights', 'media', 'security', 'energy'];
  var BY_DOMAIN = {
    light: 'lights', media_player: 'media', remote: 'media',
    climate: 'climate', fan: 'climate', humidifier: 'climate', cover: 'climate', water_heater: 'climate',
    lock: 'security', alarm_control_panel: 'security', camera: 'security', person: 'people',
  };
  var SENSOR = {
    temperature: 'climate', humidity: 'climate', aqi: 'climate', pm25: 'climate', pm10: 'climate', pm1: 'climate',
    carbon_dioxide: 'climate', volatile_organic_compounds: 'climate', volatile_organic_compounds_parts: 'climate',
    power: 'energy', energy: 'energy',
  };
  var NOT_ROOM_AIR = /cpu|gpu|disk|nvme|ssd|chip|soil|processor|parity|cache|battery|board|core|drive/;
  var BINARY = { door: 'security', window: 'security', garage_door: 'security', opening: 'security', lock: 'security', tamper: 'security' };
  var SLOTS = {
    climate: ['climate_entity_1', 'climate_entity_2', 'climate_entity_3', 'temp_sensor_1', 'temp_sensor_2', 'temp_sensor_3',
      'temp_sensor_4', 'temp_sensor_5', 'humidity_sensor', 'quality_sensor', 'aqi_entity_pm25', 'aqi_entity_pm10',
      'aqi_entity_voc', 'aqi_entity_co2', 'aqi_entity_temp', 'aqi_entity_humidity'],
    lights: ['light_group_entity'].concat(seq('light_entity_', 10)),
    people: seq('presence_entity_', 4),
    media: seq('media_player_', 10).concat(['plex_stream_1', 'plex_stream_2', 'psn_1', 'psn_2']),
    security: ['security_locks', 'security_lock_entity', 'security_lock_entity_2', 'security_cameras'].concat(seq('security_entity_', 8)),
    energy: ['energy_power_entity', 'energy_usage_today', 'energy_usage_month', 'energy_cost_today', 'energy_cost_month'].concat(seq('energy_entity_', 6)),
  };

  function seq(p, n) { var o = []; for (var i = 1; i <= n; i++) o.push(p + i); return o; }
  function keyOf(name) { return window.hemmaRoomKey(name); }
  function ids(v) {
    if (!v) return [];
    if (Array.isArray(v)) return v.filter(function (x) { return typeof x === 'string' && x.indexOf('.') > 0; });
    return typeof v === 'string' && v.indexOf('.') > 0 && v.indexOf('[[[') < 0 ? [v] : [];
  }
  function tplList(c) { return Array.isArray(c.template) ? c.template : (c.template ? [c.template] : []); }

  function categoryOf(id, st) {
    var d = String(id || '').split('.')[0];
    if (BY_DOMAIN[d]) return BY_DOMAIN[d];
    var dc = st && st.attributes && st.attributes.device_class;
    if (d === 'sensor') return SENSOR[dc] || null;
    if (d === 'binary_sensor') return BINARY[dc] || null;
    if (d === 'event' && dc === 'doorbell') return 'security';
    return null;
  }

  function areaOf(hass, id) {
    var e = hass.entities && hass.entities[id];
    if (!e) return null;
    return e.area_id || (e.device_id && hass.devices && hass.devices[e.device_id] && hass.devices[e.device_id].area_id) || null;
  }

  function plantDevices(hass) {
    var out = {};
    Object.keys(hass.entities || {}).forEach(function (id) {
      var e = hass.entities[id];
      var dc = id.indexOf('sensor.') === 0 && hass.states[id] && hass.states[id].attributes.device_class;
      if (e.device_id && (id.indexOf('plant.') === 0 || dc === 'moisture' || dc === 'conductivity')) out[e.device_id] = true;
    });
    return out;
  }

  function roomCategory(hass, id, plants) {
    var e = (hass.entities || {})[id] || {}, st = (hass.states || {})[id];
    if (e.device_id && plants[e.device_id]) return 'plants';
    var c = categoryOf(id, st);
    if (c === 'climate' && id.indexOf('sensor.') === 0
      && NOT_ROOM_AIR.test(id + ' ' + (e.translation_key || ''))) return null;
    return c;
  }

  function derive(hass) {
    var st = hass.states || {}, ents = hass.entities || {}, areas = hass.areas || {};
    var rooms = [], byArea = {}, plants = plantDevices(hass);
    Object.keys(areas).forEach(function (aid) {
      var r = { key: keyOf(areas[aid].name), name: areas[aid].name, area_id: aid, members: {}, devices: {}, plants: [], uncategorized: 0 };
      CATS.forEach(function (c) { r.members[c] = []; r.devices[c] = {}; });
      rooms.push(r); byArea[aid] = r;
    });
    Object.keys(ents).forEach(function (id) {
      var e = ents[id];
      if (!st[id] || e.hidden || e.entity_category) return;
      var r = byArea[areaOf(hass, id)];
      if (!r) return;
      var c = roomCategory(hass, id, plants);
      if (c === 'plants') { if (id.indexOf('plant.') === 0) r.plants.push(id); return; }
      if (!r.members[c]) { r.uncategorized++; return; }
      r.members[c].push(id);
      var dev = e.device_id || id;
      (r.devices[c][dev] = r.devices[c][dev] || []).push(id);
    });
    return { rooms: rooms, byArea: byArea };
  }

  function tileEntity(c) {
    if (!c) return null;
    if (c.type === 'conditional' && c.card) return tileEntity(c.card);
    return c.entity || (c.custom_fields && c.custom_fields.card && c.custom_fields.card.entity) || null;
  }
  function tileCategory(c, st) {
    if (c && c.type === 'conditional' && c.card) c = c.card;
    if (!c) return null;
    var v = c.variables && c.variables.mobile_filter_category;
    if (v !== null && v !== undefined) return v;
    var table = window.HEMMA_FILTER_CATEGORIES || {}, list = tplList(c);
    for (var i = 0; i < list.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(table, list[i])) continue;
      return table[list[i]] === 'by_entity' ? categoryOf(tileEntity(c), st[tileEntity(c)]) : table[list[i]];
    }
    var id = tileEntity(c);
    return id ? categoryOf(id, st[id]) : null;
  }
  function readTiles(cards, st) {
    var out = {};
    (cards || []).forEach(function (c) {
      var id = tileEntity(c);
      if (!id) return;
      var cat = tileCategory(c, st) || 'other';
      (out[cat] = out[cat] || []).push(id);
    });
    return out;
  }

  function read(config, hass) {
    var st = (hass && hass.states) || {}, views = (config && config.views) || [], rooms = [];
    var first = (views[0] && views[0].cards) || [];
    var mobile = first.some(function (c) { return tplList(c).indexOf('hemma_mobile_bg') >= 0; });
    if (mobile) {
      var kids = (first[1] && first[1].cards) || [], pending = null;
      kids.forEach(function (c) {
        if (tplList(c).indexOf('hemma_mobile_header') >= 0) { pending = c; return; }
        if (pending && c.type === 'custom:hemma-smart-row') {
          var fav = !!(pending.variables && pending.variables.favorites) || /^favou?rites$/i.test(String(pending.name || '').trim());
          rooms.push({ key: keyOf(pending.name), name: pending.name, overview: fav, slots: {}, tiles: readTiles(c.cards, st) });
          pending = null;
        }
      });
      return { surface: 'phone', rooms: rooms };
    }
    views.forEach(function (v, i) {
      var cards = v.cards || [], hero = cards[0];
      if (!hero || tplList(hero).indexOf('hemma_room') < 0) return;
      var vars = hero.variables || {}, slots = {};
      Object.keys(SLOTS).forEach(function (cat) {
        var got = [];
        SLOTS[cat].forEach(function (k) { got = got.concat(ids(vars[k])); });
        if (got.length) slots[cat] = got;
      });
      var row = cards.filter(function (c) { return c && c.type === 'custom:hemma-smart-row'; })[0];
      var name = typeof hero.name === 'string' && hero.name.indexOf('[[[') < 0 ? hero.name : (v.title || v.path);
      rooms.push({ key: keyOf(name), name: name, path: v.path, overview: v.path === 'home' || i === 0,
        slots: slots, tiles: readTiles(row && row.cards, st) });
    });
    return { surface: 'desktop', rooms: rooms };
  }

  function compare(hass, dash) {
    var model = derive(hass), st = hass.states || {}, byKey = {}, seen = {};
    model.rooms.forEach(function (r) { byKey[r.key] = r; });
    var expand = function (list) {
      var out = [];
      (list || []).forEach(function (id) {
        var kids = st[id] && st[id].attributes && st[id].attributes.entity_id;
        out.push(id);
        if (Array.isArray(kids)) out = out.concat(kids);
      });
      return out;
    };
    var rooms = dash.rooms.map(function (d) {
      var area = byKey[d.key];
      var out = { room: d.name, area: area ? area.name : null, overview: !!d.overview,
        emptyBadges: [], notShown: {}, elsewhere: [], uncategorized: area ? area.uncategorized : 0 };
      if (d.overview) return out;
      if (area) seen[area.area_id] = true;
      Object.keys(d.slots).forEach(function (cat) {
        if (cat !== 'people' && !(d.tiles[cat] || []).length) out.emptyBadges.push(cat);
      });
      var onDash = {};
      Object.keys(d.slots).concat(Object.keys(d.tiles)).forEach(function (cat) {
        expand((d.slots[cat] || []).concat(d.tiles[cat] || [])).forEach(function (id) { onDash[id] = true; });
      });
      if (area) CATS.forEach(function (cat) {
        var devs = area.devices[cat], miss = [];
        Object.keys(devs).forEach(function (dev) {
          if (!devs[dev].some(function (id) { return onDash[id]; })) miss.push(devs[dev][0]);
        });
        if (miss.length) out.notShown[cat] = miss;
      });
      Object.keys(onDash).forEach(function (id) {
        var aid = areaOf(hass, id), cat = categoryOf(id, st[id]);
        if (!cat || cat === 'people' || !hass.entities || !hass.entities[id]) return;
        if (!area || aid !== area.area_id) {
          var a = aid && hass.areas && hass.areas[aid];
          out.elsewhere.push(id + ' (' + (a ? a.name : 'no area') + ')');
        }
      });
      return out;
    });
    var orphanAreas = model.rooms.filter(function (r) {
      return !seen[r.area_id] && CATS.some(function (c) { return r.members[c].length; });
    }).map(function (r) { return r.name; });
    return { surface: dash.surface, rooms: rooms, areasWithoutRoom: orphanAreas };
  }

  async function debug(urlPath) {
    var hass = document.querySelector('home-assistant').hass;
    var seg = urlPath === undefined ? __loc.pathname.split('/')[1] : urlPath;
    var config = await hass.callWS({ type: 'lovelace/config', url_path: seg && seg !== 'lovelace' ? seg : null });
    var rep = compare(hass, read(config, hass));
    console.groupCollapsed('%c[hemmaHome] ' + (seg || 'lovelace') + ' (' + rep.surface + ')', 'color:#33CFD9');
    rep.rooms.forEach(function (r) {
      if (r.overview) return;
      var n = function (o) { return Object.keys(o).reduce(function (t, k) { return t + o[k].length; }, 0); };
      console.log(r.room + (r.area ? '' : '  [no matching area]')
        + (r.emptyBadges.length ? '  empty badge pages: ' + r.emptyBadges.join(', ') : '')
        + '  not shown: ' + n(r.notShown) + '  in another area: ' + r.elsewhere.length, r);
    });
    if (rep.areasWithoutRoom.length) console.log('Areas with devices but no room:', rep.areasWithoutRoom);
    console.groupEnd();
    return rep;
  }

  var TILE = { light: 'hemma_light', climate: 'hemma_thermostat', fan: 'hemma_fan', cover: 'hemma_cover',
    humidifier: 'hemma_humidifier', lock: 'hemma_lock', media_player: 'hemma_media', camera: 'hemma_camera' };
  var SENSOR_ICON = { temperature: 'temp-medium', humidity: 'humidity', aqi: 'aqi-medium', pm25: 'aqi-medium', pm10: 'aqi-medium',
    pm1: 'aqi-medium', volatile_organic_compounds: 'aqi-medium', volatile_organic_compounds_parts: 'aqi-medium',
    carbon_dioxide: 'co2', power: 'energy', energy: 'energy', door: 'door-closed', garage_door: 'door-closed',
    opening: 'door-closed', window: 'window-shade-closed', tamper: 'exclamation', lock: 'lock', doorbell: 'doorbell' };
  SENSOR_ICON.garage_door = 'garage-closed';

  function tileFor(hass, id) {
    var d = id.split('.')[0], st = (hass.states || {})[id], dc = st && st.attributes && st.attributes.device_class;
    if (TILE[d]) return { type: 'custom:button-card', template: TILE[d], entity: id };
    if (d === 'sensor' && dc === 'power') return { type: 'custom:button-card', template: 'hemma_energy', entity: id, variables: { entity_power: id } };
    var card = { type: 'custom:button-card', template: 'hemma_entity_actions', entity: id };
    var icon = SENSOR_ICON[dc] || (/air_quality|aqi/.test(id) ? 'aqi-medium' : null);
    if (icon) card.variables = { icon: icon };
    return card;
  }

  // A room's page for one category: what its badge summarizes first, then the rest of the room, one tile per device.
  function roomCards(hass, roomName, cat, slotIds) {
    var model = derive(hass), key = keyOf(roomName), ents = hass.entities || {}, st = hass.states || {};
    var room = model.rooms.filter(function (r) { return r.key === key; })[0];
    var seen = {}, used = {}, out = [];
    var devs = hass.devices || {};
    var fits = function (id) {
      if (cat !== 'energy') return true;
      var a = st[id] && st[id].attributes;
      return a && a.device_class === 'power' && !NOT_ROOM_AIR.test(id);
    };
    var add = function (id, chosen) {
      var e = ents[id] || {}, dev = e.device_id || id, d = devs[e.device_id] || {};
      // One lock reached through two integrations is two devices with the same name.
      var twin = e.device_id ? (d.name_by_user || d.name || '') + '|' + id.split('.')[0] : null;
      if (!st[id] || seen[id] || !fits(id) || (!chosen && (used[dev] || (twin && used[twin])))) return;
      seen[id] = used[dev] = true;
      if (twin) used[twin] = true;
      out.push(tileFor(hass, id));
    };
    (slotIds || []).forEach(function (id) {
      var kids = st[id] && st[id].attributes && st[id].attributes.entity_id;
      if (Array.isArray(kids) && kids.length && id.indexOf('light.') === 0) kids.forEach(function (k) { add(k, true); }); else add(id, true);
    });
    if (room && room.devices[cat]) Object.keys(room.devices[cat]).forEach(function (dev) {
      var list = room.devices[cat][dev].filter(fits), pick = list.filter(function (id) { return TILE[id.split('.')[0]]; })[0] || list[0];
      if (!pick) return;
      if (!list.some(function (id) { return seen[id]; })) add(pick);
    });
    return out;
  }

  // Which badge shows, and where it sorts, for both badge builders: the room card's row ('room') and the phone's row ('row').
  var BADGE_ORDER = ['climate', 'lights', 'people', 'media', 'security', 'energy', 'status'];
  function badgeOrder(id, V) {
    var o = V && V.badge_order, base = BADGE_ORDER.indexOf(id) + 1;
    if (!Array.isArray(o)) return base;
    var i = o.indexOf(id);
    return i < 0 ? o.length + base : i + 1;
  }
  function badgeOn(id, V, surface) {
    V = V || {};
    if (surface === 'row') {
      var cat = { temp: 'climate', humidity: 'climate', air_quality: 'climate', person: 'people' }[id] || id;
      return V['show_' + cat] !== false;
    }
    var clim = V.show_climate !== false && !!(V.climate_entity_1 || V.temp_sensor_1 || V.humidity_sensor || V.quality_sensor);
    switch (id) {
      case 'climate': return clim;
      case 'temp': return false;
      case 'humidity': return false;
      case 'air_quality': return false;
      case 'lights': return V.show_lights !== false && !!(V.light_entity_1 || V.light_group_entity);
      case 'people': return V.show_people !== false && !!V.presence_entity_1 && !!V.presence_entity_2;
      case 'person': return V.show_people !== false && !!V.presence_entity_1 && !V.presence_entity_2;
      case 'media': return V.show_media !== false && !!V.media_player_1;
      case 'security': return V.show_security !== false && !!(V.security_lock_entity || V.security_entity_1
        || (V.security_locks || []).length || (V.security_cameras || []).length);
      case 'energy': return window._hemmaEnergyOn ? window._hemmaEnergyOn(V) : (V.show_energy !== false && !!V.energy_power_entity);
    }
    return false;
  }
  window.hemmaBadges = { ORDER: BADGE_ORDER, order: badgeOrder, on: badgeOn };

  // Every lock in the home, once: a lock reached through two integrations is two devices with the same name.
  function homeLocks(hass) {
    var ents = hass.entities || {}, devs = hass.devices || {}, st = hass.states || {}, seen = {};
    return Object.keys(ents).filter(function (id) {
      var e = ents[id];
      return id.indexOf('lock.') === 0 && st[id] && !e.hidden && !e.entity_category;
    }).sort().filter(function (id) {
      var d = devs[ents[id].device_id] || {}, key = (d.name_by_user || d.name || id).toLowerCase() + '|' + (areaOf(hass, id) || '');
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }
  window.hemmaSecurityLocks = function (V, hass) {
    var set = (Array.isArray(V && V.locks) && V.locks.length) ? V.locks.filter(Boolean)
      : [V && V.lock_entity, V && V.lock_entity_2].filter(Boolean);
    return set.length || !hass ? set : homeLocks(hass);
  };

  var OPENING = { door: 1, window: 1, garage_door: 1, opening: 1, gate: 1, garage: 1 };
  // One security device in words, and whether it needs a look.
  window.hemmaSecurityWord = function (hass, id) {
    var st = hass && hass.states && hass.states[id], d = String(id || '').split('.')[0];
    var s = String((st && st.state) || '').toLowerCase(), dc = String((st && st.attributes && st.attributes.device_class) || '').toLowerCase();
    var L = function (k, en) { var v = hass && hass.localize && hass.localize(k); return v && v !== k ? v : en; };
    var T = window._hemmaT || function (k, en) { return en; };
    var dead = !st || s === 'unavailable' || s === 'unknown';
    if (d === 'lock') {
      var unl = !dead && s !== 'locked' && s !== 'locking';
      return { kind: 'lock', alert: unl, icon: unl ? 'lock-open-fill' : 'lock-fill',
        text: s === 'locked' ? L('component.lock.entity_component._.state.locked', 'Locked') : s === 'jammed' ? L('component.lock.entity_component._.state.jammed', 'Jammed') : L('component.lock.entity_component._.state.unlocked', 'Unlocked') };
    }
    if (d === 'alarm_control_panel') return { kind: 'alarm', alert: s === 'triggered', icon: 'lock-fill',
      text: s === 'disarmed' ? L('component.alarm_control_panel.entity_component._.state.disarmed', 'Disarmed') : s === 'triggered' ? L('component.alarm_control_panel.entity_component._.state.triggered', 'Triggered') : T('security.armed', 'Armed') };
    if (d === 'camera') return { kind: 'camera', alert: false, icon: 'doorbell', text: dead ? T('cameras.offline', 'Offline') : T('security.no_alerts', 'No Alerts') };
    var garage = dc === 'garage_door' || dc === 'garage';
    if (d === 'cover') {
      var o = !dead && s !== 'closed';
      return { kind: 'opening', alert: o && (garage || dc === 'gate' || dc === 'door'), icon: garage ? (o ? 'garage-open' : 'garage-closed') : (o ? 'door-open' : 'door-closed'),
        text: o ? L('component.cover.entity_component._.state.open', 'Open') : L('component.cover.entity_component._.state.closed', 'Closed') };
    }
    if (d === 'binary_sensor' && dc === 'motion') return { kind: 'motion', alert: false, icon: 'person-walking-motion', text: s === 'on' ? T('motion.title', 'Motion') : L('component.binary_sensor.entity_component.motion.state.off', 'Clear') };
    var on = !dead && s === 'on';
    if (d === 'binary_sensor' && dc && !/^(door|window|garage_door|garage|opening)$/.test(dc)) {
      var alarmDc = /^(smoke|gas|moisture|problem|safety|carbon_monoxide|heat|tamper)$/.test(dc), seen = /^(occupancy|presence)$/.test(dc);
      var word = L('component.binary_sensor.entity_component.' + dc + '.state.' + (on ? 'on' : 'off'), '');
      return { kind: seen ? 'motion' : alarmDc ? 'alarm' : 'sensor', alert: on && alarmDc, icon: seen ? 'person-walking-motion' : alarmDc ? 'exclamation' : (on ? 'door-open' : 'door-closed'),
        text: dead ? T('cameras.offline', 'Offline') : word || (on ? T('security.on', 'On') : T('security.off', 'Off')) };
    }
    return { kind: 'opening', alert: on, icon: dc === 'window' ? (on ? 'window-shade-open' : 'window-shade-closed') : garage ? (on ? 'garage-open' : 'garage-closed') : (on ? 'door-open' : 'door-closed'),
      text: on ? T('security.open', 'Open') : T('security.closed', 'Closed') };
  };
  // A room's own security devices; the phone's whole-home badge, which has none set, takes every door and window a room holds.
  window.hemmaSecurityDevices = function (V, hass) {
    if (Array.isArray(V && V.devices)) return V.devices.filter(function (x) { return typeof x === 'string' && x.indexOf('.') > 0; });
    if (!hass || !hass.entities) return [];
    var st = hass.states || {}, seen = {};
    return Object.keys(hass.entities).filter(function (id) {
      var e = hass.entities[id], a = st[id] && st[id].attributes;
      return id.indexOf('binary_sensor.') === 0 && a && OPENING[a.device_class] && !e.hidden && !e.entity_category && !!areaOf(hass, id);
    }).sort().filter(function (id) {
      var d = (hass.devices || {})[hass.entities[id].device_id] || {}, key = (d.name_by_user || d.name || id).toLowerCase() + '|' + (areaOf(hass, id) || '');
      if (seen[key]) return false;
      return (seen[key] = true);
    });
  };
  // The Security badge's line and glyph: unlocked locks first, then anything open.
  window.hemmaSecuritySummary = function (V, hass) {
    var T = window._hemmaT || function (k, en, v) { var x = String(en); if (v) for (var p in v) x = x.split('{' + p + '}').join(String(v[p])); return x; };
    var st = (hass && hass.states) || {}, unl = {}, open = {};
    window.hemmaSecurityLocks(V, hass).forEach(function (id) { if (String((st[id] || {}).state || '').toLowerCase() !== 'locked') unl[id] = 1; });
    window.hemmaSecurityDevices(V, hass).forEach(function (id) {
      var w = window.hemmaSecurityWord(hass, id);
      if (w.alert) (w.kind === 'lock' ? unl : open)[id] = 1;
    });
    var u = Object.keys(unl).length, o = Object.keys(open).length;
    return {
      unlocked: u, open: o,
      icon: u ? 'lock-open-fill' : o ? 'door-open' : 'lock-fill',
      text: u && o ? T('security.n_alerts', '{n} Alerts', { n: u + o }) : u ? T('locks.n_unlocked', '{n} Unlocked', { n: u }) : o ? T('security.n_open', '{n} Open', { n: o }) : T('security.no_alerts', 'No Alerts'),
    };
  };

  window.hemmaHome = { CATS: CATS, SLOTS: SLOTS, keyOf: keyOf, categoryOf: categoryOf, derive: derive, read: read, compare: compare,
    debug: debug, tileFor: tileFor, roomCards: roomCards };
})();

(function () {
  if (window.hemmaAppliance) return;
  var MIN = 60000, HOUR = 36e5, DAY = 864e5;
  var T = function (k, en, v) {
    if (window._hemmaT) return window._hemmaT(k, en, v);
    var x = String(en);
    if (v) for (var p in v) x = x.split('{' + p + '}').join(String(v[p]));
    return x;
  };
  var _last = null;
  function hassOr(h) {
    if (h && h.entities) _last = h;
    if (h) return h;
    var el = document.querySelector('home-assistant');
    return (el && el.hass) || _last;
  }

  // ── Reading a state ────────────────────────────────────────────────────────

  var OFFLINE = /^(unavailable|unknown|none|not_connected|disconnected|)$/;
  var _miele = {};
  var CUT = /abort|cancel|abgebrochen|avbrut|annul/;
  var WORDS = [
    ['off', /^(not_running|power_off|off|stop|stopped|idle|standby|inactive|sleep|aus|av|gestoppt|leerlauf|stoppad|arret|arrete|eteint|apagado|apagada|parado|detenido|itzalita)$/],
    ['problem', /(^|_)(error|failure|fault|power_fail|hard_stop|exception|program_interrupted|problem|leak|blocked|fehler|storung|fel|erreur|panne|fallo|averia)(_|$)|action_?required/],
    ['delayed', /delay|waiting_(to|for)_start|reserv|scheduled|verzogert|geplant|schemalagd|differe|programado/],
    ['paused', /(^|_)(paus[a-z]*|rinse_hold|hold|angehalten)(_|$)/],
    ['finished', /(^|_)(end|ended|done|finish|finished|complete|completed|fertig|beendet|klar|fardig|termine|terminee|fini|terminado|finalizado|amaituta)$|^(wrinkle_(care|prevent)|anti_crease)$/],
    ['ready', /^(on|ready|initial|initializing|power_on|programmed|program_selected|setting|preference|display_loadsize|detergent_amount|setdate|start|bereit|redo|pret|listo|available|fota|firmware|diagnosis|lock)$/],
    ['running', /run|in_use|active|busy|working|wash|rins|spin|dry|soak|drain|tumbl|heat|cool|steam|clean|detect|sens|weigh|soft|refresh|steril|fill|disinfect|in_progress|process|lauft|wasch|spul|schleud|trock|tvatt|skolj|centrif|tork|kor|lavage|rincage|essorage|sechage|marche|lavado|lavando|aclarado|centrifugado|secado|marcha|abian/],
  ];
  function plain(s) {
    s = String(s == null ? '' : s).trim().toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    return s.replace(/[\s.\-]+/g, '_');
  }
  function kindOf(raw, id) {
    var s = plain(raw);
    if (OFFLINE.test(s)) return 'offline';
    if (id && /^(binary_sensor|input_boolean|switch)\./.test(id)) return s === 'on' ? 'running' : 'off';
    if (s === 'on' && id && !_miele[id]) return 'running';
    if (CUT.test(s)) return 'off';
    for (var i = 0; i < WORDS.length; i++) if (WORDS[i][1].test(s)) return WORDS[i][0];
    return 'off';
  }

  // ── What the appliance is ──────────────────────────────────────────────────

  var DISH = /dish[\s_-]*wash|dishcare|geschirrsp|sp(ü|ue|u)lmaschine|diskmaskin|lave[\s_-]*vaisselle|lavavajillas|lavaplatos|ontzi[\s_-]*garbigailu|洗碗/i;
  var WASH = /washer|wash(ing)?[\s_-]*machine|clothes[\s_-]*wash|waschmaschine|waschtrockner|tv(ä|a)ttmaskin|lave[\s_-]*linge|lavadora|garbigailu|洗衣/i;
  var DRYR = /dryer|drier|(^|[\s_.-])trockner|w(ä|ae|a)schetrockner|torktumlare|s(è|e)che[\s_-]*linge|secadora|lehorgailu|干衣|烘干/i;
  var NOT = /hair|hand[\s_-]*dry|pressure|window[\s_-]*wash|filament|nail|haartrock|jet[\s_-]*wash/i;
  function typeOfText(t) {
    t = String(t || '');
    if (!t || NOT.test(t)) return '';
    if (DISH.test(t)) return 'dishwasher';
    if (WASH.test(t)) return 'washer';
    if (DRYR.test(t)) return 'dryer';
    return '';
  }

  var _idx = { src: null };
  function index(hass) {
    if (_idx.src === hass.entities && _idx.src) return _idx;
    var by = {}, E = hass.entities || {};
    Object.keys(E).forEach(function (id) {
      var d = E[id] && E[id].device_id;
      if (d) (by[d] = by[d] || []).push(id);
    });
    _idx = { src: hass.entities, by: by, res: {} };
    return _idx;
  }
  function keyOf(hass, id) { return String(((hass.entities || {})[id] || {}).translation_key || ''); }
  function attr(hass, id) { return ((hass.states[id] || {}).attributes) || {}; }
  function isPower(hass, id) {
    var a = attr(hass, id);
    return /^sensor\./.test(id) && (a.device_class === 'power' || /^k?W$/.test(String(a.unit_of_measurement || '')));
  }
  function watts(hass, id, raw) {
    var n = parseFloat(raw);
    return isFinite(n) ? n * (/^kW$/.test(String(attr(hass, id).unit_of_measurement || '')) ? 1000 : 1) : null;
  }
  var STEM = /_(operation_state|machine_state|run_state|current_state|current_status|status|state|running|power)$/;
  function family(hass, id) {
    var ix = index(hass), e = (hass.entities || {})[id], d = e && e.device_id;
    if (d && ix.by[d]) return ix.by[d];
    var stem = id.split('.')[1].replace(STEM, '');
    return Object.keys(hass.states).filter(function (x) {
      return x === id || (!((hass.entities || {})[x] || {}).device_id && x.split('.')[1].indexOf(stem) === 0);
    });
  }
  function typeOf(hass, id) {
    var e = (hass.entities || {})[id] || {}, d = (hass.devices || {})[e.device_id] || {};
    var t = typeOfText(id + ' ' + (attr(hass, id).friendly_name || '') + ' ' + keyOf(hass, id));
    if (t) return t;
    t = typeOfText([d.name_by_user, d.name, d.model].filter(Boolean).join(' '));
    if (t) return t;
    var fam = e.device_id ? family(hass, id) : [];
    for (var i = 0; i < fam.length; i++) {
      t = typeOfText(keyOf(hass, fam[i]) + ' ' + (attr(hass, fam[i]).options || []).slice(0, 8).join(' '));
      if (t) return t;
    }
    return '';
  }

  var STATUS_KEY = /^(operation_state|(washer|dryer|dishwasher)_machine_state|current_state(_for_location)?|status|(washer|dryer|dishwasher)_state)$/;
  function statusScore(hass, id) {
    var k = keyOf(hass, id), a = attr(hass, id), n = id.split('.')[1];
    if (!hass.states[id]) return 0;
    if (/^sensor\./.test(id)) {
      if (STATUS_KEY.test(k)) return 100;
      if (isPower(hass, id)) return 0;
      if (a.unit_of_measurement || /^(timestamp|duration|energy|temperature|battery|signal_strength)$/.test(a.device_class || '')) return 0;
      if (/(operation_state|machine_state|run_state|current_state|current_status)$/.test(n)) return 80;
      if (/(job|door|remote|child|lock|connect|wifi|filter|salt|rinse|update|cloud|error|program|cycle|phase)/.test(n.replace(/^.*?(washer|dryer|machine)/, ''))) return 0;
      if (/(status|state)$/.test(n)) return 70;
      if (typeOfText(n) && a.device_class === 'enum') return (a.options || []).some(function (o) { return kindOf(o) === 'running'; }) && (a.options || []).some(function (o) { return /^(off|ready|finished)$/.test(kindOf(o)); }) ? 45 : 0;
      if (/^[a-z_]*(washer|dryer|dishwasher|washing_machine)$/.test(n)) return 40;
      return 0;
    }
    if (/^binary_sensor\./.test(id)) return a.device_class === 'running' ? 55 : /_running$/.test(n) ? 50 : 0;
    if (/^input_(select|text)\./.test(id)) return typeOfText(n) ? 40 : 0;
    if (/^input_boolean\./.test(id)) return typeOfText(n) ? 35 : 0;
    return 0;
  }
  function best(hass, ids) {
    var top = '', n = 0;
    ids.forEach(function (id) { var s = statusScore(hass, id); if (s > n) { n = s; top = id; } });
    return top;
  }

  var ROLE = {
    time: function (h, id, k, n, a) {
      if (!/^(sensor|input_datetime)\./.test(id) || /total|delay|relative|start|elapsed|running_time/.test(k + ' ' + n)) return 0;
      if (/^(program_finish_time|completion_time|end_time|finish|remain|remaining_time)$/.test(k)) return a.device_class === 'timestamp' ? 100 : 90;
      return /(finish|finish_time|finish_at|completion_time|end_time|remaining|remain|remaining_time|time_remaining|time_left|restzeit|minutes_left)$/.test(n) ? 60 : 0;
    },
    progress: function (h, id, k, n, a) { return /^sensor\./.test(id) && a.unit_of_measurement === '%' && /progress/.test(k + ' ' + n) ? 80 : 0; },
    program: function (h, id, k, n) {
      if (!/^(sensor|select|input_select)\./.test(id) || /phase|progress|finish|abort|type|time|dry_level/.test(k)) return 0;
      var o = /^(active_program|program_id|current_dish_washing_course|current_course)$/.test(k) ? 100 : /^(selected_program|dishwasher_washing_course|washer_mode|dryer_mode|dishwasher_mode)$/.test(k) ? 80 : 0;
      return o || (/(program|programme|programm|course|cycle|washer_mode|dryer_mode)$/.test(n) && !/count/.test(n) ? 60 : 0);
    },
    chooser: function (h, id, k, n) { return /^(select|input_select)\./.test(id) ? (/^(selected_program|dishwasher_washing_course|washer_cycle|dryer_cycle)$/.test(k) ? 100 : /(selected_program|washing_course|_cycle|_course)$/.test(n) ? 60 : 0) : 0; },
    phase: function (h, id, k, n) { return /^sensor\./.test(id) ? (/_job_state$|^program_phase$/.test(k) ? 100 : /(job_state|program_phase|_phase|_stage)$/.test(n) ? 60 : 0) : 0; },
    door: function (h, id, k, n, a) {
      if (/^binary_sensor\./.test(id)) return a.device_class === 'door' ? 90 : a.device_class === 'opening' ? 70 : 0;
      return /^sensor\./.test(id) && (k === 'door' || /(^|_)door(_state|_status)?$/.test(n)) ? 80 : 0;
    },
    power: function (h, id, k, n) { return isPower(h, id) ? (/apparent|reactive|max|limit/.test(n) ? 10 : 80) : 0; },
    energy: function (h, id, k, n, a) {
      if (!/^sensor\./.test(id) || a.device_class !== 'energy' || !/^total/.test(a.state_class || '') || /forecast|saved|return|this_month|today|yesterday|last|delta/.test(k + ' ' + n)) return 0;
      return k === 'energy_consumption' ? 40 : 80;
    },
    cycleEnergy: function (h, id, k) { return k === 'energy_consumption' && ((h.entities[id] || {}).platform === 'miele') ? 90 : 0; },
    monthEnergy: function (h, id, k) { return k === 'energy_usage_this_month' ? 90 : 0; },
    temp: function (h, id, k) { return /^(washer_temperature|water_temperature|target_temperature)$/.test(k) ? 80 : 0; },
    spin: function (h, id, k) { return /^((washer_)?spin_speed|spin_level)$/.test(k) ? 80 : 0; },
    remote: function (h, id, k) { return /^binary_sensor\./.test(id) ? (/^(remote_start|mobile_start)$/.test(k) ? 100 : /^(remote_control|remote_control_enabled)$/.test(k) ? 80 : 0) : 0; },
    count: function (h, id, k, n) { return /^sensor\./.test(id) && /(cycle_count|cycles_total|total_cycles|wash_count)$/.test(k + ' ' + n) ? 80 : 0; },
    mode: function (h, id, k) { return /^select\./.test(id) && /^(operating_state|operation_mode)$/.test(k) ? 80 : 0; },
    start: function (h, id, k, n) { return /^button\./.test(id) ? (/^start(_program)?$/.test(k) ? 100 : /(^|_)start(_program)?$/.test(n) ? 60 : 0) : 0; },
    pause: function (h, id, k, n) { return /^button\./.test(id) ? (/^pause(_program)?$/.test(k) ? 100 : /(^|_)pause(_program)?$/.test(n) ? 60 : 0) : 0; },
    resume: function (h, id, k, n) { return /^button\./.test(id) ? (/^resume(_program)?$/.test(k) ? 100 : /(^|_)resume(_program)?$/.test(n) ? 60 : 0) : 0; },
  };
  var PICKED = { time: 'entity_time', program: 'entity_program', door: 'entity_door', power: 'entity_power' };

  function parts(hass, entity, V) {
    V = V || {};
    var ix = index(hass), sig = [entity, V.appliance_type, V.entity_status, V.entity_time, V.entity_program, V.entity_door, V.entity_power].join('|') + '|' + (hass.states[entity] ? 1 : 0);
    if (ix.res && ix.res[sig]) return ix.res[sig];
    var root = entity || V.entity_status || V.entity_power || '';
    var fam = root && root.indexOf('.') > 0 ? family(hass, root) : [];
    var r = { entity: root, fam: fam };
    Object.keys(ROLE).forEach(function (role) {
      var own = PICKED[role] && V[PICKED[role]];
      if (own) { r[role] = own === 'none' ? '' : own; return; }
      var top = '', n = 0;
      fam.forEach(function (id) {
        var e = (hass.entities || {})[id] || {};
        if (e.hidden && id !== root) return;
        var s = ROLE[role](hass, id, String(e.translation_key || ''), id.split('.')[1], attr(hass, id)) || 0;
        if (s > n) { n = s; top = id; }
      });
      r[role] = top;
    });
    var picked = V.entity_status && V.entity_status !== 'none' ? V.entity_status : '';
    r.status = picked || (root && !isPower(hass, root) && statusScore(hass, root) >= 35 ? root : best(hass, fam));
    if (r.status && isPower(hass, r.status)) { r.power = r.status; r.status = ''; }
    if (!picked && (V.entity_status === 'none' || (V.entity_power && V.entity_power !== 'none' && !entity) || (root && isPower(hass, root)))) r.status = '';
    if (!r.status && !r.power && root) r.status = root;
    r.plug = !r.status && !!r.power;
    if (((hass.entities || {})[r.status] || {}).platform === 'miele') _miele[r.status] = 1;
    r.main = r.status || r.power || root;
    r.type = V.appliance_type || typeOf(hass, root) || typeOf(hass, r.main) || 'washer';
    r.watch = fam.filter(function (id) {
      var k = keyOf(hass, id), a = attr(hass, id);
      return /^(salt_lack|salt_nearly_empty|rinse_aid_lack|rinse_aid_nearly_empty|rinse_refill|salt_level|rinse_aid_level|rinse_level|whirlpool_tank|detergent_level|softener_level)$/.test(k)
        || (/^binary_sensor\./.test(id) && a.device_class === 'problem' && k !== 'notification_active');
    });
    if (ix.res && hass.states[r.main]) ix.res[sig] = r;
    return r;
  }

  function find(hass) {
    hass = hassOr(hass);
    if (!hass || !hass.states) return [];
    var ix = index(hass), out = [], seen = {};
    var name = function (id, type) {
      var d = (hass.devices || {})[((hass.entities || {})[id] || {}).device_id] || {};
      return d.name_by_user || d.name || attr(hass, id).friendly_name || typeName(type);
    };
    Object.keys(ix.by).forEach(function (d) {
      var ids = ix.by[d].filter(function (id) { return !((hass.entities[id] || {}).hidden); });
      var top = best(hass, ids), dev = (hass.devices || {})[d] || {};
      var pw = top ? '' : ids.filter(function (id) { return isPower(hass, id); })[0] || '';
      if (!top && !pw) return;
      var type = typeOfText([dev.name_by_user, dev.name, dev.model].filter(Boolean).join(' ')) || typeOf(hass, top || pw);
      if (!type) return;
      ids.forEach(function (id) { seen[id] = 1; });
      out.push({ entity: top || pw, name: name(top || pw, type), type: type, plug: !top });
    });
    Object.keys(hass.states).forEach(function (id) {
      var e = (hass.entities || {})[id] || {};
      if (seen[id] || e.device_id || e.hidden || !/^(sensor|binary_sensor|input_select|input_text|input_boolean)\./.test(id)) return;
      var type = typeOfText(id.split('.')[1]);
      if (type && statusScore(hass, id) >= 35) out.push({ entity: id, name: attr(hass, id).friendly_name || typeName(type), type: type, plug: false });
    });
    return out.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  // ── The past ───────────────────────────────────────────────────────────────

  function runsOfStates(list, id) {
    var runs = [], cur = null, gone = 0;
    list.forEach(function (p) {
      var k = kindOf(p.s, id);
      if (k === 'offline') { gone = gone || p.t; return; }
      if (cur && gone && p.t - gone > 3 * HOUR) { cur.e = gone; cur.cut = true; runs.push(cur); cur = null; }
      gone = 0;
      if (k === 'running' || k === 'paused') {
        var was = runs[runs.length - 1];
        if (!cur && was && !was.fin && !was.cut && p.t - was.e < 2 * MIN) { cur = runs.pop(); cur.e = null; }
        if (!cur) cur = { s: p.t, e: null, first: p === list[0] };
      } else if (cur && k !== 'problem') {
        cur.e = p.t; cur.fin = k === 'finished'; cur.cut = CUT.test(plain(p.s));
        runs.push(cur); cur = null;
      }
    });
    if (cur) runs.push(cur);
    return runs.filter(function (r) { return !r.e || r.e - r.s >= (r.fin ? 4 : 10) * MIN; });
  }

  var BUSY_W = 10, PEAK_W = 50;
  function runsOfPower(list, type, now) {
    var gap = (type === 'dishwasher' ? 15 : 5) * MIN, runs = [], cur = null;
    for (var i = 0; i < list.length; i++) {
      var p = list[i], end = i + 1 < list.length ? list[i + 1].t : now;
      if (p.w == null) { if (cur && end - cur.b > 30 * MIN) { runs.push(cur); cur = null; } continue; }
      if (p.w >= BUSY_W) {
        if (cur && p.t - cur.b > gap) { runs.push(cur); cur = null; }
        if (!cur) cur = { s: p.t, b: p.t, max: 0 };
        cur.b = Math.max(cur.b, end); cur.max = Math.max(cur.max, p.m || p.w);
      }
    }
    if (cur) { if (now - cur.b <= gap) cur.live = true; runs.push(cur); }
    return runs.filter(function (r) { return r.max >= PEAK_W && (r.live || r.b - r.s >= 10 * MIN); })
      .map(function (r) { return { s: r.s, e: r.live ? null : r.b, fin: true }; });
  }

  var _past = {};
  function tell() { try { window.dispatchEvent(new CustomEvent('hemma-appliance')); } catch (e) {} }
  function ws(hass, msg) {
    try { return Promise.resolve(hass.callWS(msg)); } catch (e) { return Promise.reject(e); }
  }
  function past(hass, id, plug, time) {
    var P = _past[id] = _past[id] || { list: [], at: 0, ok: false };
    if (!id || P.busy || !hass.callWS || Date.now() - P.at < (P.ok ? 15 : 1) * MIN) return P;
    P.busy = true;
    var now = Date.now(), tail = now - 80 * MIN;
    var hist = ws(hass, { type: 'history/history_during_period', start_time: new Date(plug ? tail : now - 7 * DAY).toISOString(),
      entity_ids: time ? [id, time] : [id], minimal_response: true, no_attributes: true, significant_changes_only: false });
    var stat = plug ? ws(hass, { type: 'recorder/statistics_during_period', start_time: new Date(now - 7 * DAY).toISOString(),
      statistic_ids: [id], period: '5minute', types: ['mean', 'max'] }).catch(function () { return {}; }) : Promise.resolve(null);
    Promise.all([hist, stat]).then(function (r) {
      var list = ((r[0] || {})[id] || []).map(function (x) {
        var t = Number(x.lc != null ? x.lc : x.lu) * 1000;
        return plug ? { t: t, w: watts(hass, id, x.s), s: x.s } : { t: t, s: x.s };
      }).filter(function (x) { return isFinite(x.t); });
      if (plug) {
        var k = /^kW$/.test(String(attr(hass, id).unit_of_measurement || '')) ? 1000 : 1, prev = 0;
        var from = list.length ? list[0].t : now;
        var old = [];
        ((r[1] || {})[id] || []).forEach(function (b) {
          var s = typeof b.start === 'number' ? b.start : Date.parse(b.start), e = typeof b.end === 'number' ? b.end : Date.parse(b.end);
          if (!(s < from)) return;
          if (prev && s - prev > MIN) old.push({ t: prev, w: null });
          old.push({ t: s, w: b.mean == null ? null : b.mean * k, m: b.max == null ? 0 : b.max * k });
          prev = e;
        });
        list = old.concat(list);
      }
      if (time) P.times = ((r[0] || {})[time] || []).map(function (x) { return { t: Number(x.lu != null ? x.lu : x.lc) * 1000, s: x.s }; });
      P.list = list; P.ok = true;
    }).catch(function () {}).then(function () { P.busy = false; P.at = Date.now(); P.v = (P.v || 0) + 1; tell(); });
    return P;
  }
  function live(hass, id, P, plug) {
    var st = hass.states[id];
    if (!st || !P.ok) return P.list;
    var end = P.list[P.list.length - 1], t = Date.parse(plug ? st.last_updated : st.last_changed) || Date.now();
    if (!end || (end.s !== st.state && t > end.t)) {
      P.list.push(plug ? { t: t, w: watts(hass, id, st.state), s: st.state } : { t: t, s: st.state });
      P.v = (P.v || 0) + 1;
    }
    return P.list;
  }
  function stoppedEarly(hass, time, times, x) {
    if (!time || !times || !x.e || x.fin || x.cut) return false;
    var p = times.filter(function (y) { return y.t >= x.s - MIN && y.t < x.e - 5000 && !OFFLINE.test(plain(y.s)); }).pop();
    var end = p && endAt(p.s, attr(hass, time), p.t), left = end == null ? 0 : end - x.e;
    return left > 30 * MIN && left > (x.e - x.s + left) * 0.4;
  }
  function runs(hass, r, now) {
    var id = r.main, P = past(hass, id, r.plug, r.plug ? '' : r.time), list = live(hass, id, P, r.plug), ts = !r.plug && r.time && hass.states[r.time];
    if (ts) {
      var L = P.times = P.times || [];
      if (!L.length || L[L.length - 1].s !== ts.state) L.push({ t: Date.parse(ts.last_updated) || now, s: ts.state });
    }
    if (!P.ok) return null;
    if (r.plug) return runsOfPower(list, r.type, now);
    if (P.rv !== P.v || !P.runs) { P.runs = runsOfStates(list, id); P.runs.forEach(function (x) { if (stoppedEarly(hass, r.time, P.times, x)) x.cut = true; }); P.rv = P.v; }
    return P.runs;
  }
  function doorOpen(s) { return /^(on|open|opened|offen|ajar)$/.test(plain(s)); }
  function openedSince(hass, id, at) {
    var st = hass.states[id];
    if (!st) return false;
    var P = past(hass, id), list = live(hass, id, P);
    if (doorOpen(st.state) && Date.parse(st.last_changed) > at) return true;
    var shut = false;
    return list.some(function (p) {
      if (OFFLINE.test(plain(p.s))) return false;
      if (!doorOpen(p.s)) { shut = true; return false; }
      return shut && p.t > at;
    });
  }

  // ── Now ────────────────────────────────────────────────────────────────────

  function typeName(t) {
    return t === 'dryer' ? T('appliance.dryer', 'Dryer') : t === 'dishwasher' ? T('appliance.dishwasher', 'Dishwasher') : T('appliance.washer', 'Washer');
  }
  var JUNK = /table_\d|course_[0-9a-f]{2}$|^\d+$|^[0-9a-f]{1,2}$|^(unknown|unavailable|none|no_program|not_selected|)$/;
  var PREFIX = /^(dishcare_dishwasher_program_|laundry_care_(washer|dryer|washer_dryer)_program_|dishcare_dishwasher_|laundry_care_(washer_dryer|washer|dryer)_)/;
  function nice(s) {
    return String(s).replace(PREFIX, '').replace(/_/g, ' ').trim().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function say(hass, id) {
    var st = id && hass.states[id];
    if (!st || JUNK.test(plain(st.state))) return '';
    var w = '';
    try { w = hass.formatEntityState ? hass.formatEntityState(st) : ''; } catch (e) {}
    if (w && w !== st.state) return w;
    var u = attr(hass, id).unit_of_measurement;
    return u ? st.state + ' ' + u : nice(st.state);
  }
  function spinOf(hass, id) {
    var s = String((hass.states[id] || {}).state || '');
    return /^\d{3,4}$/.test(s) ? Number(s).toLocaleString((hass.locale || {}).language || hass.language || undefined) + ' rpm' : say(hass, id);
  }
  function optionName(hass, id, o) {
    var w = '';
    try { w = hass.formatEntityState ? hass.formatEntityState(hass.states[id], o) : ''; } catch (e) {}
    return w && w !== o ? w : nice(o);
  }

  var STAGES = {
    washer: [['wash', 55], ['rinse', 25], ['spin', 20]],
    dryer: [['dry', 82], ['cool', 30]],
    dishwasher: [['prewash', 20], ['wash', 34], ['rinse', 21], ['dry', 25]],
  };
  function stageOf(raw, type) {
    var s = plain(raw);
    if (OFFLINE.test(s) || /not_running|finish|^end|complete|delay|protection/.test(s)) return '';
    if (type === 'dryer') return /cool|crease|wrinkle/.test(s) ? 'cool' : /dry|heat|tumbl|air/.test(s) ? 'dry' : '';
    if (type === 'dishwasher' && /pre_?(wash|dish|rins|heat|treat|drain)|soak/.test(s)) return 'prewash';
    if (/rins|softening/.test(s)) return 'rinse';
    if (type !== 'dishwasher' && /spin|drain/.test(s)) return 'spin';
    if (/dry|air|vent/.test(s)) return 'dry';
    return /wash|soak|weigh|detect|sens|clean|heat|fill|disinfect|steam/.test(s) ? 'wash' : '';
  }
  function stageName(k) {
    return { wash: T('appliance.stage.wash', 'Wash'), rinse: T('appliance.stage.rinse', 'Rinse'), spin: T('appliance.stage.spin', 'Spin'),
      dry: T('appliance.stage.dry', 'Dry'), cool: T('appliance.stage.cool', 'Cool Down'), prewash: T('appliance.stage.prewash', 'Prewash') }[k] || '';
  }
  function stageDoing(k) {
    return { wash: T('appliance.washing', 'Washing'), rinse: T('appliance.rinsing', 'Rinsing'), spin: T('appliance.spinning', 'Spinning'),
      dry: T('appliance.drying', 'Drying'), cool: T('appliance.cooling', 'Cooling Down'), prewash: T('appliance.prewashing', 'Prewashing') }[k] || '';
  }
  function steps(type, stage, pct) {
    var L = STAGES[type].slice();
    if (type === 'washer' && stage === 'dry') L.push(['dry', 60]);
    var sum = L.reduce(function (n, x) { return n + x[1]; }, 0), at = 0, i = L.map(function (x) { return x[0]; }).indexOf(stage);
    if (i < 0) return null;
    return L.map(function (x, n) {
      var share = x[1] / sum * 100, f = n < i ? 1 : n > i ? 0 : pct == null ? 0.5 : Math.min(0.96, Math.max(0.04, (pct - at) / share));
      at += share;
      return { id: x[0], name: stageName(x[0]), share: x[1], fill: f, now: n === i };
    });
  }

  function endOf(hass, id) {
    var st = id && hass.states[id];
    if (!st || OFFLINE.test(plain(st.state))) return null;
    return endAt(st.state, st.attributes || {}, Date.parse(st.last_updated) || Date.now());
  }
  function endAt(s, a, seen) {
    var n;
    if (a.device_class === 'timestamp' || /^\d{4}-\d\d-\d\d[T ]/.test(s)) { n = Date.parse(s); return isFinite(n) ? n : null; }
    var hm = /^(\d+):(\d\d)(?::(\d\d))?$/.exec(s);
    if (hm) return seen + (Number(hm[1]) * 60 + Number(hm[2])) * MIN;
    n = parseFloat(s);
    if (!isFinite(n) || n < 0) return null;
    var u = String(a.unit_of_measurement || '').toLowerCase();
    return seen + n * (/^s(ec|econds?)?$/.test(u) ? 1000 : /^(h|hr|hours?)$/.test(u) ? HOUR : MIN);
  }

  function span(min) {
    min = Math.max(0, Math.round(min));
    var h = Math.floor(min / 60), m = min % 60;
    return !h ? T('appliance.min', '{n} min', { n: m }) : !m ? T('appliance.h', '{h}h', { h: h }) : T('appliance.h_m', '{h}h {m}m', { h: h, m: m });
  }

  function troubles(hass, r, state, raw) {
    var out = [], st = hass.states, low = {};
    var open = r.door && st[r.door] && doorOpen(st[r.door].state);
    if (open && state === 'paused') out.push({ kind: 'door', hard: true, icon: 'door-open', title: T('appliance.door_open', 'Door Open'), sub: T('appliance.close_door', 'Close it to continue') });
    r.watch.forEach(function (id) {
      var k = keyOf(hass, id), s = plain((st[id] || {}).state);
      if (OFFLINE.test(s)) return;
      if (/^binary_sensor\./.test(id) && k !== 'rinse_refill') {
        if (s === 'on') out.push({ kind: 'fault', hard: true, icon: 'warning', entity: id, title: attr(hass, id).friendly_name || T('appliance.problem', 'Problem'), sub: '' });
        return;
      }
      var n = parseFloat(s), lack = /_lack$/.test(k) || s === 'empty';
      var hit = s === 'present' || s === 'on' || s === 'low' || s === 'empty' || (isFinite(n) && /_level$/.test(k) && attr(hass, id).unit_of_measurement === '%' && n <= 10);
      var what = /salt/.test(k) ? 'salt' : /rinse/.test(k) ? 'rinse' : 'soap';
      if (hit && (!low[what] || lack)) low[what] = { lack: lack, id: id };
    });
    Object.keys(low).forEach(function (w) {
      out.push({ kind: w, hard: false, icon: 'drop', entity: low[w].id,
        title: w === 'salt' ? T('appliance.salt_low', 'Salt Low') : w === 'rinse' ? T('appliance.rinse_low', 'Rinse Aid Low') : T('appliance.soap_low', 'Detergent Low'),
        sub: low[w].lack ? T('appliance.refill_now', 'Refill now') : T('appliance.refill_soon', 'Refill soon') });
    });
    if (state === 'problem' && !out.some(function (x) { return x.hard; })) {
      if (open) out.unshift({ kind: 'door', hard: true, icon: 'door-open', title: T('appliance.door_open', 'Door Open'), sub: T('appliance.close_door', 'Close it to continue') });
      else out.unshift({ kind: 'fault', hard: true, icon: 'warning', entity: r.status, title: raw && !/^(error|failure|problem|fault|actionrequired|action_required)$/.test(plain(raw)) ? say(hass, r.status) : T('appliance.stopped', 'Stopped'),
        sub: T('appliance.check_display', 'Check its display') });
    }
    return out;
  }

  function usable(hass, id) { var s = id && hass.states[id]; return !!s && s.state !== 'unavailable'; }
  function actions(hass, r) {
    var out = {}, opt = function (re) {
      if (!usable(hass, r.mode)) return null;
      var o = (attr(hass, r.mode).options || []).filter(function (x) { return re.test(plain(x)); })[0];
      return o ? { domain: 'select', service: 'select_option', data: { entity_id: r.mode, option: o } } : null;
    }, press = function (id) { return usable(hass, id) ? { domain: 'button', service: 'press', data: { entity_id: id } } : null; };
    out.pause = press(r.pause) || opt(/^pause$/);
    out.resume = press(r.resume) || (r.resume ? null : press(r.start)) || opt(/^(resume|run|start)$/);
    var ok = !r.remote || ((hass.states[r.remote] || {}).state === 'on');
    out.start = ok ? press(r.start) || opt(/^(run|start)$/) : null;
    return out;
  }

  function emptiedAt(id) {
    var n = window._hemmaNotify;
    return (n && n.clearedAt && n.clearedAt('hemma:emptied:' + id)) || 0;
  }
  function markEmptied(id, at) {
    var n = window._hemmaNotify;
    if (n && n.setCleared) n.setCleared('hemma:emptied:' + id, Math.max(at || 0, Date.now()));
    tell();
  }

  function model(hass, entity, V) {
    hass = hassOr(hass); V = V || {};
    var m = { type: V.appliance_type || 'washer', state: 'offline', raw: '', left: null, end: null, pct: null, stage: '', steps: null,
      program: '', programSub: '', door: '', problems: [], runs: [], last: null, started: null, finishedAt: null, actions: {} };
    if (!hass || !hass.states || !(entity || V.entity_status || V.entity_power)) return m;
    if (!hass.entities && _last && _last.entities) hass = { states: hass.states, entities: _last.entities, devices: _last.devices, callWS: _last.callWS && _last.callWS.bind(_last), formatEntityState: _last.formatEntityState };
    var now = Date.now(), r = parts(hass, entity, V), st = hass.states[r.main];
    m.parts = r; m.type = r.type; m.id = r.main; m.plug = r.plug;
    if (!st) return m;
    m.raw = st.state;
    var R = runs(hass, r, now), done = (R || []).filter(function (x) { return x.e; }), open = R && R.length && !R[R.length - 1].e ? R[R.length - 1] : null;
    m.ready = !!R; m.runs = done; m.last = done[done.length - 1] || null;
    if (r.plug) {
      var w = watts(hass, r.power, st.state);
      m.watts = w;
      m.state = w == null ? 'offline' : R ? (open ? 'running' : 'off') : w >= PEAK_W ? 'running' : 'off';
    } else {
      m.state = kindOf(st.state, r.status);
      if (m.state === 'offline' && R) {
        var known = _past[r.main].list.filter(function (p) { return !OFFLINE.test(plain(p.s)); }).pop();
        if (known && /^(off|ready|finished)$/.test(kindOf(known.s, r.status))) m.state = 'off';
      }
    }
    var going = m.state === 'running' || m.state === 'paused' || (m.state === 'problem' && !!open);
    if (!going && m.state !== 'problem' && m.state !== 'delayed') {
      var at = m.last && !m.last.cut ? m.last.e : m.state === 'finished' && !m.last ? Date.parse(st.last_changed) || now : null;
      var until = V.finished_until || '', cap = until === '1h' ? HOUR : DAY;
      var show = at && (R || m.state === 'finished') && until !== 'off' && now - at < cap && emptiedAt(r.main) < at
        && !(until !== '1h' && until !== 'emptied' && r.door && openedSince(hass, r.door, at));
      m.finishedAt = at;
      m.state = show ? 'finished' : m.state === 'finished' ? 'off' : m.state;
    }
    if (going || m.state === 'delayed') {
      m.end = endOf(hass, r.time);
      if (m.end != null) {
        var from = m.state === 'paused' || m.state === 'problem' ? Math.min(now, Date.parse(st.last_changed) || now) : now;
        m.left = Math.max(0, Math.round((m.end - from) / MIN));
      }
    }
    if (going) {
      m.started = open && !open.first ? open.s : null;
      var pr = r.progress && parseFloat((hass.states[r.progress] || {}).state);
      if (r.progress && isFinite(pr)) m.pct = pr;
      else if (m.started && m.end && m.end > m.started) m.pct = (m.end - m.left * MIN < m.started ? 0 : 1 - m.left * MIN / (m.end - m.started)) * 100;
      if (m.pct != null) m.pct = Math.max(0, Math.min(99, Math.round(m.pct)));
      m.stage = stageOf((hass.states[r.phase] || {}).state, r.type) || (r.phase ? '' : stageOf(/^(run|running)$/.test(plain(st.state)) ? '' : st.state, r.type));
      if (m.stage) m.steps = steps(r.type, m.stage, m.pct);
    }
    if (r.door && hass.states[r.door] && !OFFLINE.test(plain(hass.states[r.door].state))) m.door = doorOpen(hass.states[r.door].state) ? 'open' : /lock/.test(plain(hass.states[r.door].state)) ? 'locked' : 'closed';
    m.problems = troubles(hass, r, m.state, st.state);
    if (m.state === 'paused' && m.problems.some(function (x) { return x.hard; })) { m.state = 'problem'; m.halted = true; }
    m.program = say(hass, r.program) || say(hass, r.chooser);
    m.programSub = [say(hass, r.temp), spinOf(hass, r.spin)].filter(Boolean).join(', ');
    m.remote = r.remote && hass.states[r.remote] ? hass.states[r.remote].state === 'on' : null;
    m.actions = actions(hass, r);
    m.lit = /^(running|paused|finished|problem)$/.test(m.state);
    m.word = wordOf(m, false); m.sub = wordOf(m, true);
    return m;
  }

  function wordOf(m, tile) {
    if (m.state === 'running') {
      if (tile && m.left != null) return m.left > 0 ? T('appliance.left', '{time} left', { time: span(m.left) }) : T('appliance.almost_done', 'Almost Done');
      return tile && m.stage ? stageDoing(m.stage) : T('appliance.running', 'Running');
    }
    if (m.state === 'problem') {
      var n = m.problems.length;
      return tile || n < 2 ? T('appliance.needs_attention', 'Needs Attention') : T('appliance.n_need_attention', '{n} Need Attention', { n: n });
    }
    return { paused: T('appliance.paused', 'Paused'), finished: T('appliance.finished', 'Finished'), delayed: T('appliance.scheduled', 'Scheduled'),
      ready: T('appliance.ready', 'Ready'), off: T('appliance.off', 'Off') }[m.state] || T('appliance.offline', 'Unavailable');
  }

  // ── Energy, only when a popup asks ─────────────────────────────────────────

  function change(hass, id, from, to, period) {
    var q = { type: 'recorder/statistics_during_period', start_time: new Date(from).toISOString(), statistic_ids: [id], period: period, types: ['change'], units: { energy: 'kWh' } };
    if (to) q.end_time = new Date(to).toISOString();
    return ws(hass, q).then(function (x) {
      var L = (x || {})[id] || [];
      return L.length ? L.reduce(function (n, b) { return n + Math.max(0, b.change || 0); }, 0) : null;
    }).catch(function () { return null; });
  }
  function price(hass) {
    return ws(hass, { type: 'energy/get_prefs' }).then(function (p) {
      var out = null;
      ((p && p.energy_sources) || []).forEach(function (s) {
        if (out != null || s.type !== 'grid') return;
        (Array.isArray(s.flow_from) ? s.flow_from : [s]).forEach(function (f) {
          if (out != null) return;
          var n = f.number_energy_price != null ? Number(f.number_energy_price) : f.entity_energy_price ? parseFloat((hass.states[f.entity_energy_price] || {}).state) : NaN;
          if (isFinite(n)) out = n;
        });
      });
      return out;
    }).catch(function () { return null; });
  }
  function kwh(hass, id) {
    var n = parseFloat((hass.states[id] || {}).state), u = String(attr(hass, id).unit_of_measurement || 'kWh').toLowerCase();
    return isFinite(n) ? n * (u === 'wh' ? 0.001 : u === 'mwh' ? 1000 : 1) : null;
  }
  function detail(hass, m) {
    hass = hassOr(hass);
    var r = m.parts || {}, out = { cycle: null, today: null, month: null, cost: null };
    var day = new Date(); day.setHours(0, 0, 0, 0);
    var first = new Date(day); first.setDate(1);
    var five = 5 * MIN, from = m.state === 'finished' && m.last ? m.last.s : m.started, to = m.state === 'finished' && m.last ? m.last.e + five : null;
    var wait = [];
    if (r.cycleEnergy) out.cycle = kwh(hass, r.cycleEnergy);
    else if (r.energy && from) wait.push(change(hass, r.energy, Math.floor(from / five) * five, to, '5minute').then(function (v) { out.cycle = v; }));
    if (r.energy && r.energy !== r.cycleEnergy) wait.push(change(hass, r.energy, day.getTime(), null, '5minute').then(function (v) { out.today = v; }));
    if (r.monthEnergy) out.month = kwh(hass, r.monthEnergy);
    else if (r.energy && r.energy !== r.cycleEnergy) wait.push(change(hass, r.energy, first.getTime(), null, 'day').then(function (v) { out.month = v; }));
    if (r.energy || r.cycleEnergy) wait.push(price(hass).then(function (v) { out.price = v; }));
    return Promise.all(wait).then(function () {
      if (out.price != null && out.cycle != null) out.cost = out.price * out.cycle;
      return out;
    });
  }
  function trace(m, ms) {
    var P = _past[m.parts && m.parts.power], from = Date.now() - ms;
    if (!P || !P.ok || !m.plug) return [];
    var L = P.list.filter(function (p) { return p.w != null; }), out = L.filter(function (p) { return p.t >= from; }), head = L.filter(function (p) { return p.t < from; }).pop();
    if (head) out.unshift({ t: from, w: head.w });
    return out;
  }
  function weekly(m) { return m.runs.filter(function (x) { return !x.cut && x.e > Date.now() - 7 * DAY; }).length; }

  window.hemmaAppliance = { find: find, model: model, parts: parts, detail: detail, trace: trace, weekly: weekly, span: span, typeName: typeName, stageDoing: stageDoing,
    optionName: optionName, say: say, markEmptied: markEmptied, past: past, _kind: kindOf, _type: typeOfText, _runs: runsOfStates, _power: runsOfPower, _reset: function () { _past = {}; _idx = { src: null }; } };
})();

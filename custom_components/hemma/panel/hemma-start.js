(() => {
  if (window.__hemmaStart) return;
  window.__hemmaStart = true;
  const born = Date.now(), WINDOW = 180000;
  let lost = 0, firstDone = false, path = "";
  const here = () => location.pathname.split("/")[1] || "";
  const go = () => {
    history.replaceState(null, "", "/hemma");
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: true } }));
  };
  const tick = () => {
    const ha = document.querySelector("home-assistant"), h = ha && ha.hass;
    if (!h || !h.panels) return;
    const p = here(), has = !!h.panels.hemma;
    if (path && p !== path && p !== "hemma" && lost && has) lost = 0;
    path = p;
    if (p === "hemma") { lost = has ? 0 : Date.now(); firstDone = true; return; }
    if (lost && has && Date.now() - lost < WINDOW) { lost = 0; go(); return; }
    if (lost && Date.now() - lost >= WINDOW) lost = 0;
    if (!firstDone && has && Date.now() - born < WINDOW && ["", "home", "lovelace"].includes(p)) {
      const want = (h.userData && h.userData.default_panel) || (h.systemData && h.systemData.default_panel);
      if (want === "hemma") { firstDone = true; go(); }
    }
  };
  setInterval(tick, 1000);
})();

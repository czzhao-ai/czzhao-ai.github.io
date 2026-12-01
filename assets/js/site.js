/* Theme toggle: light -> dark -> follow system. Everything else is static HTML. */
(function () {
  "use strict";

  var KEY = "theme";
  var root = document.documentElement;

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function write(value) {
    try {
      if (value) { localStorage.setItem(KEY, value); }
      else { localStorage.removeItem(KEY); }
    } catch (e) { /* private mode, blocked storage — the page still works */ }
  }

  function systemIsDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function currentIsDark() {
    var set = root.getAttribute("data-theme");
    if (set === "dark") { return true; }
    if (set === "light") { return false; }
    return systemIsDark();
  }

  function apply(value) {
    if (value) { root.setAttribute("data-theme", value); }
    else { root.removeAttribute("data-theme"); }
    var btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label",
        currentIsDark() ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  function init() {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) { return; }
    apply(read());

    btn.addEventListener("click", function () {
      var next = currentIsDark() ? "light" : "dark";
      // Returning to the system preference clears the override entirely.
      if ((next === "dark" && systemIsDark()) || (next === "light" && !systemIsDark())) {
        next = null;
      }
      write(next);
      apply(next);
    });

    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () { if (!read()) { apply(null); } };
      if (mq.addEventListener) { mq.addEventListener("change", onChange); }
      else if (mq.addListener) { mq.addListener(onChange); }
    }
  }

  /* ---- Publications: Selected / All -------------------------------------
     Progressive enhancement. The markup ships both lists visible, each with
     its own heading, and the switch hidden. Only once this runs does the
     switch appear and one panel get hidden — so with no JS the page still
     shows every publication. */
  function initPubSwitch() {
    var sw = document.getElementById("pub-switch");
    var tabSel = document.getElementById("tab-selected");
    var tabAll = document.getElementById("tab-all");
    var panelSel = document.getElementById("panel-selected");
    var panelAll = document.getElementById("panel-all");
    if (!sw || !tabSel || !tabAll || !panelSel || !panelAll) { return; }

    var tabs = [tabSel, tabAll];
    var panels = [panelSel, panelAll];

    function show(i, moveFocus) {
      for (var n = 0; n < tabs.length; n++) {
        var on = n === i;
        tabs[n].setAttribute("aria-selected", on ? "true" : "false");
        tabs[n].tabIndex = on ? 0 : -1;
        panels[n].hidden = !on;
      }
      if (moveFocus) { tabs[i].focus(); }
    }

    // The per-panel headings are redundant once the switch labels the view.
    var h = document.querySelectorAll(".js-hide");
    for (var k = 0; k < h.length; k++) { h[k].hidden = true; }

    sw.hidden = false;
    show(0, false);

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { show(i, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { next = (i + 1) % tabs.length; }
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { next = (i - 1 + tabs.length) % tabs.length; }
        else if (e.key === "Home") { next = 0; }
        else if (e.key === "End") { next = tabs.length - 1; }
        if (next !== null) { e.preventDefault(); show(next, true); }
      });
    });

    // A deep link to a paper must not land on a hidden panel.
    function revealHash() {
      var id = (location.hash || "").slice(1);
      if (!id) { return; }
      var el = document.getElementById(id);
      if (!el) { return; }
      if (panelAll.contains(el) && panelAll.hidden) { show(1, false); }
      else if (panelSel.contains(el) && panelSel.hidden) { show(0, false); }
    }
    revealHash();
    window.addEventListener("hashchange", revealHash);
  }

  function boot() { init(); initPubSwitch(); }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

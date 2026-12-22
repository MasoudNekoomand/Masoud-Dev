/* ==========================================================================
   prefs.js
   Loaded in <head> (blocking) so the saved theme and language are applied
   to <html> before the first paint — no flash of the wrong theme or
   language. main.js takes over afterwards for runtime switching.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var themeMode = "system";
  var lang = "en";

  try {
    themeMode = window.localStorage.getItem("mn-theme-mode") || "system";
    lang = window.localStorage.getItem("mn-lang") || "en";
  } catch (e) {
    /* localStorage can be unavailable (privacy mode / file://) — use defaults */
  }

  if (themeMode !== "light" && themeMode !== "dark" && themeMode !== "system") {
    themeMode = "system";
  }

  var prefersLight =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches;

  root.dataset.themeMode = themeMode;
  root.dataset.theme = themeMode === "system" ? (prefersLight ? "light" : "dark") : themeMode;

  if (lang === "fa") {
    root.lang = "fa";
    root.dir = "rtl";
  } else {
    root.lang = "en";
    root.dir = "ltr";
  }
})();

(function () {
  var STORAGE_KEY = "kabu_lang";

  function normalizeLang(value) {
    if (!value) return null;
    var lower = String(value).toLowerCase().trim();
    if (lower === "tr" || lower.indexOf("tr-") === 0) return "tr";
    if (lower === "en" || lower.indexOf("en-") === 0) return "en";
    return null;
  }

  function getQueryLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      return normalizeLang(params.get("lang"));
    } catch (_) {
      return null;
    }
  }

  function getStoredLang() {
    try {
      return normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    } catch (_) {
      return null;
    }
  }

  function saveLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }

  function detectLang() {
    var fromQuery = getQueryLang();
    if (fromQuery) return fromQuery;

    var fromStorage = getStoredLang();
    if (fromStorage) return fromStorage;

    var navLang = (navigator.language || navigator.userLanguage || "en").toLowerCase();
    return navLang.indexOf("tr") === 0 ? "tr" : "en";
  }

  function syncButtons(lang) {
    var buttons = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isActive = btn.getAttribute("data-set-lang") === lang;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    }
  }

  function applyLang(lang, persist) {
    var safeLang = lang === "tr" ? "tr" : "en";
    var root = document.documentElement;
    root.dataset.lang = safeLang;
    root.lang = safeLang;

    var nextTitle = root.getAttribute("data-title-" + safeLang);
    if (nextTitle) {
      document.title = nextTitle;
    }

    if (persist) {
      saveLang(safeLang);
    }

    syncButtons(safeLang);
  }

  var initialLang = detectLang();
  applyLang(initialLang, Boolean(getQueryLang()));

  document.addEventListener("DOMContentLoaded", function () {
    syncButtons(document.documentElement.dataset.lang || initialLang);
  });

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== "function") return;
    var btn = target.closest("[data-set-lang]");
    if (!btn) return;
    var chosen = btn.getAttribute("data-set-lang");
    if (chosen === "tr" || chosen === "en") {
      applyLang(chosen, true);
    }
  });
})();

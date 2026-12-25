(function () {
  "use strict";

  // Merkezi KabuSoftware bağlantıları:
  // YouTube kanalı açıldığında youtube alanına kanal URL'sini eklemeniz yeterlidir.
  window.KABU_CONFIG = {
    social: {
      instagram: "https://instagram.com/israprayertimes",
      youtube: ""
    },
    stores: {
      isra: {
        googlePlay: "https://play.google.com/store/apps/details?id=com.kabusoftware.isra",
        appStore: ""
      },
      sunnio: {
        googlePlay: "https://play.google.com/store/apps/details?id=com.kabusoftware.sunnio",
        appStore: ""
      }
    }
  };

  function getLang() {
    return document.documentElement.dataset.lang === "en" ? "en" : "tr";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var modalEl = null;
  var lastFocused = null;

  function ensureModal() {
    if (modalEl) return modalEl;

    var el = document.createElement("div");
    el.className = "kabu-modal";
    el.id = "kabu-info-modal";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "kabu-modal-title");
    el.hidden = true;

    el.innerHTML =
      '<div class="kabu-modal-card">' +
      '  <button type="button" class="kabu-modal-close" data-kabu-close aria-label="Close">&times;</button>' +
      '  <div class="kabu-modal-icon" id="kabu-modal-icon" aria-hidden="true"></div>' +
      '  <span class="kabu-modal-kicker" id="kabu-modal-kicker"></span>' +
      '  <h2 class="kabu-modal-title" id="kabu-modal-title"></h2>' +
      '  <p class="kabu-modal-body" id="kabu-modal-body"></p>' +
      '  <div class="kabu-modal-actions" id="kabu-modal-actions"></div>' +
      "</div>";

    document.body.appendChild(el);

    el.addEventListener("click", function (event) {
      if (event.target === el || event.target.closest("[data-kabu-close]")) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modalEl && !modalEl.hidden) {
        closeModal();
      }
    });

    modalEl = el;
    return modalEl;
  }

  function closeModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  function openModal(opts) {
    var modal = ensureModal();
    lastFocused = document.activeElement;

    modal.querySelector("#kabu-modal-icon").innerHTML = opts.iconHtml || "";
    modal.querySelector("#kabu-modal-kicker").textContent = opts.kicker || "";
    modal.querySelector("#kabu-modal-title").textContent = opts.title || "";
    modal.querySelector("#kabu-modal-body").textContent = opts.body || "";

    var actionsEl = modal.querySelector("#kabu-modal-actions");
    actionsEl.innerHTML = opts.actionsHtml || "";

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    var closeBtn = modal.querySelector("[data-kabu-close]");
    if (closeBtn) closeBtn.focus();
  }

  var APPLE_SVG =
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.82 1.14-1.97 1.01-3.12-.98.04-2.17.65-2.87 1.47-.62.72-1.17 1.89-1.02 3.01 1.09.08 2.2-.54 2.88-1.36z"/>' +
    "</svg>";

  var PLAY_SVG =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M3.61 1.814L13.793 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .61-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.802 8.99l-2.302 2.302-8.636-8.634z"/>' +
    "</svg>";

  var INSTAGRAM_SVG =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>' +
    '<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>' +
    '<line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>' +
    "</svg>";

  var YOUTUBE_SVG =
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.08 0 12 0 12s0 3.92.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/>' +
    "</svg>";

  function showAppStoreSoon(appTr, appEn, playUrl, appKey) {
    var lang = getLang();
    var isIsra = appKey === "isra";
    var igUrl = isIsra ? window.KABU_CONFIG.social.instagram : "";
    var appName = lang === "en" ? (appEn || appTr) : appTr;

    var kicker = "iOS App Store";
    var title =
      lang === "en"
        ? appName + " — Coming Soon to App Store!"
        : appName + " — Yakında App Store'da!";
    var body;
    if (isIsra && igUrl) {
      body =
        lang === "en"
          ? appName +
            " is not available on the App Store yet. Our iOS release is on the way — in the meantime, you can download the Android version from Google Play or follow us on Instagram for launch updates."
          : appName +
            " şu an App Store'da yer almıyor. iOS sürümü üzerinde çalışmalarımız sürüyor; yakında App Store'da yayında olacak! Bu sürede Android sürümünü Google Play'den indirebilir veya duyurular için Instagram'dan takip edebilirsiniz.";
    } else {
      body =
        lang === "en"
          ? appName +
            " is not available on the App Store yet. Our iOS release is on the way — in the meantime, you can download the Android version from Google Play."
          : appName +
            " şu an App Store'da yer almıyor. iOS sürümü üzerinde çalışmalarımız sürüyor; yakında App Store'da yayında olacak! Bu sürede Android sürümünü Google Play'den indirebilirsiniz.";
    }

    var actions = "";
    if (playUrl) {
      actions +=
        '<a class="btn btn-primary" href="' +
        escapeHtml(playUrl) +
        '" target="_blank" rel="noopener noreferrer">' +
        PLAY_SVG +
        "<span>" +
        (lang === "en" ? "Google Play" : "Google Play") +
        "</span>" +
        "</a>";
    }
    if (igUrl) {
      actions +=
        '<a class="btn btn-social-ig" href="' +
        escapeHtml(igUrl) +
        '" target="_blank" rel="noopener noreferrer">' +
        INSTAGRAM_SVG +
        "<span>@israprayertimes</span>" +
        "</a>";
    }

    openModal({
      iconHtml: APPLE_SVG,
      kicker: kicker,
      title: title,
      body: body,
      actionsHtml: actions
    });
  }

  function showYoutubeSoon() {
    var lang = getLang();
    var igUrl = window.KABU_CONFIG.social.instagram;

    var kicker = "YouTube";
    var title =
      lang === "en"
        ? "YouTube Channel Coming Soon!"
        : "YouTube Kanalımız Çok Yakında!";
    var body =
      lang === "en"
        ? "Our official YouTube channel is not live yet. App tutorials, promo videos, and updates will be shared there soon. Meanwhile, follow @israprayertimes on Instagram."
        : "YouTube kanalımız henüz yayına açılmadı. Uygulama tanıtımları, kullanım rehberleri ve yenilikler çok yakında burada olacak. Şimdilik güncel paylaşımlar için Instagram'da @israprayertimes hesabını takip edebilirsiniz.";

    var actions = "";
    if (igUrl) {
      actions +=
        '<a class="btn btn-primary" href="' +
        escapeHtml(igUrl) +
        '" target="_blank" rel="noopener noreferrer">' +
        INSTAGRAM_SVG +
        "<span>" +
        (lang === "en" ? "Follow @israprayertimes" : "@israprayertimes Takip Et") +
        "</span>" +
        "</a>";
    }

    openModal({
      iconHtml: YOUTUBE_SVG,
      kicker: kicker,
      title: title,
      body: body,
      actionsHtml: actions
    });
  }

  function syncSocialLinks() {
    var social = window.KABU_CONFIG.social || {};
    var nodes = document.querySelectorAll("[data-social]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute("data-social");
      var url = social[key];
      if (url && el.tagName === "A") {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
        var badges = el.querySelectorAll(".pill-soon, .soon-badge");
        for (var j = 0; j < badges.length; j++) {
          badges[j].hidden = true;
        }
      }
    }
  }

  document.addEventListener("DOMContentLoaded", syncSocialLinks);

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== "function") return;

    var appStoreBtn = target.closest("[data-appstore-soon]");
    if (appStoreBtn) {
      event.preventDefault();
      var appKey = appStoreBtn.getAttribute("data-app-key");
      var storeCfg = appKey && window.KABU_CONFIG.stores[appKey];
      if (storeCfg && storeCfg.appStore) {
        window.open(storeCfg.appStore, "_blank", "noopener,noreferrer");
        return;
      }
      var appTr = appStoreBtn.getAttribute("data-appstore-soon") || "KabuSoftware";
      var appEn = appStoreBtn.getAttribute("data-appstore-soon-en") || appTr;
      var playUrl =
        appStoreBtn.getAttribute("data-play-url") ||
        (storeCfg && storeCfg.googlePlay) ||
        "";
      showAppStoreSoon(appTr, appEn, playUrl, appKey);
      return;
    }

    var socialBtn = target.closest("[data-social]");
    if (socialBtn) {
      var key = socialBtn.getAttribute("data-social");
      var url = (window.KABU_CONFIG.social || {})[key];
      if (url) {
        if (socialBtn.tagName !== "A") {
          event.preventDefault();
          window.open(url, "_blank", "noopener,noreferrer");
        }
        return;
      }
      if (key === "youtube") {
        event.preventDefault();
        showYoutubeSoon();
      }
    }
  });
})();

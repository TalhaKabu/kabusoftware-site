(function () {
  function currentLang() {
    return document.documentElement.dataset.lang === "en" ? "en" : "tr";
  }

  function extractYoutubeId(input) {
    if (!input) return "";
    var raw = String(input).trim();
    if (!raw) return "";
    if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
    try {
      var url = new URL(raw);
      if (url.hostname.indexOf("youtu.be") !== -1) {
        return url.pathname.replace("/", "").slice(0, 11);
      }
      if (url.pathname.indexOf("/shorts/") === 0) {
        return url.pathname.split("/")[2] || "";
      }
      if (url.pathname.indexOf("/embed/") === 0) {
        return url.pathname.split("/")[2] || "";
      }
      return url.searchParams.get("v") || "";
    } catch (_) {
      return "";
    }
  }

  function initPromoPlayer() {
    var shell = document.getElementById("isra-promo-player");
    if (!shell) return;
    var videoId = extractYoutubeId(shell.getAttribute("data-youtube-id"));
    var playBtn = shell.querySelector("[data-promo-play]");
    var screen = shell.querySelector(".phone-screen");
    var placeholderText = shell.querySelector("[data-promo-status]");
    if (!playBtn || !screen) return;

    if (!videoId) {
      playBtn.classList.add("is-placeholder");
      playBtn.setAttribute("aria-disabled", "true");
      return;
    }

    if (placeholderText) {
      placeholderText.textContent = currentLang() === "en" ? "Watch Promo (0:28)" : "Tanıtımı İzle (0:28)";
    }

    playBtn.addEventListener("click", function () {
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?rel=0&autoplay=1";
      iframe.title = "Isra Promo Video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      screen.innerHTML = "";
      screen.appendChild(iframe);
    });
  }

  function initScreenshotsCarousel() {
    var track = document.getElementById("screenshots-track");
    var prevBtn = document.getElementById("shots-prev");
    var nextBtn = document.getElementById("shots-next");
    if (!track || !prevBtn || !nextBtn) return;

    function scrollByCard(dir) {
      var card = track.querySelector(".shot-card");
      var step = card ? card.getBoundingClientRect().width + 16 : 220;
      track.scrollBy({ left: dir * step * 2, behavior: "smooth" });
    }

    function syncArrows() {
      var maxScroll = track.scrollWidth - track.clientWidth - 4;
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft >= maxScroll;
    }

    prevBtn.addEventListener("click", function () { scrollByCard(-1); });
    nextBtn.addEventListener("click", function () { scrollByCard(1); });
    track.addEventListener("scroll", syncArrows, { passive: true });
    window.addEventListener("resize", syncArrows);
    syncArrows();
  }

  function initGuideCarousel() {
    var track = document.getElementById("guide-track");
    var tabsContainer = document.querySelector(".guide-tabs");
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".guide-tab"));
    var slides = Array.prototype.slice.call(document.querySelectorAll(".guide-slide"));
    var prevBtn = document.getElementById("guide-prev");
    var nextBtn = document.getElementById("guide-next");
    var counter = document.getElementById("guide-counter");
    if (!track || !slides.length) return;

    var activeIndex = 0;

    function scrollTabHorizontally(tab) {
      if (!tabsContainer || !tab) return;
      var tabLeft = tab.offsetLeft;
      var tabRight = tabLeft + tab.offsetWidth;
      var viewLeft = tabsContainer.scrollLeft;
      var viewRight = viewLeft + tabsContainer.clientWidth;
      if (tabLeft < viewLeft) {
        tabsContainer.scrollTo({ left: Math.max(0, tabLeft - 8), behavior: "smooth" });
      } else if (tabRight > viewRight) {
        tabsContainer.scrollTo({ left: tabRight - tabsContainer.clientWidth + 8, behavior: "smooth" });
      }
    }

    function setActive(index, syncTabScroll) {
      activeIndex = Math.max(0, Math.min(slides.length - 1, index));
      for (var i = 0; i < tabs.length; i++) {
        var selected = i === activeIndex;
        tabs[i].setAttribute("aria-selected", selected ? "true" : "false");
        if (selected && syncTabScroll) {
          scrollTabHorizontally(tabs[i]);
        }
      }
      if (counter) {
        counter.textContent = (activeIndex + 1) + " / " + slides.length;
      }
      if (prevBtn) prevBtn.disabled = activeIndex === 0;
      if (nextBtn) nextBtn.disabled = activeIndex === slides.length - 1;
    }

    function goToSlide(index) {
      var clamped = Math.max(0, Math.min(slides.length - 1, index));
      var target = slides[clamped];
      if (!target) return;
      track.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
      setActive(clamped, true);
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        goToSlide(index);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(activeIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToSlide(activeIndex + 1);
      });
    }

    var scrollTimer = null;
    track.addEventListener("scroll", function () {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () {
        var center = track.scrollLeft + track.clientWidth / 2;
        var closest = 0;
        var minDist = Infinity;
        for (var i = 0; i < slides.length; i++) {
          var slideCenter = slides[i].offsetLeft + slides[i].offsetWidth / 2;
          var dist = Math.abs(center - slideCenter);
          if (dist < minDist) {
            minDist = dist;
            closest = i;
          }
        }
        setActive(closest, true);
      }, 60);
    }, { passive: true });

    setActive(0, false);
  }

  function initLightbox() {
    var modal = document.getElementById("isra-lightbox");
    if (!modal) return;
    var img = modal.querySelector(".lightbox-img");
    var captionEl = modal.querySelector(".lightbox-caption");
    var countEl = modal.querySelector(".lightbox-count");
    var closeBtn = modal.querySelector(".lightbox-close");
    var prevBtn = modal.querySelector("[data-lb-prev]");
    var nextBtn = modal.querySelector("[data-lb-next]");

    var items = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox-src]"));
    var galleryItems = items.filter(function (el) {
      return el.hasAttribute("data-gallery-item");
    });
    if (!galleryItems.length) galleryItems = items;

    var currentIndex = 0;
    var lastTrigger = null;

    function render(index) {
      currentIndex = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[currentIndex];
      var lang = currentLang();
      var src = item.getAttribute("data-lightbox-src");
      var caption = item.getAttribute("data-caption-" + lang) || item.getAttribute("data-caption-tr") || "";
      img.src = src;
      img.alt = caption;
      captionEl.textContent = caption;
      countEl.textContent = (currentIndex + 1) + " / " + galleryItems.length;
    }

    function openForElement(el) {
      lastTrigger = el;
      var src = el.getAttribute("data-lightbox-src");
      var idx = galleryItems.findIndex(function (g) {
        return g.getAttribute("data-lightbox-src") === src;
      });
      render(idx >= 0 ? idx : 0);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function close() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    items.forEach(function (el) {
      el.addEventListener("click", function () {
        openForElement(el);
      });
    });

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function () { render(currentIndex - 1); });
    nextBtn.addEventListener("click", function () { render(currentIndex + 1); });

    modal.addEventListener("click", function (event) {
      if (event.target === modal) close();
    });

    document.addEventListener("keydown", function (event) {
      if (modal.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") render(currentIndex - 1);
      if (event.key === "ArrowRight") render(currentIndex + 1);
    });

    document.addEventListener("click", function (event) {
      if (modal.hidden) return;
      if (event.target && event.target.closest && event.target.closest("[data-set-lang]")) {
        window.setTimeout(function () { render(currentIndex); }, 0);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPromoPlayer();
    initScreenshotsCarousel();
    initGuideCarousel();
    initLightbox();
  });
})();

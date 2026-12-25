(function () {
  function currentLang() {
    return document.documentElement.dataset.lang === "en" ? "en" : "tr";
  }

  function initPromoPlayer() {
    var shell = document.getElementById("isra-promo-player");
    if (!shell) return;
    var video = document.getElementById("isra-promo-video");
    var overlay = shell.querySelector("[data-promo-overlay]");
    var playBtn = shell.querySelector("[data-promo-play]");
    if (!video || !overlay || !playBtn) return;

    function startPlayback() {
      overlay.hidden = true;
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {});
      }
    }

    playBtn.addEventListener("click", startPlayback);
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) startPlayback();
    });
    video.addEventListener("play", function () {
      overlay.hidden = true;
    });
  }

  function initScreenshotsCarousel() {
    var track = document.getElementById("screenshots-track");
    var prevBtn = document.getElementById("shots-prev");
    var nextBtn = document.getElementById("shots-next");
    var progressFill = document.getElementById("shots-progress-fill");
    if (!track || !prevBtn || !nextBtn) return;

    function scrollByCard(dir) {
      var card = track.querySelector(".shot-card");
      var step = card ? card.getBoundingClientRect().width + 18 : 230;
      track.scrollBy({ left: dir * step * 2, behavior: "smooth" });
    }

    function syncArrows() {
      var maxScroll = track.scrollWidth - track.clientWidth;
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
      if (progressFill) {
        var visibleRatio = track.scrollWidth > 0 ? track.clientWidth / track.scrollWidth : 1;
        var progress = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
        var pct = Math.min(100, Math.max(visibleRatio * 100, (visibleRatio + progress * (1 - visibleRatio)) * 100));
        progressFill.style.width = pct.toFixed(1) + "%";
      }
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
    var progressFill = document.getElementById("guide-progress-fill");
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
      if (progressFill) {
        progressFill.style.width = (((activeIndex + 1) / slides.length) * 100).toFixed(1) + "%";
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

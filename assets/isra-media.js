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
    if (!track) return;

    var isDown = false;
    var startX = 0;
    var startScrollLeft = 0;
    var didDrag = false;

    track.addEventListener("mousedown", function (event) {
      if (event.button !== 0) return;
      isDown = true;
      didDrag = false;
      startX = event.pageX;
      startScrollLeft = track.scrollLeft;
      track.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", function (event) {
      if (!isDown) return;
      var dx = event.pageX - startX;
      if (Math.abs(dx) > 5) {
        didDrag = true;
      }
      if (didDrag) {
        event.preventDefault();
        track.scrollLeft = startScrollLeft - dx;
      }
    });

    function endDrag() {
      if (!isDown) return;
      isDown = false;
      track.classList.remove("is-dragging");
      if (didDrag) {
        window.setTimeout(function () { didDrag = false; }, 40);
      }
    }

    window.addEventListener("mouseup", endDrag);
    window.addEventListener("blur", endDrag);

    track.addEventListener("click", function (event) {
      if (didDrag) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    track.addEventListener("dragstart", function (event) {
      event.preventDefault();
    });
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

  function initGuideSteps() {
    var slides = Array.prototype.slice.call(document.querySelectorAll(".guide-slide"));
    if (!slides.length) return;

    var refreshers = [];

    slides.forEach(function (slide) {
      var trigger = slide.querySelector("[data-guide-phone-trigger]");
      var phoneImg = slide.querySelector("[data-guide-phone-img]");
      var labelEl = slide.querySelector("[data-guide-shot-label]");
      var indexEl = slide.querySelector("[data-guide-shot-index]");
      var prevBtn = slide.querySelector("[data-guide-shot-prev]");
      var nextBtn = slide.querySelector("[data-guide-shot-next]");

      var trSteps = Array.prototype.slice.call(slide.querySelectorAll('[data-i18n="tr"] [data-guide-step]'));
      var enSteps = Array.prototype.slice.call(slide.querySelectorAll('[data-i18n="en"] [data-guide-step]'));
      var primarySteps = trSteps.length ? trSteps : enSteps;
      if (!primarySteps.length || !phoneImg || !trigger) return;

      var screens = primarySteps.map(function (li) {
        return {
          src: li.getAttribute("data-src") || "",
          tr: li.getAttribute("data-caption-tr") || "",
          en: li.getAttribute("data-caption-en") || ""
        };
      });

      var currentStep = 0;

      function applyStep(idx, animate) {
        currentStep = Math.max(0, Math.min(screens.length - 1, idx));
        var screen = screens[currentStep];
        var lang = currentLang();
        var caption = (lang === "en" ? screen.en : screen.tr) || screen.tr;

        trSteps.forEach(function (el, i) {
          var active = i === currentStep;
          el.classList.toggle("is-active", active);
          el.setAttribute("aria-current", active ? "step" : "false");
        });
        enSteps.forEach(function (el, i) {
          var active = i === currentStep;
          el.classList.toggle("is-active", active);
          el.setAttribute("aria-current", active ? "step" : "false");
        });

        trigger.setAttribute("data-lightbox-src", screen.src);
        trigger.setAttribute("data-caption-tr", screen.tr);
        trigger.setAttribute("data-caption-en", screen.en);
        trigger.setAttribute("data-guide-active-index", String(currentStep));

        if (labelEl) labelEl.textContent = caption;
        if (indexEl) indexEl.textContent = (currentStep + 1) + " / " + screens.length;
        if (prevBtn) prevBtn.disabled = currentStep === 0;
        if (nextBtn) nextBtn.disabled = currentStep === screens.length - 1;

        if (phoneImg.getAttribute("src") !== screen.src) {
          if (animate) {
            phoneImg.classList.add("is-swapping");
            window.setTimeout(function () {
              phoneImg.src = screen.src;
              phoneImg.alt = caption;
              phoneImg.classList.remove("is-swapping");
            }, 90);
          } else {
            phoneImg.src = screen.src;
            phoneImg.alt = caption;
          }
        } else {
          phoneImg.alt = caption;
        }
      }

      slide._guideScreens = screens;
      slide._getGuideStep = function () { return currentStep; };

      function bindList(list) {
        list.forEach(function (li, i) {
          li.setAttribute("tabindex", "0");
          li.setAttribute("role", "button");
          li.addEventListener("click", function () {
            applyStep(i, true);
          });
          li.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              applyStep(i, true);
            }
          });
        });
      }

      bindList(trSteps);
      bindList(enSteps);

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          applyStep(currentStep - 1, true);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          applyStep(currentStep + 1, true);
        });
      }

      refreshers.push(function () {
        applyStep(currentStep, false);
      });

      applyStep(0, false);
    });

    document.addEventListener("click", function (event) {
      if (event.target && event.target.closest && event.target.closest("[data-set-lang]")) {
        window.setTimeout(function () {
          refreshers.forEach(function (fn) { fn(); });
        }, 0);
      }
    });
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
    var galleryEls = items.filter(function (el) {
      return el.hasAttribute("data-gallery-item");
    });
    if (!galleryEls.length) galleryEls = items;

    var defaultList = galleryEls.map(function (el) {
      return {
        src: el.getAttribute("data-lightbox-src") || "",
        tr: el.getAttribute("data-caption-tr") || "",
        en: el.getAttribute("data-caption-en") || ""
      };
    });

    var activeList = defaultList;
    var currentIndex = 0;
    var lastTrigger = null;

    function render(index) {
      if (!activeList.length) return;
      currentIndex = (index + activeList.length) % activeList.length;
      var item = activeList[currentIndex];
      var lang = currentLang();
      var caption = (lang === "en" ? item.en : item.tr) || item.tr;
      img.src = item.src;
      img.alt = caption;
      captionEl.textContent = caption;
      countEl.textContent = (currentIndex + 1) + " / " + activeList.length;
    }

    function openForElement(el) {
      lastTrigger = el;
      var slide = el.closest && el.closest(".guide-slide");
      if (slide && slide._guideScreens && slide._guideScreens.length) {
        activeList = slide._guideScreens;
        var startIdx = typeof slide._getGuideStep === "function" ? slide._getGuideStep() : 0;
        render(startIdx);
      } else {
        activeList = defaultList;
        var src = el.getAttribute("data-lightbox-src");
        var idx = activeList.findIndex(function (g) { return g.src === src; });
        render(idx >= 0 ? idx : 0);
      }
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
    initGuideSteps();
    initLightbox();
  });
})();

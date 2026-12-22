/* ==========================================================================
   main.js
   All site interactions:
   1. Helpers: storage, translations, number formatting
   2. Header scroll state, active nav link, back-to-top
   3. Mobile navigation toggle
   4. Theme switch (system / light / dark)
   5. Hero typing effect (restarts on language change)
   6. Scroll-reveal animations
   7. Animated stat counters
   8. Project category filters
   9. Contact form validation + submit feedback
   10. Language switch (English / Persian + RTL)
   11. Footer year + initial state
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ======================================================================
     1. Helpers
     ====================================================================== */
  const THEME_KEY = "mn-theme-mode";
  const LANG_KEY = "mn-lang";
  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (e) {
        /* ignore unavailable storage */
      }
    }
  };

  const translations = window.MN_TRANSLATIONS || { en: {}, fa: {} };
  const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  let currentLang = root.lang === "fa" ? "fa" : "en";

  function lookup(key) {
    const dict = translations[currentLang] || {};
    const fallback = translations.en || {};
    if (hasOwn(dict, key)) return dict[key];
    if (hasOwn(fallback, key)) return fallback[key];
    return "";
  }

  function t(key, vars) {
    let text = lookup(key);
    if (typeof text !== "string") text = String(text);
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, (match, name) =>
        hasOwn(vars, name) ? vars[name] : match
      );
    }
    return text;
  }

  function formatNumber(value) {
    const str = String(value);
    if (currentLang !== "fa") return str;
    return str.replace(/\d/g, (digit) => FA_DIGITS[digit]);
  }

  /* ======================================================================
     2. Header scroll state, active nav link, back-to-top
     ====================================================================== */
  const header = document.getElementById("site-header");
  const backToTop = document.getElementById("back-to-top");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function setActiveLink() {
    if (!sections.length) return;

    const probeY = header.offsetHeight + 130;
    let currentId = sections[0].id;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= probeY) {
        currentId = section.id;
      }
    });

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) currentId = sections[sections.length - 1].id;

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
    });
  }

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    header.classList.toggle("scrolled", y > 12);
    backToTop.classList.toggle("show", y > 520);
    setActiveLink();
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        onScroll();
        scrollTicking = false;
      });
    },
    { passive: true }
  );

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ======================================================================
     3. Mobile navigation
     ====================================================================== */
  const nav = document.getElementById("primary-nav");
  const navToggle = document.getElementById("nav-toggle");
  const navOverlay = document.getElementById("nav-overlay");
  const mobileNavQuery = window.matchMedia("(max-width: 1024px)");

  function updateNavToggleLabel() {
    if (!nav || !navToggle) return;
    const isOpen = nav.classList.contains("open");
    navToggle.setAttribute("aria-label", t(isOpen ? "nav.menuClose" : "nav.menuOpen"));
  }

  function setNav(open) {
    nav.classList.toggle("open", open);
    navToggle.classList.toggle("active", open);
    navOverlay.classList.toggle("show", open);
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
    updateNavToggleLabel();
  }

  function closeNav() {
    if (nav && nav.classList.contains("open")) setNav(false);
  }

  if (nav && navToggle && navOverlay) {
    navToggle.addEventListener("click", () => {
      setNav(!nav.classList.contains("open"));
    });

    navOverlay.addEventListener("click", closeNav);

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        closeNav();
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (!mobileNavQuery.matches) closeNav();
    });
  }

  /* ======================================================================
     4. Theme switch (system / light / dark)
     ====================================================================== */
  const themeBtns = Array.from(document.querySelectorAll(".theme-btn"));
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const schemeMedia = window.matchMedia("(prefers-color-scheme: light)");
  const THEME_MODES = ["system", "light", "dark"];
  let themeMode = "system";

  function resolveTheme(mode) {
    if (mode === "light" || mode === "dark") return mode;
    return schemeMedia.matches ? "light" : "dark";
  }

  function applyTheme(mode) {
    themeMode = THEME_MODES.includes(mode) ? mode : "system";
    const resolved = resolveTheme(themeMode);

    root.dataset.theme = resolved;
    root.dataset.themeMode = themeMode;

    themeBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeMode === themeMode));
    });

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", resolved === "light" ? "#f4f7f9" : "#070a0f");
    }
  }

  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.themeMode;
      storage.set(THEME_KEY, mode);
      applyTheme(mode);
    });
  });

  function onSystemSchemeChange() {
    if (themeMode === "system") applyTheme("system");
  }

  if (typeof schemeMedia.addEventListener === "function") {
    schemeMedia.addEventListener("change", onSystemSchemeChange);
  } else if (typeof schemeMedia.addListener === "function") {
    schemeMedia.addListener(onSystemSchemeChange);
  }

  /* ======================================================================
     5. Hero typing effect (restartable so it follows the active language)
     ====================================================================== */
  const typedEl = document.getElementById("typed-text");
  const TYPE_SPEED = 65;
  const DELETE_SPEED = 32;
  const HOLD_TIME = 1700;
  const GAP_TIME = 380;

  let typingTimer = null;
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function getRoles() {
    const list = lookup("roles");
    return Array.isArray(list) && list.length ? list : ["modern web experiences."];
  }

  function startTyping() {
    if (!typedEl) return;

    window.clearTimeout(typingTimer);
    roleIndex = 0;
    charIndex = 0;
    deleting = false;

    const roles = getRoles();

    if (prefersReducedMotion) {
      typedEl.textContent = roles[0];
      return;
    }

    typedEl.textContent = "";
    typingTimer = window.setTimeout(typeTick, 380);
  }

  function typeTick() {
    const roles = getRoles();
    const word = roles[roleIndex % roles.length];

    if (!deleting) {
      charIndex++;
      typedEl.textContent = word.slice(0, charIndex);
      if (charIndex >= word.length) {
        deleting = true;
        typingTimer = window.setTimeout(typeTick, HOLD_TIME);
        return;
      }
      typingTimer = window.setTimeout(typeTick, TYPE_SPEED);
    } else {
      charIndex--;
      typedEl.textContent = word.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typingTimer = window.setTimeout(typeTick, GAP_TIME);
        return;
      }
      typingTimer = window.setTimeout(typeTick, DELETE_SPEED);
    }
  }

  /* ======================================================================
     6. Scroll-reveal animations
     ====================================================================== */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ======================================================================
     7. Animated stat counters
     ====================================================================== */
  const counters = Array.from(document.querySelectorAll(".stat-num"));
  const countersDone = new WeakSet();

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10) || 0;

    if (prefersReducedMotion) {
      el.textContent = formatNumber(target);
      countersDone.add(el);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatNumber(target);
        countersDone.add(el);
      }
    }

    window.requestAnimationFrame(step);
  }

  function refreshCounters() {
    counters.forEach((el) => {
      if (countersDone.has(el)) {
        el.textContent = formatNumber(el.dataset.count || "0");
      }
    });
  }

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );

      counters.forEach((counter) => counterObserver.observe(counter));
    } else {
      counters.forEach((counter) => {
        counter.textContent = formatNumber(counter.dataset.count || "0");
        countersDone.add(counter);
      });
    }
  }

  /* ======================================================================
     8. Project category filters
     ====================================================================== */
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  function applyFilter(filter) {
    projectCards.forEach((card) => {
      const show = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !show);
      card.classList.remove("filter-in");

      if (show) {
        card.classList.add("is-visible");
        void card.offsetWidth; // force reflow so the animation can replay
        card.classList.add("filter-in");
      }
    });
  }

  filterBtns.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));

    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });
      applyFilter(btn.dataset.filter || "all");
    });
  });

  /* ======================================================================
     9. Contact form validation + submit feedback
     ====================================================================== */
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  if (form && formStatus && submitBtn) {
    const submitLabel = submitBtn.querySelector(".btn-label");
    const fieldNames = ["name", "email", "subject", "message"];

    // Validators return an error translation key, or "" when valid.
    const validators = {
      name: (value) => (value.trim().length >= 2 ? "" : "err.name"),
      email: (value) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? "" : "err.email",
      subject: () => "",
      message: (value) => (value.trim().length >= 10 ? "" : "err.message")
    };

    function validateField(field) {
      const group = field.closest(".form-group");
      const errorEl = group.querySelector(".form-error");
      const validator = validators[field.name];
      const errorKey = validator ? validator(field.value) : "";

      group.classList.toggle("invalid", Boolean(errorKey));
      if (errorKey) {
        group.dataset.errorKey = errorKey;
      } else {
        delete group.dataset.errorKey;
      }
      if (errorEl) errorEl.textContent = errorKey ? t(errorKey) : "";
      field.setAttribute("aria-invalid", errorKey ? "true" : "false");

      return !errorKey;
    }

    function resetFieldState(field) {
      const group = field.closest(".form-group");
      const errorEl = group.querySelector(".form-error");
      group.classList.remove("invalid");
      delete group.dataset.errorKey;
      if (errorEl) errorEl.textContent = "";
      field.removeAttribute("aria-invalid");
    }

    function showStatus(type, text) {
      formStatus.className = "form-status show " + type;
      formStatus.textContent = text;
    }

    function getField(name) {
      return form.elements[name];
    }

    fieldNames.forEach((name) => {
      const field = getField(name);
      if (!field) return;

      field.addEventListener("blur", () => {
        if (name === "subject" && !field.value.trim()) return;
        validateField(field);
      });

      field.addEventListener("input", () => {
        const group = field.closest(".form-group");
        if (group.classList.contains("invalid")) validateField(field);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const fields = fieldNames.map(getField).filter(Boolean);
      let firstInvalid = null;

      fields.forEach((field) => {
        const isValid = validateField(field);
        if (!isValid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        showStatus("error", t("form.fix"));
        firstInvalid.focus();
        return;
      }

      const senderName = getField("name").value.trim().split(/\s+/)[0] || "";

      formStatus.className = "form-status";
      formStatus.textContent = "";

      // Loading state
      submitBtn.classList.add("loading");
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = t("form.sending");

      // NOTE: no backend is connected yet — this simulates a successful send.
      // Replace this timeout with a real fetch() call when the backend is ready.
      window.setTimeout(() => {
        form.reset();
        fields.forEach(resetFieldState);

        submitBtn.classList.remove("loading");
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = t("form.send");

        showStatus("success", t("form.success", { name: senderName }));
      }, 900);
    });
  }

  /* ======================================================================
     10. Language switch (English / Persian + RTL)
     ====================================================================== */
  const langBtns = Array.from(document.querySelectorAll(".lang-btn"));
  const metaDesc = document.querySelector('meta[name="description"]');

  function applyLanguage(lang) {
    currentLang = lang === "fa" ? "fa" : "en";
    root.lang = currentLang;
    root.dir = currentLang === "fa" ? "rtl" : "ltr";

    // Text content
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    // Rich content (contains markup such as gradient spans or <strong>)
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });

    // Attributes
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.setAttribute("title", t(el.dataset.i18nTitle));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      el.setAttribute("alt", t(el.dataset.i18nAlt));
    });

    // Document metadata
    document.title = t("meta.title");
    if (metaDesc) metaDesc.setAttribute("content", t("meta.desc"));

    // Language switch state
    langBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
    });

    // Keep visible form errors in the new language; clear old status text
    document.querySelectorAll(".form-group.invalid").forEach((group) => {
      const errorEl = group.querySelector(".form-error");
      const errorKey = group.dataset.errorKey;
      if (errorEl && errorKey) errorEl.textContent = t(errorKey);
    });
    if (formStatus) {
      formStatus.className = "form-status";
      formStatus.textContent = "";
    }

    // Dynamic parts of the page
    updateNavToggleLabel();
    startTyping();
    refreshCounters();
    refreshYear();
  }

  langBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.dataset.lang === "fa" ? "fa" : "en";
      if (lang === currentLang) return;
      storage.set(LANG_KEY, lang);
      applyLanguage(lang);
    });
  });

  /* ======================================================================
     11. Footer year + initial state
     ====================================================================== */
  const yearEl = document.getElementById("year");

  function refreshYear() {
    if (yearEl) yearEl.textContent = formatNumber(new Date().getFullYear());
  }

  // Theme: use the saved choice (prefs.js already applied it before paint).
  applyTheme(storage.get(THEME_KEY) || root.dataset.themeMode || "system");

  // Language: prefs.js set <html lang/dir>; applyLanguage() fills in the text.
  applyLanguage(root.lang === "fa" ? "fa" : "en");

  onScroll();
})();

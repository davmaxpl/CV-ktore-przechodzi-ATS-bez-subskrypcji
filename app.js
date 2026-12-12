/** Skuteczne CV. Treść, linki i zakup działają także bez JavaScript. */
(function () {
  "use strict";
  const cfg = window.EBOOK_CONFIG || {};
  const root = document.documentElement;
  const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const one = (selector, scope = document) => scope.querySelector(selector);
  function safely(init) {
    try { init(); } catch (error) { console.error("Skuteczne CV:", error); }
  }
  function trustedUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" &&
        url.hostname === "www.naffy.io" &&
        !url.username && !url.password && !url.port ? url.href : null;
    } catch { return null; }
  }
  function initConfig() {
    const text = (selector, value) => {
      if (typeof value === "string" && value.trim()) all(selector).forEach(el => { el.textContent = value; });
    };
    text("[data-price-inline], [data-price-main]", cfg.priceText);
    text("[data-price-note]", cfg.priceNote);
    text("[data-provider-label]", cfg.paymentProviderLabel);
    text("[data-brand-name]", cfg.brandName);
    text("[data-seller-name], [data-seller-name-inline]", cfg.sellerName);
    for (const [selector, value] of [["[data-seller-tax]", cfg.sellerTaxInfo], ["[data-seller-address]", cfg.sellerAddress]]) {
      all(selector).forEach(el => {
        if (typeof value === "string" && value.trim()) { el.textContent = value; el.hidden = false; }
        else el.hidden = true;
      });
    }
    const phone = typeof cfg.contactPhone === "string" ? cfg.contactPhone.trim() : "";
    const digits = phone.replace(/[\s()-]/g, "");
    if (/^\+?[0-9]{7,15}$/.test(digits)) {
      all("[data-seller-phone]").forEach(link => {
        link.textContent = phone;
        link.href = "tel:" + digits;
        link.parentElement.hidden = false;
      });
    }
    if (typeof cfg.contactEmail === "string" && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(cfg.contactEmail)) {
      all("[data-seller-email]").forEach(el => {
        el.textContent = cfg.contactEmail;
        el.href = "mailto:" + cfg.contactEmail;
      });
    }
    for (const [selector, value] of [["[data-link-terms]", cfg.termsUrl], ["[data-link-privacy]", cfg.privacyUrl], ["[data-link-consumer]", cfg.consumerRightsUrl]]) {
      const url = trustedUrl(value);
      if (url) all(selector).forEach(el => { el.href = url; });
    }
    all("[data-buy-btn]").forEach(el => {
      const url = trustedUrl(cfg.checkoutUrl) || trustedUrl(el.getAttribute("href"));
      if (url) el.href = url;
      else {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
      }
    });
  }
  function initNavigation() {
    const header = one("#siteHeader"), toggle = one("#menuToggle"), nav = one("#navLinks");
    const content = one("#siteContent");
    const scroll = () => header?.classList.toggle("scrolled", (document.body.classList.contains("consent-docked") ? content?.scrollTop || 0 : window.scrollY) > 12);
    scroll();
    window.addEventListener("scroll", scroll, {passive: true});
    content?.addEventListener("scroll", scroll, {passive: true});
    if (!toggle || !nav) return;
    function setOpen(open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
    }
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    all("a", nav).forEach(link => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("open")) { setOpen(false); toggle.focus(); }
    });
    const media = window.matchMedia("(max-width: 720px)");
    const reset = () => setOpen(false);
    if (media.addEventListener) media.addEventListener("change", reset);
    else if (media.addListener) media.addListener(reset);
    root.classList.add("menu-ready");
  }
  function initExamples() {
    const examples = all("#examples-list .example");
    const controls = one(".stepper");
    if (!controls || examples.length < 2) return;
    let active = 0;
    function show(index) {
      active = (index + examples.length) % examples.length;
      examples.forEach((item, i) => { item.hidden = i !== active; });
      one("#position", controls).textContent = (active + 1) + " / " + examples.length;
    }
    all("[data-step]", controls).forEach(btn =>
      btn.addEventListener("click", () => show(active + Number(btn.dataset.step)))
    );
    show(0);
    controls.hidden = false;
  }
  function initBook() {
    const visual = one(".book-visual"), controls = one(".book-switch");
    if (!visual || !controls) return;
    const buttons = all("button", controls);
    buttons.forEach(button => button.addEventListener("click", () => {
      visual.classList.toggle("show-cv", button.dataset.front === "cv");
      buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    }));
    controls.hidden = false;
  }
  function initTemplates() {
    const list = one(".templates");
    if (!list) return;
    const panels = all("dd", list);
    const buttons = all("dt", list).map((term, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = term.textContent;
      button.setAttribute("aria-controls", panels[index].id);
      button.addEventListener("click", () => {
        const mobile = window.matchMedia("(max-width: 720px)").matches;
        const collapse = mobile && !panels[index].hidden;
        select(collapse ? -1 : index);
        if (mobile && !collapse) button.scrollIntoView({block: "start", behavior: "instant"});
      });
      button.addEventListener("keydown", event => {
        const offsets = {ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1};
        if (!(event.key in offsets)) return;
        event.preventDefault();
        const next = (index + offsets[event.key] + buttons.length) % buttons.length;
        select(next);
        buttons[next].focus();
        buttons[next].scrollIntoView({block:"nearest", behavior:"instant"});
      });
      term.replaceChildren(button);
      return button;
    });
    function select(index) {
      buttons.forEach((button, i) => {
        button.setAttribute("aria-expanded", String(i === index));
        panels[i].hidden = i !== index;
      });
    }
    select(0);
    list.classList.add("interactive");
  }
  function initPreview() {
    const modal = one("#lightboxModal"), image = one("#lightboxImg"), title = one("#lightboxTitle");
    if (!modal || !image || typeof modal.showModal !== "function") return;
    const zoom = one("#zoom", modal), viewport = one(".viewer-scroll", modal);
    const openPage = one("#open-page", modal);
    let previousFocus;
    function scale(enlarged) {
      viewport.classList.toggle("zoomed", enlarged);
      zoom.setAttribute("aria-pressed", String(enlarged));
      zoom.textContent = enlarged ? "Pomniejsz" : "Powiększ";
      viewport.scrollTo(0, 0);
    }
    zoom.addEventListener("click", () => scale(!viewport.classList.contains("zoomed")));
    all("[data-preview-src], [data-product-preview]").forEach(link => {
      link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        const path = link.getAttribute("data-preview-src") || link.getAttribute("href");
        if (!path) return;
        image.src = path;
        openPage.href = path;
        image.alt = one("img", link)?.alt || link.dataset.previewTitle || "Podgląd strony";
        if (title) title.textContent = link.getAttribute("data-preview-title") || "Podgląd strony";
        previousFocus = link;
        try {
          modal.showModal();
          scale(false);
          event.preventDefault();
          document.body.classList.add("modal-open");
          one("[data-close-modal]", modal)?.focus();
        } catch { /* Zwykły link działa nadal. */ }
      });
    });
    all("[data-close-modal]", modal).forEach(btn => btn.addEventListener("click", () => modal.close()));
    modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
    modal.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      previousFocus?.focus();
    });
  }
  function initFaq() {
    all(".faq-item").forEach(item => {
      one("summary", item)?.addEventListener("click", () => {
        if (!item.open) all(".faq-item[open]").forEach(other => { if (other !== item) other.open = false; });
      });
    });
  }
  function initReveal() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = all(".reveal");
    const reveal = el => el.classList.remove("pending");
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { reveal(entry.target); observer.unobserve(entry.target); }
      });
    }, {threshold: 0, rootMargin: "0px 0px 0px 0px"});
    try {
      elements.forEach(el => {
        if (el.getBoundingClientRect().top > window.innerHeight) {
          observer.observe(el);
          el.classList.add("pending");
        }
      });
      // Awaria obserwatora nie może trwale ukryć treści.
      window.setTimeout(() => { elements.forEach(reveal); observer.disconnect(); }, 12000);
    } catch { elements.forEach(reveal); observer.disconnect(); }
  }
  function initTheme() {
    const buttons = all("[data-theme-choice]");
    if (!buttons.length) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    let pref = root.getAttribute("data-theme-pref") || "auto";
    if (!["auto", "light", "dark"].includes(pref)) pref = "auto";
    function apply(value, persist = false) {
      pref = value;
      root.setAttribute("data-theme-pref", pref);
      root.setAttribute("data-theme", pref === "auto" ? (media.matches ? "dark" : "light") : pref);
      buttons.forEach(btn => {
        const active = btn.getAttribute("data-theme-choice") === pref;
        btn.setAttribute("aria-checked", String(active));
        btn.tabIndex = active ? 0 : -1;
      });
      if (persist) { try { localStorage.setItem("theme-mode", pref); } catch {} }
    }
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => apply(button.getAttribute("data-theme-choice"), true));
      button.addEventListener("keydown", event => {
        const offsets = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1};
        if (!(event.key in offsets)) return;
        event.preventDefault();
        const target = buttons[(index + offsets[event.key] + buttons.length) % buttons.length];
        apply(target.getAttribute("data-theme-choice"), true);
        target.focus();
      });
    });
    const changed = () => { if (pref === "auto") apply("auto"); };
    if (media.addEventListener) media.addEventListener("change", changed);
    else if (media.addListener) media.addListener(changed);
    apply(pref);
    root.classList.add("theme-ready");
  }
  [initConfig, initNavigation, initExamples, initBook, initTemplates, initPreview, initFaq, initTheme, initReveal].forEach(safely);
})();

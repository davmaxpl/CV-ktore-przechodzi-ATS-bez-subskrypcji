/**
 * Interaktywność strony sprzedażowej (nawigacja, konfiguracja ceny/koszyka,
 * akordeon FAQ, lightbox stron demo oraz płynne animacje przewijania).
 */
(function () {
  "use strict";

  const cfg = window.EBOOK_CONFIG || {};

  // 1. Wstrzyknięcie danych z config.js (cena, sprzedawca, linki prawne)
  function applyConfig() {
    document.querySelectorAll("[data-price-inline]").forEach(function (el) {
      el.textContent = cfg.priceText || "[Uzupełnij cenę]";
    });
    document.querySelectorAll("[data-price-main]").forEach(function (el) {
      el.textContent = cfg.priceText || "[Uzupełnij cenę, np. XX zł]";
    });
    document.querySelectorAll("[data-price-note]").forEach(function (el) {
      if (cfg.priceNote) el.textContent = cfg.priceNote;
    });
    document.querySelectorAll("[data-provider-label]").forEach(function (el) {
      if (cfg.paymentProviderLabel) el.textContent = cfg.paymentProviderLabel;
    });
    document.querySelectorAll("[data-brand-name]").forEach(function (el) {
      if (!cfg.brandName) return;
      el.textContent = cfg.brandName;
    });
    document.querySelectorAll("[data-seller-name]").forEach(function (el) {
      if (cfg.sellerName) el.textContent = cfg.sellerName;
    });
    document.querySelectorAll("[data-seller-name-inline]").forEach(function (el) {
      if (cfg.sellerName) el.textContent = cfg.sellerName;
    });
    document.querySelectorAll("[data-seller-tax]").forEach(function (el) {
      if (cfg.sellerTaxInfo) {
        el.textContent = cfg.sellerTaxInfo;
        el.style.display = "";
      } else {
        el.style.display = "none";
      }
    });
    document.querySelectorAll("[data-seller-address]").forEach(function (el) {
      if (cfg.sellerAddress) {
        el.textContent = cfg.sellerAddress;
        el.style.display = "";
      } else {
        el.style.display = "none";
      }
    });
    document.querySelectorAll("[data-seller-email]").forEach(function (el) {
      if (!cfg.contactEmail) return;
      el.textContent = cfg.contactEmail;
      if (cfg.contactEmail.indexOf("@") > 0 && cfg.contactEmail.indexOf("[") === -1) {
        el.setAttribute("href", "mailto:" + cfg.contactEmail);
      } else {
        el.setAttribute("href", "#oferta");
      }
    });

    function setLegalLink(selector, url, cleanLabel) {
      document.querySelectorAll(selector).forEach(function (el) {
        if (url && url.indexOf("#uzupelnij") !== 0) {
          el.setAttribute("href", url);
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
          el.textContent = cleanLabel;
        } else {
          el.addEventListener("click", function (e) {
            e.preventDefault();
            const col = el.closest(".footer-col");
            const note = col ? col.querySelector("p") : null;
            if (note) {
              note.style.color = "#ffffff";
              note.style.fontWeight = "600";
            }
          });
        }
      });
    }
    setLegalLink("[data-link-terms]", cfg.termsUrl, "Regulamin sprzedawcy");
    setLegalLink("[data-link-privacy]", cfg.privacyUrl, "Polityka prywatności i RODO");
    setLegalLink("[data-link-consumer]", cfg.consumerRightsUrl, "Prawa konsumenta i zwroty treści cyfrowych");
  }

  // 2. Sticky header shadow + mobilne menu
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", function () {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  }, { passive: true });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Obsługa przycisków „Kup teraz” (prawdziwe przekierowanie LUB bezpieczny tryb demo)
  const demoModal = document.getElementById("demoCheckoutModal");

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.open").forEach(function (m) {
      m.classList.remove("open");
    });
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-buy-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const url = (cfg.checkoutUrl || "").trim();
      if (url && /^https?:\/\//i.test(url)) {
        window.location.href = url;
      } else {
        openModal(demoModal);
      }
    });
  });

  // 4. Lightbox podglądu 4 stron demonstracyjnych
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");

  document.querySelectorAll("[data-preview-src]").forEach(function (card) {
    card.addEventListener("click", function () {
      if (!lightboxModal || !lightboxImg) return;
      lightboxImg.src = card.getAttribute("data-preview-src");
      if (lightboxTitle) {
        lightboxTitle.textContent = card.getAttribute("data-preview-title") || "Podgląd strony";
      }
      openModal(lightboxModal);
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
    btn.addEventListener("click", closeAllModals);
  });

  document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAllModals();
  });

  // 5. Akordeon FAQ
  document.querySelectorAll(".faq-item").forEach(function (item) {
    const btn = item.querySelector(".faq-btn");
    const panel = item.querySelector(".faq-panel");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        const ob = other.querySelector(".faq-btn");
        const op = other.querySelector(".faq-panel");
        if (ob) ob.setAttribute("aria-expanded", "false");
        if (op) op.style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  // 6. Płynne animacje przy przewijaniu (z poszanowaniem prefers-reduced-motion)
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  // 7. Przełącznik motywu (Auto / Jasny / Ciemny + nasłuch ustawień systemu)
  function initThemeSwitcher() {
    const STORAGE_KEY = "theme-mode";
    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const buttons = document.querySelectorAll("[data-theme-choice]");

    function getSavedPref() {
      try {
        const val = localStorage.getItem(STORAGE_KEY);
        if (val === "light" || val === "dark" || val === "auto") return val;
      } catch (e) {}
      return "auto";
    }

    function applyTheme(pref, persist) {
      const resolved = pref === "auto" ? (mq && mq.matches ? "dark" : "light") : pref;
      document.documentElement.setAttribute("data-theme", resolved);
      document.documentElement.setAttribute("data-theme-pref", pref);
      buttons.forEach(function (btn) {
        const active = btn.getAttribute("data-theme-choice") === pref;
        btn.setAttribute("aria-checked", String(active));
      });
      if (persist) {
        try { localStorage.setItem(STORAGE_KEY, pref); } catch (e) {}
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const choice = btn.getAttribute("data-theme-choice") || "auto";
        applyTheme(choice, true);
      });
    });

    if (mq) {
      const onSystemChange = function () {
        if (getSavedPref() === "auto") applyTheme("auto", false);
      };
      if (mq.addEventListener) {
        mq.addEventListener("change", onSystemChange);
      } else if (mq.addListener) {
        mq.addListener(onSystemChange);
      }
    }

    applyTheme(getSavedPref(), false);
  }

  applyConfig();
  initThemeSwitcher();
})();

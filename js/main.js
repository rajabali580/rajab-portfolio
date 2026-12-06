/**
 * ============================================================================
 * RAJAB ALI — MAIN PORTFOLIO INTERACTIVITY & CONFIG HYDRATION
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const THEME_KEY = "rajab_portfolio_theme";

  /* --------------------------------------------------------------------------
     1. TOAST HELPER
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* --------------------------------------------------------------------------
     2. HYDRATE CONTENT & LINKS FROM SITE_CONFIG
     -------------------------------------------------------------------------- */
  function hydrateFromConfig() {
    if (CFG.brand) {
      document.querySelectorAll("[data-brand]").forEach((el) => {
        const key = el.getAttribute("data-brand");
        if (CFG.brand[key]) el.textContent = CFG.brand[key];
      });

      if (CFG.brand.photo) {
        document.querySelectorAll("[data-brand-photo]").forEach((img) => {
          img.src = CFG.brand.photo;
        });
      }
    }

    if (CFG.contact) {
      document.querySelectorAll("[data-contact]").forEach((el) => {
        const key = el.getAttribute("data-contact");
        if (CFG.contact[key]) el.textContent = CFG.contact[key];
      });

      const waLink = document.getElementById("directWhatsappLink");
      if (waLink && CFG.contact.whatsappNumber) {
        const cleanWa = String(CFG.contact.whatsappNumber).replace(/\D/g, "");
        const msg = encodeURIComponent(
          `Assalam-o-Alaikum ${CFG.brand?.name || "Rajab"}, I visited your portfolio and would like to discuss a software project.`
        );
        waLink.href = `https://wa.me/${cleanWa}?text=${msg}`;
      }

      const emailLink = document.getElementById("directEmailLink");
      if (emailLink && CFG.contact.email) {
        emailLink.href = `mailto:${CFG.contact.email}?subject=${encodeURIComponent("Software Project Inquiry")}`;
      }
    }

    if (CFG.socials) {
      document.querySelectorAll("[data-social]").forEach((el) => {
        const key = el.getAttribute("data-social");
        const url = (CFG.socials[key] || "").trim();
        const isPlaceholder =
          !url ||
          url === "#" ||
          /your-username|your-channel|your-handle/i.test(url);

        if (isPlaceholder) {
          el.style.display = "none";
          el.setAttribute("aria-hidden", "true");
        } else {
          el.href = url;
          el.style.display = "";
          el.removeAttribute("aria-hidden");
        }
      });
    }

    if (CFG.productLinks) {
      document.querySelectorAll("[data-product-link]").forEach((el) => {
        const key = el.getAttribute("data-product-link");
        const url = CFG.productLinks[key];
        if (url && url !== "#contact") {
          el.href = url;
          el.target = "_blank";
          el.rel = "noopener noreferrer";
        }
      });
    }

    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------------
     3. DARK / LIGHT VIP THEME TOGGLE
     -------------------------------------------------------------------------- */
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(saved);

    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
        showToast(next === "dark" ? "VIP Dark Mode Enabled" : "Clean Light Mode Enabled");
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#050A14" : "#F6F9FC");
    }
  }

  /* --------------------------------------------------------------------------
     4. NAVBAR SCROLL PROGRESS, ACTIVE LINK & MOBILE DRAWER
     -------------------------------------------------------------------------- */
  function initNavigation() {
    const navbar = document.getElementById("navbar");
    const progress = document.getElementById("scrollProgress");
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");

    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        if (navbar) navbar.classList.toggle("scrolled", y > 24);
        if (progress) {
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          const pct = maxScroll > 0 ? (y / maxScroll) * 100 : 0;
          progress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        }
      },
      { passive: true }
    );

    if (mobileBtn && drawer) {
      mobileBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("open");
        mobileBtn.setAttribute("aria-expanded", String(open));
        drawer.setAttribute("aria-hidden", String(!open));
      });

      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("open");
          mobileBtn.setAttribute("aria-expanded", "false");
          drawer.setAttribute("aria-hidden", "true");
        });
      });
    }

    // Active nav highlight based on section in viewport
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");
    if ("IntersectionObserver" in window && sections.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              navLinks.forEach((l) => {
                l.classList.toggle("active", l.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  /* --------------------------------------------------------------------------
     5. HERO 3D STAGE QUICK SWITCHER (SYNCS WITH 3D CUBE!)
     -------------------------------------------------------------------------- */
  function initHeroSwitcher() {
    const tabs = document.querySelectorAll("[data-stage-tab]");
    const titleEl = document.getElementById("stageTitle");
    const subEl = document.getElementById("stageSub");
    const metricEl = document.getElementById("stageMetric");

    const states = {
      workforce: {
        title: "WorkForce Pro ERP",
        sub: "Attendance, Payroll, Visa Loans & Cash/Bank Ledger",
        metric: "26 DB Models",
        cube: [-90, 0], // Top face ("WorkForce")
      },
      tempcleaner: {
        title: "Temp Cleaner Pro VIP v2.5",
        sub: "C# / WPF Windows Junk Cleaner & Live RAM Telemetry",
        metric: ".NET 10 App",
        cube: [0, -90], // Right face ("C# / WPF")
      },
      invoice: {
        title: "Instant Business Invoice Pro",
        sub: "Zero-Signup A4 PDF Generator (PKR · AED · USD)",
        metric: "100% Free",
        cube: [0, 90], // Left face ("AI Systems")
      },
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-stage-tab");
        const data = states[key];
        if (!data) return;

        tabs.forEach((t) => {
          const isMatch = t === tab;
          t.classList.toggle("active", isMatch);
          t.setAttribute("aria-selected", String(isMatch));
        });

        if (titleEl) titleEl.textContent = data.title;
        if (subEl) subEl.textContent = data.sub;
        if (metricEl) metricEl.textContent = data.metric;

        if (typeof window.snapCubeTo === "function") {
          window.snapCubeTo(data.cube[0], data.cube[1]);
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     6. PRODUCT CATEGORY FILTERS
     -------------------------------------------------------------------------- */
  function initProductFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll("#productsGrid .product-card");
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => b.classList.toggle("active", b === btn));

        cards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          const match = filter === "all" || cat === filter;
          card.classList.toggle("hidden", !match);
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. SCROLL REVEAL & ANIMATED COUNTERS
     -------------------------------------------------------------------------- */
  function initRevealAndCounters() {
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }

    const counters = document.querySelectorAll(".counter");
    if ("IntersectionObserver" in window && counters.length) {
      const counterObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.getAttribute("data-target"), 10) || 0;
            const duration = 900;
            const start = performance.now();

            function tick(now) {
              const progress = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - progress, 3);
              el.textContent = String(Math.round(eased * target));
              if (progress < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            obs.unobserve(el);
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((c) => counterObs.observe(c));
    }
  }

  /* --------------------------------------------------------------------------
     8. PRODUCT DETAIL MODAL
     -------------------------------------------------------------------------- */
  function initProductModal() {
    const backdrop = document.getElementById("productModal");
    if (!backdrop) return;

    const badgeEl = document.getElementById("modalBadge");
    const titleEl = document.getElementById("modalTitle");
    const subEl = document.getElementById("modalSubtitle");
    const idealEl = document.getElementById("modalIdealFor");
    const sumEl = document.getElementById("modalSummary");
    const listEl = document.getElementById("modalHighlights");
    const techEl = document.getElementById("modalTech");
    const primaryCta = document.getElementById("modalPrimaryCta");
    const closeBtn = document.getElementById("modalCloseBtn");
    const dismissBtn = document.getElementById("modalDismissBtn");

    function closeModal() {
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    function openModal(productKey) {
      const prod = CFG.products && CFG.products[productKey];
      if (!prod) return;

      badgeEl.textContent = prod.badge;
      titleEl.textContent = prod.title;
      subEl.textContent = prod.subtitle;
      idealEl.textContent = prod.idealFor;
      sumEl.textContent = prod.summary;

      listEl.innerHTML = "";
      prod.highlights.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        listEl.appendChild(li);
      });

      techEl.innerHTML = "";
      prod.techStack.forEach((tech) => {
        const span = document.createElement("span");
        span.textContent = tech;
        techEl.appendChild(span);
      });

      primaryCta.textContent = prod.ctaLabel;
      primaryCta.onclick = () => {
        closeModal();
        prefillContact(
          prod.ctaService,
          `Hi ${CFG.brand?.name || "Rajab"}, I saw ${prod.title} on your portfolio and would like to know more / request a demo.`
        );
      };

      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    document.querySelectorAll("[data-open-modal]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.getAttribute("data-open-modal")));
    });

    closeBtn?.addEventListener("click", closeModal);
    dismissBtn?.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("open")) closeModal();
    });
  }

  /* --------------------------------------------------------------------------
     9. SMART CONTACT FORM (WHATSAPP / EMAIL / COPY + AUTO PREFILL)
     -------------------------------------------------------------------------- */
  function prefillContact(service, note) {
    const typeSel = document.getElementById("projectType");
    const msgBox = document.getElementById("projectMessage");
    if (typeSel && service) {
      const exists = Array.from(typeSel.options).some((o) => o.value === service);
      if (exists) typeSel.value = service;
    }
    if (msgBox && note) {
      msgBox.value = note;
    }
    setTimeout(() => {
      const nameInput = document.getElementById("clientName");
      if (nameInput) nameInput.focus();
    }, 450);
  }

  function initContactHub() {
    document.querySelectorAll("[data-prefill-service]").forEach((el) => {
      el.addEventListener("click", () => {
        const service = el.getAttribute("data-prefill-service");
        const note = el.getAttribute("data-prefill-note") || "";
        prefillContact(service, note);
      });
    });

    function buildFormattedInquiry() {
      const name = (document.getElementById("clientName")?.value || "").trim();
      const contact = (document.getElementById("clientContact")?.value || "").trim();
      const type = document.getElementById("projectType")?.value || "Custom Project";
      const budget = document.getElementById("projectBudget")?.value || "Flexible";
      const message = (document.getElementById("projectMessage")?.value || "").trim();

      if (!name || !contact || !message) {
        showToast("Please fill in your Name, Contact, and Project Details.");
        return null;
      }

      return [
        `Assalam-o-Alaikum ${CFG.brand?.name || "Rajab"},`,
        ``,
        `*New Project / Demo Inquiry from Portfolio*`,
        `• Name: ${name}`,
        `• Contact: ${contact}`,
        `• Service: ${type}`,
        `• Budget: ${budget}`,
        ``,
        `Details:`,
        message,
      ].join("\n");
    }

    document.getElementById("sendWhatsappBtn")?.addEventListener("click", () => {
      const text = buildFormattedInquiry();
      if (!text) return;
      const num = String(CFG.contact?.whatsappNumber || "").replace(/\D/g, "");
      if (!num || num === "923000000000") {
        showToast("Tip: Update your real WhatsApp number in js/site-config.js!");
      }
      window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });

    document.getElementById("sendEmailBtn")?.addEventListener("click", () => {
      const text = buildFormattedInquiry();
      if (!text) return;
      const email = CFG.contact?.email || "hello@rajabali.dev";
      const type = document.getElementById("projectType")?.value || "Project Inquiry";
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(
        `Portfolio Inquiry: ${type}`
      )}&body=${encodeURIComponent(text)}`;
    });

    document.getElementById("copyInquiryBtn")?.addEventListener("click", async () => {
      const text = buildFormattedInquiry();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Formatted inquiry copied to clipboard!");
      } catch (_) {
        showToast("Copy unavailable — please use WhatsApp or Email button.");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateFromConfig();
    initTheme();
    initNavigation();
    initHeroSwitcher();
    initProductFilters();
    initRevealAndCounters();
    initProductModal();
    initContactHub();
  });
})();

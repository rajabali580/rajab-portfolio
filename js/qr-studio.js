/**
 * ============================================================================
 * RAJAB ALI — VIP SMART QR PROFILE STUDIO CONTROLLER
 * - Connected Fluid / Liquid QR Module Rendering (Zero Loose Gaps!)
 * - Custom Designer Squircle Finder Eyes (WhatsApp / JazzCash Pro Look)
 * - Clean Module-Aligned Center Cutout + Built-In Vector Brand Emblems
 * - Full VIP Profile Card, Merchant Standee Card & Clean Minimal PNG/SVG Export
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const THEME_KEY = "rajab_portfolio_theme";

  const state = {
    type: "whatsapp",
    cardStyle: "profile", // "profile" | "merchant" | "minimal"
    cardTitle: "Rajab Ali",
    cardSub: "WhatsApp Business · +92 333 6021081",
    caption: "SCAN TO CHAT ON WHATSAPP",
    fg1: "#075E54",
    fg2: "#16A34A",
    eyeColor: "#075E54",
    accent: "#16A34A",
    dotStyle: "fluid", // "fluid" | "solid" | "pills"
    exportSize: 1080,
    logoMode: "auto", // "auto" | "profile" | "custom" | "none"
    profileImg: null,
    profileDataUrl: "",
    customLogoImg: null,
    customLogoDataUrl: "",
    lastQr: null,
    lastPayload: "",
  };

  let toastTimer = null;

  const el = {
    themeToggle: document.getElementById("themeToggle"),
    typeTabs: document.querySelectorAll(".qr-type-tab"),
    panels: document.querySelectorAll(".qr-panel"),
    waNumber: document.getElementById("waNumber"),
    waMessage: document.getElementById("waMessage"),
    urlInput: document.getElementById("urlInput"),
    wifiSsid: document.getElementById("wifiSsid"),
    wifiPass: document.getElementById("wifiPass"),
    wifiSec: document.getElementById("wifiSec"),
    wifiHidden: document.getElementById("wifiHidden"),
    vcName: document.getElementById("vcName"),
    vcPhone: document.getElementById("vcPhone"),
    vcEmail: document.getElementById("vcEmail"),
    vcOrg: document.getElementById("vcOrg"),
    vcWeb: document.getElementById("vcWeb"),
    textInput: document.getElementById("textInput"),
    cardStyleBtns: document.querySelectorAll("[data-card-style]"),
    cardIdentityFields: document.getElementById("cardIdentityFields"),
    cardTitleInput: document.getElementById("cardTitleInput"),
    cardSubInput: document.getElementById("cardSubInput"),
    captionInput: document.getElementById("captionInput"),
    brandThemes: document.querySelectorAll("[data-theme-id]"),
    fgColor: document.getElementById("fgColor"),
    fgColor2: document.getElementById("fgColor2"),
    fgHex: document.getElementById("fgHex"),
    fg2Hex: document.getElementById("fg2Hex"),
    dotStyle: document.getElementById("dotStyle"),
    exportSize: document.getElementById("exportSize"),
    logoModeBtns: document.querySelectorAll("[data-logo-mode]"),
    uploadLogoChip: document.getElementById("uploadLogoChip"),
    logoFileInput: document.getElementById("logoFileInput"),
    qrCanvas: document.getElementById("qrCanvas"),
    qrErrorBox: document.getElementById("qrErrorBox"),
    qrMetaPill: document.getElementById("qrMetaPill"),
    payloadPreview: document.getElementById("payloadPreview"),
    payloadBytes: document.getElementById("payloadBytes"),
    downloadPngBtn: document.getElementById("downloadPngBtn"),
    downloadSvgBtn: document.getElementById("downloadSvgBtn"),
    mainDownloadPngBtn: document.getElementById("mainDownloadPngBtn"),
    mainDownloadSvgBtn: document.getElementById("mainDownloadSvgBtn"),
    copyPngBtn: document.getElementById("copyPngBtn"),
    toast: document.getElementById("toast"),
  };

  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 3000);
  }

  function preloadProfilePhoto() {
    const src = CFG.brand?.photo || "images/rajab-profile.jpg";
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 240;
        c.height = 240;
        const ctx = c.getContext("2d");
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = Math.max(0, (img.naturalHeight - side) * 0.15);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, 240, 240);
        const dataUrl = c.toDataURL("image/jpeg", 0.92);
        // Convert to untainted DataURL image so HD PNG & SVG export work 100% cleanly
        const safeImg = new Image();
        safeImg.onload = () => {
          state.profileImg = safeImg;
          state.profileDataUrl = dataUrl;
          updateQR();
        };
        safeImg.src = dataUrl;
      } catch (_) {
        // On file:// protocol, Chromium blocks exporting local relative images via canvas.
        // We gracefully fall back to the crisp vector brand emblem so HD PNG download never fails!
        state.profileImg = null;
        state.profileDataUrl = "";
      }
    };
    img.src = src;
  }

  function hydrateBrandAndTheme() {
    if (CFG.brand) {
      document.querySelectorAll("[data-brand]").forEach((node) => {
        const k = node.getAttribute("data-brand");
        if (CFG.brand[k]) node.textContent = CFG.brand[k];
      });
      if (CFG.brand.photo) {
        document.querySelectorAll("[data-brand-photo]").forEach((img) => {
          img.src = CFG.brand.photo;
        });
      }
      if (CFG.brand.name && el.cardTitleInput) {
        state.cardTitle = CFG.brand.name;
        el.cardTitleInput.value = CFG.brand.name;
      }
    }

    if (CFG.socials?.github && el.urlInput) el.urlInput.value = CFG.socials.github;
    if (CFG.contact?.whatsappNumber && el.waNumber) {
      el.waNumber.value = String(CFG.contact.whatsappNumber).replace(/\D/g, "");
    }
    if (CFG.contact?.whatsappDisplay && el.cardSubInput) {
      state.cardSub = `WhatsApp · ${CFG.contact.whatsappDisplay}`;
      el.cardSubInput.value = state.cardSub;
    }

    const saved = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(saved);
    el.themeToggle?.addEventListener("click", () => {
      const curr = document.documentElement.getAttribute("data-theme") || "dark";
      const next = curr === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });

    preloadProfilePhoto();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#050A14" : "#F6F9FC");
  }

  /* --------------------------------------------------------------------------
     BUILD QR PAYLOAD
     -------------------------------------------------------------------------- */
  function escapeWifi(str) {
    return String(str || "").replace(/([\\;,:"])/g, "\\$1");
  }

  function buildPayload() {
    switch (state.type) {
      case "whatsapp": {
        const num = (el.waNumber.value || "").replace(/\D/g, "");
        const msg = (el.waMessage.value || "").trim();
        if (!num) return "";
        return msg
          ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
          : `https://wa.me/${num}`;
      }
      case "url": {
        return (el.urlInput.value || "").trim();
      }
      case "wifi": {
        const ssid = (el.wifiSsid.value || "").trim();
        if (!ssid) return "";
        const sec = el.wifiSec.value || "WPA";
        const pass = sec === "nopass" ? "" : el.wifiPass.value || "";
        const hidden = el.wifiHidden.checked ? "H:true;" : "";
        return `WIFI:T:${sec};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};${hidden};`;
      }
      case "vcard": {
        const name = (el.vcName.value || "").trim();
        const phone = (el.vcPhone.value || "").trim();
        const email = (el.vcEmail.value || "").trim();
        const org = (el.vcOrg.value || "").trim();
        const web = (el.vcWeb.value || "").trim();
        if (!name && !phone && !email) return "";
        const lines = ["BEGIN:VCARD", "VERSION:3.0"];
        if (name) lines.push(`FN:${name}`);
        if (org) lines.push(`ORG:${org}`);
        if (phone) lines.push(`TEL:${phone}`);
        if (email) lines.push(`EMAIL:${email}`);
        if (web) lines.push(`URL:${web}`);
        lines.push("END:VCARD");
        return lines.join("\n");
      }
      case "text":
      default: {
        return (el.textInput.value || "").trim();
      }
    }
  }

  /* --------------------------------------------------------------------------
     GEOMETRY HELPERS (ROUNDED CORNERS, FINDERS, CENTER CUTOUT)
     -------------------------------------------------------------------------- */
  function isFinderZone(r, c, n) {
    return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  }

  function getCutoutBounds(n) {
    if (state.logoMode === "none") return null;
    // Clean odd-sized centered square (~22% of QR size, max 9 modules) safely covered by ECC H (30%)
    let span = Math.round(n * 0.23);
    if (span % 2 === 0) span += 1;
    span = Math.max(5, Math.min(span, 11));
    const start = Math.floor((n - span) / 2);
    return { start, end: start + span - 1, span };
  }

  function isDataCellDark(qr, r, c, cutout) {
    const n = qr.size;
    if (r < 0 || c < 0 || r >= n || c >= n) return false;
    if (isFinderZone(r, c, n)) return false;
    if (cutout && r >= cutout.start && r <= cutout.end && c >= cutout.start && c <= cutout.end) {
      return false;
    }
    return qr.modules[r][c] === 1;
  }

  function traceCustomRoundRect(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
    const maxR = Math.min(w / 2, h / 2);
    const tl = Math.min(rTL, maxR);
    const tr = Math.min(rTR, maxR);
    const br = Math.min(rBR, maxR);
    const bl = Math.min(rBL, maxR);

    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  function drawUniformRoundRect(ctx, x, y, w, h, r) {
    traceCustomRoundRect(ctx, x, y, w, h, r, r, r, r);
  }

  function drawDesignerFinderEye(ctx, x, y, cell, fillStyle) {
    const outerSize = cell * 7;
    const midInset = cell;
    const midSize = cell * 5;
    const innerInset = cell * 2;
    const innerSize = cell * 3;
    const isSolid = state.dotStyle === "solid";

    const outerRad = isSolid ? 0 : cell * 2.15;
    const midRad = isSolid ? 0 : cell * 1.35;
    const innerRad = isSolid ? 0 : cell * 0.95;

    ctx.save();
    // Outer dark squircle
    ctx.fillStyle = fillStyle;
    drawUniformRoundRect(ctx, x, y, outerSize, outerSize, outerRad);
    ctx.fill();

    // Inner white cutout ring
    ctx.fillStyle = "#FFFFFF";
    drawUniformRoundRect(ctx, x + midInset, y + midInset, midSize, midSize, midRad);
    ctx.fill();

    // Solid center eye core
    ctx.fillStyle = fillStyle;
    drawUniformRoundRect(ctx, x + innerInset, y + innerInset, innerSize, innerSize, innerRad);
    ctx.fill();
    ctx.restore();
  }

  /* --------------------------------------------------------------------------
     BUILT-IN CRISP VECTOR BRAND ICONS (WHATSAPP, WI-FI, LINK, CONTACT, PAY)
     -------------------------------------------------------------------------- */
  function drawCenterBrandIcon(ctx, cx, cy, size) {
    const r = size / 2;
    ctx.save();

    // Crisp circular gradient badge
    const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    if (state.type === "whatsapp" && state.fg1 === "#075E54") {
      grad.addColorStop(0, "#16A34A");
      grad.addColorStop(1, "#075E54");
    } else {
      grad.addColorStop(0, state.fg1);
      grad.addColorStop(1, state.fg2);
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#FFFFFF";
    ctx.fillStyle = "#FFFFFF";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const s = size * 0.56;

    if (state.type === "whatsapp") {
      // Crisp WhatsApp Chat Bubble + Phone Handset
      const br = s * 0.44;
      ctx.lineWidth = s * 0.1;
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.02, br, Math.PI * 0.82, Math.PI * 2.68, false);
      ctx.lineTo(cx - br * 0.92, cy + br * 0.92);
      ctx.closePath();
      ctx.stroke();

      // Simplified phone curve inside bubble
      ctx.lineWidth = s * 0.11;
      ctx.beginPath();
      ctx.arc(cx + s * 0.06, cy - s * 0.06, s * 0.24, Math.PI * 0.52, Math.PI * 1.12, false);
      ctx.stroke();
    } else if (state.type === "wifi") {
      // Crisp 3-arc Wi-Fi Emblem
      const baseY = cy + s * 0.26;
      ctx.beginPath();
      ctx.arc(cx, baseY, s * 0.085, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = s * 0.1;
      [0.24, 0.42, 0.6].forEach((k) => {
        ctx.beginPath();
        ctx.arc(cx, baseY, s * k, Math.PI * 1.24, Math.PI * 1.76, false);
        ctx.stroke();
      });
    } else if (state.type === "vcard") {
      // Crisp Profile Person Icon
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.18, s * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.36, s * 0.34, Math.PI * 1.12, Math.PI * 1.88, false);
      ctx.fill();
    } else if (state.type === "text") {
      // Crisp Payment / Verified Star Card Icon
      ctx.lineWidth = s * 0.095;
      drawUniformRoundRect(ctx, cx - s * 0.42, cy - s * 0.28, s * 0.84, s * 0.56, s * 0.12);
      ctx.stroke();
      ctx.fillRect(cx - s * 0.42, cy - s * 0.12, s * 0.84, s * 0.12);
      ctx.fillRect(cx - s * 0.26, cy + s * 0.1, s * 0.22, s * 0.08);
    } else {
      // Crisp Globe / Link Emblem
      ctx.lineWidth = s * 0.085;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, s * 0.19, s * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.4, cy);
      ctx.lineTo(cx + s * 0.4, cy);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawClippedPhoto(ctx, img, cx, cy, diameter) {
    const r = diameter / 2;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = Math.max(0, (img.naturalHeight - side) * 0.15);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, sx, sy, side, side, cx - r, cy - r, diameter, diameter);
    ctx.restore();
  }

  /* --------------------------------------------------------------------------
     CORE FLUID QR MATRIX RENDERER ON CANVAS
     -------------------------------------------------------------------------- */
  function drawQrMatrix(ctx, qr, qrX, qrY, qrDrawSize) {
    const n = qr.size;
    const cell = qrDrawSize / n;
    const cutout = getCutoutBounds(n);

    // Rich diagonal brand gradient across the QR code
    const qrGrad = ctx.createLinearGradient(qrX, qrY, qrX + qrDrawSize, qrY + qrDrawSize);
    qrGrad.addColorStop(0, state.fg1);
    qrGrad.addColorStop(1, state.fg2);

    ctx.save();
    ctx.fillStyle = qrGrad;

    // 1. Draw all data modules with true connected fluid corners
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!isDataCellDark(qr, r, c, cutout)) continue;

        const x = qrX + c * cell;
        const y = qrY + r * cell;

        if (state.dotStyle === "solid") {
          ctx.fillRect(x - 0.35, y - 0.35, cell + 0.7, cell + 0.7);
          continue;
        }

        const up = isDataCellDark(qr, r - 1, c, cutout);
        const down = isDataCellDark(qr, r + 1, c, cutout);
        const left = isDataCellDark(qr, r, c - 1, cutout);
        const right = isDataCellDark(qr, r, c + 1, cutout);

        if (state.dotStyle === "pills") {
          const gap = cell * 0.06;
          const x0 = left ? x - 0.4 : x + gap;
          const y0 = up ? y - 0.4 : y + gap;
          const x1 = right ? x + cell + 0.4 : x + cell - gap;
          const y1 = down ? y + cell + 0.4 : y + cell - gap;
          const rad = cell * 0.44;
          traceCustomRoundRect(
            ctx,
            x0,
            y0,
            x1 - x0,
            y1 - y0,
            !up && !left ? rad : 0,
            !up && !right ? rad : 0,
            !down && !right ? rad : 0,
            !down && !left ? rad : 0
          );
          ctx.fill();
        } else {
          // VIP FLUID CONNECTED (Zero loose gaps — seamless WhatsApp/JazzCash look!)
          const bleed = 0.45;
          const x0 = left ? x - bleed : x;
          const y0 = up ? y - bleed : y;
          const x1 = right ? x + cell + bleed : x + cell;
          const y1 = down ? y + cell + bleed : y + cell;
          const rad = cell * 0.44;

          traceCustomRoundRect(
            ctx,
            x0,
            y0,
            x1 - x0,
            y1 - y0,
            !up && !left ? rad : 0,
            !up && !right ? rad : 0,
            !down && !right ? rad : 0,
            !down && !left ? rad : 0
          );
          ctx.fill();
        }
      }
    }

    // 2. Draw the 3 Custom Designer Squircle Finder Eyes
    drawDesignerFinderEye(ctx, qrX, qrY, cell, state.eyeColor);
    drawDesignerFinderEye(ctx, qrX + (n - 7) * cell, qrY, cell, state.eyeColor);
    drawDesignerFinderEye(ctx, qrX, qrY + (n - 7) * cell, cell, state.eyeColor);

    // 3. Draw Clean Center Logo Badge inside the module-aligned cutout
    if (cutout) {
      const cx = qrX + qrDrawSize / 2;
      const cy = qrY + qrDrawSize / 2;
      const badgeDiameter = cutout.span * cell * 0.88;
      const haloDiameter = cutout.span * cell * 1.02;

      // Crisp white safety halo
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx, cy, haloDiameter / 2, 0, Math.PI * 2);
      ctx.fill();

      // Subtle luxury ring around badge
      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.18)";
      ctx.shadowBlur = cell * 1.1;
      ctx.shadowOffsetY = cell * 0.25;

      const activePhoto =
        state.logoMode === "custom" && state.customLogoImg
          ? state.customLogoImg
          : state.logoMode === "profile" && state.profileImg
          ? state.profileImg
          : null;

      if (activePhoto) {
        drawClippedPhoto(ctx, activePhoto, cx, cy, badgeDiameter);
        ctx.strokeStyle = state.fg1;
        ctx.lineWidth = Math.max(2, cell * 0.28);
        ctx.beginPath();
        ctx.arc(cx, cy, badgeDiameter / 2, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        drawCenterBrandIcon(ctx, cx, cy, badgeDiameter);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* --------------------------------------------------------------------------
     FULL VIP CARD CANVAS RENDERER (PROFILE / MERCHANT / MINIMAL)
     -------------------------------------------------------------------------- */
  function renderCardToCanvas(canvas, qr, width) {
    const ctx = canvas.getContext("2d");

    // STYLE 1: CLEAN QR ONLY (MINIMAL LUXURY)
    if (state.cardStyle === "minimal") {
      const hasCap = Boolean(state.caption.trim());
      const quiet = Math.round(width * 0.085);
      const qrSize = width - quiet * 2;
      const capH = hasCap ? Math.round(width * 0.125) : 0;

      canvas.width = width;
      canvas.height = width + capH;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawQrMatrix(ctx, qr, quiet, quiet, qrSize);

      if (hasCap) {
        const barY = width - Math.round(width * 0.015);
        const barH = canvas.height - barY;
        const barGrad = ctx.createLinearGradient(0, barY, width, barY);
        barGrad.addColorStop(0, state.fg1);
        barGrad.addColorStop(1, state.fg2);
        ctx.fillStyle = barGrad;
        ctx.fillRect(0, barY, width, barH);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${Math.round(width * 0.044)}px "Plus Jakarta Sans", -apple-system, Segoe UI, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(state.caption.trim().toUpperCase(), width / 2, barY + barH / 2 + 1);
      }
      return;
    }

    // STYLE 2: VIP PROFILE CARD (WHATSAPP / INSTAGRAM LUXURY STYLE)
    if (state.cardStyle === "profile") {
      const height = Math.round(width * 1.26);
      canvas.width = width;
      canvas.height = height;

      // Soft tinted studio background
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, state.fg1);
      bgGrad.addColorStop(1, state.fg2);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle decorative ambient light circles
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.arc(width * 0.14, height * 0.1, width * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(width * 0.9, height * 0.92, width * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Main floating crisp white card
      const padX = Math.round(width * 0.068);
      const cardTop = Math.round(height * 0.11);
      const cardW = width - padX * 2;
      const cardH = height - cardTop - Math.round(width * 0.068);
      const cardRad = Math.round(width * 0.055);

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.26)";
      ctx.shadowBlur = Math.round(width * 0.05);
      ctx.shadowOffsetY = Math.round(width * 0.02);
      ctx.fillStyle = "#FFFFFF";
      drawUniformRoundRect(ctx, padX, cardTop, cardW, cardH, cardRad);
      ctx.fill();
      ctx.restore();

      // Overlapping Top Circular Profile / Brand Avatar
      const avSize = Math.round(width * 0.175);
      const avCx = width / 2;
      const avCy = cardTop;

      ctx.save();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(avCx, avCy, avSize / 2 + Math.round(width * 0.013), 0, Math.PI * 2);
      ctx.fill();

      const headerPhoto =
        state.logoMode === "custom" && state.customLogoImg
          ? state.customLogoImg
          : state.profileImg;

      if (headerPhoto && state.logoMode !== "none") {
        drawClippedPhoto(ctx, headerPhoto, avCx, avCy, avSize);
      } else {
        drawCenterBrandIcon(ctx, avCx, avCy, avSize);
      }

      // Small verified check badge on avatar corner
      const vR = Math.round(avSize * 0.18);
      const vx = avCx + avSize * 0.34;
      const vy = avCy + avSize * 0.34;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(vx, vy, vR + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = state.accent;
      ctx.beginPath();
      ctx.arc(vx, vy, vR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(2, vR * 0.26);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(vx - vR * 0.42, vy + vR * 0.02);
      ctx.lineTo(vx - vR * 0.1, vy + vR * 0.34);
      ctx.lineTo(vx + vR * 0.45, vy - vR * 0.28);
      ctx.stroke();
      ctx.restore();

      // Name & Subtitle
      const titleY = cardTop + avSize / 2 + Math.round(width * 0.056);
      ctx.fillStyle = "#0F172A";
      ctx.font = `800 ${Math.round(width * 0.052)}px "Plus Jakarta Sans", -apple-system, Segoe UI, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.cardTitle.trim() || "Rajab Ali", width / 2, titleY);

      if (state.cardSub.trim()) {
        ctx.fillStyle = "#64748B";
        ctx.font = `600 ${Math.round(width * 0.029)}px "Plus Jakarta Sans", -apple-system, Segoe UI, sans-serif`;
        ctx.fillText(state.cardSub.trim(), width / 2, titleY + Math.round(width * 0.048));
      }

      // Crisp Inner QR Frame Box
      const qrBoxPad = Math.round(width * 0.055);
      const qrBoxTop = titleY + Math.round(width * 0.092);
      const qrBoxW = cardW - qrBoxPad * 2;
      const qrInnerQuiet = Math.round(qrBoxW * 0.075);
      const qrDrawSize = qrBoxW - qrInnerQuiet * 2;
      const qrX = padX + qrBoxPad + qrInnerQuiet;
      const qrY = qrBoxTop + qrInnerQuiet;

      ctx.save();
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
      ctx.lineWidth = Math.max(2, width * 0.003);
      drawUniformRoundRect(ctx, padX + qrBoxPad, qrBoxTop, qrBoxW, qrBoxW, Math.round(width * 0.04));
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawQrMatrix(ctx, qr, qrX, qrY, qrDrawSize);

      // Bottom Pill CTA
      if (state.caption.trim()) {
        const pillW = Math.round(cardW * 0.8);
        const pillH = Math.round(width * 0.082);
        const pillX = (width - pillW) / 2;
        const pillY = cardTop + cardH - pillH - Math.round(width * 0.045);

        const pillGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
        pillGrad.addColorStop(0, state.fg1);
        pillGrad.addColorStop(1, state.fg2);

        ctx.fillStyle = pillGrad;
        drawUniformRoundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${Math.round(width * 0.029)}px "Plus Jakarta Sans", -apple-system, Segoe UI, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(state.caption.trim().toUpperCase(), width / 2, pillY + pillH / 2 + 1);
      }
      return;
    }

    // STYLE 3: MERCHANT STANDEE CARD (JAZZCASH / SHOP COUNTER STYLE)
    const height = Math.round(width * 1.3);
    canvas.width = width;
    canvas.height = height;

    // Clean crisp white card base
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    // Bold top brand header ribbon
    const headH = Math.round(height * 0.215);
    const headGrad = ctx.createLinearGradient(0, 0, width, headH);
    headGrad.addColorStop(0, state.fg1);
    headGrad.addColorStop(1, state.fg2);
    ctx.fillStyle = headGrad;
    ctx.fillRect(0, 0, width, headH);

    // Subtle gold/accent trim stripe beneath header
    ctx.fillStyle = state.accent;
    ctx.fillRect(0, headH, width, Math.round(width * 0.012));

    // Merchant Title & Subtitle
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(width * 0.062)}px "Plus Jakarta Sans", -apple-system, Segoe UI, sans-serif`;
    ctx.fillText((state.cardTitle.trim() || "RAJAB ALI").toUpperCase(), width / 2, headH * 0.42);

    if (state.cardSub.trim()) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.font = `600 ${Math.round(width * 0.032)}px "Plus Jakarta Sans", -apple-system, Segoe UI, sans-serif`;
      ctx.fillText(state.cardSub.trim(), width / 2, headH * 0.72);
    }

    // Big Dense QR Centered with generous clean quiet zone
    const qrSide = Math.round(width * 0.74);
    const qrX = Math.round((width - qrSide) / 2);
    const qrY = headH + Math.round((height - headH - Math.round(height * 0.13) - qrSide) / 2);

    // Subtle corner accent brackets around QR (luxury standee look)
    const bPad = Math.round(width * 0.042);
    const bLen = Math.round(width * 0.075);
    const bx0 = qrX - bPad;
    const by0 = qrY - bPad;
    const bx1 = qrX + qrSide + bPad;
    const by1 = qrY + qrSide + bPad;

    ctx.save();
    ctx.strokeStyle = state.fg1;
    ctx.lineWidth = Math.max(4, Math.round(width * 0.01));
    ctx.lineCap = "round";
    // Top-left bracket
    ctx.beginPath();
    ctx.moveTo(bx0, by0 + bLen);
    ctx.lineTo(bx0, by0);
    ctx.lineTo(bx0 + bLen, by0);
    ctx.stroke();
    // Top-right bracket
    ctx.beginPath();
    ctx.moveTo(bx1 - bLen, by0);
    ctx.lineTo(bx1, by0);
    ctx.lineTo(bx1, by0 + bLen);
    ctx.stroke();
    // Bottom-left bracket
    ctx.beginPath();
    ctx.moveTo(bx0, by1 - bLen);
    ctx.lineTo(bx0, by1);
    ctx.lineTo(bx0 + bLen, by1);
    ctx.stroke();
    // Bottom-right bracket
    ctx.beginPath();
    ctx.moveTo(bx1 - bLen, by1);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx1, by1 - bLen);
    ctx.stroke();
    ctx.restore();

    drawQrMatrix(ctx, qr, qrX, qrY, qrSide);

    // Bold Footer Scan Bar
    const footH = Math.round(height * 0.115);
    const footY = height - footH;
    const footGrad = ctx.createLinearGradient(0, footY, width, footY);
    footGrad.addColorStop(0, state.fg1);
    footGrad.addColorStop(1, state.fg2);
    ctx.fillStyle = footGrad;
    ctx.fillRect(0, footY, width, footH);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 ${Math.round(width * 0.042)}px "Plus Jakarta Sans", -apple-system, Segoe UI, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      (state.caption.trim() || "SCAN TO CONNECT").toUpperCase(),
      width / 2,
      footY + footH / 2 + 1
    );
  }

  /* --------------------------------------------------------------------------
     CRISP VECTOR SVG EXPORT (MATCHES FLUID CONNECTED STYLE + EYES)
     -------------------------------------------------------------------------- */
  function escapeXml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function svgCustomRoundRectPath(x, y, w, h, rTL, rTR, rBR, rBL) {
    const f = (v) => Number(v.toFixed(2));
    return [
      `M${f(x + rTL)},${f(y)}`,
      `H${f(x + w - rTR)}`,
      rTR ? `Q${f(x + w)},${f(y)} ${f(x + w)},${f(y + rTR)}` : "",
      `V${f(y + h - rBR)}`,
      rBR ? `Q${f(x + w)},${f(y + h)} ${f(x + w - rBR)},${f(y + h)}` : "",
      `H${f(x + rBL)}`,
      rBL ? `Q${f(x)},${f(y + h)} ${f(x)},${f(y + h - rBL)}` : "",
      `V${f(y + rTL)}`,
      rTL ? `Q${f(x)},${f(y)} ${f(x + rTL)},${f(y)}` : "",
      "Z",
    ].join("");
  }

  function buildSvgString(qr) {
    const n = qr.size;
    const cell = 14;
    const qrDrawSize = n * cell;
    const quiet = cell * 4;
    const w = qrDrawSize + quiet * 2;
    const hasCap = Boolean(state.caption.trim());
    const capH = hasCap ? Math.round(w * 0.13) : 0;
    const h = w + capH;
    const cutout = getCutoutBounds(n);

    const parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`,
      `<defs><linearGradient id="qrG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${state.fg1}"/><stop offset="100%" stop-color="${state.fg2}"/></linearGradient></defs>`,
      `<rect width="${w}" height="${h}" fill="#FFFFFF"/>`,
    ];

    const pathCmds = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!isDataCellDark(qr, r, c, cutout)) continue;
        const x = quiet + c * cell;
        const y = quiet + r * cell;
        if (state.dotStyle === "solid") {
          pathCmds.push(`M${x},${y}h${cell}v${cell}h-${cell}Z`);
        } else {
          const up = isDataCellDark(qr, r - 1, c, cutout);
          const down = isDataCellDark(qr, r + 1, c, cutout);
          const left = isDataCellDark(qr, r, c - 1, cutout);
          const right = isDataCellDark(qr, r, c + 1, cutout);
          const gap = state.dotStyle === "pills" ? cell * 0.06 : 0;
          const x0 = left ? x - 0.3 : x + gap;
          const y0 = up ? y - 0.3 : y + gap;
          const x1 = right ? x + cell + 0.3 : x + cell - gap;
          const y1 = down ? y + cell + 0.3 : y + cell - gap;
          const rad = cell * 0.44;
          pathCmds.push(
            svgCustomRoundRectPath(
              x0,
              y0,
              x1 - x0,
              y1 - y0,
              !up && !left ? rad : 0,
              !up && !right ? rad : 0,
              !down && !right ? rad : 0,
              !down && !left ? rad : 0
            )
          );
        }
      }
    }
    parts.push(`<path d="${pathCmds.join(" ")}" fill="url(#qrG)"/>`);

    // Designer Squircle Finder Eyes
    const eyeCoords = [
      [quiet, quiet],
      [quiet + (n - 7) * cell, quiet],
      [quiet, quiet + (n - 7) * cell],
    ];
    const isSolid = state.dotStyle === "solid";
    eyeCoords.forEach(([ex, ey]) => {
      parts.push(
        `<rect x="${ex}" y="${ey}" width="${cell * 7}" height="${cell * 7}" rx="${isSolid ? 0 : (cell * 2.1).toFixed(1)}" fill="${state.eyeColor}"/>`,
        `<rect x="${ex + cell}" y="${ey + cell}" width="${cell * 5}" height="${cell * 5}" rx="${isSolid ? 0 : (cell * 1.3).toFixed(1)}" fill="#FFFFFF"/>`,
        `<rect x="${ex + cell * 2}" y="${ey + cell * 2}" width="${cell * 3}" height="${cell * 3}" rx="${isSolid ? 0 : (cell * 0.9).toFixed(1)}" fill="${state.eyeColor}"/>`
      );
    });

    if (cutout) {
      const cx = w / 2;
      const cy = quiet + qrDrawSize / 2;
      const rad = (cutout.span * cell * 0.44).toFixed(1);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${(cutout.span * cell * 0.51).toFixed(1)}" fill="#FFFFFF"/>`);
      const embedUrl =
        state.logoMode === "custom"
          ? state.customLogoDataUrl
          : state.logoMode === "profile"
          ? state.profileDataUrl
          : "";
      if (embedUrl) {
        parts.push(
          `<defs><clipPath id="lgC"><circle cx="${cx}" cy="${cy}" r="${rad}"/></clipPath></defs>`,
          `<image href="${embedUrl}" x="${cx - rad}" y="${cy - rad}" width="${rad * 2}" height="${rad * 2}" clip-path="url(#lgC)" preserveAspectRatio="xMidYMid slice"/>`,
          `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${state.fg1}" stroke-width="3"/>`
        );
      } else {
        parts.push(`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#qrG)"/>`);
        const iconText =
          state.type === "whatsapp" ? "WA" : state.type === "wifi" ? "WiFi" : state.type === "vcard" ? "ID" : state.type === "text" ? "PAY" : "WEB";
        parts.push(
          `<text x="${cx}" y="${cy + 2}" text-anchor="middle" dominant-baseline="middle" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-weight="800" font-size="${Math.round(rad * 0.62)}" fill="#FFFFFF">${iconText}</text>`
        );
      }
    }

    if (hasCap) {
      const barY = w - Math.round(cell * 0.5);
      const barH = h - barY;
      parts.push(`<rect x="0" y="${barY}" width="${w}" height="${barH}" fill="url(#qrG)"/>`);
      parts.push(
        `<text x="${w / 2}" y="${barY + barH / 2 + 1}" text-anchor="middle" dominant-baseline="middle" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-weight="800" font-size="${Math.round(w * 0.044)}" fill="#FFFFFF">${escapeXml(state.caption.trim().toUpperCase())}</text>`
      );
    }

    parts.push("</svg>");
    return parts.join("");
  }

  /* --------------------------------------------------------------------------
     MAIN LIVE UPDATE
     -------------------------------------------------------------------------- */
  function updateQR() {
    const payload = buildPayload();
    state.lastPayload = payload;
    el.payloadPreview.textContent = payload || "(Enter details on the left to generate your VIP QR Card)";
    el.payloadBytes.textContent = `${new TextEncoder().encode(payload).length} bytes`;

    if (!payload) {
      state.lastQr = null;
      el.qrErrorBox.hidden = false;
      el.qrErrorBox.textContent = "Enter your WhatsApp number, link, Wi-Fi name, or text on the left.";
      return;
    }

    try {
      // Automatically use High ECC (30%) whenever a center logo is active for guaranteed fast scan!
      const ecc = state.logoMode === "none" ? "M" : "H";
      const qr = window.QREngine.generate(payload, ecc);
      state.lastQr = qr;
      el.qrErrorBox.hidden = true;
      el.qrMetaPill.textContent = `V${qr.version} · ECC ${qr.eccLevel} · ${state.dotStyle.toUpperCase()}`;
      renderCardToCanvas(el.qrCanvas, qr, 900);
    } catch (err) {
      state.lastQr = null;
      el.qrErrorBox.hidden = false;
      el.qrErrorBox.textContent = err.message || "Could not generate QR code.";
    }
  }

  /* --------------------------------------------------------------------------
     EXPORT HANDLERS
     -------------------------------------------------------------------------- */
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportPng() {
    if (!state.lastQr) {
      showToast("Please enter valid QR data first.");
      return;
    }
    const offscreen = document.createElement("canvas");
    renderCardToCanvas(offscreen, state.lastQr, state.exportSize);
    offscreen.toBlob((blob) => {
      if (!blob) return;
      const name = `vip_qr_${state.type}_${state.cardStyle}_${state.exportSize}px.png`;
      downloadBlob(blob, name);
      showToast(`Downloaded ${name}`);
    }, "image/png");
  }

  function exportSvg() {
    if (!state.lastQr) {
      showToast("Please enter valid QR data first.");
      return;
    }
    const svg = buildSvgString(state.lastQr);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const name = `vip_qr_${state.type}.svg`;
    downloadBlob(blob, name);
    showToast(`Downloaded ${name}`);
  }

  async function copyImage() {
    if (!state.lastQr) return;
    try {
      const offscreen = document.createElement("canvas");
      renderCardToCanvas(offscreen, state.lastQr, 1080);
      const blob = await new Promise((res) => offscreen.toBlob(res, "image/png"));
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("VIP QR Card copied to clipboard!");
    } catch (_) {
      showToast("Clipboard image copy not supported here — use Download HD PNG.");
    }
  }

  /* --------------------------------------------------------------------------
     PRESETS & EVENTS
     -------------------------------------------------------------------------- */
  const TYPE_DEFAULTS = {
    whatsapp: {
      caption: "SCAN TO CHAT ON WHATSAPP",
      sub: "WhatsApp · +92 333 6021081",
      theme: "whatsapp",
    },
    url: {
      caption: "SCAN TO VISIT WEBSITE",
      sub: "Full-Stack Software Engineer",
      theme: "cyber",
    },
    wifi: {
      caption: "SCAN TO CONNECT WI-FI",
      sub: "Instant Guest Wi-Fi Access",
      theme: "indigo",
    },
    vcard: {
      caption: "SCAN TO SAVE CONTACT",
      sub: "Digital Business Card",
      theme: "gold",
    },
    text: {
      caption: "SCAN FOR ACCOUNT DETAILS",
      sub: "JazzCash / EasyPaisa / Bank",
      theme: "jazzcash",
    },
  };

  function applyBrandThemeById(id) {
    const btn = document.querySelector(`[data-theme-id="${id}"]`);
    if (!btn) return;
    state.fg1 = btn.getAttribute("data-fg1");
    state.fg2 = btn.getAttribute("data-fg2");
    state.eyeColor = btn.getAttribute("data-eye");
    state.accent = btn.getAttribute("data-accent");
    el.fgColor.value = state.fg1;
    el.fgColor2.value = state.fg2;
    el.fgHex.textContent = state.fg1.toUpperCase();
    el.fg2Hex.textContent = state.fg2.toUpperCase();
    el.brandThemes.forEach((b) => b.classList.toggle("active", b === btn));
  }

  function bindEvents() {
    // QR Type Tabs (auto-applies matching VIP theme & caption smoothly!)
    el.typeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const nextType = tab.getAttribute("data-qr-type");
        const prevDefaults = TYPE_DEFAULTS[state.type];
        const nextDefaults = TYPE_DEFAULTS[nextType];
        state.type = nextType;

        el.typeTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        el.panels.forEach((p) => {
          p.hidden = p.getAttribute("data-panel") !== nextType;
        });

        if (nextDefaults) {
          if (el.captionInput.value.trim().toUpperCase() === prevDefaults.caption) {
            el.captionInput.value = nextDefaults.caption;
            state.caption = nextDefaults.caption;
          }
          if (el.cardSubInput.value.trim() === prevDefaults.sub || el.cardSubInput.value.includes("WhatsApp")) {
            el.cardSubInput.value = nextDefaults.sub;
            state.cardSub = nextDefaults.sub;
          }
          applyBrandThemeById(nextDefaults.theme);
        }

        updateQR();
      });
    });

    // Live inputs
    const liveInputs = [
      el.waNumber, el.waMessage, el.urlInput,
      el.wifiSsid, el.wifiPass, el.wifiSec, el.wifiHidden,
      el.vcName, el.vcPhone, el.vcEmail, el.vcOrg, el.vcWeb,
      el.textInput,
    ];
    liveInputs.forEach((inp) => {
      inp?.addEventListener("input", updateQR);
      inp?.addEventListener("change", updateQR);
    });

    // Card Style buttons
    el.cardStyleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cardStyle = btn.getAttribute("data-card-style");
        el.cardStyleBtns.forEach((b) => b.classList.toggle("active", b === btn));
        el.cardIdentityFields.hidden = state.cardStyle === "minimal";
        updateQR();
      });
    });

    el.cardTitleInput.addEventListener("input", () => {
      state.cardTitle = el.cardTitleInput.value;
      updateQR();
    });
    el.cardSubInput.addEventListener("input", () => {
      state.cardSub = el.cardSubInput.value;
      updateQR();
    });
    el.captionInput.addEventListener("input", () => {
      state.caption = el.captionInput.value;
      updateQR();
    });

    // Brand Theme Chips
    el.brandThemes.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyBrandThemeById(btn.getAttribute("data-theme-id"));
        updateQR();
      });
    });

    el.fgColor.addEventListener("input", () => {
      state.fg1 = el.fgColor.value;
      state.eyeColor = state.fg1;
      el.fgHex.textContent = state.fg1.toUpperCase();
      el.brandThemes.forEach((b) => b.classList.remove("active"));
      updateQR();
    });

    el.fgColor2.addEventListener("input", () => {
      state.fg2 = el.fgColor2.value;
      state.accent = state.fg2;
      el.fg2Hex.textContent = state.fg2.toUpperCase();
      el.brandThemes.forEach((b) => b.classList.remove("active"));
      updateQR();
    });

    el.dotStyle.addEventListener("change", () => {
      state.dotStyle = el.dotStyle.value;
      updateQR();
    });

    el.exportSize.addEventListener("change", () => {
      state.exportSize = parseInt(el.exportSize.value, 10) || 1080;
    });

    // Logo Mode Chips
    el.logoModeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-logo-mode");
        if (mode === "profile" && !state.profileImg) {
          showToast("Tip: On local file:// mode, click 'Upload Logo' to pick your photo (auto-loads once hosted live!).");
          return;
        }
        state.logoMode = mode;
        el.logoModeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        el.uploadLogoChip.classList.remove("active");
        updateQR();
      });
    });

    el.logoFileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          state.customLogoImg = img;
          state.customLogoDataUrl = String(reader.result || "");
          state.logoMode = "custom";
          el.logoModeBtns.forEach((b) => b.classList.remove("active"));
          el.uploadLogoChip.classList.add("active");
          updateQR();
          showToast("Custom logo applied cleanly in center!");
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });

    el.downloadPngBtn.addEventListener("click", exportPng);
    el.mainDownloadPngBtn.addEventListener("click", exportPng);
    el.downloadSvgBtn.addEventListener("click", exportSvg);
    el.mainDownloadSvgBtn.addEventListener("click", exportSvg);
    el.copyPngBtn.addEventListener("click", copyImage);
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateBrandAndTheme();
    bindEvents();
    updateQR();
  });
})();

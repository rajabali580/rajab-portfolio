/**
 * ============================================================================
 * RAJAB ALI — OFFLINE IMAGE COMPRESSOR & TARGET KB STUDIO
 * 100% Client-Side HTML5 Canvas Compression · Binary Search Target KB Engine
 * Pure-JS Zero-Dependency .ZIP Batch Export
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const THEME_KEY = "rajab_portfolio_theme";

  /* --------------------------------------------------------------------------
     STATE
     -------------------------------------------------------------------------- */
  const state = {
    mode: "target", // "target" | "quality"
    targetKb: 100,
    autoScale: true,
    quality: 80,
    format: "auto", // "auto" | "image/jpeg" | "image/webp" | "image/png"
    maxWidth: null,
    maxHeight: null,
    items: [], // Array of processed image objects
  };

  let nextId = 1;
  let toastTimer = null;

  /* --------------------------------------------------------------------------
     DOM REFERENCES
     -------------------------------------------------------------------------- */
  const el = {
    themeToggle: document.getElementById("themeToggle"),
    modeTabs: document.querySelectorAll(".mode-tab"),
    modeBadge: document.getElementById("modeBadge"),
    targetPanel: document.getElementById("targetModePanel"),
    qualityPanel: document.getElementById("qualityModePanel"),
    targetKbInput: document.getElementById("targetKbInput"),
    kbPresets: document.querySelectorAll("#kbPresets .preset-chip"),
    autoScaleToggle: document.getElementById("autoScaleToggle"),
    qualitySlider: document.getElementById("qualitySlider"),
    qualityValue: document.getElementById("qualityValue"),
    outputFormat: document.getElementById("outputFormat"),
    formatHint: document.getElementById("formatHint"),
    maxWidthInput: document.getElementById("maxWidthInput"),
    maxHeightInput: document.getElementById("maxHeightInput"),
    dimPresets: document.querySelectorAll("#dimPresets .dim-chip"),
    applySettingsBtn: document.getElementById("applySettingsBtn"),
    recompressAllBtn: document.getElementById("recompressAllBtn"),
    downloadAllBtn: document.getElementById("downloadAllBtn"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    dropzone: document.getElementById("dropzone"),
    fileInput: document.getElementById("fileInput"),
    statsBar: document.getElementById("statsBar"),
    statCount: document.getElementById("statCount"),
    statOrig: document.getElementById("statOrig"),
    statComp: document.getElementById("statComp"),
    statSaved: document.getElementById("statSaved"),
    resultsList: document.getElementById("resultsList"),
    compareModal: document.getElementById("compareModal"),
    compareCloseBtn: document.getElementById("compareCloseBtn"),
    compareTitle: document.getElementById("compareTitle"),
    compareMeta: document.getElementById("compareMeta"),
    compareBeforeImg: document.getElementById("compareBeforeImg"),
    compareAfterImg: document.getElementById("compareAfterImg"),
    compareBeforeClip: document.getElementById("compareBeforeClip"),
    compareDivider: document.getElementById("compareDivider"),
    compareBeforeLabel: document.getElementById("compareBeforeLabel"),
    compareAfterLabel: document.getElementById("compareAfterLabel"),
    compareSlider: document.getElementById("compareSlider"),
    toast: document.getElementById("toast"),
  };

  /* --------------------------------------------------------------------------
     HELPERS
     -------------------------------------------------------------------------- */
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 3200);
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatShortKb(bytes) {
    const kb = bytes / 1024;
    return kb >= 100 ? `${Math.round(kb)} KB` : `${kb.toFixed(1)} KB`;
  }

  function getExtFromMime(mime) {
    if (mime === "image/png") return "png";
    if (mime === "image/webp") return "webp";
    return "jpg";
  }

  function getLabelFromMime(mime) {
    if (mime === "image/png") return "PNG";
    if (mime === "image/webp") return "WEBP";
    return "JPG";
  }

  function buildOutputFilename(origName, mime) {
    const base = origName.replace(/\.[^.]+$/, "");
    const ext = getExtFromMime(mime);
    const suffix = state.mode === "target" ? `_${state.targetKb}kb` : "_compressed";
    return `${base}${suffix}.${ext}`;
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
    }

    const saved = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(saved);
    el.themeToggle?.addEventListener("click", () => {
      const curr = document.documentElement.getAttribute("data-theme") || "dark";
      const next = curr === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#050A14" : "#F6F9FC");
  }

  /* --------------------------------------------------------------------------
     CANVAS IMAGE LOADING & ENCODING
     -------------------------------------------------------------------------- */
  function loadImageElement(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Could not decode image: ${file.name}`));
      };
      img.src = url;
    });
  }

  function computeBoundedDimensions(origW, origH, maxW, maxH) {
    let w = origW;
    let h = origH;
    if (maxW && w > maxW) {
      const ratio = maxW / w;
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }
    if (maxH && h > maxH) {
      const ratio = maxH / h;
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }

  function canvasHasTransparency(img) {
    const sampleCanvas = document.createElement("canvas");
    const sw = Math.min(img.naturalWidth, 128);
    const sh = Math.min(img.naturalHeight, 128);
    sampleCanvas.width = sw;
    sampleCanvas.height = sh;
    const ctx = sampleCanvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 250) return true;
    }
    return false;
  }

  let webpSupportedCache = null;
  function supportsWebP() {
    if (webpSupportedCache !== null) return webpSupportedCache;
    try {
      const c = document.createElement("canvas");
      c.width = 2;
      c.height = 2;
      webpSupportedCache = c.toDataURL("image/webp").startsWith("data:image/webp");
    } catch (_) {
      webpSupportedCache = false;
    }
    return webpSupportedCache;
  }

  function resolveTargetMime(file, img) {
    if (state.format !== "auto") {
      if (state.format === "image/webp" && !supportsWebP()) {
        return "image/jpeg";
      }
      return state.format;
    }
    // Smart Auto: keep transparency with WebP if available; otherwise JPEG for ultra-compatible compact size
    const isPngOrWebp = file.type === "image/png" || file.type === "image/webp";
    if (isPngOrWebp && canvasHasTransparency(img) && supportsWebP()) {
      return "image/webp";
    }
    return "image/jpeg";
  }

  function renderToBlob(img, width, height, mime, quality) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width));
      canvas.height = Math.max(1, Math.round(height));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Fill clean white background when exporting to JPEG (avoids black transparent pixels)
      if (mime === "image/jpeg") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Canvas failed to generate compressed image."));
            return;
          }
          resolve(blob);
        },
        mime,
        mime === "image/png" ? undefined : quality
      );
    });
  }

  /* --------------------------------------------------------------------------
     CORE COMPRESSION ENGINE (TARGET KB BINARY SEARCH + AUTO-SCALE)
     -------------------------------------------------------------------------- */
  async function compressImageCore(file, img) {
    const mime = resolveTargetMime(file, img);
    const startDims = computeBoundedDimensions(
      img.naturalWidth,
      img.naturalHeight,
      state.maxWidth,
      state.maxHeight
    );

    // MODE A: MANUAL QUALITY
    if (state.mode === "quality") {
      const q = Math.min(1, Math.max(0.05, state.quality / 100));
      const blob = await renderToBlob(img, startDims.w, startDims.h, mime, q);
      return {
        blob,
        mime,
        width: startDims.w,
        height: startDims.h,
        qualityUsed: Math.round(q * 100),
        hitTarget: true,
        targetKb: null,
      };
    }

    // MODE B: TARGET SIZE (KB)
    const targetBytes = Math.max(10 * 1024, Math.round(state.targetKb * 1024));
    let w = startDims.w;
    let h = startDims.h;

    // Special case: PNG ignores quality, so we scale dimensions down if needed
    if (mime === "image/png") {
      let bestBlob = await renderToBlob(img, w, h, mime, 1);
      let bestW = w;
      let bestH = h;
      let pass = 0;

      while (bestBlob.size > targetBytes && state.autoScale && pass < 10 && Math.max(w, h) > 160) {
        const ratio = Math.max(0.65, Math.min(0.88, Math.sqrt(targetBytes / bestBlob.size) * 0.96));
        w = Math.max(120, Math.round(w * ratio));
        h = Math.max(120, Math.round(h * ratio));
        bestBlob = await renderToBlob(img, w, h, mime, 1);
        bestW = w;
        bestH = h;
        pass++;
      }

      return {
        blob: bestBlob,
        mime,
        width: bestW,
        height: bestH,
        qualityUsed: 100,
        hitTarget: bestBlob.size <= targetBytes,
        targetKb: state.targetKb,
      };
    }

    // Lossy formats (JPEG / WebP): Binary search quality + gentle dimension scale if needed
    let bestOverall = null;
    const maxScalePasses = state.autoScale ? 8 : 1;

    for (let pass = 0; pass < maxScalePasses; pass++) {
      // Quick check at high quality first (0.94)
      const highBlob = await renderToBlob(img, w, h, mime, 0.94);
      if (highBlob.size <= targetBytes) {
        return {
          blob: highBlob,
          mime,
          width: w,
          height: h,
          qualityUsed: 94,
          hitTarget: true,
          targetKb: state.targetKb,
        };
      }

      // Check minimum clean quality floor before deciding to scale down
      const minQ = pass < maxScalePasses - 1 && state.autoScale ? 0.22 : 0.06;
      const lowBlob = await renderToBlob(img, w, h, mime, minQ);

      if (!bestOverall || lowBlob.size < bestOverall.blob.size) {
        bestOverall = {
          blob: lowBlob,
          mime,
          width: w,
          height: h,
          qualityUsed: Math.round(minQ * 100),
          hitTarget: lowBlob.size <= targetBytes,
          targetKb: state.targetKb,
        };
      }

      if (lowBlob.size <= targetBytes) {
        // Binary search between minQ and 0.94 to maximize sharpness while staying <= targetBytes
        let lo = minQ;
        let hi = 0.94;
        let bestFit = {
          blob: lowBlob,
          quality: minQ,
        };

        for (let iter = 0; iter < 8; iter++) {
          const mid = (lo + hi) / 2;
          const midBlob = await renderToBlob(img, w, h, mime, mid);
          if (midBlob.size <= targetBytes) {
            bestFit = { blob: midBlob, quality: mid };
            lo = mid;
            // Close enough (within 2% of target) — stop early for speed!
            if (midBlob.size >= targetBytes * 0.975) break;
          } else {
            hi = mid;
          }
        }

        return {
          blob: bestFit.blob,
          mime,
          width: w,
          height: h,
          qualityUsed: Math.round(bestFit.quality * 100),
          hitTarget: true,
          targetKb: state.targetKb,
        };
      }

      // Still larger than target even at minQ -> smoothly downscale dimensions and retry
      if (!state.autoScale || Math.max(w, h) <= 160) break;
      const scaleFactor = Math.max(0.62, Math.min(0.84, Math.sqrt(targetBytes / lowBlob.size) * 0.95));
      w = Math.max(140, Math.round(w * scaleFactor));
      h = Math.max(140, Math.round(h * scaleFactor));
    }

    return bestOverall;
  }

  /* --------------------------------------------------------------------------
     QUEUE PROCESSING
     -------------------------------------------------------------------------- */
  async function handleFiles(fileList) {
    const validFiles = Array.from(fileList || []).filter((f) =>
      /^image\/(jpeg|jpg|png|webp|bmp|gif)$/i.test(f.type)
    );

    if (!validFiles.length) {
      showToast("Please select valid image files (JPG, PNG, WebP, BMP).");
      return;
    }

    syncStateFromInputs();

    for (const file of validFiles) {
      const id = nextId++;
      const item = {
        id,
        file,
        origUrl: null,
        compUrl: null,
        img: null,
        origWidth: 0,
        origHeight: 0,
        compBlob: null,
        compMime: "image/jpeg",
        compWidth: 0,
        compHeight: 0,
        qualityUsed: 80,
        hitTarget: true,
        targetKb: state.mode === "target" ? state.targetKb : null,
        status: "processing",
        error: null,
      };

      state.items.unshift(item);
      renderUI();

      try {
        const loaded = await loadImageElement(file);
        item.img = loaded.img;
        item.origUrl = loaded.url;
        item.origWidth = loaded.img.naturalWidth;
        item.origHeight = loaded.img.naturalHeight;

        await compressSingleItem(item);
      } catch (err) {
        item.status = "error";
        item.error = err.message || "Failed to compress image";
        renderUI();
      }
    }

    showToast(
      validFiles.length === 1
        ? "Image compressed offline!"
        : `${validFiles.length} images compressed offline!`
    );
  }

  async function compressSingleItem(item) {
    if (!item.img) return;
    item.status = "processing";
    renderUI();

    const result = await compressImageCore(item.file, item.img);
    if (item.compUrl) URL.revokeObjectURL(item.compUrl);

    item.compBlob = result.blob;
    item.compUrl = URL.createObjectURL(result.blob);
    item.compMime = result.mime;
    item.compWidth = result.width;
    item.compHeight = result.height;
    item.qualityUsed = result.qualityUsed;
    item.hitTarget = result.hitTarget;
    item.targetKb = result.targetKb;
    item.status = "done";

    renderUI();
  }

  async function recompressAll() {
    if (!state.items.length) return;
    syncStateFromInputs();

    for (const item of state.items) {
      if (item.img) {
        try {
          await compressSingleItem(item);
        } catch (err) {
          item.status = "error";
          item.error = err.message;
        }
      }
    }

    renderUI();
    showToast(
      state.mode === "target"
        ? `Re-compressed all images to ≤ ${state.targetKb} KB!`
        : `Re-compressed all images at ${state.quality}% quality!`
    );
  }

  /* --------------------------------------------------------------------------
     UI RENDERING
     -------------------------------------------------------------------------- */
  function renderUI() {
    const doneItems = state.items.filter((i) => i.status === "done" && i.compBlob);
    const hasItems = state.items.length > 0;

    el.recompressAllBtn.disabled = !hasItems;
    el.applySettingsBtn.disabled = !hasItems;
    el.clearAllBtn.disabled = !hasItems;
    el.downloadAllBtn.disabled = doneItems.length === 0;
    el.downloadAllBtn.textContent =
      doneItems.length > 1 ? `Download All (${doneItems.length} · .ZIP)` : "Download Image";

    if (doneItems.length > 0) {
      const totalOrig = doneItems.reduce((sum, i) => sum + i.file.size, 0);
      const totalComp = doneItems.reduce((sum, i) => sum + i.compBlob.size, 0);
      const savedPct = totalOrig > 0 ? Math.round(((totalOrig - totalComp) / totalOrig) * 100) : 0;

      el.statsBar.hidden = false;
      el.statCount.textContent = String(doneItems.length);
      el.statOrig.textContent = formatBytes(totalOrig);
      el.statComp.textContent = formatBytes(totalComp);
      el.statSaved.textContent =
        savedPct >= 0 ? `-${savedPct}% (${formatBytes(totalOrig - totalComp)})` : `+${Math.abs(savedPct)}%`;
    } else {
      el.statsBar.hidden = true;
    }

    el.resultsList.innerHTML = "";
    state.items.forEach((item) => {
      el.resultsList.appendChild(createItemCard(item));
    });
  }

  function createItemCard(item) {
    const card = document.createElement("article");
    card.className = "img-card";

    const thumbWrap = document.createElement("div");
    thumbWrap.className = "img-thumb-wrap";

    const thumb = document.createElement("img");
    thumb.className = "img-thumb";
    thumb.src = item.compUrl || item.origUrl || "";
    thumb.alt = item.file.name;
    thumbWrap.appendChild(thumb);

    if (item.status === "done") {
      const cmpBtn = document.createElement("button");
      cmpBtn.type = "button";
      cmpBtn.className = "thumb-compare-btn";
      cmpBtn.textContent = "Compare ◀▶";
      cmpBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openCompareModal(item);
      });
      thumbWrap.appendChild(cmpBtn);
      thumbWrap.addEventListener("click", () => openCompareModal(item));
    }

    const info = document.createElement("div");
    info.className = "img-info";

    const nameRow = document.createElement("div");
    nameRow.className = "img-name-row";

    const nameEl = document.createElement("div");
    nameEl.className = "img-name";
    nameEl.textContent = item.file.name;
    nameEl.title = item.file.name;
    nameRow.appendChild(nameEl);

    if (item.status === "done") {
      const fmtPill = document.createElement("span");
      fmtPill.className = "fmt-pill mono";
      fmtPill.textContent = getLabelFromMime(item.compMime);
      nameRow.appendChild(fmtPill);
    }

    info.appendChild(nameRow);

    if (item.status === "processing") {
      const prog = document.createElement("div");
      prog.className = "img-processing mono";
      prog.textContent = "Compressing locally in browser...";
      info.appendChild(prog);
    } else if (item.status === "error") {
      const errEl = document.createElement("div");
      errEl.className = "danger-text";
      errEl.textContent = item.error || "Compression error";
      info.appendChild(errEl);
    } else {
      const origSize = item.file.size;
      const newSize = item.compBlob.size;
      const diffPct = origSize > 0 ? Math.round(((origSize - newSize) / origSize) * 100) : 0;

      const sizeFlow = document.createElement("div");
      sizeFlow.className = "size-flow mono";
      sizeFlow.innerHTML = `
        <span class="size-orig">${formatBytes(origSize)}</span>
        <span class="size-arrow">→</span>
        <span class="size-new">${formatBytes(newSize)}</span>
        <span class="save-badge ${diffPct < 0 ? "warn" : ""}">
          ${diffPct >= 0 ? `-${diffPct}% saved` : `+${Math.abs(diffPct)}%`}
        </span>
      `;
      info.appendChild(sizeFlow);

      const metaLine = document.createElement("div");
      metaLine.className = "img-meta-line mono";

      const dimsSpan = document.createElement("span");
      dimsSpan.textContent = `${item.origWidth}×${item.origHeight} → ${item.compWidth}×${item.compHeight}px`;
      metaLine.appendChild(dimsSpan);

      if (item.compMime !== "image/png") {
        const qSpan = document.createElement("span");
        qSpan.textContent = `Q: ${item.qualityUsed}%`;
        metaLine.appendChild(qSpan);
      }

      if (item.targetKb) {
        const targetSpan = document.createElement("span");
        targetSpan.className = item.hitTarget ? "target-hit" : "target-close";
        targetSpan.textContent = item.hitTarget
          ? `✓ Under ${item.targetKb} KB`
          : `Closest to ${item.targetKb} KB`;
        metaLine.appendChild(targetSpan);
      }

      info.appendChild(metaLine);
    }

    const actions = document.createElement("div");
    actions.className = "img-actions";

    if (item.status === "done") {
      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "btn btn-gold btn-sm";
      dlBtn.textContent = "Download";
      dlBtn.addEventListener("click", () => downloadSingle(item));
      actions.appendChild(dlBtn);

      const cmpSmall = document.createElement("button");
      cmpSmall.type = "button";
      cmpSmall.className = "btn btn-outline btn-sm";
      cmpSmall.textContent = "Compare";
      cmpSmall.addEventListener("click", () => openCompareModal(item));
      actions.appendChild(cmpSmall);
    }

    const remBtn = document.createElement("button");
    remBtn.type = "button";
    remBtn.className = "btn btn-ghost btn-sm danger-text";
    remBtn.textContent = "Remove";
    remBtn.addEventListener("click", () => removeItem(item.id));
    actions.appendChild(remBtn);

    card.appendChild(thumbWrap);
    card.appendChild(info);
    card.appendChild(actions);
    return card;
  }

  function removeItem(id) {
    const idx = state.items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const [removed] = state.items.splice(idx, 1);
    if (removed.origUrl) URL.revokeObjectURL(removed.origUrl);
    if (removed.compUrl) URL.revokeObjectURL(removed.compUrl);
    renderUI();
  }

  function clearAll() {
    state.items.forEach((item) => {
      if (item.origUrl) URL.revokeObjectURL(item.origUrl);
      if (item.compUrl) URL.revokeObjectURL(item.compUrl);
    });
    state.items = [];
    renderUI();
    showToast("Cleared image queue.");
  }

  /* --------------------------------------------------------------------------
     DOWNLOAD SINGLE & PURE-JS OFFLINE .ZIP EXPORT
     -------------------------------------------------------------------------- */
  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function downloadSingle(item) {
    if (!item.compBlob) return;
    const filename = buildOutputFilename(item.file.name, item.compMime);
    triggerDownload(item.compBlob, filename);
    showToast(`Downloaded ${filename}`);
  }

  // Zero-dependency CRC32 table for valid .ZIP archive generation
  const crcTable = (function () {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  async function buildStoreZip(entries) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = encoder.encode(entry.name);
      const dataBytes = new Uint8Array(await entry.blob.arrayBuffer());
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local File Header (30 bytes + filename)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true); // Local file header signature
      lv.setUint16(4, 20, true); // Version needed
      lv.setUint16(6, 0x0800, true); // UTF-8 flag
      lv.setUint16(8, 0, true); // Compression method 0 (Store)
      lv.setUint16(10, 0, true); // Mod time
      lv.setUint16(12, 0, true); // Mod date
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      // Central Directory Header (46 bytes + filename)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + size;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);

    // End of Central Directory Record (22 bytes)
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
  }

  async function downloadAll() {
    const doneItems = state.items.filter((i) => i.status === "done" && i.compBlob);
    if (!doneItems.length) return;

    if (doneItems.length === 1) {
      downloadSingle(doneItems[0]);
      return;
    }

    const usedNames = new Map();
    const entries = doneItems.map((item) => {
      let name = buildOutputFilename(item.file.name, item.compMime);
      if (usedNames.has(name)) {
        const count = usedNames.get(name) + 1;
        usedNames.set(name, count);
        name = name.replace(/(\.[^.]+)$/, `_${count}$1`);
      } else {
        usedNames.set(name, 1);
      }
      return { name, blob: item.compBlob };
    });

    const zipBlob = await buildStoreZip(entries);
    triggerDownload(zipBlob, `compressed_images_${doneItems.length}.zip`);
    showToast(`Downloaded ${doneItems.length} images as .ZIP!`);
  }

  /* --------------------------------------------------------------------------
     BEFORE / AFTER COMPARE MODAL
     -------------------------------------------------------------------------- */
  function openCompareModal(item) {
    if (!item || !item.origUrl || !item.compUrl) return;
    el.compareTitle.textContent = item.file.name;
    el.compareMeta.textContent = `${formatBytes(item.file.size)} → ${formatBytes(item.compBlob.size)} (${item.compWidth}×${item.compHeight}px)`;
    el.compareBeforeImg.src = item.origUrl;
    el.compareAfterImg.src = item.compUrl;
    el.compareBeforeLabel.textContent = `ORIGINAL · ${formatShortKb(item.file.size)}`;
    el.compareAfterLabel.textContent = `COMPRESSED · ${formatShortKb(item.compBlob.size)}`;

    el.compareSlider.value = "50";
    updateCompareSplit(50);

    el.compareModal.classList.add("open");
    el.compareModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCompareModal() {
    el.compareModal.classList.remove("open");
    el.compareModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function updateCompareSplit(pct) {
    const rightInset = 100 - pct;
    el.compareBeforeClip.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
    el.compareDivider.style.left = `${pct}%`;
  }

  /* --------------------------------------------------------------------------
     CONTROLS & EVENT BINDINGS
     -------------------------------------------------------------------------- */
  function syncStateFromInputs() {
    const kb = parseInt(el.targetKbInput.value, 10);
    state.targetKb = Number.isFinite(kb) && kb >= 10 ? Math.min(10000, kb) : 100;
    state.autoScale = Boolean(el.autoScaleToggle.checked);
    state.quality = parseInt(el.qualitySlider.value, 10) || 80;
    state.format = el.outputFormat.value || "auto";

    const mw = parseInt(el.maxWidthInput.value, 10);
    const mh = parseInt(el.maxHeightInput.value, 10);
    state.maxWidth = Number.isFinite(mw) && mw >= 64 ? mw : null;
    state.maxHeight = Number.isFinite(mh) && mh >= 64 ? mh : null;

    if (el.formatHint) {
      el.formatHint.hidden = !(state.mode === "target" && state.format === "image/png");
    }
  }

  function setMode(mode) {
    state.mode = mode;
    el.modeTabs.forEach((tab) => {
      const active = tab.getAttribute("data-mode") === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    el.targetPanel.hidden = mode !== "target";
    el.qualityPanel.hidden = mode !== "quality";
    el.modeBadge.textContent = mode === "target" ? "TARGET KB" : "MANUAL %";
    syncStateFromInputs();
  }

  function bindEvents() {
    // Mode switch
    el.modeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        setMode(tab.getAttribute("data-mode"));
        if (state.items.length) recompressAll();
      });
    });

    // Target KB presets
    el.kbPresets.forEach((chip) => {
      chip.addEventListener("click", () => {
        const kb = chip.getAttribute("data-kb");
        el.targetKbInput.value = kb;
        el.kbPresets.forEach((c) => c.classList.toggle("active", c === chip));
        syncStateFromInputs();
        if (state.items.length) recompressAll();
      });
    });

    el.targetKbInput.addEventListener("input", () => {
      const val = el.targetKbInput.value;
      el.kbPresets.forEach((c) => c.classList.toggle("active", c.getAttribute("data-kb") === val));
      syncStateFromInputs();
    });

    el.targetKbInput.addEventListener("change", () => {
      syncStateFromInputs();
      if (state.items.length) recompressAll();
    });

    el.autoScaleToggle.addEventListener("change", () => {
      syncStateFromInputs();
      if (state.items.length) recompressAll();
    });

    // Quality slider
    el.qualitySlider.addEventListener("input", () => {
      el.qualityValue.textContent = `${el.qualitySlider.value}%`;
      syncStateFromInputs();
    });

    el.qualitySlider.addEventListener("change", () => {
      if (state.items.length) recompressAll();
    });

    // Output format
    el.outputFormat.addEventListener("change", () => {
      syncStateFromInputs();
      if (state.items.length) recompressAll();
    });

    // Dimension presets
    el.dimPresets.forEach((chip) => {
      chip.addEventListener("click", () => {
        el.maxWidthInput.value = chip.getAttribute("data-w") || "";
        el.maxHeightInput.value = chip.getAttribute("data-h") || "";
        el.dimPresets.forEach((c) => c.classList.toggle("active", c === chip));
        syncStateFromInputs();
        if (state.items.length) recompressAll();
      });
    });

    [el.maxWidthInput, el.maxHeightInput].forEach((inp) => {
      inp.addEventListener("input", () => {
        el.dimPresets.forEach((c) => c.classList.remove("active"));
        syncStateFromInputs();
      });
    });

    // Top & apply buttons
    el.applySettingsBtn.addEventListener("click", recompressAll);
    el.recompressAllBtn.addEventListener("click", recompressAll);
    el.downloadAllBtn.addEventListener("click", downloadAll);
    el.clearAllBtn.addEventListener("click", clearAll);

    // Dropzone click & keyboard
    el.dropzone.addEventListener("click", () => el.fileInput.click());
    el.dropzone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        el.fileInput.click();
      }
    });

    el.fileInput.addEventListener("change", (e) => {
      if (e.target.files?.length) {
        handleFiles(e.target.files);
        e.target.value = "";
      }
    });

    // Drag & Drop events
    ["dragenter", "dragover"].forEach((evt) => {
      el.dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        el.dropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      el.dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        el.dropzone.classList.remove("dragover");
      });
    });
    el.dropzone.addEventListener("drop", (e) => {
      if (e.dataTransfer?.files?.length) {
        handleFiles(e.dataTransfer.files);
      }
    });

    // Paste from clipboard (Ctrl+V screenshots!)
    document.addEventListener("paste", (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedImages = [];
      for (const item of items) {
        if (item.type && item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) pastedImages.push(f);
        }
      }
      if (pastedImages.length) {
        handleFiles(pastedImages);
      }
    });

    // Compare Modal
    el.compareSlider.addEventListener("input", () => {
      updateCompareSplit(Number(el.compareSlider.value));
    });
    el.compareCloseBtn.addEventListener("click", closeCompareModal);
    el.compareModal.addEventListener("click", (e) => {
      if (e.target === el.compareModal) closeCompareModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.compareModal.classList.contains("open")) {
        closeCompareModal();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateBrandAndTheme();
    syncStateFromInputs();
    bindEvents();
  });
})();

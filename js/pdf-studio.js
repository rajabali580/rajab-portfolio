/**
 * ============================================================================
 * RAJAB ALI — VIP VISUAL LETTERHEAD & PDF STUDIO CONTROLLER
 *   1. Visual Letterhead & PDF Editor (100% Template-Preserving!)
 *      - ✨ Direct Click-to-Edit PDF Text (Click & Backspace existing PDF words!)
 *      - 🧹 Smart Auto-Paper-Color Eraser Brush (Wipe words cleanly, undoable)
 *      - 🩹 Replace Text Box + 🔤 Clean Text Box + 📊 Editable Table + 🖼️ Stamp
 *      - ⋮⋮ Floating Move/Resize/Delete Bar + 🗑️ Drag-to-Delete Trash Zone
 *      - Layers List + Arrow-Key Nudge + Ctrl+Z Undo + Pixel-Exact HD PDF/PNG Export
 *   2. Images -> PDF (100% Pure-JS Offline)
 *   3. PDF -> HD Images (PNG / JPG + Batch .ZIP)
 *   4. Merge Multiple PDFs
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const THEME_KEY = "rajab_portfolio_theme";
  const REF_WIDTH = 800;
  const DEFAULT_SERIF_FONT = "'Times New Roman', Tinos, Georgia, serif";

  let activeSuite = "visual-editor";
  let toastTimer = null;
  let seqId = 1;

  // Visual Editor State
  const ve = {
    tool: "cover", // "cover" | "pdf-edit" | "eraser" | "crop" | "text" | "select"
    eraserSize: 22,
    zoom: 1, // Page canvas display zoom (0.5 .. 2.2)
    stretchHandles: false, // When true, side handles (n/s/e/w) stretch text scaleX/scaleY live!
    baseName: "edited_letterhead",
    // pages: { canvas, width, height, paperHex, pdfTextBlocks, layers, eraseStrokes }
    pages: [],
    pageIdx: 0,
    selectedId: null,
    history: [],
    drawing: null,
    erasing: null,
    dragging: null,
    cropCanvasRaw: null,
    cropPaperHex: "#FFFFFF",
    cropTitle: "Extracted Asset",
  };

  // PDF -> Word state
  let lastP2wBlob = null;
  let lastP2wName = "converted.docx";

  // Other Tab Queues
  const imgPdfQueue = [];
  let pdfImgPages = [];
  const mergePdfQueue = [];

  const el = {
    themeToggle: document.getElementById("themeToggle"),
    suiteTabs: document.querySelectorAll(".suite-tab"),
    suitePanels: document.querySelectorAll(".suite-panel"),
    progressBanner: document.getElementById("progressBanner"),
    progressLabel: document.getElementById("progressLabel"),
    progressPct: document.getElementById("progressPct"),
    progressFill: document.getElementById("progressFill"),

    // Visual Editor
    veUploadWrap: document.getElementById("veUploadWrap"),
    veDropzone: document.getElementById("veDropzone"),
    veFileInput: document.getElementById("veFileInput"),
    veWorkspace: document.getElementById("veWorkspace"),
    veToolBtns: document.querySelectorAll("[data-ve-tool]"),
    vePdfEditBtn: document.getElementById("vePdfEditBtn"),
    veAddTableBtn: document.getElementById("veAddTableBtn"),
    veStampInput: document.getElementById("veStampInput"),
    veCopyBgBtn: document.getElementById("veCopyBgBtn"),
    vePageNav: document.getElementById("vePageNav"),
    vePrevPageBtn: document.getElementById("vePrevPageBtn"),
    veNextPageBtn: document.getElementById("veNextPageBtn"),
    vePageLabel: document.getElementById("vePageLabel"),
    veUndoBtn: document.getElementById("veUndoBtn"),
    veChangeFileBtn: document.getElementById("veChangeFileBtn"),
    veExportDocxBtn: document.getElementById("veExportDocxBtn"),
    veExportPngBtn: document.getElementById("veExportPngBtn"),
    veExportPdfBtn: document.getElementById("veExportPdfBtn"),
    veInspTitle: document.getElementById("veInspTitle"),
    veLayerCount: document.getElementById("veLayerCount"),
    veEmptyInspector: document.getElementById("veEmptyInspector"),
    veEraserControls: document.getElementById("veEraserControls"),
    veEraserSize: document.getElementById("veEraserSize"),
    veEraserSizeVal: document.getElementById("veEraserSizeVal"),
    veGuideText: document.getElementById("veGuideText"),
    vePaperColorSwatch: document.getElementById("vePaperColorSwatch"),
    vePaperColorHex: document.getElementById("vePaperColorHex"),
    veLayerInspector: document.getElementById("veLayerInspector"),
    veTextFieldWrap: document.getElementById("veTextFieldWrap"),
    vePropText: document.getElementById("vePropText"),
    veFontPropsWrap: document.getElementById("veFontPropsWrap"),
    vePropFont: document.getElementById("vePropFont"),
    vePropSize: document.getElementById("vePropSize"),
    vePropWeight: document.getElementById("vePropWeight"),
    vePropSpacing: document.getElementById("vePropSpacing"),
    veSpacingVal: document.getElementById("veSpacingVal"),
    vePropColor: document.getElementById("vePropColor"),
    vePropColorHex: document.getElementById("vePropColorHex"),
    vePropAlign: document.getElementById("vePropAlign"),
    veBoldBtn: document.getElementById("veBoldBtn"),
    veItalicBtn: document.getElementById("veItalicBtn"),
    veStretchModeBtn: document.getElementById("veStretchModeBtn"),
    vePropScaleX: document.getElementById("vePropScaleX"),
    vePropScaleY: document.getElementById("vePropScaleY"),
    veScaleXVal: document.getElementById("veScaleXVal"),
    veScaleYVal: document.getElementById("veScaleYVal"),
    veResetStretchBtn: document.getElementById("veResetStretchBtn"),
    veZoomOutBtn: document.getElementById("veZoomOutBtn"),
    veZoomInBtn: document.getElementById("veZoomInBtn"),
    veZoomResetBtn: document.getElementById("veZoomResetBtn"),
    veZoomLabel: document.getElementById("veZoomLabel"),
    veBgPropsWrap: document.getElementById("veBgPropsWrap"),
    vePropUseBg: document.getElementById("vePropUseBg"),
    veBgColorRow: document.getElementById("veBgColorRow"),
    vePropBgColor: document.getElementById("vePropBgColor"),
    vePropBgHex: document.getElementById("vePropBgHex"),
    veAutoMatchBtn: document.getElementById("veAutoMatchBtn"),
    veTablePropsWrap: document.getElementById("veTablePropsWrap"),
    veAddRowBtn: document.getElementById("veAddRowBtn"),
    veRemRowBtn: document.getElementById("veRemRowBtn"),
    veAddColBtn: document.getElementById("veAddColBtn"),
    veRemColBtn: document.getElementById("veRemColBtn"),
    veTableBorderWidth: document.getElementById("veTableBorderWidth"),
    veTableBorderColor: document.getElementById("veTableBorderColor"),
    veTableBorderHex: document.getElementById("veTableBorderHex"),
    veTableHeaderBold: document.getElementById("veTableHeaderBold"),
    veBgScaleX: document.getElementById("veBgScaleX"),
    veBgScaleY: document.getElementById("veBgScaleY"),
    veBgShiftX: document.getElementById("veBgShiftX"),
    veBgShiftY: document.getElementById("veBgShiftY"),
    veBgScaleXVal: document.getElementById("veBgScaleXVal"),
    veBgScaleYVal: document.getElementById("veBgScaleYVal"),
    veBgShiftXVal: document.getElementById("veBgShiftXVal"),
    veBgShiftYVal: document.getElementById("veBgShiftYVal"),
    veBgFillBtn: document.getElementById("veBgFillBtn"),
    veBgResetBtn: document.getElementById("veBgResetBtn"),
    veDuplicateBtn: document.getElementById("veDuplicateBtn"),
    veDeleteLayerBtn: document.getElementById("veDeleteLayerBtn"),
    veLayersSection: document.getElementById("veLayersSection"),
    veLayersList: document.getElementById("veLayersList"),
    veStageHint: document.getElementById("veStageHint"),
    veCanvasBoard: document.getElementById("veCanvasBoard"),
    veBaseCanvas: document.getElementById("veBaseCanvas"),
    veEraseCanvas: document.getElementById("veEraseCanvas"),
    vePdfTextLayer: document.getElementById("vePdfTextLayer"),
    veOverlayLayer: document.getElementById("veOverlayLayer"),
    veDrawMarquee: document.getElementById("veDrawMarquee"),
    veTrashZone: document.getElementById("veTrashZone"),

    // Asset Crop/Extract Modal
    assetModal: document.getElementById("assetModal"),
    assetModalClose: document.getElementById("assetModalClose"),
    assetModalTitle: document.getElementById("assetModalTitle"),
    assetPreviewCanvas: document.getElementById("assetPreviewCanvas"),
    assetRemoveBgToggle: document.getElementById("assetRemoveBgToggle"),
    assetDownloadBtn: document.getElementById("assetDownloadBtn"),
    assetCopyBtn: document.getElementById("assetCopyBtn"),
    assetInsertStampBtn: document.getElementById("assetInsertStampBtn"),

    // PDF -> Word Tab
    p2wDropzone: document.getElementById("p2wDropzone"),
    p2wFileInput: document.getElementById("p2wFileInput"),
    p2wMode: document.getElementById("p2wMode"),
    p2wProtectFrame: document.getElementById("p2wProtectFrame"),
    p2wResultBox: document.getElementById("p2wResultBox"),
    p2wResultName: document.getElementById("p2wResultName"),
    p2wResultMeta: document.getElementById("p2wResultMeta"),
    p2wDownloadBtn: document.getElementById("p2wDownloadBtn"),

    // Images -> PDF
    imgPdfDrop: document.getElementById("imgPdfDrop"),
    imgPdfInput: document.getElementById("imgPdfInput"),
    imgPdfList: document.getElementById("imgPdfList"),
    pdfPageSize: document.getElementById("pdfPageSize"),
    pdfOrientation: document.getElementById("pdfOrientation"),
    pdfMargin: document.getElementById("pdfMargin"),
    pdfImgQuality: document.getElementById("pdfImgQuality"),
    buildImgPdfBtn: document.getElementById("buildImgPdfBtn"),
    clearImgPdfBtn: document.getElementById("clearImgPdfBtn"),

    // PDF -> Images
    pdfImgDrop: document.getElementById("pdfImgDrop"),
    pdfImgInput: document.getElementById("pdfImgInput"),
    pdfImgFmt: document.getElementById("pdfImgFmt"),
    pdfImgScale: document.getElementById("pdfImgScale"),
    downloadAllPdfImgsBtn: document.getElementById("downloadAllPdfImgsBtn"),
    pdfImgResults: document.getElementById("pdfImgResults"),

    // Merge PDF
    mergePdfDrop: document.getElementById("mergePdfDrop"),
    mergePdfInput: document.getElementById("mergePdfInput"),
    mergePdfList: document.getElementById("mergePdfList"),
    runMergePdfBtn: document.getElementById("runMergePdfBtn"),
    clearMergePdfBtn: document.getElementById("clearMergePdfBtn"),

    toast: document.getElementById("toast"),
  };

  /* --------------------------------------------------------------------------
     COMMON HELPERS
     -------------------------------------------------------------------------- */
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 3200);
  }

  function setProgress(show, label, pct) {
    if (!el.progressBanner) return;
    el.progressBanner.hidden = !show;
    if (show) {
      el.progressLabel.textContent = label || "Processing...";
      const c = Math.max(0, Math.min(100, Math.round(pct || 0)));
      el.progressPct.textContent = `${c}%`;
      el.progressFill.style.width = `${c}%`;
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1800);
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripExt(name) {
    return String(name || "document").replace(/\.[^.]+$/, "");
  }

  function rgbToHex(r, g, b) {
    const h = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
    return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
  }

  function hydrateBrandAndTheme() {
    if (CFG.brand) {
      document.querySelectorAll("[data-brand]").forEach((n) => {
        const k = n.getAttribute("data-brand");
        if (CFG.brand[k]) n.textContent = CFG.brand[k];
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

  function bindDropzone(zoneEl, inputEl, onFiles) {
    if (!zoneEl || !inputEl) return;
    zoneEl.addEventListener("click", () => inputEl.click());
    zoneEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        inputEl.click();
      }
    });
    inputEl.addEventListener("change", (e) => {
      if (e.target.files?.length) {
        onFiles(e.target.files);
        e.target.value = "";
      }
    });
    ["dragenter", "dragover"].forEach((ev) => {
      zoneEl.addEventListener(ev, (e) => {
        e.preventDefault();
        zoneEl.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      zoneEl.addEventListener(ev, (e) => {
        e.preventDefault();
        zoneEl.classList.remove("dragover");
      });
    });
    zoneEl.addEventListener("drop", (e) => {
      if (e.dataTransfer?.files?.length) onFiles(e.dataTransfer.files);
    });
  }

  function loadImgFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Could not load image: ${file.name}`));
      };
      img.src = url;
    });
  }

  async function openPdfDocument(arrayBuffer) {
    if (!window.pdfjsLib) {
      throw new Error("PDF engine is still loading or offline. Connect to internet once to load PDF.js.");
    }
    if (window.location.protocol !== "file:") {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    }
    const opts = { data: new Uint8Array(arrayBuffer) };
    if (window.location.protocol === "file:") opts.disableWorker = true;
    return window.pdfjsLib.getDocument(opts).promise;
  }

  /* --------------------------------------------------------------------------
     VISUAL LETTERHEAD & PDF EDITOR CORE
     -------------------------------------------------------------------------- */
  function getCurrentPage() {
    return ve.pages[ve.pageIdx] || null;
  }

  function getSelectedLayer() {
    const pg = getCurrentPage();
    if (!pg || !ve.selectedId) return null;
    return pg.layers.find((l) => l.id === ve.selectedId) || null;
  }

  function pushUndoSnapshot() {
    const pg = getCurrentPage();
    if (!pg) return;
    const layersSnap = pg.layers.map((l) => ({
      ...l,
      rows: l.rows ? l.rows.map((r) => [...r]) : undefined,
    }));
    const eraseSnap = pg.eraseStrokes.map((s) => ({
      ...s,
      points: s.points.map((p) => ({ ...p })),
    }));
    ve.history.push({ pageIdx: ve.pageIdx, layers: layersSnap, eraseStrokes: eraseSnap });
    if (ve.history.length > 40) ve.history.shift();
  }

  function undoLastAction() {
    const last = ve.history.pop();
    if (!last || !ve.pages[last.pageIdx]) {
      showToast("Nothing to undo.");
      return;
    }
    ve.pageIdx = last.pageIdx;
    ve.pages[last.pageIdx].layers = last.layers;
    ve.pages[last.pageIdx].eraseStrokes = last.eraseStrokes;
    ve.selectedId = null;
    renderVeCurrentPage();
    showToast("Undid last action.");
  }

  function samplePaperColorFromCanvas(srcCanvas, nx, ny, nw, nh) {
    const ctx = srcCanvas.getContext("2d", { willReadFrequently: true });
    const cw = srcCanvas.width;
    const ch = srcCanvas.height;
    const rs = [];
    const gs = [];
    const bs = [];

    function samplePx(px, py) {
      const x = Math.max(0, Math.min(cw - 1, Math.round(px)));
      const y = Math.max(0, Math.min(ch - 1, Math.round(py)));
      const d = ctx.getImageData(x, y, 1, 1).data;
      const lum = 0.299 * d[0] + 0.587 * d[1] + 0.114 * d[2];
      if (lum > 170) {
        rs.push(d[0]);
        gs.push(d[1]);
        bs.push(d[2]);
      }
    }

    if (nx === undefined) {
      for (let gx = 0.08; gx <= 0.92; gx += 0.14) {
        for (let gy = 0.2; gy <= 0.82; gy += 0.15) {
          samplePx(gx * cw, gy * ch);
        }
      }
    } else {
      const x0 = nx * cw;
      const y0 = ny * ch;
      const x1 = (nx + nw) * cw;
      const y1 = (ny + nh) * ch;
      const pad = Math.max(4, Math.round(cw * 0.006));
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        samplePx(x0 + t * (x1 - x0), y0 - pad);
        samplePx(x0 + t * (x1 - x0), y1 + pad);
        samplePx(x0 - pad, y0 + t * (y1 - y0));
        samplePx(x1 + pad, y0 + t * (y1 - y0));
      }
    }

    if (!rs.length) return "#FFFFFF";
    const median = (arr) => {
      arr.sort((a, b) => a - b);
      return arr[Math.floor(arr.length / 2)];
    };
    return rgbToHex(median(rs), median(gs), median(bs));
  }

  function hexToRgb(hex) {
    const clean = String(hex || "#FFFFFF").replace("#", "");
    const n = parseInt(clean, 16);
    if (!Number.isFinite(n)) return [255, 255, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // Samples exact text ink color & bold stroke density directly from canvas pixels inside a box!
  function sampleInkStyleInBox(srcCanvas, nx, ny, nw, nh, paperHex) {
    const ctx = srcCanvas.getContext("2d", { willReadFrequently: true });
    const cw = srcCanvas.width;
    const ch = srcCanvas.height;
    const x0 = Math.max(0, Math.floor(nx * cw));
    const y0 = Math.max(0, Math.floor(ny * ch));
    const w = Math.max(2, Math.min(cw - x0, Math.ceil(nw * cw)));
    const h = Math.max(2, Math.min(ch - y0, Math.ceil(nh * ch)));
    const [pr, pg, pb] = hexToRgb(paperHex || "#FFFFFF");

    const data = ctx.getImageData(x0, y0, w, h).data;
    const step = Math.max(1, Math.floor(Math.sqrt((w * h) / 2400)));
    const inkPixels = [];
    let sampledTotal = 0;

    for (let py = 0; py < h; py += step) {
      for (let px = 0; px < w; px += step) {
        sampledTotal++;
        const idx = (py * w + px) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const dist = Math.hypot(r - pr, g - pg, b - pb);
        if (dist > 55) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          inkPixels.push({ r, g, b, lum });
        }
      }
    }

    if (!inkPixels.length) {
      return { color: "#111111", looksBold: false };
    }

    // Take the darkest 35% of ink pixels (core of strokes, ignoring anti-aliased gray edges)
    inkPixels.sort((a, b) => a.lum - b.lum);
    const coreCount = Math.max(1, Math.ceil(inkPixels.length * 0.35));
    let sr = 0, sg = 0, sb = 0;
    for (let i = 0; i < coreCount; i++) {
      sr += inkPixels[i].r;
      sg += inkPixels[i].g;
      sb += inkPixels[i].b;
    }
    const color = rgbToHex(sr / coreCount, sg / coreCount, sb / coreCount);
    const inkRatio = inkPixels.length / Math.max(1, sampledTotal);
    return { color, looksBold: inkRatio > 0.23 };
  }

  function mapPdfFontMeta(fontName, styleObj, transform) {
    const rawName = String(fontName || "");
    const fam = String(styleObj?.fontFamily || "");
    const combined = `${rawName} ${fam}`;

    let fontFamily = DEFAULT_SERIF_FONT;
    if (/courier/i.test(combined)) {
      fontFamily = "'Courier New', Courier, monospace";
    } else if (/consolas|mono/i.test(combined)) {
      fontFamily = "Consolas, 'JetBrains Mono', monospace";
    } else if (/cambria/i.test(combined)) {
      fontFamily = "Cambria, Georgia, serif";
    } else if (/georgia/i.test(combined)) {
      fontFamily = "Georgia, serif";
    } else if (/garamond/i.test(combined)) {
      fontFamily = "Garamond, 'Times New Roman', serif";
    } else if (/palatino|antiqua/i.test(combined)) {
      fontFamily = "'Book Antiqua', Palatino, serif";
    } else if (/merriweather/i.test(combined)) {
      fontFamily = "Merriweather, Georgia, serif";
    } else if (/calibri|carlito/i.test(combined)) {
      fontFamily = "Calibri, Carlito, 'Segoe UI', sans-serif";
    } else if (/arial\s*narrow/i.test(combined)) {
      fontFamily = "'Arial Narrow', Arial, sans-serif";
    } else if (/arial\s*black|impact/i.test(combined)) {
      fontFamily = "'Arial Black', Impact, sans-serif";
    } else if (/segoe/i.test(combined)) {
      fontFamily = "'Segoe UI', Tahoma, sans-serif";
    } else if (/tahoma/i.test(combined)) {
      fontFamily = "Tahoma, Verdana, sans-serif";
    } else if (/verdana/i.test(combined)) {
      fontFamily = "Verdana, Geneva, sans-serif";
    } else if (/trebuchet/i.test(combined)) {
      fontFamily = "'Trebuchet MS', Helvetica, sans-serif";
    } else if (/roboto/i.test(combined)) {
      fontFamily = "Roboto, Arial, sans-serif";
    } else if (/open\s*sans/i.test(combined)) {
      fontFamily = "'Open Sans', Arial, sans-serif";
    } else if (/montserrat/i.test(combined)) {
      fontFamily = "Montserrat, Arial, sans-serif";
    } else if (/jakarta|inter/i.test(combined)) {
      fontFamily = "'Plus Jakarta Sans', Calibri, sans-serif";
    } else if (/arial|helvetica|sans/i.test(combined)) {
      fontFamily = "Arial, Arimo, Helvetica, sans-serif";
    } else if (/arabic|naskh|nastaliq/i.test(combined)) {
      fontFamily = "'Traditional Arabic', 'Segoe UI', Tahoma, serif";
    }

    const boldByName = /bold|black|heavy|semibold|demi|[-,]b\b/i.test(combined);
    const italicByName = /italic|oblique|[-,]i\b|[-,]it\b/i.test(combined);
    const italicBySkew = Array.isArray(transform) && Math.abs(transform[2] || 0) > 0.08;

    return {
      fontFamily,
      boldByName,
      italic: italicByName || italicBySkew,
    };
  }

  // Calibrates exact CSS fontSize (at REF_WIDTH=800) so clicked text matches the original line's
  // EXACT width AND cap-height — zero shrinking, zero awkward line wrapping!
  const measureCtx = document.createElement("canvas").getContext("2d");
  function fitExactFontSize(text, targetWidthAtRef, targetInkHeightAtRef, fontFamily, bold, italic) {
    const clean = String(text || "").trim();
    // In Times/Arial, inked cap-height is ~0.70–0.74 of CSS font-size
    const heightBased = targetInkHeightAtRef / 0.72;
    if (!clean || clean.length <= 2 || !measureCtx || targetWidthAtRef <= 6) {
      return Math.max(6, Math.min(60, Number(heightBased.toFixed(1))));
    }

    const trial = 20;
    measureCtx.font = `${italic ? "italic " : ""}${bold ? "700 " : "400 "}${trial}px ${fontFamily}`;
    const measuredW = measureCtx.measureText(clean).width;
    if (!measuredW || measuredW <= 1) {
      return Math.max(6, Math.min(60, Number(heightBased.toFixed(1))));
    }

    const widthBased = trial * (targetWidthAtRef / measuredW);
    // Keep width-matched size tightly bounded around height-based size so both height & width stay exact!
    const minAllowed = heightBased * 0.82;
    const maxAllowed = heightBased * 1.28;
    const best = Math.max(minAllowed, Math.min(maxAllowed, widthBased));
    return Math.max(6, Math.min(60, Number(best.toFixed(1))));
  }

  // Extract clickable text lines from digital PDFs WITH exact font, bold, italic, size & ink color!
  function extractPdfTextBlocks(textContent, viewport, canvas, paperHex) {
    const rawItems = textContent.items || [];
    const styles = textContent.styles || {};
    const lines = [];
    const tolY = Math.max(4, viewport.scale * 2.2);

    rawItems.forEach((it) => {
      const str = (it.str || "").replace(/\s+/g, " ");
      if (!str.trim()) return;
      const tx = window.pdfjsLib.Util.transform(viewport.transform, it.transform);
      const x = tx[4];
      const yBase = tx[5];
      const fontH = Math.max(8, Math.hypot(tx[2], tx[3]) || it.height * viewport.scale || 14);
      const w = Math.max(fontH * 0.6, (it.width || 0) * viewport.scale);
      const yTop = yBase - fontH * 0.88;
      const meta = mapPdfFontMeta(it.fontName, styles[it.fontName], it.transform);

      let line = lines.find((l) => Math.abs(l.yTop - yTop) <= tolY && Math.abs(l.fontH - fontH) <= fontH * 0.45);
      if (!line) {
        line = { yTop, fontH, items: [] };
        lines.push(line);
      }
      line.items.push({ x, w, str, meta });
    });

    const blocks = [];
    lines.forEach((line) => {
      line.items.sort((a, b) => a.x - b.x);
      let group = null;
      line.items.forEach((it) => {
        if (!group || it.x - (group.x + group.w) > line.fontH * 2.2) {
          if (group) blocks.push(group);
          group = {
            x: it.x,
            w: it.w,
            yTop: line.yTop,
            fontH: line.fontH,
            parts: [it.str],
            meta: it.meta,
          };
        } else {
          group.w = Math.max(group.w, it.x + it.w - group.x);
          group.parts.push(it.str);
          if (it.meta.boldByName) group.meta.boldByName = true;
          if (it.meta.italic) group.meta.italic = true;
        }
      });
      if (group) blocks.push(group);
    });

    return blocks
      .map((b) => {
        const text = b.parts.join(" ").replace(/\s+/g, " ").trim();
        const padX = b.fontH * 0.16;
        const padY = b.fontH * 0.14;
        const nx = Math.max(0, (b.x - padX) / viewport.width);
        const ny = Math.max(0, (b.yTop - padY) / viewport.height);
        const nw = Math.min(1 - nx, (b.w + padX * 2.4) / viewport.width);
        const nh = Math.min(1 - ny, (b.fontH * 1.24 + padY * 2) / viewport.height);

        const sampled = canvas
          ? sampleInkStyleInBox(canvas, nx, ny, nw, nh, paperHex)
          : { color: "#111111", looksBold: false };

        const isBold = Boolean(b.meta.boldByName || sampled.looksBold);
        const isItalic = Boolean(b.meta.italic);
        const targetWRef = (b.w / viewport.width) * REF_WIDTH;
        const targetInkHRef = (b.fontH / viewport.width) * REF_WIDTH * 0.72;
        const exactFont = fitExactFontSize(text, targetWRef, targetInkHRef, b.meta.fontFamily, isBold, isItalic);

        return {
          text,
          x: nx,
          y: ny,
          w: nw,
          h: nh,
          fontSize: exactFont,
          fontFamily: b.meta.fontFamily,
          bold: isBold,
          italic: isItalic,
          color: sampled.color,
          singleLine: true,
        };
      })
      .filter((b) => b.text.length > 0 && b.w > 0.008);
  }

  async function handleVisualEditorUpload(files) {
    const file = files?.[0];
    if (!file) return;

    ve.pages = [];
    ve.pageIdx = 0;
    ve.selectedId = null;
    ve.history = [];
    ve.baseName = stripExt(file.name);

    try {
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      let hasDigitalPdfText = false;

      if (isPdf) {
        setProgress(true, `Loading ${file.name} at 300 DPI Ultra-HD...`, 12);
        const pdf = await openPdfDocument(await file.arrayBuffer());
        for (let p = 1; p <= pdf.numPages; p++) {
          setProgress(true, `Rendering Page ${p} of ${pdf.numPages} in Ultra-HD...`, 12 + (p / pdf.numPages) * 82);
          const page = await pdf.getPage(p);
          const baseVp = page.getViewport({ scale: 1 });
          const hdScale = Math.min(3.2, Math.max(2.4, 2480 / Math.max(1, baseVp.width)));
          const vp = page.getViewport({ scale: hdScale });
          const c = document.createElement("canvas");
          c.width = Math.round(vp.width);
          c.height = Math.round(vp.height);
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;

          const paperHex = samplePaperColorFromCanvas(c);
          const tc = await page.getTextContent();
          const pdfTextBlocks = extractPdfTextBlocks(tc, vp, c, paperHex);
          if (pdfTextBlocks.length > 0) hasDigitalPdfText = true;

          ve.pages.push({
            canvas: c,
            width: c.width,
            height: c.height,
            paperHex,
            pdfTextBlocks,
            layers: [],
            eraseStrokes: [],
          });
        }
      } else if (/^image\//i.test(file.type)) {
        setProgress(true, `Loading letterhead at maximum sharpness...`, 40);
        const { img, url } = await loadImgFile(file);
        const c = document.createElement("canvas");
        const scale = img.naturalWidth < 1800 ? Math.min(2.4, 1800 / img.naturalWidth) : 1;
        c.width = Math.round(img.naturalWidth * scale);
        c.height = Math.round(img.naturalHeight * scale);
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);

        const paperHex = samplePaperColorFromCanvas(c);
        ve.pages.push({
          canvas: c,
          width: c.width,
          height: c.height,
          paperHex,
          pdfTextBlocks: [],
          layers: [],
          eraseStrokes: [],
        });
      } else {
        showToast("Please upload a PDF, JPG, PNG, or WebP file.");
        return;
      }

      setProgress(false);
      el.veUploadWrap.hidden = true;
      el.veWorkspace.hidden = false;

      // Auto-select Direct Click-to-Edit mode for Digital PDFs, or Replace Text for Images!
      setVeTool(hasDigitalPdfText ? "pdf-edit" : "cover");
      renderVeCurrentPage();
      showToast(
        hasDigitalPdfText
          ? "Digital PDF loaded! Click ANY existing text directly to edit or backspace words!"
          : "Letterhead loaded! Drag to replace text, or pick '🧹 Erase / Wipe' to remove any word."
      );
    } catch (err) {
      setProgress(false);
      showToast(err.message || "Could not open file.");
    }
  }

  function setVeTool(tool) {
    ve.tool = tool;
    el.veToolBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-ve-tool") === tool));
    el.veCanvasBoard.classList.remove("tool-cover", "tool-pdf-edit", "tool-eraser", "tool-crop", "tool-text", "tool-select");
    el.veCanvasBoard.classList.add(`tool-${tool}`);

    const hints = {
      "pdf-edit": "✨ CLICK ANY HIGHLIGHTED PDF TEXT TO EDIT WITH AUTO-MATCHED FONT, BOLD, SIZE & COLOR",
      cover: "🩹 DRAG OVER ANY OLD TEXT TO AUTO-MATCH PAPER COLOR, INK COLOR & BOLD WEIGHT",
      eraser: "🧹 PAINT OVER ANY WORD, NUMBER, OR MARK TO WIPE IT CLEANLY INTO PAPER COLOR",
      crop: "✂️ DRAG OVER ANY LOGO, STAMP, SIGNATURE OR HEADER TO COPY / SAVE AS TRANSPARENT PNG",
      text: "🔤 CLICK ANYWHERE ON THE PAGE TO DROP A DRAGGABLE TEXT BOX",
      select: "👆 DRAG ANY BOX UP/DOWN VIA '⋮⋮ MOVE', DROP ON TRASH TO DELETE, OR USE ARROW KEYS",
    };
    el.veStageHint.textContent = hints[tool] || "";

    if (el.veEraserControls) {
      el.veEraserControls.hidden = tool !== "eraser";
    }
    renderVePdfHitTargets();
  }

  function renderEraseStrokesOnCanvas(canvas, pg) {
    canvas.width = pg.width;
    canvas.height = pg.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, pg.width, pg.height);
    drawEraseStrokes(ctx, pg.eraseStrokes, pg.width, pg.height);
  }

  function drawEraseStrokes(ctx, strokes, cw, ch) {
    if (!strokes || !strokes.length) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    strokes.forEach((s) => {
      if (!s.points.length) return;
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color;
      const pxWidth = Math.max(4, s.sizeNorm * cw);
      if (s.points.length === 1) {
        ctx.beginPath();
        ctx.arc(s.points[0].x * cw, s.points[0].y * ch, pxWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.lineWidth = pxWidth;
        ctx.beginPath();
        ctx.moveTo(s.points[0].x * cw, s.points[0].y * ch);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x * cw, s.points[i].y * ch);
        }
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  function renderVePdfHitTargets() {
    const pg = getCurrentPage();
    el.vePdfTextLayer.innerHTML = "";
    if (!pg || ve.tool !== "pdf-edit") return;

    if (!pg.pdfTextBlocks.length) {
      return;
    }

    pg.pdfTextBlocks.forEach((blk) => {
      // Skip hit target if a layer already covers this exact block (prevents duplicate messy boxes)
      const alreadyCovered = pg.layers.some(
        (l) =>
          l.useBg &&
          Math.abs(l.x - blk.x) < 0.015 &&
          Math.abs(l.y - blk.y) < 0.015
      );
      if (alreadyCovered) return;

      const hit = document.createElement("div");
      hit.className = "ve-pdf-hit";
      hit.style.left = `${blk.x * 100}%`;
      hit.style.top = `${blk.y * 100}%`;
      hit.style.width = `${blk.w * 100}%`;
      hit.style.height = `${blk.h * 100}%`;
      hit.title = `Click to edit: "${blk.text}"`;

      hit.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        e.preventDefault();
        pushUndoSnapshot();
        const autoBg = samplePaperColorFromCanvas(pg.canvas, blk.x, blk.y, blk.w, blk.h);
        // Slight upward ascender alignment (-0.12 * fontSize) keeps text frozen on the exact original baseline!
        const yOffsetNorm = ((blk.fontSize * 0.12) / REF_WIDTH) * (pg.width / Math.max(1, pg.height));
        const layer = {
          id: seqId++,
          kind: "text",
          x: blk.x,
          y: Math.max(0, blk.y - yOffsetNorm),
          w: Math.min(1 - blk.x, blk.w + 0.012),
          h: Math.max(blk.h + yOffsetNorm, 0.014),
          text: blk.text,
          fontFamily: blk.fontFamily || "Times New Roman, Georgia, serif",
          fontSize: blk.fontSize,
          bold: Boolean(blk.bold),
          italic: Boolean(blk.italic),
          color: blk.color || "#111111",
          align: "left",
          useBg: true,
          bgColor: autoBg,
          singleLine: Boolean(blk.singleLine),
        };
        pg.layers.push(layer);
        ve.selectedId = layer.id;
        renderVeCurrentPage();

        // Focus right inside the inline text box so user can immediately Backspace words!
        setTimeout(() => {
          const inner = el.veOverlayLayer.querySelector(`[data-layer-id="${layer.id}"] .ve-item-text-inner`);
          if (inner) {
            inner.focus();
            const range = document.createRange();
            range.selectNodeContents(inner);
            range.collapse(false);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }, 20);
      });

      el.vePdfTextLayer.appendChild(hit);
    });
  }

  function drawPageBaseTransformed(ctx, pg) {
    const t = pg.bgTransform || { scaleX: 1, scaleY: 1, shiftX: 0, shiftY: 0 };
    ctx.fillStyle = pg.paperHex || "#FFFFFF";
    ctx.fillRect(0, 0, pg.width, pg.height);

    const dw = pg.width * t.scaleX;
    const dh = pg.height * t.scaleY;
    const dx = (pg.width - dw) / 2 + t.shiftX * pg.width;
    const dy = (pg.height - dh) / 2 + t.shiftY * pg.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(pg.canvas, dx, dy, dw, dh);
  }

  function renderVeCurrentPage() {
    const pg = getCurrentPage();
    if (!pg) return;

    el.veBaseCanvas.width = pg.width;
    el.veBaseCanvas.height = pg.height;
    const ctx = el.veBaseCanvas.getContext("2d");
    ctx.clearRect(0, 0, pg.width, pg.height);
    drawPageBaseTransformed(ctx, pg);

    renderEraseStrokesOnCanvas(el.veEraseCanvas, pg);
    renderVePdfHitTargets();

    // Sync Page BG Stretch sliders for current page
    const bt = pg.bgTransform || { scaleX: 1, scaleY: 1, shiftX: 0, shiftY: 0 };
    if (el.veBgScaleX) el.veBgScaleX.value = String(Math.round(bt.scaleX * 100));
    if (el.veBgScaleY) el.veBgScaleY.value = String(Math.round(bt.scaleY * 100));
    if (el.veBgShiftX) el.veBgShiftX.value = String(Number((bt.shiftX * 100).toFixed(1)));
    if (el.veBgShiftY) el.veBgShiftY.value = String(Number((bt.shiftY * 100).toFixed(1)));
    if (el.veBgScaleXVal) el.veBgScaleXVal.textContent = `${Math.round(bt.scaleX * 100)}%`;
    if (el.veBgScaleYVal) el.veBgScaleYVal.textContent = `${Math.round(bt.scaleY * 100)}%`;
    if (el.veBgShiftXVal) el.veBgShiftXVal.textContent = `${(bt.shiftX * 100).toFixed(1)}%`;
    if (el.veBgShiftYVal) el.veBgShiftYVal.textContent = `${(bt.shiftY * 100).toFixed(1)}%`;

    el.vePageNav.hidden = ve.pages.length <= 1;
    el.vePageLabel.textContent = `Page ${ve.pageIdx + 1} / ${ve.pages.length}`;
    el.vePrevPageBtn.disabled = ve.pageIdx === 0;
    el.veNextPageBtn.disabled = ve.pageIdx >= ve.pages.length - 1;

    el.vePaperColorSwatch.style.background = pg.paperHex;
    el.vePaperColorHex.textContent = pg.paperHex;
    const totalEdits = pg.layers.length + pg.eraseStrokes.length;
    el.veLayerCount.textContent = `${totalEdits} EDIT${totalEdits === 1 ? "" : "S"}`;

    renderVeOverlays();
    renderVeLayersList();
    syncVeInspector();
  }

  function getPreviewScale() {
    const rect = el.veBaseCanvas.getBoundingClientRect();
    return rect.width > 0 ? rect.width / REF_WIDTH : 1;
  }

  function renderVeOverlays() {
    const pg = getCurrentPage();
    if (!pg) return;
    const scale = getPreviewScale();
    el.veOverlayLayer.innerHTML = "";

    pg.layers.forEach((layer) => {
      const box = document.createElement("div");
      box.className = "ve-item" + (layer.id === ve.selectedId ? " selected" : "");
      box.dataset.layerId = String(layer.id);
      box.style.left = `${layer.x * 100}%`;
      box.style.top = `${layer.y * 100}%`;
      box.style.width = `${layer.w * 100}%`;
      box.style.height = `${layer.h * 100}%`;

      if (layer.useBg) {
        box.style.backgroundColor = layer.bgColor || pg.paperHex;
      }

      // Floating Mini Action Toolbar directly above the box!
      const floatBar = document.createElement("div");
      floatBar.className = "ve-float-bar";

      const grip = document.createElement("span");
      grip.className = "ve-float-grip";
      grip.textContent = "⋮⋮ Move";
      grip.title = "Drag to move up/down/anywhere (or drop onto red Trash Bin)";
      grip.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        e.preventDefault();
        selectLayer(layer.id);
        startDragOrResize(e, layer, "move");
      });
      floatBar.appendChild(grip);

      if (layer.kind !== "stamp") {
        const decBtn = document.createElement("button");
        decBtn.type = "button";
        decBtn.className = "ve-float-btn";
        decBtn.textContent = "A-";
        decBtn.title = "Smaller font (down to 1px)";
        decBtn.addEventListener("mousedown", (e) => e.stopPropagation());
        decBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          layer.fontSize = Math.max(1, Number((layer.fontSize - 1).toFixed(1)));
          renderVeOverlays();
          syncVeInspector();
        });

        const incBtn = document.createElement("button");
        incBtn.type = "button";
        incBtn.className = "ve-float-btn";
        incBtn.textContent = "A+";
        incBtn.title = "Larger font";
        incBtn.addEventListener("mousedown", (e) => e.stopPropagation());
        incBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          layer.fontSize = Math.min(120, Number((layer.fontSize + 1).toFixed(1)));
          renderVeOverlays();
          syncVeInspector();
        });
        floatBar.appendChild(decBtn);
        floatBar.appendChild(incBtn);

        if (layer.kind === "text") {
          const stBtn = document.createElement("button");
          stBtn.type = "button";
          stBtn.className = "ve-float-btn" + (ve.stretchHandles ? " active" : "");
          stBtn.textContent = "↔ Stretch";
          stBtn.title = "Toggle Stretch Mode (drag Top/Bottom/Sides to stretch text height & width!)";
          stBtn.addEventListener("mousedown", (e) => e.stopPropagation());
          stBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            ve.stretchHandles = !ve.stretchHandles;
            renderVeOverlays();
            syncVeInspector();
            showToast(
              ve.stretchHandles
                ? "↔ Stretch Mode ON: Drag Top/Bottom/Left/Right handles to stretch text!"
                : "Normal Resize Mode: Drag corners to zoom text, sides to resize box."
            );
          });
          floatBar.appendChild(stBtn);
        }
      }

      const dupBtn = document.createElement("button");
      dupBtn.type = "button";
      dupBtn.className = "ve-float-btn";
      dupBtn.textContent = "📋";
      dupBtn.title = "Duplicate box";
      dupBtn.addEventListener("mousedown", (e) => e.stopPropagation());
      dupBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectLayer(layer.id);
        duplicateSelectedLayer();
      });
      floatBar.appendChild(dupBtn);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "ve-float-btn del";
      delBtn.textContent = "🗑️";
      delBtn.title = "Delete box";
      delBtn.addEventListener("mousedown", (e) => e.stopPropagation());
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteLayerById(layer.id);
      });
      floatBar.appendChild(delBtn);

      box.appendChild(floatBar);

      // Content by layer kind
      if (layer.kind === "text") {
        const inner = document.createElement("div");
        inner.className = "ve-item-text-inner";
        inner.contentEditable = "true";
        inner.spellcheck = false;
        inner.textContent = layer.text;
        const sx = Number(layer.scaleX) || 1;
        const sy = Number(layer.scaleY) || 1;
        const fw = layer.fontWeight || (layer.bold ? "700" : "400");
        const ls = Number(layer.letterSpacing) || 0;
        inner.style.fontFamily = layer.fontFamily;
        inner.style.fontSize = `${Math.max(1, layer.fontSize * scale)}px`;
        inner.style.fontWeight = String(fw);
        inner.style.letterSpacing = ls !== 0 ? `${ls * scale}px` : "";
        inner.style.fontStyle = layer.italic ? "italic" : "normal";
        inner.style.color = layer.color;
        inner.style.textAlign = layer.align || "left";
        inner.style.whiteSpace = layer.singleLine && !String(layer.text || "").includes("\n") ? "pre" : "pre-wrap";
        if (sx !== 1 || sy !== 1) {
          inner.style.transformOrigin = layer.align === "center" ? "top center" : layer.align === "right" ? "top right" : "top left";
          inner.style.transform = `scale(${sx}, ${sy})`;
          inner.style.width = `${100 / sx}%`;
        } else {
          inner.style.transform = "";
          inner.style.width = "100%";
        }

        inner.addEventListener("input", () => {
          layer.text = inner.innerText;
          if (ve.selectedId === layer.id) el.vePropText.value = layer.text;
          renderVeLayersList();
        });
        inner.addEventListener("mousedown", (e) => {
          selectLayer(layer.id);
          // In "select" mode, dragging box moves immediately; double-click or clicking focused box edits text!
          if (ve.tool !== "select" || document.activeElement === inner) {
            e.stopPropagation();
          }
        });
        inner.addEventListener("dblclick", (e) => {
          e.stopPropagation();
          inner.focus();
        });
        box.appendChild(inner);
      } else if (layer.kind === "table") {
        const tbl = document.createElement("table");
        tbl.className = "ve-item-table";
        tbl.style.fontFamily = layer.fontFamily;
        tbl.style.fontSize = `${Math.max(1, layer.fontSize * scale)}px`;
        tbl.style.color = layer.color;

        const bWidth = layer.borderWidth !== undefined ? layer.borderWidth : 1.2;
        const bColor = layer.borderColor || "#111111";
        const hdrBold = layer.headerBold !== false;
        const colWidths = getTableColWidths(layer);

        layer.rows.forEach((rowArr, rIdx) => {
          const tr = document.createElement("tr");
          rowArr.forEach((cellVal, cIdx) => {
            const td = document.createElement("td");
            td.contentEditable = "true";
            td.spellcheck = false;
            td.textContent = cellVal;
            td.style.width = `${(colWidths[cIdx] * 100).toFixed(2)}%`;
            td.style.border = bWidth > 0 ? `${bWidth}px solid ${bColor}` : "1px dashed rgba(14,165,233,0.35)";
            td.style.fontWeight = rIdx === 0 && hdrBold ? "700" : String(layer.fontWeight || (layer.bold ? "700" : "400"));
            td.style.textAlign = (rIdx === 0 && hdrBold) || cIdx === 0 ? "center" : layer.align || "left";
            td.addEventListener("input", () => {
              layer.rows[rIdx][cIdx] = td.innerText;
            });
            td.addEventListener("mousedown", (e) => {
              selectLayer(layer.id);
              e.stopPropagation();
            });
            tr.appendChild(td);
          });
          tbl.appendChild(tr);
        });
        box.appendChild(tbl);
      } else if (layer.kind === "stamp" && layer.dataUrl) {
        const img = document.createElement("img");
        img.className = "ve-item-stamp";
        img.src = layer.dataUrl;
        img.alt = "Overlay Stamp";
        box.appendChild(img);
      }

      // 8-Direction Resize Handles (Top, Bottom, Left, Right + 4 Corners)
      ["n", "s", "w", "e", "nw", "ne", "sw", "se"].forEach((dir) => {
        const handle = document.createElement("div");
        handle.className = "ve-resize-handle";
        handle.dataset.dir = dir;
        handle.addEventListener("mousedown", (e) => {
          e.stopPropagation();
          e.preventDefault();
          selectLayer(layer.id);
          startDragOrResize(e, layer, "resize", dir);
        });
        box.appendChild(handle);
      });

      // Drag from box border/body
      box.addEventListener("mousedown", (e) => {
        if (e.target.classList?.contains("ve-resize-handle") || e.target.closest(".ve-float-bar")) return;
        e.stopPropagation();
        selectLayer(layer.id);
        startDragOrResize(e, layer, "move");
      });

      el.veOverlayLayer.appendChild(box);
    });
  }

  function renderVeLayersList() {
    const pg = getCurrentPage();
    if (!pg) return;
    const hasItems = pg.layers.length > 0 || pg.eraseStrokes.length > 0;
    el.veLayersSection.hidden = !hasItems;
    el.veLayersList.innerHTML = "";

    pg.layers.forEach((l, idx) => {
      const chip = document.createElement("div");
      chip.className = "ve-layer-chip" + (l.id === ve.selectedId ? " active" : "");
      const label =
        l.kind === "text"
          ? `🔤 ${(l.text || "(Empty Cover Box)").replace(/\s+/g, " ").slice(0, 26)}`
          : l.kind === "table"
          ? `📊 Table (${l.rows.length} rows)`
          : `🖼️ Stamp / Logo`;

      chip.innerHTML = `
        <span class="ve-layer-chip-name">${escapeHtml(label)}</span>
        <span class="ve-layer-chip-acts">
          <button type="button" class="ve-layer-mini-btn" data-act="up" title="Move Up" ${idx === pg.layers.length - 1 ? "disabled" : ""}>↑</button>
          <button type="button" class="ve-layer-mini-btn" data-act="dn" title="Move Down" ${idx === 0 ? "disabled" : ""}>↓</button>
          <button type="button" class="ve-layer-mini-btn del" data-act="del" title="Delete">✕</button>
        </span>
      `;
      chip.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        selectLayer(l.id);
      });
      chip.querySelector('[data-act="up"]')?.addEventListener("click", () => {
        if (idx < pg.layers.length - 1) {
          pushUndoSnapshot();
          [pg.layers[idx], pg.layers[idx + 1]] = [pg.layers[idx + 1], pg.layers[idx]];
          renderVeCurrentPage();
        }
      });
      chip.querySelector('[data-act="dn"]')?.addEventListener("click", () => {
        if (idx > 0) {
          pushUndoSnapshot();
          [pg.layers[idx], pg.layers[idx - 1]] = [pg.layers[idx - 1], pg.layers[idx]];
          renderVeCurrentPage();
        }
      });
      chip.querySelector('[data-act="del"]')?.addEventListener("click", () => deleteLayerById(l.id));
      el.veLayersList.appendChild(chip);
    });

    if (pg.eraseStrokes.length > 0) {
      const eChip = document.createElement("div");
      eChip.className = "ve-layer-chip";
      eChip.innerHTML = `
        <span class="ve-layer-chip-name">🧹 ${pg.eraseStrokes.length} Erase Stroke(s)</span>
        <span class="ve-layer-chip-acts">
          <button type="button" class="ve-layer-mini-btn del" title="Clear all eraser strokes">Clear</button>
        </span>
      `;
      eChip.querySelector("button").addEventListener("click", () => {
        pushUndoSnapshot();
        pg.eraseStrokes = [];
        renderVeCurrentPage();
        showToast("Cleared eraser strokes on this page.");
      });
      el.veLayersList.appendChild(eChip);
    }
  }

  function selectLayer(id) {
    if (ve.selectedId === id) return;
    ve.selectedId = id;
    el.veOverlayLayer.querySelectorAll(".ve-item").forEach((node) => {
      node.classList.toggle("selected", Number(node.dataset.layerId) === id);
    });
    renderVeLayersList();
    syncVeInspector();
  }

  function deleteLayerById(id) {
    const pg = getCurrentPage();
    if (!pg) return;
    pushUndoSnapshot();
    pg.layers = pg.layers.filter((l) => l.id !== id);
    if (ve.selectedId === id) ve.selectedId = null;
    renderVeCurrentPage();
    showToast("Layer deleted (Ctrl+Z to undo).");
  }

  function duplicateSelectedLayer() {
    const pg = getCurrentPage();
    const l = getSelectedLayer();
    if (!pg || !l) return;
    pushUndoSnapshot();
    const copy = {
      ...l,
      id: seqId++,
      x: Math.min(0.85, l.x + 0.02),
      y: Math.min(0.9, l.y + 0.035),
      rows: l.rows ? l.rows.map((r) => [...r]) : undefined,
    };
    pg.layers.push(copy);
    ve.selectedId = copy.id;
    renderVeCurrentPage();
  }

  function syncVeInspector() {
    const layer = getSelectedLayer();
    if (!layer) {
      el.veInspTitle.textContent = ve.tool === "eraser" ? "Eraser Brush" : "Tool Guide";
      el.veEmptyInspector.hidden = false;
      el.veLayerInspector.hidden = true;
      return;
    }

    el.veEmptyInspector.hidden = true;
    el.veLayerInspector.hidden = false;
    const titles = { text: "Edit Text Layer", table: "Edit Table Layer", stamp: "Stamp / Logo Layer" };
    el.veInspTitle.textContent = titles[layer.kind] || "Layer Settings";

    el.veTextFieldWrap.hidden = layer.kind !== "text";
    el.veFontPropsWrap.hidden = layer.kind === "stamp";
    el.veBgPropsWrap.hidden = layer.kind === "stamp";
    el.veTablePropsWrap.hidden = layer.kind !== "table";

    if (layer.kind === "text") el.vePropText.value = layer.text || "";
    if (layer.kind !== "stamp") {
      el.vePropFont.value = layer.fontFamily;
      if (!el.vePropFont.value) el.vePropFont.value = DEFAULT_SERIF_FONT;
      el.vePropSize.value = String(layer.fontSize);
      const fw = String(layer.fontWeight || (layer.bold ? "700" : "400"));
      if (el.vePropWeight) el.vePropWeight.value = fw;
      const ls = Number(layer.letterSpacing) || 0;
      if (el.vePropSpacing) el.vePropSpacing.value = String(ls);
      if (el.veSpacingVal) el.veSpacingVal.textContent = `${ls}px`;
      el.vePropColor.value = layer.color;
      el.vePropColorHex.textContent = layer.color.toUpperCase();
      el.vePropAlign.value = layer.align || "left";
      el.veBoldBtn.classList.toggle("active", Boolean(layer.bold || Number(fw) >= 600));
      el.veItalicBtn.classList.toggle("active", Boolean(layer.italic));
      el.veStretchModeBtn?.classList.toggle("active", Boolean(ve.stretchHandles));
      const sxPct = Math.round((Number(layer.scaleX) || 1) * 100);
      const syPct = Math.round((Number(layer.scaleY) || 1) * 100);
      if (el.vePropScaleX) el.vePropScaleX.value = String(sxPct);
      if (el.vePropScaleY) el.vePropScaleY.value = String(syPct);
      if (el.veScaleXVal) el.veScaleXVal.textContent = `${sxPct}%`;
      if (el.veScaleYVal) el.veScaleYVal.textContent = `${syPct}%`;
      el.vePropUseBg.checked = Boolean(layer.useBg);
      el.veBgColorRow.style.display = layer.useBg ? "flex" : "none";
      el.vePropBgColor.value = layer.bgColor || "#FFFFFF";
      el.vePropBgHex.textContent = (layer.bgColor || "#FFFFFF").toUpperCase();
    }
    if (layer.kind === "table") {
      const bw = layer.borderWidth !== undefined ? layer.borderWidth : 1;
      const bc = layer.borderColor || "#111111";
      if (el.veTableBorderWidth) el.veTableBorderWidth.value = String(bw);
      if (el.veTableBorderColor) el.veTableBorderColor.value = bc;
      if (el.veTableBorderHex) el.veTableBorderHex.textContent = bc.toUpperCase();
      if (el.veTableHeaderBold) el.veTableHeaderBold.checked = layer.headerBold !== false;
    }
  }

  function startDragOrResize(e, layer, mode, dir) {
    const rect = el.veBaseCanvas.getBoundingClientRect();
    pushUndoSnapshot();
    ve.dragging = {
      mode,
      dir: dir || "se",
      layer,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.w,
      origH: layer.h,
      origFontSize: layer.fontSize || 14,
      origScaleX: Number(layer.scaleX) || 1,
      origScaleY: Number(layer.scaleY) || 1,
      boardW: rect.width,
      boardH: rect.height,
      overTrash: false,
    };
    if (mode === "move" && el.veTrashZone) {
      el.veTrashZone.hidden = false;
      el.veTrashZone.classList.remove("hot");
    }
  }

  function getTableColWidths(layer) {
    const cols = layer.rows?.[0]?.length || 1;
    if (cols === 5 && String(layer.rows[0][0] || "").toLowerCase().includes("sr")) {
      return [0.09, 0.25, 0.2, 0.29, 0.17];
    }
    return new Array(cols).fill(1 / cols);
  }

  function addEditableTableLayer() {
    const pg = getCurrentPage();
    if (!pg) return;
    pushUndoSnapshot();
    const x = 0.11;
    const y = 0.51;
    const w = 0.78;
    const h = 0.085;
    const autoBg = samplePaperColorFromCanvas(pg.canvas, x, y, w, h);

    const layer = {
      id: seqId++,
      kind: "table",
      x,
      y,
      w,
      h,
      fontFamily: DEFAULT_SERIF_FONT,
      fontSize: 13,
      fontWeight: "400",
      color: "#111111",
      align: "left",
      borderWidth: 1,
      borderColor: "#111111",
      headerBold: true,
      useBg: true,
      bgColor: autoBg,
      rows: [
        ["Sr.No", "Name", "Designation", "Company", "Nationality"],
        ["1", "Employee Name", "Technician", "Company Name", "Pakistan"],
      ],
    };
    pg.layers.push(layer);
    ve.selectedId = layer.id;
    setVeTool("select");
    renderVeCurrentPage();
    showToast("Editable table added! Click any cell to type, or stretch from any side.");
  }

  function addStampLayer(file) {
    const pg = getCurrentPage();
    if (!pg || !file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        pushUndoSnapshot();
        const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
        const w = 0.2;
        const h = w * aspect * (pg.width / pg.height);
        const layer = {
          id: seqId++,
          kind: "stamp",
          x: 0.65,
          y: 0.7,
          w,
          h: Math.min(0.35, h),
          img,
          dataUrl: String(reader.result || ""),
          useBg: false,
        };
        pg.layers.push(layer);
        ve.selectedId = layer.id;
        setVeTool("select");
        renderVeCurrentPage();
        showToast("Stamp added! Drag to move or resize from corner.");
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  /* --------------------------------------------------------------------------
     HD COMPOSITOR FOR PIXEL-EXACT EXPORT (PDF & HD PNG)
     -------------------------------------------------------------------------- */
  function wrapTextLines(ctx, text, maxWidth) {
    const rawLines = String(text || "").split(/\r?\n/);
    const out = [];
    rawLines.forEach((raw) => {
      if (!raw) {
        out.push("");
        return;
      }
      const words = raw.split(" ");
      let line = words[0] || "";
      for (let i = 1; i < words.length; i++) {
        const test = `${line} ${words[i]}`;
        if (ctx.measureText(test).width <= maxWidth) line = test;
        else {
          out.push(line);
          line = words[i];
        }
      }
      out.push(line);
    });
    return out;
  }

  function compositePageToCanvas(pg) {
    const out = document.createElement("canvas");
    out.width = pg.width;
    out.height = pg.height;
    const ctx = out.getContext("2d");

    // 1. Original HD letterhead (with any user Background Stretch / Shift applied!)
    drawPageBaseTransformed(ctx, pg);

    // 2. Smart Eraser strokes
    drawEraseStrokes(ctx, pg.eraseStrokes, pg.width, pg.height);

    // 3. Editable Layers
    const fontScale = pg.width / REF_WIDTH;
    pg.layers.forEach((layer) => {
      const lx = layer.x * pg.width;
      const ly = layer.y * pg.height;
      const lw = layer.w * pg.width;
      const lh = layer.h * pg.height;

      if (layer.useBg) {
        ctx.fillStyle = layer.bgColor || pg.paperHex;
        ctx.fillRect(lx, ly, lw, lh);
      }

      if (layer.kind === "text") {
        const pxSize = Math.max(1, layer.fontSize * fontScale);
        const sx = Number(layer.scaleX) || 1;
        const sy = Number(layer.scaleY) || 1;
        const fw = layer.fontWeight || (layer.bold ? "700" : "400");
        const lsPx = (Number(layer.letterSpacing) || 0) * fontScale;
        ctx.save();
        const originX =
          layer.align === "center"
            ? lx + lw / 2
            : layer.align === "right"
            ? lx + lw
            : lx;
        ctx.translate(originX, ly);
        ctx.scale(sx, sy);

        ctx.fillStyle = layer.color || "#111111";
        ctx.font = `${layer.italic ? "italic " : ""}${fw} ${pxSize}px ${layer.fontFamily}`;
        if ("letterSpacing" in ctx) {
          ctx.letterSpacing = `${lsPx}px`;
        }
        ctx.textBaseline = "top";
        ctx.textAlign = layer.align || "left";

        const isSingle = layer.singleLine && !String(layer.text || "").includes("\n");
        const lines = isSingle
          ? [String(layer.text || "")]
          : wrapTextLines(ctx, layer.text, Math.max(pxSize, lw / sx));
        const lineH = pxSize * 1.08;
        lines.forEach((ln, i) => ctx.fillText(ln, 0, i * lineH));
        ctx.restore();
      } else if (layer.kind === "table" && layer.rows?.length) {
        const rCount = layer.rows.length;
        const cCount = layer.rows[0].length || 1;
        const rowH = lh / rCount;
        const colWidths = getTableColWidths(layer);
        const pxSize = Math.max(1, layer.fontSize * fontScale);
        const padX = 4 * fontScale;
        const bWidth = layer.borderWidth !== undefined ? layer.borderWidth : 1;
        const bColor = layer.borderColor || "#111111";
        const hdrBold = layer.headerBold !== false;
        const bodyWeight = layer.fontWeight || (layer.bold ? "700" : "400");

        ctx.save();
        ctx.strokeStyle = bColor;
        ctx.lineWidth = Math.max(0.8, bWidth * fontScale);
        ctx.fillStyle = layer.color || "#111111";
        ctx.textBaseline = "middle";

        for (let r = 0; r < rCount; r++) {
          let curX = lx;
          for (let c = 0; c < cCount; c++) {
            const colW = lw * colWidths[c];
            const cy = ly + r * rowH;
            if (bWidth > 0) ctx.strokeRect(curX, cy, colW, rowH);
            const isHeader = r === 0 && hdrBold;
            ctx.font = `${isHeader ? "700" : bodyWeight} ${pxSize}px ${layer.fontFamily}`;
            ctx.textAlign = isHeader || c === 0 ? "center" : layer.align || "left";
            const tx =
              isHeader || c === 0
                ? curX + colW / 2
                : layer.align === "right"
                ? curX + colW - padX
                : curX + padX;
            const val = String(layer.rows[r][c] || "").trim();
            if (val) {
              ctx.save();
              ctx.beginPath();
              ctx.rect(curX + 1, cy + 1, colW - 2, rowH - 2);
              ctx.clip();
              ctx.fillText(val, tx, cy + rowH / 2);
              ctx.restore();
            }
            curX += colW;
          }
        }
        ctx.restore();
      } else if (layer.kind === "stamp" && layer.img) {
        ctx.drawImage(layer.img, lx, ly, lw, lh);
      }
    });

    return out;
  }

  async function exportVePng() {
    const pg = getCurrentPage();
    if (!pg) return;
    const canvas = compositePageToCanvas(pg);
    const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    downloadBlob(blob, `${ve.baseName}_edited_p${ve.pageIdx + 1}.png`);
    showToast("Downloaded HD edited letterhead image!");
  }

  async function exportVePdf() {
    if (!ve.pages.length) return;
    try {
      const pdfPages = [];
      for (let i = 0; i < ve.pages.length; i++) {
        setProgress(true, `Exporting Page ${i + 1} of ${ve.pages.length} at Ultra-HD...`, ((i + 1) / ve.pages.length) * 90);
        const canvas = compositePageToCanvas(ve.pages[i]);
        const jpegBlob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.98));
        pdfPages.push({ jpegBytes: new Uint8Array(await jpegBlob.arrayBuffer()), widthPx: canvas.width, heightPx: canvas.height });
      }
      const pdfBlob = window.DocEngines.createPdfFromJpegs(pdfPages, {
        pageSize: "a4",
        orientation: "auto",
        marginPt: 0,
      });
      setProgress(false);
      downloadBlob(pdfBlob, `${ve.baseName}_edited.pdf`);
      showToast("Downloaded pixel-perfect Edited PDF!");
    } catch (err) {
      setProgress(false);
      showToast(err.message || "PDF export failed.");
    }
  }

  /* --------------------------------------------------------------------------
     SMART BODY-ZONE LINE DETECTION (FOR SCANNED PDFs & LETTERHEAD IMAGES)
     Protects Top Logo/Arabic Header & Bottom Footer/Stamp · Splits Table Cells
     -------------------------------------------------------------------------- */
  let tesseractPromise = null;
  function ensureTesseractLoaded() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tesseractPromise) return tesseractPromise;
    tesseractPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
      s.onload = () => (window.Tesseract ? resolve(window.Tesseract) : reject(new Error("OCR failed to init.")));
      s.onerror = () => {
        tesseractPromise = null;
        reject(new Error("Internet connection required once to load Smart Text Detector (Tesseract)."));
      };
      document.head.appendChild(s);
    });
    return tesseractPromise;
  }

  async function detectLinesWithSmartOcr(canvas, paperHex, protectFrame, onPct) {
    const Tesseract = await ensureTesseractLoaded();
    const cw = canvas.width;
    const ch = canvas.height;

    // Crop to safe body band when protectFrame=true so Top Logo/Arabic Header & Bottom Footer never pollute OCR!
    const topRatio = protectFrame ? 0.13 : 0.0;
    const botRatio = protectFrame ? 0.895 : 1.0;
    const cropY = Math.round(ch * topRatio);
    const cropH = Math.max(20, Math.round(ch * (botRatio - topRatio)));

    const prep = document.createElement("canvas");
    prep.width = cw;
    prep.height = cropH;
    const pctx = prep.getContext("2d", { willReadFrequently: true });
    pctx.fillStyle = "#FFFFFF";
    pctx.fillRect(0, 0, cw, cropH);
    pctx.drawImage(canvas, 0, cropY, cw, cropH, 0, 0, cw, cropH);

    // Gentle grayscale + contrast enhancement for sharper line bboxes
    const imgData = pctx.getImageData(0, 0, cw, cropH);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const v = Math.max(0, Math.min(255, (gray - 128) * 1.38 + 128));
      d[i] = d[i + 1] = d[i + 2] = v;
    }
    pctx.putImageData(imgData, 0, 0);

    const res = await Tesseract.recognize(prep, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof onPct === "function") onPct(m.progress || 0);
      },
    });

    const rawLines = res?.data?.lines || [];
    const blocks = [];

    rawLines.forEach((line) => {
      const words = (line.words || []).filter((w) => {
        const clean = (w.text || "").trim();
        if (!clean) return false;
        // Skip thin vertical table border pipes misread as "|" or "I" with low confidence
        if (/^[|_\\/\-=~•]+$/.test(clean)) return false;
        if (w.confidence < 38 && clean.length <= 2) return false;
        return true;
      });
      if (!words.length) return;

      // Split words into separate clickable groups on large horizontal gaps (preserves table cell borders!)
      const lineH = Math.max(10, (line.bbox?.y1 || 20) - (line.bbox?.y0 || 0));
      const groups = [];
      let cur = null;

      words.forEach((w) => {
        const b = w.bbox;
        if (!b) return;
        const gap = cur ? b.x0 - cur.x1 : 0;
        if (!cur || gap > lineH * 1.35) {
          if (cur) groups.push(cur);
          cur = {
            x0: b.x0,
            y0: b.y0,
            x1: b.x1,
            y1: b.y1,
            texts: [w.text.trim()],
            confSum: w.confidence || 60,
            count: 1,
          };
        } else {
          cur.x0 = Math.min(cur.x0, b.x0);
          cur.y0 = Math.min(cur.y0, b.y0);
          cur.x1 = Math.max(cur.x1, b.x1);
          cur.y1 = Math.max(cur.y1, b.y1);
          cur.texts.push(w.text.trim());
          cur.confSum += w.confidence || 60;
          cur.count++;
        }
      });
      if (cur) groups.push(cur);

      groups.forEach((g) => {
        const text = g.texts.join(" ").replace(/\s+/g, " ").trim();
        const avgConf = g.confSum / Math.max(1, g.count);
        const alphaNumCount = text.replace(/[^a-zA-Z0-9]/g, "").length;
        if (alphaNumCount < 1 || avgConf < 44) return;
        if (alphaNumCount === 1 && !/^\d+$/.test(text)) return;

        const padX = Math.max(3, lineH * 0.14);
        const padY = Math.max(2, lineH * 0.12);
        const absY0 = cropY + g.y0 - padY;
        const absY1 = cropY + g.y1 + padY;
        const nx = Math.max(0, (g.x0 - padX) / cw);
        const ny = Math.max(0, absY0 / ch);
        const nw = Math.min(1 - nx, (g.x1 - g.x0 + padX * 2) / cw);
        const nh = Math.min(1 - ny, (absY1 - absY0) / ch);

        // Protect circular rubber stamp zone in bottom-right if confidence isn't super high
        if (protectFrame && nx > 0.62 && ny > 0.67 && avgConf < 78) return;

        const sampled = sampleInkStyleInBox(canvas, nx, ny, nw, nh, paperHex);
        const boxWRef = ((g.x1 - g.x0) / cw) * REF_WIDTH;
        const boxHRef = (Math.max(8, g.y1 - g.y0) / cw) * REF_WIDTH;
        const fontFamily = DEFAULT_SERIF_FONT;
        const isBold = Boolean(sampled.looksBold);
        const fontSize = fitExactFontSize(text, boxWRef, boxHRef, fontFamily, isBold, false);

        blocks.push({
          text,
          x: nx,
          y: ny,
          w: nw,
          h: nh,
          fontSize,
          fontFamily,
          bold: isBold,
          italic: false,
          color: sampled.color || "#111111",
          singleLine: true,
        });
      });
    });

    return blocks;
  }

  // Builds a CLEAN letterhead background canvas by painting ONLY the editable text boxes
  // with their exact sampled surrounding paper color (keeps Logo, Arabic Header, Borders & Stamp 100% intact!)
  function buildCleanBackgroundCanvas(pg, boxesToWipe, includeStampsAndTables) {
    const out = document.createElement("canvas");
    out.width = pg.width;
    out.height = pg.height;
    const ctx = out.getContext("2d");

    // 1. Original letterhead (with any user BG stretch/shift applied)
    drawPageBaseTransformed(ctx, pg);

    // 2. User eraser strokes
    drawEraseStrokes(ctx, pg.eraseStrokes, pg.width, pg.height);

    // 3. Wipe ONLY the editable text boxes so MS Word places live editable text cleanly on top
    (boxesToWipe || []).forEach((b) => {
      const bg = b.bgColor || samplePaperColorFromCanvas(pg.canvas, b.x, b.y, b.w, b.h);
      ctx.fillStyle = bg;
      ctx.fillRect(b.x * pg.width, b.y * pg.height, b.w * pg.width, b.h * pg.height);
    });

    // 4. Optional stamps or table grid frames
    if (includeStampsAndTables) {
      const fontScale = pg.width / REF_WIDTH;
      pg.layers.forEach((layer) => {
        const lx = layer.x * pg.width;
        const ly = layer.y * pg.height;
        const lw = layer.w * pg.width;
        const lh = layer.h * pg.height;
        if (layer.kind === "stamp" && layer.img) {
          ctx.drawImage(layer.img, lx, ly, lw, lh);
        } else if (layer.kind === "table" && layer.rows?.length) {
          if (layer.useBg) {
            ctx.fillStyle = layer.bgColor || pg.paperHex;
            ctx.fillRect(lx, ly, lw, lh);
          }
          // Draw crisp empty grid borders onto background (cell text becomes editable Word text boxes!)
          const rCount = layer.rows.length;
          const cCount = layer.rows[0].length || 1;
          const rowH = lh / rCount;
          const colW = lw / cCount;
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = Math.max(1.2, 1.2 * fontScale);
          for (let r = 0; r < rCount; r++) {
            for (let c = 0; c < cCount; c++) {
              ctx.strokeRect(lx + c * colW, ly + r * rowH, colW, rowH);
            }
          }
        }
      });
    }

    return out;
  }

  async function exportVeEditableDocx() {
    if (!ve.pages.length) return;
    try {
      const layeredPages = [];

      for (let i = 0; i < ve.pages.length; i++) {
        const pg = ve.pages[i];
        setProgress(true, `Preparing Layered Editable Word Page ${i + 1}/${ve.pages.length}...`, 10 + (i / ve.pages.length) * 80);

        // If page has no detected text blocks and user hasn't added boxes yet, auto-detect body lines!
        if (!pg.pdfTextBlocks.length && !pg.layers.length) {
          pg.pdfTextBlocks = await detectLinesWithSmartOcr(pg.canvas, pg.paperHex, true, (p) => {
            setProgress(true, `Detecting editable lines on Page ${i + 1}...`, 15 + p * 65);
          });
        }

        // Collect all editable text boxes: user-edited layers + any untouched detected lines that don't overlap user layers
        const textBoxes = [];
        const boxesToWipe = [];

        // 1. User-created/edited text layers
        pg.layers.forEach((l) => {
          if (l.kind === "text") {
            if (l.useBg) boxesToWipe.push(l);
            if ((l.text || "").trim()) {
              textBoxes.push({
                x: l.x,
                y: l.y,
                w: l.w,
                h: l.h,
                text: l.text,
                fontFamily: l.fontFamily,
                fontSizePt: Math.max(7.5, l.fontSize * 0.74),
                bold: l.bold,
                italic: l.italic,
                color: l.color,
                align: l.align,
              });
            }
          } else if (l.kind === "table" && l.rows?.length) {
            // Convert each table cell into an editable positioned MS Word text box inside the crisp table borders!
            const rCount = l.rows.length;
            const cCount = l.rows[0].length || 1;
            const cellW = l.w / cCount;
            const cellH = l.h / rCount;
            for (let r = 0; r < rCount; r++) {
              for (let c = 0; c < cCount; c++) {
                const val = String(l.rows[r][c] || "").trim();
                if (!val) continue;
                textBoxes.push({
                  x: l.x + c * cellW + 0.004,
                  y: l.y + r * cellH + cellH * 0.2,
                  w: Math.max(0.02, cellW - 0.008),
                  h: cellH * 0.75,
                  text: val,
                  fontFamily: l.fontFamily,
                  fontSizePt: Math.max(7.5, l.fontSize * 0.72),
                  bold: r === 0,
                  italic: false,
                  color: l.color,
                  align: r === 0 || c === 0 ? "center" : "left",
                });
              }
            }
          }
        });

        // 2. Remaining detected PDF/OCR lines that were not already replaced by a user layer
        pg.pdfTextBlocks.forEach((blk) => {
          const overlapsUser = pg.layers.some(
            (l) =>
              l.useBg &&
              blk.x < l.x + l.w &&
              blk.x + blk.w > l.x &&
              blk.y < l.y + l.h &&
              blk.y + blk.h > l.y
          );
          if (overlapsUser) return;
          boxesToWipe.push(blk);
          textBoxes.push({
            x: blk.x,
            y: blk.y,
            w: blk.w,
            h: blk.h,
            text: blk.text,
            fontFamily: blk.fontFamily,
            fontSizePt: Math.max(7.5, blk.fontSize * 0.74),
            bold: blk.bold,
            italic: blk.italic,
            color: blk.color,
            align: "left",
          });
        });

        const cleanBgCanvas = buildCleanBackgroundCanvas(pg, boxesToWipe, true);
        const bgBlob = await new Promise((res) => cleanBgCanvas.toBlob(res, "image/jpeg", 0.96));
        const bgJpegBytes = new Uint8Array(await bgBlob.arrayBuffer());

        layeredPages.push({
          bgJpegBytes,
          widthPx: cleanBgCanvas.width,
          heightPx: cleanBgCanvas.height,
          textBoxes,
        });
      }

      const docxBlob = await window.DocEngines.createLayeredEditableDocxBlob(layeredPages);
      setProgress(false);
      downloadBlob(docxBlob, `${ve.baseName}_editable.docx`);
      showToast("Downloaded Layered Editable Word (.docx) — Full Letterhead Intact + Editable Text!");
    } catch (err) {
      setProgress(false);
      showToast(err.message || "Could not export Editable Word (.docx).");
    }
  }

  /* --------------------------------------------------------------------------
     EXTRACTED ASSET MODAL (CROP LOGO / STAMP / FULL BACKGROUND + TRANSPARENT BG)
     -------------------------------------------------------------------------- */
  function openAssetModal(rawCanvas, paperHex, title, defaultRemoveBg) {
    ve.cropCanvasRaw = rawCanvas;
    ve.cropPaperHex = paperHex || "#FFFFFF";
    ve.cropTitle = title || "Extracted Asset";
    el.assetModalTitle.textContent = ve.cropTitle;
    el.assetRemoveBgToggle.checked = Boolean(defaultRemoveBg);
    renderAssetPreview();

    el.assetModal.classList.add("open");
    el.assetModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAssetModal() {
    el.assetModal.classList.remove("open");
    el.assetModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderAssetPreview() {
    if (!ve.cropCanvasRaw) return;
    const src = ve.cropCanvasRaw;
    const dst = el.assetPreviewCanvas;
    dst.width = src.width;
    dst.height = src.height;
    const ctx = dst.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, dst.width, dst.height);
    ctx.drawImage(src, 0, 0);

    if (el.assetRemoveBgToggle.checked) {
      const [pr, pg, pb] = hexToRgb(ve.cropPaperHex);
      const imgData = ctx.getImageData(0, 0, dst.width, dst.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.hypot(d[i] - pr, d[i + 1] - pg, d[i + 2] - pb);
        if (dist < 34) {
          d[i + 3] = 0;
        } else if (dist < 58) {
          d[i + 3] = Math.round(((dist - 34) / 24) * 255);
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }
  }

  function extractRegionToModal(pg, nx, ny, nw, nh, title, defaultRemoveBg) {
    const sx = Math.max(0, Math.round(nx * pg.width));
    const sy = Math.max(0, Math.round(ny * pg.height));
    const sw = Math.max(8, Math.min(pg.width - sx, Math.round(nw * pg.width)));
    const sh = Math.max(8, Math.min(pg.height - sy, Math.round(nh * pg.height)));

    const c = document.createElement("canvas");
    c.width = sw;
    c.height = sh;
    c.getContext("2d").drawImage(pg.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const localPaper = samplePaperColorFromCanvas(pg.canvas, nx, ny, nw, nh);
    openAssetModal(c, localPaper, title, defaultRemoveBg);
  }

  /* --------------------------------------------------------------------------
     TAB 2: VIP LAYERED PDF / LETTERHEAD -> EDITABLE WORD (.DOCX) CONVERTER
     Preserves Full Background, Logo, Arabic Header, Table Borders & Stamp
     behind text (behindDoc="1") while making every body line editable in Word!
     -------------------------------------------------------------------------- */
  async function handleDirectPdfToWord(files) {
    const file = files?.[0];
    if (!file) return;

    const chosenMode = el.p2wMode.value || "layered";
    const protectFrame = el.p2wProtectFrame ? el.p2wProtectFrame.checked : true;
    el.p2wResultBox.hidden = true;

    try {
      const isImage = /^image\//i.test(file.type);
      const rawPages = [];

      if (isImage) {
        setProgress(true, `Loading ${file.name} at Ultra-HD...`, 12);
        const { img, url } = await loadImgFile(file);
        const c = document.createElement("canvas");
        const scale = img.naturalWidth < 1800 ? Math.min(2.4, 1800 / img.naturalWidth) : 1;
        c.width = Math.round(img.naturalWidth * scale);
        c.height = Math.round(img.naturalHeight * scale);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        const paperHex = samplePaperColorFromCanvas(c);
        rawPages.push({ canvas: c, width: c.width, height: c.height, paperHex, pdfTextBlocks: [], layers: [], eraseStrokes: [] });
      } else {
        setProgress(true, `Opening ${file.name}...`, 8);
        const pdf = await openPdfDocument(await file.arrayBuffer());
        for (let p = 1; p <= pdf.numPages; p++) {
          setProgress(true, `Rendering Page ${p} of ${pdf.numPages} in Ultra-HD...`, 10 + (p / pdf.numPages) * 35);
          const page = await pdf.getPage(p);
          const baseVp = page.getViewport({ scale: 1 });
          const hdScale = Math.min(2.8, Math.max(2.2, 2200 / Math.max(1, baseVp.width)));
          const vp = page.getViewport({ scale: hdScale });
          const c = document.createElement("canvas");
          c.width = Math.round(vp.width);
          c.height = Math.round(vp.height);
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;

          const paperHex = samplePaperColorFromCanvas(c);
          const tc = await page.getTextContent();
          const pdfTextBlocks = extractPdfTextBlocks(tc, vp, c, paperHex);
          rawPages.push({ canvas: c, width: c.width, height: c.height, paperHex, pdfTextBlocks, layers: [], eraseStrokes: [] });
        }
      }

      let docxBlob;
      let summaryMeta = "";

      if (chosenMode === "layered") {
        const layeredPages = [];
        let totalEditableBoxes = 0;

        for (let i = 0; i < rawPages.length; i++) {
          const pg = rawPages[i];
          let blocks = pg.pdfTextBlocks;

          // If digital PDF has text, filter protected top/bottom frame only if user enabled protectFrame on scanned pages;
          // for digital PDFs keep ALL text blocks (or if < 10 chars, run smart protected OCR!)
          const totalChars = blocks.reduce((s, b) => s + b.text.length, 0);
          if (totalChars < 12) {
            setProgress(true, `Detecting editable text lines on Page ${i + 1}/${rawPages.length}...`, 48 + (i / rawPages.length) * 40);
            blocks = await detectLinesWithSmartOcr(pg.canvas, pg.paperHex, protectFrame, (prog) => {
              setProgress(true, `Smart Line Detection Page ${i + 1}/${rawPages.length}...`, 48 + ((i + prog) / rawPages.length) * 40);
            });
          } else if (protectFrame) {
            // Keep top Logo/Arabic header & bottom Footer untouched on digital letterheads too if desired
            blocks = blocks.filter((b) => b.y >= 0.12 && b.y <= 0.9);
          }

          totalEditableBoxes += blocks.length;
          const cleanBg = buildCleanBackgroundCanvas(pg, blocks, false);
          const bgBlob = await new Promise((res) => cleanBg.toBlob(res, "image/jpeg", 0.96));
          const bgJpegBytes = new Uint8Array(await bgBlob.arrayBuffer());

          layeredPages.push({
            bgJpegBytes,
            widthPx: cleanBg.width,
            heightPx: cleanBg.height,
            textBoxes: blocks.map((b) => ({
              x: b.x,
              y: b.y,
              w: b.w,
              h: b.h,
              text: b.text,
              fontFamily: b.fontFamily,
              fontSizePt: Math.max(7.5, b.fontSize * 0.74),
              bold: b.bold,
              italic: b.italic,
              color: b.color,
              align: "left",
            })),
          });
        }

        docxBlob = await window.DocEngines.createLayeredEditableDocxBlob(layeredPages);
        summaryMeta = `${rawPages.length} page(s) · Full Background Intact + ${totalEditableBoxes} Editable Word Text Boxes · ${(docxBlob.size / 1024).toFixed(0)} KB`;
      } else if (chosenMode === "editable") {
        const docxBlocks = [];
        for (let i = 0; i < rawPages.length; i++) {
          const pg = rawPages[i];
          let blocks = pg.pdfTextBlocks;
          if (!blocks.length) {
            blocks = await detectLinesWithSmartOcr(pg.canvas, pg.paperHex, protectFrame, (prog) => {
              setProgress(true, `Reading Page ${i + 1}/${rawPages.length}...`, 45 + prog * 45);
            });
          }
          const sizes = blocks.map((b) => b.fontSize).sort((a, b) => a - b);
          const bodySize = sizes[Math.floor(sizes.length / 2)] || 13;
          blocks.forEach((b) => {
            if (b.fontSize >= bodySize * 1.42 && b.text.length <= 95) {
              docxBlocks.push({ type: "h1", text: b.text });
            } else if (b.fontSize >= bodySize * 1.18 && b.text.length <= 95) {
              docxBlocks.push({ type: "h2", text: b.text });
            } else {
              docxBlocks.push({
                type: "p",
                runs: [{ text: b.text, bold: b.bold, italic: b.italic, sizeHalfPt: Math.max(18, Math.min(32, b.fontSize * 1.6)) }],
              });
            }
          });
          if (i < rawPages.length - 1) docxBlocks.push({ type: "pageBreak" });
        }
        docxBlob = await window.DocEngines.createDocxBlob({ blocks: docxBlocks });
        summaryMeta = `${rawPages.length} page(s) · Clean Reflowable Text · ${(docxBlob.size / 1024).toFixed(1)} KB`;
      } else {
        const docxBlocks = [];
        for (let i = 0; i < rawPages.length; i++) {
          const pg = rawPages[i];
          const jpegBlob = await new Promise((res) => pg.canvas.toBlob(res, "image/jpeg", 0.96));
          docxBlocks.push({
            type: "image",
            jpegBytes: new Uint8Array(await jpegBlob.arrayBuffer()),
            widthPx: pg.width,
            heightPx: pg.height,
          });
          if (i < rawPages.length - 1) docxBlocks.push({ type: "pageBreak" });
        }
        docxBlob = await window.DocEngines.createDocxBlob({ blocks: docxBlocks });
        summaryMeta = `${rawPages.length} page(s) · Exact Visual Snapshot · ${(docxBlob.size / 1024).toFixed(0)} KB`;
      }

      lastP2wBlob = docxBlob;
      lastP2wName = `${stripExt(file.name)}.docx`;

      setProgress(false);
      el.p2wResultName.textContent = lastP2wName;
      el.p2wResultMeta.textContent = summaryMeta;
      el.p2wResultBox.hidden = false;

      downloadBlob(docxBlob, lastP2wName);
      showToast(`Converted & downloaded ${lastP2wName}! Open in MS Word to edit!`);
    } catch (err) {
      setProgress(false);
      showToast(err.message || "Could not convert file to Word.");
    }
  }

  /* --------------------------------------------------------------------------
     TAB 3: IMAGES -> PDF
     -------------------------------------------------------------------------- */
  async function handleAddImagesToPdf(fileList) {
    const files = Array.from(fileList || []).filter((f) => /^image\//i.test(f.type));
    for (const file of files) {
      try {
        const { img, url } = await loadImgFile(file);
        imgPdfQueue.push({ id: seqId++, file, img, url, name: file.name, width: img.naturalWidth, height: img.naturalHeight });
      } catch (_) {}
    }
    renderImgPdfQueue();
  }

  function renderImgPdfQueue() {
    el.buildImgPdfBtn.disabled = imgPdfQueue.length === 0;
    el.clearImgPdfBtn.disabled = imgPdfQueue.length === 0;
    el.imgPdfList.innerHTML = "";
    imgPdfQueue.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "thumb-card";
      card.innerHTML = `
        <div class="thumb-img-box"><img src="${item.url}" alt="${escapeHtml(item.name)}" /></div>
        <div class="thumb-meta">
          <div class="thumb-name" title="${escapeHtml(item.name)}">Page ${idx + 1} · ${escapeHtml(item.name)}</div>
          <div class="thumb-sub mono">${item.width}×${item.height}px</div>
          <div class="thumb-btns">
            <button type="button" class="btn btn-outline btn-sm" data-act="up" ${idx === 0 ? "disabled" : ""}>↑</button>
            <button type="button" class="btn btn-outline btn-sm" data-act="down" ${idx === imgPdfQueue.length - 1 ? "disabled" : ""}>↓</button>
            <button type="button" class="btn btn-ghost btn-sm danger-text" data-act="del">✕</button>
          </div>
        </div>
      `;
      card.querySelector('[data-act="up"]')?.addEventListener("click", () => {
        if (idx > 0) {
          [imgPdfQueue[idx - 1], imgPdfQueue[idx]] = [imgPdfQueue[idx], imgPdfQueue[idx - 1]];
          renderImgPdfQueue();
        }
      });
      card.querySelector('[data-act="down"]')?.addEventListener("click", () => {
        if (idx < imgPdfQueue.length - 1) {
          [imgPdfQueue[idx + 1], imgPdfQueue[idx]] = [imgPdfQueue[idx], imgPdfQueue[idx + 1]];
          renderImgPdfQueue();
        }
      });
      card.querySelector('[data-act="del"]')?.addEventListener("click", () => {
        URL.revokeObjectURL(item.url);
        imgPdfQueue.splice(idx, 1);
        renderImgPdfQueue();
      });
      el.imgPdfList.appendChild(card);
    });
  }

  async function buildImagesPdf() {
    if (!imgPdfQueue.length) return;
    const quality = parseFloat(el.pdfImgQuality.value) || 0.92;
    const pages = [];
    try {
      for (let i = 0; i < imgPdfQueue.length; i++) {
        const item = imgPdfQueue[i];
        setProgress(true, `Encoding Image ${i + 1} of ${imgPdfQueue.length}...`, ((i + 1) / imgPdfQueue.length) * 90);
        const c = document.createElement("canvas");
        const scale = Math.min(1, 2200 / Math.max(item.width, item.height));
        c.width = Math.max(1, Math.round(item.width * scale));
        c.height = Math.max(1, Math.round(item.height * scale));
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(item.img, 0, 0, c.width, c.height);
        const jpegBlob = await new Promise((res) => c.toBlob(res, "image/jpeg", quality));
        pages.push({ jpegBytes: new Uint8Array(await jpegBlob.arrayBuffer()), widthPx: c.width, heightPx: c.height });
      }
      const pdfBlob = window.DocEngines.createPdfFromJpegs(pages, {
        pageSize: el.pdfPageSize.value,
        orientation: el.pdfOrientation.value,
        marginPt: parseInt(el.pdfMargin.value, 10) || 0,
      });
      setProgress(false);
      downloadBlob(pdfBlob, `images_combined_${pages.length}_pages.pdf`);
      showToast(`Created ${pages.length}-page PDF offline!`);
    } catch (err) {
      setProgress(false);
      showToast(err.message || "PDF creation failed.");
    }
  }

  /* --------------------------------------------------------------------------
     TAB 3: PDF -> HD IMAGES
     -------------------------------------------------------------------------- */
  async function handlePdfToImages(files) {
    const file = files?.[0];
    if (!file) return;
    pdfImgPages.forEach((p) => URL.revokeObjectURL(p.url));
    pdfImgPages = [];
    el.pdfImgResults.innerHTML = "";
    el.downloadAllPdfImgsBtn.disabled = true;

    const mime = el.pdfImgFmt.value || "image/png";
    const ext = mime === "image/jpeg" ? "jpg" : "png";
    const scale = parseFloat(el.pdfImgScale.value) || 2.2;
    const base = stripExt(file.name);

    try {
      setProgress(true, `Opening ${file.name}...`, 8);
      const pdf = await openPdfDocument(await file.arrayBuffer());
      for (let p = 1; p <= pdf.numPages; p++) {
        setProgress(true, `Rendering Page ${p} of ${pdf.numPages} in HD...`, 10 + (p / pdf.numPages) * 88);
        const page = await pdf.getPage(p);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width;
        canvas.height = vp.height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;

        const blob = await new Promise((res) => canvas.toBlob(res, mime, 0.94));
        const url = URL.createObjectURL(blob);
        const item = { pageNum: p, blob, url, name: `${base}_page_${p}.${ext}` };
        pdfImgPages.push(item);

        const card = document.createElement("div");
        card.className = "thumb-card";
        card.innerHTML = `
          <div class="thumb-img-box"><img src="${url}" alt="Page ${p}" /></div>
          <div class="thumb-meta">
            <div class="thumb-name">Page ${p}</div>
            <div class="thumb-sub mono">${Math.round(vp.width)}×${Math.round(vp.height)}px · ${(blob.size / 1024).toFixed(0)} KB</div>
            <div class="thumb-btns"><button type="button" class="btn btn-gold btn-sm">Download ${ext.toUpperCase()}</button></div>
          </div>
        `;
        card.querySelector("button").addEventListener("click", () => downloadBlob(item.blob, item.name));
        el.pdfImgResults.appendChild(card);
      }
      el.downloadAllPdfImgsBtn.disabled = pdfImgPages.length === 0;
      setProgress(false);
      showToast(`Rendered ${pdfImgPages.length} HD page image(s)!`);
    } catch (err) {
      setProgress(false);
      showToast(err.message || "Could not render PDF pages.");
    }
  }

  /* --------------------------------------------------------------------------
     TAB 4: MERGE MULTIPLE PDFs
     -------------------------------------------------------------------------- */
  async function handleAddMergePdfs(fileList) {
    if (!window.PDFLib) {
      showToast("PDF merge engine is still loading or offline.");
      return;
    }
    const files = Array.from(fileList || []).filter((f) => /\.pdf$/i.test(f.name) || f.type === "application/pdf");
    for (const file of files) {
      try {
        const bytes = await file.arrayBuffer();
        const doc = await window.PDFLib.PDFDocument.load(bytes);
        mergePdfQueue.push({ id: seqId++, file, bytes, pageCount: doc.getPageCount() });
      } catch (_) {
        showToast(`Skipped unreadable/encrypted PDF: ${file.name}`);
      }
    }
    renderMergePdfQueue();
  }

  function renderMergePdfQueue() {
    el.runMergePdfBtn.disabled = mergePdfQueue.length < 2;
    el.clearMergePdfBtn.disabled = mergePdfQueue.length === 0;
    el.mergePdfList.innerHTML = "";
    mergePdfQueue.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "merge-row";
      row.innerHTML = `
        <div class="merge-info">
          <strong>${idx + 1}. ${escapeHtml(item.file.name)}</strong>
          <span class="mono">${item.pageCount} page(s) · ${(item.file.size / 1024).toFixed(0)} KB</span>
        </div>
        <div class="merge-actions">
          <button type="button" class="btn btn-outline btn-sm" data-act="up" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="btn btn-outline btn-sm" data-act="down" ${idx === mergePdfQueue.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="btn btn-ghost btn-sm danger-text" data-act="del">✕</button>
        </div>
      `;
      row.querySelector('[data-act="up"]')?.addEventListener("click", () => {
        if (idx > 0) {
          [mergePdfQueue[idx - 1], mergePdfQueue[idx]] = [mergePdfQueue[idx], mergePdfQueue[idx - 1]];
          renderMergePdfQueue();
        }
      });
      row.querySelector('[data-act="down"]')?.addEventListener("click", () => {
        if (idx < mergePdfQueue.length - 1) {
          [mergePdfQueue[idx + 1], mergePdfQueue[idx]] = [mergePdfQueue[idx], mergePdfQueue[idx + 1]];
          renderMergePdfQueue();
        }
      });
      row.querySelector('[data-act="del"]')?.addEventListener("click", () => {
        mergePdfQueue.splice(idx, 1);
        renderMergePdfQueue();
      });
      el.mergePdfList.appendChild(row);
    });
  }

  async function runMergePdfs() {
    if (mergePdfQueue.length < 2 || !window.PDFLib) return;
    try {
      setProgress(true, "Merging PDFs...", 30);
      const merged = await window.PDFLib.PDFDocument.create();
      for (let i = 0; i < mergePdfQueue.length; i++) {
        setProgress(true, `Merging PDF ${i + 1} of ${mergePdfQueue.length}...`, 30 + ((i + 1) / mergePdfQueue.length) * 60);
        const src = await window.PDFLib.PDFDocument.load(mergePdfQueue[i].bytes);
        const pages = await merged.copyPages(src, src.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      setProgress(false);
      downloadBlob(new Blob([outBytes], { type: "application/pdf" }), `merged_${mergePdfQueue.length}_files.pdf`);
      showToast(`Merged ${mergePdfQueue.length} PDFs cleanly!`);
    } catch (err) {
      setProgress(false);
      showToast(err.message || "PDF merge failed.");
    }
  }

  /* --------------------------------------------------------------------------
     CANVAS INTERACTIONS (ERASER, MARQUEE, DRAG-TO-TRASH, ARROW KEYS)
     -------------------------------------------------------------------------- */
  function bindVisualEditorInteractions() {
    el.veCanvasBoard.addEventListener("mousedown", (e) => {
      const pg = getCurrentPage();
      if (!pg) return;
      if (e.target.closest(".ve-item") || e.target.closest(".ve-pdf-hit")) return;

      const rect = el.veBaseCanvas.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

      if (ve.tool === "select" || ve.tool === "pdf-edit") {
        selectLayer(null);
        return;
      }

      // Smart Paper-Matched Eraser Brush
      if (ve.tool === "eraser") {
        selectLayer(null);
        pushUndoSnapshot();
        const padN = 0.025;
        const color = samplePaperColorFromCanvas(
          pg.canvas,
          Math.max(0, nx - padN),
          Math.max(0, ny - padN),
          padN * 2,
          padN * 2
        );
        const stroke = {
          color,
          sizeNorm: ve.eraserSize / REF_WIDTH,
          points: [{ x: nx, y: ny }],
        };
        pg.eraseStrokes.push(stroke);
        ve.erasing = { stroke, rect };
        renderEraseStrokesOnCanvas(el.veEraseCanvas, pg);
        return;
      }

      // Add clean transparent text box
      if (ve.tool === "text") {
        pushUndoSnapshot();
        const layer = {
          id: seqId++,
          kind: "text",
          x: Math.max(0.01, Math.min(0.74, nx)),
          y: Math.max(0.01, Math.min(0.92, ny - 0.015)),
          w: 0.28,
          h: 0.04,
          text: "New Text",
          fontFamily: "Times New Roman, Georgia, serif",
          fontSize: 15,
          bold: false,
          italic: false,
          color: "#111111",
          align: "left",
          useBg: false,
          bgColor: pg.paperHex,
        };
        pg.layers.push(layer);
        ve.selectedId = layer.id;
        renderVeCurrentPage();
        el.vePropText.focus();
        el.vePropText.select();
        return;
      }

      // Replace Text marquee drag
      ve.drawing = { startX: e.clientX, startY: e.clientY, rect };
      el.veDrawMarquee.hidden = false;
      el.veDrawMarquee.style.left = `${e.clientX - rect.left}px`;
      el.veDrawMarquee.style.top = `${e.clientY - rect.top}px`;
      el.veDrawMarquee.style.width = "0px";
      el.veDrawMarquee.style.height = "0px";
    });

    window.addEventListener("mousemove", (e) => {
      // Active Eraser stroke
      if (ve.erasing) {
        const pg = getCurrentPage();
        if (!pg) return;
        const { stroke, rect } = ve.erasing;
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        stroke.points.push({ x: nx, y: ny });
        renderEraseStrokesOnCanvas(el.veEraseCanvas, pg);
        return;
      }

      // Active Marquee draw
      if (ve.drawing) {
        const { startX, startY, rect } = ve.drawing;
        const x0 = Math.max(0, Math.min(startX, e.clientX) - rect.left);
        const y0 = Math.max(0, Math.min(startY, e.clientY) - rect.top);
        const x1 = Math.min(rect.width, Math.max(startX, e.clientX) - rect.left);
        const y1 = Math.min(rect.height, Math.max(startY, e.clientY) - rect.top);
        el.veDrawMarquee.style.left = `${x0}px`;
        el.veDrawMarquee.style.top = `${y0}px`;
        el.veDrawMarquee.style.width = `${x1 - x0}px`;
        el.veDrawMarquee.style.height = `${y1 - y0}px`;
        return;
      }

      // Active Layer Move / Resize + Drag-to-Trash detection!
      if (ve.dragging) {
        const d = ve.dragging;
        const dx = (e.clientX - d.startX) / d.boardW;
        const dy = (e.clientY - d.startY) / d.boardH;

        if (d.mode === "move") {
          d.layer.x = Math.max(0, Math.min(1 - d.layer.w, d.origX + dx));
          d.layer.y = Math.max(0, Math.min(1 - d.layer.h, d.origY + dy));

          if (el.veTrashZone && !el.veTrashZone.hidden) {
            const tr = el.veTrashZone.getBoundingClientRect();
            const over = e.clientX >= tr.left && e.clientX <= tr.right && e.clientY >= tr.top && e.clientY <= tr.bottom;
            d.overTrash = over;
            el.veTrashZone.classList.toggle("hot", over);
          }
        } else {
          // 8-Direction Resize (Top, Bottom, Left, Right + 4 Corners — ultra-tiny box friendly!)
          const minW = 0.008;
          const minH = 0.006;
          const dir = d.dir || "se";

          if (dir.includes("e")) {
            d.layer.w = Math.max(minW, Math.min(1 - d.origX, d.origW + dx));
          }
          if (dir.includes("s")) {
            d.layer.h = Math.max(minH, Math.min(1 - d.origY, d.origH + dy));
          }
          if (dir.includes("w")) {
            const maxRight = d.origX + d.origW;
            const nextX = Math.max(0, Math.min(maxRight - minW, d.origX + dx));
            d.layer.x = nextX;
            d.layer.w = maxRight - nextX;
          }
          if (dir.includes("n")) {
            const maxBottom = d.origY + d.origH;
            const nextY = Math.max(0, Math.min(maxBottom - minH, d.origY + dy));
            d.layer.y = nextY;
            d.layer.h = maxBottom - nextY;
          }

          const isCorner = dir.length === 2;
          if (d.layer.kind === "text") {
            if (isCorner) {
              // Canva-style LIVE ZOOM IN / ZOOM OUT text scaling on all 4 corners!
              const ratioW = d.layer.w / Math.max(0.001, d.origW);
              const ratioH = d.layer.h / Math.max(0.001, d.origH);
              const factor = Math.sqrt(Math.max(0.05, ratioW * ratioH));
              d.layer.fontSize = Math.max(1, Math.min(120, Number((d.origFontSize * factor).toFixed(1))));
            } else if (ve.stretchHandles) {
              // Side-handle LIVE STRETCH (Top/Bottom stretches Height, Left/Right stretches Width!)
              if (dir === "e" || dir === "w") {
                const ratioW = d.layer.w / Math.max(0.001, d.origW);
                d.layer.scaleX = Math.max(0.4, Math.min(2.6, Number((d.origScaleX * ratioW).toFixed(2))));
              }
              if (dir === "n" || dir === "s") {
                const ratioH = d.layer.h / Math.max(0.001, d.origH);
                d.layer.scaleY = Math.max(0.4, Math.min(2.6, Number((d.origScaleY * ratioH).toFixed(2))));
              }
            }
          }
        }

        const node = el.veOverlayLayer.querySelector(`[data-layer-id="${d.layer.id}"]`);
        if (node) {
          node.style.left = `${d.layer.x * 100}%`;
          node.style.top = `${d.layer.y * 100}%`;
          node.style.width = `${d.layer.w * 100}%`;
          node.style.height = `${d.layer.h * 100}%`;
          if (d.mode === "resize" && d.layer.kind === "text") {
            const inner = node.querySelector(".ve-item-text-inner");
            if (inner) {
              const sc = getPreviewScale();
              const sx = Number(d.layer.scaleX) || 1;
              const sy = Number(d.layer.scaleY) || 1;
              inner.style.fontSize = `${Math.max(1, d.layer.fontSize * sc)}px`;
              if (sx !== 1 || sy !== 1) {
                inner.style.transformOrigin =
                  d.layer.align === "center" ? "top center" : d.layer.align === "right" ? "top right" : "top left";
                inner.style.transform = `scale(${sx}, ${sy})`;
                inner.style.width = `${100 / sx}%`;
              } else {
                inner.style.transform = "";
                inner.style.width = "100%";
              }
            }
            if (ve.selectedId === d.layer.id) {
              el.vePropSize.value = String(d.layer.fontSize);
              const sxP = Math.round((Number(d.layer.scaleX) || 1) * 100);
              const syP = Math.round((Number(d.layer.scaleY) || 1) * 100);
              if (el.vePropScaleX) el.vePropScaleX.value = String(sxP);
              if (el.vePropScaleY) el.vePropScaleY.value = String(syP);
              if (el.veScaleXVal) el.veScaleXVal.textContent = `${sxP}%`;
              if (el.veScaleYVal) el.veScaleYVal.textContent = `${syP}%`;
            }
          }
        }
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (ve.erasing) {
        ve.erasing = null;
        renderVeCurrentPage();
      }

      if (ve.drawing) {
        const { startX, startY, rect } = ve.drawing;
        ve.drawing = null;
        el.veDrawMarquee.hidden = true;

        const pg = getCurrentPage();
        if (!pg) return;

        const pxW = Math.abs(e.clientX - startX);
        const pxH = Math.abs(e.clientY - startY);

        // CROP / EXTRACT LOGO OR ASSET MODE
        if (ve.tool === "crop") {
          if (pxW < 12 || pxH < 12) {
            showToast("Drag a box around any Logo, Stamp, Signature, or Header to extract it!");
            return;
          }
          const cx0 = Math.max(0, Math.min(startX, e.clientX) - rect.left) / rect.width;
          const cy0 = Math.max(0, Math.min(startY, e.clientY) - rect.top) / rect.height;
          const cw = Math.min(1 - cx0, pxW / rect.width);
          const ch = Math.min(1 - cy0, pxH / rect.height);
          extractRegionToModal(pg, cx0, cy0, cw, ch, "Cropped Logo / Stamp Asset", true);
          return;
        }

        let x0, y0, w, h;
        if (pxW < 10 && pxH < 10) {
          x0 = (e.clientX - rect.left) / rect.width;
          y0 = (e.clientY - rect.top) / rect.height - 0.014;
          w = 0.24;
          h = 0.032;
        } else {
          x0 = Math.max(0, Math.min(startX, e.clientX) - rect.left) / rect.width;
          y0 = Math.max(0, Math.min(startY, e.clientY) - rect.top) / rect.height;
          w = Math.min(1 - x0, pxW / rect.width);
          h = Math.min(1 - y0, pxH / rect.height);
        }

        pushUndoSnapshot();
        const autoBg = samplePaperColorFromCanvas(pg.canvas, x0, y0, w, h);
        const inkSample = sampleInkStyleInBox(pg.canvas, x0, y0, w, h, autoBg);
        const autoFontSize = Math.max(4, Math.min(48, Math.round(((h * rect.height) / Math.max(0.4, getPreviewScale())) * 0.85)));

        const layer = {
          id: seqId++,
          kind: "text",
          x: Math.max(0, x0),
          y: Math.max(0, y0),
          w: Math.max(0.008, w),
          h: Math.max(0.006, h),
          text: "",
          fontFamily: "Times New Roman, Georgia, serif",
          fontSize: autoFontSize,
          bold: Boolean(inkSample.looksBold),
          italic: false,
          color: inkSample.color || "#111111",
          align: "left",
          useBg: true,
          bgColor: autoBg,
        };
        pg.layers.push(layer);
        ve.selectedId = layer.id;
        renderVeCurrentPage();
        el.vePropText.focus();
      }

      if (ve.dragging) {
        const d = ve.dragging;
        ve.dragging = null;
        if (el.veTrashZone) {
          el.veTrashZone.hidden = true;
          el.veTrashZone.classList.remove("hot");
        }
        if (d.overTrash) {
          const pg = getCurrentPage();
          if (pg) {
            pg.layers = pg.layers.filter((l) => l.id !== d.layer.id);
            if (ve.selectedId === d.layer.id) ve.selectedId = null;
            renderVeCurrentPage();
            showToast("Dropped into Trash — Layer deleted (Ctrl+Z to undo).");
          }
        }
      }
    });

    window.addEventListener("resize", () => {
      if (ve.pages.length && !el.veWorkspace.hidden) renderVeOverlays();
    });

    // Tool buttons & Eraser slider
    el.veToolBtns.forEach((b) =>
      b.addEventListener("click", async () => {
        const t = b.getAttribute("data-ve-tool");
        if (t === "pdf-edit") {
          const pg = getCurrentPage();
          if (pg && !pg.pdfTextBlocks.length) {
            try {
              setProgress(true, "Detecting every editable text line (Logo & Stamp protected)...", 15);
              pg.pdfTextBlocks = await detectLinesWithSmartOcr(pg.canvas, pg.paperHex, true, (prog) => {
                setProgress(true, "Smart-detecting clickable text lines...", 15 + prog * 80);
              });
              setProgress(false);
              if (!pg.pdfTextBlocks.length) {
                showToast("No readable English text lines detected — use '🩹 Replace Text' or '🧹 Erase'.");
                return;
              }
              showToast(`Detected ${pg.pdfTextBlocks.length} editable lines! Click ANY line to edit or Backspace!`);
            } catch (err) {
              setProgress(false);
              showToast(err.message || "Could not run Smart Line Detection.");
              return;
            }
          }
        }
        setVeTool(t);
        if (t === "eraser") selectLayer(null);
      })
    );

    el.veEraserSize?.addEventListener("input", () => {
      ve.eraserSize = parseInt(el.veEraserSize.value, 10) || 22;
      if (el.veEraserSizeVal) el.veEraserSizeVal.textContent = `${ve.eraserSize}px`;
    });

    el.veAddTableBtn.addEventListener("click", addEditableTableLayer);
    el.veStampInput.addEventListener("change", (e) => {
      if (e.target.files?.[0]) {
        addStampLayer(e.target.files[0]);
        e.target.value = "";
      }
    });

    el.vePrevPageBtn.addEventListener("click", () => {
      if (ve.pageIdx > 0) {
        ve.pageIdx--;
        ve.selectedId = null;
        renderVeCurrentPage();
      }
    });
    el.veNextPageBtn.addEventListener("click", () => {
      if (ve.pageIdx < ve.pages.length - 1) {
        ve.pageIdx++;
        ve.selectedId = null;
        renderVeCurrentPage();
      }
    });
    el.veUndoBtn.addEventListener("click", undoLastAction);
    el.veChangeFileBtn.addEventListener("click", () => {
      el.veWorkspace.hidden = true;
      el.veUploadWrap.hidden = false;
    });
    el.veExportDocxBtn?.addEventListener("click", exportVeEditableDocx);
    el.veExportPngBtn.addEventListener("click", exportVePng);
    el.veExportPdfBtn.addEventListener("click", exportVePdf);

    // Inspector bindings
    el.vePropText.addEventListener("input", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "text") return;
      l.text = el.vePropText.value;
      const inner = el.veOverlayLayer.querySelector(`[data-layer-id="${l.id}"] .ve-item-text-inner`);
      if (inner && document.activeElement !== inner) inner.textContent = l.text;
      renderVeLayersList();
    });
    el.vePropFont.addEventListener("change", () => {
      const l = getSelectedLayer();
      if (l) {
        l.fontFamily = el.vePropFont.value;
        renderVeOverlays();
      }
    });
    el.vePropSize.addEventListener("input", () => {
      const l = getSelectedLayer();
      const v = parseFloat(el.vePropSize.value);
      if (l && Number.isFinite(v) && v >= 1) {
        l.fontSize = Math.min(120, v);
        renderVeOverlays();
      }
    });
    el.vePropWeight?.addEventListener("change", () => {
      const l = getSelectedLayer();
      if (!l) return;
      l.fontWeight = el.vePropWeight.value;
      l.bold = Number(l.fontWeight) >= 600;
      el.veBoldBtn.classList.toggle("active", l.bold);
      renderVeOverlays();
    });
    el.vePropSpacing?.addEventListener("input", () => {
      const l = getSelectedLayer();
      if (!l) return;
      const v = parseFloat(el.vePropSpacing.value) || 0;
      l.letterSpacing = v;
      if (el.veSpacingVal) el.veSpacingVal.textContent = `${v}px`;
      renderVeOverlays();
    });
    el.veTableBorderWidth?.addEventListener("change", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "table") return;
      l.borderWidth = parseFloat(el.veTableBorderWidth.value);
      renderVeOverlays();
    });
    el.veTableBorderColor?.addEventListener("input", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "table") return;
      l.borderColor = el.veTableBorderColor.value;
      if (el.veTableBorderHex) el.veTableBorderHex.textContent = l.borderColor.toUpperCase();
      renderVeOverlays();
    });
    el.veTableHeaderBold?.addEventListener("change", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "table") return;
      l.headerBold = el.veTableHeaderBold.checked;
      renderVeOverlays();
    });

    // Page Background Stretch & Shift Controls
    function updateBgTransformFromSliders() {
      const pg = getCurrentPage();
      if (!pg) return;
      pg.bgTransform = {
        scaleX: (parseFloat(el.veBgScaleX.value) || 100) / 100,
        scaleY: (parseFloat(el.veBgScaleY.value) || 100) / 100,
        shiftX: (parseFloat(el.veBgShiftX.value) || 0) / 100,
        shiftY: (parseFloat(el.veBgShiftY.value) || 0) / 100,
      };
      if (el.veBgScaleXVal) el.veBgScaleXVal.textContent = `${Math.round(pg.bgTransform.scaleX * 100)}%`;
      if (el.veBgScaleYVal) el.veBgScaleYVal.textContent = `${Math.round(pg.bgTransform.scaleY * 100)}%`;
      if (el.veBgShiftXVal) el.veBgShiftXVal.textContent = `${(pg.bgTransform.shiftX * 100).toFixed(1)}%`;
      if (el.veBgShiftYVal) el.veBgShiftYVal.textContent = `${(pg.bgTransform.shiftY * 100).toFixed(1)}%`;
      const ctx = el.veBaseCanvas.getContext("2d");
      ctx.clearRect(0, 0, pg.width, pg.height);
      drawPageBaseTransformed(ctx, pg);
    }
    [el.veBgScaleX, el.veBgScaleY, el.veBgShiftX, el.veBgShiftY].forEach((inp) => {
      inp?.addEventListener("input", updateBgTransformFromSliders);
    });
    el.veBgFillBtn?.addEventListener("click", () => {
      const pg = getCurrentPage();
      if (!pg) return;
      pg.bgTransform = { scaleX: 1.08, scaleY: 1.06, shiftX: 0, shiftY: 0 };
      renderVeCurrentPage();
      showToast("Stretched background to fill page edges — fine-tune with sliders anytime!");
    });
    el.veBgResetBtn?.addEventListener("click", () => {
      const pg = getCurrentPage();
      if (!pg) return;
      pg.bgTransform = { scaleX: 1, scaleY: 1, shiftX: 0, shiftY: 0 };
      renderVeCurrentPage();
      showToast("Reset page background to 100% original.");
    });
    el.vePropColor.addEventListener("input", () => {
      const l = getSelectedLayer();
      if (l) {
        l.color = el.vePropColor.value;
        el.vePropColorHex.textContent = l.color.toUpperCase();
        renderVeOverlays();
      }
    });
    el.vePropAlign.addEventListener("change", () => {
      const l = getSelectedLayer();
      if (l) {
        l.align = el.vePropAlign.value;
        renderVeOverlays();
      }
    });
    el.veBoldBtn.addEventListener("click", () => {
      const l = getSelectedLayer();
      if (l) {
        l.bold = !l.bold;
        l.fontWeight = l.bold ? "700" : "400";
        if (el.vePropWeight) el.vePropWeight.value = l.fontWeight;
        el.veBoldBtn.classList.toggle("active", l.bold);
        renderVeOverlays();
      }
    });
    el.veItalicBtn.addEventListener("click", () => {
      const l = getSelectedLayer();
      if (l) {
        l.italic = !l.italic;
        el.veItalicBtn.classList.toggle("active", l.italic);
        renderVeOverlays();
      }
    });

    // Stretch Mode Toggle + Width/Height Stretch Sliders + Reset
    el.veStretchModeBtn?.addEventListener("click", () => {
      ve.stretchHandles = !ve.stretchHandles;
      el.veStretchModeBtn.classList.toggle("active", ve.stretchHandles);
      renderVeOverlays();
      showToast(
        ve.stretchHandles
          ? "↔ Stretch Mode ON: Drag Top/Bottom/Left/Right handles to stretch text!"
          : "Normal Resize Mode active."
      );
    });
    el.vePropScaleX?.addEventListener("input", () => {
      const l = getSelectedLayer();
      if (!l) return;
      const pct = parseInt(el.vePropScaleX.value, 10) || 100;
      l.scaleX = pct / 100;
      if (el.veScaleXVal) el.veScaleXVal.textContent = `${pct}%`;
      renderVeOverlays();
    });
    el.vePropScaleY?.addEventListener("input", () => {
      const l = getSelectedLayer();
      if (!l) return;
      const pct = parseInt(el.vePropScaleY.value, 10) || 100;
      l.scaleY = pct / 100;
      if (el.veScaleYVal) el.veScaleYVal.textContent = `${pct}%`;
      renderVeOverlays();
    });
    el.veResetStretchBtn?.addEventListener("click", () => {
      const l = getSelectedLayer();
      if (!l) return;
      l.scaleX = 1;
      l.scaleY = 1;
      syncVeInspector();
      renderVeOverlays();
    });

    // Document Canvas Zoom In / Zoom Out / Reset Fit
    function applyCanvasZoom(nextZoom) {
      ve.zoom = Math.max(0.5, Math.min(2.2, Number(nextZoom.toFixed(2))));
      if (el.veZoomLabel) el.veZoomLabel.textContent = `${Math.round(ve.zoom * 100)}%`;
      el.veCanvasBoard.style.width = ve.zoom === 1 ? "" : `${Math.round(ve.zoom * 100)}%`;
      el.veBaseCanvas.style.width = ve.zoom === 1 ? "" : "100%";
      renderVeOverlays();
    }
    el.veZoomInBtn?.addEventListener("click", () => applyCanvasZoom(ve.zoom + 0.2));
    el.veZoomOutBtn?.addEventListener("click", () => applyCanvasZoom(ve.zoom - 0.2));
    el.veZoomResetBtn?.addEventListener("click", () => applyCanvasZoom(1));
    el.vePropUseBg.addEventListener("change", () => {
      const l = getSelectedLayer();
      if (l) {
        l.useBg = el.vePropUseBg.checked;
        el.veBgColorRow.style.display = l.useBg ? "flex" : "none";
        renderVeOverlays();
      }
    });
    el.vePropBgColor.addEventListener("input", () => {
      const l = getSelectedLayer();
      if (l) {
        l.bgColor = el.vePropBgColor.value;
        el.vePropBgHex.textContent = l.bgColor.toUpperCase();
        renderVeOverlays();
      }
    });
    el.veAutoMatchBtn.addEventListener("click", () => {
      const pg = getCurrentPage();
      const l = getSelectedLayer();
      if (!pg || !l) return;
      l.bgColor = samplePaperColorFromCanvas(pg.canvas, l.x, l.y, l.w, l.h);
      l.useBg = true;
      syncVeInspector();
      renderVeOverlays();
      showToast(`Auto-matched exact paper color: ${l.bgColor}`);
    });

    el.veAddRowBtn.addEventListener("click", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "table") return;
      pushUndoSnapshot();
      const cols = l.rows[0]?.length || 4;
      const newRow = new Array(cols).fill("");
      newRow[0] = String(l.rows.length);
      l.rows.push(newRow);
      l.h = Math.min(0.6, l.h + 0.036);
      renderVeOverlays();
    });
    el.veRemRowBtn.addEventListener("click", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "table" || l.rows.length <= 2) return;
      pushUndoSnapshot();
      l.rows.pop();
      l.h = Math.max(0.06, l.h - 0.036);
      renderVeOverlays();
    });
    el.veAddColBtn.addEventListener("click", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "table" || (l.rows[0]?.length || 0) >= 8) return;
      pushUndoSnapshot();
      l.rows.forEach((r, idx) => r.push(idx === 0 ? "Column" : ""));
      renderVeOverlays();
    });
    el.veRemColBtn.addEventListener("click", () => {
      const l = getSelectedLayer();
      if (!l || l.kind !== "table" || (l.rows[0]?.length || 0) <= 2) return;
      pushUndoSnapshot();
      l.rows.forEach((r) => r.pop());
      renderVeOverlays();
    });

    el.veDuplicateBtn.addEventListener("click", duplicateSelectedLayer);
    el.veDeleteLayerBtn.addEventListener("click", () => {
      if (ve.selectedId) deleteLayerById(ve.selectedId);
    });

    // Keyboard shortcuts: Ctrl+Z Undo, Delete layer, Arrow-Key Fine Nudge!
    document.addEventListener("keydown", (e) => {
      if (activeSuite !== "visual-editor" || el.veWorkspace.hidden) return;
      const inInput =
        ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName) ||
        document.activeElement?.isContentEditable;
      if (inInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undoLastAction();
      } else if ((e.key === "Delete" || e.key === "Backspace") && ve.selectedId) {
        e.preventDefault();
        deleteLayerById(ve.selectedId);
      } else if (ve.selectedId && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        const l = getSelectedLayer();
        if (!l) return;
        e.preventDefault();
        const step = e.shiftKey ? 0.015 : 0.003;
        if (e.key === "ArrowUp") l.y = Math.max(0, l.y - step);
        if (e.key === "ArrowDown") l.y = Math.min(1 - l.h, l.y + step);
        if (e.key === "ArrowLeft") l.x = Math.max(0, l.x - step);
        if (e.key === "ArrowRight") l.x = Math.min(1 - l.w, l.x + step);
        renderVeOverlays();
      }
    });
  }

  /* --------------------------------------------------------------------------
     SUITE INIT
     -------------------------------------------------------------------------- */
  function switchSuite(suite) {
    activeSuite = suite;
    el.suiteTabs.forEach((t) => {
      const match = t.getAttribute("data-suite") === suite;
      t.classList.toggle("active", match);
      t.setAttribute("aria-selected", String(match));
    });
    el.suitePanels.forEach((p) => {
      p.hidden = p.getAttribute("data-panel") !== suite;
    });
  }

  function bindAll() {
    el.suiteTabs.forEach((t) => t.addEventListener("click", () => switchSuite(t.getAttribute("data-suite"))));

    bindDropzone(el.veDropzone, el.veFileInput, handleVisualEditorUpload);
    bindDropzone(el.p2wDropzone, el.p2wFileInput, handleDirectPdfToWord);
    bindDropzone(el.imgPdfDrop, el.imgPdfInput, handleAddImagesToPdf);
    bindDropzone(el.pdfImgDrop, el.pdfImgInput, handlePdfToImages);
    bindDropzone(el.mergePdfDrop, el.mergePdfInput, handleAddMergePdfs);

    el.p2wDownloadBtn?.addEventListener("click", () => {
      if (lastP2wBlob) downloadBlob(lastP2wBlob, lastP2wName);
    });

    // Extract Full Background / Letterhead Image Button
    el.veCopyBgBtn?.addEventListener("click", () => {
      const pg = getCurrentPage();
      if (!pg) return;
      extractRegionToModal(pg, 0, 0, 1, 1, `Original Full Page ${ve.pageIdx + 1} Background`, false);
    });

    // Asset Extraction Modal Events
    el.assetRemoveBgToggle?.addEventListener("change", renderAssetPreview);
    el.assetModalClose?.addEventListener("click", closeAssetModal);
    el.assetModal?.addEventListener("click", (e) => {
      if (e.target === el.assetModal) closeAssetModal();
    });
    el.assetDownloadBtn?.addEventListener("click", () => {
      el.assetPreviewCanvas.toBlob((blob) => {
        if (!blob) return;
        const suffix = el.assetRemoveBgToggle.checked ? "_transparent.png" : "_extracted.png";
        downloadBlob(blob, `${ve.baseName}${suffix}`);
        showToast("Downloaded HD extracted asset!");
      }, "image/png");
    });
    el.assetCopyBtn?.addEventListener("click", async () => {
      try {
        const blob = await new Promise((res) => el.assetPreviewCanvas.toBlob(res, "image/png"));
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        showToast("Copied HD asset image to clipboard!");
      } catch (_) {
        showToast("Clipboard image copy not supported here — use Download HD PNG.");
      }
    });
    el.assetInsertStampBtn?.addEventListener("click", () => {
      const pg = getCurrentPage();
      if (!pg) return;
      const dataUrl = el.assetPreviewCanvas.toDataURL("image/png");
      const img = new Image();
      img.onload = () => {
        pushUndoSnapshot();
        const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
        const w = 0.22;
        const h = Math.min(0.45, w * aspect * (pg.width / pg.height));
        const layer = {
          id: seqId++,
          kind: "stamp",
          x: 0.38,
          y: 0.35,
          w,
          h,
          img,
          dataUrl,
          useBg: false,
        };
        pg.layers.push(layer);
        ve.selectedId = layer.id;
        closeAssetModal();
        setVeTool("select");
        renderVeCurrentPage();
        showToast("Inserted extracted logo/stamp as a movable layer!");
      };
      img.src = dataUrl;
    });

    document.addEventListener("paste", (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      const imgs = [];
      for (const it of items) {
        if (it.type && it.type.startsWith("image/")) {
          const f = it.getAsFile();
          if (f) imgs.push(f);
        }
      }
      if (!imgs.length) return;
      if (activeSuite === "visual-editor") handleVisualEditorUpload(imgs);
      else if (activeSuite === "img-to-pdf") handleAddImagesToPdf(imgs);
    });

    bindVisualEditorInteractions();

    el.buildImgPdfBtn.addEventListener("click", buildImagesPdf);
    el.clearImgPdfBtn.addEventListener("click", () => {
      imgPdfQueue.forEach((i) => URL.revokeObjectURL(i.url));
      imgPdfQueue.length = 0;
      renderImgPdfQueue();
    });

    el.downloadAllPdfImgsBtn.addEventListener("click", async () => {
      if (!pdfImgPages.length) return;
      const zip = await window.DocEngines.createZipBlob(
        pdfImgPages.map((p) => ({ name: p.name, data: p.blob }))
      );
      downloadBlob(zip, `pdf_pages_${pdfImgPages.length}_images.zip`);
      showToast(`Downloaded ${pdfImgPages.length} pages as .ZIP!`);
    });

    el.runMergePdfBtn.addEventListener("click", runMergePdfs);
    el.clearMergePdfBtn.addEventListener("click", () => {
      mergePdfQueue.length = 0;
      renderMergePdfQueue();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateBrandAndTheme();
    bindAll();
  });
})();

/**
 * ============================================================================
 * FREE INSTANT BUSINESS INVOICE GENERATOR — BY RAJAB ALI
 * 100% Client-Side, Multi-Currency, Live A4 Preview, Auto-Save, PDF Print
 * ============================================================================
 */

(function () {
  "use strict";

  const THEME_KEY = "rajab_portfolio_theme";
  const DRAFT_KEY = "rajab_invoice_studio_draft_v1";

  const CURRENCIES = {
    PKR: { symbol: "Rs. ", code: "PKR" },
    AED: { symbol: "AED ", code: "AED" },
    USD: { symbol: "$", code: "USD" },
    GBP: { symbol: "£", code: "GBP" },
    EUR: { symbol: "€", code: "EUR" },
    SAR: { symbol: "SAR ", code: "SAR" },
  };

  function todayISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split("T")[0];
  }

  function defaultSampleState() {
    const cfg = window.SITE_CONFIG || {};
    const brandName = cfg.brand?.name || "Rajab Ali";
    const contactPhone = cfg.contact?.whatsappDisplay || "+92 333 6021081";
    const contactEmail = cfg.contact?.email || "rehankhan14082005@gmail.com";

    return {
      docType: "INVOICE",
      invStatus: "UNPAID",
      invNumber: `INV-${new Date().getFullYear()}-001`,
      issueDate: todayISO(0),
      dueDate: todayISO(14),
      currency: "PKR",
      accentColor: "#0EA5E9",
      logoDataUrl: "",
      fromName: `${brandName} Software Studio`,
      fromTaxId: "Full-Stack Web ERPs & Desktop Software",
      fromPhone: contactPhone,
      fromEmail: contactEmail,
      fromAddress: "Pakistan · Serving Global & Gulf Clients",
      toName: "Al-Noor Technical Services LLC",
      toContact: "accounts@alnoor-tech.ae",
      toAddress: "Business Bay, Dubai, UAE",
      items: [
        { desc: "WorkForce Pro ERP Setup & Cloud Configuration", qty: 1, rate: 145000 },
        { desc: "Custom Payroll & Emirates ID Expiry Alert Module", qty: 1, rate: 35000 },
        { desc: "Staff Training & 30-Day Priority Support", qty: 1, rate: 15000 },
      ],
      taxRate: 0,
      taxLabel: "Tax / VAT",
      discountType: "fixed",
      discountValue: 5000,
      extraFee: 0,
      amountPaid: 50000,
      signatoryName: brandName,
      paymentNotes:
        `Bank: Meezan Bank / SadaPay / Nayapay\nAccount Title: ${brandName}\nThank you for your business! Please share payment receipt on WhatsApp.`,
      showCredit: true,
    };
  }

  function blankState() {
    return {
      docType: "INVOICE",
      invStatus: "UNPAID",
      invNumber: `INV-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 899))}`,
      issueDate: todayISO(0),
      dueDate: todayISO(7),
      currency: "PKR",
      accentColor: "#0EA5E9",
      logoDataUrl: "",
      fromName: "",
      fromTaxId: "",
      fromPhone: "",
      fromEmail: "",
      fromAddress: "",
      toName: "",
      toContact: "",
      toAddress: "",
      items: [{ desc: "", qty: 1, rate: 0 }],
      taxRate: 0,
      taxLabel: "Tax / VAT",
      discountType: "percent",
      discountValue: 0,
      extraFee: 0,
      amountPaid: 0,
      signatoryName: "",
      paymentNotes: "",
      showCredit: true,
    };
  }

  let state = defaultSampleState();

  /* --------------------------------------------------------------------------
     HELPERS
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
  }

  function formatMoney(amount) {
    const cur = CURRENCIES[state.currency] || CURRENCIES.PKR;
    const num = Number.isFinite(amount) ? amount : 0;
    return (
      cur.symbol +
      num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  function formatDateDisplay(iso) {
    if (!iso) return "—";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const m = months[parseInt(parts[1], 10) - 1] || parts[1];
    return `${parts[2]} ${m} ${parts[0]}`;
  }

  function computeTotals() {
    const subtotal = state.items.reduce((sum, item) => {
      const q = Math.max(0, parseFloat(item.qty) || 0);
      const r = Math.max(0, parseFloat(item.rate) || 0);
      return sum + q * r;
    }, 0);

    const rawDisc = Math.max(0, parseFloat(state.discountValue) || 0);
    let discountAmt = state.discountType === "percent" ? subtotal * (Math.min(100, rawDisc) / 100) : rawDisc;
    discountAmt = Math.min(subtotal, discountAmt);

    const afterDiscount = Math.max(0, subtotal - discountAmt);
    const taxPct = Math.max(0, Math.min(100, parseFloat(state.taxRate) || 0));
    const taxAmt = afterDiscount * (taxPct / 100);
    const extraFee = Math.max(0, parseFloat(state.extraFee) || 0);
    const grandTotal = afterDiscount + taxAmt + extraFee;
    const paid = Math.max(0, parseFloat(state.amountPaid) || 0);
    const balance = Math.max(0, grandTotal - paid);

    return { subtotal, discountAmt, taxPct, taxAmt, extraFee, grandTotal, paid, balance };
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
      const badge = document.getElementById("autosaveStatus");
      if (badge) badge.textContent = "Auto-Saved";
    } catch (_) {
      // Ignore quota errors if huge logo was uploaded
    }
  }

  function loadSavedDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        state = Object.assign(defaultSampleState(), parsed);
        if (!state.items.length) state.items = [{ desc: "", qty: 1, rate: 0 }];
        return true;
      }
    } catch (_) {}
    return false;
  }

  /* --------------------------------------------------------------------------
     THEME TOGGLE
     -------------------------------------------------------------------------- */
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    document.documentElement.setAttribute("data-theme", saved);

    document.getElementById("themeToggle")?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      showToast(next === "dark" ? "VIP Dark Mode Enabled" : "Clean Light Mode Enabled");
    });
  }

  /* --------------------------------------------------------------------------
     SYNC EDITOR INPUTS <-> STATE
     -------------------------------------------------------------------------- */
  const FIELD_MAP = [
    ["docType", "docType"],
    ["invStatus", "invStatus"],
    ["invNumber", "invNumber"],
    ["issueDate", "issueDate"],
    ["dueDate", "dueDate"],
    ["currencySelect", "currency"],
    ["fromName", "fromName"],
    ["fromTaxId", "fromTaxId"],
    ["fromPhone", "fromPhone"],
    ["fromEmail", "fromEmail"],
    ["fromAddress", "fromAddress"],
    ["toName", "toName"],
    ["toContact", "toContact"],
    ["toAddress", "toAddress"],
    ["taxRate", "taxRate"],
    ["taxLabel", "taxLabel"],
    ["discountType", "discountType"],
    ["discountValue", "discountValue"],
    ["extraFee", "extraFee"],
    ["amountPaid", "amountPaid"],
    ["signatoryName", "signatoryName"],
    ["paymentNotes", "paymentNotes"],
  ];

  function populateEditorFromState() {
    FIELD_MAP.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.value = state[key] ?? "";
    });

    const creditToggle = document.getElementById("showCreditToggle");
    if (creditToggle) creditToggle.checked = Boolean(state.showCredit);

    document.querySelectorAll("#colorSwatches .swatch").forEach((sw) => {
      sw.classList.toggle("active", sw.getAttribute("data-color") === state.accentColor);
    });

    const removeLogoBtn = document.getElementById("removeLogoBtn");
    if (removeLogoBtn) {
      removeLogoBtn.style.display = state.logoDataUrl ? "inline-flex" : "none";
    }

    renderItemsEditor();
  }

  function renderItemsEditor() {
    const container = document.getElementById("itemsEditorList");
    if (!container) return;
    container.innerHTML = "";

    state.items.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "item-editor-row";

      const lineTotal = (parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0);

      row.innerHTML = `
        <div class="item-row-top">
          <span class="item-index-badge">${idx + 1}</span>
          <input type="text" class="item-desc-input" placeholder="Item or service description..." />
        </div>
        <div class="item-row-bottom">
          <div class="item-mini-field">
            <label>Qty</label>
            <input type="number" class="item-qty-input" min="0" step="1" />
          </div>
          <div class="item-mini-field">
            <label>Unit Price</label>
            <input type="number" class="item-rate-input" min="0" step="0.01" />
          </div>
          <div class="item-line-total">${formatMoney(lineTotal)}</div>
          <button type="button" class="item-del-btn" title="Remove item">✕</button>
        </div>
      `;

      const descInput = row.querySelector(".item-desc-input");
      const qtyInput = row.querySelector(".item-qty-input");
      const rateInput = row.querySelector(".item-rate-input");
      const lineTotalEl = row.querySelector(".item-line-total");
      const delBtn = row.querySelector(".item-del-btn");

      descInput.value = item.desc;
      qtyInput.value = item.qty;
      rateInput.value = item.rate;

      descInput.addEventListener("input", (e) => {
        state.items[idx].desc = e.target.value;
        renderPreview();
        saveDraft();
      });

      const updateNumbers = () => {
        state.items[idx].qty = parseFloat(qtyInput.value) || 0;
        state.items[idx].rate = parseFloat(rateInput.value) || 0;
        lineTotalEl.textContent = formatMoney(state.items[idx].qty * state.items[idx].rate);
        renderPreview();
        saveDraft();
      };

      qtyInput.addEventListener("input", updateNumbers);
      rateInput.addEventListener("input", updateNumbers);

      delBtn.addEventListener("click", () => {
        if (state.items.length === 1) {
          state.items[0] = { desc: "", qty: 1, rate: 0 };
        } else {
          state.items.splice(idx, 1);
        }
        renderItemsEditor();
        renderPreview();
        saveDraft();
      });

      container.appendChild(row);
    });
  }

  /* --------------------------------------------------------------------------
     LIVE A4 PREVIEW RENDERER
     -------------------------------------------------------------------------- */
  function renderPreview() {
    const paper = document.getElementById("invoicePaper");
    if (paper) paper.style.setProperty("--inv-accent", state.accentColor || "#0EA5E9");

    // Logo
    const pvLogo = document.getElementById("pvLogo");
    if (pvLogo) {
      if (state.logoDataUrl) {
        pvLogo.src = state.logoDataUrl;
        pvLogo.style.display = "block";
      } else {
        pvLogo.style.display = "none";
      }
    }

    // Header
    document.getElementById("pvFromName").textContent = state.fromName || "Your Business Name";
    const taglineEl = document.getElementById("pvFromTaxId");
    taglineEl.textContent = state.fromTaxId || "";
    taglineEl.style.display = state.fromTaxId ? "block" : "none";

    const fromLines = [state.fromAddress, state.fromPhone, state.fromEmail].filter(Boolean).join("\n");
    document.getElementById("pvFromDetails").textContent = fromLines;

    document.getElementById("pvDocType").textContent = state.docType || "INVOICE";
    const statusEl = document.getElementById("pvStatus");
    if (state.invStatus === "NONE") {
      statusEl.style.display = "none";
    } else {
      statusEl.style.display = "inline-block";
      statusEl.textContent = state.invStatus === "PARTIAL" ? "PARTIALLY PAID" : state.invStatus;
      statusEl.className = `paper-status-badge status-${state.invStatus}`;
    }

    document.getElementById("pvNumber").textContent = state.invNumber || "INV-001";
    document.getElementById("pvIssueDate").textContent = formatDateDisplay(state.issueDate);
    document.getElementById("pvDueDate").textContent = formatDateDisplay(state.dueDate);

    // Client
    document.getElementById("pvToName").textContent = state.toName || "Client / Company Name";
    const toLines = [state.toAddress, state.toContact].filter(Boolean).join("\n");
    document.getElementById("pvToDetails").textContent = toLines;

    // Items Table
    const tbody = document.getElementById("pvItemsBody");
    tbody.innerHTML = "";
    state.items.forEach((item, i) => {
      const q = Math.max(0, parseFloat(item.qty) || 0);
      const r = Math.max(0, parseFloat(item.rate) || 0);
      const amt = q * r;

      const tr = document.createElement("tr");
      const tdIdx = document.createElement("td");
      tdIdx.textContent = String(i + 1).padStart(2, "0");

      const tdDesc = document.createElement("td");
      tdDesc.textContent = item.desc || "Service / Product Item";

      const tdQty = document.createElement("td");
      tdQty.className = "col-qty";
      tdQty.textContent = String(q);

      const tdRate = document.createElement("td");
      tdRate.className = "col-rate";
      tdRate.textContent = formatMoney(r);

      const tdAmt = document.createElement("td");
      tdAmt.className = "col-amt";
      tdAmt.textContent = formatMoney(amt);

      tr.append(tdIdx, tdDesc, tdQty, tdRate, tdAmt);
      tbody.appendChild(tr);
    });

    // Totals
    const totals = computeTotals();
    document.getElementById("pvSubtotal").textContent = formatMoney(totals.subtotal);

    const discRow = document.getElementById("pvDiscountRow");
    if (totals.discountAmt > 0) {
      discRow.style.display = "flex";
      document.getElementById("pvDiscountLabel").textContent =
        state.discountType === "percent" ? `Discount (${state.discountValue}%)` : "Discount";
      document.getElementById("pvDiscount").textContent = `-${formatMoney(totals.discountAmt)}`;
    } else {
      discRow.style.display = "none";
    }

    const taxRow = document.getElementById("pvTaxRow");
    if (totals.taxAmt > 0) {
      taxRow.style.display = "flex";
      document.getElementById("pvTaxLabel").textContent = `${state.taxLabel || "Tax"} (${totals.taxPct}%)`;
      document.getElementById("pvTax").textContent = formatMoney(totals.taxAmt);
    } else {
      taxRow.style.display = "none";
    }

    const extraRow = document.getElementById("pvExtraRow");
    if (totals.extraFee > 0) {
      extraRow.style.display = "flex";
      document.getElementById("pvExtra").textContent = formatMoney(totals.extraFee);
    } else {
      extraRow.style.display = "none";
    }

    document.getElementById("pvGrandTotal").textContent = formatMoney(totals.grandTotal);

    const paidRow = document.getElementById("pvPaidRow");
    const balRow = document.getElementById("pvBalanceRow");
    if (totals.paid > 0) {
      paidRow.style.display = "flex";
      balRow.style.display = "flex";
      document.getElementById("pvPaid").textContent = `-${formatMoney(totals.paid)}`;
      document.getElementById("pvBalance").textContent = formatMoney(totals.balance);
    } else {
      paidRow.style.display = "none";
      balRow.style.display = "none";
    }

    // Notes, Signatory & Credit
    const notesText = document.getElementById("pvNotes");
    notesText.textContent = state.paymentNotes || "Thank you for your business.";

    const signWrap = document.getElementById("pvSignWrap");
    if (state.signatoryName) {
      signWrap.style.visibility = "visible";
      document.getElementById("pvSignName").textContent = state.signatoryName;
    } else {
      signWrap.style.visibility = "hidden";
    }

    const creditEl = document.getElementById("pvCredit");
    creditEl.style.display = state.showCredit ? "block" : "none";
  }

  /* --------------------------------------------------------------------------
     BIND CONTROLS & ACTIONS
     -------------------------------------------------------------------------- */
  function bindEvents() {
    FIELD_MAP.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, () => {
        state[key] = el.value;
        if (key === "currency") {
          renderItemsEditor(); // refresh item totals currency symbol
        }
        renderPreview();
        saveDraft();
      });
    });

    document.getElementById("showCreditToggle")?.addEventListener("change", (e) => {
      state.showCredit = e.target.checked;
      renderPreview();
      saveDraft();
    });

    // Swatches
    document.querySelectorAll("#colorSwatches .swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        state.accentColor = sw.getAttribute("data-color");
        document.querySelectorAll("#colorSwatches .swatch").forEach((s) => s.classList.toggle("active", s === sw));
        renderPreview();
        saveDraft();
      });
    });

    // Regenerate Invoice Number
    document.getElementById("regenNumberBtn")?.addEventListener("click", () => {
      const rand = String(Math.floor(100 + Math.random() * 900));
      state.invNumber = `INV-${new Date().getFullYear()}-${rand}`;
      document.getElementById("invNumber").value = state.invNumber;
      renderPreview();
      saveDraft();
    });

    // Logo Upload
    document.getElementById("logoUpload")?.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        showToast("Please select a logo smaller than 2 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.logoDataUrl = String(reader.result || "");
        document.getElementById("removeLogoBtn").style.display = "inline-flex";
        renderPreview();
        saveDraft();
        showToast("Business logo uploaded!");
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("removeLogoBtn")?.addEventListener("click", () => {
      state.logoDataUrl = "";
      document.getElementById("logoUpload").value = "";
      document.getElementById("removeLogoBtn").style.display = "none";
      renderPreview();
      saveDraft();
      showToast("Logo removed.");
    });

    // Add Item
    document.getElementById("addItemBtn")?.addEventListener("click", () => {
      state.items.push({ desc: "", qty: 1, rate: 0 });
      renderItemsEditor();
      renderPreview();
      saveDraft();
    });

    // Clean PDF Print
    function triggerPrint() {
      const originalTitle = document.title;
      const safeName = `${state.invNumber || "Invoice"} - ${state.toName || "Client"}`.replace(/[\\/:*?"<>|]/g, "");
      document.title = safeName;
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 600);
    }

    document.getElementById("topPrintBtn")?.addEventListener("click", triggerPrint);
    document.getElementById("mainPrintBtn")?.addEventListener("click", triggerPrint);

    // Load Sample
    document.getElementById("loadSampleBtn")?.addEventListener("click", () => {
      state = defaultSampleState();
      populateEditorFromState();
      renderPreview();
      saveDraft();
      showToast("Sample invoice loaded!");
    });

    // Reset Blank
    document.getElementById("resetFormBtn")?.addEventListener("click", () => {
      state = blankState();
      populateEditorFromState();
      renderPreview();
      saveDraft();
      showToast("Invoice cleared for fresh entry.");
    });

    // Export JSON
    document.getElementById("exportJsonBtn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${state.invNumber || "invoice"}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Invoice JSON backup downloaded!");
    });

    // Import JSON
    document.getElementById("importJsonInput")?.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (!parsed || !Array.isArray(parsed.items)) throw new Error("Invalid format");
          state = Object.assign(blankState(), parsed);
          populateEditorFromState();
          renderPreview();
          saveDraft();
          showToast("Invoice JSON imported successfully!");
        } catch (_) {
          showToast("Invalid invoice JSON file.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // WhatsApp Summary Share
    document.getElementById("shareWhatsappBtn")?.addEventListener("click", async () => {
      const totals = computeTotals();
      const lines = [
        `*${state.docType || "INVOICE"} — ${state.invNumber}*`,
        `From: ${state.fromName || "—"}`,
        `Bill To: ${state.toName || "—"}`,
        `Date: ${formatDateDisplay(state.issueDate)} | Due: ${formatDateDisplay(state.dueDate)}`,
        ``,
        ...state.items.map(
          (it, idx) =>
            `${idx + 1}. ${it.desc || "Item"} (${it.qty} × ${formatMoney(it.rate)}) = ${formatMoney(
              (parseFloat(it.qty) || 0) * (parseFloat(it.rate) || 0)
            )}`
        ),
        ``,
        `Subtotal: ${formatMoney(totals.subtotal)}`,
        totals.discountAmt > 0 ? `Discount: -${formatMoney(totals.discountAmt)}` : null,
        totals.taxAmt > 0 ? `${state.taxLabel || "Tax"} (${totals.taxPct}%): ${formatMoney(totals.taxAmt)}` : null,
        `*Grand Total: ${formatMoney(totals.grandTotal)}*`,
        totals.paid > 0 ? `Paid: ${formatMoney(totals.paid)} | *Balance Due: ${formatMoney(totals.balance)}*` : null,
      ].filter(Boolean);

      const text = lines.join("\n");
      try {
        await navigator.clipboard.writeText(text);
        showToast("Summary copied! Opening WhatsApp...");
      } catch (_) {}

      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    loadSavedDraft();
    populateEditorFromState();
    renderPreview();
    bindEvents();
  });
})();

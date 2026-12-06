/**
 * ============================================================================
 * RAJAB ALI — ZERO-DEPENDENCY PURE-JS DOCUMENT ENGINES
 * 1. Pure-JS .ZIP Store Archive Builder (CRC32)
 * 2. Pure-JS Real Microsoft Word (.DOCX / OOXML) Generator with Editable Header
 * 3. Pure-JS PDF 1.4 Multi-Page Image-to-PDF Builder (A4 / Letter / Fit)
 * ============================================================================
 */

(function (global) {
  "use strict";

  const textEncoder = new TextEncoder();

  /* --------------------------------------------------------------------------
     1. PURE-JS CRC32 & .ZIP ARCHIVE BUILDER
     -------------------------------------------------------------------------- */
  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function toUint8Array(data) {
    if (data instanceof Uint8Array) return data;
    if (typeof data === "string") return textEncoder.encode(data);
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    throw new Error("Unsupported ZIP entry data type.");
  }

  /**
   * entries: Array<{ name: string, data: Uint8Array | string | Blob }>
   * mimeType: optional output Blob MIME type
   */
  async function createZipBlob(entries, mimeType) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = textEncoder.encode(entry.name);
      const dataBytes =
        typeof Blob !== "undefined" && entry.data instanceof Blob
          ? new Uint8Array(await entry.data.arrayBuffer())
          : toUint8Array(entry.data);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true); // Store
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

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

    const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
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

    return new Blob([...localParts, ...centralParts, eocd], {
      type: mimeType || "application/zip",
    });
  }

  /* --------------------------------------------------------------------------
     2. PURE-JS REAL MICROSOFT WORD (.DOCX / OOXML) GENERATOR
     Supports: Real Editable Word Header (header1.xml), Footer, Headings (H1/H2),
               Styled Paragraphs, Bold/Italic Runs, Bullet Lists & Page Breaks!
     -------------------------------------------------------------------------- */
  function escapeXml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function buildRunXml(text, opts) {
    const rPr = [];
    if (opts?.bold) rPr.push("<w:b/>");
    if (opts?.italic) rPr.push("<w:i/>");
    if (opts?.underline) rPr.push('<w:u w:val="single"/>');
    if (opts?.color) rPr.push(`<w:color w:val="${opts.color.replace("#", "")}"/>`);
    if (opts?.sizeHalfPt) {
      rPr.push(`<w:sz w:val="${opts.sizeHalfPt}"/><w:szCs w:val="${opts.sizeHalfPt}"/>`);
    }
    const rPrXml = rPr.length ? `<w:rPr>${rPr.join("")}</w:rPr>` : "";
    return `<w:r>${rPrXml}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
  }

  function buildParagraphXml(block) {
    if (block.type === "pageBreak") {
      return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    }

    const pPr = [];
    if (block.type === "h1") {
      pPr.push('<w:pStyle w:val="Heading1"/>');
      pPr.push('<w:spacing w:before="240" w:after="120"/>');
    } else if (block.type === "h2") {
      pPr.push('<w:pStyle w:val="Heading2"/>');
      pPr.push('<w:spacing w:before="180" w:after="90"/>');
    } else if (block.type === "li") {
      pPr.push('<w:ind w:left="480" w:hanging="240"/>');
      pPr.push('<w:spacing w:after="80" w:line="276" w:lineRule="auto"/>');
    } else {
      pPr.push('<w:spacing w:after="120" w:line="276" w:lineRule="auto"/>');
    }

    if (block.align && ["center", "right", "both", "left"].includes(block.align)) {
      pPr.push(`<w:jc w:val="${block.align}"/>`);
    }

    const pPrXml = `<w:pPr>${pPr.join("")}</w:pPr>`;
    const runs = [];

    if (block.type === "li") {
      runs.push(buildRunXml("•  ", { bold: true }));
    }

    if (Array.isArray(block.runs) && block.runs.length) {
      block.runs.forEach((r) => {
        if (r.text) runs.push(buildRunXml(r.text, r));
      });
    } else {
      const styleOpts =
        block.type === "h1"
          ? { bold: true, sizeHalfPt: 34, color: "0F172A" }
          : block.type === "h2"
          ? { bold: true, sizeHalfPt: 26, color: "1E3A8A" }
          : { sizeHalfPt: 22 };
      runs.push(buildRunXml(block.text || "", styleOpts));
    }

    return `<w:p>${pPrXml}${runs.join("")}</w:p>`;
  }

  /**
   * options: {
   *   headerText?: string,
   *   footerText?: string,
   *   blocks: Array<{ type: 'h1'|'h2'|'p'|'li'|'pageBreak'|'image', text?: string, align?: string, runs?: Array, jpegBytes?: Uint8Array, widthPx?: number, heightPx?: number }>
   * }
   */
  async function createDocxBlob(options) {
    const headerText = (options.headerText || "").trim();
    const footerText = (options.footerText || "").trim();
    const blocks =
      Array.isArray(options.blocks) && options.blocks.length
        ? options.blocks
        : [{ type: "p", text: "" }];

    const mediaEntries = [];
    const docRels = [
      '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
    ];
    let imgSeq = 0;

    function buildImageParagraphXml(block) {
      imgSeq++;
      const rId = `rIdImg${imgSeq}`;
      const mediaPath = `word/media/image${imgSeq}.jpg`;
      mediaEntries.push({ name: mediaPath, data: block.jpegBytes });
      docRels.push(
        `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${imgSeq}.jpg"/>`
      );

      // Fit cleanly within A4 content area (approx 6.27in x 9.6in in EMUs; 1in = 914400 EMU)
      const maxCx = 5943600; // ~6.5 in
      const maxCy = 8686800; // ~9.5 in
      const wPx = Math.max(1, block.widthPx || 800);
      const hPx = Math.max(1, block.heightPx || 1100);
      const aspect = hPx / wPx;
      let cx = maxCx;
      let cy = Math.round(cx * aspect);
      if (cy > maxCy) {
        cy = maxCy;
        cx = Math.round(cy / aspect);
      }

      return (
        `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0"/></w:pPr>` +
        `<w:r><w:drawing>` +
        `<wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">` +
        `<wp:extent cx="${cx}" cy="${cy}"/>` +
        `<wp:docPr id="${imgSeq}" name="PageImage${imgSeq}"/>` +
        `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
        `<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
        `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
        `<pic:nvPicPr><pic:cNvPr id="${imgSeq}" name="image${imgSeq}.jpg"/><pic:cNvPicPr/></pic:nvPicPr>` +
        `<pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
        `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
        `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
        `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
      );
    }

    const bodyXml = blocks
      .map((blk) => (blk.type === "image" && blk.jpegBytes ? buildImageParagraphXml(blk) : buildParagraphXml(blk)))
      .join("");

    const sectPrRefs = [];
    if (headerText) sectPrRefs.push('<w:headerReference w:type="default" r:id="rIdHeader1"/>');
    if (footerText) sectPrRefs.push('<w:footerReference w:type="default" r:id="rIdFooter1"/>');

    const hasImages = mediaEntries.length > 0;
    const marginTwips = hasImages ? 720 : 1440; // Clean 0.5in margin for image-layout pages, 1in for text docs

    const documentXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ` +
      `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<w:body>${bodyXml}` +
      `<w:sectPr>${sectPrRefs.join("")}` +
      `<w:pgSz w:w="11906" w:h="16838"/>` +
      `<w:pgMar w:top="${marginTwips}" w:right="${marginTwips}" w:bottom="${marginTwips}" w:left="${marginTwips}" w:header="720" w:footer="720" w:gutter="0"/>` +
      `</w:sectPr></w:body></w:document>`;

    const stylesXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
      `<w:docDefaults><w:rPrDefault><w:rPr>` +
      `<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>` +
      `<w:sz w:val="22"/><w:szCs w:val="22"/>` +
      `</w:rPr></w:rPrDefault></w:docDefaults>` +
      `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>` +
      `<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/>` +
      `<w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="34"/><w:szCs w:val="34"/></w:rPr></w:style>` +
      `<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/>` +
      `<w:rPr><w:b/><w:color w:val="1E3A8A"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>` +
      `</w:styles>`;

    const contentTypeOverrides = [
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>',
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>',
    ];

    const entries = [
      {
        name: "_rels/.rels",
        data:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
          `</Relationships>`,
      },
      { name: "word/document.xml", data: documentXml },
      { name: "word/styles.xml", data: stylesXml },
      ...mediaEntries,
    ];

    if (headerText) {
      contentTypeOverrides.push(
        '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
      );
      docRels.push(
        '<Relationship Id="rIdHeader1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>'
      );
      entries.push({
        name: "word/header1.xml",
        data:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
          `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="CBD5E1"/></w:pBdr><w:jc w:val="right"/></w:pPr>` +
          buildRunXml(headerText, { bold: true, sizeHalfPt: 19, color: "334155" }) +
          `</w:p></w:hdr>`,
      });
    }

    if (footerText) {
      contentTypeOverrides.push(
        '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
      );
      docRels.push(
        '<Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'
      );
      entries.push({
        name: "word/footer1.xml",
        data:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
          `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>` +
          buildRunXml(footerText, { sizeHalfPt: 18, color: "64748B" }) +
          `</w:p></w:ftr>`,
      });
    }

    entries.push({
      name: "word/_rels/document.xml.rels",
      data:
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        docRels.join("") +
        `</Relationships>`,
    });

    entries.unshift({
      name: "[Content_Types].xml",
      data:
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        (hasImages ? `<Default Extension="jpg" ContentType="image/jpeg"/>` : "") +
        contentTypeOverrides.join("") +
        `</Types>`,
    });

    return createZipBlob(
      entries,
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
  }

  /* --------------------------------------------------------------------------
     2B. LAYERED LETTERHEAD EDITABLE .DOCX GENERATOR (PRO ARCHITECTURE!)
     Places each page's clean letterhead background (Logo, Arabic Header, Cream
     Paper, Borders, Stamp, Footer) anchored BEHIND text (behindDoc="1"), and
     places every detected/edited text line as a real clickable, editable MS
     Word text box (<v:shape><v:textbox><w:txbxContent>) at its exact (x,y,w,h)!
     -------------------------------------------------------------------------- */
  function mapCssFontToWordFont(cssFont) {
    const f = String(cssFont || "");
    if (/times|georgia|serif/i.test(f)) return "Times New Roman";
    if (/courier|mono/i.test(f)) return "Courier New";
    if (/arial|helvetica/i.test(f)) return "Arial";
    return "Calibri";
  }

  /**
   * pages: Array<{
   *   bgJpegBytes: Uint8Array,
   *   widthPx: number,
   *   heightPx: number,
   *   textBoxes: Array<{
   *     x: number, y: number, w: number, h: number, // normalized 0..1
   *     text: string,
   *     fontFamily?: string,
   *     fontSizePt?: number,
   *     bold?: boolean,
   *     italic?: boolean,
   *     color?: string,
   *     align?: string,
   *     bgColor?: string // optional opaque fill if covering something
   *   }>
   * }>
   */
  async function createLayeredEditableDocxBlob(pages) {
    if (!pages || !pages.length) {
      throw new Error("At least one page is required to build a layered DOCX.");
    }

    // Standard A4 page dimensions: 595.3pt x 841.9pt (7560000 x 10692000 EMU)
    const A4_W_PT = 595.3;
    const A4_H_PT = 841.9;
    const A4_W_EMU = 7560000;
    const A4_H_EMU = 10692000;

    const mediaEntries = [];
    const docRels = [
      '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
    ];

    const bodyParagraphs = [];
    let shapeIdCounter = 100;

    pages.forEach((pg, idx) => {
      const pNum = idx + 1;
      const rId = `rIdBg${pNum}`;
      mediaEntries.push({ name: `word/media/bg_page_${pNum}.jpg`, data: pg.bgJpegBytes });
      docRels.push(
        `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/bg_page_${pNum}.jpg"/>`
      );

      // Fit background preserving aspect ratio cleanly on A4
      const aspect = (pg.heightPx || 1100) / Math.max(1, pg.widthPx || 800);
      let bgW_EMU = A4_W_EMU;
      let bgH_EMU = Math.round(bgW_EMU * aspect);
      let offX_EMU = 0;
      let offY_EMU = 0;
      if (bgH_EMU > A4_H_EMU) {
        bgH_EMU = A4_H_EMU;
        bgW_EMU = Math.round(bgH_EMU / aspect);
        offX_EMU = Math.round((A4_W_EMU - bgW_EMU) / 2);
      } else {
        offY_EMU = Math.round((A4_H_EMU - bgH_EMU) / 2);
      }

      const bgW_PT = bgW_EMU / 12700;
      const bgH_PT = bgH_EMU / 12700;
      const offX_PT = offX_EMU / 12700;
      const offY_PT = offY_EMU / 12700;

      // 1. Anchored Background Image BEHIND document text (behindDoc="1")
      const bgDrawingXml =
        `<w:r><w:drawing>` +
        `<wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="1" ` +
        `behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1" ` +
        `xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">` +
        `<wp:simplePos x="0" y="0"/>` +
        `<wp:positionH relativeFrom="page"><wp:posOffset>${offX_EMU}</wp:posOffset></wp:positionH>` +
        `<wp:positionV relativeFrom="page"><wp:posOffset>${offY_EMU}</wp:posOffset></wp:positionV>` +
        `<wp:extent cx="${bgW_EMU}" cy="${bgH_EMU}"/>` +
        `<wp:effectExtent l="0" t="0" r="0" b="0"/>` +
        `<wp:wrapNone/>` +
        `<wp:docPr id="${pNum}" name="LetterheadBG${pNum}"/>` +
        `<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
        `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
        `<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
        `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
        `<pic:nvPicPr><pic:cNvPr id="${pNum}" name="bg_page_${pNum}.jpg"/><pic:cNvPicPr/></pic:nvPicPr>` +
        `<pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
        `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${bgW_EMU}" cy="${bgH_EMU}"/></a:xfrm>` +
        `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
        `</pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`;

      // 2. Exact-Positioned Transparent Editable MS Word Text Boxes (<w:pict><v:shape>)
      const boxRunsXml = (pg.textBoxes || [])
        .map((tb) => {
          shapeIdCounter++;
          const leftPt = (offX_PT + tb.x * bgW_PT).toFixed(1);
          const topPt = (offY_PT + tb.y * bgH_PT).toFixed(1);
          const widthPt = Math.max(24, tb.w * bgW_PT + 10).toFixed(1);
          const heightPt = Math.max(14, tb.h * bgH_PT + 4).toFixed(1);

          const wordFont = mapCssFontToWordFont(tb.fontFamily);
          const halfPt = Math.max(14, Math.min(72, Math.round((tb.fontSizePt || 10.5) * 2)));
          const colorHex = String(tb.color || "#111111").replace("#", "").toUpperCase();
          const alignVal = ["center", "right", "both", "left"].includes(tb.align) ? tb.align : "left";

          const fillAttr = tb.bgColor
            ? `filled="t" fillcolor="${tb.bgColor}"`
            : `filled="f"`;

          const lines = String(tb.text || "").split(/\r?\n/);
          const innerParas = lines
            .map((ln) => {
              const rPr = [
                `<w:rFonts w:ascii="${wordFont}" w:hAnsi="${wordFont}" w:cs="${wordFont}"/>`,
                tb.bold ? "<w:b/>" : "",
                tb.italic ? "<w:i/>" : "",
                `<w:color w:val="${colorHex}"/>`,
                `<w:sz w:val="${halfPt}"/><w:szCs w:val="${halfPt}"/>`,
              ].join("");
              return (
                `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="${alignVal}"/></w:pPr>` +
                `<w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${escapeXml(ln)}</w:t></w:r></w:p>`
              );
            })
            .join("");

          return (
            `<w:r><w:pict>` +
            `<v:shape id="TextBox${shapeIdCounter}" type="#_x0000_t202" ${fillAttr} stroked="f" ` +
            `style="position:absolute;margin-left:${leftPt}pt;margin-top:${topPt}pt;width:${widthPt}pt;height:${heightPt}pt;z-index:${251659000 + shapeIdCounter};` +
            `mso-position-horizontal-relative:page;mso-position-vertical-relative:page">` +
            `<v:textbox style="mso-fit-shape-to-text:t" inset="1pt,0pt,1pt,0pt">` +
            `<w:txbxContent>${innerParas}</w:txbxContent>` +
            `</v:textbox></v:shape></w:pict></w:r>`
          );
        })
        .join("");

      const breakXml = idx < pages.length - 1 ? '<w:r><w:br w:type="page"/></w:r>' : "";
      bodyParagraphs.push(`<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>${bgDrawingXml}${boxRunsXml}${breakXml}</w:p>`);
    });

    const documentXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ` +
      `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ` +
      `xmlns:v="urn:schemas-microsoft-com:vml" ` +
      `xmlns:o="urn:schemas-microsoft-com:office:office">` +
      `<w:body>${bodyParagraphs.join("")}` +
      `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>` +
      `<w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/>` +
      `</w:sectPr></w:body></w:document>`;

    const stylesXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
      `<w:docDefaults><w:rPrDefault><w:rPr>` +
      `<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>` +
      `<w:sz w:val="22"/><w:szCs w:val="22"/>` +
      `</w:rPr></w:rPrDefault></w:docDefaults>` +
      `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>` +
      `</w:styles>`;

    const entries = [
      {
        name: "[Content_Types].xml",
        data:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
          `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
          `<Default Extension="xml" ContentType="application/xml"/>` +
          `<Default Extension="jpg" ContentType="image/jpeg"/>` +
          `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
          `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
          `</Types>`,
      },
      {
        name: "_rels/.rels",
        data:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
          `</Relationships>`,
      },
      { name: "word/document.xml", data: documentXml },
      { name: "word/styles.xml", data: stylesXml },
      {
        name: "word/_rels/document.xml.rels",
        data:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          docRels.join("") +
          `</Relationships>`,
      },
      ...mediaEntries,
    ];

    return createZipBlob(
      entries,
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
  }

  /* --------------------------------------------------------------------------
     3. PURE-JS PDF 1.4 BUILDER (MULTI-PAGE IMAGES TO PDF — 100% OFFLINE!)
     Each page input: { jpegBytes: Uint8Array, widthPx: number, heightPx: number }
     Options: { pageSize: 'a4'|'letter'|'fit', orientation: 'auto'|'portrait'|'landscape', marginPt: number }
     -------------------------------------------------------------------------- */
  function createPdfFromJpegs(pages, options) {
    if (!pages || !pages.length) {
      throw new Error("At least one image is required to build a PDF.");
    }

    const opts = Object.assign({ pageSize: "a4", orientation: "auto", marginPt: 24 }, options || {});
    const chunks = [];
    const offsets = [0]; // Object 0 is free
    let byteLen = 0;

    function pushStr(str) {
      const b = textEncoder.encode(str);
      chunks.push(b);
      byteLen += b.length;
    }

    function pushBytes(arr) {
      chunks.push(arr);
      byteLen += arr.length;
    }

    pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

    // Object layout:
    // 1: Catalog
    // 2: Pages
    // Per page i (0..N-1):
    //   imgObj  = 3 + i * 3
    //   contObj = 4 + i * 3
    //   pageObj = 5 + i * 3
    const pageObjIds = [];
    for (let i = 0; i < pages.length; i++) {
      pageObjIds.push(5 + i * 3);
    }

    // Object 1: Catalog
    offsets.push(byteLen);
    pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    // Object 2: Pages
    offsets.push(byteLen);
    pushStr(
      `2 0 obj\n<< /Type /Pages /Count ${pages.length} /Kids [${pageObjIds
        .map((id) => `${id} 0 R`)
        .join(" ")}] >>\nendobj\n`
    );

    for (let i = 0; i < pages.length; i++) {
      const pg = pages[i];
      const imgObj = 3 + i * 3;
      const contObj = 4 + i * 3;
      const pageObj = 5 + i * 3;

      let pageW = 595.28; // A4 portrait width (pt)
      let pageH = 841.89; // A4 portrait height (pt)

      if (opts.pageSize === "letter") {
        pageW = 612;
        pageH = 792;
      } else if (opts.pageSize === "fit") {
        // 72 DPI fit-to-image (capped nicely if huge)
        const scale = Math.min(1, 1440 / Math.max(pg.widthPx, pg.heightPx));
        pageW = Math.max(144, pg.widthPx * scale);
        pageH = Math.max(144, pg.heightPx * scale);
      }

      if (opts.pageSize !== "fit") {
        const isLandscapeImg = pg.widthPx > pg.heightPx;
        const useLandscape =
          opts.orientation === "landscape" ||
          (opts.orientation === "auto" && isLandscapeImg);
        if (useLandscape && pageW < pageH) {
          const tmp = pageW;
          pageW = pageH;
          pageH = tmp;
        }
      }

      const margin = opts.pageSize === "fit" ? 0 : Math.max(0, Number(opts.marginPt) || 0);
      const availW = Math.max(10, pageW - margin * 2);
      const availH = Math.max(10, pageH - margin * 2);
      const ratio = Math.min(availW / pg.widthPx, availH / pg.heightPx);
      const drawW = pg.widthPx * ratio;
      const drawH = pg.heightPx * ratio;
      const drawX = (pageW - drawW) / 2;
      const drawY = (pageH - drawH) / 2;

      // Image XObject
      offsets.push(byteLen);
      pushStr(
        `${imgObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.widthPx} /Height ${pg.heightPx} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpegBytes.length} >>\nstream\n`
      );
      pushBytes(pg.jpegBytes);
      pushStr("\nendstream\nendobj\n");

      // Content stream drawing the image centered
      const contentStr = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm\n/Im0 Do\nQ\n`;
      const contentBytes = textEncoder.encode(contentStr);
      offsets.push(byteLen);
      pushStr(`${contObj} 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
      pushBytes(contentBytes);
      pushStr("endstream\nendobj\n");

      // Page Object
      offsets.push(byteLen);
      pushStr(
        `${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] ` +
          `/Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${contObj} 0 R >>\nendobj\n`
      );
    }

    const xrefOffset = byteLen;
    const totalObjs = offsets.length;
    pushStr(`xref\n0 ${totalObjs}\n`);
    pushStr("0000000000 65535 f \n");
    for (let i = 1; i < totalObjs; i++) {
      pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
    }

    pushStr(
      `trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
    );

    return new Blob(chunks, { type: "application/pdf" });
  }

  global.DocEngines = {
    createZipBlob,
    createDocxBlob,
    createLayeredEditableDocxBlob,
    createPdfFromJpegs,
  };
})(typeof window !== "undefined" ? window : globalThis);

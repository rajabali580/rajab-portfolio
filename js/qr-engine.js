/**
 * ============================================================================
 * ZERO-DEPENDENCY ISO/IEC 18004 QR CODE GENERATOR (BYTE MODE · VERSIONS 1–12)
 * 100% Offline Pure JavaScript · Reed-Solomon GF(256) · Optimal Masking
 * ============================================================================
 */

(function (global) {
  "use strict";

  // Galois Field GF(256) tables with primitive polynomial 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const root = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecCount - 1; j++) {
        rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
      }
      rem[ecCount - 1] = gfMul(gen[ecCount], factor);
    }
    return rem;
  }

  // [ecPerBlock, g1Blocks, g1DataCW, g2Blocks, g2DataCW] for Versions 1..12
  const RS_TABLE = {
    L: [
      null,
      [7, 1, 19, 0, 0],
      [10, 1, 34, 0, 0],
      [15, 1, 55, 0, 0],
      [20, 1, 80, 0, 0],
      [26, 1, 108, 0, 0],
      [18, 2, 68, 0, 0],
      [20, 2, 78, 0, 0],
      [24, 2, 97, 0, 0],
      [30, 2, 116, 0, 0],
      [18, 2, 68, 2, 69],
      [20, 4, 81, 0, 0],
      [24, 2, 92, 2, 93],
    ],
    M: [
      null,
      [10, 1, 16, 0, 0],
      [16, 1, 28, 0, 0],
      [26, 1, 44, 0, 0],
      [18, 2, 32, 0, 0],
      [24, 2, 43, 0, 0],
      [16, 4, 27, 0, 0],
      [18, 4, 31, 0, 0],
      [22, 2, 38, 2, 39],
      [22, 3, 36, 2, 37],
      [26, 4, 43, 1, 44],
      [30, 1, 50, 4, 51],
      [22, 6, 36, 2, 37],
    ],
    Q: [
      null,
      [13, 1, 13, 0, 0],
      [22, 1, 22, 0, 0],
      [18, 2, 17, 0, 0],
      [26, 2, 24, 0, 0],
      [18, 2, 15, 2, 16],
      [24, 4, 19, 0, 0],
      [18, 2, 14, 4, 15],
      [22, 4, 18, 2, 19],
      [20, 4, 16, 4, 17],
      [24, 6, 19, 2, 20],
      [28, 4, 22, 4, 23],
      [26, 4, 20, 6, 21],
    ],
    H: [
      null,
      [17, 1, 9, 0, 0],
      [28, 1, 16, 0, 0],
      [22, 2, 13, 0, 0],
      [16, 4, 9, 0, 0],
      [22, 2, 11, 2, 12],
      [28, 4, 15, 0, 0],
      [26, 4, 13, 1, 14],
      [26, 4, 14, 2, 15],
      [24, 4, 12, 4, 13],
      [28, 6, 15, 2, 16],
      [24, 3, 12, 8, 13],
      [28, 7, 14, 4, 15],
    ],
  };

  const ALIGNMENT_COORDS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
  ];

  // Format info ECC level indicator bits (ISO/IEC 18004)
  const ECC_FORMAT_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  function computeFormatBits(eccLevel, maskPattern) {
    const data = (ECC_FORMAT_BITS[eccLevel] << 3) | maskPattern;
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) {
        rem ^= 0x537 << (i - 10);
      }
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function computeVersionBits(version) {
    let rem = version << 12;
    for (let i = 17; i >= 12; i--) {
      if ((rem >>> i) & 1) {
        rem ^= 0x1f25 << (i - 12);
      }
    }
    return (version << 12) | rem;
  }

  function pickVersion(byteLen, eccLevel) {
    const table = RS_TABLE[eccLevel];
    for (let v = 1; v <= 12; v++) {
      const [, g1B, g1D, g2B, g2D] = table[v];
      const totalDataCW = g1B * g1D + g2B * g2D;
      const countBits = v <= 9 ? 8 : 16;
      const headerBits = 4 + countBits; // 4-bit byte mode indicator + length
      const maxBytes = Math.floor((totalDataCW * 8 - headerBits) / 8);
      if (byteLen <= maxBytes) return v;
    }
    return -1;
  }

  function encodeDataCodewords(bytes, version, eccLevel) {
    const [, g1B, g1D, g2B, g2D] = RS_TABLE[eccLevel][version];
    const totalDataCW = g1B * g1D + g2B * g2D;
    const totalBits = totalDataCW * 8;
    const bits = [];

    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    }

    // Mode indicator: Byte mode = 0100
    pushBits(0b0100, 4);
    // Character count indicator
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    // Payload bytes
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }
    // Terminator (up to 4 zero bits)
    const termLen = Math.min(4, totalBits - bits.length);
    pushBits(0, termLen);
    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }

    // Pad bytes alternating 0xEC, 0x11
    let padToggle = true;
    while (codewords.length < totalDataCW) {
      codewords.push(padToggle ? 0xec : 0x11);
      padToggle = !padToggle;
    }

    return new Uint8Array(codewords);
  }

  function interleaveBlocks(dataCW, version, eccLevel) {
    const [ecLen, g1B, g1D, g2B, g2D] = RS_TABLE[eccLevel][version];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1B; i++) {
      const slice = dataCW.subarray(offset, offset + g1D);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, ecLen));
      offset += g1D;
    }
    for (let i = 0; i < g2B; i++) {
      const slice = dataCW.subarray(offset, offset + g2D);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, ecLen));
      offset += g2D;
    }

    const result = [];
    const maxDataLen = Math.max(g1D, g2D);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) result.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        result.push(ecBlocks[b][i]);
      }
    }
    return new Uint8Array(result);
  }

  function buildBaseMatrix(version) {
    const size = 17 + 4 * version;
    const modules = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    function setFunc(r, c, dark) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      modules[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }

    // Finder patterns + white separators
    function drawFinder(top, left) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = top + dr;
          const c = left + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const isCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r, c, inOuter && (isBorder || isCore));
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const dark = i % 2 === 0;
      setFunc(6, i, dark);
      setFunc(i, 6, dark);
    }

    // Alignment patterns
    const coords = ALIGNMENT_COORDS[version];
    for (let i = 0; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        const cr = coords[i];
        const cc = coords[j];
        // Skip overlaps with the 3 finder patterns
        const onTopLeft = cr <= 8 && cc <= 8;
        const onTopRight = cr <= 8 && cc >= size - 9;
        const onBottomLeft = cr >= size - 9 && cc <= 8;
        if (onTopLeft || onTopRight || onBottomLeft) continue;

        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            setFunc(cr + dr, cc + dc, dist !== 1);
          }
        }
      }
    }

    // Dark module (always dark)
    setFunc(size - 8, 8, true);

    // Reserve Format Information areas
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        setFunc(8, i, false);
        setFunc(i, 8, false);
      }
    }
    for (let i = size - 8; i < size; i++) {
      setFunc(8, i, false);
      setFunc(i, 8, false);
    }

    // Version Information areas (Version >= 7)
    if (version >= 7) {
      const vBits = computeVersionBits(version);
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >>> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = (i % 3) + size - 11;
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    return { size, modules, isFunc };
  }

  function placeDataBits(base, finalCodewords) {
    const { size, modules, isFunc } = base;
    let bitIdx = 0;
    const totalBits = finalCodewords.length * 8;
    let upward = true;

    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5; // Skip vertical timing column
      for (let step = 0; step < size; step++) {
        const row = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!isFunc[row][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (finalCodewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            modules[row][c] = bit;
          }
        }
      }
      upward = !upward;
    }
  }

  function maskCondition(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function writeFormatBits(modules, size, eccLevel, mask) {
    const fmt = computeFormatBits(eccLevel, mask);
    // Bit 0 is LSB, Bit 14 is MSB
    const getBit = (i) => (fmt >>> i) & 1;

    // Top-left horizontal & vertical
    for (let i = 0; i <= 5; i++) modules[8][i] = getBit(14 - i);
    modules[8][7] = getBit(8);
    modules[8][8] = getBit(7);
    modules[7][8] = getBit(6);
    for (let i = 9; i <= 14; i++) modules[14 - i][8] = getBit(14 - i);

    // Bottom-left vertical & top-right horizontal
    for (let i = 0; i < 7; i++) modules[size - 1 - i][8] = getBit(14 - i);
    for (let i = 0; i < 8; i++) modules[8][size - 8 + i] = getBit(7 - i);
    modules[size - 8][8] = 1; // Dark module
  }

  function evaluatePenalty(modules, size) {
    let penalty = 0;

    // Rule 1: 5+ consecutive same-color modules in row/col
    for (let r = 0; r < size; r++) {
      let runColor = modules[r][0];
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (modules[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = modules[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }

    for (let c = 0; c < size; c++) {
      let runColor = modules[0][c];
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (modules[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = modules[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }

    // Rule 2: 2x2 blocks of same color
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // Rule 4: Dark/light balance
    let darkCount = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) darkCount += modules[r][c];
    }
    const pct = (darkCount * 100) / (size * size);
    penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;

    return penalty;
  }

  function generateQR(text, eccLevel) {
    const level = ["L", "M", "Q", "H"].includes(eccLevel) ? eccLevel : "M";
    const encoder = new TextEncoder();
    const bytes = encoder.encode(String(text || ""));
    if (bytes.length === 0) {
      throw new Error("QR content cannot be empty.");
    }

    let chosenLevel = level;
    let version = pickVersion(bytes.length, chosenLevel);
    // Graceful fallback if text is slightly too long for H/Q
    if (version === -1 && chosenLevel === "H") {
      chosenLevel = "Q";
      version = pickVersion(bytes.length, chosenLevel);
    }
    if (version === -1 && chosenLevel === "Q") {
      chosenLevel = "M";
      version = pickVersion(bytes.length, chosenLevel);
    }
    if (version === -1 && chosenLevel === "M") {
      chosenLevel = "L";
      version = pickVersion(bytes.length, chosenLevel);
    }
    if (version === -1) {
      throw new Error("Content is too long for QR Version 12 (max ~360 characters).");
    }

    const dataCW = encodeDataCodewords(bytes, version, chosenLevel);
    const finalCW = interleaveBlocks(dataCW, version, chosenLevel);
    const base = buildBaseMatrix(version);
    placeDataBits(base, finalCW);

    let bestMask = 0;
    let bestScore = Infinity;
    let bestModules = null;

    for (let mask = 0; mask < 8; mask++) {
      const candidate = base.modules.map((row) => Uint8Array.from(row));
      for (let r = 0; r < base.size; r++) {
        for (let c = 0; c < base.size; c++) {
          if (!base.isFunc[r][c] && maskCondition(mask, r, c)) {
            candidate[r][c] ^= 1;
          }
        }
      }
      writeFormatBits(candidate, base.size, chosenLevel, mask);
      const score = evaluatePenalty(candidate, base.size);
      if (score < bestScore) {
        bestScore = score;
        bestMask = mask;
        bestModules = candidate;
      }
    }

    return {
      version,
      eccLevel: chosenLevel,
      mask: bestMask,
      size: base.size,
      modules: bestModules,
    };
  }

  global.QREngine = {
    generate: generateQR,
  };
})(typeof window !== "undefined" ? window : globalThis);

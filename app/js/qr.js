/**
 * Generador de códigos QR (ISO/IEC 18004, modo Byte, corrección de errores M, versiones 1–10)
 * 100 % local en el navegador: cero llamadas externas, cero dependencias.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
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
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsCompute(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecLen - 1; j++) {
      rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
    }
    rem[ecLen - 1] = gfMul(gen[ecLen], factor);
  }
  return rem;
}

// Tabla para Nivel M (15 % de corrección de errores):
// [versión, ecPerBlock, [[numBlocks, dataCwPerBlock], ...], alignmentCenters]
const VERSION_TABLE_M = [
  null,
  { ec: 10, groups: [[1, 16]], align: [] },
  { ec: 16, groups: [[1, 28]], align: [6, 18] },
  { ec: 26, groups: [[1, 44]], align: [6, 22] },
  { ec: 18, groups: [[2, 32]], align: [6, 26] },
  { ec: 24, groups: [[2, 43]], align: [6, 30] },
  { ec: 16, groups: [[4, 27]], align: [6, 34] },
  { ec: 18, groups: [[4, 31]], align: [6, 22, 38] },
  { ec: 22, groups: [[2, 38], [2, 39]], align: [6, 24, 42] },
  { ec: 22, groups: [[3, 36], [2, 37]], align: [6, 26, 46] },
  { ec: 26, groups: [[4, 43], [1, 44]], align: [6, 28, 50] },
];

function totalDataCodewords(ver) {
  return VERSION_TABLE_M[ver].groups.reduce((sum, [n, cw]) => sum + n * cw, 0);
}

function chooseVersion(byteLen) {
  for (let ver = 1; ver <= 10; ver++) {
    const countBits = ver <= 9 ? 8 : 16;
    const neededBits = 4 + countBits + byteLen * 8;
    const capBits = totalDataCodewords(ver) * 8;
    if (neededBits <= capBits) return ver;
  }
  throw new Error("El enlace del código QR es demasiado largo (máximo 213 bytes).");
}

function buildDataCodewords(bytes, ver) {
  const capCw = totalDataCodewords(ver);
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Modo Byte (0100)
  pushBits(0b0100, 4);
  pushBits(bytes.length, ver <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  const capBits = capCw * 8;
  const term = Math.min(4, capBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const cw = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    cw.push(v);
  }
  const padBytes = [0xec, 0x11];
  let pi = 0;
  while (cw.length < capCw) {
    cw.push(padBytes[pi % 2]);
    pi++;
  }
  return cw;
}

function interleaveBlocks(dataCw, ver) {
  const { ec, groups } = VERSION_TABLE_M[ver];
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [count, size] of groups) {
    for (let i = 0; i < count; i++) {
      const block = dataCw.slice(offset, offset + size);
      offset += size;
      dataBlocks.push(block);
      ecBlocks.push(rsCompute(block, ec));
    }
  }

  const out = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) out.push(block[i]);
    }
  }
  for (let i = 0; i < ec; i++) {
    for (const block of ecBlocks) {
      out.push(block[i]);
    }
  }
  return out;
}

function bchFormatInfo(mask) {
  // Nivel M = 00
  const data = (0b00 << 3) | (mask & 0b111);
  let rem = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function bchVersionInfo(ver) {
  let rem = ver << 12;
  const poly = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 12);
  }
  return (ver << 12) | rem;
}

function createMatrix(size) {
  return Array.from({ length: size }, () => new Uint8Array(size));
}

function placeFinder(mat, isFunc, r0, c0) {
  const size = mat.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const outside = dr === -1 || dr === 7 || dc === -1 || dc === 7;
      mat[r][c] = !outside && (onBorder || inCenter) ? 1 : 0;
      isFunc[r][c] = 1;
    }
  }
}

function placeAlignment(mat, isFunc, cr, cc) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      mat[cr + dr][cc + dc] = dist !== 1 ? 1 : 0;
      isFunc[cr + dr][cc + dc] = 1;
    }
  }
}

function placeFormatBits(mat, isFunc, mask) {
  const size = mat.length;
  const bits = bchFormatInfo(mask);

  // Alrededor de finder superior izquierdo
  const coords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  for (let i = 0; i < 15; i++) {
    const bit = (bits >>> (14 - i)) & 1;
    const [r, c] = coords1[i];
    mat[r][c] = bit;
    isFunc[r][c] = 1;
  }

  // Esquina inferior izquierda y superior derecha
  for (let i = 0; i < 7; i++) {
    const bit = (bits >>> (14 - i)) & 1;
    mat[size - 1 - i][8] = bit;
    isFunc[size - 1 - i][8] = 1;
  }
  for (let i = 7; i < 15; i++) {
    const bit = (bits >>> (14 - i)) & 1;
    mat[8][size - 15 + i] = bit;
    isFunc[8][size - 15 + i] = 1;
  }
}

function placeVersionBits(mat, isFunc, ver) {
  if (ver < 7) return;
  const size = mat.length;
  const bits = bchVersionInfo(ver);
  for (let i = 0; i < 18; i++) {
    const bit = (bits >>> i) & 1;
    const a = Math.floor(i / 3);
    const b = size - 11 + (i % 3);
    mat[a][b] = bit;
    isFunc[a][b] = 1;
    mat[b][a] = bit;
    isFunc[b][a] = 1;
  }
}

function maskBit(mask, r, c) {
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

function penaltyScore(mat) {
  const n = mat.length;
  let score = 0;

  // Regla 1: rachas >= 5
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (mat[r][c] === mat[r][c - 1]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (mat[r][c] === mat[r - 1][c]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }

  // Regla 2: bloques 2x2 iguales
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Regla 3: patrón parecido a finder
  const patA = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const patB = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c <= n - 11; c++) {
      let ma = true;
      let mb = true;
      for (let k = 0; k < 11; k++) {
        if (mat[r][c + k] !== patA[k]) ma = false;
        if (mat[r][c + k] !== patB[k]) mb = false;
      }
      if (ma || mb) score += 40;
    }
  }
  for (let c = 0; c < n; c++) {
    for (let r = 0; r <= n - 11; r++) {
      let ma = true;
      let mb = true;
      for (let k = 0; k < 11; k++) {
        if (mat[r + k][c] !== patA[k]) ma = false;
        if (mat[r + k][c] !== patB[k]) mb = false;
      }
      if (ma || mb) score += 40;
    }
  }

  // Regla 4: equilibrio oscuro/claro
  let dark = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if (mat[r][c]) dark++;
  }
  const pct = (dark * 100) / (n * n);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  score += k * 10;

  return score;
}

export function generateQrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const ver = chooseVersion(bytes.length);
  const size = ver * 4 + 17;
  const dataCw = buildDataCodewords(bytes, ver);
  const codewords = interleaveBlocks(dataCw, ver);

  const base = createMatrix(size);
  const isFunc = createMatrix(size);

  placeFinder(base, isFunc, 0, 0);
  placeFinder(base, isFunc, 0, size - 7);
  placeFinder(base, isFunc, size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    base[6][i] = i % 2 === 0 ? 1 : 0;
    isFunc[6][i] = 1;
    base[i][6] = i % 2 === 0 ? 1 : 0;
    isFunc[i][6] = 1;
  }

  // Dark module
  base[size - 8][8] = 1;
  isFunc[size - 8][8] = 1;

  // Alignment patterns (omitir solo las 3 esquinas ocupadas por finders)
  const centers = VERSION_TABLE_M[ver].align;
  for (const r of centers) {
    for (const c of centers) {
      const overlapsFinder =
        (r < 9 && c < 9) ||
        (r < 9 && c >= size - 8) ||
        (r >= size - 8 && c < 9);
      if (overlapsFinder) continue;
      placeAlignment(base, isFunc, r, c);
    }
  }

  // Reservar formato y versión antes de colocar los datos
  placeFormatBits(base, isFunc, 0);
  placeVersionBits(base, isFunc, ver);

  // Colocar bits en zigzag ascendente/descendente
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let colOff = 0; colOff < 2; colOff++) {
        const c = right - colOff;
        if (isFunc[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        base[r][c] = bit;
      }
    }
    upward = !upward;
  }

  // Elegir la máscara con menor penalización
  let bestMask = 0;
  let bestScore = Infinity;
  let bestMat = null;

  for (let m = 0; m < 8; m++) {
    const candidate = base.map((row) => Uint8Array.from(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && maskBit(m, r, c)) {
          candidate[r][c] ^= 1;
        }
      }
    }
    placeFormatBits(candidate, isFunc, m);
    const sc = penaltyScore(candidate);
    if (sc < bestScore) {
      bestScore = sc;
      bestMask = m;
      bestMat = candidate;
    }
  }

  return { matrix: bestMat, size, version: ver, mask: bestMask };
}

export function qrToSvgString(text, { quietZone = 4, darkColor = "#1B2A22", lightColor = "#FFFFFF", title = "Código QR" } = {}) {
  const { matrix, size } = generateQrMatrix(text);
  const full = size + quietZone * 2;
  let path = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) {
        path += `M${c + quietZone},${r + quietZone}h1v1h-1z`;
      }
    }
  }
  const safeTitle = String(title).replace(/[<>&"]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" role="img" aria-label="${safeTitle}" shape-rendering="crispEdges"><rect width="${full}" height="${full}" fill="${lightColor}"/><path d="${path}" fill="${darkColor}"/></svg>`;
}

export function qrToPngDataUrl(text, pixelSize = 512) {
  const { matrix, size } = generateQrMatrix(text);
  const quietZone = 4;
  const full = size + quietZone * 2;
  const scale = Math.max(4, Math.floor(pixelSize / full));
  const dim = full * scale;

  const canvas = document.createElement("canvas");
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, dim, dim);
  ctx.fillStyle = "#1B2A22";

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) {
        ctx.fillRect((c + quietZone) * scale, (r + quietZone) * scale, scale, scale);
      }
    }
  }
  return canvas.toDataURL("image/png");
}

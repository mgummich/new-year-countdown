/**
 * QR codes after ISO/IEC 18004, limited to what links need: bytes, the lowest error correction (screens
 * stay clean, and larger modules are easier to scan) and versions 1 to 20. No DOM, so everything is unit-testable.
 */

/** By version, starting with 1. */
const CORRECTION_BYTES_PER_BLOCK = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28];
const BLOCKS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8];
const LOWEST_CORRECTION = 0b01;

/** Inverting some modules breaks up patterns that confuse scanners. The code names its mask. */
const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/**
 * @param {string} text
 * @returns {boolean[][]} rows of modules, true for dark; the quiet zone around them is up to the caller
 * @throws {RangeError} if the text is longer than 858 bytes
 */
export function createQrCode(text) {
  const bytes = new TextEncoder().encode(text);
  const version = smallestVersion(bytes.length);
  const codewords = addCorrection(encodeData(bytes, version), version);
  const candidates = MASKS.map((_, mask) => drawModules(codewords, version, mask));
  const penalties = candidates.map(penaltyOf);
  return candidates[penalties.indexOf(Math.min(...penalties))];
}

// --- Data ---

/** Longer codes need a longer field for the length of the text. */
const lengthFieldBytes = (version) => (version < 10 ? 1 : 2);

function countCodewords(version) {
  let modules = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const alignments = Math.floor(version / 7) + 2;
    modules -= (25 * alignments - 10) * alignments - 55;
    if (version >= 7) modules -= 36;
  }
  return Math.floor(modules / 8);
}

const countDataBytes = (version) =>
  countCodewords(version) - CORRECTION_BYTES_PER_BLOCK[version - 1] * BLOCKS[version - 1];

function smallestVersion(byteCount) {
  for (let version = 1; version <= BLOCKS.length; version += 1) {
    // One more byte for the mode at the start and the terminator at the end, half a byte each.
    if (byteCount + lengthFieldBytes(version) + 1 <= countDataBytes(version)) return version;
  }
  throw new RangeError(`Too long for a QR code: ${byteCount} bytes`);
}

function encodeData(bytes, version) {
  const toHex = (number, byteCount) => number.toString(16).padStart(byteCount * 2, '0');
  const byteMode = '4';
  const terminator = '0';
  const length = toHex(bytes.length, lengthFieldBytes(version));
  const hex = byteMode + length + Array.from(bytes, (byte) => toHex(byte, 1)).join('') + terminator;
  const data = hex.match(/../g).map((pair) => Number.parseInt(pair, 16));
  const padding = [0xec, 0x11];
  for (let index = 0; data.length < countDataBytes(version); index += 1) data.push(padding[index % 2]);
  return data;
}

// --- Reed-Solomon error correction ---

/** Multiplies in the field of 256 elements that QR codes use. */
function multiply(a, b) {
  let product = 0;
  for (let bit = 7; bit >= 0; bit -= 1) {
    product = (product << 1) ^ ((product >>> 7) * 0x11d);
    product ^= ((b >>> bit) & 1) * a;
  }
  return product;
}

/** The coefficients of (x - 2^0)(x - 2^1)…, without the leading 1. */
function createDivisor(degree) {
  const divisor = Array(degree).fill(0);
  divisor[degree - 1] = 1;
  let root = 1;
  for (let step = 0; step < degree; step += 1) {
    for (let index = 0; index < degree; index += 1) {
      divisor[index] = multiply(divisor[index], root) ^ (divisor[index + 1] ?? 0);
    }
    root = multiply(root, 2);
  }
  return divisor;
}

function remainderOf(data, divisor) {
  const remainder = Array(divisor.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ remainder.shift();
    remainder.push(0);
    divisor.forEach((coefficient, index) => {
      remainder[index] ^= multiply(coefficient, factor);
    });
  }
  return remainder;
}

/** Splits the data into blocks and interleaves them, so that one stain damages a little of each. */
function addCorrection(data, version) {
  const blockCount = BLOCKS[version - 1];
  const divisor = createDivisor(CORRECTION_BYTES_PER_BLOCK[version - 1]);
  const shortLength = Math.floor(data.length / blockCount);
  const shortBlockCount = blockCount - (data.length % blockCount);
  const blocks = [];
  let start = 0;
  for (let index = 0; index < blockCount; index += 1) {
    const end = start + shortLength + (index < shortBlockCount ? 0 : 1);
    blocks.push(data.slice(start, end));
    start = end;
  }
  return [...interleave(blocks), ...interleave(blocks.map((block) => remainderOf(block, divisor)))];
}

function interleave(blocks) {
  const longest = Math.max(...blocks.map((block) => block.length));
  const columns = Array.from({ length: longest }, (_, index) => blocks.map((block) => block[index]));
  return columns.flat().filter((byte) => byte !== undefined);
}

// --- Modules ---

function drawModules(codewords, version, mask) {
  const size = 17 + 4 * version;
  /** Undefined until something is drawn there. */
  const rows = Array.from({ length: size }, () => Array(size).fill(undefined));
  const set = (x, y, isDark) => {
    if (y in rows && x in rows[y]) rows[y][x] = isDark;
  };
  drawFixedPatterns(set, version, size);
  drawFormat(set, mask, size);
  if (version >= 7) drawVersion(set, version, size);
  drawCodewords(rows, codewords, mask);
  return rows;
}

function drawFixedPatterns(set, version, size) {
  for (let position = 0; position < size; position += 1) {
    set(position, 6, position % 2 === 0);
    set(6, position, position % 2 === 0);
  }
  const first = 6;
  const last = size - 7;
  for (const x of alignmentPositions(version)) {
    for (const y of alignmentPositions(version)) {
      const isInFinder = (x === first && y === first) || (x === first && y === last) || (x === last && y === first);
      if (!isInFinder) drawSquares(set, x, y, 2, [true, false, true]);
    }
  }
  // The last ring is the light edge.
  const finder = [true, true, false, true, false];
  drawSquares(set, 3, 3, 4, finder);
  drawSquares(set, size - 4, 3, 4, finder);
  drawSquares(set, 3, size - 4, 4, finder);
}

/** @param {boolean[]} rings colours from the centre outwards */
function drawSquares(set, centerX, centerY, radius, rings) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      set(centerX + dx, centerY + dy, rings[Math.max(Math.abs(dx), Math.abs(dy))]);
    }
  }
}

function alignmentPositions(version) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const last = 4 * version + 10;
  return [6, ...Array.from({ length: count - 1 }, (_, index) => last - step * index)];
}

/** Appends `length` check bits to the value. */
function addCheckBits(value, generator, length) {
  let remainder = value;
  for (let step = 0; step < length; step += 1) {
    remainder = (remainder << 1) ^ ((remainder >>> (length - 1)) * generator);
  }
  return (value << length) | remainder;
}

function drawFormat(set, mask, size) {
  const bits = addCheckBits((LOWEST_CORRECTION << 3) | mask, 0x537, 10) ^ 0x5412;
  for (let index = 0; index < 15; index += 1) {
    const isDark = ((bits >>> index) & 1) === 1;
    // Around the first finder, leaving out the timing patterns…
    if (index < 8) set(8, index < 6 ? index : index + 1, isDark);
    else set(index === 8 ? 7 : 14 - index, 8, isDark);
    // …and once more beside the other two.
    if (index < 8) set(size - 1 - index, 8, isDark);
    else set(8, size - 15 + index, isDark);
  }
  set(8, size - 8, true);
}

function drawVersion(set, version, size) {
  const bits = addCheckBits(version, 0x1f25, 12);
  for (let index = 0; index < 18; index += 1) {
    const isDark = ((bits >>> index) & 1) === 1;
    const far = size - 11 + (index % 3);
    const near = Math.floor(index / 3);
    set(far, near, isDark);
    set(near, far, isDark);
  }
}

/** Fills the free modules in columns of two from the right, alternately upwards and downwards. */
function drawCodewords(rows, codewords, mask) {
  const size = rows.length;
  let bitIndex = 0;
  let isUpwards = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5; // The vertical timing pattern has this column for itself.
    for (let step = 0; step < size; step += 1) {
      const y = isUpwards ? size - 1 - step : step;
      for (const x of [right, right - 1]) {
        if (rows[y][x] !== undefined) continue;
        // A few modules can be left over; they count as 0.
        const bit = ((codewords[bitIndex >>> 3] ?? 0) >>> (7 - (bitIndex & 7))) & 1;
        rows[y][x] = (bit === 1) !== MASKS[mask](x, y);
        bitIndex += 1;
      }
    }
    isUpwards = !isUpwards;
  }
}

/** How much a code could confuse scanners, by the rules of the standard. */
function penaltyOf(rows) {
  const size = rows.length;
  const columns = rows.map((_, x) => rows.map((row) => row[x]));
  const lines = [...rows, ...columns].map((line) => line.map(Number).join(''));
  let penalty = 0;
  for (const line of lines) {
    for (const [run] of line.matchAll(/0{5,}|1{5,}/g)) penalty += run.length - 2;
    // Looks like a finder. Matches may overlap.
    penalty += 40 * [...line.matchAll(/(?=10111010000|00001011101)/g)].length;
  }
  for (let y = 1; y < size; y += 1) {
    for (let x = 1; x < size; x += 1) {
      const isDark = rows[y][x];
      if (rows[y - 1][x] === isDark && rows[y][x - 1] === isDark && rows[y - 1][x - 1] === isDark) penalty += 3;
    }
  }
  const darkShare = rows.flat().filter(Boolean).length / size ** 2;
  return penalty + 10 * Math.floor(Math.abs(darkShare - 0.5) * 20);
}

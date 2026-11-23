// Deterministic PNG tools: decode a PNG, quantize it to a fixed palette and
// re-encode it as a real palette PNG.
//
//   node tools/pngq.mjs in.png out.png [maxColors]
//
// Node 22 standard library only (zlib). Nothing here is random: the same
// input always produces the same output bytes.
//
//   - median cut over a 5-bit-per-channel histogram, so the palette is built
//     from the actual colours of the picture;
//   - every pixel is then mapped to its nearest palette entry;
//   - optional Floyd-Steinberg error diffusion (deterministic, no random
//     dithering) to hide banding in smooth gradients;
//   - rows are filtered with the classic minimum-sum-of-absolute-differences
//     heuristic and the result is deflated at a fixed zlib level.

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';

/* ------------------------------------------------------------------ PNG in */

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function decodePng(buf) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buf.subarray(0, 8).equals(signature)) throw new Error('not a PNG');

  let pos = 8;
  let header = null;
  const idat = [];

  while (pos + 8 <= buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + length);
    if (type === 'IHDR') {
      header = {
        width: data.readUInt32BE(0),
        height: data.readUInt32BE(4),
        depth: data[8],
        colorType: data[9],
        interlace: data[12],
      };
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + length;
  }

  if (!header) throw new Error('no IHDR');
  if (header.depth !== 8) throw new Error(`unsupported bit depth ${header.depth}`);
  if (header.interlace !== 0) throw new Error('interlaced PNG not supported');

  const channels = header.colorType === 2 ? 3 : header.colorType === 6 ? 4 : 0;
  if (!channels) throw new Error(`unsupported colour type ${header.colorType}`);

  const raw = inflateSync(Buffer.concat(idat));
  const { width, height } = header;
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);

  let rp = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[rp++];
    const line = raw.subarray(rp, rp + stride);
    rp += stride;
    const cur = pixels.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? cur[x - channels] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= channels ? prev[x - channels] : 0;
      let value = line[x];
      switch (filter) {
        case 0: break;
        case 1: value = (value + a) & 0xff; break;
        case 2: value = (value + b) & 0xff; break;
        case 3: value = (value + ((a + b) >> 1)) & 0xff; break;
        case 4: value = (value + paeth(a, b, c)) & 0xff; break;
        default: throw new Error(`unknown filter ${filter}`);
      }
      cur[x] = value;
    }
  }

  return { width, height, channels, pixels };
}

/* -------------------------------------------------------------- quantizer */

const BUCKET_BITS = 5;                 // 32 levels per channel
const BUCKET_COUNT = 1 << (BUCKET_BITS * 3);
const LEVEL_MAX = (1 << BUCKET_BITS) - 1;

function bucketOf(r, g, b) {
  return ((r >> (8 - BUCKET_BITS)) << (BUCKET_BITS * 2)) |
         ((g >> (8 - BUCKET_BITS)) << BUCKET_BITS) |
          (b >> (8 - BUCKET_BITS));
}

function bucketComponents(index) {
  const r = (index >> (BUCKET_BITS * 2)) & LEVEL_MAX;
  const g = (index >> BUCKET_BITS) & LEVEL_MAX;
  const b = index & LEVEL_MAX;
  return [r, g, b];
}

/** Median cut over the histogram, then the average colour of every box. */
function buildPalette(counts, sums, maxColors) {
  const occupied = [];
  for (let i = 0; i < BUCKET_COUNT; i++) if (counts[i] > 0) occupied.push(i);

  const boxes = [{ list: occupied }];

  while (boxes.length < maxColors) {
    // split the box with the most pixels
    let target = -1;
    let targetCount = 0;
    for (let i = 0; i < boxes.length; i++) {
      let count = 0;
      for (const index of boxes[i].list) count += counts[index];
      if (boxes[i].list.length > 1 && count > targetCount) {
        targetCount = count;
        target = i;
      }
    }
    if (target < 0) break;

    const box = boxes[target];
    const bounds = [[LEVEL_MAX, 0], [LEVEL_MAX, 0], [LEVEL_MAX, 0]];
    for (const index of box.list) {
      const [r, g, b] = bucketComponents(index);
      const parts = [r, g, b];
      for (let axis = 0; axis < 3; axis++) {
        if (parts[axis] < bounds[axis][0]) bounds[axis][0] = parts[axis];
        if (parts[axis] > bounds[axis][1]) bounds[axis][1] = parts[axis];
      }
    }
    let axis = 0;
    let span = bounds[0][1] - bounds[0][0];
    for (let a = 1; a < 3; a++) {
      const length = bounds[a][1] - bounds[a][0];
      if (length > span) { span = length; axis = a; }
    }
    if (span === 0) break;

    const sorted = box.list.slice().sort((x, y) => {
      const dx = bucketComponents(x)[axis] - bucketComponents(y)[axis];
      return dx !== 0 ? dx : x - y;
    });

    let half = box.list.length >> 1;
    let running = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      running += counts[sorted[i]];
      half = i + 1;
      if (running * 2 >= targetCount) break;
    }
    if (half <= 0 || half >= sorted.length) half = sorted.length >> 1;

    boxes.splice(target, 1, { list: sorted.slice(0, half) }, { list: sorted.slice(half) });
  }

  const palette = [];
  for (const box of boxes) {
    let r = 0, g = 0, b = 0, count = 0;
    for (const index of box.list) {
      r += sums[index * 3];
      g += sums[index * 3 + 1];
      b += sums[index * 3 + 2];
      count += counts[index];
    }
    palette.push([
      Math.min(255, Math.round(r / count)),
      Math.min(255, Math.round(g / count)),
      Math.min(255, Math.round(b / count)),
    ]);
  }
  return palette;
}

/**
 * Quantize decoded pixels to a palette.
 * `dither` turns on Floyd-Steinberg error diffusion (deterministic).
 */
export function quantize(image, maxColors, dither) {
  const { width, height, channels, pixels } = image;
  const counts = new Int32Array(BUCKET_COUNT);
  const sums = new Float64Array(BUCKET_COUNT * 3);
  const buckets = new Int32Array(width * height);

  for (let i = 0, p = 0; i < width * height; i++, p += channels) {
    const r = pixels[p];
    const g = pixels[p + 1];
    const b = pixels[p + 2];
    const index = bucketOf(r, g, b);
    buckets[i] = index;
    counts[index]++;
    sums[index * 3] += r;
    sums[index * 3 + 1] += g;
    sums[index * 3 + 2] += b;
  }

  const palette = buildPalette(counts, sums, maxColors);

  // nearest palette entry for every histogram bucket
  const lookup = new Int32Array(BUCKET_COUNT);
  for (let index = 0; index < BUCKET_COUNT; index++) {
    if (counts[index] === 0) continue;
    const [r, g, b] = bucketComponents(index).map((v) => v * 8 + 4);
    let best = 0;
    let bestDistance = Infinity;
    for (let p = 0; p < palette.length; p++) {
      const dr = r - palette[p][0];
      const dg = g - palette[p][1];
      const db = b - palette[p][2];
      const distance = dr * dr + dg * dg + db * db;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = p;
      }
    }
    lookup[index] = best;
  }

  const out = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) out[i] = lookup[buckets[i]];

  if (dither) {
    // Floyd-Steinberg error diffusion in plain raster order: the error of a
    // pixel is spread over the pixels to its right and the three pixels of
    // the next row. Fully deterministic, no random noise.
    const current = new Float32Array((width + 2) * 3);
    const following = new Float32Array((width + 2) * 3);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        const p = i * channels;
        const er = pixels[p] + current[(x + 1) * 3];
        const eg = pixels[p + 1] + current[(x + 1) * 3 + 1];
        const eb = pixels[p + 2] + current[(x + 1) * 3 + 2];

        let best = 0;
        let bestDistance = Infinity;
        for (let q = 0; q < palette.length; q++) {
          const dr = er - palette[q][0];
          const dg = eg - palette[q][1];
          const db = eb - palette[q][2];
          const distance = dr * dr + dg * dg + db * db;
          if (distance < bestDistance) {
            bestDistance = distance;
            best = q;
          }
        }
        out[i] = best;

        const dr = er - palette[best][0];
        const dg = eg - palette[best][1];
        const db = eb - palette[best][2];

        current[(x + 2) * 3] += dr * (7 / 16);
        current[(x + 2) * 3 + 1] += dg * (7 / 16);
        current[(x + 2) * 3 + 2] += db * (7 / 16);

        following[x * 3] += dr * (3 / 16);
        following[x * 3 + 1] += dg * (3 / 16);
        following[x * 3 + 2] += db * (3 / 16);
        following[(x + 1) * 3] += dr * (5 / 16);
        following[(x + 1) * 3 + 1] += dg * (5 / 16);
        following[(x + 1) * 3 + 2] += db * (5 / 16);
        following[(x + 2) * 3] += dr * (1 / 16);
        following[(x + 2) * 3 + 1] += dg * (1 / 16);
        following[(x + 2) * 3 + 2] += db * (1 / 16);
      }
      current.set(following);
      following.fill(0);
    }
  }

  return { palette, indices: out };
}

/* --------------------------------------------------------------- PNG out */

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

export function encodePng(width, height, palette, indices) {
  const stride = width;
  const raw = Buffer.alloc(height * (stride + 1));

  for (let y = 0; y < height; y++) {
    const line = indices.subarray(y * stride, (y + 1) * stride);
    const previous = y > 0 ? indices.subarray((y - 1) * stride, y * stride) : null;

    let bestFilter = 0;
    let bestLine = null;
    let bestScore = Infinity;

    for (let filter = 0; filter <= 4; filter++) {
      const candidate = Buffer.alloc(stride);
      let score = 0;
      for (let x = 0; x < stride; x++) {
        const a = x >= 1 ? line[x - 1] : 0;
        const b = previous ? previous[x] : 0;
        const c = previous && x >= 1 ? previous[x - 1] : 0;
        let value;
        switch (filter) {
          case 0: value = line[x]; break;
          case 1: value = line[x] - a; break;
          case 2: value = line[x] - b; break;
          case 3: value = line[x] - ((a + b) >> 1); break;
          default: value = line[x] - paeth(a, b, c); break;
        }
        value &= 0xff;
        candidate[x] = value;
        score += value < 128 ? value : 256 - value;
      }
      if (score < bestScore) {
        bestScore = score;
        bestFilter = filter;
        bestLine = candidate;
      }
    }

    raw[y * (stride + 1)] = bestFilter;
    bestLine.copy(raw, y * (stride + 1) + 1);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;    // bit depth
  ihdr[9] = 3;    // colour type: indexed
  ihdr[10] = 0;   // compression
  ihdr[11] = 0;   // filter
  ihdr[12] = 0;   // interlace

  const plte = Buffer.alloc(palette.length * 3);
  palette.forEach((color, i) => {
    plte[i * 3] = color[0];
    plte[i * 3 + 1] = color[1];
    plte[i * 3 + 2] = color[2];
  });

  const idat = deflateSync(raw, { level: 9 });

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('PLTE', plte),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ------------------------------------------------------------------- cli */

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , input, output, colorsArg, ditherArg] = process.argv;
  if (!input || !output) {
    console.error('usage: node tools/pngq.mjs in.png out.png [maxColors] [--dither]');
    process.exit(1);
  }
  const maxColors = Math.min(256, Number(colorsArg) || 256);
  const dither = ditherArg === '--dither';
  const image = decodePng(readFileSync(input));
  const { palette, indices } = quantize(image, maxColors, dither);
  const png = encodePng(image.width, image.height, palette, indices);
  writeFileSync(output, png);
  console.log(`${output}: ${image.width}x${image.height}, ${palette.length} colours, ${png.length} bytes`);
}

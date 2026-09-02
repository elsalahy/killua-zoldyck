#!/usr/bin/env node
/**
 * Draws images/icon.png — the marketplace / extensions-list icon.
 *
 * A Narukami bolt on the Zoldyck indigo, rasterised straight to PNG so the
 * repo needs no image tooling and the icon can never drift from the palette.
 * Run with `npm run icon`.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const p = require('./palette');

const SIZE = 256;
const SS = 4; // supersampling factor, for antialiased edges

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// A lightning bolt in a 0..1 box, y pointing down.
const BOLT = [
  [0.60, 0.06], [0.26, 0.56], [0.46, 0.56],
  [0.40, 0.94], [0.74, 0.43], [0.54, 0.43],
];

/** Even-odd point-in-polygon. */
function inside(poly, x, y) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Coverage of the bolt at a pixel, 0..1, via supersampling. */
function coverage(px, py) {
  let hits = 0;
  for (let sy = 0; sy < SS; sy++) {
    for (let sx = 0; sx < SS; sx++) {
      const x = (px + (sx + 0.5) / SS) / SIZE;
      const y = (py + (sy + 0.5) / SS) / SIZE;
      if (inside(BOLT, x, y)) hits++;
    }
  }
  return hits / (SS * SS);
}

const bgTop = hex(p.zoldyck);
const bgBottom = hex(p.sdEditor);
const bolt = hex(p.lightning);

const raw = Buffer.alloc(SIZE * (SIZE * 4 + 1));
let o = 0;
for (let y = 0; y < SIZE; y++) {
  raw[o++] = 0; // filter: none
  const t = y / (SIZE - 1);
  for (let x = 0; x < SIZE; x++) {
    const a = coverage(x, y);
    for (let c = 0; c < 3; c++) {
      const bg = bgTop[c] * (1 - t) + bgBottom[c] * t;
      raw[o++] = Math.round(bg * (1 - a) + bolt[c] * a);
    }
    raw[o++] = 255;
  }
}

// ── Minimal PNG container ───────────────────────────────────────────────────
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8;  // bit depth
ihdr[9] = 6;  // colour type: RGBA
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

const dest = path.join(__dirname, '..', 'images', 'icon.png');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, png);
console.log(`images/icon.png  ${SIZE}×${SIZE}, ${png.length} bytes`);

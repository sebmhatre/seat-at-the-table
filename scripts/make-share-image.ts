// node scripts/make-share-image.ts
// Draws public/share.png, the picture that shows when someone shares a link to the game (1200 by 630, the size
// most sites use). The same design as the favicon: a round table seen from above, every chair taken but one gold
// seat, pulled out and waiting. No text: sites show the game's title and subtitle beside it. Drawn with shape
// distances and 4x4 supersampling, and written as a PNG with Node alone (no image library).
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1200, H = 630, S = 4; // size and supersampling
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BLUE = hex('#2347E0'), RING = hex('#2A50EA'), SHADOW = hex('#1A37B8'), TABLE = hex('#F7F9FB'), CHAIR = hex('#DCE4F7'), GOLD = hex('#F0BB4C');

// Signed distances (negative inside).
const circle = (x: number, y: number, cx: number, cy: number, r: number) => Math.hypot(x - cx, y - cy) - r;
function box(x: number, y: number, cx: number, cy: number, w: number, h: number, r: number, angle: number) {
  const c = Math.cos(-angle), s = Math.sin(-angle), dx = x - cx, dy = y - cy;
  const lx = Math.abs(dx * c - dy * s) - w / 2 + r, ly = Math.abs(dx * s + dy * c) - h / 2 + r;
  return Math.hypot(Math.max(lx, 0), Math.max(ly, 0)) + Math.min(Math.max(lx, ly), 0) - r;
}

// The scene, back to front: each layer is a colour and a shape.
const CX = 600, CY = 315, R = 150, CHAIRS = 9, GOLD_AT = 2; // chair 2 sits at the bottom, nearest the viewer
const layers: [number[], (x: number, y: number) => number][] = [
  [RING, (x, y) => circle(x, y, CX, CY, 290)],
  [SHADOW, (x, y) => circle(x, y, CX + 8, CY + 12, R)],
];
for (let i = 0; i < CHAIRS; i++) {
  const a = Math.PI / 2 + ((i - GOLD_AT) * 2 * Math.PI) / CHAIRS, gold = i === GOLD_AT, d = gold ? R + 88 : R + 62;
  const x0 = CX + d * Math.cos(a), y0 = CY + d * Math.sin(a);
  layers.push([gold ? GOLD : CHAIR, (x, y) => box(x, y, x0, y0, 78, 54, 16, a + Math.PI / 2)]);
}
layers.push([TABLE, (x, y) => circle(x, y, CX, CY, R)]);

// Rows of RGB pixels, each starting with filter byte 0.
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  for (let x = 0; x < W; x++) {
    const sum = [0, 0, 0];
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const px = x + (sx + 0.5) / S, py = y + (sy + 0.5) / S;
      let col = BLUE;
      for (const [c, f] of layers) if (f(px, py) <= 0) col = c;
      for (let k = 0; k < 3; k++) sum[k] += col[k];
    }
    for (let k = 0; k < 3; k++) raw[y * (1 + W * 3) + 1 + x * 3 + k] = Math.round(sum[k] / (S * S));
  }
}

// PNG: signature, IHDR, IDAT, IEND, each chunk with its CRC.
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Buffer) => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type: string, data: Buffer) => {
  const t = Buffer.from(type), len = Buffer.alloc(4), sum = Buffer.alloc(4);
  len.writeUInt32BE(data.length); sum.writeUInt32BE(crc(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, sum]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
const out = join(import.meta.dirname, '..', 'public', 'share.png');
writeFileSync(out, png);
console.log(`Wrote public/share.png (${W} by ${H}, ${Math.round(png.length / 1024)} KB).`);

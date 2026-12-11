// Prepares brand assets: removes backgrounds, trims, and exports web-ready files.
// Run: node scripts/process-brand.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

mkdirSync('public/brand', { recursive: true });

async function raw(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** Mascot: flood-fill the flat studio background from the edges, feather the boundary. */
async function cutMascot(input, out) {
  const { data, w, h } = await raw(input);
  // Sample background from the corners.
  const px = (x, y) => (y * w + x) * 4;
  const corners = [px(2, 2), px(w - 3, 2), px(2, h - 3), px(w - 3, h - 3)];
  const bg = [0, 1, 2].map((c) => corners.reduce((s, i) => s + data[i + c], 0) / corners.length);
  const dist = (i) => Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);
  const HARD = 22, SOFT = 70;
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, 0, x, h - 1);
  for (let y = 0; y < h; y++) stack.push(0, y, w - 1, y);
  // Enclosed pockets (e.g. between arm and body): seed from pixels that are almost exactly the background.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (dist(px(x, y)) < 8) stack.push(x, y);
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const k = y * w + x;
    if (seen[k]) continue;
    seen[k] = 1;
    const i = k * 4;
    const d = dist(i);
    if (d < HARD) {
      data[i + 3] = 0;
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    } else if (d < SOFT) {
      // anti-aliased edge: partial alpha, and remove the grey halo from the colour
      const a = (d - HARD) / (SOFT - HARD);
      data[i + 3] = Math.round(a * 255);
      for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, (data[i + c] - (1 - a) * bg[c]) / a));
    }
  }
  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize({ width: 900, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(out);
}

/** Logos: key out white everywhere (including inside letter counters), un-premultiply edges. */
async function keyWhite(input, out, width) {
  const { data, w, h } = await raw(input);
  for (let i = 0; i < data.length; i += 4) {
    const minC = Math.min(data[i], data[i + 1], data[i + 2]);
    const a = Math.min(1, (255 - minC) / 255 / 0.85);
    if (a <= 0.02) { data[i + 3] = 0; continue; }
    data[i + 3] = Math.round(a * 255);
    for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, (data[i + c] - (1 - a) * 255) / a));
  }
  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile(out);
}

await cutMascot('brand-src/mascot.jpg', 'public/brand/mascot.webp');
await keyWhite('brand-src/logo-wordmark.webp', 'public/brand/logo-wordmark.webp', 1000);
await keyWhite('brand-src/logo-mark.webp', 'public/brand/logo-mark.webp', 800);
for (const f of ['mascot', 'logo-wordmark', 'logo-mark']) {
  const m = await sharp(`public/brand/${f}.webp`).metadata();
  console.log(f, m.width, 'x', m.height);
}

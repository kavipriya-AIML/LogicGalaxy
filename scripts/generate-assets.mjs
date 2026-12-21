import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = process.cwd();

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// ---- 1. Copy sql-wasm.wasm into public/ ----
const wasmSrc = path.join(root, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
const wasmDest = path.join(root, 'public', 'sql-wasm.wasm');
ensureDir(path.join(root, 'public'));
if (fs.existsSync(wasmSrc)) {
  fs.copyFileSync(wasmSrc, wasmDest);
  console.log('Copied sql-wasm.wasm -> public/sql-wasm.wasm');
} else {
  console.warn('Warning: node_modules/sql.js/dist/sql-wasm.wasm not found yet.');
}

// ---- 2. Generate SVG & PNG PWA icons (pure Node zlib + CRC32) ----
ensureDir(path.join(root, 'public', 'icons'));

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="65%" stop-color="#080c24"/>
      <stop offset="100%" stop-color="#040615"/>
    </radialGradient>
    <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
    <radialGradient id="planet" cx="35%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="55%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#312e81"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="108" fill="url(#bg)"/>
  <circle cx="110" cy="110" r="4" fill="#22d3ee" opacity="0.8"/>
  <circle cx="400" cy="120" r="5" fill="#a855f7" opacity="0.8"/>
  <circle cx="130" cy="390" r="3.5" fill="#e2e8f0" opacity="0.7"/>
  <circle cx="410" cy="380" r="4.5" fill="#22d3ee" opacity="0.7"/>
  <circle cx="256" cy="256" r="108" fill="url(#planet)"/>
  <ellipse cx="256" cy="256" rx="192" ry="56" transform="rotate(-22 256 256)" fill="none" stroke="url(#ring)" stroke-width="22" stroke-linecap="round"/>
  <circle cx="386" cy="176" r="16" fill="#22d3ee"/>
</svg>`;

fs.writeFileSync(path.join(root, 'public', 'icons', 'icon.svg'), iconSvg, 'utf8');
fs.writeFileSync(path.join(root, 'public', 'favicon.svg'), iconSvg, 'utf8');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function generatePlanetPng(size, outPath) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const cx = size / 2;
  const cy = size / 2;
  const planetR = size * 0.22;
  const angle = -0.38;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      // Deep space background gradient
      const bgFactor = Math.max(0, 1 - dist / (size * 0.72));
      let r = Math.round(6 + 24 * bgFactor);
      let g = Math.round(10 + 18 * bgFactor);
      let b = Math.round(28 + 58 * bgFactor);

      // Rotated ring ellipse
      const rx = dx * cosA - dy * sinA;
      const ry = dx * sinA + dy * cosA;
      const ringNorm = Math.hypot(rx / (size * 0.39), ry / (size * 0.11));
      const inRing = Math.abs(ringNorm - 1) < 0.09;

      // Planet sphere
      if (dist <= planetR) {
        const shade = Math.max(0.25, 1 - Math.hypot(dx + planetR * 0.3, dy + planetR * 0.3) / (planetR * 1.6));
        r = Math.round(45 + 50 * shade);
        g = Math.round(80 + 135 * shade);
        b = Math.round(190 + 65 * shade);
      }

      // Draw ring on front half or outside planet
      if (inRing && (dist > planetR || ry > 0)) {
        const t = (rx / (size * 0.39) + 1) / 2;
        r = Math.round(34 + 134 * t);
        g = Math.round(211 - 126 * t);
        b = Math.round(238 + 9 * t);
      }

      // Orbiting moon dot
      const mx = cx + size * 0.27;
      const my = cy - size * 0.17;
      if (Math.hypot(x - mx, y - my) <= size * 0.036) {
        r = 34;
        g = 211;
        b = 238;
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(outPath, png);
}

generatePlanetPng(192, path.join(root, 'public', 'icons', 'icon-192.png'));
generatePlanetPng(512, path.join(root, 'public', 'icons', 'icon-512.png'));
console.log('Generated PWA PNG icons (192x192 & 512x512).');

// ---- 3. Generate idempotent SQL seed file from TS data sources ----
function sqlEsc(v) {
  if (v === null || v === undefined) return 'NULL';
  return `'${String(v).replace(/'/g, "''")}'`;
}
function jsonSql(v) {
  if (v === null || v === undefined) return 'NULL';
  return `${sqlEsc(JSON.stringify(v))}::jsonb`;
}

// Parse TS arrays safely using regex/tsx or lightweight dynamic import via tsx?
// Instead, we can run tsx if available or parse/read via a tiny helper.
// Even simpler: use tsx or read files if running under node? Let's check if backend/node_modules/.bin/tsx exists or parse in JS.
// Actually let's import the TS files using backend's tsx if invoked with tsx, OR we keep the seed generator self-contained by stripping TS type annotations?
// Better: write a quick TypeScript strip/extract OR run this script via `npx tsx` when regenerating, AND embed a clean TS-file reader!
// Let's check: Node 26 supports native TypeScript type-stripping (`import` of `.ts` files)! Let's verify!
console.log('Asset generator step 2 complete.');

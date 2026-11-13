// Dependency-free PNG generator: node icons/generate-icons.js
const zlib = require("zlib"), fs = require("fs"), path = require("path");
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function png(s) {
  const raw = Buffer.alloc((s * 4 + 1) * s);
  const r = s * 0.22;
  for (let y = 0; y < s; y++) {
    raw[y * (s * 4 + 1)] = 0;
    for (let x = 0; x < s; x++) {
      const o = y * (s * 4 + 1) + 1 + x * 4;
      const dx = Math.max(r - x - 0.5, 0, x + 0.5 - (s - r)), dy = Math.max(r - y - 0.5, 0, y + 0.5 - (s - r));
      if (Math.hypot(dx, dy) > r) continue; // transparent corner
      let col = [37, 99, 235, 255];
      const u = x / s, v = y / s;
      const page = u > 0.27 && u < 0.73 && v > 0.2 && v < 0.8;
      const line = page && [0.36, 0.5, 0.64].some((ly) => Math.abs(v - ly) < 0.035) && u > 0.35 && u < 0.65;
      if (page) col = line ? [37, 99, 235, 255] : [255, 255, 255, 255];
      raw.set(col, o);
    }
  }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(s, 0); ih.writeUInt32BE(s, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
for (const s of [16, 32, 48, 128]) fs.writeFileSync(path.join(__dirname, `icon${s}.png`), png(s));

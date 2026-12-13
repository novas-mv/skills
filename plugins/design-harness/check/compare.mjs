// Screenshot compare with no dependencies: a small PNG reader/writer + pixel diff.
import { inflateSync, deflateSync, crc32 } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";

export function readPng(path) {
  const b = readFileSync(path);
  if (b.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG: " + path);
  let o = 8, w, h, depth, ctype, interlace; const idat = [];
  while (o < b.length) {
    const len = b.readUInt32BE(o), type = b.toString("ascii", o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ctype = d[9]; interlace = d[12]; }
    if (type === "IDAT") idat.push(d);
    o += 12 + len;
  }
  if (depth !== 8 || ![2, 6].includes(ctype) || interlace) throw new Error(`unsupported PNG (depth ${depth}, type ${ctype}, interlace ${interlace})`);
  const bpp = ctype === 6 ? 4 : 3, stride = w * bpp;
  const raw = inflateSync(Buffer.concat(idat));
  const px = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0, up = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let add = 0;
      if (f === 1) add = a; else if (f === 2) add = up; else if (f === 3) add = (a + up) >> 1;
      else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      line[i] = (line[i] + add) & 255;
    }
    for (let x = 0; x < w; x++) {
      const s = x * bpp, d = (y * w + x) * 4;
      px[d] = line[s]; px[d + 1] = line[s + 1]; px[d + 2] = line[s + 2]; px[d + 3] = bpp === 4 ? line[s + 3] : 255;
    }
    prev = line;
  }
  return { w, h, px };
}

export function writePng(path, w, h, px) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const chunk = (t, d) => { const n = Buffer.alloc(4); n.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([n, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  writeFileSync(path, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}

// Compare two PNG files. Returns { same_size, diff_pct, diff_px, total, a:{w,h}, b:{w,h} } and writes a diff PNG.
export function compare(aPath, bPath, diffPath, tol = 16) {
  const A = readPng(aPath), B = readPng(bPath);
  const res = { a: { w: A.w, h: A.h }, b: { w: B.w, h: B.h }, same_size: A.w === B.w && A.h === B.h };
  const w = Math.max(A.w, B.w), h = Math.max(A.h, B.h), out = Buffer.alloc(w * h * 4);
  let diff = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = (y * w + x) * 4, inA = x < A.w && y < A.h, inB = x < B.w && y < B.h;
    let bad = !(inA && inB);
    if (!bad) {
      const ia = (y * A.w + x) * 4, ib = (y * B.w + x) * 4;
      bad = Math.max(Math.abs(A.px[ia] - B.px[ib]), Math.abs(A.px[ia + 1] - B.px[ib + 1]), Math.abs(A.px[ia + 2] - B.px[ib + 2])) > tol;
    }
    if (bad) { diff++; out[d] = 235; out[d + 1] = 40; out[d + 2] = 40; out[d + 3] = 255; }
    else { const ia = (y * A.w + x) * 4, g = 200 + (A.px[ia] >> 3); out[d] = out[d + 1] = out[d + 2] = Math.min(255, g); out[d + 3] = 255; }
  }
  res.diff_px = diff; res.total = w * h; res.diff_pct = +(100 * diff / (w * h)).toFixed(2);
  writePng(diffPath, w, h, out);
  return res;
}

// Convierte WOFF 1 -> TTF/OTF (sfnt) para que sharp/librsvg (Pango) pueda usar la fuente.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

export function woffToSfnt(path) {
  const b = readFileSync(path);
  if (b.toString('latin1', 0, 4) !== 'wOFF') throw new Error('No es WOFF 1: ' + path);
  const flavor = b.readUInt32BE(4);
  const n = b.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20;
    const tag = b.toString('latin1', o, o + 4);
    const off = b.readUInt32BE(o + 4);
    const comp = b.readUInt32BE(o + 8);
    const orig = b.readUInt32BE(o + 12);
    const sum = b.readUInt32BE(o + 16);
    let data = b.subarray(off, off + comp);
    if (comp < orig) data = inflateSync(data);
    tables.push({ tag, data, sum });
  }
  const dirLen = 12 + n * 16;
  let pos = dirLen;
  const offsets = tables.map((t) => {
    const o = pos;
    pos += (t.data.length + 3) & ~3;
    return o;
  });
  const out = Buffer.alloc(pos);
  out.writeUInt32BE(flavor, 0);
  out.writeUInt16BE(n, 4);
  const sr = 2 ** Math.floor(Math.log2(n));
  out.writeUInt16BE(sr * 16, 6);
  out.writeUInt16BE(Math.log2(sr), 8);
  out.writeUInt16BE(n * 16 - sr * 16, 10);
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    out.write(t.tag, o, 'latin1');
    out.writeUInt32BE(t.sum, o + 4);
    out.writeUInt32BE(offsets[i], o + 8);
    out.writeUInt32BE(t.data.length, o + 12);
    t.data.copy(out, offsets[i]);
  });
  return out;
}

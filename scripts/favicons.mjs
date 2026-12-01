// Genera public/favicon.ico (16+32 px, PNG dentro de ICO) y public/apple-touch-icon.png (180x180) desde public/favicon.svg.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const p = (f) => fileURLToPath(new URL(f, root));
const svg = readFileSync(p('public/favicon.svg'));
const png = (size) => sharp(svg, { density: (72 * size * 2) / 32 }).resize(size, size).png().toBuffer();

const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));

// ICO: cabecera + directorio + imágenes PNG
const head = Buffer.alloc(6 + sizes.length * 16);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const o = 6 + i * 16;
  head[o] = s;
  head[o + 1] = s;
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(images[i].length, o + 8);
  head.writeUInt32LE(offset, o + 12);
  offset += images[i].length;
});
writeFileSync(p('public/favicon.ico'), Buffer.concat([head, ...images]));

// Apple touch icon: sin transparencia ni esquinas redondeadas (iOS las recorta)
const touchSvg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" fill="#F2A7C5"/><path d="M8 23V11.5M8 16c0-3 2.2-4.5 4.5-4.5S17 13 17 16v7M17 16c0-3 2.2-4.5 4.5-4.5S26 13 26 16v7" stroke="#121212" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
);
await sharp(touchSvg, { density: 72 * 6 }).resize(180, 180).png().toFile(p('public/apple-touch-icon.png'));
console.log('favicon.ico y apple-touch-icon.png listos');

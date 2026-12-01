// Genera public/og-image.png (1200x630). Uso: npm run og
// El texto se dibuja con sharp usando las fuentes autoalojadas (@fontsource), no depende de fuentes del sistema.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { woffToSfnt } from './woff-a-ttf.mjs';

const W = 1200;
const H = 630;
const root = new URL('../', import.meta.url);
const tmp = mkdtempSync(join(tmpdir(), 'og-fonts-'));
const font = (f, name) => {
  const out = join(tmp, name);
  writeFileSync(out, woffToSfnt(fileURLToPath(new URL('node_modules/@fontsource/' + f, root))));
  return out;
};
try {
  const dmSans800 = font('dm-sans/files/dm-sans-latin-800-normal.woff', 'dm800.ttf');
  const dmSans400 = font('dm-sans/files/dm-sans-latin-400-normal.woff', 'dm400.ttf');

  const text = async (value, fontfile, family, size, rgb, width) => {
    const buf = await sharp({
      text: {
        text: `<span foreground="${rgb}" font_family="${family}" size="${size * 1024}">${value}</span>`,
        fontfile,
        rgba: true,
        width,
        dpi: 72,
        spacing: 0,
      },
    })
      .png()
      .toBuffer();
    return buf;
  };

  const bg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#121212"/>
    <rect x="80" y="96" width="72" height="8" rx="4" fill="#F2A7C5"/>
    <circle cx="1020" cy="-40" r="320" fill="#F2A7C5" opacity="0.10"/>
    <rect x="80" y="530" width="1040" height="1" fill="#2A2A2A"/>
  </svg>`,
  );

  const name = await text('miguel ramos', dmSans800, 'DM Sans ExtraBold', 124, '#EEEEEE', 1040);
  const phrase = await text(
    'Biomechanical engineer building low-cost devices that work with the body.',
    dmSans400,
    'DM Sans',
    40,
    '#B8B8B8',
    900,
  );
  const domain = await text('miguelramos-cabrera.com', dmSans400, 'DM Sans', 30, '#F2A7C5', 700);

  await sharp(bg)
    .composite([
      { input: name, left: 80, top: 150 },
      { input: phrase, left: 80, top: 320 },
      { input: domain, left: 80, top: 560 },
    ])
    .png({ compressionLevel: 9, palette: true })
    .toFile(fileURLToPath(new URL('public/og-image.png', root)));

  console.log('public/og-image.png listo');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

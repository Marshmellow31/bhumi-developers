import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Wrap a PNG buffer inside a standard single-image ICO container. */
function pngToIco(pngBuffer, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: 1 = ICO
  header.writeUInt16LE(1, 4); // Image count: 1

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // Width
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // Height
  entry.writeUInt8(0, 2); // Color palette
  entry.writeUInt8(0, 3); // Reserved
  entry.writeUInt16LE(1, 4); // Color planes
  entry.writeUInt16LE(32, 6); // Bits per pixel
  entry.writeUInt32LE(pngBuffer.length, 8); // Image size
  entry.writeUInt32LE(22, 12); // Offset (6 + 16)

  return Buffer.concat([header, entry, pngBuffer]);
}

async function renderSquareIcon(logoPath, size) {
  const padding = Math.max(2, Math.round(size * 0.08));
  const innerSize = size - padding * 2;

  const resizedLogo = await sharp(logoPath)
    .resize(innerSize, innerSize, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: resizedLogo, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function generateFavicon() {
  const logoPath = path.resolve(__dirname, '../public/logo.webp');
  const iconPath = path.resolve(__dirname, '../app/icon.png');
  const faviconPath = path.resolve(__dirname, '../app/favicon.ico');

  if (!fs.existsSync(logoPath)) {
    console.error('Error: public/logo.webp not found!');
    process.exit(1);
  }

  console.log('Found public/logo.webp. Processing...');

  // 1. Create a high-res square icon.png (512x512)
  const iconPng = await renderSquareIcon(logoPath, 512);
  fs.writeFileSync(iconPath + '.temp', iconPng);
  fs.renameSync(iconPath + '.temp', iconPath);
  console.log('Successfully updated app/icon.png');

  // 2. Create a 32x32 ICO-wrapped favicon.ico
  const faviconPng = await renderSquareIcon(logoPath, 32);
  const icoBuffer = pngToIco(faviconPng, 32);
  fs.writeFileSync(faviconPath + '.temp', icoBuffer);
  fs.renameSync(faviconPath + '.temp', faviconPath);
  console.log('Successfully updated app/favicon.ico');
}

generateFavicon().catch(err => {
  console.error('Error generating favicon:', err);
  process.exit(1);
});

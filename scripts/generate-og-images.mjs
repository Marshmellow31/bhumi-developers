/**
 * Builds the 1200×630 share images used by WhatsApp, Facebook, X and Google
 * (public/og/*.jpg). Run after changing a project's main photo:
 *   node scripts/generate-og-images.mjs
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const W = 1200;
const H = 630;

const cards = [
  { file: "default", photo: "images/city-center/city-center-1.webp", title: "Bhumi Developers", sub: "Builders in Bharuch since 1995" },
  { file: "central-square", photo: "images/central-square/Pacnhbatti 505 High 2nd_Cam01-a.webp", title: "Central Square", sub: "Shops, clinics & offices · Panchbatti, Bharuch" },
  { file: "solitaire-pallazzo", photo: "images/solitaire-plaza/Tavra Corner Day-a.webp", title: "Solitaire Pallazzo", sub: "3 BHK flats · Tavra, Bharuch" },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

mkdirSync("public/og", { recursive: true });
const logo = await sharp("public/logo-white.webp").trim().resize({ height: 84 }).png().toBuffer();

await Promise.all(
  cards.map(async ({ file, photo, title, sub }) => {
    const overlay = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#111" stop-opacity="0.45"/><stop offset="0.35" stop-color="#111" stop-opacity="0.05"/>
        <stop offset="0.6" stop-color="#111" stop-opacity="0.45"/><stop offset="1" stop-color="#111" stop-opacity="0.95"/>
      </linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      <text x="60" y="520" font-family="Georgia, serif" font-weight="700" font-size="68" fill="#fff">${esc(title)}</text>
      <text x="62" y="572" font-family="Arial, sans-serif" font-size="30" fill="#E6D8BC">${esc(sub)}</text>
    </svg>`);
    await sharp(`public/${photo}`)
      .resize(W, H, { fit: "cover", position: "centre" })
      .composite([{ input: overlay }, { input: logo, left: 60, top: 44 }])
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(`public/og/${file}.jpg`);
  }),
);
console.log(`Wrote ${cards.length} share images to public/og`);

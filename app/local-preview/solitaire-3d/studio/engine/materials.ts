// LOCAL PREVIEW ONLY — procedural textures + the material palette, matched to the
// Solitaire Pallazzo renders (grey marble, walnut, fluted panels, teal + terracotta accents).
import * as THREE from "three";
import { rng } from "./core";

type Painter = (ctx: CanvasRenderingContext2D, s: number, r: () => number) => void;

function canvasTex(size: number, metres: number, paint: Painter, seed = 1, srgb = true) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  paint(ctx, size, rng(seed));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / metres, 1 / metres);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function noise(ctx: CanvasRenderingContext2D, s: number, r: () => number, alpha: number, n = 6000, size = 2) {
  for (let i = 0; i < n; i++) {
    const v = Math.floor(r() * 255);
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha})`;
    ctx.fillRect(r() * s, r() * s, size, size);
  }
}

// 1200×1200 mm = 2×2 large-format marble tiles
const marble: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#cfccc6";
  ctx.fillRect(0, 0, s, s);
  noise(ctx, s, r, 0.05, 9000, 3);
  for (let tile = 0; tile < 4; tile++) {
    const ox = (tile % 2) * (s / 2), oy = Math.floor(tile / 2) * (s / 2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, s / 2, s / 2);
    ctx.clip();
    ctx.fillStyle = `rgba(${200 + r() * 20},${198 + r() * 18},${192 + r() * 16},0.5)`;
    ctx.fillRect(ox, oy, s / 2, s / 2);
    for (let v = 0; v < 7; v++) {
      ctx.strokeStyle = `rgba(120,115,110,${0.08 + r() * 0.18})`;
      ctx.lineWidth = 0.6 + r() * 2.2;
      ctx.beginPath();
      let x = ox + r() * s * 0.5, y = oy;
      ctx.moveTo(x, y);
      for (let k = 0; k < 8; k++) {
        x += (r() - 0.35) * s * 0.12;
        y += s * 0.07;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(150,146,140,0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, s / 2 - 2, s / 2 - 2);
  ctx.strokeRect(s / 2 + 1, 1, s / 2 - 2, s / 2 - 2);
  ctx.strokeRect(1, s / 2 + 1, s / 2 - 2, s / 2 - 2);
  ctx.strokeRect(s / 2 + 1, s / 2 + 1, s / 2 - 2, s / 2 - 2);
};

// 1.2 m of 200 mm oak planks
const oak: Painter = (ctx, s, r) => {
  const n = 6, pw = s / n;
  for (let i = 0; i < n; i++) {
    const base = 150 + r() * 30;
    ctx.fillStyle = `rgb(${base + 30},${base - 10},${base - 55})`;
    ctx.fillRect(i * pw, 0, pw, s);
    for (let g = 0; g < 40; g++) {
      ctx.strokeStyle = `rgba(80,50,25,${0.05 + r() * 0.1})`;
      ctx.lineWidth = 1;
      const x = i * pw + r() * pw;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (r() - 0.5) * 12, s * 0.3, x + (r() - 0.5) * 12, s * 0.6, x, s);
      ctx.stroke();
    }
    const cut = r() * s;
    ctx.fillStyle = "rgba(60,40,20,0.5)";
    ctx.fillRect(i * pw, cut, pw, 2);
    ctx.fillRect(i * pw, 0, 2, s);
  }
};

const walnut: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#6a4128";
  ctx.fillRect(0, 0, s, s);
  for (let g = 0; g < 220; g++) {
    ctx.strokeStyle = `rgba(${30 + r() * 40},${15 + r() * 20},${5},${0.08 + r() * 0.15})`;
    ctx.lineWidth = 1 + r() * 2;
    const x = r() * s;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (r() - 0.5) * 30, s * 0.3, x + (r() - 0.5) * 30, s * 0.7, x + (r() - 0.5) * 10, s);
    ctx.stroke();
  }
};

// vertical flutes, 40 mm pitch over 0.6 m
const fluted: Painter = (ctx, s) => {
  const n = 15, w = s / n;
  for (let i = 0; i < n; i++) {
    const g = ctx.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    g.addColorStop(0, "#a9a6a0");
    g.addColorStop(0.18, "#d8d5cf");
    g.addColorStop(0.6, "#cdcac4");
    g.addColorStop(1, "#9c9993");
    ctx.fillStyle = g;
    ctx.fillRect(i * w, 0, w, s);
  }
};

const flutedWalnut: Painter = (ctx, s, r) => {
  walnut(ctx, s, r);
  const n = 12, w = s / n;
  for (let i = 0; i < n; i++) {
    const g = ctx.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    g.addColorStop(0, "rgba(0,0,0,0.45)");
    g.addColorStop(0.2, "rgba(255,220,180,0.12)");
    g.addColorStop(0.8, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.4)");
    ctx.fillStyle = g;
    ctx.fillRect(i * w, 0, w, s);
  }
};

// teal velvet channel-tufted headboard (chevron), spans 1 m
const tealChannel: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#1f6b73";
  ctx.fillRect(0, 0, s, s);
  noise(ctx, s, r, 0.05, 5000, 2);
  ctx.strokeStyle = "rgba(5,40,45,0.6)";
  ctx.lineWidth = 5;
  for (let i = -8; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(s / 2, i * (s / 8));
    ctx.lineTo(0, i * (s / 8) + s / 2);
    ctx.moveTo(s / 2, i * (s / 8));
    ctx.lineTo(s, i * (s / 8) + s / 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(s / 2 - 3, 0, 6, s);
};

const terrazzo: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#efebe4";
  ctx.fillRect(0, 0, s, s);
  const cols = ["#c0563f", "#2a7c80", "#d4a24c", "#6b6b6b", "#a58a6c", "#1d1d1d"];
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = cols[Math.floor(r() * cols.length)];
    ctx.beginPath();
    const x = r() * s, y = r() * s, a = 2 + r() * 7;
    ctx.ellipse(x, y, a, a * (0.4 + r() * 0.6), r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
};

// 600×1200 mm bathroom tiles over 1.2 m
const bathTile: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#d9d2c6";
  ctx.fillRect(0, 0, s, s);
  noise(ctx, s, r, 0.06, 8000, 3);
  ctx.strokeStyle = "rgba(140,130,118,0.7)";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, s / 2, s);
  ctx.strokeRect(s / 2, 0, s / 2, s);
};

const deck: Painter = (ctx, s, r) => {
  const n = 8, pw = s / n;
  for (let i = 0; i < n; i++) {
    const b = 120 + r() * 25;
    ctx.fillStyle = `rgb(${b + 20},${b - 20},${b - 55})`;
    ctx.fillRect(0, i * pw, s, pw - 4);
    ctx.fillStyle = "#3a2a1c";
    ctx.fillRect(0, i * pw + pw - 4, s, 4);
  }
};

const fabric: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 3) {
    ctx.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.06})`;
    ctx.fillRect(0, y, s, 1);
  }
  noise(ctx, s, r, 0.08, 6000, 2);
};

const plaster: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#bdbdbd";
  ctx.fillRect(0, 0, s, s);
  noise(ctx, s, r, 0.05, 12000, 4);
};

const terracotta: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#a95b43";
  ctx.fillRect(0, 0, s, s);
  noise(ctx, s, r, 0.06, 9000, 3);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = "rgba(60,20,10,0.25)";
    ctx.fillRect((i * s) / 10, 0, 3, s);
  }
};

const asphalt: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#3b3c3e";
  ctx.fillRect(0, 0, s, s);
  noise(ctx, s, r, 0.12, 30000, 2);
};

const grass: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#56733a";
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 14000; i++) {
    const g = 90 + r() * 70;
    ctx.fillStyle = `rgba(${g * 0.55},${g},${g * 0.35},0.5)`;
    ctx.fillRect(r() * s, r() * s, 2, 5);
  }
};

const paving: Painter = (ctx, s, r) => {
  ctx.fillStyle = "#b8ada0";
  ctx.fillRect(0, 0, s, s);
  noise(ctx, s, r, 0.07, 9000, 3);
  ctx.strokeStyle = "rgba(90,80,70,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(0, (i * s) / 4); ctx.lineTo(s, (i * s) / 4); ctx.stroke();
    for (let j = 0; j < 4; j++) {
      const off = i % 2 ? s / 8 : 0;
      ctx.beginPath(); ctx.moveTo(off + (j * s) / 4, (i * s) / 4); ctx.lineTo(off + (j * s) / 4, ((i + 1) * s) / 4); ctx.stroke();
    }
  }
};

function rugTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  const r = rng(seed);
  ctx.fillStyle = "#8f7a68";
  ctx.fillRect(0, 0, 512, 512);
  noise(ctx, 512, r, 0.08, 9000, 2);
  ctx.strokeStyle = "#d9cbb8";
  for (const [inset, w] of [[26, 6], [44, 3], [56, 3]] as const) {
    ctx.lineWidth = w;
    ctx.strokeRect(inset, inset, 512 - inset * 2, 512 - inset * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function screenTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 288;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 288);
  g.addColorStop(0, "#f2b46b"); g.addColorStop(0.55, "#c9715a"); g.addColorStop(1, "#1d2c3a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 288);
  ctx.fillStyle = "#20323d";
  ctx.beginPath(); ctx.moveTo(0, 210);
  for (let x = 0; x <= 512; x += 32) ctx.lineTo(x, 180 + Math.sin(x / 40) * 25);
  ctx.lineTo(512, 288); ctx.lineTo(0, 288); ctx.fill();
  ctx.fillStyle = "rgba(255,240,210,0.9)";
  ctx.beginPath(); ctx.arc(360, 120, 26, 0, Math.PI * 2); ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function artTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = 300; c.height = 400;
  const ctx = c.getContext("2d")!;
  const r = rng(seed);
  ctx.fillStyle = "#efe6d8"; ctx.fillRect(0, 0, 300, 400);
  const cols = ["#c1673f", "#2f6f73", "#d6b27a", "#6b4a35"];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.arc(60 + r() * 180, 80 + r() * 240, 40 + r() * 70, r() * 3, r() * 3 + Math.PI);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function signTexture(text: string, sub: string) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2b2b2d"; ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = "#e7c27a";
  ctx.textAlign = "center";
  ctx.font = "600 118px Georgia, 'Playfair Display', serif";
  ctx.fillText(text, 512, 150);
  ctx.font = "500 44px Georgia, serif";
  ctx.fillText(sub, 512, 215);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

export function createMaterials() {
  const T = {
    marble: canvasTex(1024, 1.2, marble, 11),
    oak: canvasTex(1024, 1.2, oak, 12),
    walnut: canvasTex(512, 1.0, walnut, 13),
    fluted: canvasTex(512, 0.6, fluted, 14),
    flutedWalnut: canvasTex(512, 0.6, flutedWalnut, 15),
    teal: canvasTex(512, 1.0, tealChannel, 16),
    terrazzo: canvasTex(512, 0.6, terrazzo, 17),
    bath: canvasTex(512, 1.2, bathTile, 18),
    deck: canvasTex(512, 1.2, deck, 19),
    fabric: canvasTex(256, 0.4, fabric, 20),
    plaster: canvasTex(512, 2.0, plaster, 21),
    terracotta: canvasTex(512, 1.5, terracotta, 22),
    asphalt: canvasTex(512, 6, asphalt, 23),
    grass: canvasTex(512, 5, grass, 24),
    paving: canvasTex(512, 2.4, paving, 25),
  };

  const M = {
    // ── interior surfaces
    paint: std({ color: "#efebe4", roughness: 0.92 }),
    ceiling: std({ color: "#f6f4f0", roughness: 0.95 }),
    marbleFloor: std({ map: T.marble, roughness: 0.18, metalness: 0.0 }),
    oakFloor: std({ map: T.oak, roughness: 0.45 }),
    bathFloor: std({ map: T.bath, roughness: 0.55, color: "#c9c1b4" }),
    bathWall: std({ map: T.bath, roughness: 0.3 }),
    deck: std({ map: T.deck, roughness: 0.7 }),
    fluted: std({ map: T.fluted, roughness: 0.6 }),
    flutedWalnut: std({ map: T.flutedWalnut, roughness: 0.5 }),
    walnut: std({ map: T.walnut, roughness: 0.45 }),
    walnutDark: std({ map: T.walnut, color: "#7a6656", roughness: 0.4 }),
    teal: std({ map: T.teal, roughness: 0.85 }),
    terrazzo: std({ map: T.terrazzo, roughness: 0.35 }),
    blackMarble: std({ color: "#1e1e20", roughness: 0.15, metalness: 0.1 }),
    whiteMarble: std({ map: T.marble, color: "#ffffff", roughness: 0.15 }),
    // ── soft furnishing
    sofa: std({ map: T.fabric, color: "#d8c9b4", roughness: 0.95 }),
    sofaDark: std({ map: T.fabric, color: "#9b8a78", roughness: 0.95 }),
    terracottaFabric: std({ map: T.fabric, color: "#b0623f", roughness: 0.9 }),
    tealFabric: std({ map: T.fabric, color: "#246e72", roughness: 0.9 }),
    bedFrame: std({ map: T.fabric, color: "#6b4636", roughness: 0.9 }),
    linen: std({ map: T.fabric, color: "#f3efe8", roughness: 0.95 }),
    throwFabric: std({ map: T.fabric, color: "#7d5a48", roughness: 0.95 }),
    greyFabric: std({ map: T.fabric, color: "#5c5e63", roughness: 0.95 }),
    curtain: new THREE.MeshStandardMaterial({ color: "#cdb8a4", roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
    curtainRose: new THREE.MeshStandardMaterial({ color: "#a8756b", roughness: 1, side: THREE.DoubleSide }),
    rug: std({ map: rugTexture(31), roughness: 1 }),
    rugLight: std({ map: rugTexture(32), color: "#d6cdbf", roughness: 1 }),
    // ── hard furnishing
    matteGrey: std({ color: "#9a9893", roughness: 0.55 }),
    cabinetGrey: std({ color: "#a7a59f", roughness: 0.45 }),
    whiteGloss: std({ color: "#f4f2ee", roughness: 0.18 }),
    ceramic: std({ color: "#f7f7f5", roughness: 0.12 }),
    chrome: std({ color: "#d9d9d9", metalness: 1, roughness: 0.12 }),
    brass: std({ color: "#c9a25e", metalness: 1, roughness: 0.28 }),
    black: std({ color: "#1b1b1c", roughness: 0.5 }),
    blackMetal: std({ color: "#202022", metalness: 0.6, roughness: 0.45 }),
    mirror: std({ color: "#e9eef0", metalness: 1, roughness: 0.02 }),
    tvScreen: std({ map: screenTexture(), emissive: new THREE.Color("#ffffff"), emissiveMap: null, emissiveIntensity: 0.0, roughness: 0.2 }),
    art1: std({ map: artTexture(41), roughness: 0.9 }),
    art2: std({ map: artTexture(42), roughness: 0.9 }),
    leaf: std({ color: "#3f6b34", roughness: 0.8 }),
    leafLight: std({ color: "#5d8a45", roughness: 0.8 }),
    pot: std({ color: "#d7d2c8", roughness: 0.7 }),
    // ── glass & light
    glass: new THREE.MeshPhysicalMaterial({ color: "#dfe9ec", metalness: 0, roughness: 0.02, transparent: true, opacity: 0.16, envMapIntensity: 1.2, depthWrite: false }),
    frosted: new THREE.MeshStandardMaterial({ color: "#e9eef0", roughness: 0.5, transparent: true, opacity: 0.55 }),
    showerGlass: new THREE.MeshPhysicalMaterial({ color: "#e4eef0", roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false }),
    alu: std({ color: "#3a3b3e", metalness: 0.7, roughness: 0.35 }),
    bulb: new THREE.MeshStandardMaterial({ color: "#fff4e0", emissive: new THREE.Color("#ffe2b0"), emissiveIntensity: 4 }),
    globe: new THREE.MeshStandardMaterial({ color: "#fff8ee", emissive: new THREE.Color("#ffe6c0"), emissiveIntensity: 2.2, roughness: 0.3 }),
    ledStrip: new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: new THREE.Color("#ffc878"), emissiveIntensity: 3 }),
    // ── exterior
    extWhite: std({ map: T.plaster, color: "#f1ede6", roughness: 0.85 }),
    extGrey: std({ map: T.plaster, color: "#8d8f93", roughness: 0.85 }),
    extCharcoal: std({ map: T.plaster, color: "#55575c", roughness: 0.85 }),
    terracotta: std({ map: T.terracotta, roughness: 0.75 }),
    terracottaDark: std({ map: T.terracotta, color: "#9a7a70", roughness: 0.75 }),
    facadeGlass: std({ color: "#2c3a42", metalness: 0.6, roughness: 0.08, envMapIntensity: 1.6 }),
    facadeGlassLit: std({ color: "#2c3a42", metalness: 0.6, roughness: 0.08, emissive: new THREE.Color("#ffc483"), emissiveIntensity: 0, envMapIntensity: 1.6 }),
    railGlass: new THREE.MeshStandardMaterial({ color: "#a9c3c9", metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }),
    shopGlass: std({ color: "#3a4146", metalness: 0.4, roughness: 0.1, emissive: new THREE.Color("#ffd29a"), emissiveIntensity: 0.15 }),
    sign: std({ map: signTexture("SOLITAIRE", "PALLAZZO"), roughness: 0.6, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0 }),
    signLed: new THREE.MeshStandardMaterial({ color: "#ffb35a", emissive: new THREE.Color("#ff9a3c"), emissiveIntensity: 0 }),
    asphalt: std({ map: T.asphalt, roughness: 0.92 }),
    roadPaint: std({ color: "#e9e6dc", roughness: 0.8 }),
    kerb: std({ color: "#c9c4ba", roughness: 0.9 }),
    paving: std({ map: T.paving, roughness: 0.85 }),
    grass: std({ map: T.grass, roughness: 1 }),
    water: std({ color: "#5d7f8c", metalness: 0.35, roughness: 0.04, envMapIntensity: 4 }),
    poolWater: std({ color: "#3aa6c4", roughness: 0.05, metalness: 0.1, emissive: new THREE.Color("#0a5b78"), emissiveIntensity: 0.15 }),
    courtBlue: std({ color: "#3b6fb0", roughness: 0.8 }),
    courtRed: std({ color: "#c0554a", roughness: 0.8 }),
    trunk: std({ color: "#5a4636", roughness: 1 }),
    canopy: std({ color: "#4c7a3a", roughness: 0.95, flatShading: true }),
    canopyDark: std({ color: "#3a6230", roughness: 0.95, flatShading: true }),
    streetHead: new THREE.MeshStandardMaterial({ color: "#fff1d6", emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: 0 }),
    carBody: std({ color: "#ffffff", metalness: 0.6, roughness: 0.3 }),
    carGlass: std({ color: "#1c2328", metalness: 0.5, roughness: 0.1 }),
    headlight: new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: new THREE.Color("#fff3d8"), emissiveIntensity: 0 }),
    taillight: new THREE.MeshStandardMaterial({ color: "#7a1010", emissive: new THREE.Color("#ff2a2a"), emissiveIntensity: 0 }),
    cityBlock: std({ color: "#cfc8bd", roughness: 0.9 }),
  };
  M.sign.emissiveMap = M.sign.map; // only the gold lettering glows
  M.tvScreen.emissiveMap = M.tvScreen.map;
  M.tvScreen.emissiveIntensity = 0.7;
  return M;
}

export type Materials = ReturnType<typeof createMaterials>;

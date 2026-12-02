// LOCAL PREVIEW ONLY — real-scale furniture (metres). Every piece is a Group whose origin is
// the centre of its footprint on the floor; its "front" faces +Z (bed foot, sofa seat, counter
// front). Sizes follow standard Indian residential dimensions.
import * as THREE from "three";
import { cyl, part, soft, sphere, rng } from "./core";
import type { Materials } from "./materials";

const g = () => new THREE.Group();

/** King 1.83 × 2.03 m (queen 1.52) upholstered bed with tall panel headboard. */
export function bed(M: Materials, width = 1.83, len = 2.03) {
  const o = g();
  o.add(soft(width + 0.12, 0.32, len + 0.06, 0.05, M.bedFrame, 0, 0.08, 0.03)); // base
  for (const x of [-1, 1]) for (const z of [-1, 1]) o.add(cyl(0.025, 0.02, 0.08, M.brass, x * (width / 2 - 0.05), 0, z * (len / 2 - 0.05)));
  o.add(soft(width, 0.24, len - 0.05, 0.06, M.linen, 0, 0.36, 0.04)); // mattress
  o.add(soft(width + 0.06, 0.06, len * 0.55, 0.03, M.throwFabric, 0, 0.58, len * 0.2)); // duvet runner
  o.add(soft(width + 0.04, 0.05, len * 0.72, 0.025, M.linen, 0, 0.555, len * 0.12)); // duvet
  for (const x of [-0.45, 0.45]) {
    o.add(soft(0.62, 0.16, 0.36, 0.07, M.linen, x * (width / 1.83), 0.6, -len / 2 + 0.28));
    o.add(soft(0.5, 0.14, 0.12, 0.05, M.greyFabric, x * (width / 1.83), 0.66, -len / 2 + 0.45));
  }
  o.add(soft(width + 0.2, 1.15, 0.14, 0.06, M.bedFrame, 0, 0.1, -len / 2 - 0.02)); // headboard
  return o;
}

export function sideTable(M: Materials) {
  const o = g();
  o.add(part(0.45, 0.42, 0.4, M.walnut, 0, 0.08, 0));
  o.add(part(0.45, 0.02, 0.4, M.whiteMarble, 0, 0.5, 0));
  for (const x of [-0.19, 0.19]) o.add(cyl(0.012, 0.012, 0.08, M.brass, x, 0, 0.15));
  // table lamp
  o.add(cyl(0.05, 0.07, 0.04, M.brass, 0.08, 0.52, -0.05));
  o.add(cyl(0.008, 0.008, 0.28, M.brass, 0.08, 0.56, -0.05));
  o.add(sphere(0.09, M.globe, 0.08, 0.9, -0.05));
  return o;
}

/** Floor-to-loft wardrobe, 600 mm deep. */
export function wardrobe(M: Materials, w: number, h = 2.4) {
  const o = g();
  o.add(part(w, h, 0.6, M.walnut, 0, 0, 0));
  const doors = Math.max(2, Math.round(w / 0.5));
  for (let i = 1; i < doors; i++) o.add(part(0.006, h - 0.05, 0.02, M.black, -w / 2 + (i * w) / doors, 0.02, 0.305));
  for (let i = 0; i < doors; i++) o.add(part(0.015, 0.5, 0.02, M.brass, -w / 2 + ((i + 0.5) * w) / doors + (i % 2 ? -0.06 : 0.06), 0.95, 0.32));
  return o;
}

export function sofa3(M: Materials, w = 2.4) {
  const o = g();
  o.add(soft(w, 0.24, 0.95, 0.06, M.sofa, 0, 0.12, 0));
  o.add(soft(w, 0.48, 0.22, 0.09, M.sofa, 0, 0.12, -0.37));
  for (const x of [-1, 1]) o.add(soft(0.22, 0.32, 0.95, 0.09, M.sofa, x * (w / 2 - 0.11), 0.12, 0));
  const seats = 3;
  for (let i = 0; i < seats; i++) {
    const x = -w / 2 + 0.22 + ((i + 0.5) * (w - 0.44)) / seats;
    o.add(soft((w - 0.44) / seats - 0.02, 0.16, 0.68, 0.07, M.sofa, x, 0.36, 0.09));
    o.add(soft((w - 0.44) / seats - 0.04, 0.4, 0.16, 0.08, M.sofa, x, 0.5, -0.2));
  }
  o.add(soft(0.42, 0.38, 0.12, 0.08, M.tealFabric, -w / 2 + 0.45, 0.52, -0.08).rotateZ(0.15));
  o.add(soft(0.42, 0.38, 0.12, 0.08, M.sofaDark, w / 2 - 0.45, 0.52, -0.08).rotateZ(-0.15));
  o.add(part(w - 0.1, 0.1, 0.85, M.black, 0, 0, 0)); // plinth
  return o;
}

export function armchair(M: Materials, mat = M.terracottaFabric) {
  const o = g();
  o.add(cyl(0.22, 0.26, 0.06, M.blackMetal, 0, 0, 0));
  o.add(soft(0.8, 0.3, 0.8, 0.12, mat, 0, 0.08, 0));
  o.add(soft(0.82, 0.55, 0.2, 0.1, mat, 0, 0.3, -0.32));
  for (const x of [-1, 1]) o.add(soft(0.18, 0.32, 0.72, 0.08, mat, x * 0.33, 0.3, 0));
  return o;
}

export function coffeeTable(M: Materials) {
  const o = g();
  o.add(cyl(0.2, 0.2, 0.32, M.blackMarble, 0, 0, 0, 32));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 48), M.whiteMarble);
  top.scale.z = 0.7;
  top.position.y = 0.345;
  top.castShadow = top.receiveShadow = true;
  o.add(top);
  o.add(cyl(0.05, 0.06, 0.16, M.black, 0.18, 0.37, 0));
  o.add(part(0.22, 0.04, 0.16, M.terracottaFabric, -0.15, 0.37, 0.05));
  return o;
}

/** Floating TV console + 65" TV on a fluted feature wall (front faces +Z). */
export function tvWall(M: Materials, w = 2.6) {
  const o = g();
  o.add(part(w, 0.32, 0.42, M.walnut, 0, 0.32, 0.21));
  o.add(part(w, 0.02, 0.43, M.blackMarble, 0, 0.64, 0.215));
  o.add(part(1.45, 0.83, 0.05, M.black, 0, 1.05, 0.04)); // 65" TV
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.8), M.tvScreen);
  screen.position.set(0, 1.465, 0.066);
  o.add(screen);
  o.add(part(0.3, 0.06, 0.2, M.black, -0.6, 0.66, 0.2)); // soundbar/books
  o.add(cyl(0.06, 0.05, 0.22, M.pot, 0.9, 0.66, 0.2));
  o.add(part(w, 0.012, 0.012, M.ledStrip, 0, 0.3, 0.4)); // under-console LED
  return o;
}

export function rug(M: Materials, w: number, d: number, light = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), light ? M.rugLight : M.rug);
  m.position.y = 0.006;
  m.receiveShadow = true;
  const o = g();
  o.add(m);
  return o;
}

/** Twin gold ring chandelier (living render). Hangs from ceiling height `h`. */
export function ringChandelier(M: Materials, h: number) {
  const o = g();
  for (const [r, y] of [[0.42, h - 0.75], [0.3, h - 0.62]] as const) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 12, 64), M.brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    o.add(ring);
    const glow = new THREE.Mesh(new THREE.TorusGeometry(r, 0.01, 8, 64), M.ledStrip);
    glow.rotation.x = Math.PI / 2;
    glow.position.y = y - 0.016;
    o.add(glow);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    o.add(cyl(0.002, 0.002, 0.75, M.black, Math.cos(a) * 0.42, h - 0.75, Math.sin(a) * 0.42, 4));
  }
  o.add(cyl(0.06, 0.06, 0.02, M.brass, 0, h - 0.02, 0));
  return o;
}

export function pendantGlobes(M: Materials, h: number, n = 3, spread = 0.35) {
  const o = g();
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * spread;
    const drop = 0.55 + (i % 2) * 0.25;
    o.add(cyl(0.003, 0.003, drop, M.black, x, h - drop, 0, 4));
    o.add(sphere(0.08, M.globe, x, h - drop - 0.06, 0));
  }
  o.add(part(spread * n, 0.02, 0.08, M.brass, 0, h - 0.02, 0));
  return o;
}

/** Black ceiling track with spot heads (both renders). */
export function trackLight(M: Materials, len: number, h: number, heads = 4) {
  const o = g();
  o.add(part(len, 0.035, 0.035, M.black, 0, h - 0.035, 0));
  for (let i = 0; i < heads; i++) {
    const x = -len / 2 + ((i + 0.5) * len) / heads;
    const head = cyl(0.028, 0.028, 0.12, M.black, x, h - 0.16, 0);
    head.rotation.z = 0.35 * (i % 2 ? 1 : -1);
    o.add(head);
    o.add(sphere(0.02, M.bulb, x + (i % 2 ? -0.04 : 0.04), h - 0.17, 0));
  }
  return o;
}

export function floorLamp(M: Materials) {
  const o = g();
  o.add(cyl(0.16, 0.16, 0.02, M.black, 0, 0, 0));
  for (const [dx, dz] of [[0, 0], [0.08, 0.05], [-0.07, 0.06]]) {
    const leg = cyl(0.007, 0.007, 1.55, M.black, dx * 0.3, 0, dz * 0.3);
    leg.rotation.set(dz, 0, -dx);
    o.add(leg);
  }
  for (const [y, x] of [[1.25, 0.06], [1.45, -0.05], [1.62, 0.04]]) o.add(sphere(0.075, M.globe, x, y, 0));
  return o;
}

export function plant(M: Materials, h = 1.3, seed = 1) {
  const o = g();
  const r = rng(seed);
  o.add(cyl(0.2, 0.15, 0.42, M.pot, 0, 0, 0));
  o.add(cyl(0.012, 0.015, h * 0.6, M.trunk, 0, 0.4, 0, 6));
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + r() * 0.12, 0), i % 2 ? M.leaf : M.leafLight);
    leaf.position.set((r() - 0.5) * 0.5, 0.5 + h * 0.45 + r() * h * 0.45, (r() - 0.5) * 0.5);
    leaf.scale.set(1, 0.7, 1);
    leaf.castShadow = true;
    o.add(leaf);
  }
  return o;
}

/** 6-seater 1.8 × 0.9 m marble dining table with teal + terracotta chairs. */
export function diningSet(M: Materials) {
  const o = g();
  o.add(part(1.8, 0.04, 0.9, M.whiteMarble, 0, 0.72, 0));
  for (const x of [-0.6, 0.6]) o.add(part(0.08, 0.72, 0.6, M.blackMetal, x, 0, 0));
  const chair = (mat: THREE.Material) => {
    const c = g();
    c.add(soft(0.48, 0.08, 0.46, 0.03, mat, 0, 0.42, 0));
    const back = soft(0.48, 0.42, 0.06, 0.03, mat, 0, 0.5, -0.22);
    back.rotation.x = -0.12;
    c.add(back);
    for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.18]) c.add(cyl(0.012, 0.01, 0.42, M.blackMetal, x, 0, z, 8));
    return c;
  };
  const mats = [M.tealFabric, M.terracottaFabric, M.tealFabric];
  for (let i = 0; i < 3; i++) {
    const x = -0.6 + i * 0.6;
    const a = chair(mats[i]); a.position.set(x, 0, -0.68); o.add(a);
    const b = chair(mats[(i + 1) % 3]); b.position.set(x, 0, 0.68); b.rotation.y = Math.PI; o.add(b);
  }
  o.add(cyl(0.08, 0.06, 0.18, M.pot, 0, 0.76, 0));
  for (let i = 0; i < 5; i++) o.add(sphere(0.05, i % 2 ? M.leafLight : M.leaf, (i - 2) * 0.04, 1.0 + (i % 2) * 0.05, (i % 3) * 0.03));
  return o;
}

/** Straight modular kitchen run: 900 mm counter, 600 mm deep, walnut uppers, terrazzo backsplash. */
export function kitchenRun(M: Materials, len: number, opts: { windowFrom?: number; windowTo?: number; sinkAt?: number; hobAt?: number } = {}) {
  const o = g();
  o.add(part(len, 0.1, 0.56, M.black, 0, 0, 0.02)); // toe kick
  o.add(part(len, 0.76, 0.58, M.cabinetGrey, 0, 0.1, 0));
  const doors = Math.round(len / 0.6);
  for (let i = 1; i < doors; i++) o.add(part(0.006, 0.7, 0.01, M.black, -len / 2 + (i * len) / doors, 0.13, 0.29));
  o.add(part(len + 0.02, 0.04, 0.62, M.blackMarble, 0, 0.86, 0.01)); // counter
  o.add(part(len, 0.6, 0.015, M.terrazzo, 0, 0.9, -0.3)); // backsplash
  // sink + tap
  const sx = opts.sinkAt ?? -len / 2 + 0.9, hx = opts.hobAt ?? len / 2 - 0.65;
  o.add(part(0.6, 0.01, 0.42, M.chrome, sx, 0.9, 0.04));
  o.add(cyl(0.012, 0.012, 0.32, M.chrome, sx, 0.9, -0.2));
  o.add(part(0.02, 0.02, 0.18, M.chrome, sx, 1.2, -0.12));
  // hob + chimney
  o.add(part(0.75, 0.012, 0.5, M.black, hx, 0.9, 0.02));
  for (const [dx, dz] of [[-0.2, -0.1], [0.2, -0.1], [0, 0.12]]) o.add(cyl(0.07, 0.07, 0.015, M.blackMetal, hx + dx, 0.912, dz));
  o.add(part(0.9, 0.08, 0.5, M.blackMetal, hx, 1.65, -0.05));
  o.add(part(0.3, 0.7, 0.3, M.blackMetal, hx, 1.73, -0.15));
  // uppers (skip window span)
  const wf = opts.windowFrom ?? 1e9, wt = opts.windowTo ?? -1e9;
  const uppers: [number, number][] = [];
  let cur = -len / 2;
  if (wf < len / 2 && wt > -len / 2) {
    if (wf > cur) uppers.push([cur, wf]);
    cur = wt;
  }
  uppers.push([cur, len / 2]);
  for (const [a, b] of uppers) {
    if (b - a < 0.25) continue;
    o.add(part(b - a, 0.75, 0.35, M.walnut, (a + b) / 2, 1.55, -0.13));
    o.add(part(b - a, 0.012, 0.012, M.ledStrip, (a + b) / 2, 1.54, 0.02));
  }
  return o;
}

export function tallUnit(M: Materials, w = 0.7, h = 2.3) {
  const o = g();
  o.add(part(w, h, 0.62, M.cabinetGrey, 0, 0, 0));
  o.add(part(0.6, 0.6, 0.02, M.blackMetal, 0, 0.95, 0.31)); // built-in oven
  o.add(part(0.5, 0.35, 0.025, M.black, 0, 1.08, 0.32));
  o.add(part(0.015, 0.6, 0.02, M.chrome, w / 2 - 0.06, 0.2, 0.33));
  return o;
}

/** Wall-hung WC, back against −Z. */
export function wc(M: Materials) {
  const o = g();
  o.add(part(0.36, 0.05, 0.12, M.ceramic, 0, 0.2, -0.24)); // cistern plate
  o.add(part(0.4, 1.0, 0.12, M.whiteGloss, 0, 0, -0.26)); // concealed cistern panel
  o.add(part(0.18, 0.1, 0.02, M.chrome, 0, 0.98, -0.195));
  o.add(soft(0.36, 0.32, 0.5, 0.12, M.ceramic, 0, 0.12, 0.03));
  o.add(soft(0.37, 0.03, 0.5, 0.02, M.whiteGloss, 0, 0.44, 0.03));
  return o;
}

/** Vanity with vessel basin + mirror; back against −Z. */
export function vanity(M: Materials, w = 0.8) {
  const o = g();
  o.add(part(w, 0.32, 0.46, M.walnut, 0, 0.5, 0));
  o.add(part(w + 0.02, 0.03, 0.48, M.whiteMarble, 0, 0.82, 0));
  o.add(cyl(0.2, 0.17, 0.14, M.ceramic, 0, 0.85, 0.02, 32));
  o.add(cyl(0.012, 0.012, 0.25, M.chrome, 0, 0.85, -0.18));
  o.add(part(0.02, 0.02, 0.14, M.chrome, 0, 1.08, -0.12));
  o.add(part(w * 0.85, 0.75, 0.02, M.mirror, 0, 1.15, -0.22));
  o.add(part(w * 0.85 + 0.03, 0.012, 0.012, M.ledStrip, 0, 1.92, -0.21));
  return o;
}

/** Shower: glass screen along +X edge of a w×d tray, rain head at the back. */
export function shower(M: Materials, w = 0.9, d = 0.9) {
  const o = g();
  o.add(part(w, 0.03, d, M.blackMarble, 0, 0, 0));
  // glass screen along the open front (+Z), covering 60 % of the width
  const sw = w * 0.6;
  const screen = new THREE.Mesh(new THREE.BoxGeometry(sw, 2.0, 0.008), M.showerGlass);
  screen.position.set(w / 2 - sw / 2, 1.03, d / 2);
  o.add(screen);
  o.add(part(0.02, 2.0, 0.02, M.blackMetal, w / 2 - 0.01, 0.03, d / 2));
  o.add(part(0.02, 2.0, 0.02, M.blackMetal, w / 2 - sw, 0.03, d / 2));
  o.add(cyl(0.012, 0.012, 1.1, M.blackMetal, 0, 1.1, -d / 2 + 0.03));
  o.add(cyl(0.13, 0.13, 0.015, M.blackMetal, 0, 2.15, -d / 2 + 0.17));
  o.add(part(0.02, 0.02, 0.17, M.blackMetal, 0, 2.18, -d / 2 + 0.1));
  return o;
}

export function washingMachine(M: Materials) {
  const o = g();
  o.add(part(0.6, 0.85, 0.6, M.whiteGloss, 0, 0, 0));
  const door = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 12, 32), M.chrome);
  door.position.set(0, 0.45, 0.305);
  o.add(door);
  o.add(cyl(0.15, 0.15, 0.01, M.carGlass, 0, 0.45, 0.3).rotateX(Math.PI / 2));
  return o;
}

/** Walnut puja mandir with backlit arch niche (living render). */
export function pujaUnit(M: Materials, w = 0.9) {
  const o = g();
  o.add(part(w, 0.9, 0.45, M.walnut, 0, 0, 0));
  o.add(part(w, 1.4, 0.06, M.walnut, 0, 0.9, -0.2));
  const arch = new THREE.Mesh(new THREE.CircleGeometry(w * 0.32, 32, 0, Math.PI), M.ledStrip);
  arch.position.set(0, 1.55, -0.165);
  o.add(arch);
  o.add(part(w * 0.64, 0.6, 0.01, M.ledStrip, 0, 0.95, -0.165));
  o.add(part(w * 0.66, 0.012, 0.3, M.brass, 0, 0.9, 0));
  o.add(cyl(0.05, 0.08, 0.28, M.brass, 0, 0.912, -0.05)); // idol silhouette
  o.add(sphere(0.05, M.brass, 0, 1.24, -0.05));
  for (const x of [-0.25, 0.25]) o.add(sphere(0.018, M.bulb, x, 0.94, 0.1));
  return o;
}

export function shoeCabinet(M: Materials, w = 1.2) {
  const o = g();
  o.add(part(w, 0.9, 0.35, M.walnut, 0, 0.12, 0));
  o.add(part(w, 0.03, 0.36, M.whiteMarble, 0, 1.02, 0));
  o.add(part(w * 0.6, 0.9, 0.02, M.mirror, 0, 1.25, -0.17));
  o.add(part(w, 0.012, 0.012, M.ledStrip, 0, 0.1, 0.1));
  return o;
}

export function loungeChair(M: Materials) {
  const o = g();
  o.add(soft(0.7, 0.12, 0.7, 0.05, M.sofa, 0, 0.3, 0));
  const back = soft(0.7, 0.5, 0.1, 0.05, M.sofa, 0, 0.38, -0.3);
  back.rotation.x = -0.25;
  o.add(back);
  for (const x of [-0.32, 0.32]) o.add(part(0.04, 0.32, 0.7, M.walnut, x, 0, 0));
  return o;
}

export function sideStool(M: Materials) {
  const o = g();
  o.add(cyl(0.22, 0.22, 0.03, M.walnut, 0, 0.45, 0));
  o.add(cyl(0.03, 0.03, 0.45, M.blackMetal, 0, 0, 0));
  o.add(cyl(0.16, 0.16, 0.02, M.blackMetal, 0, 0, 0));
  return o;
}

/** Soft pleated curtain panel (front faces +Z), hung from `top`. */
export function curtain(M: Materials, w: number, h: number, mat = M.curtain) {
  const geo = new THREE.PlaneGeometry(w, h, Math.max(8, Math.round(w * 30)), 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) / w) * Math.PI * w * 10) * 0.035);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.position.y = h / 2;
  const o = g();
  o.add(m);
  return o;
}

export function artFrame(M: Materials, w: number, h: number, art = M.art1) {
  const o = g();
  o.add(part(w + 0.04, h + 0.04, 0.03, M.brass, 0, -0.02, 0));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), art);
  p.position.set(0, h / 2, 0.017);
  o.add(p);
  return o;
}

/** Cove: a lowered gypsum border with an upward LED line, for a room w×d at ceiling h. */
export function coveCeiling(M: Materials, w: number, d: number, h: number, band = 0.45) {
  const o = g();
  const y0 = h - 0.15;
  const add = (x0: number, z0: number, x1: number, z1: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.15, z1 - z0), M.ceiling);
    m.position.set((x0 + x1) / 2, y0 + 0.075, (z0 + z1) / 2);
    m.receiveShadow = true;
    o.add(m);
  };
  add(-w / 2, -d / 2, w / 2, -d / 2 + band);
  add(-w / 2, d / 2 - band, w / 2, d / 2);
  add(-w / 2, -d / 2 + band, -w / 2 + band, d / 2 - band);
  add(w / 2 - band, -d / 2 + band, w / 2, d / 2 - band);
  const led = (x0: number, z0: number, x1: number, z1: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.012, x1 - x0), 0.012, Math.max(0.012, z1 - z0)), M.ledStrip);
    m.position.set((x0 + x1) / 2, y0 + 0.16, (z0 + z1) / 2);
    o.add(m);
  };
  const i = band - 0.02;
  led(-w / 2 + i, -d / 2 + i, w / 2 - i, -d / 2 + i);
  led(-w / 2 + i, d / 2 - i, w / 2 - i, d / 2 - i);
  led(-w / 2 + i, -d / 2 + i, -w / 2 + i, d / 2 - i);
  led(w / 2 - i, -d / 2 + i, w / 2 - i, d / 2 - i);
  return o;
}

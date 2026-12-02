// LOCAL PREVIEW ONLY — Solitaire Pallazzo exterior, modelled on the project renders:
// three G+14 towers with full-height terracotta fins and crown frames, glass balconies with
// planters, a G+1 retail podium on the main road, gate portal, garden, river and city backdrop.
import * as THREE from "three";
import { ft, rng } from "./core";
import type { Materials } from "./materials";

export const TOWER_SPACING = ft(92);
export const TOWER_W = ft(86.6);
export const TOWER_D = ft(67.4);
export const FLAT_FLOOR = 7;
export const floorY = (f: number) => (f <= 0 ? 0 : 3.6 + (f - 1) * 3.0);
export const ROOF_Y = floorY(15);

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const canopyGeo = new THREE.IcosahedronGeometry(1, 1);
const trunkGeo = new THREE.CylinderGeometry(0.12, 0.18, 1, 6);
trunkGeo.translate(0, 0.5, 0);
const poleGeo = new THREE.CylinderGeometry(0.07, 0.1, 1, 8);
poleGeo.translate(0, 0.5, 0);

/** Collects instances per (geometry, material) and emits one InstancedMesh each. */
class Batch {
  private sets = new Map<string, { geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4[]; cast: boolean }>();
  private ids = new WeakMap<object, number>();
  private n = 0;
  private id(o: object) {
    if (!this.ids.has(o)) this.ids.set(o, this.n++);
    return this.ids.get(o)!;
  }
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m: THREE.Matrix4, cast = true) {
    const k = `${this.id(geo)}:${this.id(mat)}:${cast}`;
    if (!this.sets.has(k)) this.sets.set(k, { geo, mat, m: [], cast });
    this.sets.get(k)!.m.push(m);
  }
  /** Box from min/max corners in metres. */
  box(mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, cast = true) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
      new THREE.Quaternion(),
      new THREE.Vector3(Math.max(0.001, Math.abs(x1 - x0)), Math.max(0.001, Math.abs(y1 - y0)), Math.max(0.001, Math.abs(z1 - z0))),
    );
    this.add(unitBox, mat, m, cast);
  }
  build(name: string) {
    const g = new THREE.Group();
    g.name = name;
    for (const s of this.sets.values()) {
      const im = new THREE.InstancedMesh(s.geo, s.mat, s.m.length);
      s.m.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = s.cast;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      g.add(im);
    }
    return g;
  }
}

type Rect = [number, number, number, number]; // feet, x0 z0 x1 z1
interface Unit { flipX: boolean; flipZ: boolean }
const UNITS: Unit[] = [
  { flipX: false, flipZ: false }, // 301 — the furnished flat when tower A / floor 7
  { flipX: true, flipZ: false },
  { flipX: false, flipZ: true },
  { flipX: true, flipZ: true },
];

function mapRect(r: Rect, u: Unit): Rect {
  let [x0, z0, x1, z1] = r;
  if (u.flipX) [x0, x1] = [86.6 - x1, 86.6 - x0];
  if (u.flipZ) [z0, z1] = [67.4 - z1, 67.4 - z0];
  return [x0, z0, x1, z1];
}

export interface Car { obj: THREE.Group; lane: number; speed: number; offset: number }
export interface ExteriorBuild {
  group: THREE.Group;
  /** The furnished flat's facade, shown only when the interior is hidden. */
  patch: THREE.Group;
  cars: Car[];
  update: (t: number) => void;
}

export function buildExterior(M: Materials): ExteriorBuild {
  const main = new Batch();
  const patch = new Batch();
  const r = rng(77);
  const group = new THREE.Group();
  group.name = "exterior";

  for (let t = 0; t < 3; t++) {
    const ox = t * TOWER_SPACING;
    const X = (v: number) => ox + ft(v);
    const Z = (v: number) => ft(v);

    // ── residential floors ───────────────────────────────────────────────────────────────
    for (let f = 1; f <= 14; f++) {
      const y = floorY(f);
      UNITS.forEach((u, ui) => {
        const B = t === 0 && f === FLAT_FLOOR && ui === 0 ? patch : main;
        const R = (rect: Rect) => mapRect(rect, u);
        const box = (mat: THREE.Material, rect: Rect, y0: number, y1: number, cast = true) => {
          const [a, b, c, d] = R(rect);
          B.box(mat, X(a), y0, Z(b), X(c), y1, Z(d), cast);
        };
        // building mass behind the glass (living recess cut out)
        box(M.extWhite, [0, 0, 21.25, 24], y, y + 3.0);
        box(M.extWhite, [21.25, 3.5, 32.75, 24], y, y + 3.0);
        box(M.extWhite, [32.75, 0, 43, 24], y, y + 3.0);
        // balcony slabs (white bands) + glass railing + alu cap
        box(M.extWhite, [0, -2, 43, 0], y - 0.22, y);
        box(M.extWhite, [21.25, -2, 32.75, 3.5], y - 0.22, y);
        box(M.railGlass, [0, -2.05, 43, -1.95], y, y + 1.0, false);
        box(M.alu, [0, -2.1, 43, -1.9], y + 1.0, y + 1.05);
        // charcoal gable cladding + gable window
        box(M.extCharcoal, [-0.35, 0, 0, 24], y, y + 3.0);
        box(Math.abs(Math.sin(f * 7.1 + t * 3 + ui)) > 0.45 ? M.facadeGlassLit : M.facadeGlass, [-0.45, 4.5, -0.35, 9.5], y + 0.75, y + 2.25);
        // sliding doors on the facade (dark glass, some lit at night)
        const panes: [Rect, number][] = [[[2.4, -0.15, 8.4, -0.05], 2.4], [[13, -0.15, 19, -0.05], 2.4], [[22.25, 3.35, 31.75, 3.45], 2.55], [[35, -0.15, 41, -0.05], 2.4]];
        panes.forEach(([rect, head], pi) => {
          const lit = Math.abs(Math.sin(f * 12.9898 + t * 78.233 + ui * 37.7 + pi * 3.1)) > 0.42;
          box(lit ? M.facadeGlassLit : M.facadeGlass, rect, y + 0.05, y + head);
          // planters on the railing edge
          if (r() < 0.38) {
            const [a, b, c] = R([rect[0] + 0.5, -1.95, rect[2] - 0.5, -1.4]);
            const z = Z(b) + (u.flipZ ? -0.15 : 0.15);
            B.box(M.extCharcoal, X(a), y, z - 0.18, X(c), y + 0.45, z + 0.18);
            for (let k = 0; k < 3; k++) {
              const cx = X(a) + ((k + 0.5) / 3) * (X(c) - X(a));
              const s = 0.32 + r() * 0.2;
              B.add(canopyGeo, k % 2 ? M.canopy : M.canopyDark, new THREE.Matrix4().compose(new THREE.Vector3(cx, y + 0.55 + s * 0.4, z), new THREE.Quaternion(), new THREE.Vector3(s * 1.3, s, s)));
            }
          }
        });
      });
    }

    // ── stair / lift core (full height, rising above the roof as the machine room) ───────
    main.box(M.extWhite, X(17), 0, Z(24), X(64), ROOF_Y + 3.2, Z(43.4));
    for (const zz of [24, 43.4]) main.box(M.facadeGlass, X(18), 3.6, Z(zz) + (zz === 24 ? -0.05 : 0.05), X(30), ROOF_Y, Z(zz), false);

    // ── ground floor: stilt parking + lobby ───────────────────────────────────────────────
    for (const cx of [0, 10.75, 21.25, 32.75, 43.3, 53.85, 65.35, 75.85, 86.6])
      for (const cz of [0, 12, 24, 43.4, 55.4, 67.4]) main.box(M.extGrey, X(cx) - 0.3, 0, Z(cz) - 0.3, X(cx) + 0.3, 3.6, Z(cz) + 0.3);
    main.box(M.shopGlass, X(33.4), 0, Z(43.4), X(53.2), 3.4, Z(44), false);
    main.box(M.extWhite, X(-1), 3.38, Z(-2), X(87.6), 3.6, Z(69.4)); // podium slab of floor 1

    // ── terracotta fins (front & back) ────────────────────────────────────────────────────
    const finTop = ROOF_Y + 4.6;
    for (const side of [0, 1]) {
      const zIn = side ? Z(69.4) : Z(-2), zOut = side ? Z(72.6) : Z(-5.2);
      const z0 = Math.min(zIn, zOut), z1 = Math.max(zIn, zOut);
      for (const fx of [0, 21.25, 32.75, 43.3, 53.85, 65.35, 86.6]) {
        const wide = fx === 0 || fx === 86.6 || fx === 43.3;
        const hw = wide ? 0.35 : 0.25;
        main.box(M.terracotta, X(fx) - hw, 3.6, z0, X(fx) + hw, finTop, z1);
      }
      for (const fx of [10.75, 75.85]) main.box(M.terracotta, X(fx) - 0.12, 3.6, z0 + (side ? 0 : 0.5), X(fx) + 0.12, ROOF_Y + 1.2, z1 - (side ? 0.5 : 0));
      // crown beam + under-glow
      main.box(M.terracotta, X(-1), finTop - 1.3, z0, X(87.6), finTop, z1);
      main.box(M.signLed, X(0), finTop - 1.34, z0 + 0.2, X(86.6), finTop - 1.3, z1 - 0.2, false);
    }
    // crown side returns
    for (const fx of [0, 86.6]) main.box(M.terracotta, X(fx) - 0.35, finTop - 1.3, Z(-5.2), X(fx) + 0.35, finTop, Z(72.6));
    // pergola slats across the roof
    for (let sx = 6; sx < 82; sx += 4) main.box(M.terracottaDark, X(sx) - 0.08, finTop - 0.5, Z(-2), X(sx) + 0.08, finTop - 0.3, Z(69.4));

    // ── roof: slab, parapet, amenities ────────────────────────────────────────────────────
    main.box(M.extWhite, X(-0.5), ROOF_Y, Z(-2), X(87.1), ROOF_Y + 0.25, Z(69.4));
    for (const [a, b, c, d] of [[-0.5, -2, 87.1, -1.3], [-0.5, 68.7, 87.1, 69.4], [-0.5, -2, 0.2, 69.4], [86.4, -2, 87.1, 69.4]] as Rect[])
      main.box(M.extWhite, X(a), ROOF_Y, Z(b), X(c), ROOF_Y + 1.15, Z(d));
    const court = t === 1 ? M.courtBlue : t === 2 ? M.courtRed : M.deck;
    main.box(court, X(4), ROOF_Y + 0.25, Z(48), X(15), ROOF_Y + 0.27, Z(66), false);
    main.box(M.grass, X(68), ROOF_Y + 0.25, Z(2), X(84), ROOF_Y + 0.3, Z(20), false);
  }

  // ── podium: G+1 retail strip on the main road ────────────────────────────────────────────
  const pz0 = 24, pz1 = 36.3, px0 = -8, px1 = 2 * TOWER_SPACING + TOWER_W + 8;
  main.box(M.paving, px0, 0, pz0, px1, 0.3, pz1 + 0.2);
  main.box(M.extWhite, px0, 0.3, pz0, px1, 8.2, 33.4); // back of house
  main.box(M.extWhite, px0, 4.0, pz0, px1, 4.45, pz1); // first-floor slab
  main.box(M.extWhite, px0, 8.2, pz0, px1, 8.65, pz1); // roof slab
  main.box(M.terracotta, px0 - 0.3, 8.65, pz1 - 0.9, px1 + 0.3, 9.8, pz1 + 0.1); // fascia
  main.box(M.signLed, px0, 8.6, pz1 - 0.6, px1, 8.66, pz1 - 0.2, false);
  for (let x = px0; x <= px1 + 0.01; x += 6) {
    main.box(M.terracotta, x - 0.4, 0.3, pz1 - 0.8, x + 0.4, 8.65, pz1);
    if (x + 6 > px1 + 0.01) break;
    main.box(M.shopGlass, x + 0.4, 0.3, 33.4, x + 5.6, 3.55, 33.5, false);
    main.box(M.black, x + 0.4, 3.55, 33.35, x + 5.6, 4.0, 33.6);
    main.box(M.signLed, x + 1.2, 3.62, 33.6, x + 4.8, 3.66, 33.66, false);
    main.box(M.shopGlass, x + 0.4, 4.45, 33.4, x + 5.6, 7.9, 33.5, false);
    main.box(M.railGlass, x + 0.4, 4.45, pz1 - 0.9, x + 5.6, 5.5, pz1 - 0.85, false);
    for (const mx of [1.8, 3.0, 4.2]) main.box(M.alu, x + mx - 0.03, 0.3, 33.5, x + mx + 0.03, 3.55, 33.56);
    // terrace planters
    main.box(M.extCharcoal, x + 1, 8.65, pz1 - 1.8, x + 5, 9.2, pz1 - 1.0);
    for (let k = 0; k < 3; k++) {
      const s = 0.45 + r() * 0.25;
      main.add(canopyGeo, k % 2 ? M.canopy : M.canopyDark, new THREE.Matrix4().compose(new THREE.Vector3(x + 1.6 + k * 1.4, 9.4 + s * 0.4, pz1 - 1.4), new THREE.Quaternion(), new THREE.Vector3(s * 1.4, s, s)));
    }
  }

  // ── gate portal with signage ──────────────────────────────────────────────────────────────
  const gx0 = -20, gx1 = -10.5;
  main.box(M.terracotta, gx0 - 1.2, 0, 34.5, gx0, 9.5, 36.5);
  main.box(M.terracotta, gx1, 0, 34.5, gx1 + 1.2, 9.5, 36.5);
  main.box(M.terracotta, gx0 - 1.6, 7.0, 34.2, gx1 + 1.6, 9.9, 36.8);
  main.box(M.signLed, gx0 - 1.2, 6.96, 34.6, gx1 + 1.2, 7.0, 36.4, false);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(gx1 - gx0 - 0.6, (gx1 - gx0 - 0.6) / 4), M.sign);
  sign.position.set((gx0 + gx1) / 2, 8.45, 36.82);
  group.add(sign);
  main.box(M.paving, gx0 - 2, 0, 8, gx1 + 2, 0.08, 40);

  // ── ground: site paving, garden, road, river, backdrop ──────────────────────────────────
  const ground = new THREE.Mesh(new THREE.CircleGeometry(2600, 64), M.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.06;
  ground.receiveShadow = true;
  group.add(ground);
  main.box(M.paving, -24, -0.05, -6, 104, 0.02, 24, false);
  // road
  main.box(M.asphalt, -900, -0.04, 40, 900, 0.03, 54, false);
  main.box(M.paving, -900, -0.04, 36.5, 900, 0.15, 40, false);
  main.box(M.paving, -900, -0.04, 54, 900, 0.15, 57.5, false);
  main.box(M.kerb, -900, 0, 46.6, 900, 0.25, 47.4, false);
  for (let x = -300; x < 400; x += 7) for (const z of [43.3, 50.7]) main.box(M.roadPaint, x, 0.03, z - 0.07, x + 3, 0.035, z + 0.07, false);
  // street lights
  for (let x = -120; x < 220; x += 18) {
    for (const [z, dir] of [[39.5, -1], [54.5, 1]] as const) {
      main.add(poleGeo, M.blackMetal, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(1, 8, 1)));
      main.box(M.blackMetal, x - 0.05, 7.9, z, x + 0.05, 8.0, z - dir * 1.6);
      main.box(M.streetHead, x - 0.25, 7.75, z - dir * 1.9, x + 0.25, 7.9, z - dir * 1.2, false);
    }
  }
  // back garden: lawn, pool, court, gazebos
  main.box(M.grass, -2, 0.02, -40, 84, 0.04, -6, false);
  main.box(M.paving, 18, 0.03, -27, 40, 0.06, -15, false);
  main.box(M.poolWater, 20, 0.04, -25, 38, 0.07, -17, false);
  main.box(M.courtBlue, 52, 0.03, -36, 68, 0.06, -22, false);
  main.box(M.courtRed, 54, 0.05, -34, 66, 0.07, -24, false);
  for (const [gxx, gz] of [[8, -20], [44, -32]]) {
    main.add(new THREE.CylinderGeometry(2.4, 2.4, 0.25, 6), M.terracotta, new THREE.Matrix4().makeTranslation(gxx, 3.0, gz));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      main.box(M.walnut, gxx + Math.cos(a) * 2 - 0.08, 0, gz + Math.sin(a) * 2 - 0.08, gxx + Math.cos(a) * 2 + 0.08, 3.0, gz + Math.sin(a) * 2 + 0.08);
    }
  }
  // river + far bank
  const river = new THREE.Mesh(new THREE.PlaneGeometry(5200, 160), M.water);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.03, -190); // Narmada: z −270 … −110
  group.add(river);

  // trees
  const tree = (x: number, z: number, s: number) => {
    main.add(trunkGeo, M.trunk, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 3.2, s)));
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0));
    main.add(canopyGeo, r() > 0.5 ? M.canopy : M.canopyDark, new THREE.Matrix4().compose(new THREE.Vector3(x, s * 4.2, z), q, new THREE.Vector3(s * 2.2, s * 1.8, s * 2.2)));
    main.add(canopyGeo, M.canopy, new THREE.Matrix4().compose(new THREE.Vector3(x + s * 0.8, s * 3.6, z + s * 0.3), q, new THREE.Vector3(s * 1.4, s * 1.2, s * 1.4)));
  };
  for (let x = -110; x < 200; x += 9) { tree(x + r() * 2, 38.2, 1.0 + r() * 0.4); tree(x + r() * 3, 56.2, 1.1 + r() * 0.5); }
  for (let i = 0; i < 46; i++) {
    const x = -4 + r() * 92, z = -6 - r() * 36;
    if (x > 17 && x < 41 && z > -28 && z < -14) continue;
    if (x > 50 && x < 70 && z > -38 && z < -20) continue;
    tree(x, z, 0.9 + r() * 0.7);
  }
  for (let i = 0; i < 260; i++) {
    const a = r() * Math.PI * 2, d = 110 + r() * 300;
    const x = 40 + Math.cos(a) * d, z = Math.sin(a) * d;
    if (z > 30 && z < 62) continue;
    if (z < -95) continue;
    tree(x, z, 1.2 + r() * 1.3);
  }
  for (let i = 0; i < 260; i++) tree(-900 + r() * 1900, -285 - r() * 80, 1.5 + r() * 1.2);
  // distant city massing
  for (let i = 0; i < 170; i++) {
    const a = r() * Math.PI * 2, d = 320 + r() * 700;
    const x = 40 + Math.cos(a) * d, z = Math.sin(a) * d;
    if (z < -95 && z > -380) continue;
    const w = 12 + r() * 25, h = 6 + Math.pow(r(), 2) * 55;
    main.box(M.cityBlock, x - w / 2, 0, z - w / 2, x + w / 2, h, z + w / 2, false);
  }

  group.add(main.build("exterior-batch"));
  const patchGroup = patch.build("flat-facade-patch");
  group.add(patchGroup);

  // ── traffic ───────────────────────────────────────────────────────────────────────────────
  const cars: Car[] = [];
  const colors = ["#f2f2f0", "#1f2124", "#8a1f1f", "#5b6670", "#c9c4bb", "#24466e"];
  const bodyMats = colors.map((c) => { const m = M.carBody.clone(); m.color.set(c); return m; });
  const lanes = [41.7, 44.9, 49.1, 52.3];
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group();
    const body = bodyMats[i % bodyMats.length];
    const add = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
      const m = new THREE.Mesh(unitBox, mat);
      m.scale.set(x1 - x0, y1 - y0, z1 - z0);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      m.castShadow = true;
      g.add(m);
    };
    add(body, -2.25, 0.3, -0.9, 2.25, 1.0, 0.9);
    add(M.carGlass, -1.1, 1.0, -0.82, 1.0, 1.52, 0.82);
    add(M.headlight, 2.25, 0.62, -0.75, 2.28, 0.78, -0.4);
    add(M.headlight, 2.25, 0.62, 0.4, 2.28, 0.78, 0.75);
    add(M.taillight, -2.28, 0.66, -0.8, -2.25, 0.8, 0.8);
    add(M.black, -1.6, 0.0, -0.92, -1.0, 0.36, 0.92);
    add(M.black, 1.0, 0.0, -0.92, 1.6, 0.36, 0.92);
    const lane = i % 4;
    g.position.set(0, 0.03, lanes[lane]);
    if (lane >= 2) g.rotation.y = Math.PI;
    group.add(g);
    cars.push({ obj: g, lane, speed: 9 + (i % 5) * 1.6, offset: r() * 420 });
  }
  const update = (t: number) => {
    for (const c of cars) {
      const span = 420;
      let x = ((c.offset + c.speed * t) % span + span) % span - 160;
      if (c.lane >= 2) x = 260 - x - 160;
      c.obj.position.x = x;
    }
  };
  update(0);

  return { group, patch: patchGroup, cars, update };
}

/** World origin of the furnished flat (Tower A, floor 7, unit 301 position). */
export const FLAT_ORIGIN = new THREE.Vector3(0, floorY(FLAT_FLOOR), 0);

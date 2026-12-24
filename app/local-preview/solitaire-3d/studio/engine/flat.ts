// LOCAL PREVIEW ONLY — Flat 301-type 3 BHK, built at real scale from the typical floor plan.
// Plan coordinates are feet (x → right, z → away from the balcony facade); the group is in metres.
import * as THREE from "three";
import { ft, boxMM, part, colliderFrom, type Collider } from "./core";
import type { Materials } from "./materials";
import * as F from "./furniture";

export const CEILING = 2.85; // clear height (3.0 m floor-to-floor minus 150 mm slab)
const T_EXT = 0.23;
const T_INT = 0.115;

type Finish = "paint" | "bath" | "ext";
type Kind = "door" | "main" | "slider" | "window" | "vent" | "arch";
interface Opening { c: number; w: number; kind: Kind; sill?: number; head?: number; swing?: 1 | -1; angle?: number }
interface Seg { a: [number, number]; b: [number, number]; ext?: boolean; fin: [Finish, Finish]; open?: Opening[] }

// ─── Walls (feet). fin = [finish on the −side, finish on the +side] ───────────────────────────
const SEGS: Seg[] = [
  // facade (balcony side, z = 0)
  { a: [0, 0], b: [21.25, 0], ext: true, fin: ["ext", "paint"], open: [{ c: 5.4, w: 6, kind: "slider" }, { c: 16, w: 6, kind: "slider" }] },
  { a: [21.25, 0], b: [21.25, 3.5], ext: true, fin: ["paint", "ext"] },
  { a: [21.25, 3.5], b: [32.75, 3.5], ext: true, fin: ["ext", "paint"], open: [{ c: 5.75, w: 9.5, kind: "slider", head: 2.55 }] },
  { a: [32.75, 0], b: [32.75, 3.5], ext: true, fin: ["ext", "paint"] },
  { a: [32.75, 0], b: [43, 0], ext: true, fin: ["ext", "paint"], open: [{ c: 5.1, w: 6, kind: "slider" }] },
  // gable + party walls
  { a: [0, 0], b: [0, 14.25], ext: true, fin: ["ext", "paint"], open: [{ c: 7, w: 5, kind: "window", sill: 0.75, head: 2.25 }] },
  { a: [0, 14.25], b: [0, 24], ext: true, fin: ["ext", "bath"], open: [{ c: 4.5, w: 2, kind: "vent", sill: 1.8, head: 2.2 }] },
  { a: [43, 0], b: [43, 22.5], ext: true, fin: ["paint", "ext"] },
  // service side
  { a: [0, 24], b: [10.75, 24], ext: true, fin: ["bath", "ext"], open: [{ c: 8, w: 3, kind: "vent", sill: 1.5, head: 2.2 }] },
  { a: [10.75, 24], b: [21.25, 24], ext: true, fin: ["paint", "ext"], open: [{ c: 3.5, w: 3.5, kind: "window", sill: 1.1, head: 2.2 }] },
  { a: [21.25, 22.5], b: [43, 22.5], ext: true, fin: ["paint", "ext"], open: [{ c: 14.75, w: 3.5, kind: "main", swing: -1, angle: 0 }] },
  // internal
  { a: [21.25, 19], b: [21.25, 24], fin: ["paint", "paint"] },
  { a: [10.75, 0], b: [10.75, 10.25], fin: ["paint", "paint"] },
  { a: [10.75, 10.25], b: [10.75, 14.25], fin: ["paint", "paint"], open: [{ c: 2.15, w: 3, kind: "door", swing: -1 }] },
  { a: [10.75, 14.25], b: [10.75, 18.5], fin: ["bath", "paint"], open: [{ c: 2.15, w: 2.5, kind: "door", swing: -1 }] },
  { a: [10.75, 18.5], b: [10.75, 24], fin: ["bath", "paint"], open: [{ c: 1.5, w: 2.5, kind: "door", swing: -1 }] },
  { a: [10.75, 10.25], b: [21.25, 10.25], fin: ["paint", "paint"], open: [{ c: 8.6, w: 3, kind: "door", swing: -1 }] },
  { a: [0, 14.25], b: [10.75, 14.25], fin: ["paint", "bath"], open: [{ c: 2.5, w: 2.5, kind: "door", swing: 1 }] },
  { a: [5, 14.25], b: [5, 21.75], fin: ["bath", "bath"] },
  { a: [0, 21.75], b: [5, 21.75], fin: ["bath", "paint"] },
  { a: [5, 18.5], b: [10.75, 18.5], fin: ["bath", "bath"] },
  { a: [21.25, 3.5], b: [21.25, 10.25], fin: ["paint", "paint"] },
  { a: [21.25, 19], b: [28.4, 19], fin: ["paint", "paint"], open: [{ c: 1.6, w: 3, kind: "arch", head: 2.2 }, { c: 5.2, w: 2.5, kind: "door", swing: 1, angle: 0 }] },
  { a: [24.5, 19], b: [24.5, 22.5], fin: ["paint", "paint"] },
  { a: [28.4, 19], b: [28.4, 22.5], fin: ["paint", "paint"] },
  { a: [28.4, 19], b: [32.75, 19], fin: ["paint", "paint"], open: [{ c: 2.2, w: 4, kind: "arch", head: 2.4 }] },
  { a: [32.75, 19], b: [39.75, 19], fin: ["bath", "paint"] },
  { a: [39.75, 19], b: [43, 19], fin: ["paint", "paint"] },
  { a: [32.75, 3.5], b: [32.75, 13.75], fin: ["paint", "paint"], open: [{ c: 8.5, w: 3, kind: "door", swing: 1 }] },
  { a: [32.75, 13.75], b: [32.75, 19], fin: ["paint", "bath"] },
  { a: [32.75, 13.75], b: [39.75, 13.75], fin: ["paint", "bath"], open: [{ c: 3.25, w: 2.5, kind: "door", swing: 1 }] },
  { a: [39.75, 13.75], b: [43, 13.75], fin: ["paint", "paint"] },
  { a: [39.75, 13.75], b: [39.75, 19], fin: ["bath", "paint"] },
  { a: [39.75, 19], b: [39.75, 22.5], fin: ["paint", "paint"] },
];

type FloorKind = "marble" | "oak" | "bath" | "deck";
export interface RoomDef { id: string; name: string; dims?: string; floor: FloorKind; r: [number, number, number, number] }

export const ROOMS: RoomDef[] = [
  { id: "mbed1", name: "Master Bedroom", dims: `10'6" × 14'0"`, floor: "oak", r: [0, 0, 10.75, 14.25] },
  { id: "bed2", name: "Bedroom", dims: `10'0" × 10'0"`, floor: "oak", r: [10.75, 0, 21.25, 10.25] },
  { id: "living", name: "Living Room", dims: `11'0" × 18'8"`, floor: "marble", r: [21.25, 3.5, 32.75, 19] },
  { id: "kitchen", name: "Kitchen & Dining", dims: `9'7" × 13'6"`, floor: "marble", r: [10.75, 10.25, 21.25, 24] },
  { id: "mbed2", name: "Master Bedroom 2", dims: `10'0" × 13'6"`, floor: "oak", r: [32.75, 0, 43, 13.75] },
  { id: "at1", name: "Attached Toilet", dims: `4'6" × 7'5"`, floor: "bath", r: [0, 14.25, 5, 21.75] },
  { id: "shaft1", name: "Duct", floor: "bath", r: [0, 21.75, 5, 24] },
  { id: "ct", name: "Common Toilet", dims: `6'0" × 4'0"`, floor: "bath", r: [5, 14.25, 10.75, 18.5] },
  { id: "wash", name: "Wash Area", dims: `6'0" × 5'10"`, floor: "bath", r: [5, 18.5, 10.75, 24] },
  { id: "at2", name: "Attached Toilet", dims: `7'0" × 4'0"`, floor: "bath", r: [32.75, 13.75, 39.75, 19] },
  { id: "shaft2", name: "Shaft", floor: "marble", r: [39.75, 13.75, 43, 22.5] },
  { id: "puja", name: "Puja", floor: "marble", r: [21.25, 19, 24.5, 22.5] },
  { id: "store", name: "Store", floor: "marble", r: [24.5, 19, 28.4, 22.5] },
  { id: "foyer", name: "Foyer", dims: `11'4" × 3'7"`, floor: "marble", r: [28.4, 19, 39.75, 22.5] },
  { id: "sb1", name: "Standing Balcony", floor: "deck", r: [0, -2, 21.25, 0] },
  { id: "lb", name: "Balcony", dims: `11'0" × 5'6"`, floor: "deck", r: [21.25, -2, 32.75, 3.5] },
  { id: "sb2", name: "Standing Balcony", floor: "deck", r: [32.75, -2, 43, 0] },
];

/** Teleport / tour stops in flat-local metres (eye height 1.6 m). */
export const STOPS = [
  { id: "foyer", label: "Foyer", pos: [9.42, 1.6, 6.36], look: [8.45, 1.45, 2.7] },
  { id: "living", label: "Living room", pos: [9.35, 1.6, 5.25], look: [6.6, 1.25, 1.7] },
  { id: "balcony", label: "Balcony view", pos: [8.2, 1.6, 0.25], look: [8.2, 0.6, -14] },
  { id: "kitchen", label: "Kitchen & dining", pos: [6.15, 1.6, 3.55], look: [3.7, 1.15, 6.6] },
  { id: "mbed1", label: "Master bedroom", pos: [0.65, 1.6, 3.75], look: [3.1, 0.95, 1.6] },
  { id: "bed2", label: "Bedroom 2", pos: [5.25, 1.6, 2.6], look: [3.4, 0.95, 0.9] },
  { id: "mbed2", label: "Master bedroom 2", pos: [10.35, 1.6, 3.55], look: [13.0, 0.95, 1.5] },
  { id: "bath", label: "Master bath", pos: [0.95, 1.6, 4.75], look: [0.25, 1.0, 6.3] },
] as const;

export interface FlatBuild {
  group: THREE.Group;
  colliders: Collider[];
  lights: THREE.PointLight[];
  windowLights: THREE.RectAreaLight[];
  bounds: { x0: number; z0: number; x1: number; z1: number };
}

export function buildFlat(M: Materials): FlatBuild {
  const group = new THREE.Group();
  group.name = "flat";
  const colliders: Collider[] = [];
  const H = CEILING;
  const finMat = (f: Finish) => (f === "bath" ? M.bathWall : f === "ext" ? M.extWhite : M.paint);

  // ── slabs, floors, ceiling ────────────────────────────────────────────────────────────────
  group.add(boxMM(ft(-0.4), -0.17, ft(-2), ft(43.4), -0.02, ft(24.4), M.extWhite));
  group.add(boxMM(ft(-0.4), H, ft(-2), ft(43.4), H + 0.15, ft(24.4), M.ceiling, { cast: true }));
  const floorMat: Record<FloorKind, THREE.Material> = { marble: M.marbleFloor, oak: M.oakFloor, bath: M.bathFloor, deck: M.deck };
  for (const r of ROOMS) {
    const [x0, z0, x1, z1] = r.r;
    group.add(boxMM(ft(x0), -0.02, ft(z0), ft(x1), r.floor === "bath" ? -0.005 : 0, ft(z1), floorMat[r.floor], { cast: false }));
  }

  // ── walls with real openings ──────────────────────────────────────────────────────────────
  for (const s of SEGS) buildWall(s);

  function buildWall(s: Seg) {
    const t = s.ext ? T_EXT : T_INT;
    const horiz = s.a[1] === s.b[1];
    const a = Math.min(horiz ? s.a[0] : s.a[1], horiz ? s.b[0] : s.b[1]);
    const b = Math.max(horiz ? s.a[0] : s.a[1], horiz ? s.b[0] : s.b[1]);
    const fixed = horiz ? ft(s.a[1]) : ft(s.a[0]);
    const mats = (() => {
      const neg = finMat(s.fin[0]), pos = finMat(s.fin[1]);
      // BoxGeometry face order: px, nx, py, ny, pz, nz
      return horiz ? [neg, neg, M.paint, M.paint, pos, neg] : [pos, neg, M.paint, M.paint, neg, neg];
    })();
    const piece = (u0: number, u1: number, y0: number, y1: number, collide: boolean) => {
      if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return;
      const m = horiz
        ? boxMM(u0, y0, fixed - t / 2, u1, y1, fixed + t / 2, mats)
        : boxMM(fixed - t / 2, y0, u0, fixed + t / 2, y1, u1, mats);
      group.add(m);
      if (collide && y0 < 1) colliders.push(horiz ? { x0: u0, z0: fixed - t / 2, x1: u1, z1: fixed + t / 2 } : { x0: fixed - t / 2, z0: u0, x1: fixed + t / 2, z1: u1 });
    };
    const ext = t / 2; // overlap at corners
    let cur = ft(a) - ext;
    const end = ft(b) + ext;
    const opens = [...(s.open ?? [])].sort((p, q) => p.c - q.c);
    for (const o of opens) {
      const o0 = ft(a + o.c - o.w / 2), o1 = ft(a + o.c + o.w / 2);
      piece(cur, o0, 0, H, true);
      const head = o.head ?? (o.kind === "slider" ? 2.4 : o.kind === "window" ? 2.25 : 2.1);
      const sill = o.sill ?? (o.kind === "window" ? 0.9 : o.kind === "vent" ? 1.8 : 0);
      piece(o0, o1, head, H, false);
      if (sill > 0) piece(o0, o1, 0, sill, true);
      addOpening(o, horiz, fixed, t, o0, o1, sill, head);
      cur = o1;
    }
    piece(cur, end, 0, H, true);
  }

  function addOpening(o: Opening, horiz: boolean, fixed: number, t: number, u0: number, u1: number, sill: number, head: number) {
    // Build in a local frame: x along the wall (u), z across it (+ = wall's + side), then place.
    const og = new THREE.Group();
    const w = u1 - u0;
    const frameMat = o.kind === "main" ? M.walnut : o.kind === "door" || o.kind === "arch" ? M.whiteGloss : M.alu;
    const fw = o.kind === "slider" || o.kind === "window" || o.kind === "vent" ? 0.05 : 0.045;
    if (o.kind !== "arch") {
      og.add(boxMM(0, sill, -t / 2 - 0.01, fw, head, t / 2 + 0.01, frameMat));
      og.add(boxMM(w - fw, sill, -t / 2 - 0.01, w, head, t / 2 + 0.01, frameMat));
      og.add(boxMM(0, head - fw, -t / 2 - 0.01, w, head, t / 2 + 0.01, frameMat));
    }
    const localCol: Collider[] = [];
    if (o.kind === "door" || o.kind === "main") {
      const leafW = w - fw * 2, leafH = head - fw - 0.01, thick = o.kind === "main" ? 0.05 : 0.038;
      const hinge = new THREE.Group();
      hinge.position.set(fw, 0, 0);
      const leaf = part(leafW, leafH, thick, o.kind === "main" ? M.walnut : M.whiteGloss, leafW / 2, 0.005, 0);
      hinge.add(leaf);
      if (o.kind === "main") hinge.add(part(0.025, 1.0, 0.03, M.brass, leafW - 0.12, 0.55, thick / 2 + 0.03));
      else for (const zz of [1, -1]) hinge.add(part(0.13, 0.02, 0.02, M.brass, leafW - 0.12, 1.02, zz * (thick / 2 + 0.02)));
      const swing = o.swing ?? 1;
      const ang = (o.angle ?? (o.kind === "main" ? 82 : 96)) * (Math.PI / 180);
      hinge.rotation.y = -swing * ang;
      og.add(hinge);
    } else if (o.kind === "slider") {
      const half = (w - fw * 2) / 2 + 0.04;
      const ph = head - fw - 0.02;
      const panel = (x: number, z: number) => {
        const p = new THREE.Group();
        p.add(boxMM(0, 0.02, -0.02, half, ph, 0.02, M.glass, { cast: false }));
        p.add(boxMM(0, 0.02, -0.025, 0.045, ph, 0.025, M.alu));
        p.add(boxMM(half - 0.045, 0.02, -0.025, half, ph, 0.025, M.alu));
        p.add(boxMM(0, 0.02, -0.025, half, 0.08, 0.025, M.alu));
        p.add(boxMM(0, ph - 0.045, -0.025, half, ph, 0.025, M.alu));
        p.position.set(x, 0, z);
        return p;
      };
      // fixed panel on the far end, sliding panel parked over it → half the opening is walkable
      og.add(panel(w - fw - half, -0.03));
      og.add(panel(w - fw - half - 0.25, 0.03));
      og.add(boxMM(0, 0, -t / 2, w, 0.02, t / 2, M.alu));
      localCol.push({ x0: w / 2 - 0.3, z0: -0.06, x1: w, z1: 0.06 });
    } else if (o.kind === "window" || o.kind === "vent") {
      const pane = o.kind === "vent" ? M.frosted : M.glass;
      og.add(boxMM(fw, sill + fw, -0.012, w - fw, head - fw, 0.012, pane, { cast: false }));
      if (o.kind === "window") og.add(boxMM(w / 2 - 0.02, sill, -0.03, w / 2 + 0.02, head, 0.03, M.alu));
      if (o.kind === "window") og.add(boxMM(-0.03, sill - 0.02, -t / 2 - 0.02, w + 0.03, sill, t / 2 + 0.06, M.whiteMarble));
    }
    if (horiz) og.position.set(u0, 0, fixed);
    else {
      og.rotation.y = -Math.PI / 2; // local +x → world +z, local +z → world −x … flip below so + side matches
      og.scale.z = -1;
      og.position.set(fixed, 0, u0);
    }
    group.add(og);
    for (const c of localCol) {
      colliders.push(horiz ? { x0: u0 + c.x0, z0: fixed + c.z0, x1: u0 + c.x1, z1: fixed + c.z1 } : { x0: fixed + c.z0, z0: u0 + c.x0, x1: fixed + c.z1, z1: u0 + c.x1 });
    }
  }

  // ── balcony railings (glass + alu cap) ───────────────────────────────────────────────────
  const rail = (x0: number, z0: number, x1: number, z1: number) => {
    group.add(boxMM(x0, 0, z0, x1, 1.0, z1, M.railGlass, { cast: false }));
    const cap = boxMM(x0 - 0.02, 1.0, z0 - 0.02, x1 + 0.02, 1.05, z1 + 0.02, M.alu);
    group.add(cap);
    colliders.push({ x0: Math.min(x0, x1) - 0.05, z0: Math.min(z0, z1) - 0.05, x1: Math.max(x0, x1) + 0.05, z1: Math.max(z0, z1) + 0.05 });
  };
  const zb = ft(-2);
  rail(0, zb - 0.02, ft(43), zb + 0.02);
  rail(-0.02, zb, 0.02, 0);
  rail(ft(43) - 0.02, zb, ft(43) + 0.02, 0);

  // ── furniture & decor ────────────────────────────────────────────────────────────────────
  const furnish = (o: THREE.Object3D, x: number, z: number, rotY = 0, collide = true, y = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = rotY;
    group.add(o);
    if (collide) colliders.push(colliderFrom(o, 0.02));
    return o;
  };
  const P2 = Math.PI / 2;

  // Master bedroom (x 0–3.28, z 0–4.34) — walnut + teal headboard wall like the render
  group.add(boxMM(3.19, 0, 0.12, 3.219, H, 3.25, M.flutedWalnut));
  group.add(boxMM(3.15, 0.85, 0.88, 3.19, 2.35, 2.48, M.teal));
  group.add(boxMM(3.17, 2.35, 0.88, 3.19, 2.37, 2.48, M.ledStrip));
  furnish(F.bed(M), 2.08, 1.68, -P2);
  furnish(F.sideTable(M), 2.95, 0.43, -P2);
  furnish(F.sideTable(M), 2.95, 2.93, -P2);
  furnish(F.pendantGlobes(M, H, 2, 0.12), 2.95, 0.43, P2, false);
  furnish(F.pendantGlobes(M, H, 2, 0.12), 2.95, 2.93, P2, false);
  furnish(F.wardrobe(M, 1.9), 2.22, 3.985, Math.PI);
  furnish(F.rug(M, 2.6, 2.0, true), 1.7, 1.68, P2, false);
  furnish(F.armchair(M, M.greyFabric), 0.62, 0.7, Math.PI / 4);
  furnish(F.sideStool(M), 0.55, 1.35, 0);
  furnish(F.coveCeiling(M, 3.16, 4.23, H), 1.64, 2.17, 0, false);
  furnish(F.trackLight(M, 2.6, H - 0.15, 4), 1.2, 2.17, P2, false);
  furnish(F.curtain(M, 0.45, 2.55), 0.5, 0.14, 0, false);
  furnish(F.curtain(M, 0.45, 2.55), 2.8, 0.14, 0, false);
  furnish(F.curtain(M, 0.5, 2.35, M.curtainRose), 0.14, 1.1, P2, false);
  furnish(F.curtain(M, 0.5, 2.35, M.curtainRose), 0.14, 3.15, P2, false);

  // Bedroom 2 (x 3.28–6.48, z 0–3.12)
  furnish(F.bed(M, 1.52), 4.47, 1.37, P2);
  furnish(F.sideTable(M), 3.56, 0.33, P2);
  furnish(F.sideTable(M), 3.56, 2.42, P2);
  furnish(F.wardrobe(M, 1.6), 6.12, 1.0, -P2);
  furnish(F.artFrame(M, 0.9, 0.6, M.art2), 3.34, 1.37, P2, false, 1.45);
  furnish(F.rug(M, 2.2, 1.6), 4.9, 1.37, P2, false);
  furnish(F.trackLight(M, 2.2, H, 3), 4.9, 1.5, P2, false);
  furnish(F.curtain(M, 0.4, 2.35), 3.75, 0.14, 0, false);
  furnish(F.curtain(M, 0.4, 2.35), 6.0, 0.14, 0, false);

  // Living (x 6.48–9.98, z 1.07–5.79) — fluted TV wall, ring chandelier, L-ish seating
  group.add(boxMM(6.535, 0, 1.15, 6.565, H, 3.08, M.fluted));
  furnish(F.tvWall(M, 1.9), 6.565, 2.1, P2, false);
  colliders.push({ x0: 6.5, z0: 1.15, x1: 7.0, z1: 3.05 });
  furnish(F.sofa3(M, 2.0), 9.42, 2.15, -P2);
  furnish(F.armchair(M), 7.35, 3.95, (-3 * Math.PI) / 4);
  furnish(F.coffeeTable(M), 8.25, 2.2, P2);
  furnish(F.rug(M, 2.7, 2.0), 8.2, 2.25, P2, false);
  furnish(F.ringChandelier(M, H - 0.15), 8.2, 2.25, 0, false);
  furnish(F.floorLamp(M), 6.85, 3.5, 0);
  furnish(F.plant(M, 1.0, 4), 6.85, 5.35, 0);
  furnish(F.coveCeiling(M, 3.39, 4.61, H), 8.23, 3.43, 0, false);
  furnish(F.trackLight(M, 3.6, H - 0.15, 5), 7.1, 3.4, P2, false);
  furnish(F.curtain(M, 0.5, 2.5, M.curtainRose), 6.75, 1.25, 0, false);
  furnish(F.curtain(M, 0.5, 2.5, M.curtainRose), 9.7, 1.25, 0, false);
  furnish(F.artFrame(M, 0.7, 0.95, M.art1), 9.92, 4.6, -P2, false, 1.15);

  // Kitchen & dining (x 3.28–6.48, z 3.12–7.32)
  furnish(F.kitchenRun(M, 2.4, { windowFrom: -0.33, windowTo: 0.74, sinkAt: 0.21, hobAt: -0.7 }), 4.55, 6.91, Math.PI);
  furnish(F.tallUnit(M, 0.7), 6.1, 6.9, Math.PI);
  furnish(F.diningSet(M), 4.88, 4.75, 0);
  furnish(F.pendantGlobes(M, H, 3, 0.45), 4.88, 4.75, 0, false);
  furnish(F.trackLight(M, 2.6, H, 4), 4.0, 5.9, 0, false);

  // Toilets
  furnish(F.vanity(M, 0.7), 0.345, 5.3, P2);
  furnish(F.shower(M, 1.3, 0.72), 0.78, 6.25, Math.PI, false);
  furnish(F.wc(M), 1.15, 5.45, -P2);
  furnish(F.wc(M), 1.9, 4.75, P2);
  furnish(F.vanity(M, 0.6), 2.2, 5.35, Math.PI);
  furnish(F.washingMachine(M), 1.95, 6.9, Math.PI);
  furnish(F.wc(M), 10.36, 5.4, P2);
  furnish(F.vanity(M, 0.6), 10.95, 5.5, Math.PI);
  furnish(F.shower(M, 0.5, 0.72), 11.7, 4.63, -P2, false);

  // Master bedroom 2 (x 9.98–13.11, z 0–4.19)
  group.add(boxMM(13.02, 0, 0.12, 13.049, H, 3.25, M.fluted));
  furnish(F.bed(M), 11.91, 1.68, -P2);
  furnish(F.sideTable(M), 12.78, 0.43, -P2);
  furnish(F.sideTable(M), 12.78, 2.93, -P2);
  furnish(F.wardrobe(M, 1.5), 12.2, 3.83, Math.PI);
  furnish(F.rug(M, 2.6, 2.0, true), 11.6, 1.68, P2, false);
  furnish(F.coveCeiling(M, 3.07, 4.13, H), 11.54, 2.1, 0, false);
  furnish(F.pendantGlobes(M, H, 2, 0.12), 12.78, 0.43, P2, false);
  furnish(F.pendantGlobes(M, H, 2, 0.12), 12.78, 2.93, P2, false);
  furnish(F.curtain(M, 0.45, 2.35), 10.25, 0.14, 0, false);
  furnish(F.curtain(M, 0.45, 2.35), 12.75, 0.14, 0, false);

  // Foyer, puja
  furnish(F.shoeCabinet(M, 1.1), 9.3, 6.57, Math.PI);
  furnish(F.pujaUnit(M, 0.8), 6.97, 6.52, Math.PI);
  furnish(F.pendantGlobes(M, H, 1), 10.2, 6.3, 0, false);

  // Balcony lounge + planters
  furnish(F.loungeChair(M), 7.3, -0.05, Math.PI * 0.85);
  furnish(F.loungeChair(M), 9.1, -0.05, -Math.PI * 0.85);
  furnish(F.sideStool(M), 8.2, -0.25, 0);
  furnish(F.plant(M, 1.1, 5), 6.75, -0.3, 0);
  furnish(F.plant(M, 1.2, 6), 9.7, -0.3, 0);
  for (const x of [0.6, 2.2, 3.9, 5.4, 10.4, 12.5]) furnish(F.plant(M, 0.7, 10 + x), x, -0.32, 0, false);

  // ── lighting ──────────────────────────────────────────────────────────────────────────────
  const lights: THREE.PointLight[] = [];
  const pl = (x: number, z: number, lm: number, y = H - 0.25, color = "#ffd7a8") => {
    const l = new THREE.PointLight(color, 1, 9, 2);
    l.power = lm;
    l.userData.lumens = lm;
    l.position.set(x, y, z);
    group.add(l);
    lights.push(l);
  };
  pl(8.2, 2.3, 900); pl(8.2, 4.7, 500);
  pl(4.88, 4.85, 700); pl(4.6, 6.4, 450);
  pl(1.6, 2.0, 600); pl(4.9, 1.6, 500); pl(11.5, 2.0, 600);
  pl(0.76, 5.5, 280); pl(2.4, 5.0, 220); pl(2.4, 6.5, 180); pl(11.0, 5.0, 280);
  pl(10.4, 6.3, 300); pl(6.97, 6.3, 160, 2.0, "#ffc070");
  pl(8.2, 0.0, 280);

  // soft daylight through the big openings (RectAreaLight emits along its −Z after lookAt)
  const windowLights: THREE.RectAreaLight[] = [];
  const wl = (x: number, y: number, z: number, w: number, h: number, tx: number, tz: number) => {
    const l = new THREE.RectAreaLight("#fff3e2", 0, w, h);
    l.position.set(x, y, z);
    l.lookAt(tx, y, tz);
    group.add(l);
    windowLights.push(l);
  };
  wl(8.2, 1.3, 1.2, 2.8, 2.2, 8.2, 5);
  wl(1.65, 1.2, 0.15, 1.8, 2.2, 1.65, 4);
  wl(4.87, 1.2, 0.15, 1.8, 2.2, 4.87, 3);
  wl(11.55, 1.2, 0.15, 1.8, 2.2, 11.55, 4);

  return { group, colliders, lights, windowLights, bounds: { x0: ft(-0.2), z0: ft(-2), x1: ft(43.2), z1: ft(22.4) } };
}

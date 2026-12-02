// LOCAL PREVIEW ONLY — authored camera moves for video ads. Keys are timed (seconds); positions
// and look targets are world metres. Interior keys are written in flat-local metres and offset.
// Routes pass through real openings (arch x 8.72–9.94, slider walkable half x 6.78–7.93, door
// to master bedroom z 3.32–4.24) per the 3d-virtual-tour guidance.
import * as THREE from "three";
import { easeInOut } from "./core";
import { FLAT_ORIGIN } from "./exterior";

export type TimeOfDay = "day" | "golden" | "night";
type V3 = [number, number, number];
export interface Key { t: number; p: V3; l: V3; fov?: number }
export interface Shot { id: string; label: string; space: "interior" | "exterior"; tod: TimeOfDay; keys: Key[] }

const I = (v: V3): V3 => [v[0] + FLAT_ORIGIN.x, v[1] + FLAT_ORIGIN.y, v[2] + FLAT_ORIGIN.z];
const interior = (keys: Key[]): Key[] => keys.map((k) => ({ ...k, p: I(k.p), l: I(k.l) }));

function orbitKeys(center: V3, radius: number, a0: number, a1: number, h0: number, h1: number, dur: number, n = 6, fov = 38): Key[] {
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * u);
    return { t: u * dur, p: [center[0] + Math.sin(a) * radius, h0 + (h1 - h0) * u, center[2] + Math.cos(a) * radius], l: [center[0], center[1], center[2]], fov };
  });
}

export const SHOTS: Shot[] = [
  {
    id: "hero", label: "Hero orbit · golden hour", space: "exterior", tod: "golden",
    keys: orbitKeys([41, 27, 8], 165, 18, 62, 32, 48, 11),
  },
  {
    id: "crane", label: "Street crane-up", space: "exterior", tod: "golden",
    keys: [
      { t: 0, p: [26, 1.7, 63], l: [30, 6.5, 30], fov: 46 },
      { t: 4, p: [30, 16, 74], l: [36, 22, 14], fov: 42 },
      { t: 9, p: [38, 58, 96], l: [41, 47, 10], fov: 38 },
    ],
  },
  {
    id: "arrival", label: "Arrival · foyer to living", space: "interior", tod: "golden",
    keys: interior([
      { t: 0, p: [10.55, 1.6, 6.45], l: [8.9, 1.5, 4.2], fov: 58 },
      { t: 1.8, p: [9.45, 1.6, 6.1], l: [8.3, 1.45, 3.6] },
      { t: 4.2, p: [9.25, 1.6, 5.0], l: [7.7, 1.35, 2.2] },
      { t: 7, p: [8.85, 1.58, 3.7], l: [7.9, 1.25, 0.2] },
      { t: 9.5, p: [8.45, 1.55, 2.55], l: [8.0, 1.15, -8], fov: 56 },
    ]),
  },
  {
    id: "living", label: "Living room glide", space: "interior", tod: "golden",
    keys: interior([
      { t: 0, p: [7.15, 1.3, 5.35], l: [8.7, 1.0, 2.0], fov: 58 },
      { t: 8, p: [9.3, 1.42, 5.0], l: [7.3, 1.0, 1.9], fov: 56 },
    ]),
  },
  {
    id: "kitchen", label: "Kitchen & dining push-in", space: "interior", tod: "day",
    keys: interior([
      { t: 0, p: [7.7, 1.55, 4.95], l: [4.6, 1.0, 5.7], fov: 58 },
      { t: 7, p: [6.05, 1.42, 3.75], l: [4.0, 1.0, 6.7], fov: 55 },
    ]),
  },
  {
    id: "suite", label: "Master suite reveal", space: "interior", tod: "day",
    keys: interior([
      { t: 0, p: [4.05, 1.6, 3.8], l: [1.3, 1.25, 2.7], fov: 58 },
      { t: 3.5, p: [2.5, 1.56, 3.3], l: [0.6, 1.15, 1.4] },
      { t: 8, p: [0.8, 1.45, 3.2], l: [3.2, 0.95, 1.55], fov: 56 },
    ]),
  },
  {
    id: "balcony", label: "Balcony · river view", space: "interior", tod: "golden",
    keys: interior([
      { t: 0, p: [7.4, 1.6, 2.5], l: [7.6, 1.4, -5], fov: 58 },
      { t: 3.8, p: [7.35, 1.6, 0.45], l: [8.4, 1.3, -10] },
      { t: 8.5, p: [8.23, 1.65, -0.2], l: [26, -16, -170], fov: 50 },
    ]),
  },
  {
    id: "night", label: "Night flyover", space: "exterior", tod: "night",
    keys: [
      { t: 0, p: [-110, 62, 150], l: [20, 28, 10], fov: 40 },
      { t: 5, p: [40, 70, 175], l: [41, 26, 10], fov: 38 },
      { t: 10, p: [185, 58, 140], l: [60, 28, 10], fov: 40 },
    ],
  },
  {
    id: "gate", label: "Gate arrival · night", space: "exterior", tod: "night",
    keys: [
      { t: 0, p: [-58, 1.6, 50.5], l: [-15, 6, 36], fov: 44 },
      { t: 4, p: [-32, 1.7, 52], l: [-15.2, 6.5, 36.5], fov: 42 },
      { t: 7.5, p: [-15.3, 1.8, 53], l: [-15.2, 6.2, 36], fov: 40 },
    ],
  },
];

export const REEL = ["hero", "crane", "arrival", "living", "kitchen", "suite", "balcony", "night", "gate"];
const FADE = 0.45;

export const shotDuration = (s: Shot) => s.keys[s.keys.length - 1].t;
export const reelShots = () => REEL.map((id) => SHOTS.find((s) => s.id === id)!);
export const reelDuration = () => reelShots().reduce((a, s) => a + shotDuration(s), 0);

const cache = new WeakMap<Shot, { pos: THREE.CatmullRomCurve3; look: THREE.CatmullRomCurve3 }>();
function curves(s: Shot) {
  if (!cache.has(s)) {
    const pts = (k: (x: Key) => V3) => s.keys.map((x) => new THREE.Vector3(...k(x)));
    cache.set(s, {
      pos: new THREE.CatmullRomCurve3(pts((x) => x.p), false, "centripetal"),
      look: new THREE.CatmullRomCurve3(pts((x) => x.l), false, "centripetal"),
    });
  }
  return cache.get(s)!;
}

export interface Pose { pos: THREE.Vector3; look: THREE.Vector3; fov: number; fade: number; shot: Shot }

/** Camera pose for a single shot at time t (eased so moves start and land softly). */
export function sampleShot(s: Shot, t: number, fadeEdges = true): Pose {
  const dur = shotDuration(s);
  const te = dur * easeInOut(t / dur);
  const k = s.keys;
  let i = 0;
  while (i < k.length - 2 && te > k[i + 1].t) i++;
  const u = THREE.MathUtils.clamp((te - k[i].t) / Math.max(1e-6, k[i + 1].t - k[i].t), 0, 1);
  const param = (i + u) / (k.length - 1);
  const c = curves(s);
  const fovA = k[i].fov ?? fovAt(k, i), fovB = k[i + 1].fov ?? fovAt(k, i + 1);
  const fade = fadeEdges ? Math.max(1 - t / FADE, 1 - (dur - t) / FADE, 0) : 0;
  return { pos: c.pos.getPoint(param), look: c.look.getPoint(param), fov: THREE.MathUtils.lerp(fovA, fovB, u), fade: Math.min(1, fade), shot: s };
}

function fovAt(k: Key[], i: number) {
  for (let j = i; j >= 0; j--) if (k[j].fov) return k[j].fov!;
  return 50;
}

/** Pose anywhere along the reel, with dip-to-black between shots. */
export function sampleReel(t: number): Pose {
  let acc = 0;
  const list = reelShots();
  for (const s of list) {
    const d = shotDuration(s);
    if (t <= acc + d || s === list[list.length - 1]) return sampleShot(s, Math.min(d, t - acc));
    acc += d;
  }
  return sampleShot(list[0], 0);
}

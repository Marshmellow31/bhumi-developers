// LOCAL PREVIEW ONLY — shared units, RNG and geometry helpers for the Solitaire studio.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** Feet → metres. Plans are authored in feet, the scene is in metres (1 unit = 1 m). */
export const FT = 0.3048;
export const ft = (v: number) => v * FT;

/** Deterministic RNG so every render / recording is identical. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Box whose UVs are in metres, so a texture with `repeat = 1/size` tiles at real-world scale
 * on every face regardless of the box's dimensions.
 */
export function worldBoxGeometry(w: number, h: number, d: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  // face order: px, nx (d×h) · py, ny (w×d) · pz, nz (w×h); 4 verts per face
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
    }
  }
  uv.needsUpdate = true;
  return g;
}

export type Mat = THREE.Material | THREE.Material[];

/** Box from min/max corners (metres) — the workhorse for architecture. */
export function boxMM(
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  mat: Mat, opts: { cast?: boolean; receive?: boolean } = {},
) {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const m = new THREE.Mesh(worldBoxGeometry(w, h, d), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  return m;
}

/** Centered box (w,h,d) sitting on y=0 at (x,z) — handy for furniture parts. */
export function part(w: number, h: number, d: number, mat: Mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(worldBoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Soft upholstered / rounded part sitting on y. */
export function soft(w: number, h: number, d: number, r: number, mat: Mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cyl(rTop: number, rBot: number, h: number, mat: Mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function sphere(r: number, mat: Mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

/** 2-D axis-aligned collider in world XZ. */
export interface Collider { x0: number; z0: number; x1: number; z1: number }

export function colliderFrom(obj: THREE.Object3D, pad = 0): Collider {
  obj.updateWorldMatrix(true, true);
  const b = new THREE.Box3().setFromObject(obj);
  return { x0: b.min.x - pad, z0: b.min.z - pad, x1: b.max.x + pad, z1: b.max.z + pad };
}

export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));

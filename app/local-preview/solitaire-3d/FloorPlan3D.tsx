"use client";

// DEV-ONLY PREVIEW — returns 404 in production builds.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import {
  BUILDINGS,
  BUILDING_SPACING,
  CORE_ROOMS,
  FLOOR_HEIGHT,
  FLOOR_UNITS,
  MIRROR_X,
  MIRROR_Z,
  ROOM_COLORS,
  ROOM_LEGEND,
  UNIT_ROOMS,
  UPPER_FLOORS,
  type Room,
} from "./plan-data";

type Mode = "unit" | "floor" | "building";

const WALL_T = 0.45;
const WALL_COLOR = "#F7F1E6";

interface Picked {
  name: string;
  dims?: string;
  unit?: string;
}

function placeRoom(r: Room, flipX: boolean, flipZ: boolean): Room {
  const x = flipX ? MIRROR_X - (r.x + r.w) : r.x;
  const z = flipZ ? MIRROR_Z - (r.z + r.d) : r.z;
  return { ...r, x, z };
}

function label(text: string, sub?: string, variant: "room" | "unit" = "room") {
  const el = document.createElement("div");
  el.className =
    variant === "unit"
      ? "pointer-events-none rounded-full bg-[#111]/85 px-3 py-1 text-[11px] font-semibold tracking-wide text-white shadow"
      : "pointer-events-none text-center leading-tight text-[10px] font-medium text-[#3b2f24] [text-shadow:0_1px_2px_rgba(255,255,255,.9)]";
  el.innerHTML = sub ? `${text}<br/><span style="opacity:.7;font-weight:400">${sub}</span>` : text;
  return new CSS2DObject(el);
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();
const sharedMats = new Set<THREE.MeshStandardMaterial>();
function mat(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  const key = color + JSON.stringify(opts);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts });
    matCache.set(key, m);
    sharedMats.add(m);
  }
  return m;
}

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addFurniture(g: THREE.Group, r: Room) {
  const cx = r.x + r.w / 2;
  const cz = r.z + r.d / 2;
  const wood = mat("#8B6A4A");
  const fabric = mat("#F4EFE6");
  const dark = mat("#3A3530");
  switch (r.furniture) {
    case "bed": {
      const along = r.d >= r.w; // headboard against the long-axis wall
      const bw = 6, bl = 6.6;
      const hx = along ? cx : r.x + 0.6 + bl / 2;
      const hz = along ? r.z + 0.6 + bl / 2 : cz;
      g.add(box(along ? bw : bl, 1.6, along ? bl : bw, fabric, hx, 0.8, hz));
      g.add(box(along ? bw : 0.4, 3.2, along ? 0.4 : bw, wood, along ? hx : r.x + 0.6, 1.6, along ? r.z + 0.6 : hz));
      break;
    }
    case "sofa":
      g.add(box(7, 1.4, 2.8, mat("#7D6A58"), cx, 0.7, r.z + 2.2));
      g.add(box(7, 2.6, 0.6, mat("#6B5a4a"), cx, 1.3, r.z + 1.1));
      g.add(box(3.5, 0.9, 2, wood, cx, 0.45, r.z + 5.5));
      g.add(box(0.4, 3.5, 5, dark, r.x + 0.5, 1.75, cz + 3)); // TV unit
      break;
    case "dining":
      g.add(box(4, 0.25, 3, wood, cx, 2.5, r.z + 4.5));
      for (const dx of [-1.2, 1.2]) for (const dz of [-2, 2]) g.add(box(1.2, 1.5, 1.2, fabric, cx + dx, 0.75, r.z + 4.5 + dz));
      g.add(box(r.w - 0.8, 3, 2, mat("#E9E4DA"), cx, 1.5, r.z + r.d - 1.3)); // kitchen counter
      break;
    case "wc":
      g.add(box(1.4, 1.4, 2, fabric, r.x + 1.1, 0.7, r.z + r.d / 2));
      break;
  }
}

/** Walls around a room footprint; balconies get a low glass railing instead. */
function addWalls(g: THREE.Group, r: Room, height: number) {
  if (r.type === "balcony") {
    const glass = mat("#CFE3E8", { transparent: true, opacity: 0.45, roughness: 0.1 });
    const h = Math.min(3.5, height);
    g.add(box(r.w, h, 0.15, glass, r.x + r.w / 2, h / 2, r.z));
    g.add(box(0.15, h, r.d, glass, r.x, h / 2, r.z + r.d / 2));
    g.add(box(0.15, h, r.d, glass, r.x + r.w, h / 2, r.z + r.d / 2));
    return;
  }
  if (r.type === "core" || r.type === "stair") return;
  const wall = mat(r.type === "lift" ? "#6E757C" : WALL_COLOR);
  const h = height;
  g.add(box(r.w + WALL_T, h, WALL_T, wall, r.x + r.w / 2, h / 2, r.z));
  g.add(box(r.w + WALL_T, h, WALL_T, wall, r.x + r.w / 2, h / 2, r.z + r.d));
  g.add(box(WALL_T, h, r.d, wall, r.x, h / 2, r.z + r.d / 2));
  g.add(box(WALL_T, h, r.d, wall, r.x + r.w, h / 2, r.z + r.d / 2));
}

function addStairs(g: THREE.Group, r: Room) {
  const steps = 12;
  const m = mat("#CBC4B8");
  const run = r.w / steps;
  for (let i = 0; i < steps; i++) {
    const up = (i + 1) * 0.42; // first flight rises left → right
    g.add(box(run, up, r.d / 2 - 0.3, m, r.x + (i + 0.5) * run, up / 2, r.z + r.d / 4));
    const down = (steps - i) * 0.42; // return flight, mirrored
    g.add(box(run, down, r.d / 2 - 0.3, m, r.x + (i + 0.5) * run, down / 2, r.z + (3 * r.d) / 4));
  }
}

function buildRooms(
  g: THREE.Group,
  rooms: Room[],
  wallHeight: number,
  pickables: THREE.Mesh[],
  opts: { labels: boolean; unit?: string },
) {
  for (const r of rooms) {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(r.w, 0.3, r.d),
      new THREE.MeshStandardMaterial({ color: ROOM_COLORS[r.type], roughness: 0.9 }),
    );
    floor.position.set(r.x + r.w / 2, 0.15, r.z + r.d / 2);
    floor.receiveShadow = true;
    floor.userData = { name: r.name, dims: r.dims, unit: opts.unit, base: ROOM_COLORS[r.type] } satisfies Picked & { base: string };
    g.add(floor);
    pickables.push(floor);
    addWalls(g, r, wallHeight);
    if (r.type === "stair") addStairs(g, r);
    if (r.furniture) addFurniture(g, r);
    if (opts.labels && r.type !== "balcony" && r.w * r.d > 12) {
      const l = label(r.name, r.dims);
      l.position.set(r.x + r.w / 2, wallHeight + 1, r.z + r.d / 2);
      g.add(l);
    }
  }
}

function buildScene(mode: Mode, wallHeight: number, activeFloor: number, pickables: THREE.Mesh[]) {
  const root = new THREE.Group();
  if (mode === "unit") {
    buildRooms(root, UNIT_ROOMS, wallHeight, pickables, { labels: true, unit: "Flat 301 – 1401" });
    root.position.set(-21, 0, -11);
    return { root, target: new THREE.Vector3(0, 0, 0), camPos: new THREE.Vector3(28, 46, 46) };
  }

  if (mode === "floor") {
    for (const u of FLOOR_UNITS) {
      const rooms = UNIT_ROOMS.map((r) => placeRoom(r, u.flipX, u.flipZ));
      buildRooms(root, rooms, wallHeight, pickables, { labels: false, unit: u.label });
      const xs = rooms.map((r) => r.x + r.w / 2);
      const zs = rooms.map((r) => r.z + r.d / 2);
      const l = label(u.label, "3 BHK", "unit");
      l.position.set(xs.reduce((a, b) => a + b) / xs.length, wallHeight + 3, zs.reduce((a, b) => a + b) / zs.length);
      root.add(l);
    }
    buildRooms(root, CORE_ROOMS, wallHeight, pickables, { labels: true });
    root.position.set(-MIRROR_X / 2, 0, -MIRROR_Z / 2);
    return { root, target: new THREE.Vector3(0, 0, 0), camPos: new THREE.Vector3(55, 95, 95) };
  }

  // building: three blocks, ground (stilt parking) + 14 floors
  const slab = mat("#E9E0CF");
  const glassBand = mat("#9FB3B8", { roughness: 0.25, metalness: 0.2 });
  const glassActive = mat("#C9A96E", { roughness: 0.4, emissive: new THREE.Color("#5a4320"), emissiveIntensity: 0.35 });
  const column = mat("#BDB3A2");
  const footprint = [
    ...FLOOR_UNITS.flatMap((u) => {
      const rs = UNIT_ROOMS.filter((r) => r.type !== "balcony").map((r) => placeRoom(r, u.flipX, u.flipZ));
      const minX = Math.min(...rs.map((r) => r.x)), maxX = Math.max(...rs.map((r) => r.x + r.w));
      const minZ = Math.min(...rs.map((r) => r.z)), maxZ = Math.max(...rs.map((r) => r.z + r.d));
      return [{ x: minX, z: minZ, w: maxX - minX, d: maxZ - minZ }];
    }),
    { x: 17, z: 23.2, w: 47, d: 21 },
  ];
  BUILDINGS.forEach((b, bi) => {
    const bg = new THREE.Group();
    bg.position.x = bi * BUILDING_SPACING;
    // stilt columns on ground floor
    for (let x = 2; x < MIRROR_X; x += 14) for (const z of [2, 22, 45, 65]) bg.add(box(1.4, FLOOR_HEIGHT, 1.4, column, x, FLOOR_HEIGHT / 2, z));
    for (let f = 1; f <= UPPER_FLOORS; f++) {
      const y = f * FLOOR_HEIGHT;
      for (const fp of footprint) {
        bg.add(box(fp.w + 1, 1, fp.d + 1, slab, fp.x + fp.w / 2, y + 0.5, fp.z + fp.d / 2));
        const m = box(fp.w, FLOOR_HEIGHT - 1, fp.d, f === activeFloor ? glassActive : glassBand, fp.x + fp.w / 2, y + 1 + (FLOOR_HEIGHT - 1) / 2, fp.z + fp.d / 2);
        m.userData = { name: `Building ${b} · Floor ${f}`, dims: `Flats ${f}01 – ${f}04`, base: "" };
        bg.add(m);
        pickables.push(m);
      }
    }
    // roof slab + terrace parapet
    for (const fp of footprint) bg.add(box(fp.w + 1, 1.2, fp.d + 1, slab, fp.x + fp.w / 2, (UPPER_FLOORS + 1) * FLOOR_HEIGHT + 0.6, fp.z + fp.d / 2));
    const tag = label(`Building ${b}`, "G+14", "unit");
    tag.position.set(MIRROR_X / 2, (UPPER_FLOORS + 1) * FLOOR_HEIGHT + 8, MIRROR_Z / 2);
    bg.add(tag);
    root.add(bg);
  });
  const width = BUILDING_SPACING * 2 + MIRROR_X;
  root.position.set(-width / 2, 0, -MIRROR_Z / 2);
  return { root, target: new THREE.Vector3(0, 65, 0), camPos: new THREE.Vector3(250, 190, 390) };
}

function disposeTree(obj: THREE.Object3D) {
  obj.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      // shared cached materials live for the page; per-room floor materials don't
      if (!sharedMats.has(o.material as THREE.MeshStandardMaterial)) (o.material as THREE.Material).dispose();
    }
    if (o instanceof CSS2DObject) o.element.remove();
  });
}

export default function FloorPlan3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const ctx = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    root?: THREE.Group;
    pickables: THREE.Mesh[];
  } | null>(null);
  const [mode, setMode] = useState<Mode>("unit");
  const [wallHeight, setWallHeight] = useState(7);
  const [activeFloor, setActiveFloor] = useState(3);
  const [picked, setPicked] = useState<Picked | null>(null);

  // one-time renderer setup
  useEffect(() => {
    const mount = mountRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      mount.innerHTML =
        '<div class="grid h-full place-items-center p-8 text-center text-muted">WebGL is unavailable in this browser. Open this page in Chrome, Firefox or Edge with hardware acceleration on.</div>';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const labels = new CSS2DRenderer();
    labels.domElement.style.position = "absolute";
    labels.domElement.style.inset = "0";
    labels.domElement.style.pointerEvents = "none";
    mount.appendChild(labels.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#F0E6D0");
    scene.fog = new THREE.Fog("#F0E6D0", 400, 900);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 2000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2.05;

    scene.add(new THREE.HemisphereLight("#fff8ec", "#b7a283", 1.4));
    const sun = new THREE.DirectionalLight("#fff3df", 2.4);
    sun.position.set(120, 220, 90);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -220, right: 220, top: 220, bottom: -220, far: 700 });
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(700, 64), new THREE.MeshStandardMaterial({ color: "#E3D6BC", roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    ctx.current = { scene, camera, controls, pickables: [] };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      renderer.setSize(w, h);
      labels.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    // hover picking
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hovered: THREE.Mesh | null = null;
    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(ctx.current?.pickables ?? [], false)[0]?.object as THREE.Mesh | undefined;
      if (hit === hovered) return;
      if (hovered?.userData.base) (hovered.material as THREE.MeshStandardMaterial).color.set(hovered.userData.base);
      hovered = hit ?? null;
      if (hovered?.userData.base) (hovered.material as THREE.MeshStandardMaterial).color.set("#C9A96E");
      renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
      setPicked(hovered ? { name: hovered.userData.name, dims: hovered.userData.dims, unit: hovered.userData.unit } : null);
    };
    renderer.domElement.addEventListener("pointermove", onMove);

    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
      labels.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener("pointermove", onMove);
      ro.disconnect();
      controls.dispose();
      if (ctx.current?.root) disposeTree(ctx.current.root);
      renderer.dispose();
      mount.innerHTML = "";
      ctx.current = null;
    };
  }, []);

  // (re)build model when options change; keep the camera unless the mode changed
  const lastMode = useRef<Mode | null>(null);
  useEffect(() => {
    const c = ctx.current;
    if (!c) return;
    if (c.root) {
      c.scene.remove(c.root);
      disposeTree(c.root);
    }
    c.pickables = [];
    const { root, target, camPos } = buildScene(mode, wallHeight, activeFloor, c.pickables);
    c.root = root;
    c.scene.add(root);
    if (lastMode.current !== mode) {
      c.controls.target.copy(target);
      c.camera.position.copy(camPos);
      lastMode.current = mode;
      setPicked(null);
    }
  }, [mode, wallHeight, activeFloor]);

  const modes: { id: Mode; label: string; hint: string }[] = [
    { id: "unit", label: "3 BHK flat", hint: "Flat 301 · Building A" },
    { id: "floor", label: "Typical floor", hint: "4 flats + lift core" },
    { id: "building", label: "Full project", hint: "3 towers · G+14" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="relative h-[68vh] min-h-[480px] overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
        <div ref={mountRef} className="absolute inset-0" />
        <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-white/85 px-4 py-3 text-sm shadow backdrop-blur">
          {picked ? (
            <>
              <p className="font-heading text-base text-primary">{picked.name}</p>
              {picked.dims && <p className="text-muted">{picked.dims}</p>}
              {picked.unit && <p className="mt-1 text-xs uppercase tracking-wider text-sienna">{picked.unit}</p>}
            </>
          ) : (
            <p className="text-muted">Hover a room · drag to orbit · scroll to zoom</p>
          )}
        </div>
      </div>

      <aside className="space-y-6">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-sienna">View</p>
          <div className="grid gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  mode === m.id ? "border-primary bg-primary text-white" : "border-border bg-white/60 hover:border-champagne"
                }`}
              >
                <span className="block font-medium">{m.label}</span>
                <span className={`text-xs ${mode === m.id ? "text-white/70" : "text-muted"}`}>{m.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {mode !== "building" ? (
          <label className="block">
            <span className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-[0.2em] text-sienna">
              Wall cutaway <span className="text-muted normal-case tracking-normal">{wallHeight} ft</span>
            </span>
            <input type="range" min={1} max={10} step={0.5} value={wallHeight} onChange={(e) => setWallHeight(+e.target.value)} className="w-full accent-[#7A5535]" />
          </label>
        ) : (
          <label className="block">
            <span className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-[0.2em] text-sienna">
              Highlight floor <span className="text-muted normal-case tracking-normal">Floor {activeFloor}</span>
            </span>
            <input type="range" min={1} max={UPPER_FLOORS} value={activeFloor} onChange={(e) => setActiveFloor(+e.target.value)} className="w-full accent-[#7A5535]" />
          </label>
        )}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-sienna">Legend</p>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {ROOM_LEGEND.map((l) => (
              <li key={l.type} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm border border-black/10" style={{ background: ROOM_COLORS[l.type] }} />
                {l.label}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

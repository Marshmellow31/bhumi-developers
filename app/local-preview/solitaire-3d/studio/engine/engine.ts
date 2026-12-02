// LOCAL PREVIEW ONLY — the studio engine: one renderer, one camera owner per frame
// (walk | orbit | shot), time-of-day, post-processing and recording hooks.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Sky } from "three/addons/objects/Sky.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import type { Collider } from "./core";
import { createMaterials, type Materials } from "./materials";
import { buildFlat, STOPS, type FlatBuild } from "./flat";
import { buildExterior, FLAT_ORIGIN, type ExteriorBuild } from "./exterior";
import { SHOTS, sampleReel, sampleShot, reelDuration, shotDuration, type TimeOfDay, type Pose } from "./shots";

export type Mode = "walk" | "orbit" | "shot";
export type Space = "interior" | "exterior";
export type Quality = "high" | "low";

export interface EngineState {
  mode: Mode;
  space: Space;
  tod: TimeOfDay;
  locked: boolean;
  shotId: string | null;
  shotTime: number;
  shotDuration: number;
  room: string | null;
  fov: number;
}

const EYE = 1.6;
const RADIUS = 0.22;

const TOD: Record<TimeOfDay, {
  elev: number; azim: number; exposure: number; sun: number; sunColor: string; hemi: number; sky: string; ground: string;
  fog: string; fogDensity: number; turbidity: number; rayleigh: number; interior: number; window: number;
  glow: { facade: number; shop: number; led: number; street: number; head: number; tail: number; sign: number }; bloom: number;
}> = {
  day: { elev: 52, azim: 35, exposure: 0.62, sun: 3.2, sunColor: "#fff4e6", hemi: 0.7, sky: "#cfe0f5", ground: "#8a7a62", fog: "#cdd8e2", fogDensity: 0.0009, turbidity: 3, rayleigh: 1.2, interior: 0.3, window: 4,
    glow: { facade: 0, shop: 0.12, led: 0, street: 0, head: 0, tail: 0, sign: 0 }, bloom: 0.12 },
  golden: { elev: 7, azim: 68, exposure: 0.55, sun: 2.6, sunColor: "#ffb36b", hemi: 0.45, sky: "#ffd8b0", ground: "#6a5a48", fog: "#e3c3a3", fogDensity: 0.0012, turbidity: 6, rayleigh: 2.2, interior: 0.85, window: 2,
    glow: { facade: 0.4, shop: 0.7, led: 1.4, street: 1.0, head: 1.4, tail: 1.1, sign: 0.4 }, bloom: 0.32 },
  night: { elev: -3.2, azim: 250, exposure: 0.9, sun: 0.35, sunColor: "#9fb2ff", hemi: 0.18, sky: "#33467a", ground: "#16161d", fog: "#1c2438", fogDensity: 0.0013, turbidity: 2, rayleigh: 3.0, interior: 1, window: 0,
    glow: { facade: 0.85, shop: 1.2, led: 3, street: 4, head: 4, tail: 3, sign: 0.9 }, bloom: 0.75 },
};

const INTERIOR_TONE: Record<TimeOfDay, { exposure: number; bloom: number; threshold: number; radius: number; env: number; lamps: number; window: number }> = {
  day: { exposure: 0.42, bloom: 0.08, threshold: 2.2, radius: 0.3, env: 0.3, lamps: 0.08, window: 0.9 },
  golden: { exposure: 0.42, bloom: 0.12, threshold: 2.2, radius: 0.3, env: 0.25, lamps: 0.22, window: 0.45 },
  night: { exposure: 0.55, bloom: 0.2, threshold: 2.0, radius: 0.35, env: 0.1, lamps: 0.3, window: 0 },
};
const EXTERIOR_TONE: Record<TimeOfDay, { exposure: number; bloom: number; threshold: number; radius: number; env: number; lamps: number; window: number }> = {
  day: { exposure: 0.6, bloom: 0.08, threshold: 1.2, radius: 0.4, env: 0.8, lamps: 0, window: 0 },
  golden: { exposure: 0.55, bloom: 0.22, threshold: 1.0, radius: 0.4, env: 0.7, lamps: 0, window: 0 },
  night: { exposure: 0.85, bloom: 0.4, threshold: 0.75, radius: 0.35, env: 0.3, lamps: 0, window: 0 },
};

const FadeShader = {
  uniforms: { tDiffuse: { value: null }, uFade: { value: 0 }, uVignette: { value: 0.22 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uFade; uniform float uVignette; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; float v = 1.0 - uVignette * dot(d, d) * 2.2;
      gl_FragColor = vec4(c.rgb * v * (1.0 - uFade), c.a); }`,
};

export class Engine {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private gtao?: GTAOPass;
  private bloom: UnrealBloomPass;
  private fadePass: ShaderPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.05, 6000);
  private M: Materials;
  private flat: FlatBuild;
  private ext: ExteriorBuild;
  private sky = new Sky();
  private sun = new THREE.DirectionalLight("#ffffff", 3);
  private hemi = new THREE.HemisphereLight("#ffffff", "#888888", 0.5);
  private pmrem: THREE.PMREMGenerator;
  private envRT?: THREE.WebGLRenderTarget;
  private orbit: OrbitControls;
  private colliders: Collider[] = [];
  private state: EngineState;
  private listeners = new Set<(s: EngineState) => void>();
  private keys = new Set<string>();
  private yaw = 0;
  private pitch = 0;
  private dragging = false;
  private simTime = 0;
  private last = performance.now() / 1000;
  private fade = 0;
  private fadeTo = 0;
  private pendingTeleport: (() => void) | null = null;
  private baseTod: TimeOfDay = "golden";
  private recording: boolean;
  private frames = 0;
  private disposed = false;
  private notifyAt = 0;

  constructor(container: HTMLElement, opts: { record?: boolean; quality?: Quality } = {}) {
    this.recording = !!opts.record;
    const quality = opts.quality ?? "high";
    this.renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: this.recording, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(quality === "high" ? Math.min(window.devicePixelRatio, 1.5) : 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.canvas = this.renderer.domElement;
    this.canvas.style.display = "block";
    this.canvas.style.touchAction = "none";
    container.appendChild(this.canvas);
    RectAreaLightUniformsLib.init();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);

    // ── scene content ─────────────────────────────────────────────────────────────────────
    this.M = createMaterials();
    this.flat = buildFlat(this.M);
    this.flat.group.position.copy(FLAT_ORIGIN);
    this.ext = buildExterior(this.M);
    this.scene.add(this.flat.group, this.ext.group);
    this.colliders = this.flat.colliders.map((c) => ({ x0: c.x0 + FLAT_ORIGIN.x, z0: c.z0 + FLAT_ORIGIN.z, x1: c.x1 + FLAT_ORIGIN.x, z1: c.z1 + FLAT_ORIGIN.z }));

    this.sky.scale.setScalar(5000);
    this.scene.add(this.sky);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.0002;
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.radius = 3;
    this.scene.add(this.sun, this.sun.target, this.hemi);

    // ── post ──────────────────────────────────────────────────────────────────────────────
    const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: quality === "high" ? 4 : 0 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (quality === "high") {
      this.gtao = new GTAOPass(this.scene, this.camera, 16, 16);
      this.gtao.blendIntensity = 0.9;
      this.composer.addPass(this.gtao);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(16, 16), 0.3, 0.55, 0.88);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.fadePass = new ShaderPass(FadeShader);
    this.composer.addPass(this.fadePass);

    // ── controls ──────────────────────────────────────────────────────────────────────────
    this.orbit = new OrbitControls(this.camera, this.canvas);
    this.orbit.enableDamping = true;
    this.orbit.minDistance = 15;
    this.orbit.maxDistance = 700;
    this.orbit.maxPolarAngle = Math.PI * 0.495;
    this.orbit.target.set(41, 24, 10);
    this.orbit.enabled = false;

    this.state = { mode: "walk", space: "interior", tod: "golden", locked: false, shotId: null, shotTime: 0, shotDuration: 0, room: "foyer", fov: 56 };
    this.bindInput();
    this.applyTod("golden");
    this.setSpace("interior");
    this.teleport("foyer", true);

    const ro = new ResizeObserver(() => this.resize(container.clientWidth, container.clientHeight));
    ro.observe(container);
    this.resize(container.clientWidth, container.clientHeight);
    this.cleanup.push(() => ro.disconnect());

    this.renderer.setAnimationLoop(() => this.frame());
  }

  private cleanup: (() => void)[] = [];

  // ── public API ───────────────────────────────────────────────────────────────────────────
  subscribe(fn: (s: EngineState) => void) {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  get stops() { return STOPS; }
  get shots() { return SHOTS; }

  setSpace(space: Space) {
    this.stopShot();
    this.state.space = space;
    this.applyVisibility(space);
    if (space === "exterior") {
      this.setMode("orbit");
      this.camera.position.set(150, 62, 185);
      this.orbit.target.set(41, 24, 10);
      this.setFov(38);
    } else {
      this.setMode("walk");
      this.teleport(this.state.room ?? "foyer", true);
      this.setFov(56);
    }
    this.emit();
  }

  setTod(tod: TimeOfDay) {
    this.baseTod = tod;
    this.applyTod(tod);
    this.emit();
  }

  setFov(fov: number) {
    this.state.fov = fov;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
    this.emit();
  }

  teleport(id: string, instant = false) {
    const s = STOPS.find((x) => x.id === id);
    if (!s) return;
    const go = () => {
      this.camera.position.set(s.pos[0] + FLAT_ORIGIN.x, s.pos[1] + FLAT_ORIGIN.y, s.pos[2] + FLAT_ORIGIN.z);
      const look = new THREE.Vector3(s.look[0] + FLAT_ORIGIN.x, s.look[1] + FLAT_ORIGIN.y, s.look[2] + FLAT_ORIGIN.z);
      const d = look.sub(this.camera.position).normalize();
      this.yaw = Math.atan2(-d.x, -d.z);
      this.pitch = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1));
      this.applyLook();
      this.state.room = id;
      this.emit();
    };
    if (this.state.space !== "interior") {
      this.state.space = "interior";
      this.applyVisibility("interior");
      this.setFov(56);
    }
    this.stopShot();
    this.setMode("walk");
    if (instant) go();
    else { this.pendingTeleport = go; this.fadeTo = 1; }
  }

  requestLock() {
    if (this.state.mode !== "walk") return;
    this.canvas.requestPointerLock?.();
  }

  /** Start a shot (or "reel") in real time. */
  playShot(id: string) {
    this.setMode("shot");
    this.state.shotId = id;
    this.state.shotTime = 0;
    this.state.shotDuration = id === "reel" ? reelDuration() : shotDuration(SHOTS.find((s) => s.id === id)!);
    this.applyPose(this.poseAt(0));
    this.emit();
  }

  /** Recording hook: jump to an exact time in the current shot. */
  setShotTime(t: number) {
    if (this.state.mode !== "shot" || !this.state.shotId) return;
    this.state.shotTime = Math.min(t, this.state.shotDuration);
    this.applyPose(this.poseAt(this.state.shotTime));
  }

  stopShot() {
    if (this.state.mode !== "shot") return;
    this.state.shotId = null;
    this.fadePass.uniforms.uFade.value = 0;
    this.applyTod(this.baseTod);
    this.applyVisibility(this.state.space);
    if (this.state.space === "exterior") this.setMode("orbit");
    else { this.setMode("walk"); this.teleport(this.state.room ?? "foyer", true); }
    this.setFov(this.state.space === "exterior" ? 38 : 56);
  }

  /** Record the current shot to WebM in real time (MediaRecorder). */
  async recordWebm(id: string, fps = 60): Promise<Blob> {
    const stream = this.canvas.captureStream(fps);
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "video/webm";
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 20_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<Blob>((res) => (rec.onstop = () => res(new Blob(chunks, { type: "video/webm" }))));
    this.playShot(id);
    rec.start(250);
    await new Promise<void>((res) => {
      const check = () => (this.state.mode !== "shot" || this.state.shotTime >= this.state.shotDuration ? res() : requestAnimationFrame(check));
      check();
    });
    rec.stop();
    return done;
  }

  get ready() { return this.frames > 4; }

  dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.cleanup.forEach((f) => f());
    this.orbit.dispose();
    this.composer.dispose();
    this.envRT?.dispose();
    this.pmrem.dispose();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          (m as THREE.MeshStandardMaterial).map?.dispose();
          m.dispose();
        });
      }
    });
    this.renderer.dispose();
    this.canvas.remove();
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // ── internals ────────────────────────────────────────────────────────────────────────────
  private emit(force = false) {
    const now = performance.now();
    if (!force && now < this.notifyAt) return;
    this.notifyAt = now + 100;
    const snap = { ...this.state };
    this.listeners.forEach((f) => f(snap));
  }

  private setMode(mode: Mode) {
    this.state.mode = mode;
    this.orbit.enabled = mode === "orbit";
    if (mode !== "walk" && document.pointerLockElement === this.canvas) document.exitPointerLock();
    this.emit(true);
  }

  private applyVisibility(space: Space) {
    const inside = space === "interior";
    this.flat.group.visible = inside;
    this.ext.patch.visible = !inside;
    this.flat.lights.forEach((l) => (l.visible = inside));
    this.flat.windowLights.forEach((l) => (l.visible = inside));
    const s = this.sun.shadow.camera;
    if (inside) {
      this.sun.target.position.set(FLAT_ORIGIN.x + 6.5, FLAT_ORIGIN.y, FLAT_ORIGIN.z + 3);
      Object.assign(s, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 400 });
    } else {
      this.sun.target.position.set(41, 0, 10);
      Object.assign(s, { left: -110, right: 110, top: 110, bottom: -110, near: 1, far: 900 });
    }
    s.updateProjectionMatrix();
    this.placeSun();
    if (this.gtao) {
      this.gtao.updateGtaoMaterial({ radius: inside ? 0.45 : 3.5, distanceExponent: 1, thickness: inside ? 1 : 6, scale: 1, samples: 16 });
    }
    this.applyTone();
  }

  /**
   * Exposure, bloom and fill differ by space: interiors are lit by lamps + window light at
   * close range, so they get their own exposure, a high bloom threshold (only lamps and LED
   * strips glow, never white walls) and dimmer sky fill / reflections.
   */
  private applyTone() {
    if (!this.currentTod) return;
    const tod = this.currentTod;
    const p = TOD[tod];
    const inside = this.flat.group.visible;
    const T = inside ? INTERIOR_TONE[tod] : EXTERIOR_TONE[tod];
    this.renderer.toneMappingExposure = T.exposure;
    this.bloom.strength = T.bloom;
    this.bloom.threshold = T.threshold;
    this.bloom.radius = T.radius;
    this.hemi.intensity = p.hemi * (inside ? 0.45 : 1);
    this.scene.environmentIntensity = T.env;
    this.flat.lights.forEach((l) => (l.power = (l.userData.lumens as number) * T.lamps));
    this.flat.windowLights.forEach((l) => (l.intensity = T.window));
  }

  private sunDir = new THREE.Vector3();
  private placeSun() {
    const t = this.sun.target.position;
    this.sun.position.copy(t).addScaledVector(this.sunDir, 300);
  }

  private currentTod: TimeOfDay | null = null;
  private applyTod(tod: TimeOfDay) {
    if (this.currentTod === tod) return;
    this.currentTod = tod;
    this.state.tod = tod;
    const p = TOD[tod];
    const phi = THREE.MathUtils.degToRad(90 - p.elev), theta = THREE.MathUtils.degToRad(p.azim);
    this.sunDir.setFromSphericalCoords(1, phi, theta);
    const u = this.sky.material.uniforms;
    u.sunPosition.value.copy(this.sunDir);
    u.turbidity.value = p.turbidity;
    u.rayleigh.value = p.rayleigh;
    u.mieCoefficient.value = 0.005;
    u.mieDirectionalG.value = 0.8;
    // keep a light above the horizon at night (moonlight) so shapes still read
    const lightDir = p.elev < 0 ? new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(50), theta) : this.sunDir;
    this.sunDir.copy(lightDir);
    this.sun.color.set(p.sunColor);
    this.sun.intensity = p.sun;
    this.placeSun();
    this.hemi.color.set(p.sky);
    this.hemi.groundColor.set(p.ground);
    this.scene.fog = new THREE.FogExp2(p.fog, p.fogDensity);
    const M = this.M;
    M.facadeGlassLit.emissiveIntensity = p.glow.facade;
    M.shopGlass.emissiveIntensity = p.glow.shop;
    M.signLed.emissiveIntensity = p.glow.led;
    M.streetHead.emissiveIntensity = p.glow.street;
    M.headlight.emissiveIntensity = p.glow.head;
    M.taillight.emissiveIntensity = p.glow.tail;
    M.sign.emissiveIntensity = p.glow.sign;
    // environment from the sky for reflections
    const envScene = new THREE.Scene();
    const skyCopy = new Sky();
    skyCopy.scale.setScalar(1000);
    Object.entries(u).forEach(([k, v]) => {
      const dst = skyCopy.material.uniforms[k];
      if (dst) dst.value = (v.value as { clone?: () => unknown })?.clone ? (v.value as THREE.Vector3).clone() : v.value;
    });
    envScene.add(skyCopy);
    if (tod === "night") envScene.add(new THREE.AmbientLight("#ffffff", 1));
    this.envRT?.dispose();
    this.envRT = this.pmrem.fromScene(envScene, 0.02);
    this.scene.environment = this.envRT.texture;
    this.applyTone();
    skyCopy.geometry.dispose();
    skyCopy.material.dispose();
  }

  private poseAt(t: number): Pose {
    const id = this.state.shotId!;
    if (id === "reel") return sampleReel(t);
    return sampleShot(SHOTS.find((s) => s.id === id)!, t);
  }

  private applyPose(p: Pose) {
    this.applyTod(p.shot.tod);
    if (this.flat.group.visible !== (p.shot.space === "interior")) this.applyVisibility(p.shot.space);
    this.camera.position.copy(p.pos);
    this.camera.lookAt(p.look);
    if (Math.abs(this.camera.fov - p.fov) > 1e-3) {
      this.camera.fov = p.fov;
      this.camera.updateProjectionMatrix();
    }
    this.fadePass.uniforms.uFade.value = p.fade;
  }

  private applyLook() {
    this.camera.quaternion.setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, "YXZ"));
  }

  private bindInput() {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input,textarea,select")) return;
      this.keys.add(e.code);
      if (e.code === "Escape" && this.state.mode === "shot") this.stopShot();
    };
    const up = (e: KeyboardEvent) => this.keys.delete(e.code);
    const blur = () => this.keys.clear();
    const move = (e: PointerEvent | MouseEvent) => {
      if (this.state.mode !== "walk") return;
      const locked = document.pointerLockElement === this.canvas;
      if (!locked && !this.dragging) return;
      const k = locked ? 0.0022 : 0.004;
      this.yaw -= e.movementX * k;
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * k, -1.35, 1.35);
      this.applyLook();
    };
    const pd = (e: PointerEvent) => {
      if (this.state.mode === "walk" && document.pointerLockElement !== this.canvas) {
        this.dragging = true;
        this.canvas.setPointerCapture(e.pointerId);
      }
    };
    const pu = (e: PointerEvent) => {
      this.dragging = false;
      if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
    };
    const lockChange = () => {
      this.state.locked = document.pointerLockElement === this.canvas;
      this.emit(true);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    document.addEventListener("mousemove", move);
    this.canvas.addEventListener("pointerdown", pd);
    this.canvas.addEventListener("pointerup", pu);
    this.canvas.addEventListener("pointercancel", pu);
    document.addEventListener("pointerlockchange", lockChange);
    this.cleanup.push(() => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      document.removeEventListener("mousemove", move);
      this.canvas.removeEventListener("pointerdown", pd);
      this.canvas.removeEventListener("pointerup", pu);
      this.canvas.removeEventListener("pointercancel", pu);
      document.removeEventListener("pointerlockchange", lockChange);
    });
  }

  private walk(dt: number) {
    const k = this.keys;
    const f = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0);
    const s = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0);
    if (!f && !s) return;
    const speed = (k.has("ShiftLeft") || k.has("ShiftRight") ? 3.0 : 1.35) * dt;
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const len = Math.hypot(f, s);
    const dx = ((-sin * f + cos * s) / len) * speed;
    const dz = ((-cos * f - sin * s) / len) * speed;
    const p = this.camera.position;
    if (!this.hits(p.x + dx, p.z)) p.x += dx;
    if (!this.hits(p.x, p.z + dz)) p.z += dz;
    p.y = FLAT_ORIGIN.y + EYE;
    this.state.room = this.roomAt(p.x - FLAT_ORIGIN.x, p.z - FLAT_ORIGIN.z) ?? this.state.room;
    this.emit();
  }

  private hits(x: number, z: number) {
    for (const c of this.colliders) {
      const cx = Math.max(c.x0, Math.min(x, c.x1));
      const cz = Math.max(c.z0, Math.min(z, c.z1));
      if ((x - cx) ** 2 + (z - cz) ** 2 < RADIUS * RADIUS) return true;
    }
    return false;
  }

  private roomAt(x: number, z: number) {
    const near = STOPS.map((s) => ({ id: s.id, d: (s.pos[0] - x) ** 2 + (s.pos[2] - z) ** 2 })).sort((a, b) => a.d - b.d)[0];
    return near?.id ?? null;
  }

  private frame() {
    if (this.disposed) return;
    const now = performance.now() / 1000;
    const dt = Math.min(0.1, Math.max(0, now - this.last));
    this.last = now;

    // fade (teleports)
    if (this.fadeTo !== this.fade) {
      this.fade = THREE.MathUtils.clamp(this.fade + Math.sign(this.fadeTo - this.fade) * dt * 5, 0, 1);
      if (this.fade === 1 && this.pendingTeleport) {
        this.pendingTeleport();
        this.pendingTeleport = null;
        this.fadeTo = 0;
      }
      this.fadePass.uniforms.uFade.value = this.fade;
    }

    if (this.state.mode === "shot") {
      if (!this.recording) {
        this.state.shotTime += dt;
        if (this.state.shotTime >= this.state.shotDuration) {
          this.state.shotTime = this.state.shotDuration;
          this.applyPose(this.poseAt(this.state.shotTime));
          this.stopShot();
        } else this.applyPose(this.poseAt(this.state.shotTime));
      }
      this.simTime = 40 + this.state.shotTime; // deterministic traffic during shots
      this.emit();
    } else {
      this.simTime += dt;
      if (this.state.mode === "walk") this.walk(dt);
      if (this.state.mode === "orbit") this.orbit.update();
    }
    this.ext.update(this.simTime);
    this.composer.render();
    this.frames++;
  }
}

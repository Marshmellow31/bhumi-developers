"use client";

// LOCAL PREVIEW ONLY — Solitaire Pallazzo Ad Studio UI.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Engine, EngineState } from "./engine/engine";
import { SHOTS, shotDuration, reelDuration, type TimeOfDay } from "./engine/shots";
import { STOPS } from "./engine/flat";

type Aspect = "fill" | "16:9" | "9:16" | "1:1" | "4:5";
const ASPECTS: Aspect[] = ["fill", "16:9", "9:16", "1:1", "4:5"];
const ratio = (a: Aspect) => (a === "fill" ? 0 : a === "16:9" ? 16 / 9 : a === "9:16" ? 9 / 16 : a === "1:1" ? 1 : 4 / 5);

const noopSubscribe = () => () => {};

declare global {
  interface Window {
    __ready?: boolean;
    __recording?: boolean;
    __recordFrame?: (t: number) => void;
    __duration?: number;
  }
}

export default function Studio() {
  const stageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [s, setS] = useState<EngineState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aspect, setAspect] = useState<Aspect>("fill");
  const [guides, setGuides] = useState(false);
  const [hideUi, setHideUi] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  // URL params are read after mount so server and client render the same first frame
  const search = useSyncExternalStore(noopSubscribe, () => window.location.search, () => null);
  const params = useMemo(() => (search === null ? null : new URLSearchParams(search)), [search]);
  const record = params?.get("record") === "1";

  // Keep site chrome out of the frame: the enquiry <dialog> (top layer) and Next's dev badge.
  useEffect(() => {
    try { sessionStorage.setItem("bhumi-whatsapp-enquiry-dismissed", "true"); } catch { /* optional */ }
    const style = document.createElement("style");
    style.textContent = "nextjs-portal{display:none!important}";
    document.head.appendChild(style);
    const closeDialogs = () => document.querySelectorAll("dialog[open]").forEach((d) => (d as HTMLDialogElement).close());
    const mo = new MutationObserver(closeDialogs);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    closeDialogs();
    return () => { mo.disconnect(); style.remove(); };
  }, []);

  // fit the render box to the chosen aspect ratio
  useLayoutEffect(() => {
    const stage = stageRef.current, box = boxRef.current;
    if (!stage || !box) return;
    const fit = () => {
      const W = stage.clientWidth, H = stage.clientHeight, r = ratio(record ? "fill" : aspect);
      let w = W, h = H;
      if (r) { if (W / H > r) w = Math.round(H * r); else h = Math.round(W / r); }
      box.style.width = `${w}px`;
      box.style.height = `${h}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [aspect, record]);

  useEffect(() => {
    if (!params) return;
    document.body.classList.remove("cursor-active");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let engine: Engine | null = null;
    let unsub: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const { Engine } = await import("./engine/engine");
      if (cancelled || !boxRef.current) return;
      try {
        engine = new Engine(boxRef.current, { record, quality: params.get("q") === "low" ? "low" : "high" });
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return;
      }
      engineRef.current = engine;
      unsub = engine.subscribe(setS);
      const tod = params.get("tod") as TimeOfDay | null;
      if (tod) engine.setTod(tod);
      if (params.get("space") === "exterior") engine.setSpace("exterior");
      if (record) {
        const shot = params.get("shot") ?? "reel";
        engine.playShot(shot);
        window.__duration = shot === "reel" ? reelDuration() : shotDuration(SHOTS.find((x) => x.id === shot)!);
        window.__recordFrame = (t) => engine!.setShotTime(t);
        engine.setShotTime(0);
        const wait = () => (engine!.ready ? (window.__ready = true) : requestAnimationFrame(wait));
        wait();
      }
    })();
    const key = (e: KeyboardEvent) => {
      if (e.code === "KeyH" && !(e.target as HTMLElement)?.closest?.("input")) setHideUi((v) => !v);
    };
    window.addEventListener("keydown", key);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", key);
      unsub?.();
      engine?.dispose();
      engineRef.current = null;
      document.body.style.overflow = prevOverflow;
    };
  }, [params, record]);

  const E = () => engineRef.current;
  const recordWebm = async (id: string) => {
    const e = E();
    if (!e) return;
    setBusy(id);
    try {
      const blob = await e.recordWebm(id);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `solitaire-${id}-${aspect.replace(":", "x")}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } finally {
      setBusy(null);
    }
  };

  const showUi = !record && !hideUi;
  const playing = s?.mode === "shot";
  const interior = s?.space === "interior";

  return (
    <div className="fixed inset-0 z-[20000] flex bg-[#0d0d0e] text-[#efe7da]" style={{ cursor: "auto" }}>
      <div ref={stageRef} className="relative flex flex-1 items-center justify-center overflow-hidden">
        <div ref={boxRef} className="relative overflow-hidden bg-black">
          {guides && showUi && (
            <div className="pointer-events-none absolute inset-0 z-10">
              <div className="absolute inset-[5%] border border-white/35" />
              <div className="absolute inset-[10%] border border-dashed border-white/30" />
              <div className="absolute left-1/3 top-0 h-full w-px bg-white/15" />
              <div className="absolute left-2/3 top-0 h-full w-px bg-white/15" />
              <div className="absolute left-0 top-1/3 h-px w-full bg-white/15" />
              <div className="absolute left-0 top-2/3 h-px w-full bg-white/15" />
            </div>
          )}
          {showUi && interior && s?.mode === "walk" && !s.locked && (
            <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center">
              <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-black/60 px-4 py-2 text-xs backdrop-blur">
                <button onClick={() => E()?.requestLock()} className="rounded-full bg-[#c9a96e] px-3 py-1 font-semibold text-black">
                  Enter walk mode
                </button>
                <span className="text-white/70">WASD / arrows to move · Shift to run · drag or mouse to look · Esc to release</span>
              </div>
            </div>
          )}
          {showUi && playing && (
            <div className="absolute inset-x-6 bottom-5 z-10 flex items-center gap-3 text-xs">
              <span className="rounded bg-black/60 px-2 py-1">{s.shotId === "reel" ? "Ad reel" : SHOTS.find((x) => x.id === s.shotId)?.label}</span>
              <div className="h-1 flex-1 overflow-hidden rounded bg-white/20">
                <div className="h-full bg-[#c9a96e]" style={{ width: `${(100 * s.shotTime) / Math.max(0.01, s.shotDuration)}%` }} />
              </div>
              <span className="tabular-nums">{s.shotTime.toFixed(1)} / {s.shotDuration.toFixed(1)}s</span>
              {!busy && <button onClick={() => E()?.stopShot()} className="rounded bg-white/15 px-2 py-1 hover:bg-white/25">Stop</button>}
            </div>
          )}
          {busy && showUi && (
            <div className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-red-600/90 px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> REC {busy}
            </div>
          )}
          {error && (
            <div className="absolute inset-0 z-20 grid place-items-center p-10 text-center text-sm text-white/80">
              WebGL could not start ({error}). Open this page in Chrome, Edge or Firefox with hardware acceleration on.
            </div>
          )}
        </div>
        {showUi && (
          <div className="pointer-events-none absolute left-5 top-4 z-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#c9a96e]">Local preview · Ad Studio</p>
            <p className="font-heading text-2xl">Solitaire Pallazzo</p>
            <p className="text-xs text-white/60">
              {interior ? `Flat 701 · Tower A · ${STOPS.find((x) => x.id === s?.room)?.label ?? ""}` : "Tavra, Bharuch · 3 towers · G+14"}
            </p>
          </div>
        )}
      </div>

      {showUi && (
        <aside className="flex w-[310px] shrink-0 flex-col gap-5 overflow-y-auto border-l border-white/10 bg-[#141415] p-5 text-sm">
          <Section title="View">
            <Seg options={[["interior", "Interior walk"], ["exterior", "Exterior"]]} value={s?.space} onChange={(v) => E()?.setSpace(v as "interior" | "exterior")} />
          </Section>
          <Section title="Time of day">
            <Seg options={[["day", "Day"], ["golden", "Golden"], ["night", "Night"]]} value={s?.tod} onChange={(v) => E()?.setTod(v as TimeOfDay)} />
          </Section>
          {interior && (
            <Section title="Rooms">
              <div className="grid grid-cols-2 gap-1.5">
                {STOPS.map((r) => (
                  <button key={r.id} onClick={() => E()?.teleport(r.id)}
                    className={`rounded-md border px-2 py-1.5 text-left text-xs transition ${s?.room === r.id ? "border-[#c9a96e] bg-[#c9a96e]/15" : "border-white/10 hover:border-white/30"}`}>
                    {r.label}
                  </button>
                ))}
              </div>
            </Section>
          )}
          <Section title={`Lens · ${Math.round(s?.fov ?? 56)}° vertical`}>
            <input type="range" min={30} max={80} value={s?.fov ?? 56} onChange={(e) => E()?.setFov(+e.target.value)} className="w-full accent-[#c9a96e]" />
          </Section>
          <Section title="Ad shots">
            <div className="space-y-1.5">
              {[{ id: "reel", label: `Full ad reel (${reelDuration().toFixed(0)}s)` }, ...SHOTS.map((x) => ({ id: x.id, label: `${x.label} (${shotDuration(x).toFixed(0)}s)` }))].map((x) => (
                <div key={x.id} className={`flex items-center gap-1.5 rounded-md border px-2 py-1.5 ${s?.shotId === x.id ? "border-[#c9a96e]" : "border-white/10"}`}>
                  <span className="flex-1 text-xs">{x.label}</span>
                  <button disabled={!!busy} onClick={() => E()?.playShot(x.id)} className="rounded bg-white/10 px-2 py-0.5 text-[11px] hover:bg-white/20 disabled:opacity-40">Play</button>
                  <button disabled={!!busy} onClick={() => recordWebm(x.id)} className="rounded bg-red-600/80 px-2 py-0.5 text-[11px] hover:bg-red-600 disabled:opacity-40">Rec</button>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Frame">
            <Seg options={ASPECTS.map((a) => [a, a === "fill" ? "Fill" : a])} value={aspect} onChange={(v) => setAspect(v as Aspect)} />
            <label className="mt-2 flex items-center gap-2 text-xs text-white/70">
              <input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} className="accent-[#c9a96e]" /> Safe-area &amp; thirds guides
            </label>
            <p className="mt-1 text-[11px] text-white/45">Press H to hide all UI for a clean frame.</p>
          </Section>
          <Section title="Export">
            <p className="text-[11px] leading-relaxed text-white/55">
              <b>Rec</b> saves a real-time WebM of the frame above. For a frame-perfect 60 fps MP4, use the frame-capture skill on
              <code className="mx-1 rounded bg-white/10 px-1">?record=1&amp;shot=reel</code>
              (also <code className="rounded bg-white/10 px-1">tod</code>, <code className="rounded bg-white/10 px-1">q=low</code>).
            </p>
          </Section>
        </aside>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c9a96e]">{title}</p>
      {children}
    </section>
  );
}

function Seg({ options, value, onChange }: { options: string[][]; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-lg bg-white/5 p-1">
      {options.map(([v, l]) => (
        <button key={v} onClick={() => onChange(v)}
          className={`flex-1 rounded-md px-2 py-1.5 text-xs transition ${value === v ? "bg-[#c9a96e] font-semibold text-black" : "text-white/75 hover:bg-white/10"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

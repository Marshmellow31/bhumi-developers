// DEV-ONLY PREVIEW — returns 404 in production builds.
// Open at http://localhost:3000/local-preview/solitaire-3d while running `npm run dev`.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import FloorPlan3D from "./FloorPlan3D";
import { AREA_STATEMENT } from "./plan-data";

export const metadata: Metadata = {
  title: "Solitaire Pallazzo · 3D Floor Plan (local preview)",
  robots: { index: false, follow: false },
};

const FACTS = [
  { k: "Configuration", v: "3 BHK" },
  { k: "Structure", v: "G+14 · 3 towers" },
  { k: "Flats per floor", v: "12 (4 per tower)" },
  { k: "Total residences", v: "168" },
];

export default function SolitairePreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="min-h-screen bg-background pb-24 pt-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sienna/30 bg-sienna/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sienna">
          <span className="h-1.5 w-1.5 rounded-full bg-sienna" /> Local preview · not deployed
        </div>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sienna">Tavra, Bharuch</p>
            <h1 className="mt-2 font-heading text-4xl text-primary md:text-5xl">Solitaire Pallazzo in 3D</h1>
            <p className="mt-3 max-w-2xl text-muted">
              An interactive model traced from the architect&apos;s typical floor plan. Explore a single 3 BHK flat,
              the full floor around the lift core, or all three G+14 towers.
            </p>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/local-preview/solitaire-3d/studio" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-light">
              Open Ad Studio · walkthrough →
            </Link>
            <Link href="/projects/solitaire-pallazzo" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              ← Project page
            </Link>
          </div>
        </div>

        <dl className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.k} className="bg-background/95 px-5 py-4">
              <dt className="text-[11px] uppercase tracking-[0.18em] text-muted">{f.k}</dt>
              <dd className="mt-1 font-heading text-2xl text-primary">{f.v}</dd>
            </div>
          ))}
        </dl>

        <FloorPlan3D />

        <section className="mt-14 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-2xl text-primary">Source drawing</h2>
            <p className="mt-2 text-sm text-muted">
              Typical Floor Plan · SOC Planning Studio · 12-10-2024. Model dimensions are approximate.
            </p>
            <a href="/local-preview/solitaire/typical-floor-building-a.png" target="_blank" className="mt-4 block overflow-hidden rounded-xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/local-preview/solitaire/typical-floor-building-a.png" alt="Building A typical floor — flats 301 to 304" className="w-full" />
            </a>
            <div className="mt-3 flex gap-4 text-sm">
              <a className="underline-offset-4 hover:underline" href="/local-preview/solitaire/typical-floor-plan.png" target="_blank">Full site sheet (PNG)</a>
              <a className="underline-offset-4 hover:underline" href="/documents/solitaire-pallazzo-typical-floor-plan.pdf" target="_blank">Original PDF</a>
            </div>
          </div>
          <div>
            <h2 className="font-heading text-2xl text-primary">Area statement</h2>
            <p className="mt-2 text-sm text-muted">Per flat, sq ft (corner flats in towers A &amp; C).</p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.15em] text-muted">
                  <th className="py-2 font-medium">Flat</th>
                  <th className="py-2 text-right font-medium">RERA carpet</th>
                  <th className="py-2 text-right font-medium">Built-up</th>
                  <th className="py-2 text-right font-medium">Super built-up</th>
                </tr>
              </thead>
              <tbody>
                {AREA_STATEMENT.map((a) => (
                  <tr key={a.flat} className="border-b border-border/60">
                    <td className="py-3">{a.flat}</td>
                    <td className="py-3 text-right tabular-nums">{a.rca.toFixed(2)}</td>
                    <td className="py-3 text-right tabular-nums">{a.aca.toFixed(2)}</td>
                    <td className="py-3 text-right tabular-nums">{a.aba.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

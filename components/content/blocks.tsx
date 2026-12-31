import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Project } from "@/data/projects";
import type { Crumb } from "@/lib/seo";

/** Dark page header with visible breadcrumbs, the page's only h1, and a lead line. */
export function PageHero({ crumbs, title, lead }: { crumbs: Crumb[]; title: string; lead: string }) {
  return (
    <div className="bg-primary pt-32 md:pt-36 pb-14 md:pb-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-body text-white/60">
            <li>
              <Link href="/" className="hover:text-champagne">Home</Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                {i === crumbs.length - 1 ? (
                  <span aria-current="page" className="text-white/85">{c.name}</span>
                ) : (
                  <Link href={c.path} className="hover:text-champagne">{c.name}</Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-6 max-w-4xl text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.08] text-white font-heading text-balance">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-white/75 font-body">{lead}</p>
      </div>
    </div>
  );
}

export function Section({
  id,
  title,
  tone = "background",
  children,
}: {
  id?: string;
  title: string;
  tone?: "background" | "surface";
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${tone === "surface" ? "bg-surface" : "bg-background"} py-14 md:py-20 scroll-mt-20`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <h2 className="max-w-3xl text-3xl md:text-4xl font-bold leading-tight text-primary font-heading text-balance">
          {title}
        </h2>
        <div className="mt-6 flex flex-col gap-5 text-base leading-relaxed text-charcoal font-body [&>p]:max-w-3xl [&_a:not([data-card])]:font-semibold [&_a:not([data-card])]:underline [&_a:not([data-card])]:underline-offset-4">
          {children}
        </div>
      </div>
    </section>
  );
}

/** Two-column tables wrap on phones; wider ones scroll sideways instead of squashing. */
export function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="max-w-5xl overflow-x-auto border border-border" tabIndex={0} role="region" aria-label={caption}>
      <table className={`w-full border-collapse text-left text-sm md:text-base ${head.length > 2 ? "min-w-[560px]" : ""}`}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-primary text-white">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-border align-top">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="px-4 py-3 font-semibold text-primary">{cell}</th>
                ) : (
                  <td key={j} className="px-4 py-3">{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProjectCards({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {projects.map((p) => (
        <li key={p.slug}>
          <Link href={`/projects/${p.slug}`} data-card className="group block">
            <span className="relative block aspect-[4/3] overflow-hidden border border-border bg-surface">
              <Image
                src={p.image}
                alt={`${p.name}, ${p.location}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </span>
            <span className="mt-4 flex items-start justify-between gap-4">
              <span className="text-2xl font-bold leading-tight text-primary font-heading group-hover:text-sienna">{p.name}</span>
              <ArrowUpRight size={18} aria-hidden="true" className="mt-1.5 shrink-0 text-primary" />
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-sm text-charcoal">
              <MapPin size={13} aria-hidden="true" className="shrink-0" />
              {p.location} · {p.type} · {p.status}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

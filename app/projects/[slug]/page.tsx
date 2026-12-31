import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, Home, Calendar, Layers, Phone, Mail, Store, Box } from "lucide-react";
import { getProjectBySlug, projects, type Project } from "@/data/projects";
import { formatPrice } from "@/lib/utils";
import { getDocumentUrls } from "@/lib/documents";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { buildFaqJsonLd, projectFaqs } from "@/data/faqs";
import FaqSection from "@/components/ui/FaqSection";
import { ProjectCards, Section } from "@/components/content/blocks";
import CTABanner from "@/components/home/CTABanner";
import Button from "@/components/ui/Button";
import Link from "next/link";
import ProjectGallerySection from "@/components/projects/ProjectGallerySection";
import ProjectGalleryGrid from "@/components/projects/ProjectGalleryGrid";
import ProjectDocuments from "@/components/projects/ProjectDocuments";

const PROJECT_LOGOS: Record<string, string> = {
  "central-square": "/images/central-square-logo.svg",
  "solitaire-pallazzo": "/images/solitaire-pallazzo-logo.webp",
  "city-center": "/images/city-center-logo.webp",
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  const title =
    project.seo?.title ?? `${project.name} — ${project.type} Project in ${project.location}`;
  const description =
    project.seo?.description ??
    project.description.split("\n").find((p) => p.trim()) ??
    project.tagline;
  return {
    title,
    description,
    keywords: [
      project.name,
      `${project.name} ${project.city}`,
      ...(project.seo?.keywords ?? []),
    ],
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: `${title} | Bhumi Developers`,
      description,
      url: `/projects/${slug}`,
      type: "website",
      images: [{ url: project.image, width: 1200, height: 630, alt: `${project.name} — ${project.type} project in ${project.location} by Bhumi Developers` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Bhumi Developers`,
      description,
      images: [project.image],
    },
  };
}

const statusColors: Record<string, string> = {
  Ongoing: "bg-white text-primary",
  Completed: "bg-white text-primary",
  Upcoming: "bg-white/10 text-white border border-white/20",
};

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project: Project | undefined = getProjectBySlug(slug);
  if (!project) notFound();

  const details = [
    { icon: Home, label: "Type", value: project.type },
    { icon: MapPin, label: "Location", value: project.city },
    ...(project.units !== 0 ? [{ icon: Layers, label: "Total Units", value: `${project.units} Units` }] : []),
    { icon: Calendar, label: "Completion", value: project.completionYear.toString() },
  ];

  const logo = PROJECT_LOGOS[project.slug];

  const projectUrl = `${SITE_URL}/projects/${project.slug}`;
  const faqs = projectFaqs[project.slug] ?? [];
  // Same type first, then the rest in their usual order.
  const related = projects
    .filter((p) => p.slug !== project.slug)
    .sort((a, b) => Number(b.type === project.type) - Number(a.type === project.type))
    .slice(0, 3);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE_URL}/projects` },
        { "@type": "ListItem", position: 3, name: project.name, item: projectUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": project.type === "Residential" ? "ApartmentComplex" : "Place",
      "@id": `${projectUrl}#place`,
      name: project.name,
      url: projectUrl,
      image: `${SITE_URL}${project.image}`,
      description: project.description.split("\n").find((p) => p.trim()) ?? project.tagline,
      address: {
        "@type": "PostalAddress",
        ...(project.streetAddress && { streetAddress: project.streetAddress }),
        addressLocality: project.location,
        addressRegion: project.city.includes("Mumbai") ? "Maharashtra" : "Gujarat",
        addressCountry: "IN",
      },
      ...(project.coordinates && {
        geo: {
          "@type": "GeoCoordinates",
          latitude: project.coordinates.lat,
          longitude: project.coordinates.lng,
        },
      }),
      ...(project.type === "Residential" && {
        containedInPlace: { "@type": "City", name: project.city },
      }),
      branchOf: { "@id": `${SITE_URL}/#organization`, name: SITE_NAME },
      ...(project.mapUrl && { hasMap: project.mapUrl }),
      ...(project.contact && { telephone: project.contact.phones[0].number }),
      amenityFeature: project.amenities.map((name) => ({
        "@type": "LocationFeatureSpecification",
        name,
        value: true,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${projectUrl}#page`,
      url: projectUrl,
      name: project.seo?.title ?? project.name,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      about: { "@id": `${projectUrl}#place` },
      inLanguage: "en-IN",
    },
    ...(faqs.length > 0 ? [buildFaqJsonLd(faqs)] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProjectGallerySection
        image={project.image}
        gallery={project.gallery}
        status={project.status}
        name={project.name}
        location={project.location}
        tagline={project.tagline}
        statusColors={statusColors}
        video={project.video}
        tour3d={project.tour3d}
      />

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Info */}
          <div className="lg:col-span-2 flex flex-col gap-10">
            {/* Tagline */}
            <p
              className="text-2xl text-primary/40 font-light italic"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              &ldquo;{project.tagline}&rdquo;
            </p>

            {/* Description */}
            <div>
              <h2
                className="text-xl font-bold text-primary mb-4"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                About This Project
              </h2>
              <div className="text-muted leading-relaxed font-body space-y-4">
                {project.description.split('\n').map((para, i) => (
                  para.trim() && <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            {/* Highlights */}
            <div>
              <h2
                className="text-xl font-bold text-primary mb-4"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Project Highlights
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {project.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-background border border-border px-4 py-3 text-sm font-body text-charcoal"
                  >
                    <span className="w-px h-3 bg-primary/30 shrink-0" />
                    {h}
                  </div>
                ))}
              </div>
            </div>

            {/* Gallery */}
            {project.gallery && project.gallery.length > 0 && (
              <div>
                <h2
                  className="text-xl font-bold text-primary mb-4"
                  style={{ fontFamily: "var(--font-playfair)" }}
                >
                  Project Gallery
                </h2>
                <ProjectGalleryGrid gallery={project.gallery} projectName={project.name} />
              </div>
            )}

            {/* Amenities */}
            <div>
              <h2
                className="text-xl font-bold text-primary mb-4"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Amenities
              </h2>
              <div className="flex flex-wrap gap-3">
                {project.amenities.map((a, i) => (
                  <span
                    key={i}
                    className="bg-background border border-border text-charcoal text-xs tracking-wide px-4 py-2 font-body"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="flex flex-col gap-6">
            {/* Project Brand Seal */}
            {logo && (
              <div className="bg-white border border-border p-8 flex flex-col items-center justify-center relative group overflow-hidden shadow-xl">
                {/* Thin elegant gold top border line */}
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-amber-500/10 via-amber-500 to-amber-500/10" />
                
                {/* Visual grid texture overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none opacity-40" />
                
                {/* Logo directly on white background */}
                <div className="relative w-full h-52">
                  <Image
                    src={logo}
                    alt={`${project.name} logo`}
                    fill
                    className="object-contain"
                    priority
                    sizes="(max-width: 1024px) 100vw, 33vw"
                  />
                </div>
                
                {/* Luxury Typography Stamp */}
                <div className="mt-5 flex flex-col items-center gap-1.5 select-none text-center z-10">
                  <span className="text-[10px] tracking-[0.3em] uppercase font-bold text-amber-600 font-body">
                    Exclusive Development
                  </span>
                  <span className="text-[9px] tracking-[0.15em] uppercase text-primary/40 font-body">
                    Bhumi Developers Signature Series
                  </span>
                </div>
              </div>
            )}

            {/* Price Card */}
            <div className="bg-primary text-white p-8">
              {project.slug !== "fern-series" && (
                <>
                  {project.priceRange.min === 0 ? (
                    <p
                      className="text-3xl font-bold text-white mb-1"
                      style={{ fontFamily: "var(--font-playfair)" }}
                    >
                      {project.status === "Completed" ? "Completed" : "Coming Soon"}
                    </p>
                  ) : (
                    <>
                      <p className="text-white/50 text-xs tracking-widest uppercase font-body mb-2">
                        Starts From
                      </p>
                      <a
                        href="tel:+918511566682"
                        className="flex items-center gap-3 text-3xl font-bold text-white mb-1 hover:text-amber-500 transition-colors"
                        style={{ fontFamily: "var(--font-playfair)" }}
                      >
                        <Phone className="w-6 h-6 text-amber-500" />
                        Call Now
                      </a>
                      <p className="text-white/40 text-xs font-body mt-2">{project.area}</p>
                    </>
                  )}
                </>
              )}

              {(project.slug === "city-center" || project.slug === "central-square") && (
                <div className="mt-6 bg-gradient-to-r from-amber-500 to-amber-600 rounded-sm p-5 shadow-xl relative overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
                  {/* Decorative faint pattern */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:12px_12px] opacity-20 pointer-events-none" />
                  
                  <div className="relative flex items-start gap-4">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center shrink-0 backdrop-blur-sm border border-white/30 shadow-inner">
                      <Store size={18} className="text-white drop-shadow-md" />
                    </div>
                    <div className="flex flex-col">
                      <p className="text-white/90 text-[10px] tracking-widest uppercase font-bold font-body mb-1 drop-shadow-sm">
                        Prime Commercial
                      </p>
                      <p className="text-white font-medium text-[15px] font-body leading-snug drop-shadow-md">
                        Shops available for <span className="font-bold underline decoration-white/60 underline-offset-[3px]">Rent</span> & <span className="font-bold underline decoration-white/60 underline-offset-[3px]">Purchase</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className={`flex flex-col gap-3 ${project.slug !== "fern-series" ? "mt-6" : ""}`}>
                <Link href="/contact">
                  <Button variant="primary" size="md" className="w-full justify-center">
                    Enquire Now
                  </Button>
                </Link>
                {project.tour3d && (
                  <a
                    href={project.tour3d}
                    className="inline-flex w-full items-center justify-center gap-2 border border-amber-500 bg-amber-500 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] font-body text-primary transition-colors duration-200 hover:bg-amber-400"
                  >
                    <Box size={16} aria-hidden="true" />
                    View in 3D
                  </a>
                )}
                {project.brochure && (
                  <a
                    href={getDocumentUrls(project.brochure).view}
                    {...(getDocumentUrls(project.brochure).isDrive ? {} : { download: true })}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button
                      variant="outline"
                      size="md"
                      className="w-full justify-center border-white/30 text-white hover:bg-white hover:text-primary"
                    >
                      {project.brochure.toLowerCase().includes("floor-plan") ? "Download Floor Plans" : "Download Brochure"}
                    </Button>
                  </a>
                )}
              </div>
            </div>

            {/* Project Contact */}
            {project.contact && (
              <div className="relative bg-primary overflow-hidden">
                {/* Amber top accent */}
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-amber-500/10 via-amber-500 to-amber-500/10" />

                <div className="p-8 flex flex-col gap-5">
                  <div>
                    <span className="text-[10px] tracking-[0.35em] uppercase font-semibold text-amber-500/80 font-body">
                      Sales & Enquiries
                    </span>
                    <h3
                      className="text-white font-bold text-lg mt-1 leading-snug"
                      style={{ fontFamily: "var(--font-playfair)" }}
                    >
                      Speak to Our Team
                    </h3>
                    <div className="w-8 h-px bg-white/10 mt-3" />
                  </div>

                  <div className="flex flex-col gap-4">
                    {/* Phones */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Phone size={13} className="text-amber-400" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {project.contact.phones.map((p) => (
                          <a
                            key={p.number}
                            href={`tel:${p.number}`}
                            className="text-white/80 text-sm font-body tracking-wide hover:text-white transition-colors duration-200"
                          >
                            {p.label ?? p.number}
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* Email */}
                    {project.contact.email && (
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Mail size={13} className="text-amber-400" />
                        </div>
                        <a
                          href={`mailto:${project.contact.email}`}
                          className="text-white/80 text-sm font-body break-all hover:text-white transition-colors duration-200 mt-1"
                        >
                          {project.contact.email}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* WhatsApp CTA */}
                  <a
                    href={`https://wa.me/${project.contact.phones[0].number.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 border border-white/15 text-white/70 text-xs tracking-[0.2em] uppercase font-body py-3 hover:border-white/40 hover:text-white transition-all duration-200"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-green-400">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    WhatsApp Us
                  </a>
                </div>
              </div>
            )}

            {/* Details */}
            <div className="bg-surface border border-border p-6 flex flex-col gap-4">
              <h3
                className="text-base font-bold text-primary"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Project Details
              </h3>
              {details.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center justify-between text-sm font-body">
                  <div className="flex items-center gap-2 text-muted">
                    <Icon size={14} className="text-primary/40" />
                    {label}
                  </div>
                  <span className="text-charcoal font-medium">{value}</span>
                </div>
              ))}
            </div>

            {/* Available Downloads */}
            <ProjectDocuments brochure={project.brochure} floorPlans={project.floorPlans} />

            {/* Location Map */}
            {project.coordinates && (
              <div className="bg-surface border border-border p-6 flex flex-col gap-4">
                <h3
                  className="text-base font-bold text-primary"
                  style={{ fontFamily: "var(--font-playfair)" }}
                >
                  Location Map
                </h3>
                <div className="w-full h-64 rounded-sm overflow-hidden border border-black/5">
                  <iframe 
                    width="100%" 
                    height="100%" 
                    title={`Map showing ${project.name}, ${project.location}`}
                    loading="lazy"
                    frameBorder="0" 
                    scrolling="no" 
                    marginHeight={0} 
                    marginWidth={0} 
                    src={`https://maps.google.com/maps?q=${project.coordinates.lat},${project.coordinates.lng}&z=15&output=embed`}
                  ></iframe>
                </div>
                {project.mapUrl && (
                  <a 
                    href={project.mapUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 border border-primary text-primary text-xs tracking-[0.1em] uppercase font-bold py-3 hover:bg-primary hover:text-white transition-colors duration-300 mt-2"
                  >
                    <MapPin size={14} /> Get Directions
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>

      {faqs.length > 0 && <FaqSection title={`Questions About ${project.name}`} faqs={faqs} />}

      <Section title="More projects by Bhumi Developers">
        <ProjectCards projects={related} />
        <p>
          Looking for something else? See our <Link href="/flats-in-bharuch">flats in Bharuch</Link>,{" "}
          <Link href="/shops-offices-in-bharuch">shops and offices in Bharuch</Link>, or the{" "}
          <Link href="/guides/buying-property-in-bharuch">property buying guide</Link>.
        </p>
      </Section>

      <CTABanner />
    </>
  );
}

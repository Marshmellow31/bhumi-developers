import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

interface PageSeo {
  /** Page title. " | Bhumi Developers" is added unless `absoluteTitle` is set. */
  title: string;
  absoluteTitle?: boolean;
  description: string;
  /** Path starting with "/". */
  path: string;
  /** Share image in /public, 1200×630 (see scripts/generate-og-images.mjs). */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
}

/**
 * Full metadata for a page. Next.js replaces (does not merge) `openGraph` and
 * `twitter` between layout and page, so every page must set all of it or it
 * loses its share image, or shows the home page's title when shared.
 */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  image = "/og/default.jpg",
  imageAlt = `${SITE_NAME}, builders in Bharuch, Gujarat`,
  type = "website",
}: PageSeo): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt }];
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

/** schema.org BreadcrumbList; "Home" is added automatically. */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

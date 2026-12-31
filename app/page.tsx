import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import PhilosophySection from "@/components/home/PhilosophySection";
import AboutSnippet from "@/components/home/AboutSnippet";
import SustainabilitySection from "@/components/home/SustainabilitySection";
import CTABanner from "@/components/home/CTABanner";
import FaqSection from "@/components/ui/FaqSection";
import { homeFaqs, buildFaqJsonLd } from "@/data/faqs";
import { SITE_URL, SITE_NAME } from "@/lib/site";

// A page's `openGraph` replaces the layout's, so the share image has to be set here too.
const shareImages = [
  { url: "/og/default.jpg", width: 1200, height: 630, alt: "Bhumi Developers, builders in Bharuch, Gujarat" },
];

export const metadata: Metadata = {
  title: "Bhumi Developers | Premium Real Estate in Bharuch, Gujarat",
  description:
    "Bhumi Developers — Bharuch's most trusted real estate developer since 1995. Explore premium residential flats, commercial shops & offices, villas, and townships across Bharuch and South Gujarat.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Bhumi Developers | Premium Real Estate in Bharuch, Gujarat",
    description:
      "Bharuch's most trusted real estate developer since 1995. Premium residential flats, commercial shops, offices, villas, and townships across South Gujarat.",
    url: SITE_URL,
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    images: shareImages,
  },
  twitter: {
    card: "summary_large_image",
    title: "Bhumi Developers | Premium Real Estate in Bharuch, Gujarat",
    description:
      "Bharuch's most trusted real estate developer since 1995. Premium residential, commercial, and township projects across South Gujarat.",
    images: shareImages,
  },
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/#webpage`,
  url: SITE_URL,
  name: "Bhumi Developers | Premium Real Estate in Bharuch, Gujarat",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/#organization` },
  description:
    "Bhumi Developers — Bharuch's most trusted real estate developer since 1995. Premium residential, commercial, and township projects across South Gujarat.",
  inLanguage: "en-IN",
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    ],
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([webPageJsonLd, buildFaqJsonLd(homeFaqs)]).replace(/</g, "\\u003c"),
        }}
      />
      <HeroSection />
      <PhilosophySection />
      <AboutSnippet />
      <SustainabilitySection />
      <FaqSection
        eyebrow="Common Questions"
        title="Buying Property in Bharuch"
        subtitle="Answers to the questions home buyers and investors ask us most often."
        faqs={homeFaqs}
      />
      <CTABanner />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import CTABanner from "@/components/home/CTABanner";
import FaqSection from "@/components/ui/FaqSection";
import JsonLd from "@/components/seo/JsonLd";
import { DataTable, PageHero, ProjectCards, Section } from "@/components/content/blocks";
import { buildFaqJsonLd, type Faq } from "@/data/faqs";
import { getProjectBySlug } from "@/data/projects";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { formatPrice } from "@/lib/utils";
import { SITE_URL } from "@/lib/site";

const PATH = "/flats-in-bharuch";
const TITLE = "3 BHK Flats in Bharuch from ₹60 Lakh";
const DESCRIPTION =
  "3 BHK flats for sale in Tavra, Bharuch from ₹60 lakh at Solitaire Pallazzo, a G+14 gated community. Prices, amenities, 3D tour, and how to compare flats.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  image: "/og/solitaire-pallazzo.jpg",
  imageAlt: "Solitaire Pallazzo, 3 BHK flats in Tavra, Bharuch",
});

const solitaire = getProjectBySlug("solitaire-pallazzo")!;
const delivered = ["pritam-residency", "gacl-colony"].map((s) => getProjectBySlug(s)!);

const faqs: Faq[] = [
  {
    question: "How much does a 3 BHK flat in Bharuch cost?",
    answer:
      "At Solitaire Pallazzo in Tavra, 3 BHK flats start from ₹60 lakh. The final price depends on the floor, the view, and the flat's size. Ask whether a quote includes stamp duty, registration, and GST.",
  },
  {
    question: "Do you have 2 BHK flats in Bharuch?",
    answer:
      "Not at present. Our flats now on sale in Bharuch are all 3 BHK. Call +91 85115 66682 to ask about future projects.",
  },
  {
    question: "Which part of Bharuch is Tavra in?",
    answer:
      "Tavra is next to Zadeshwar. Solitaire Pallazzo stands on Tavra Extension Road and has views of the Narmada river.",
  },
  {
    question: "Can I see the flat before I visit?",
    answer:
      "Yes. You can walk through a 3 BHK home, the club rooms, garden, and rooftop in our online 3D tour, and download the brochure and floor plans from the project page.",
  },
];

export default function FlatsInBharuchPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Flats in Bharuch", path: PATH }]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${SITE_URL}${PATH}#page`,
            url: `${SITE_URL}${PATH}`,
            name: TITLE,
            description: DESCRIPTION,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            publisher: { "@id": `${SITE_URL}/#organization` },
            about: { "@id": `${SITE_URL}/projects/solitaire-pallazzo#place` },
            inLanguage: "en-IN",
          },
          buildFaqJsonLd(faqs),
        ]}
      />
      <PageHero
        crumbs={[{ name: "Flats in Bharuch", path: PATH }]}
        title="3 BHK Flats in Bharuch"
        lead={`Bhumi Developers sells 3 BHK flats at Solitaire Pallazzo in Tavra, Bharuch, from ${formatPrice(solitaire.priceRange.min).replace(" L", " lakh")}.`}
      />

      <Section title="Solitaire Pallazzo at a glance">
        <DataTable
          caption="Key facts about Solitaire Pallazzo"
          head={["Detail", "Solitaire Pallazzo"]}
          rows={[
            ["Flat type", "3 BHK"],
            ["Location", "Tavra Extension Road, Zadeshwar, Bharuch"],
            ["Starting price", "₹60 lakh"],
            ["Building", "G+14, gated community with basement parking"],
            ["Status", "Under construction"],
          ]}
        />
        <p>
          <Link href="/projects/solitaire-pallazzo">See photos, amenities, and floor plans</Link>, or{" "}
          <a href="/solitaire-3d">walk through a flat in 3D</a>.
        </p>
      </Section>

      <Section title="How to compare flat sizes in Bharuch" tone="surface">
        <p>
          Two flats advertised at the same size can differ by a whole room. Builders may quote carpet, built-up, or
          super built-up area, so ask for the RERA carpet area and divide the price by that figure.
        </p>
        <DataTable
          caption="Carpet, built-up, and super built-up area compared"
          head={["Term", "What it counts", "Use it for"]}
          rows={[
            ["RERA carpet area", "The usable floor inside your flat, including inner walls. Outer walls, balconies, and open terraces are left out.", "Comparing price per sq ft"],
            ["Built-up area", "Carpet area plus outer walls and balconies.", "Understanding the flat's footprint"],
            ["Super built-up area", "Built-up area plus a share of the lobby, stairs, and lifts.", "Little; the shared portion varies by builder"],
          ]}
        />
        <p>
          Our <Link href="/guides/buying-property-in-bharuch">property buying guide</Link> shows what to check before you
          pay and what the extra costs add up to.
        </p>
      </Section>

      <Section title="Homes we have built in Bharuch">
        <p>
          We completed the 108-home GACL Colony in 1995 and Pritam Residency in Maktampur in 2000. Visit both before you
          decide: older buildings show how a builder&apos;s work ages.
        </p>
        <ProjectCards projects={delivered} />
      </Section>

      <FaqSection title="Questions About Flats in Bharuch" faqs={faqs} />
      <CTABanner />
    </>
  );
}

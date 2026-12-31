import type { Metadata } from "next";
import Link from "next/link";
import CTABanner from "@/components/home/CTABanner";
import FaqSection from "@/components/ui/FaqSection";
import JsonLd from "@/components/seo/JsonLd";
import { DataTable, PageHero, ProjectCards, Section } from "@/components/content/blocks";
import { buildFaqJsonLd, type Faq } from "@/data/faqs";
import { getProjectBySlug } from "@/data/projects";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const PATH = "/shops-offices-in-bharuch";
const TITLE = "Shops & Offices for Sale and Rent in Bharuch";
const DESCRIPTION =
  "Shops, offices, and clinic space in Bharuch: Central Square at Panchbatti from ₹32 lakh, and City Center on Station Road for rent or purchase. Compare both.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  image: "/og/central-square.jpg",
  imageAlt: "Central Square, shops and offices at Panchbatti, Bharuch",
});

const central = getProjectBySlug("central-square")!;
const city = getProjectBySlug("city-center")!;

const faqs: Faq[] = [
  {
    question: "Where can I rent a shop in Bharuch?",
    answer:
      "City Center on Station Road has shops for rent and for purchase, and it is complete, so you can see the exact unit first. Call +91 85115 66682 to ask what is free now.",
  },
  {
    question: "What is the starting price of a shop in Bharuch?",
    answer:
      "At Central Square, Panchbatti, units start from ₹32 lakh. The price depends on the size, the floor, and whether the unit faces the road.",
  },
  {
    question: "Where can a doctor buy clinic space in Bharuch?",
    answer:
      "Central Square at Panchbatti is planned around healthcare, with space for clinics, OPDs, diagnostic labs, and pharmacies. City Center on Station Road also has a Doctor House section.",
  },
  {
    question: "What should I check before buying a shop?",
    answer:
      "Check the RERA registration, the carpet area, the permitted use, road frontage, parking, and monthly maintenance. For a completed building, also ask for the building use permission.",
  },
];

export default function ShopsOfficesPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Shops & Offices in Bharuch", path: PATH }]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${SITE_URL}${PATH}#page`,
            url: `${SITE_URL}${PATH}`,
            name: TITLE,
            description: DESCRIPTION,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            publisher: { "@id": `${SITE_URL}/#organization` },
            about: [central, city].map((p) => ({ "@id": `${SITE_URL}/projects/${p.slug}#place` })),
            inLanguage: "en-IN",
          },
          buildFaqJsonLd(faqs),
        ]}
      />
      <PageHero
        crumbs={[{ name: "Shops & Offices in Bharuch", path: PATH }]}
        title="Shops and Offices in Bharuch"
        lead="Bhumi Developers has commercial space in two places: Central Square at Panchbatti, from ₹32 lakh, and City Center on Station Road, for rent or purchase."
      />

      <Section title="Central Square or City Center?">
        <p>
          Choose City Center if you want to open soon: it is finished, and you can rent. Choose Central Square if you are
          buying for a clinic, lab, or office and can wait for construction to finish.
        </p>
        <DataTable
          caption="Central Square and City Center compared"
          head={["Detail", "Central Square", "City Center"]}
          rows={[
            ["Location", "Panchbatti Station Road, Bharuch", "Station Road, Bharuch"],
            ["Status", "Under construction", "Completed in 2023"],
            ["Best suited to", "Clinics, labs, pharmacies, offices, showrooms", "Retail, food, offices, entertainment"],
            ["Unit sizes", "450 to 3,500 sq ft", "Ask for current units"],
            ["Price", "From ₹32 lakh", "Rent or purchase, on request"],
            ["Building", "Open on all four sides", "6 lakh sq ft, 430 units"],
            ["Phone", <a key="c" href="tel:+917283888893">+91 72838 88893</a>, <a key="b" href="tel:+918511566682">+91 85115 66682</a>],
          ]}
        />
        <ProjectCards projects={[central, city]} />
      </Section>

      <Section title="What to check before you buy or rent" tone="surface">
        <ul className="flex max-w-3xl list-disc flex-col gap-3 pl-5">
          <li><strong>Frontage.</strong> See which units face the road and which face inside. It affects walk-in trade more than size does.</li>
          <li><strong>Carpet area.</strong> Compare units by the area you can use, not by super built-up area.</li>
          <li><strong>Parking and loading.</strong> Visit at your busiest hour and check where customers and deliveries would stop.</li>
          <li><strong>Running costs.</strong> Get monthly maintenance, power backup, and signage charges in writing.</li>
          <li><strong>Permitted use.</strong> Confirm that your business, such as a clinic or kitchen, is allowed in that unit.</li>
        </ul>
        <p>
          Our <Link href="/guides/buying-property-in-bharuch">property buying guide</Link> covers RERA checks, stamp duty,
          and documents.
        </p>
      </Section>

      <FaqSection title="Questions About Commercial Property in Bharuch" faqs={faqs} />
      <CTABanner />
    </>
  );
}

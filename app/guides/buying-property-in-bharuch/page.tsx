import type { Metadata } from "next";
import Link from "next/link";
import CTABanner from "@/components/home/CTABanner";
import FaqSection from "@/components/ui/FaqSection";
import JsonLd from "@/components/seo/JsonLd";
import { DataTable, PageHero, Section } from "@/components/content/blocks";
import { buildFaqJsonLd, type Faq } from "@/data/faqs";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const PATH = "/guides/buying-property-in-bharuch";
const TITLE = "Buying Property in Bharuch: RERA Checks, Costs & Documents";
const DESCRIPTION =
  "How to check a Bharuch project on the Gujarat RERA portal, what stamp duty, registration, and GST add to the price, and which documents to ask for.";
const GUJRERA_URL = "https://gujrera.gujarat.gov.in";
/** Update when the rates or the portal steps are checked again. */
const REVIEWED = "2026-12-31";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  absoluteTitle: true,
  description: DESCRIPTION,
  path: PATH,
  type: "article",
});

const faqs: Faq[] = [
  {
    question: "How do I check if a project in Bharuch is RERA registered?",
    answer:
      "Go to gujrera.gujarat.gov.in and type the project's name in the search box at the top. You do not need to log in. Open the result to see the registration number, completion date, units booked, and construction progress.",
  },
  {
    question: "What is the stamp duty on property in Bharuch?",
    answer:
      "Gujarat's stamp duty on a sale deed is 4.9% of the property value, and registration is 1%. A woman who is the sole owner does not pay the registration fee. Confirm the current rates at the sub-registrar's office before you pay.",
  },
  {
    question: "Do I pay GST on a flat in Bharuch?",
    answer:
      "You pay GST on a flat that is still under construction: 5% in most cases, or 1% if it qualifies as affordable housing. You pay no GST on a finished flat sold after its completion certificate is issued.",
  },
  {
    question: "How much can a builder ask for before signing an agreement?",
    answer:
      "No more than 10% of the cost. Section 13 of the RERA Act requires a written, registered agreement for sale before the builder takes more than that.",
  },
];

export default function BuyingGuidePage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Property Buying Guide", path: PATH }]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            "@id": `${SITE_URL}${PATH}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${SITE_URL}/og/default.jpg`,
            datePublished: REVIEWED,
            dateModified: REVIEWED,
            author: { "@id": `${SITE_URL}/#organization` },
            publisher: { "@id": `${SITE_URL}/#organization` },
            mainEntityOfPage: `${SITE_URL}${PATH}`,
            inLanguage: "en-IN",
          },
          buildFaqJsonLd(faqs),
        ]}
      />
      <PageHero
        crumbs={[{ name: "Property Buying Guide", path: PATH }]}
        title="Buying Property in Bharuch"
        lead="Check the project on the Gujarat RERA portal, budget about 6% to 11% on top of the price, and see the title papers before you pay. This guide covers each step."
      />

      <Section title="Check the project on Gujarat RERA first">
        <p>The state regulator publishes a record for every registered project. The check is free and needs no login.</p>
        <ol className="flex max-w-3xl list-decimal flex-col gap-3 pl-5">
          <li>
            Open <a href={GUJRERA_URL} target="_blank" rel="noopener">gujrera.gujarat.gov.in</a>.
          </li>
          <li>Type the project&apos;s name in the search box at the top of the page.</li>
          <li>Choose <strong>View More</strong> on the matching project.</li>
          <li>Compare the record with what the salesperson told you.</li>
        </ol>
        <DataTable
          caption="What to read on a Gujarat RERA project record"
          head={["On the record", "What it tells you"]}
          rows={[
            ["Registration number", "It should match the number on the brochure and the agreement."],
            ["Project end date", "The completion date the builder has committed to with the regulator. Plan your loan and rent around this date, not a verbal promise."],
            ["Carpet area range", "The smallest and largest usable areas in the project."],
            ["Booked and un-booked units", "How many units have sold so far."],
            ["Block progress", "How much of the building is finished, as reported by the builder."],
            ["Promoter details", "The legal name behind the project, and its other registered projects."],
          ]}
        />
      </Section>

      <Section title="What the RERA Act guarantees you" tone="surface">
        <DataTable
          caption="Buyer protections in the RERA Act 2016"
          head={["Protection", "What the Act says", "Section"]}
          rows={[
            ["Limit on advance", "A builder cannot take more than 10% of the cost before signing and registering an agreement for sale.", "13(1)"],
            ["Your money stays with the project", "70% of what buyers pay must go into a separate bank account, used only for that project's land and construction.", "4(2)(l)(D)"],
            ["Five-year repairs", "If you report a structural or workmanship defect within five years of possession, the builder must fix it free of charge within 30 days.", "14(3)"],
            ["Honest advertising", "Advertisements must show the RERA registration number and the regulator's website.", "11(2)"],
          ]}
        />
      </Section>

      <Section title="What it costs beyond the price">
        <DataTable
          caption="Extra costs when buying property in Gujarat, with an example on a ₹60 lakh flat"
          head={["Cost", "Rate", "On a ₹60 lakh flat"]}
          rows={[
            ["Stamp duty", "4.9%", "₹2,94,000"],
            ["Registration fee", "1%; not charged when a woman is the sole owner", "₹60,000"],
            ["GST, under construction", "5%; 1% for qualifying affordable housing", "₹3,00,000 at 5%"],
            ["GST, completed", "None once the completion certificate is issued", "₹0"],
          ]}
        />
        <p>
          Stamp duty and registration are worked out on the sale price or the government&apos;s jantri value, whichever is
          higher. Also budget for legal checks, loan processing, and the maintenance deposit. Shops and offices can carry a
          different GST rate, so ask for that figure in writing.
        </p>
        <p>
          <strong>Rates last checked on 31 December 2026.</strong> They can change. Confirm them with the sub-registrar&apos;s
          office or your lawyer before you pay. This guide is general information, not legal or tax advice.
        </p>
      </Section>

      <Section title="Documents to ask for" tone="surface">
        <ul className="flex max-w-3xl list-disc flex-col gap-3 pl-5">
          <li><strong>Title papers.</strong> Proof that the seller owns the land, and a search showing no unpaid loans or claims on it.</li>
          <li><strong>Land use permission.</strong> The order allowing non-agricultural (NA) use.</li>
          <li><strong>Approved plans.</strong> In Bharuch these are passed by the Bharuch-Ankleshwar Urban Development Authority.</li>
          <li><strong>RERA certificate.</strong> Match it with the online record.</li>
          <li><strong>Draft agreement for sale.</strong> Read the possession date, payment stages, and what happens if there is a delay.</li>
          <li><strong>Building use (BU) permission.</strong> For a finished building, this shows it may be occupied.</li>
        </ul>
        <p>Have a property lawyer read the title papers before you pay more than a small booking amount.</p>
      </Section>

      <Section title="See what is on sale">
        <p>
          We sell <Link href="/flats-in-bharuch">3 BHK flats in Tavra</Link> and{" "}
          <Link href="/shops-offices-in-bharuch">shops and offices at Panchbatti and Station Road</Link>. For questions
          about documents for our projects, <Link href="/contact">contact our office</Link>.
        </p>
      </Section>

      <FaqSection title="Property Buying Questions" faqs={faqs} />
      <CTABanner />
    </>
  );
}

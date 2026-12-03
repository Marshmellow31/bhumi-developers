/**
 * Canonical site URL used for metadata, sitemap, robots, and structured data.
 * Override with NEXT_PUBLIC_SITE_URL if the production domain differs.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bhumidevelopers.co.in";

export const SITE_NAME = "Bhumi Developers";
export const BD_BUILDCON_URL = "https://www.bdbuildcon.com";

// Use the office building until Bhumi has a confirmed public Maps listing.
export const OFFICE_MAP_QUERY = encodeURIComponent("Millennium Arcade, College Road, Bholav, Bharuch, Gujarat");

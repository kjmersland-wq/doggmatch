/**
 * The legal entity behind DoggMatch (the seller Paddle verifies). One place, used
 * by the footer and the JSON-LD in the root route; the legal pages and brochure
 * state the same facts in every language.
 *
 * Currently the registered Norwegian sole proprietorship (ENK). Paddle checks that
 * the website names the same business, address and registration it has on file, so
 * keep this in sync with the Paddle account. Empty fields are simply not shown.
 */
export const COMPANY = {
  name: "KM TECH LABS",
  /** ISO 3166-1 alpha-2, used in structured data. */
  countryCode: "NO",
  city: "Kristiansand",
  /** Street address as registered (optional; add it if Paddle asks for it on the site). */
  address: "",
  /** Norwegian organisation number (Brønnøysundregistrene). */
  registration: "934 044 029",
  email: "hello@doggmatch.com",
} as const;

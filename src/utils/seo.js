// Shared SEO constants + helpers for ভ্রমণ.কম (Bhromondotcom).
// Single source of truth for the canonical site URL, brand name and
// the brand-family entity graph (XolveKart = parent brand).
// See src/components/seo/Seo.jsx and scripts/generate-sitemap.mjs.

export const SITE_URL = "https://bhromondotcom.vercel.app";
export const SITE_NAME = "ভ্রমণ.কম";
export const SITE_NAME_LATIN = "Bhromondotcom";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

// Brand family (verified live 2026-11-30, both HTTP 200):
// XolveKart is the mother brand; XolveManager is the sibling product.
export const PARENT_BRAND = {
  name: "XolveKart",
  url: "https://xolvekart.netlify.app",
};
export const SIBLING_BRAND = {
  name: "XolveManager",
  url: "https://xolvemanager.vercel.app",
};

export const absoluteUrl = (path = "/") =>
  path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** Truncate text to maxLen chars without cutting mid-word where possible. */
export const truncate = (text = "", maxLen = 160) => {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if ([...clean].length <= maxLen) return clean;
  const cut = [...clean].slice(0, maxLen - 1).join("");
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
};

/** Parse a Bangla publish date like "১২ ফেব্রুয়ারি ২০২৬" -> "2026-02-12". */
const BN_DIGITS = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
const BN_MONTHS = {
  "জানুয়ারি": "01", "ফেব্রুয়ারি": "02", "মার্চ": "03", "এপ্রিল": "04",
  "মে": "05", "জুন": "06", "জুলাই": "07", "আগস্ট": "08",
  "সেপ্টেম্বর": "09", "অক্টোবর": "10", "নভেম্বর": "11", "ডিসেম্বর": "12",
};
// NOTE: the data writes য় as the single codepoint U+09DF while some
// editors write য + ় (U+09AF U+09BC) — NFC-normalize before lookup.
export const parseBanglaDate = (text = "") => {
  const latin = String(text).normalize("NFC").replace(/[০-৯]/g, (d) => BN_DIGITS[d]);
  const m = latin.match(/(\d{1,2})\s+(\S+)\s+(\d{4})/);
  if (!m) return null;
  const month = BN_MONTHS[m[2].normalize("NFC")];
  if (!month) return null;
  return `${m[3]}-${month}-${m[1].padStart(2, "0")}`;
};

/**
 * Organization / TravelAgency JSON-LD for the homepage.
 * Declares the brand family: parentOrganization XolveKart.
 * No sameAs is claimed for Bhromondotcom itself — it has no social
 * profiles of its own; the footer socials belong to XolveKart.
 */
export const organizationJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: SITE_NAME_LATIN,
  url: `${SITE_URL}/`,
  description:
    "সাজেক, কক্সবাজার, সেন্টমার্টিন ও সুন্দরবনসহ বাংলাদেশের সেরা ট্যুর প্যাকেজ, যাচাই করা ট্রাভেল কোম্পানি, গন্তব্য গাইড ও ভ্রমণ তথ্য — সব এক জায়গায়।",
  areaServed: { "@type": "Country", name: "Bangladesh" },
  knowsLanguage: "bn",
  parentOrganization: {
    "@type": "Organization",
    name: PARENT_BRAND.name,
    url: PARENT_BRAND.url,
  },
});

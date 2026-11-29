// Shared helpers for the SEO build scripts (sitemap + prerender).
// Loads the site's ESM data files (src/data/*.js use `export default`)
// by copying them to .mjs temp files, and reads honest lastmod dates
// from git history (never the build/deploy date).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const SITE_URL = "https://bhromondotcom.vercel.app";
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const BN_DIGITS = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
const BN_MONTHS = {
  "জানুয়ারি": "01", "ফেব্রুয়ারি": "02", "মার্চ": "03", "এপ্রিল": "04",
  "মে": "05", "জুন": "06", "জুলাই": "07", "আগস্ট": "08",
  "সেপ্টেম্বর": "09", "অক্টোবর": "10", "নভেম্বর": "11", "ডিসেম্বর": "12",
};

/** "১২ ফেব্রুয়ারি ২০২৬" -> "2026-02-12", or null.
 * NOTE: the data writes য় as the single codepoint U+09DF while some
 * editors write য + ় (U+09AF U+09BC) — NFC-normalize before lookup. */
export function parseBanglaDate(text = "") {
  const latin = String(text).normalize("NFC").replace(/[০-৯]/g, (d) => BN_DIGITS[d]);
  const m = latin.match(/(\d{1,2})\s+(\S+)\s+(\d{4})/);
  if (!m || !BN_MONTHS[m[2].normalize("NFC")]) return null;
  return `${m[3]}-${BN_MONTHS[m[2].normalize("NFC")]}-${m[1].padStart(2, "0")}`;
}

const tmpDir = join(tmpdir(), "bhromondotcom-seo-data");
mkdirSync(tmpDir, { recursive: true });

/** Load a src/data/*.js ESM module and return its default export. */
export async function loadData(relPath) {
  const src = readFileSync(join(ROOT, relPath), "utf8");
  const tmpFile = join(tmpDir, relPath.replaceAll("/", "_").replace(/\.js$/, ".mjs"));
  writeFileSync(tmpFile, src);
  const mod = await import(`${tmpFile}?v=${Date.now()}`);
  return mod.default;
}

/**
 * Last commit date (YYYY-MM-DD) that touched a repo file — the honest
 * lastmod for sitemap URLs. Returns null when git history is unavailable
 * (e.g. shallow CI checkout); callers must then fall back to a previously
 * generated sitemap's lastmod, never to today's date.
 */
export function gitLastmod(relPath) {
  try {
    const out = execSync(`git log -1 --format=%cs -- ${relPath}`, {
      cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

/**
 * Every prerenderable / sitemap URL, with its source file for lastmod.
 * Filtered views (/packages/division/*, /packages/category/*, /style/*,
 * /guide/*) and /login are deliberately NOT listed: filtered views are
 * duplicate content (canonical would be /packages) and login has no
 * SEO value. They still work client-side via vercel.json rewrites.
 */
export async function getAllRoutes() {
  const [packages, destinations, companies, blog, places] = await Promise.all([
    loadData("src/data/packagesData.js"),
    loadData("src/data/destinationsData.js"),
    loadData("src/data/companiesData.js"),
    loadData("src/data/blogData.js"),
    loadData("src/data/placesData.js"),
  ]);

  const routes = [];
  const add = (path, sourceFile, lastmod = null, priority = 0.8, changefreq = "monthly") =>
    routes.push({ path, sourceFile, lastmod, priority, changefreq });

  add("/", "src/pages/HomePage.jsx", null, 1.0, "weekly");
  add("/packages", "src/pages/PackagesPage.jsx", null, 0.9, "weekly");
  add("/destinations", "src/pages/DestinationsPage.jsx", null, 0.9, "monthly");
  add("/companies", "src/pages/CompaniesPage.jsx", null, 0.8, "monthly");
  add("/blog", "src/pages/BlogPage.jsx", null, 0.8, "weekly");
  for (const p of packages) add(`/package/${p.id}`, "src/data/packagesData.js", null, 0.8, "monthly");
  for (const d of destinations) add(`/destination/${d.slug}`, "src/data/destinationsData.js", null, 0.8, "monthly");
  for (const p of places) add(`/places/${p.slug}`, "src/data/placesData.js", null, 0.6, "monthly");
  for (const c of companies) add(`/company/${c.id}`, "src/data/companiesData.js", null, 0.7, "monthly");
  for (const b of blog) {
    add(`/blog/${b.slug}`, "src/data/blogData.js", parseBanglaDate(b.publishDate), 0.7, "monthly");
  }
  const statics = [
    ["/about", "src/pages/AboutPage.jsx", 0.5],
    ["/contact", "src/pages/ContactPage.jsx", 0.5],
    ["/privacy", "src/pages/PrivacyPage.jsx", 0.3],
    ["/terms", "src/pages/TermsPage.jsx", 0.3],
    ["/dmca", "src/pages/DMCAPage.jsx", 0.3],
    ["/content-removal", "src/pages/ContentRemovalPage.jsx", 0.3],
    ["/image-policy", "src/pages/ImagePolicyPage.jsx", 0.3],
    ["/flight-booking", "src/pages/FlightBookingPage.jsx", 0.6],
    ["/hotel-booking", "src/pages/HotelBookingPage.jsx", 0.6],
    ["/visa-assistance", "src/pages/VisaAssistancePage.jsx", 0.6],
    ["/search", "src/pages/SearchPage.jsx", 0.3],
  ];
  for (const [path, file, priority] of statics) add(path, file, null, priority, "monthly");

  // Resolve lastmod from git history where not already set (blog posts).
  const byFile = new Map();
  for (const r of routes) {
    if (r.lastmod) continue;
    if (!byFile.has(r.sourceFile)) byFile.set(r.sourceFile, gitLastmod(r.sourceFile));
    r.lastmod = byFile.get(r.sourceFile);
  }
  return routes;
}

// Generates public/sitemap.xml from the real data files.
// Run automatically before every build (npm `prebuild`).
// lastmod is HONEST: per blog post from its Bangla publishDate, otherwise
// the last git commit date that touched the page's source file. If git
// history is unavailable, the previous sitemap's lastmod is reused for
// that URL; a URL with no known date gets NO <lastmod> at all —
// never today's date stamped on everything.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { SITE_URL, ROOT, getAllRoutes } from "./seo-data.mjs";

const OUT = join(ROOT, "public", "sitemap.xml");

const escapeXml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Previous lastmods, reused only when git history cannot supply one.
const prevLastmod = new Map();
if (existsSync(OUT)) {
  const prev = readFileSync(OUT, "utf8");
  for (const m of prev.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
    prevLastmod.set(m[1], m[2]);
  }
}

const routes = await getAllRoutes();
const lines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
];
let withLastmod = 0;
for (const r of routes) {
  const loc = `${SITE_URL}${r.path === "/" ? "/" : r.path}`;
  const lastmod = r.lastmod || prevLastmod.get(loc) || null;
  if (lastmod) withLastmod++;
  lines.push("  <url>");
  lines.push(`    <loc>${escapeXml(loc)}</loc>`);
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
  lines.push(`    <changefreq>${r.changefreq}</changefreq>`);
  lines.push(`    <priority>${r.priority.toFixed(1)}</priority>`);
  lines.push("  </url>");
}
lines.push("</urlset>");
writeFileSync(OUT, `${lines.join("\n")}\n`);

const noLastmod = routes.filter((r) => !r.lastmod && !prevLastmod.get(`${SITE_URL}${r.path === "/" ? "/" : r.path}`));
console.log(`sitemap: ${routes.length} URLs -> public/sitemap.xml (${withLastmod} with <lastmod>)`);
if (noLastmod.length) {
  console.warn(`sitemap: WARNING — ${noLastmod.length} URLs have no honest lastmod and were written without one: ${noLastmod.map((r) => r.path).join(", ")}`);
}

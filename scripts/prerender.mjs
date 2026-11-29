// Prerenders every route to real static HTML at build time.
// Runs after `react-scripts build` (npm `build` script).
//   - Serves build/ on localhost with an SPA fallback (like Vercel).
//   - Renders each route in headless Chrome, scrolls through the page
//     (triggers framer-motion whileInView + lazy images), then saves
//     the rendered DOM as build/<route>/index.html — including the
//     react-helmet-async title/meta/canonical/OG/JSON-LD for that route.
//   - Also renders /404 -> build/404.html (Vercel serves it with HTTP 404).
//
// Chrome resolution (in order):
//   1. $PRERENDER_CHROME_PATH (local dev / sandbox verification — the
//      headless-shell Chrome already on this machine).
//   2. @sparticuz/chromium (Vercel build: serverless Chromium binary).
// react-snap / prerender-spa-plugin were evaluated and NOT used: this
// script gives a deterministic route list from the data files, works
// with the sandbox's existing headless Chrome, and reports per-route
// title checks instead of failing silently.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import puppeteer from "puppeteer-core";
import { ROOT, getAllRoutes } from "./seo-data.mjs";

const BUILD_DIR = join(ROOT, "build");
const HOME_TITLE = "ভ্রমণ.কম | বাংলাদেশের সেরা ট্যুর প্যাকেজ, গাইড ও ভ্রমণ তথ্য";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
  ".map": "application/json",
};

// Minimal static server with SPA fallback (serves index.html for
// unknown paths, exactly like the Vercel SPA fallback does today).
function serve() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent(req.url.split("?")[0]);
      let file = join(BUILD_DIR, urlPath);
      if (!existsSync(file) || !file.startsWith(BUILD_DIR)) file = join(BUILD_DIR, "index.html");
      if (existsSync(file) && !/\.[a-z0-9]+$/i.test(urlPath)) file = join(BUILD_DIR, "index.html");
      // If the path has no extension and no prerendered file exists yet,
      // fall back to the SPA shell (it will render client-side).
      if (!existsSync(file)) file = join(BUILD_DIR, "index.html");
      try {
        const body = readFileSync(file);
        res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
        res.end(body);
      } catch {
        res.writeHead(500);
        res.end("prerender server error");
      }
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function resolveChrome() {
  if (process.env.PRERENDER_CHROME_PATH) {
    return { executablePath: process.env.PRERENDER_CHROME_PATH, args: [] };
  }
  try {
    const chromium = (await import("@sparticuz/chromium")).default;
    return {
      executablePath: await chromium.executablePath(),
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
    };
  } catch (e) {
    throw new Error(
      "No Chrome for prerendering: set PRERENDER_CHROME_PATH or install @sparticuz/chromium. " + e.message
    );
  }
}

const server = await serve();
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const chrome = await resolveChrome();
const browser = await puppeteer.launch({
  executablePath: chrome.executablePath,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", ...(chrome.args || [])],
  defaultViewport: chrome.defaultViewport || { width: 1280, height: 800 },
  headless: true,
});

const routes = await getAllRoutes();
const jobs = [...routes.map((r) => r.path), "/404"];
let ok = 0;
const failures = [];
const titleProblems = [];

for (const path of jobs) {
  const page = await browser.newPage();
  try {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForSelector("#root > *", { timeout: 15000 }).catch(() => {});
    // Scroll through the page so whileInView sections + lazy images render.
    await page.evaluate(async () => {
      const step = 600;
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, 0);
    });
    await new Promise((r) => setTimeout(r, 700));
    const html = await page.evaluate(() => `<!doctype html>\n${document.documentElement.outerHTML}`);
    const title = await page.title();
    if (!title || !title.includes("ভ্রমণ.কম")) {
      titleProblems.push(`${path}: bad title ${JSON.stringify(title)}`);
    } else if (path !== "/" && path !== "/404" && title === HOME_TITLE) {
      titleProblems.push(`${path}: still has the homepage title (Helmet did not apply)`);
    }
    const outFile = path === "/404" ? join(BUILD_DIR, "404.html") : join(BUILD_DIR, path, "index.html");
    mkdirSync(join(outFile, ".."), { recursive: true });
    writeFileSync(outFile, html);
    ok++;
  } catch (e) {
    failures.push(`${path}: ${e.message.split("\n")[0]}`);
  } finally {
    await page.close().catch(() => {});
  }
}

await browser.close();
server.close();

console.log(`prerender: ${ok}/${jobs.length} routes -> static HTML in build/`);
if (titleProblems.length) {
  console.warn(`prerender: TITLE PROBLEMS:\n  - ${titleProblems.join("\n  - ")}`);
}
if (failures.length) {
  console.error(`prerender: FAILURES:\n  - ${failures.join("\n  - ")}`);
  process.exit(1);
}
if (titleProblems.length) process.exit(1);

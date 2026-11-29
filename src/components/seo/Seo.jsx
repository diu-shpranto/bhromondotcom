import { Helmet } from "react-helmet-async";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE, absoluteUrl } from "../../utils/seo";

/**
 * Per-page SEO tags (react-helmet-async).
 * Rendered at runtime AND captured into static HTML by scripts/prerender.mjs,
 * so crawlers see real per-URL title / description / canonical / OG / JSON-LD
 * without executing JS.
 *
 * Props:
 *  - title: page title WITHOUT the " | ভ্রমণ.কম" suffix (added here),
 *    unless `rawTitle` is true.
 *  - description: ~150-160 chars, Bangla.
 *  - path: canonical path, e.g. "/package/801" ("/" for home).
 *  - image: absolute URL or site-relative path for og:image / twitter:image.
 *  - type: "website" (default) or "article".
 *  - jsonLd: object or array of objects -> application/ld+json script(s).
 *  - noindex: true for 404 / login-style pages.
 */
const Seo = ({
  title,
  rawTitle = false,
  description,
  path = "/",
  image,
  type = "website",
  jsonLd,
  noindex = false,
}) => {
  const fullTitle = rawTitle ? title : `${title} | ${SITE_NAME}`;
  const canonical = absoluteUrl(path);
  const ogImage = image ? absoluteUrl(image) : DEFAULT_OG_IMAGE;
  const jsonLdList = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content="bn_BD" />
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={ogImage} />
      {/* Structured data */}
      {jsonLdList.map((data, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ))}
    </Helmet>
  );
};

export default Seo;
export { SITE_URL };

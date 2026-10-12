/**
 * DataSmart — SEO Component (react-helmet-async)
 *
 * This component accepts EXPLICIT props — title, description, canonical, etc.
 * Every page that renders this gets its OWN unique head tags injected into the DOM.
 * Nothing is shared or defaulted between pages.
 *
 * Props:
 *   title       {string}  — Full <title> text
 *   description {string}  — Meta description (max ~160 chars)
 *   canonical   {string}  — Full canonical URL e.g. https://datasmart.com.ng/data
 *   keywords    {string}  — Comma-separated keywords
 *   ogImage     {string}  — Override OG image (optional)
 *   noIndex     {boolean} — true for private/auth pages
 *   schema      {Array}   — Array of JSON-LD objects (optional)
 */

import { Helmet } from "react-helmet-async";

const SITE_NAME     = "DataSmart";
const DEFAULT_IMAGE = "https://datasmart.com.ng/datasmart.png";
const TWITTER       = "@DataSmartNG";

function SEO({ title, description, canonical, keywords, ogImage, noIndex = false, schema = [] }) {
  const image = ogImage || DEFAULT_IMAGE;

  return (
    <Helmet>
      {/* ── Primary ─────────────────────────────────────── */}
      <html lang="en-NG" />
      <title>{title}</title>
      <meta name="title"       content={title} />
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta
        name="robots"
        content={
          noIndex
            ? "noindex, nofollow"
            : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        }
      />
      <link rel="canonical" href={canonical} />

      {/* ── Open Graph ──────────────────────────────────── */}
      <meta property="og:type"        content="website" />
      <meta property="og:site_name"   content={SITE_NAME} />
      <meta property="og:url"         content={canonical} />
      <meta property="og:title"       content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image"       content={image} />
      <meta property="og:image:width"  content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt"   content={title} />
      <meta property="og:image:type"   content="image/png" />
      <meta property="og:image:secure_url" content={image} />
      <meta property="og:locale"      content="en_NG" />

      {/* ── Twitter / X ─────────────────────────────────── */}
      <meta name="twitter:card"        content="summary_large_image" />
      <meta name="twitter:site"        content={TWITTER} />
      <meta name="twitter:url"         content={canonical} />
      <meta name="twitter:title"       content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image"       content={image} />

      {/* ── JSON-LD structured data ──────────────────────── */}
      {schema.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
      {/* ── Sitemap discovery ───────────────────────────── */}
      <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
    </Helmet>
  );
}

export default SEO;

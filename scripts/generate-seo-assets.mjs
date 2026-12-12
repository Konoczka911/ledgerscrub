import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const publicDir = path.resolve(rootDir, 'public');
const manifestPath = path.resolve(rootDir, 'src', 'data', 'seoManifest.json');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
const rawSiteUrl = process.env.SITE_URL?.trim() || manifest.siteUrl;
const siteUrl = rawSiteUrl.replace(/\/$/, '');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildJsonLd(routeMeta) {
  const graph = [];
  if (routeMeta.includeSoftware !== false) {
    graph.push({
      '@type': 'SoftwareApplication',
      name: manifest.siteName,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (Browser-based)',
      url: routeMeta.canonicalUrl,
      description: routeMeta.metaDescription,
      offers: {
        '@type': 'Offer',
        price: '19.00',
        priceCurrency: 'USD',
      },
    });
  }
  if (Array.isArray(routeMeta.faqs) && routeMeta.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: routeMeta.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }
  if (graph.length === 0) return '';
  return `<script type="application/ld+json" data-ledgerscrub-jsonld="true">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  })}</script>`;
}

function injectHeadTags(baseHtml, routeMeta) {
  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(routeMeta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?content="[^"]*"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(routeMeta.metaDescription)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${escapeHtml(routeMeta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?content="[^"]*"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(routeMeta.metaDescription)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image" content="${escapeHtml(`${siteUrl}/og-image.svg`)}" />`,
  );

  const jsonLdTag = buildJsonLd(routeMeta);
  const extraHead = [
    `<link rel="canonical" href="${escapeHtml(routeMeta.canonicalUrl)}" />`,
    `<meta property="og:url" content="${escapeHtml(routeMeta.canonicalUrl)}" />`,
    jsonLdTag,
  ]
    .filter(Boolean)
    .join('\n    ');

  return html.replace('</head>', `    ${extraHead}\n  </head>`);
}

const allRoutes = [
  { path: '/', priority: '1.0' },
  ...manifest.converters.map((c) => ({ path: `/converters/${c.slug}`, priority: '0.9' })),
  ...manifest.legal.map((l) => ({ path: `/${l.slug}`, priority: '0.4' })),
];

const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (r) => `  <url>
    <loc>${siteUrl}${r.path === '/' ? '/' : r.path}</loc>
    <changefreq>weekly</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

if (process.env.SKIP_PUBLIC_SEO_WRITE !== '1') {
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');
}

if (fs.existsSync(distDir)) {
  const baseIndexPath = path.join(distDir, 'index.html');
  const baseHtml = fs.readFileSync(baseIndexPath, 'utf-8');

  fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

  const homeHtml = injectHeadTags(baseHtml, {
    title: `${manifest.siteName} — Private Bank & Payment CSV Cleaner for QuickBooks, Xero & Wave`,
    metaDescription:
      'Clean, normalize, deduplicate, and split processor fees from Stripe, Wise, PayPal, Revolut, and bank CSVs into QuickBooks, Xero, and Wave formats — 100% locally in your browser.',
    canonicalUrl: `${siteUrl}/`,
    faqs: [],
    includeSoftware: true,
  });
  fs.writeFileSync(baseIndexPath, homeHtml, 'utf-8');
  fs.writeFileSync(path.join(distDir, '404.html'), homeHtml, 'utf-8');

  for (const conv of manifest.converters) {
    const outDir = path.join(distDir, 'converters', conv.slug);
    fs.mkdirSync(outDir, { recursive: true });
    const routeHtml = injectHeadTags(baseHtml, {
      title: conv.title,
      metaDescription: conv.metaDescription,
      canonicalUrl: `${siteUrl}/converters/${conv.slug}`,
      faqs: conv.faqs,
      includeSoftware: true,
    });
    fs.writeFileSync(path.join(outDir, 'index.html'), routeHtml, 'utf-8');
  }

  for (const legal of manifest.legal) {
    const outDir = path.join(distDir, legal.slug);
    fs.mkdirSync(outDir, { recursive: true });
    const routeHtml = injectHeadTags(baseHtml, {
      title: legal.title,
      metaDescription: legal.metaDescription,
      canonicalUrl: `${siteUrl}/${legal.slug}`,
      faqs: [],
      includeSoftware: false,
    });
    fs.writeFileSync(path.join(outDir, 'index.html'), routeHtml, 'utf-8');
  }
}

console.log(`[seo] Generated static HTML & sitemap for ${allRoutes.length} routes.`);

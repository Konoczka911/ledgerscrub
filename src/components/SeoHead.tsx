import { useEffect } from 'react';
import { SITE_NAME, SITE_URL, type ConverterFaq } from '../data/converters';

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  faqs?: ConverterFaq[];
  includeSoftwareSchema?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  path,
  faqs = [],
  includeSoftwareSchema = true,
}: SeoHeadProps) {
  useEffect(() => {
    const envSiteUrl = import.meta.env.VITE_SITE_URL;
    const baseSiteUrl =
      typeof envSiteUrl === 'string' && envSiteUrl.trim().length > 0
        ? envSiteUrl.trim().replace(/\/$/, '')
        : SITE_URL;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${baseSiteUrl}${cleanPath === '/' ? '' : cleanPath}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', `${baseSiteUrl}/og-image.svg`);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertCanonical(canonicalUrl);

    const existingJsonLd = document.head.querySelector<HTMLScriptElement>(
      'script[data-ledgerscrub-jsonld="true"]',
    );
    if (existingJsonLd) {
      existingJsonLd.remove();
    }

    const graph: Record<string, unknown>[] = [];
    if (includeSoftwareSchema) {
      graph.push({
        '@type': 'SoftwareApplication',
        name: SITE_NAME,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any (Browser-based)',
        url: canonicalUrl,
        description,
        offers: {
          '@type': 'Offer',
          price: '19.00',
          priceCurrency: 'USD',
        },
      });
    }

    if (faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      });
    }

    if (graph.length > 0) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.ledgerscrubJsonld = 'true';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      });
      document.head.appendChild(script);
    }
  }, [title, description, path, faqs, includeSoftwareSchema]);

  return null;
}

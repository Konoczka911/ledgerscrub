import seoManifest from './seoManifest.json';
import type { DateParsePreference, ExportFormatId } from '../lib/engine/types';
import type { SamplePresetId } from './sampleDatasets';

export interface ConverterFaq {
  q: string;
  a: string;
}

export interface ConverterSpec {
  slug: string;
  badgeLabel: string;
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  samplePresetId: SamplePresetId;
  targetFormat: ExportFormatId;
  datePreference: DateParsePreference;
  importSteps: string[];
  faqs: ConverterFaq[];
  relatedSlugs: string[];
}

export const SITE_URL = seoManifest.siteUrl;
export const SITE_NAME = seoManifest.siteName;
export const CONVERTERS = seoManifest.converters as ConverterSpec[];

export function getConverterBySlug(slug: string | undefined): ConverterSpec | undefined {
  if (!slug) return undefined;
  return CONVERTERS.find((item) => item.slug === slug);
}

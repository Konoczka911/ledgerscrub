import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { FaqSection } from '../components/FaqSection';
import { PricingSection } from '../components/PricingSection';
import { SeoHead } from '../components/SeoHead';
import { Workbench } from '../components/Workbench';
import { CONVERTERS, getConverterBySlug } from '../data/converters';
import type { EntitlementState } from '../lib/entitlements';

interface ConverterPageProps {
  entitlement: EntitlementState;
  onOpenUpgrade: (reason?: string) => void;
}

export function ConverterPage({ entitlement, onOpenUpgrade }: ConverterPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const converter = getConverterBySlug(slug);

  if (!converter) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Converter Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          Choose one of our pre-configured CSV converters or return to the main workbench.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to LedgerScrub
        </Link>
      </main>
    );
  }

  const relatedConverters = converter.relatedSlugs
    .map((relSlug) => CONVERTERS.find((c) => c.slug === relSlug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <>
      <SeoHead
        title={converter.title}
        description={converter.metaDescription}
        path={`/converters/${converter.slug}`}
        faqs={converter.faqs}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-900 hover:underline">
            Home
          </Link>
          <span>/</span>
          <Link to="/#converters" className="hover:text-slate-900 hover:underline">
            Converters
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-700">{converter.badgeLabel}</span>
        </div>

        <section className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            {converter.badgeLabel} · 100% Local Browser Processing
          </div>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {converter.h1}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">{converter.subtitle}</p>
        </section>

        <Workbench
          key={converter.slug}
          entitlement={entitlement}
          onOpenUpgrade={onOpenUpgrade}
          initialPresetId={converter.samplePresetId}
          initialFormat={converter.targetFormat}
          initialDatePreference={converter.datePreference}
          enableAutoSave={false}
        />

        {/* Step-by-Step Import Guide */}
        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">
            How to Import {converter.badgeLabel} Cleanly
          </h2>
          <ol className="mt-5 grid gap-4 md:grid-cols-3">
            {converter.importSteps.map((step, index) => (
              <li
                key={step}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-700"
              >
                <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  {index + 1}
                </div>
                <p className="leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex items-center gap-2 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Preset ready: click <strong>Load Realistic Example</strong> above to verify exact column
            headers immediately.
          </div>
        </section>

        {/* Related Converters */}
        {relatedConverters.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-slate-900">Related CSV Converters</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {relatedConverters.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/converters/${rel.slug}`}
                  className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-500"
                >
                  <span className="text-xs font-semibold text-emerald-700">{rel.badgeLabel}</span>
                  <div className="mt-1 text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                    {rel.h1}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                    Open preset <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <PricingSection entitlement={entitlement} onOpenUpgrade={() => onOpenUpgrade()} />

        <FaqSection faqs={converter.faqs} heading={`${converter.badgeLabel} FAQ`} />
      </main>
    </>
  );
}

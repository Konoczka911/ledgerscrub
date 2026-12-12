import type { ConverterFaq } from '../data/converters';

const DEFAULT_FAQS: ConverterFaq[] = [
  {
    q: 'Are my bank statements or Stripe exports uploaded to a server?',
    a: 'No. LedgerScrub runs 100% locally in your browser using client-side TypeScript. Your CSV files never leave your computer, and zero API keys or accounts are needed.',
  },
  {
    q: 'Which CSV formats and delimiters are supported?',
    a: 'Comma (,), semicolon (;), tab, and pipe (|) exports are detected automatically with UTF-8 BOM stripping and full RFC 4180 quote support. EU comma decimals (1.234,56 €) and accounting parentheses (($450.00)) convert cleanly.',
  },
  {
    q: 'How does processor fee splitting work?',
    a: 'When your Stripe, PayPal, Shopify, or Square CSV includes a Fee column, enabling Split Processor Fees (Pro) generates a paired negative expense transaction for each non-zero fee so gross income minus fees equals your exact net payout.',
  },
  {
    q: 'Why charge $19 one-time instead of a monthly subscription?',
    a: 'Because everything runs locally in your browser without server storage or expensive bank APIs, we pass those zero hosting costs to you as a simple one-time pass.',
  },
  {
    q: 'How can I test all Pro features before buying?',
    a: 'Click any Pro button or "Free · Unlock Pro" in the header and toggle "Activate Demo Pro (Test Mode)" inside the modal to unlock unlimited exports, Xero/QB 4-Col/Wave formats, fee splitting, and multi-file merge immediately.',
  },
];

interface FaqSectionProps {
  faqs?: ConverterFaq[];
  heading?: string;
}

export function FaqSection({
  faqs = DEFAULT_FAQS,
  heading = 'Frequently Asked Questions',
}: FaqSectionProps) {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-slate-200 py-14">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {heading}
        </h2>
        <div className="mt-8 space-y-4">
          {faqs.map((item) => (
            <div
              key={item.q}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <h3 className="text-base font-semibold text-slate-900">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

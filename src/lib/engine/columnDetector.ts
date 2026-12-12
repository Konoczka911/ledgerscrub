import type { ColumnMapping, DateParsePreference, DetectionResult, SourceProfileId } from './types';

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, ' ');
}

function findHeaderIndex(normalizedHeaders: string[], candidates: string[], exclude: number[] = []): number {
  for (const candidate of candidates) {
    const exact = normalizedHeaders.findIndex(
      (h, idx) => !exclude.includes(idx) && h === candidate,
    );
    if (exact !== -1) return exact;
  }
  for (const candidate of candidates) {
    const partial = normalizedHeaders.findIndex(
      (h, idx) => !exclude.includes(idx) && h.includes(candidate),
    );
    if (partial !== -1) return partial;
  }
  return -1;
}

function hasAny(headers: string[], keys: string[]): boolean {
  return keys.some((key) => headers.some((h) => h === key || h.includes(key)));
}

const PROFILE_META: Record<
  SourceProfileId,
  { label: string; defaultDatePreference: DateParsePreference }
> = {
  stripe: { label: 'Stripe', defaultDatePreference: 'iso' },
  wise: { label: 'Wise', defaultDatePreference: 'eu' },
  paypal: { label: 'PayPal', defaultDatePreference: 'us' },
  revolut: { label: 'Revolut', defaultDatePreference: 'iso' },
  mercury: { label: 'Mercury', defaultDatePreference: 'us' },
  shopify: { label: 'Shopify Payouts', defaultDatePreference: 'iso' },
  square: { label: 'Square', defaultDatePreference: 'us' },
  chase: { label: 'Chase Bank', defaultDatePreference: 'us' },
  generic: { label: 'Bank / Generic CSV', defaultDatePreference: 'auto' },
};

export function detectSourceProfile(headers: string[]): DetectionResult {
  const norm = headers.map(normalizeHeader);

  let profile: SourceProfileId = 'generic';
  let confidence: 'high' | 'medium' | 'low' = 'low';

  if (
    hasAny(norm, ['balance transaction id', 'created (utc)']) ||
    (hasAny(norm, ['stripe']) && hasAny(norm, ['fee']))
  ) {
    profile = 'stripe';
    confidence = 'high';
  } else if (
    hasAny(norm, ['transferwise id']) ||
    (hasAny(norm, ['running balance']) && hasAny(norm, ['payment reference']))
  ) {
    profile = 'wise';
    confidence = 'high';
  } else if (
    hasAny(norm, ['gross']) &&
    hasAny(norm, ['fee']) &&
    hasAny(norm, ['net']) &&
    hasAny(norm, ['transaction id', 'balance impact', 'name'])
  ) {
    profile = 'paypal';
    confidence = 'high';
  } else if (
    hasAny(norm, ['completed date', 'started date']) ||
    (hasAny(norm, ['product']) && hasAny(norm, ['state']) && hasAny(norm, ['fee']))
  ) {
    profile = 'revolut';
    confidence = 'high';
  } else if (hasAny(norm, ['mercury category', 'gl code']) || (hasAny(norm, ['bank description']) && hasAny(norm, ['timestamp']))) {
    profile = 'mercury';
    confidence = 'high';
  } else if (hasAny(norm, ['payout id', 'payout date']) && hasAny(norm, ['charges', 'gross', 'amount', 'fee'])) {
    profile = 'shopify';
    confidence = 'high';
  } else if (hasAny(norm, ['gross sales', 'net total']) && hasAny(norm, ['fees'])) {
    profile = 'square';
    confidence = 'high';
  } else if (
    hasAny(norm, ['posting date']) &&
    hasAny(norm, ['description']) &&
    hasAny(norm, ['amount']) &&
    hasAny(norm, ['balance'])
  ) {
    profile = 'chase';
    confidence = 'high';
  }

  const date = findHeaderIndex(norm, [
    'created (utc)',
    'posting date',
    'completed date',
    'transaction date',
    'payout date',
    'started date',
    'timestamp',
    'date',
    'datum',
    'booking date',
  ]);

  const description = findHeaderIndex(norm, [
    'bank description',
    'description',
    'item title',
    'memo',
    'details',
    'narrative',
    'subject',
    'note',
    'merchant',
  ]);

  const payee = findHeaderIndex(
    norm,
    ['payee', 'payee name', 'merchant', 'name', 'counterparty', 'payer name', 'customer email', 'from/to'],
    description >= 0 ? [description] : [],
  );

  const debit = findHeaderIndex(norm, [
    'debit',
    'paid out',
    'money out',
    'withdrawal',
    'outflow',
    'charges',
  ]);

  const credit = findHeaderIndex(norm, [
    'credit',
    'paid in',
    'money in',
    'deposit',
    'inflow',
  ]);

  const amount = findHeaderIndex(
    norm,
    ['gross', 'gross sales', 'amount', 'total', 'net', 'net total', 'value', 'betrag'],
    [debit, credit].filter((i) => i >= 0),
  );

  const fee = findHeaderIndex(norm, ['fee', 'fees', 'stripe fee', 'processing fee', 'total fees']);

  const reference = findHeaderIndex(norm, [
    'balance transaction id',
    'transferwise id',
    'transaction id',
    'payout id',
    'payment reference',
    'reference',
    'check or slip #',
    'check number',
    'id',
  ]);

  const currency = findHeaderIndex(norm, ['currency', 'curr', 'ccy']);

  const status = findHeaderIndex(norm, ['status', 'state', 'balance impact']);

  const mapping: ColumnMapping = {
    date,
    description,
    payee,
    amount,
    debit,
    credit,
    fee,
    reference,
    currency,
    status,
  };

  if (confidence === 'low' && mapping.date >= 0 && (mapping.amount >= 0 || mapping.debit >= 0 || mapping.credit >= 0)) {
    confidence = 'medium';
  }

  const meta = PROFILE_META[profile];

  return {
    profile,
    label: meta.label,
    confidence,
    recommendedDatePreference: meta.defaultDatePreference,
    mapping,
  };
}

import type { ColumnMapping } from './types';

export function toCents(amount: number): number {
  const cents = Math.round(amount * 100);
  return Object.is(cents, -0) ? 0 : cents;
}

export function fromCents(cents: number): number {
  if (cents === 0) return 0;
  return Number((cents / 100).toFixed(2));
}

export function formatDecimal(cents: number): string {
  const normalized = cents === 0 ? 0 : cents;
  return (normalized / 100).toFixed(2);
}

export function parseFlexibleAmount(raw: string): number | null {
  if (!raw) return null;
  let working = raw.replaceAll('\u00A0', ' ').replaceAll('\u202F', ' ').trim();
  if (!working || working === '-' || working === '--' || /^n\/?a$/i.test(working)) {
    return null;
  }

  let isNegative = false;

  // Accounting parentheses: ($450.00) or (1.234,56)
  if (working.startsWith('(') && working.endsWith(')')) {
    isNegative = true;
    working = working.slice(1, -1).trim();
  }

  // Trailing minus: 450.00- or 450,00-
  if (working.endsWith('-')) {
    isNegative = true;
    working = working.slice(0, -1).trim();
  }

  // Strip currency codes & symbols
  working = working.replace(/(?:USD|EUR|GBP|CAD|AUD|CHF|PLN|SEK|NOK|DKK|JPY)/gi, '');
  working = working.replace(/[$€£¥₹]/g, '').trim();

  if (working.startsWith('-')) {
    isNegative = !isNegative;
    working = working.slice(1).trim();
  } else if (working.startsWith('+')) {
    working = working.slice(1).trim();
  }

  // Remove whitespace thousand separators
  working = working.replace(/\s+/g, '');

  if (!working || !/\d/.test(working)) {
    return null;
  }

  // Reject unexpected characters after stripping formatting
  if (/[^0-9.,]/.test(working)) {
    return null;
  }

  const lastDot = working.lastIndexOf('.');
  const lastComma = working.lastIndexOf(',');

  let normalizedNumber = working;

  if (lastDot !== -1 && lastComma !== -1) {
    // Whichever separator comes last is the decimal separator
    if (lastComma > lastDot) {
      normalizedNumber = working.replaceAll('.', '').replace(',', '.');
    } else {
      normalizedNumber = working.replaceAll(',', '');
    }
  } else if (lastComma !== -1) {
    const commaCount = (working.match(/,/g) ?? []).length;
    const afterLastComma = working.slice(lastComma + 1);
    const beforeFirstComma = working.slice(0, working.indexOf(','));

    if (commaCount === 1) {
      if (afterLastComma.length === 3 && beforeFirstComma.length >= 1 && beforeFirstComma.length <= 3 && beforeFirstComma !== '0') {
        // Likely US thousands separator e.g. "1,250"
        normalizedNumber = working.replaceAll(',', '');
      } else {
        // European decimal comma e.g. "45,90" or "0,5" or "1234,56"
        normalizedNumber = working.replace(',', '.');
      }
    } else {
      // Multiple commas -> thousands separators
      normalizedNumber = working.replaceAll(',', '');
    }
  } else if (lastDot !== -1) {
    const dotCount = (working.match(/\./g) ?? []).length;
    if (dotCount > 1) {
      // Multiple dots -> European thousands separators e.g. "1.234.567"
      normalizedNumber = working.replaceAll('.', '');
    }
  }

  if (!/^\d+(\.\d+)?$/.test(normalizedNumber)) {
    return null;
  }

  const numeric = Number(normalizedNumber);
  if (!Number.isFinite(numeric)) {
    return null;
  }

  const signed = isNegative ? -numeric : numeric;
  const rounded = fromCents(toCents(signed));
  return rounded;
}

export function resolveRowAmount(
  row: string[],
  mapping: ColumnMapping,
  invertSigns: boolean,
): { amount: number | null; warning?: string } {
  let amount: number | null = null;

  if (mapping.amount >= 0) {
    const rawAmount = row[mapping.amount] ?? '';
    if (rawAmount.trim() !== '') {
      const parsed = parseFlexibleAmount(rawAmount);
      if (parsed === null) {
        return { amount: null, warning: `Unparseable amount "${rawAmount.trim()}"` };
      }
      amount = parsed;
    }
  }

  if (amount === null && (mapping.credit >= 0 || mapping.debit >= 0)) {
    const rawCredit = mapping.credit >= 0 ? (row[mapping.credit] ?? '').trim() : '';
    const rawDebit = mapping.debit >= 0 ? (row[mapping.debit] ?? '').trim() : '';

    if (!rawCredit && !rawDebit) {
      return { amount: null, warning: 'Both credit and debit cells are empty' };
    }

    let creditCents = 0;
    let debitCents = 0;

    if (rawCredit) {
      const parsedCredit = parseFlexibleAmount(rawCredit);
      if (parsedCredit === null) {
        return { amount: null, warning: `Unparseable credit "${rawCredit}"` };
      }
      creditCents = toCents(Math.abs(parsedCredit));
    }

    if (rawDebit) {
      const parsedDebit = parseFlexibleAmount(rawDebit);
      if (parsedDebit === null) {
        return { amount: null, warning: `Unparseable debit "${rawDebit}"` };
      }
      debitCents = toCents(Math.abs(parsedDebit));
    }

    amount = fromCents(creditCents - debitCents);
  }

  if (amount === null) {
    return { amount: null, warning: 'Missing transaction amount' };
  }

  if (invertSigns && amount !== 0) {
    amount = fromCents(-toCents(amount));
  }

  return { amount };
}

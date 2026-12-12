import type { DateParsePreference } from './types';

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

function formatIso(year: number, month: number, day: number): string | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  if (year < 1900 || year > 2100) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;

  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function expandTwoDigitYear(yearValue: number): number {
  if (yearValue >= 100) return yearValue;
  return yearValue < 70 ? 2000 + yearValue : 1900 + yearValue;
}

export function inferDatePreference(samples: string[]): 'us' | 'eu' | 'iso' {
  let isoHits = 0;
  let usForced = 0;
  let euForced = 0;
  let dotHits = 0;

  for (const rawSample of samples) {
    const sample = rawSample.trim();
    if (!sample) continue;
    const datePart = sample.split(/[T\s]/)[0] ?? '';

    if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(datePart)) {
      isoHits += 1;
      continue;
    }

    const match = datePart.match(/^(\d{1,2})([./-])(\d{1,2})\2(\d{2,4})$/);
    if (match) {
      const first = Number(match[1]);
      const sep = match[2];
      const second = Number(match[3]);
      if (sep === '.') dotHits += 1;
      if (first > 12 && second <= 12) euForced += 1;
      if (second > 12 && first <= 12) usForced += 1;
    }
  }

  if (euForced > usForced) return 'eu';
  if (usForced > euForced) return 'us';
  if (isoHits > 0 && dotHits === 0) return 'iso';
  if (dotHits > 0) return 'eu';
  return 'us';
}

export function parseFlexibleDate(
  raw: string,
  preference: DateParsePreference = 'auto',
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 1. ISO date or ISO datetime: YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s].*)?$/);
  if (isoMatch) {
    return formatIso(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  // 2. Named month: "Dec 12, 2026" or "December 12 2026"
  const monthFirstMatch = trimmed.match(
    /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{2,4})(?:\s+.*)?$/,
  );
  if (monthFirstMatch) {
    const month = MONTH_MAP[monthFirstMatch[1].toLowerCase()];
    if (month) {
      return formatIso(
        expandTwoDigitYear(Number(monthFirstMatch[3])),
        month,
        Number(monthFirstMatch[2]),
      );
    }
  }

  // 3. Named month day-first: "12 Dec 2026" or "12-Dec-2026"
  const dayFirstMatch = trimmed.match(
    /^(\d{1,2})[\s-]+([A-Za-z]+)[\s-,]+(\d{2,4})(?:\s+.*)?$/,
  );
  if (dayFirstMatch) {
    const month = MONTH_MAP[dayFirstMatch[2].toLowerCase()];
    if (month) {
      return formatIso(
        expandTwoDigitYear(Number(dayFirstMatch[3])),
        month,
        Number(dayFirstMatch[1]),
      );
    }
  }

  // 4. Numeric: DD/MM/YYYY, MM/DD/YYYY, DD.MM.YYYY, DD-MM-YYYY
  const numericMatch = trimmed.match(/^(\d{1,2})([./-])(\d{1,2})\2(\d{2,4})(?:\s+.*)?$/);
  if (numericMatch) {
    const first = Number(numericMatch[1]);
    const sep = numericMatch[2];
    const second = Number(numericMatch[3]);
    const year = expandTwoDigitYear(Number(numericMatch[4]));

    // Unambiguous inference first
    if (first > 12 && second <= 12) {
      return formatIso(year, second, first);
    }
    if (second > 12 && first <= 12) {
      return formatIso(year, first, second);
    }

    const effectivePref: 'us' | 'eu' =
      preference === 'eu' || (preference === 'auto' && sep === '.') ? 'eu' : 'us';

    if (effectivePref === 'eu') {
      return formatIso(year, second, first);
    }
    return formatIso(year, first, second);
  }

  return null;
}

export function formatDate(isoDate: string, format: 'US' | 'EU' | 'ISO'): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  if (format === 'US') return `${month}/${day}/${year}`;
  if (format === 'EU') return `${day}/${month}/${year}`;
  return isoDate;
}

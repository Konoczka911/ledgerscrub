import { describe, expect, it } from 'vitest';
import {
  formatDecimal,
  parseFlexibleAmount,
  resolveRowAmount,
} from '../../src/lib/engine/amountParser';
import type { ColumnMapping } from '../../src/lib/engine/types';

describe('amountParser', () => {
  it('parses US, EU, accounting parentheses, and trailing minus formats', () => {
    expect(parseFlexibleAmount('$1,234.56')).toBe(1234.56);
    expect(parseFlexibleAmount('-1,234.56')).toBe(-1234.56);
    expect(parseFlexibleAmount('1.234,56 €')).toBe(1234.56);
    expect(parseFlexibleAmount('1\u00A0234,56 EUR')).toBe(1234.56);
    expect(parseFlexibleAmount('49,90 €')).toBe(49.9);
    expect(parseFlexibleAmount('($450.00)')).toBe(-450);
    expect(parseFlexibleAmount('(142,50 €)')).toBe(-142.5);
    expect(parseFlexibleAmount('450.00-')).toBe(-450);
  });

  it('rejects empty or non-numeric strings', () => {
    expect(parseFlexibleAmount('')).toBeNull();
    expect(parseFlexibleAmount('--')).toBeNull();
    expect(parseFlexibleAmount('N/A')).toBeNull();
    expect(parseFlexibleAmount('invalid')).toBeNull();
  });

  it('avoids -0.00 and IEEE-754 float drift', () => {
    expect(formatDecimal(-0)).toBe('0.00');
    expect(parseFlexibleAmount('($0.00)')).toBe(0);
    expect(Object.is(parseFlexibleAmount('-0.00'), -0)).toBe(false);
  });

  it('resolves split Credit and Debit columns accurately and respects invertSigns', () => {
    const mapping: ColumnMapping = {
      date: 0,
      description: 1,
      payee: -1,
      amount: -1,
      debit: 2,
      credit: 3,
      fee: -1,
      reference: -1,
      currency: -1,
      status: -1,
    };

    expect(resolveRowAmount(['15.11.2026', 'Hetzner', '49,90 €', ''], mapping, false)).toEqual({
      amount: -49.9,
    });
    expect(resolveRowAmount(['16.11.2026', 'Client', '', '3.450,00 €'], mapping, false)).toEqual({
      amount: 3450,
    });
    expect(resolveRowAmount(['16.11.2026', 'Client', '', '3.450,00 €'], mapping, true)).toEqual({
      amount: -3450,
    });
  });
});

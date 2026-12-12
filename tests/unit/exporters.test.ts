import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIZATION_RULES } from '../../src/data/defaultRules';
import { SAMPLE_PRESETS } from '../../src/data/sampleDatasets';
import { parseCsv } from '../../src/lib/engine/csvParser';
import { exportReconciliationJson, exportTransactions } from '../../src/lib/engine/exporters';
import { processCsvFiles } from '../../src/lib/engine/normalizer';
import type { TransformOptions } from '../../src/lib/engine/types';

const OPTIONS: TransformOptions = {
  datePreference: 'auto',
  invertSigns: false,
  cleanBankNoise: true,
  deduplicate: true,
  skipPending: true,
  splitFees: true,
  autoCategorize: true,
  sortOrder: 'desc',
  rules: DEFAULT_CATEGORIZATION_RULES,
};

describe('exporters', () => {
  it('enforces FREE_ROW_LIMIT truncation and QuickBooks 3-Col format', () => {
    const processed = processCsvFiles(SAMPLE_PRESETS['stripe-balance'].files, {
      ...OPTIONS,
      splitFees: false,
    });
    const out = exportTransactions(processed, 'quickbooks-3col', { maxRows: 25 });
    expect(out.totalRows).toBe(30);
    expect(out.exportedRows).toBe(25);
    expect(out.truncated).toBe(true);

    const parsed = parseCsv(out.csv, ',');
    expect(parsed.headers).toEqual(['Date', 'Description', 'Amount']);
    expect(parsed.rows).toHaveLength(25);
    expect(parsed.rows[0][0]).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
  });

  it('exports exact Xero Bank CSV headers and DD/MM/YYYY dates', () => {
    const processed = processCsvFiles(SAMPLE_PRESETS['wise-eu'].files, OPTIONS);
    const out = exportTransactions(processed, 'xero-bank');
    const parsed = parseCsv(out.csv, ',');
    expect(parsed.headers).toEqual([
      '*Date',
      '*Amount',
      'Payee',
      'Description',
      'Reference',
      'Check Number',
    ]);
    expect(parsed.rows[0][0]).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    expect(parsed.rows).toHaveLength(8);
  });

  it('exports QuickBooks 4-Col Credit/Debit and Wave Accounting CSV accurately', () => {
    const processed = processCsvFiles(SAMPLE_PRESETS['european-semicolon'].files, OPTIONS);

    const qb4 = parseCsv(exportTransactions(processed, 'quickbooks-4col').csv, ',');
    expect(qb4.headers).toEqual(['Date', 'Description', 'Credit', 'Debit']);
    // 2026-11-24 Studio Nord BV inflow 1280.50 (desc sort puts 2026-11-24 first)
    expect(qb4.rows[0][2]).toBe('1280.50');
    expect(qb4.rows[0][3]).toBe('');
    // 2026-11-20 Adobe outflow 79.99
    expect(qb4.rows[1][2]).toBe('');
    expect(qb4.rows[1][3]).toBe('79.99');

    const wave = parseCsv(exportTransactions(processed, 'wave').csv, ',');
    expect(wave.headers).toEqual(['Date', 'Description', 'Amount', 'Category']);
    expect(wave.rows[0][0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('builds valid Reconciliation Audit JSON', () => {
    const processed = processCsvFiles(SAMPLE_PRESETS['wise-eu'].files, OPTIONS);
    const audit = JSON.parse(exportReconciliationJson(processed)) as {
      detectedProfile: string;
      summary: { validTransactions: number };
      transactions: unknown[];
    };
    expect(audit.detectedProfile).toBe('Wise');
    expect(audit.summary.validTransactions).toBe(8);
    expect(audit.transactions).toHaveLength(8);
  });
});

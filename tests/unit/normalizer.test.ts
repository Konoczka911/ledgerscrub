import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIZATION_RULES } from '../../src/data/defaultRules';
import { SAMPLE_PRESETS } from '../../src/data/sampleDatasets';
import { detectSourceProfile } from '../../src/lib/engine/columnDetector';
import { cleanBankDescription, processCsvFiles } from '../../src/lib/engine/normalizer';
import type { TransformOptions } from '../../src/lib/engine/types';

const BASE_OPTIONS: TransformOptions = {
  datePreference: 'auto',
  invertSigns: false,
  cleanBankNoise: true,
  deduplicate: true,
  skipPending: true,
  splitFees: false,
  autoCategorize: true,
  sortOrder: 'desc',
  rules: DEFAULT_CATEGORIZATION_RULES,
};

describe('columnDetector & normalizer', () => {
  it('detects Stripe, Wise, PayPal, Revolut, Mercury, Shopify, Square, and Chase schemas', () => {
    expect(detectSourceProfile(['Balance Transaction ID', 'Created (UTC)', 'Amount', 'Fee', 'Net']).profile).toBe('stripe');
    expect(detectSourceProfile(['TransferWise ID', 'Date', 'Amount', 'Currency', 'Payment Reference', 'Running Balance']).profile).toBe('wise');
    expect(detectSourceProfile(['Date', 'Name', 'Status', 'Gross', 'Fee', 'Net', 'Transaction ID']).profile).toBe('paypal');
    expect(detectSourceProfile(['Type', 'Product', 'Started Date', 'Completed Date', 'Description', 'Amount', 'Fee', 'State']).profile).toBe('revolut');
    expect(detectSourceProfile(['Date (UTC)', 'Description', 'Amount', 'Bank Description', 'Mercury Category', 'GL Code']).profile).toBe('mercury');
    expect(detectSourceProfile(['Payout Date', 'Payout ID', 'Type', 'Amount', 'Fee', 'Net']).profile).toBe('shopify');
    expect(detectSourceProfile(['Date', 'Description', 'Gross Sales', 'Fees', 'Net Total']).profile).toBe('square');
    expect(detectSourceProfile(['Details', 'Posting Date', 'Description', 'Amount', 'Type', 'Balance']).profile).toBe('chase');
  });

  it('strips noisy banking prefixes while keeping merchant names intact', () => {
    expect(cleanBankDescription('POS DEBIT SQUARESPACE INC NEW YORK NY')).toBe(
      'SQUARESPACE INC NEW YORK NY',
    );
    expect(cleanBankDescription('ACH WEB GUSTO PAY 771022')).toBe('GUSTO PAY');
    expect(cleanBankDescription('SQ *Blue Bottle Coffee')).toBe('Blue Bottle Coffee');
  });

  it('processes Stripe sample: skips pending, catches invalid date warning, removes 2 duplicates', () => {
    const res = processCsvFiles(SAMPLE_PRESETS['stripe-balance'].files, BASE_OPTIONS);
    expect(res.detected.profile).toBe('stripe');
    expect(res.summary.totalInputRows).toBe(34);
    expect(res.summary.skippedRows).toBe(1); // txn_3Q9a29 pending
    expect(res.summary.warningCount).toBe(1); // txn_3Q9a31 2026-02-30
    expect(res.summary.duplicatesFound).toBe(2);
    expect(res.summary.duplicatesRemoved).toBe(2);
    expect(res.summary.validTransactions).toBe(30);
    expect(res.transactions.length).toBe(30);
  });

  it('splits processor fees accurately preserving Gross - Fee = Net math', () => {
    const withoutSplit = processCsvFiles(SAMPLE_PRESETS['paypal-activity'].files, {
      ...BASE_OPTIONS,
      splitFees: false,
    });
    const withSplit = processCsvFiles(SAMPLE_PRESETS['paypal-activity'].files, {
      ...BASE_OPTIONS,
      splitFees: true,
    });

    // PayPal sample has 6 rows: 1 pending skipped, 5 valid (3 with non-zero fees)
    expect(withoutSplit.summary.validTransactions).toBe(5);
    expect(withSplit.summary.feeRowsGenerated).toBe(3);
    expect(withSplit.summary.validTransactions).toBe(8);

    const feeTotal = withSplit.summary.totalFeesCents;
    expect(feeTotal).toBe(3655 + 2304 + 1355);
    expect(withSplit.summary.netCashFlowCents).toBe(
      withoutSplit.summary.netCashFlowCents - feeTotal,
    );
  });

  it('merges multi-file bank statements and removes cross-file overlapping duplicates', () => {
    const res = processCsvFiles(SAMPLE_PRESETS['multi-file-merge'].files, BASE_OPTIONS);
    // Oct has 3 rows, Nov has 4 rows, 2 overlap
    expect(res.summary.totalInputRows).toBe(7);
    expect(res.summary.duplicatesFound).toBe(2);
    expect(res.summary.duplicatesRemoved).toBe(2);
    expect(res.summary.validTransactions).toBe(5);
  });
});

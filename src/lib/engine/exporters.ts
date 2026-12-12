import { formatDecimal } from './amountParser';
import { serializeCsv } from './csvParser';
import { formatDate } from './dateParser';
import type { ExportFormatId, NormalizedTransaction, ProcessingResult } from './types';

export interface ExportCsvResult {
  csv: string;
  filename: string;
  totalRows: number;
  exportedRows: number;
  truncated: boolean;
}

export interface FormatSpec {
  id: ExportFormatId;
  name: string;
  shortLabel: string;
  tier: 'free' | 'pro';
  description: string;
}

export const EXPORT_FORMATS: FormatSpec[] = [
  {
    id: 'quickbooks-3col',
    name: 'QuickBooks Online (3-Col)',
    shortLabel: 'QB 3-Col',
    tier: 'free',
    description: 'Date (MM/DD/YYYY), Description, signed Amount',
  },
  {
    id: 'clean-iso',
    name: 'Clean ISO Ledger CSV',
    shortLabel: 'Clean ISO',
    tier: 'free',
    description: 'ISO Date, Payee, Description, Category, Reference, Currency, Amount',
  },
  {
    id: 'xero-bank',
    name: 'Xero Bank Statement CSV',
    shortLabel: 'Xero Bank',
    tier: 'pro',
    description: 'Exact *Date, *Amount, Payee, Description, Reference, Check Number',
  },
  {
    id: 'quickbooks-4col',
    name: 'QuickBooks Online (4-Col)',
    shortLabel: 'QB 4-Col',
    tier: 'pro',
    description: 'Date (MM/DD/YYYY), Description, Credit, Debit',
  },
  {
    id: 'wave',
    name: 'Wave Accounting CSV',
    shortLabel: 'Wave CSV',
    tier: 'pro',
    description: 'Date (YYYY-MM-DD), Description, Amount, Category',
  },
];

function buildRows(
  transactions: NormalizedTransaction[],
  format: ExportFormatId,
): { headers: string[]; rows: string[][] } {
  switch (format) {
    case 'quickbooks-3col': {
      return {
        headers: ['Date', 'Description', 'Amount'],
        rows: transactions.map((tx) => [
          formatDate(tx.isoDate, 'US'),
          tx.description,
          formatDecimal(tx.amountCents),
        ]),
      };
    }
    case 'quickbooks-4col': {
      return {
        headers: ['Date', 'Description', 'Credit', 'Debit'],
        rows: transactions.map((tx) => {
          const credit = tx.amountCents > 0 ? formatDecimal(tx.amountCents) : '';
          const debit = tx.amountCents < 0 ? formatDecimal(Math.abs(tx.amountCents)) : '';
          return [formatDate(tx.isoDate, 'US'), tx.description, credit, debit];
        }),
      };
    }
    case 'xero-bank': {
      return {
        headers: ['*Date', '*Amount', 'Payee', 'Description', 'Reference', 'Check Number'],
        rows: transactions.map((tx) => [
          formatDate(tx.isoDate, 'EU'),
          formatDecimal(tx.amountCents),
          tx.payee,
          tx.description,
          tx.reference,
          '',
        ]),
      };
    }
    case 'wave': {
      return {
        headers: ['Date', 'Description', 'Amount', 'Category'],
        rows: transactions.map((tx) => [
          tx.isoDate,
          tx.description,
          formatDecimal(tx.amountCents),
          tx.category,
        ]),
      };
    }
    case 'clean-iso': {
      return {
        headers: ['Date', 'Payee', 'Description', 'Category', 'Reference', 'Currency', 'Amount'],
        rows: transactions.map((tx) => [
          tx.isoDate,
          tx.payee,
          tx.description,
          tx.category,
          tx.reference,
          tx.currency,
          formatDecimal(tx.amountCents),
        ]),
      };
    }
  }
}

export function exportTransactions(
  result: ProcessingResult,
  format: ExportFormatId,
  options: { maxRows?: number; filePrefix?: string } = {},
): ExportCsvResult {
  const totalRows = result.transactions.length;
  const maxRows = options.maxRows;
  const slice =
    typeof maxRows === 'number' && maxRows > 0
      ? result.transactions.slice(0, maxRows)
      : result.transactions;

  const { headers, rows } = buildRows(slice, format);
  const csv = serializeCsv(headers, rows);
  const slugPrefix = options.filePrefix ?? `ledgerscrub-${result.detected.profile}-${format}`;
  const dateStamp = new Date().toISOString().slice(0, 10);

  return {
    csv,
    filename: `${slugPrefix}-${dateStamp}.csv`,
    totalRows,
    exportedRows: slice.length,
    truncated: slice.length < totalRows,
  };
}

export function exportReconciliationJson(result: ProcessingResult): string {
  const payload = {
    generatedAt: new Date().toISOString(),
    generator: 'LedgerScrub Client-Side Engine',
    detectedProfile: result.detected.label,
    summary: {
      totalInputRows: result.summary.totalInputRows,
      validTransactions: result.summary.validTransactions,
      feeRowsGenerated: result.summary.feeRowsGenerated,
      duplicatesFound: result.summary.duplicatesFound,
      duplicatesRemoved: result.summary.duplicatesRemoved,
      skippedRows: result.summary.skippedRows,
      warningCount: result.summary.warningCount,
      grossInflows: formatDecimal(result.summary.grossInflowsCents),
      totalOutflows: formatDecimal(result.summary.totalOutflowsCents),
      totalFees: formatDecimal(result.summary.totalFeesCents),
      netCashFlow: formatDecimal(result.summary.netCashFlowCents),
      currencyBreakdown: result.summary.currencyBreakdown,
      dateRange: result.summary.dateRange,
    },
    warnings: result.issues,
    transactions: result.transactions,
  };
  return JSON.stringify(payload, null, 2);
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

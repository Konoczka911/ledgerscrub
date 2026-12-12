export type CsvDelimiter = ',' | ';' | '\t' | '|';

export type SourceProfileId =
  | 'stripe'
  | 'wise'
  | 'paypal'
  | 'revolut'
  | 'mercury'
  | 'shopify'
  | 'square'
  | 'chase'
  | 'generic';

export type DateParsePreference = 'auto' | 'us' | 'eu' | 'iso';

export type ExportFormatId =
  | 'quickbooks-3col'
  | 'quickbooks-4col'
  | 'xero-bank'
  | 'wave'
  | 'clean-iso';

export interface RawCsvFile {
  id: string;
  name: string;
  content: string;
  sizeBytes: number;
}

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
  delimiter: CsvDelimiter;
}

export interface ColumnMapping {
  date: number;
  description: number;
  payee: number;
  amount: number;
  debit: number;
  credit: number;
  fee: number;
  reference: number;
  currency: number;
  status: number;
}

export interface DetectionResult {
  profile: SourceProfileId;
  label: string;
  confidence: 'high' | 'medium' | 'low';
  recommendedDatePreference: DateParsePreference;
  mapping: ColumnMapping;
}

export interface CategorizationRule {
  id: string;
  pattern: string;
  category: string;
  matchType: 'contains' | 'regex';
}

export interface TransformOptions {
  datePreference: DateParsePreference;
  invertSigns: boolean;
  cleanBankNoise: boolean;
  deduplicate: boolean;
  skipPending: boolean;
  splitFees: boolean;
  autoCategorize: boolean;
  sortOrder: 'desc' | 'asc';
  rules: CategorizationRule[];
}

export interface NormalizedTransaction {
  id: string;
  sourceFile: string;
  sourceRow: number;
  isoDate: string;
  payee: string;
  description: string;
  originalDescription: string;
  category: string;
  reference: string;
  currency: string;
  amount: number;
  amountCents: number;
  feeCents: number;
  isFeeSplit: boolean;
  isDuplicate: boolean;
  fingerprint: string;
}

export interface RowIssue {
  sourceFile: string;
  sourceRow: number;
  reason: string;
  rawSnippet: string;
}

export interface ReconciliationSummary {
  totalInputRows: number;
  validTransactions: number;
  feeRowsGenerated: number;
  duplicatesFound: number;
  duplicatesRemoved: number;
  skippedRows: number;
  warningCount: number;
  grossInflowsCents: number;
  totalOutflowsCents: number;
  totalFeesCents: number;
  netCashFlowCents: number;
  currencyBreakdown: Record<string, number>;
  dateRange: {
    start: string | null;
    end: string | null;
  };
}

export interface ProcessingResult {
  transactions: NormalizedTransaction[];
  allAnnotatedTransactions: NormalizedTransaction[];
  issues: RowIssue[];
  detected: DetectionResult;
  headers: string[];
  summary: ReconciliationSummary;
}

export interface SavedPreset {
  id: string;
  name: string;
  createdAt: string;
  format: ExportFormatId;
  options: TransformOptions;
  mappingOverride: Partial<ColumnMapping>;
}

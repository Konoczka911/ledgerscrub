import { parseFlexibleAmount, resolveRowAmount, toCents } from './amountParser';
import { detectSourceProfile } from './columnDetector';
import { parseCsv } from './csvParser';
import { inferDatePreference, parseFlexibleDate } from './dateParser';
import type {
  CategorizationRule,
  ColumnMapping,
  NormalizedTransaction,
  ProcessingResult,
  RawCsvFile,
  ReconciliationSummary,
  RowIssue,
  TransformOptions,
} from './types';

const SKIPPABLE_STATUSES = new Set([
  'pending',
  'failed',
  'cancelled',
  'canceled',
  'declined',
  'void',
  'reversed',
  'expired',
]);

const NOISE_PREFIXES: RegExp[] = [
  /^(?:POS\s+DEBIT|DEBIT\s+CARD\s+PURCHASE|PURCHASE\s+AUTHORIZED\s+ON\s+\d{2}\/\d{2})\s+/i,
  /^(?:ACH\s+WEB(?:-RECURRING)?|ACH\s+DEBIT|ACH\s+CREDIT|ONLINE\s+TRANSFER)\s+/i,
  /^(?:CARD\s+\d{4}\*?)\s*/i,
  /^(?:CHECKCARD\s+\d{4})\s+/i,
  /^(?:SQ\s*\*|TST\*\s*|SP\s+|PP\*\s*|PAYPAL\s*\*)/i,
];

export function cleanBankDescription(rawDescription: string): string {
  let cleaned = rawDescription.replace(/\s+/g, ' ').trim();
  for (const regex of NOISE_PREFIXES) {
    cleaned = cleaned.replace(regex, '').trim();
  }
  cleaned = cleaned.replace(/\s+#?\d{6,}$/, '').trim();
  return cleaned || rawDescription.trim();
}

export function categorizeTransaction(
  description: string,
  payee: string,
  amount: number,
  rules: CategorizationRule[],
): string {
  const haystack = `${payee} ${description}`.trim();

  for (const rule of rules) {
    const pattern = rule.pattern.trim();
    if (!pattern) continue;

    if (rule.matchType === 'regex') {
      try {
        const regex = new RegExp(pattern, 'i');
        if (regex.test(haystack)) {
          return rule.category;
        }
      } catch {
        // Ignore invalid user regex safely
      }
    } else if (haystack.toLowerCase().includes(pattern.toLowerCase())) {
      return rule.category;
    }
  }

  return amount >= 0 ? 'Uncategorized Income' : 'Uncategorized Expense';
}

export function computeFingerprint(
  isoDate: string,
  amountCents: number,
  description: string,
  reference: string,
): string {
  const normDesc = description.toLowerCase().replace(/\s+/g, ' ').trim();
  const normRef = reference.toLowerCase().replace(/\s+/g, ' ').trim();
  return `${isoDate}|${amountCents}|${normDesc}|${normRef}`;
}

export function processCsvFiles(
  files: RawCsvFile[],
  options: TransformOptions,
  mappingOverride: Partial<ColumnMapping> = {},
): ProcessingResult {
  if (files.length === 0) {
    return {
      transactions: [],
      allAnnotatedTransactions: [],
      issues: [],
      detected: detectSourceProfile([]),
      headers: [],
      summary: {
        totalInputRows: 0,
        validTransactions: 0,
        feeRowsGenerated: 0,
        duplicatesFound: 0,
        duplicatesRemoved: 0,
        skippedRows: 0,
        warningCount: 0,
        grossInflowsCents: 0,
        totalOutflowsCents: 0,
        totalFeesCents: 0,
        netCashFlowCents: 0,
        currencyBreakdown: {},
        dateRange: { start: null, end: null },
      },
    };
  }

  const parsedFiles = files.map((file) => ({
    file,
    parsed: parseCsv(file.content),
  }));

  const primaryHeaders = parsedFiles[0]?.parsed.headers ?? [];
  const detected = detectSourceProfile(primaryHeaders);
  const mapping: ColumnMapping = {
    ...detected.mapping,
    ...mappingOverride,
  };

  // Infer unambiguous date format across sample rows if preference is 'auto'
  const dateSamples: string[] = [];
  if (mapping.date >= 0) {
    for (const { parsed } of parsedFiles) {
      for (const row of parsed.rows.slice(0, 40)) {
        if (row[mapping.date]) dateSamples.push(row[mapping.date]);
      }
    }
  }

  const effectiveDatePreference =
    options.datePreference === 'auto'
      ? dateSamples.length > 0
        ? inferDatePreference(dateSamples)
        : detected.recommendedDatePreference
      : options.datePreference;

  const issues: RowIssue[] = [];
  const allAnnotatedTransactions: NormalizedTransaction[] = [];
  const seenFingerprints = new Set<string>();

  let totalInputRows = 0;
  let skippedRows = 0;
  let duplicatesFound = 0;
  let duplicatesRemoved = 0;
  let feeRowsGenerated = 0;

  for (const { file, parsed } of parsedFiles) {
    // Re-detect per file if header count/order differs, while preserving explicit overrides
    const fileDetected = detectSourceProfile(parsed.headers);
    const fileMapping: ColumnMapping = {
      ...fileDetected.mapping,
      ...mappingOverride,
    };

    for (let idx = 0; idx < parsed.rows.length; idx += 1) {
      const row = parsed.rows[idx];
      const sourceRow = idx + 2; // 1-based line number including header
      totalInputRows += 1;

      if (options.skipPending && fileMapping.status >= 0) {
        const statusVal = (row[fileMapping.status] ?? '').trim().toLowerCase();
        if (SKIPPABLE_STATUSES.has(statusVal)) {
          skippedRows += 1;
          continue;
        }
      }

      const rawDate = fileMapping.date >= 0 ? (row[fileMapping.date] ?? '').trim() : '';
      const isoDate = parseFlexibleDate(rawDate, effectiveDatePreference);
      if (!isoDate) {
        issues.push({
          sourceFile: file.name,
          sourceRow,
          reason: rawDate ? `Invalid or unrecognized date "${rawDate}"` : 'Missing date value',
          rawSnippet: row.slice(0, 4).join(' | '),
        });
        continue;
      }

      const amountRes = resolveRowAmount(row, fileMapping, options.invertSigns);
      if (amountRes.amount === null) {
        issues.push({
          sourceFile: file.name,
          sourceRow,
          reason: amountRes.warning ?? 'Invalid transaction amount',
          rawSnippet: row.slice(0, 4).join(' | '),
        });
        continue;
      }

      const amountCents = toCents(amountRes.amount);

      const rawDesc =
        fileMapping.description >= 0 ? (row[fileMapping.description] ?? '').trim() : '';
      const rawPayee = fileMapping.payee >= 0 ? (row[fileMapping.payee] ?? '').trim() : '';
      const fallbackDesc = rawDesc || rawPayee || 'Transaction';
      const cleanedDesc = options.cleanBankNoise
        ? cleanBankDescription(fallbackDesc)
        : fallbackDesc;
      const payee = rawPayee || cleanedDesc;

      const reference =
        fileMapping.reference >= 0 ? (row[fileMapping.reference] ?? '').trim() : '';
      const currency =
        (fileMapping.currency >= 0 ? (row[fileMapping.currency] ?? '').trim() : '') || 'USD';

      let feeCents = 0;
      if (fileMapping.fee >= 0) {
        const rawFee = (row[fileMapping.fee] ?? '').trim();
        if (rawFee) {
          const parsedFee = parseFlexibleAmount(rawFee);
          if (parsedFee !== null && parsedFee !== 0) {
            feeCents = Math.abs(toCents(parsedFee));
          }
        }
      }

      const fingerprint = computeFingerprint(isoDate, amountCents, cleanedDesc, reference);
      const isDuplicate = seenFingerprints.has(fingerprint);
      if (isDuplicate) {
        duplicatesFound += 1;
      } else {
        seenFingerprints.add(fingerprint);
      }

      const category = options.autoCategorize
        ? categorizeTransaction(cleanedDesc, payee, amountRes.amount, options.rules)
        : amountCents >= 0
          ? 'Income'
          : 'Expense';

      const mainTx: NormalizedTransaction = {
        id: `${file.id}-${sourceRow}`,
        sourceFile: file.name,
        sourceRow,
        isoDate,
        payee,
        description: cleanedDesc,
        originalDescription: fallbackDesc,
        category,
        reference,
        currency: currency.toUpperCase(),
        amount: amountRes.amount,
        amountCents,
        feeCents,
        isFeeSplit: false,
        isDuplicate,
        fingerprint,
      };

      allAnnotatedTransactions.push(mainTx);

      if (options.splitFees && feeCents > 0 && !(isDuplicate && options.deduplicate)) {
        const feeAmountCents = -feeCents;
        const feeTx: NormalizedTransaction = {
          id: `${file.id}-${sourceRow}-fee`,
          sourceFile: file.name,
          sourceRow,
          isoDate,
          payee: detected.label,
          description: `${detected.label} Processing Fee — ${cleanedDesc}`,
          originalDescription: `Processing fee for ${fallbackDesc}`,
          category: 'Merchant Processing Fees',
          reference: reference ? `${reference}-FEE` : '',
          currency: currency.toUpperCase(),
          amount: Number((feeAmountCents / 100).toFixed(2)),
          amountCents: feeAmountCents,
          feeCents: 0,
          isFeeSplit: true,
          isDuplicate: false,
          fingerprint: `${fingerprint}|fee`,
        };
        allAnnotatedTransactions.push(feeTx);
        feeRowsGenerated += 1;
      }
    }
  }

  const sortSign = options.sortOrder === 'asc' ? 1 : -1;
  allAnnotatedTransactions.sort((a, b) => {
    if (a.isoDate !== b.isoDate) {
      return a.isoDate < b.isoDate ? -1 * sortSign : 1 * sortSign;
    }
    if (a.sourceRow !== b.sourceRow) {
      return a.sourceRow - b.sourceRow;
    }
    return a.isFeeSplit === b.isFeeSplit ? 0 : a.isFeeSplit ? 1 : -1;
  });

  const transactions = allAnnotatedTransactions.filter((tx) => {
    if (options.deduplicate && tx.isDuplicate) {
      duplicatesRemoved += 1;
      return false;
    }
    return true;
  });

  let grossInflowsCents = 0;
  let totalOutflowsCents = 0;
  let totalFeesCents = 0;
  const currencyBreakdown: Record<string, number> = {};
  let minDate: string | null = null;
  let maxDate: string | null = null;

  for (const tx of transactions) {
    if (tx.amountCents >= 0) {
      grossInflowsCents += tx.amountCents;
    } else {
      totalOutflowsCents += Math.abs(tx.amountCents);
    }

    if (tx.isFeeSplit) {
      totalFeesCents += Math.abs(tx.amountCents);
    } else if (!options.splitFees) {
      totalFeesCents += tx.feeCents;
    }

    currencyBreakdown[tx.currency] = (currencyBreakdown[tx.currency] ?? 0) + 1;

    if (!minDate || tx.isoDate < minDate) minDate = tx.isoDate;
    if (!maxDate || tx.isoDate > maxDate) maxDate = tx.isoDate;
  }

  const summary: ReconciliationSummary = {
    totalInputRows,
    validTransactions: transactions.length,
    feeRowsGenerated,
    duplicatesFound,
    duplicatesRemoved,
    skippedRows,
    warningCount: issues.length,
    grossInflowsCents,
    totalOutflowsCents,
    totalFeesCents,
    netCashFlowCents: grossInflowsCents - totalOutflowsCents,
    currencyBreakdown,
    dateRange: { start: minDate, end: maxDate },
  };

  return {
    transactions,
    allAnnotatedTransactions,
    issues,
    detected: {
      ...detected,
      mapping,
      recommendedDatePreference: effectiveDatePreference,
    },
    headers: primaryHeaders,
    summary,
  };
}

import type { CsvDelimiter, ParsedCsv } from './types';

const CANDIDATE_DELIMITERS: CsvDelimiter[] = [',', ';', '\t', '|'];

export function stripBom(text: string): string {
  if (text.charCodeAt(0) === 0xfeff) {
    return text.slice(1);
  }
  return text;
}

function countDelimiterOutsideQuotes(line: string, delimiter: CsvDelimiter): number {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes && ch === delimiter) {
      count += 1;
    }
  }
  return count;
}

export function detectDelimiter(text: string): CsvDelimiter {
  const clean = stripBom(text);
  const lines = clean
    .split(/\r\n|\n|\r/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 8);

  if (lines.length === 0) {
    return ',';
  }

  let bestDelimiter: CsvDelimiter = ',';
  let bestScore = -1;

  for (const delimiter of CANDIDATE_DELIMITERS) {
    const counts = lines.map((line) => countDelimiterOutsideQuotes(line, delimiter));
    const headerCount = counts[0] ?? 0;
    if (headerCount === 0) continue;

    let consistentLines = 0;
    for (const c of counts) {
      if (c === headerCount) consistentLines += 1;
    }
    const score = consistentLines * 100 + headerCount;
    if (score > bestScore) {
      bestScore = score;
      bestDelimiter = delimiter;
    }
  }

  return bestDelimiter;
}

export function parseCsv(rawText: string, explicitDelimiter?: CsvDelimiter): ParsedCsv {
  const text = stripBom(rawText);
  const delimiter = explicitDelimiter ?? detectDelimiter(text);

  const records: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') {
        i += 1;
      }
      currentRow.push(currentField);
      if (currentRow.some((cell) => cell.trim() !== '')) {
        records.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((cell) => cell.trim() !== '')) {
      records.push(currentRow);
    }
  }

  if (records.length === 0) {
    return { headers: [], rows: [], delimiter };
  }

  const headers = records[0].map((header) => header.trim());
  const rows = records.slice(1).map((row) => {
    if (row.length < headers.length) {
      return [...row, ...Array<string>(headers.length - row.length).fill('')];
    }
    return row;
  });

  return { headers, rows, delimiter };
}

const NUMERIC_PATTERN = /^-?\d+(\.\d+)?$/;

export function sanitizeFormulaCell(value: string): string {
  if (!value) return '';
  if (NUMERIC_PATTERN.test(value.trim())) {
    return value;
  }
  const firstChar = value[0];
  if (
    firstChar === '=' ||
    firstChar === '+' ||
    firstChar === '-' ||
    firstChar === '@' ||
    firstChar === '\t' ||
    firstChar === '\r'
  ) {
    return `'${value}`;
  }
  return value;
}

export function escapeCsvCell(value: string, sanitizeFormulas = true): string {
  const safe = sanitizeFormulas ? sanitizeFormulaCell(value) : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replaceAll('"', '""')}"`;
  }
  return safe;
}

export function serializeCsv(
  headers: string[],
  rows: string[][],
  options: { sanitizeFormulas?: boolean } = {},
): string {
  const sanitize = options.sanitizeFormulas ?? true;
  const headerLine = headers.map((cell) => escapeCsvCell(cell, false)).join(',');
  const dataLines = rows.map((row) => row.map((cell) => escapeCsvCell(cell, sanitize)).join(','));
  return [headerLine, ...dataLines].join('\n');
}

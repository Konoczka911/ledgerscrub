import { describe, expect, it } from 'vitest';
import {
  detectDelimiter,
  parseCsv,
  sanitizeFormulaCell,
  serializeCsv,
  stripBom,
} from '../../src/lib/engine/csvParser';

describe('csvParser', () => {
  it('strips UTF-8 BOM cleanly', () => {
    expect(stripBom('\uFEFFDate,Amount\n2026-11-01,100')).toBe('Date,Amount\n2026-11-01,100');
  });

  it('auto-detects comma, semicolon, tab, and pipe delimiters', () => {
    expect(detectDelimiter('Date,Description,Amount\n2026-01-01,Coffee,-4.50')).toBe(',');
    expect(detectDelimiter('Datum;Beschreibung;Betrag\n15.11.2026;Hetzner;-49,90')).toBe(';');
    expect(detectDelimiter('Date\tDescription\tAmount\n2026-01-01\tAWS\t-12.00')).toBe('\t');
    expect(detectDelimiter('Date|Description|Amount\n2026-01-01|Stripe|100.00')).toBe('|');
  });

  it('handles RFC 4180 quotes, escaped quotes, embedded commas, and newlines', () => {
    const csv = [
      'Date,"Description, Full",Amount',
      '2026-11-01,"Acme ""North"" Inc, Suite 4",1200.00',
      '2026-11-02,"Line 1\nLine 2",-45.50',
      '',
    ].join('\r\n');

    const parsed = parseCsv(csv);
    expect(parsed.headers).toEqual(['Date', 'Description, Full', 'Amount']);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]).toEqual(['2026-11-01', 'Acme "North" Inc, Suite 4', '1200.00']);
    expect(parsed.rows[1]).toEqual(['2026-11-02', 'Line 1\nLine 2', '-45.50']);
  });

  it('protects against formula injection without breaking negative decimals', () => {
    expect(sanitizeFormulaCell('=CMD("calc")')).toBe("'=CMD(\"calc\")");
    expect(sanitizeFormulaCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(sanitizeFormulaCell('@evil')).toBe("'@evil");
    expect(sanitizeFormulaCell('-45.00')).toBe('-45.00');
    expect(sanitizeFormulaCell('-1234')).toBe('-1234');
  });

  it('round-trips serialized CSV cleanly', () => {
    const headers = ['Date', 'Description', 'Amount'];
    const rows = [
      ['11/01/2026', 'Northwind, LLC', '299.00'],
      ['11/02/2026', 'SaaS "Pro" Plan', '-49.00'],
    ];
    const csv = serializeCsv(headers, rows);
    const reparsed = parseCsv(csv, ',');
    expect(reparsed.headers).toEqual(headers);
    expect(reparsed.rows).toEqual(rows);
  });
});

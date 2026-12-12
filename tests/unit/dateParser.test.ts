import { describe, expect, it } from 'vitest';
import {
  formatDate,
  inferDatePreference,
  parseFlexibleDate,
} from '../../src/lib/engine/dateParser';

describe('dateParser', () => {
  it('parses ISO dates and timestamps', () => {
    expect(parseFlexibleDate('2026-11-04')).toBe('2026-11-04');
    expect(parseFlexibleDate('2026-11-04 16:40:00')).toBe('2026-11-04');
    expect(parseFlexibleDate('2026-11-04T09:15:30Z')).toBe('2026-11-04');
  });

  it('parses US and EU numeric dates according to preference and unambiguous bounds', () => {
    expect(parseFlexibleDate('11/25/2026', 'auto')).toBe('2026-11-25');
    expect(parseFlexibleDate('25/11/2026', 'auto')).toBe('2026-11-25');
    expect(parseFlexibleDate('04/05/2026', 'us')).toBe('2026-04-05');
    expect(parseFlexibleDate('04/05/2026', 'eu')).toBe('2026-05-04');
    expect(parseFlexibleDate('15.11.2026', 'auto')).toBe('2026-11-15');
    expect(parseFlexibleDate('04.05.26', 'auto')).toBe('2026-05-04');
  });

  it('parses named month formats', () => {
    expect(parseFlexibleDate('Dec 12, 2026')).toBe('2026-12-12');
    expect(parseFlexibleDate('12 Dec 2026')).toBe('2026-12-12');
    expect(parseFlexibleDate('December 5, 2026')).toBe('2026-12-05');
    expect(parseFlexibleDate('12-Nov-2026')).toBe('2026-11-12');
  });

  it('rejects impossible calendar dates', () => {
    expect(parseFlexibleDate('2026-02-30')).toBeNull();
    expect(parseFlexibleDate('2024-02-29')).toBe('2024-02-29'); // leap year
    expect(parseFlexibleDate('2026-02-29')).toBeNull(); // non-leap year
    expect(parseFlexibleDate('13/45/2026')).toBeNull();
    expect(parseFlexibleDate('not-a-date')).toBeNull();
  });

  it('infers dataset date preference from unambiguous rows', () => {
    expect(inferDatePreference(['01/11/2026', '15/11/2026', '22/11/2026'])).toBe('eu');
    expect(inferDatePreference(['11/01/2026', '11/15/2026', '11/22/2026'])).toBe('us');
    expect(inferDatePreference(['2026-11-01', '2026-11-02'])).toBe('iso');
  });

  it('formats ISO dates to US, EU, and ISO outputs', () => {
    expect(formatDate('2026-11-05', 'US')).toBe('11/05/2026');
    expect(formatDate('2026-11-05', 'EU')).toBe('05/11/2026');
    expect(formatDate('2026-11-05', 'ISO')).toBe('2026-11-05');
  });
});

import { describe, expect, it } from 'vitest';
import {
  FREE_ROW_LIMIT,
  canUseFeature,
  getEntitlementState,
  isProFormat,
  setDemoProMode,
  verifyLicenseKey,
} from '../../src/lib/entitlements';

describe('entitlements', () => {
  it('defaults to Free plan with 25-row limit and blocks Pro features', () => {
    const freeState = setDemoProMode(false);
    expect(freeState.plan).toBe('free');
    expect(freeState.demoProEnabled).toBe(false);
    expect(FREE_ROW_LIMIT).toBe(25);
    expect(canUseFeature(freeState, 'unlimited_rows')).toBe(false);
    expect(canUseFeature(freeState, 'pro_formats')).toBe(false);
    expect(canUseFeature(freeState, 'fee_splitting')).toBe(false);
    expect(canUseFeature(freeState, 'batch_merge')).toBe(false);
  });

  it('unlocks all Pro features when Demo Pro Mode is activated', () => {
    const proState = setDemoProMode(true);
    expect(proState.plan).toBe('pro');
    expect(proState.source).toBe('demo');
    expect(getEntitlementState().plan).toBe('pro');
    expect(canUseFeature(proState, 'unlimited_rows')).toBe(true);
    expect(canUseFeature(proState, 'pro_formats')).toBe(true);
    expect(canUseFeature(proState, 'fee_splitting')).toBe(true);
    expect(canUseFeature(proState, 'batch_merge')).toBe(true);
    expect(canUseFeature(proState, 'saved_presets')).toBe(true);
    expect(canUseFeature(proState, 'audit_json')).toBe(true);

    // Cleanly toggle back to Free
    const reset = setDemoProMode(false);
    expect(reset.plan).toBe('free');
  });

  it('identifies Pro-only export formats accurately', () => {
    expect(isProFormat('quickbooks-3col')).toBe(false);
    expect(isProFormat('clean-iso')).toBe(false);
    expect(isProFormat('xero-bank')).toBe(true);
    expect(isProFormat('quickbooks-4col')).toBe(true);
    expect(isProFormat('wave')).toBe(true);
  });

  it('handles deferred license verification gracefully', async () => {
    const emptyRes = await verifyLicenseKey('');
    expect(emptyRes.valid).toBe(false);
    const deferredRes = await verifyLicenseKey('TEST-KEY-123');
    expect(deferredRes.valid).toBe(false);
    expect(deferredRes.reason).toContain('Demo Pro Mode');
  });
});

import type { ExportFormatId } from './engine/types';

export const FREE_ROW_LIMIT = 25;

export const PRO_PRICE_LABEL = '$19 one-time';

export type ProFeature =
  | 'unlimited_rows'
  | 'batch_merge'
  | 'pro_formats'
  | 'fee_splitting'
  | 'auto_categorize'
  | 'saved_presets'
  | 'audit_json';

export interface EntitlementState {
  plan: 'free' | 'pro';
  source: 'default' | 'demo' | 'license';
  demoProEnabled: boolean;
  activatedAt?: string;
}

const ENTITLEMENT_STORAGE_KEY = 'ledgerscrub.entitlement.v1';

const PRO_FORMATS = new Set<ExportFormatId>(['xero-bank', 'quickbooks-4col', 'wave']);

// In-memory fallback when running outside a browser (e.g., Node Vitest)
let memoryFallback: EntitlementState = {
  plan: 'free',
  source: 'default',
  demoProEnabled: false,
};

function readStorage(): EntitlementState | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(ENTITLEMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EntitlementState>;
    if (parsed.demoProEnabled === true || parsed.plan === 'pro') {
      return {
        plan: 'pro',
        source: parsed.source === 'license' ? 'license' : 'demo',
        demoProEnabled: Boolean(parsed.demoProEnabled ?? true),
        activatedAt: parsed.activatedAt,
      };
    }
    return {
      plan: 'free',
      source: 'default',
      demoProEnabled: false,
    };
  } catch {
    return null;
  }
}

function writeStorage(state: EntitlementState): void {
  memoryFallback = state;
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(ENTITLEMENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures cleanly
  }
}

export function getEntitlementState(): EntitlementState {
  return readStorage() ?? memoryFallback;
}

export function setDemoProMode(enabled: boolean): EntitlementState {
  const next: EntitlementState = enabled
    ? {
        plan: 'pro',
        source: 'demo',
        demoProEnabled: true,
        activatedAt: new Date().toISOString(),
      }
    : {
        plan: 'free',
        source: 'default',
        demoProEnabled: false,
      };
  writeStorage(next);
  return next;
}

export function canUseFeature(state: EntitlementState, feature: ProFeature): boolean {
  if (state.plan === 'pro') {
    return true;
  }
  // Free users do not have access to any ProFeature
  void feature;
  return false;
}

export function isProFormat(format: ExportFormatId): boolean {
  return PRO_FORMATS.has(format);
}

// ADAPTER HOOK: Lemon Squeezy / Paddle / Stripe
// Replace this URL builder with your hosted checkout URL or create-checkout endpoint.
export function getCheckoutUrl(redirectUrl?: string): string | null {
  const baseCheckoutUrl: string = ''; // e.g., import.meta.env.VITE_CHECKOUT_URL ?? ''
  if (!baseCheckoutUrl) {
    return null;
  }
  if (!redirectUrl) {
    return baseCheckoutUrl;
  }
  const separator = baseCheckoutUrl.includes('?') ? '&' : '?';
  return `${baseCheckoutUrl}${separator}checkout[custom][redirect]=${encodeURIComponent(redirectUrl)}`;
}

// ADAPTER HOOK: Lemon Squeezy / Paddle / Stripe
// Connect this function to a serverless license verification endpoint (Cloudflare Worker / Vercel Function).
export async function verifyLicenseKey(
  licenseKey: string,
): Promise<{ valid: boolean; reason?: string; state?: EntitlementState }> {
  const trimmed = licenseKey.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Enter a license key to verify.' };
  }
  return {
    valid: false,
    reason:
      'Live billing is deferred in this local MVP build. Enable Demo Pro Mode below to test all Pro features.',
  };
}

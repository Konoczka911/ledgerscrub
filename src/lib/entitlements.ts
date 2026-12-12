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

export interface LicenseVerifyConfig {
  lemonValidation?: boolean;
  verifyUrl?: string;
  fetchImpl?: typeof fetch;
}

const ENTITLEMENT_STORAGE_KEY = 'ledgerscrub.entitlement.v1';
const LEMON_VALIDATE_ENDPOINT = 'https://api.lemonsqueezy.com/v1/licenses/validate';

const PRO_FORMATS = new Set<ExportFormatId>(['xero-bank', 'quickbooks-4col', 'wave']);

// In-memory fallback when running outside a browser (e.g., Node Vitest)
let memoryFallback: EntitlementState = {
  plan: 'free',
  source: 'default',
  demoProEnabled: false,
};

function getEnvString(key: string): string {
  try {
    const env = (import.meta as { env?: Record<string, string | boolean | undefined> }).env;
    const value = env?.[key];
    return typeof value === 'string' ? value.trim() : '';
  } catch {
    return '';
  }
}

function isDevEnvironment(): boolean {
  try {
    const env = (import.meta as { env?: Record<string, string | boolean | undefined> }).env;
    return env?.DEV === true;
  } catch {
    return false;
  }
}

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
        demoProEnabled: parsed.source === 'license' ? false : Boolean(parsed.demoProEnabled ?? true),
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

export function activateLicenseState(licenseKey: string): EntitlementState {
  void licenseKey;
  const next: EntitlementState = {
    plan: 'pro',
    source: 'license',
    demoProEnabled: false,
    activatedAt: new Date().toISOString(),
  };
  writeStorage(next);
  return next;
}

export function isDemoProAvailable(checkoutUrlOverride?: string): boolean {
  const checkoutUrl = checkoutUrlOverride ?? getEnvString('VITE_CHECKOUT_URL');
  if (!checkoutUrl) {
    return true;
  }
  if (isDevEnvironment()) {
    return true;
  }
  if (getEntitlementState().demoProEnabled) {
    return true;
  }
  if (typeof window !== 'undefined' && window.location.search.includes('demo=1')) {
    return true;
  }
  return false;
}

export function canUseFeature(state: EntitlementState, feature: ProFeature): boolean {
  if (state.plan === 'pro') {
    return true;
  }
  void feature;
  return false;
}

export function isProFormat(format: ExportFormatId): boolean {
  return PRO_FORMATS.has(format);
}

// ADAPTER HOOK: Lemon Squeezy / Paddle / Stripe
// Set VITE_CHECKOUT_URL in your hosting environment (Cloudflare Pages / Vercel) to enable live checkout.
export function getCheckoutUrl(redirectUrl?: string, checkoutUrlOverride?: string): string | null {
  const baseCheckoutUrl = checkoutUrlOverride ?? getEnvString('VITE_CHECKOUT_URL');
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
// Set VITE_LEMON_LICENSE_VALIDATION=true for browser-direct Lemon Squeezy validation,
// or set VITE_LICENSE_VERIFY_URL to your custom Cloudflare Worker / Vercel Function.
export async function verifyLicenseKey(
  licenseKey: string,
  config: LicenseVerifyConfig = {},
): Promise<{ valid: boolean; reason?: string; state?: EntitlementState }> {
  const trimmed = licenseKey.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Enter a license key to verify.' };
  }

  const useLemon = config.lemonValidation ?? getEnvString('VITE_LEMON_LICENSE_VALIDATION') === 'true';
  const customVerifyUrl = config.verifyUrl ?? getEnvString('VITE_LICENSE_VERIFY_URL');
  const fetchFn = config.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : undefined);

  if (!useLemon && !customVerifyUrl) {
    return {
      valid: false,
      reason:
        'Live billing is deferred in this local MVP build. Enable Demo Pro Mode below to test all Pro features.',
    };
  }

  if (!fetchFn) {
    return { valid: false, reason: 'Network fetch is unavailable in this environment.' };
  }

  try {
    if (customVerifyUrl) {
      const response = await fetchFn(customVerifyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: trimmed }),
      });
      const payload = (await response.json()) as { valid?: boolean; error?: string };
      if (response.ok && payload.valid === true) {
        const state = activateLicenseState(trimmed);
        return { valid: true, reason: 'License key activated! Pro features unlocked.', state };
      }
      return { valid: false, reason: payload.error || 'Invalid or expired license key.' };
    }

    const body = new URLSearchParams({ license_key: trimmed });
    const response = await fetchFn(LEMON_VALIDATE_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    const payload = (await response.json()) as { valid?: boolean; error?: string };
    if (response.ok && payload.valid === true) {
      const state = activateLicenseState(trimmed);
      return { valid: true, reason: 'License key activated! Pro features unlocked.', state };
    }
    return { valid: false, reason: payload.error || 'Invalid or expired license key.' };
  } catch {
    return {
      valid: false,
      reason: 'Could not reach license server. Please check your connection and try again.',
    };
  }
}

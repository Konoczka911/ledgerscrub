import fs from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

interface PageErrors {
  consoleErrors: string[];
  pageErrors: string[];
  failedResponses: string[];
}

function attachErrorWatchers(page: Page): PageErrors {
  const errors: PageErrors = {
    consoleErrors: [],
    pageErrors: [],
    failedResponses: [],
  };

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    errors.pageErrors.push(err.message);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      errors.failedResponses.push(`${res.status()} ${res.url()}`);
    }
  });
  page.on('requestfailed', (req) => {
    errors.failedResponses.push(`FAILED ${req.url()}: ${req.failure()?.errorText ?? 'unknown'}`);
  });

  return errors;
}

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

test.describe('LedgerScrub E2E Suite', () => {
  test('full Free -> Export -> Pro Gate -> Demo Pro -> Xero Export journey', async ({ page }) => {
    const errors = attachErrorWatchers(page);

    await page.goto('/');
    await assertNoHorizontalOverflow(page);

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Clean Messy Bank & Stripe CSVs',
    );
    await expect(page.getByTestId('load-example-btn')).toBeVisible();

    // Load 34-row Stripe sample -> 30 clean rows, 2 duplicates caught
    await page.getByTestId('load-example-btn').click();
    await expect(page.getByTestId('detected-profile-badge')).toContainText('Stripe');
    await expect(page.getByTestId('kpi-valid-count')).toHaveText('30');
    await expect(page.getByTestId('kpi-duplicates-count')).toHaveText('2');
    await expect(page.getByTestId('free-limit-banner')).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // Free live search filtering
    const searchInput = page.getByTestId('tx-search-input');
    await searchInput.fill('Northwind');
    await expect(page.getByTestId('tx-search-count')).toContainText('1 matching rows');
    await page.getByRole('button', { name: 'Clear search filter' }).click();

    // Free CSV Output tab shows exact QuickBooks 3-Col headers and 25-row notice
    await page.getByTestId('tab-csv-output').click();
    await expect(page.getByTestId('csv-output-preview')).toContainText('Date,Description,Amount');
    await page.getByTestId('tab-all').click();

    // Free download should export exact QuickBooks 3-Col CSV capped at 25 data rows (26 lines)
    const freeDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('download-csv-btn').click();
    const freeDownload = await freeDownloadPromise;
    const freePath = await freeDownload.path();
    expect(freePath).toBeTruthy();
    const freeContent = await fs.readFile(freePath!, 'utf-8');
    const freeLines = freeContent.trim().split('\n');
    expect(freeLines[0]).toBe('Date,Description,Amount');
    expect(freeLines).toHaveLength(26);

    // Clicking locked Pro format opens Upgrade Modal; verify Escape closes it cleanly
    await page.getByTestId('format-btn-xero-bank').click();
    await expect(page.getByTestId('demo-pro-toggle')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('demo-pro-toggle')).toHaveCount(0);

    // Re-open Upgrade Modal and activate Demo Pro
    await page.getByTestId('format-btn-xero-bank').click();
    const demoToggle = page.getByTestId('demo-pro-toggle');
    await expect(demoToggle).toBeVisible();
    await demoToggle.click();
    await expect(demoToggle).toContainText('Demo Pro Active');

    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByTestId('header-plan-btn')).toContainText('Demo Pro Active');
    await expect(page.getByTestId('free-limit-banner')).toHaveCount(0);

    // Unlock Xero format and enable fee splitting
    await page.getByTestId('format-btn-xero-bank').click();
    await page.getByTestId('toggle-splitFees').click();
    await expect(page.getByTestId('kpi-valid-count')).toHaveText('58');

    await page.getByTestId('tab-csv-output').click();
    await expect(page.getByTestId('csv-output-preview')).toContainText(
      '*Date,*Amount,Payee,Description,Reference,Check Number',
    );
    await page.getByTestId('tab-all').click();

    const proDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('download-csv-btn').click();
    const proDownload = await proDownloadPromise;
    const proPath = await proDownload.path();
    const proContent = await fs.readFile(proPath!, 'utf-8');
    const proLines = proContent.trim().split('\n');
    expect(proLines[0]).toBe('*Date,*Amount,Payee,Description,Reference,Check Number');
    expect(proLines).toHaveLength(59); // header + 58 rows

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
    expect(errors.failedResponses).toEqual([]);
  });

  test('programmatic SEO converter pages have unique metadata, JSON-LD, working presets, and zero overflow', async ({
    page,
  }) => {
    const errors = attachErrorWatchers(page);
    const routes = [
      {
        path: '/converters/stripe-to-quickbooks',
        expectedTitlePart: 'Stripe CSV to QuickBooks',
        expectedCount: '30',
      },
      {
        path: '/converters/wise-to-xero',
        expectedTitlePart: 'Wise CSV to Xero',
        expectedCount: '8',
      },
      {
        path: '/converters/european-csv-decimal-converter',
        expectedTitlePart: 'European Semicolon',
        expectedCount: '5',
      },
      {
        path: '/converters/merge-bank-csv-statements',
        expectedTitlePart: 'Merge Multiple Bank CSV Statements',
        expectedCount: '5',
      },
    ];

    const seenTitles = new Set<string>();

    for (const route of routes) {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await assertNoHorizontalOverflow(page);

      const title = await page.title();
      expect(title).toContain(route.expectedTitlePart);
      seenTitles.add(title);

      const description = await page
        .locator('meta[name="description"]')
        .getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(40);

      const jsonLdText = await page
        .locator('script[type="application/ld+json"]')
        .first()
        .textContent();
      expect(jsonLdText).toBeTruthy();
      const parsedJsonLd = JSON.parse(jsonLdText!) as {
        '@graph': Array<{ '@type': string }>;
      };
      const types = parsedJsonLd['@graph'].map((node) => node['@type']);
      expect(types).toContain('SoftwareApplication');
      expect(types).toContain('FAQPage');

      await page.getByTestId('load-example-btn').click();
      await expect(page.getByTestId('kpi-valid-count')).toHaveText(route.expectedCount);
      await assertNoHorizontalOverflow(page);
    }

    expect(seenTitles.size).toBe(routes.length);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
    expect(errors.failedResponses).toEqual([]);
  });

  test('legal pages, robots.txt, and sitemap.xml respond cleanly', async ({ page, request }) => {
    const errors = attachErrorWatchers(page);

    for (const path of ['/privacy', '/terms', '/refund-policy']) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await assertNoHorizontalOverflow(page);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain('Sitemap:');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapBody = await sitemapRes.text();
    expect(sitemapBody).toContain('/converters/stripe-to-quickbooks');
    expect(sitemapBody).toContain('/converters/wise-to-xero');
    expect(sitemapBody).toContain('/converters/merge-bank-csv-statements');

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
    expect(errors.failedResponses).toEqual([]);
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { expect, type Locator, type Page } from '@playwright/test';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCREENSHOT_DIR = path.resolve(
  HERE,
  '../../../.files/videos/screenshots',
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

export const SOURCE_TEXT = 'Hello Tanjiro You have 3 Total 149.95';
export const SLOW_MO = process.env.E2E_SLOW ? 300 : 0;
export const SHOW_CURSOR = Boolean(process.env.E2E_SLOW || process.env.E2E_HEADED);

export const VIDEO = { size: { width: 1440, height: 1100 }, fps: 25, quality: 95 };

export const CURSOR_ACTIONS = {
  cursor: 'pointer' as const,
  duration: 650,
  style: {
    point:
      'width: 16px; height: 16px; border-radius: 50%; background: rgba(255, 70, 70, .85)',
    highlight:
      'outline: 2px solid rgba(80, 160, 255, .9); background: rgba(80, 160, 255, .12)',
    title: 'display: none',
  },
};

export function workbench(page: Page): Locator {
  return page.getByRole('toolbar').locator('../..');
}

export function outputPanel(page: Page): Locator {
  return page
    .getByRole('heading', { name: /live @bemedev\/i18n result/i })
    .locator('../../..');
}

export async function openPlayground(page: Page) {
  await page
    .context()
    .addCookies([
      { name: 'i18n_showcase_locale', value: 'en', url: 'http://127.0.0.1:3100' },
    ]);
  await page.goto('/playground', { waitUntil: 'networkidle' });
  await expect(
    page.getByRole('heading', { level: 1, name: '@bemedev/i18n Live Playground' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  if (SLOW_MO) await page.waitForTimeout(800);
}

export async function shot(page: Page, filename: string) {
  await page.waitForTimeout(120);
  if (SHOW_CURSOR) await page.screencast.hideActions();
  await workbench(page).screenshot({
    path: path.join(SCREENSHOT_DIR, filename),
    animations: 'disabled',
    caret: 'hide',
  });
  if (SHOW_CURSOR) await page.screencast.showActions(CURSOR_ACTIONS);
}

export async function pageShot(page: Page, filename: string) {
  await page.waitForTimeout(120);
  if (SHOW_CURSOR) await page.screencast.hideActions();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, filename),
    animations: 'disabled',
    caret: 'hide',
  });
  if (SHOW_CURSOR) await page.screencast.showActions(CURSOR_ACTIONS);
}

export async function typeInto(locator: Locator, text: string) {
  if (!SLOW_MO) {
    await locator.fill(text);
    return;
  }

  const isNumberInput = (await locator.getAttribute('type')) === 'number';
  const dotIndex = text.indexOf('.');

  if (!isNumberInput || dotIndex === -1) {
    await locator.fill('');
    if (text) await locator.pressSequentially(text, { delay: 35 });
    return;
  }

  // Type all digits slowly, then insert the decimal point in place so the
  // controlled number input never receives the intermediate "2." value.
  await locator.fill('');
  const digitsOnly = text.replace('.', '');
  if (digitsOnly) {
    await locator.pressSequentially(digitsOnly, { delay: 35 });
  }

  const digitsAfterDot = text.length - dotIndex - 1;
  for (let i = 0; i < digitsAfterDot; i++) {
    await locator.press('ArrowLeft');
  }
  await locator.press('.');
}

export async function fillSource(page: Page, text: string) {
  await typeInto(page.getByLabel('Source text'), text);
}

export async function toggleMode(
  page: Page,
  mode: 'Slice' | 'Select' | 'Translate',
) {
  await page.getByRole('button', { name: mode, exact: true }).click();
}

export async function selectPart(page: Page, key: string) {
  await page.getByRole('button', { name: key, exact: true }).click();
}

export async function sliceIntoThreeParts(page: Page, text = SOURCE_TEXT) {
  await fillSource(page, text);
  await toggleMode(page, 'Slice');
  const sliceButtons = page.getByRole('button', { name: /^Slice .* at space$/ });
  await expect(sliceButtons.nth(1)).toBeVisible();
  await sliceButtons.nth(1).click();
  await expect(sliceButtons).toHaveCount(5);
  await sliceButtons.nth(3).click();
  await expect(sliceButtons).toHaveCount(4);
  await expect(workbench(page)).toContainText('3 parts');
}

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const headers = Object.fromEntries(
  config.headers[0].headers.map(({ key, value }: { key: string; value: string }) => [key, value]),
);

for (const path of ['/', '/en/']) {
  test(`política de seguridad de producción: ${path}`, async ({ page }) => {
    const violations: string[] = [];
    await page.exposeFunction('reportPolicy', (directive: string) => violations.push(directive));
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) => {
        Reflect.get(window, 'reportPolicy')(event.violatedDirective);
      });
    });
    await page.route(path, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), ...headers } });
    });
    await page.goto(path);
    await expect(page.locator('#chapters a[aria-current]')).toHaveAttribute('href', '#apollo');
    await expect(page.locator('.deck:visible')).toHaveCount(3);
    await page.locator('#return').evaluate((el) => el.scrollIntoView());
    await expect(page.locator('.met-value')).toHaveText('128:03:00');
    await page.evaluate(() => document.fonts.ready);
    expect(violations).toEqual([]);
  });
}

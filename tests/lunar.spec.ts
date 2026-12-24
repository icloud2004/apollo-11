import { expect, test } from '@playwright/test';

test('la portada fotográfica no descarga la textura 3D', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/lunar/')) requests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?moon=photo');
  await page.locator('.moon img').evaluate((image: HTMLImageElement) => image.decode());
  await expect(page.locator('.moon canvas')).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('la Luna conserva la fotografía sin WebGL y con movimiento reducido', async ({ page }) => {
  await page.addInitScript(() => {
    const prototype = HTMLCanvasElement.prototype;
    prototype.getContext = new Proxy(prototype.getContext, {
      apply(target, canvas, args) {
        if (args[0] === 'webgl2') {
          document.body.dataset.webgl = 'unavailable';
          return null;
        }
        return Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.goto('/en/?moon=3d');
  await expect(page.locator('#space')).toHaveAttribute('data-static', '');
  await expect(page.locator('body')).not.toHaveAttribute('data-webgl');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('body')).toHaveAttribute('data-webgl', 'unavailable');
  await expect(page.locator('.moon img')).toBeVisible();
  await expect(page.locator('.moon canvas')).toHaveCount(0);
});

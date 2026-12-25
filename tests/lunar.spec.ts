import { expect, test } from '@playwright/test';

test('la Luna sigue el arrastre y vuelve sin desplazar la portada', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  test.skip(
    !(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))),
    'Sin WebGL 2',
  );
  const track = page.locator('.moon-track');
  await expect(page.locator('.moon[data-rendered] canvas')).toBeVisible({ timeout: 15000 });
  const x = isMobile ? 250 : 1040;
  if (isMobile) {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: 260 }] });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x - 100, y: 350 }],
    });
    await expect(track).toHaveCSS('translate', '-100px 90px');
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(x, 260);
    await page.mouse.down();
    await page.mouse.move(x - 100, 350);
    await expect(track).toHaveCSS('translate', '-100px 90px');
    await page.mouse.up();
  }
  await expect(track).toHaveCSS('translate', 'none');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('la portada mantiene la Luna 3D con movimiento reducido y ahorro de datos', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
  });
  const surfaces: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/lunar/surface-')) surfaces.push(new URL(request.url()).pathname);
  });
  await page.goto('/?moon=photo');
  await expect(page.locator('.moon img, .moon picture')).toHaveCount(0);
  test.skip(
    !(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))),
    'Sin WebGL 2',
  );
  const canvas = page.locator('.moon[data-rendered] canvas');
  await expect(canvas).toHaveCSS('opacity', '1', { timeout: 15000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#space')).not.toHaveAttribute('data-static', '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toHaveCSS('opacity', '1');
  expect(surfaces).toEqual(['/lunar/surface-1728.webp']);
});

test('sin WebGL la portada mantiene el acceso al documental sin foto', async ({ page }) => {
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
  await page.goto('/en/');
  await expect(page.locator('body')).toHaveAttribute('data-webgl', 'unavailable');
  await expect(page.locator('.moon img, .moon canvas')).toHaveCount(0);
  await expect(page.locator('.cover h1')).toBeVisible();
  await page.locator('.cover .explore').click();
  await expect(page).toHaveURL(/#mission$/);
});

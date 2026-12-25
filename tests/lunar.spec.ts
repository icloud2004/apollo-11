import { expect, test } from '@playwright/test';

test('el arrastre gira la superficie sin mover el disco ni desplazar la página', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  test.skip(
    !(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))),
    'Sin WebGL 2',
  );
  const moon = page.locator('.moon[data-rendered]');
  await expect(moon.locator('canvas')).toBeVisible({ timeout: 15000 });
  const box = await moon.boundingBox();
  const x = isMobile ? 250 : 1040;
  const sample = () => page.screenshot({ clip: { x: x - 50, y: 220, width: 100, height: 80 } });
  const initial = await sample();
  if (isMobile) {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: 260 }] });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x - 100, y: 350 }],
    });
    await expect(moon).toHaveAttribute('data-held', '');
    expect(await moon.boundingBox()).toEqual(box);
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(x, 260);
    await page.mouse.down();
    await page.mouse.move(x - 100, 350);
    await expect(moon).toHaveAttribute('data-held', '');
    expect(await moon.boundingBox()).toEqual(box);
    await page.mouse.up();
  }
  await expect(moon).not.toHaveAttribute('data-held', '');
  await expect.poll(async () => initial.equals(await sample())).toBe(false);
  expect(await moon.boundingBox()).toEqual(box);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('la portada mantiene la Luna 3D con movimiento reducido y ahorro de datos', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
  });
  const surfaces: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/lunar/globe-')) surfaces.push(new URL(request.url()).pathname);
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
  expect(surfaces).toEqual(['/lunar/globe-2048.webp']);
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

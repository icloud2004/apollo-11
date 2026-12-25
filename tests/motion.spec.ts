import { expect, test } from '@playwright/test';

test('un toque ilumina las estrellas sin impedir el desplazamiento', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Requiere pantalla táctil');
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype;
    const gradient = proto.createRadialGradient;
    proto.createRadialGradient = function (...args) {
      if (this.canvas.closest('#space')) this.canvas.dataset.glow = 'true';
      return gradient.apply(this, args);
    };
  });
  await page.goto('/');
  await page.locator('#chapter-bar button[popovertarget]').tap();
  await page.selectOption('#motion-mode', 'full');
  await page.keyboard.press('Escape');
  const sky = page.locator('#space canvas');
  await expect(sky).not.toHaveAttribute('data-glow', 'true');
  await page.touchscreen.tap(25, 280);
  await expect(sky).toHaveAttribute('data-glow', 'true');
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 25, y: 530 }],
  });
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: 25, y: 310 }],
  });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test('las animaciones siguen la elección entre idiomas y al volver al modo automático', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const menu = page.locator('#chapter-bar button[popovertarget]');
  const mode = page.locator('#motion-mode');
  const sky = page.locator('#space');
  await menu.click();
  await expect(mode).toHaveValue('auto');
  await mode.selectOption('full');
  await expect(sky).not.toHaveAttribute('data-static', '');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
  await page.goto('/en/');
  await menu.click();
  await expect(mode).toHaveValue('full');
  await expect(sky).not.toHaveAttribute('data-static', '');
  await mode.selectOption('reduce');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(sky).toHaveAttribute('data-static', '');
  await mode.selectOption('auto');
  await expect(sky).not.toHaveAttribute('data-static', '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(sky).toHaveAttribute('data-static', '');
});

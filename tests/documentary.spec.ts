import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const lang of ['es', 'en']) {
  test.describe(lang, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lang === 'es' ? '/' : '/en/');
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('#chapters a[aria-current]')).toHaveAttribute('href', '#apollo');
    });

    test('capítulos, foco, etapas e idioma', async ({ page, isMobile }) => {
      const toggle = page.locator('#chapter-bar button');
      await toggle.press('Enter');
      await expect(page.locator('#chapters')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(toggle).toBeFocused();
      const links = page.locator('#chapters a');
      await expect(links).toHaveCount(9);
      for (const link of await links.all()) {
        if (isMobile) {
          await toggle.tap();
          await link.tap();
        } else {
          await toggle.press('Enter');
          await link.press('Enter');
        }
        await expect(page.locator('#chapters')).toBeHidden();
        await expect(link).toHaveAttribute('aria-current', 'location');
        expect(new URL(page.url()).hash).toBe(await link.getAttribute('href'));
      }
      await toggle.click();
      await page.locator('#chapters a[href="#saturn"]').click();
      const stage = page.locator('.diagram a[href="#s-ivb"]');
      await stage.click();
      await expect(stage).toHaveAttribute('aria-current', 'location');
      await page.locator('#chapter-bar nav a:not([aria-current])').click();
      await expect(page).toHaveURL(lang === 'es' ? '/en/#saturn' : '/#saturn');
    });

    test('perfiles y visor fotográfico', async ({ page }) => {
      await page.locator('.crew summary').last().press('Enter');
      await expect(page.locator('.crew details[open]')).toHaveCount(1);
      await expect(page.locator('.crew details').last().locator('p')).toBeVisible();
      const photos = page.locator('.roll a');
      await expect(photos).toHaveCount(6);
      await photos.first().press('Enter');
      const image = page.locator('dialog img');
      await expect(image).toBeVisible();
      const first = await image.getAttribute('src');
      await page.keyboard.press('ArrowRight');
      await expect(image).not.toHaveAttribute('src', first!);
      await image.evaluate((img: HTMLImageElement) => img.decode());
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog')).toBeHidden();
    });

    test('vídeos, subtítulos y marcas del descenso', async ({ page }) => {
      const videos = page.locator('video');
      await expect(videos).toHaveCount(3);
      for (const video of await videos.all()) {
        await expect(video).toHaveJSProperty('muted', true);
        await expect(video.locator('track[default]')).toHaveAttribute('srclang', lang);
        await video.evaluate((v: HTMLVideoElement) => v.play());
        await expect.poll(() => video.evaluate((v: HTMLVideoElement) =>
          Array.from(v.textTracks).find(t => t.mode === 'showing')?.cues?.length ?? 0
        )).toBeGreaterThan(0);
      }
      await page.locator('#landing button').last().press('Enter');
      await expect.poll(() => videos.evaluateAll((items: HTMLVideoElement[]) =>
        items.map(v => v.paused))).toEqual([true, false, true]);
      await expect.poll(() => videos.nth(1).evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeGreaterThanOrEqual(40);
    });

    test('trayectoria y movimiento reducido', async ({ page }) => {
      const craft = page.locator('#craft');
      await expect(craft).toBeHidden();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(craft).toBeVisible();
      await page.locator('.flight').evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
      await expect.poll(() => page.locator('#travelled').getAttribute('stroke-dashoffset')
        .then(Number)).toBeLessThan(0.01);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(craft).toBeHidden();
      await expect(page.locator('#travelled')).toHaveAttribute('stroke-dashoffset', '1');
    });

    test('accesibilidad y ancho de página', async ({ page }) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
      const result = await new AxeBuilder({ page }).analyze();
      expect(result.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
    });
  });
}

import { expect, test } from '@playwright/test';

test('cualquier vídeo interrumpe el ambiente aunque esté silenciado', async ({ page }) => {
  // Simular las pistas sin descargar ni reproducir sonido durante las pruebas.
  await page.addInitScript(() => {
    class SilentTrack {
      paused = true;
      volume = 0;
      src = '';
      async play() {
        this.paused = false;
        document.body.dataset.track = this.src;
      }
      pause() {
        this.paused = true;
        delete document.body.dataset.track;
      }
    }
    Object.defineProperty(window, 'Audio', { value: SilentTrack });
  });
  await page.goto('/en/');
  const toggle = page.getByRole('button', { name: 'Ambient sound' });
  const body = page.locator('body');
  const track = (await toggle.getAttribute('data-track'))!;
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(body).toHaveAttribute('data-track', track);
  const videos = page.locator('main video');
  const signal = (index: number, event: string) =>
    videos.nth(index).evaluate((video: HTMLVideoElement, type) => {
      video.muted = true;
      Object.defineProperty(video, 'paused', { configurable: true, value: type !== 'play' });
      video.dispatchEvent(new Event(type));
    }, event);
  await signal(0, 'play');
  await expect(body).not.toHaveAttribute('data-track');
  await signal(1, 'play');
  await signal(0, 'pause');
  await expect(body).not.toHaveAttribute('data-track');
  await signal(1, 'ended');
  await expect(body).toHaveAttribute('data-track', track);
  await signal(2, 'play');
  await expect(body).not.toHaveAttribute('data-track');
  await toggle.click();
  await signal(2, 'pause');
  await expect(body).not.toHaveAttribute('data-track');
});

for (const lang of ['es', 'en']) {
  test(`${lang}: la pista continúa entre capítulos y cede el audio al vídeo`, async ({ page }) => {
    await page.addInitScript(() => {
      window.Audio = new Proxy(window.Audio, {
        construct(target, args) {
          const audio = new target(...args);
          audio.hidden = true;
          document.body.append(audio);
          return audio;
        },
      });
    });
    await page.goto(lang === 'es' ? '/' : '/en/');
    const audio = page.locator('audio');
    const toggle = page.getByRole('button', {
      name: lang === 'es' ? 'Sonido ambiental' : 'Ambient sound',
    });
    await expect(toggle).toBeVisible();
    await expect(audio).not.toHaveAttribute('src');
    const bars = toggle.locator('path');
    await expect(bars).toHaveCount(5);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await toggle.click();
    await expect(bars.first()).toHaveCSS('transform', /matrix/);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(bars.first()).toHaveCSS('transform', 'none');
    const track = '/audio/ambient.mp3';
    await expect(audio).toHaveJSProperty('loop', true);
    for (const section of ['#apollo', '#crew-title', '#moonwalk', '#credits', '#launch']) {
      const before = await audio.evaluate((el: HTMLAudioElement) => el.currentTime);
      await page.locator(section).evaluate((el) => el.scrollIntoView());
      await expect(audio).toHaveAttribute('src', track);
      await expect
        .poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime))
        .toBeGreaterThan(before);
    }
    const video = page.locator('#launch video');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(bars.first()).toHaveCSS('transform', /matrix/);
    await video.evaluate(async (el: HTMLVideoElement) => {
      el.muted = true;
      await el.play();
    });
    await expect(audio).toHaveJSProperty('paused', true);
    await expect(bars.first()).toHaveCSS('transform', 'none');
    await video.evaluate((el: HTMLVideoElement) => el.pause());
    await expect(audio).toHaveJSProperty('paused', false);
    await expect(bars.first()).toHaveCSS('transform', /matrix/);
    await toggle.click();
    await expect(audio).toHaveJSProperty('paused', true);
  });
}

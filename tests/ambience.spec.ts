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
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(body).toHaveAttribute('data-track', '/audio/space.mp3');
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
  await expect(body).toHaveAttribute('data-track', '/audio/space.mp3');
  await signal(2, 'play');
  await expect(body).not.toHaveAttribute('data-track');
  await toggle.click();
  await signal(2, 'pause');
  await expect(body).not.toHaveAttribute('data-track');
});

test('las pistas reales cambian por capítulo y ceden el audio al vídeo', async ({ page }) => {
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
  await page.goto('/');
  const audio = page.locator('audio');
  const toggle = page.getByRole('button', { name: 'Sonido ambiental' });
  await expect(toggle).toBeVisible();
  await expect(audio).not.toHaveAttribute('src');
  await toggle.click();
  for (const [section, track] of [
    ['#apollo', 'space'],
    ['#crew-title', 'human'],
    ['#launch', 'flight'],
  ]) {
    await page.locator(section).evaluate((el) => el.scrollIntoView());
    await expect(audio).toHaveAttribute('src', `/audio/${track}.mp3`);
    await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0);
  }
  const video = page.locator('#launch video');
  await video.evaluate(async (el: HTMLVideoElement) => {
    el.muted = true;
    await el.play();
  });
  await expect(audio).toHaveJSProperty('paused', true);
  await video.evaluate((el: HTMLVideoElement) => el.pause());
  await expect(audio).toHaveJSProperty('paused', false);
  await toggle.click();
  await expect(audio).toHaveJSProperty('paused', true);
});

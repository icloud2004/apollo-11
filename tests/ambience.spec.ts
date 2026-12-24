import { expect, test } from '@playwright/test';

test('cualquier vídeo interrumpe el ambiente aunque esté silenciado', async ({ page }) => {
  // Simular las pistas sin descargar ni reproducir sonido durante las pruebas.
  await page.route('**/en/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace('id="ambience"', 'id="ambience" data-ready="true"');
    await route.fulfill({ response, body });
  });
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

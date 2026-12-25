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
      const toggle = page.locator('#chapter-bar button[popovertarget="chapters"]');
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

    test('el MET sigue los hitos al avanzar y retroceder', async ({ page }) => {
      const clock = page.locator('.met');
      await expect(clock).toBeHidden();
      const stops = [
        ['#launch', '000:00:00'],
        ['#journey', '002:44:16'],
        ['.milestones section:nth-child(2)', '026:44:59'],
        ['.milestones section:last-child', '075:49:50'],
        ['#landing', '102:45:40'],
        ['#moonwalk', '109:24:15'],
        ['#return', '128:03:00'],
        ['.recovery', '195:18:35'],
        ['#return', '128:03:00'],
        ['#landing', '102:45:40'],
      ];
      for (const [selector, time] of stops) {
        await page.locator(selector).evaluate((el) => el.scrollIntoView());
        await expect(clock).toBeVisible();
        await expect(clock).toContainText(time);
      }
      await page.locator('#saturn').evaluate((el) => el.scrollIntoView());
      await expect(clock).toBeHidden();
    });

    test('el mapa lunar cambia de escala y vuelve a la región', async ({ page, isMobile }) => {
      const map = page.locator('#lunar-map');
      const image = map.locator('img');
      const controls = map.getByRole('radio');
      await map.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty('naturalWidth', 1536);
      await image.evaluate((el: HTMLImageElement) => el.decode());
      await expect(controls.first()).toBeChecked();
      if (isMobile) await map.locator('label').last().tap();
      else await controls.first().press('ArrowRight');
      await expect(image).toHaveCSS('scale', '2.5');
      if (isMobile) await map.locator('label').first().tap();
      else await controls.last().press('ArrowLeft');
      await expect(image).toHaveCSS('scale', 'none');
    });

    test('el Saturn V sincroniza las piezas con sus explicaciones', async ({ page, isMobile }) => {
      await page.locator('#saturn').evaluate((el) => el.scrollIntoView());
      const selected = page.locator('.diagram .stage.selected');
      for (const id of ['apollo-csm', 's-ivb', 's-ii', 's-ic']) {
        const link = page.locator(`.diagram a[href="#${id}"]`);
        if (isMobile) await link.tap();
        else await link.press('Enter');
        await expect(link).toHaveAttribute('aria-current', 'location');
        await expect(selected).toHaveAttribute('data-stage', id);
        await expect(selected).toHaveCSS('transform', 'none');
      }
      if (!isMobile) {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.locator('.diagram a').first().hover();
        await expect(selected).toHaveAttribute('data-stage', 'apollo-csm');
        await expect(page.locator('.stage[data-stage="s-ic"]')).not.toHaveCSS('transform', 'none');
        await page.mouse.move(0, 0);
        await expect(selected).toHaveAttribute('data-stage', 's-ic');
      }
    });

    test('cambio rápido de astronauta y movimiento reducido', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const profiles = page.locator('.crew summary');
      await profiles.nth(1).press('Enter');
      await profiles.last().press('Enter');
      const active = page.locator('.crew details[open]');
      await expect(active.locator('summary')).toHaveText('Michael Collins');
      await expect(active.locator('p')).toHaveCSS('opacity', '1');
      await expect(page.locator('.crew-previous')).toHaveCount(0);
      await profiles.first().press('Enter');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(active.locator('summary')).toHaveText('Neil Armstrong');
      await expect(active.locator('img')).toHaveCSS('transform', 'none');
      await expect(page.locator('.crew-previous')).toHaveCount(0);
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
      await expect(page.locator('#photo-credit')).toContainText('Buzz Aldrin · NASA / AS11-40-5878');
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#photo-credit')).toContainText('Neil Armstrong · NASA / AS11-40-5903');
      await expect(page.locator('#photo-story')).toHaveText(
        await page.locator('.roll p').nth(1).innerText(),
      );
      await expect(page.locator('.photo-info a')).toHaveAttribute(
        'href',
        'https://apollojournals.org/alsj/a11/AS11-40-5903HR.jpg',
      );
      await expect(image).not.toHaveAttribute('src', first!);
      await image.evaluate((img: HTMLImageElement) => img.decode());
      await page.keyboard.press('+');
      await expect(page.locator('[data-reset]')).toHaveText('150%');
      await page.keyboard.press('+');
      await page.keyboard.press('+');
      await page.keyboard.press('ArrowDown');
      await expect(image).toHaveCSS('transform', /, -50\)$/);
      await page.keyboard.press('0');
      await expect(page.locator('[data-reset]')).toHaveText('100%');
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog')).toBeHidden();
    });

    test('los títulos conservan su texto al cambiar la preferencia de movimiento', async ({ page }) => {
      const heading = page.locator('#walk-title');
      const name = await heading.innerText();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(page.locator('#mission h2 span').first()).toBeAttached();
      await expect(heading.locator('span')).toHaveCount(0);
      await heading.scrollIntoViewIfNeeded();
      await expect(heading.locator('span')).toHaveCount(name.split(/\s+/).length);
      await expect(heading).toHaveAccessibleName(name);
      await expect(heading.locator('span').last()).toHaveCSS('opacity', '1');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(heading.locator('span')).toHaveCount(0);
      await expect(heading).toHaveAccessibleName(name);
    });

    test('cifras finales con y sin animación', async ({ page }) => {
      const totals = page.locator('.finale .total');
      const counters = page.locator('.finale .counter');
      const expected = ['195:18:35', '21:36:21', lang === 'es' ? '21,55 kg' : '21.55 kg'];
      await expect(totals).toHaveText(expected);
      await expect(page.locator('.counter:not([hidden])')).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(counters.first()).toHaveText('000:00:00');
      await page.locator('.finale dl').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
      await expect(counters.first()).toBeVisible();
      await expect(counters.first()).not.toHaveText('000:00:00');
      await expect(counters).toHaveText(expected);
      await expect(page.locator('.counter:not([hidden])')).toHaveCount(0);
      await expect(totals.first()).toHaveCSS('opacity', '1');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(totals).toHaveText(expected);
    });

    test('cierre y retorno en horizontal', async ({ page }) => {
      await page.setViewportSize({ width: 844, height: 390 });
      await page.locator('#return').evaluate((el) => el.scrollIntoView());
      await expect(page.locator('.chapter-count')).toHaveText('09 / 09');
      const photo = page.locator('.epilogue img');
      await photo.scrollIntoViewIfNeeded();
      await expect
        .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
      await photo.evaluate((img: HTMLImageElement) => img.decode());
      await expect(page.locator('.epilogue blockquote')).toBeVisible();
      await page.locator('#return .explore').click();
      await expect(page.locator('.chapter-status')).toBeHidden();
    });

    test('pinza y deslizamiento táctil', async ({ page, isMobile }) => {
      test.skip(!isMobile);
      await page.locator('.roll a').first().tap();
      const client = await page.context().newCDPSession(page);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', xs: number[]) =>
        client.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: xs.map((x, id) => ({ x, y: 400, id })),
        });
      await touch('touchStart', [145, 245]);
      await touch('touchMove', [95, 295]);
      await touch('touchEnd', []);
      await expect(page.locator('[data-reset]')).toHaveText('200%');
      await page.locator('[data-reset]').tap();
      await touch('touchStart', [280]);
      await touch('touchMove', [100]);
      await touch('touchEnd', []);
      await expect(page.locator('#photo-name')).toContainText('2 / 6');
    });

    test('controles de vídeo y alternativa nativa', async ({ page }) => {
      const frame = page.locator('#launch .film-frame');
      const video = frame.locator('video');
      const play = frame.locator('.play');
      await play.press('Enter');
      await expect(video).toHaveJSProperty('paused', false);
      await expect(frame.locator('.seek')).toBeEnabled();
      await play.press('Space');
      await expect(video).toHaveJSProperty('paused', true);
      await frame.locator('.seek').press('End');
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeGreaterThan(15);
      await frame.locator('.sound').click();
      await expect(video).toHaveJSProperty('muted', false);
      await frame.locator('.volume').press('ArrowLeft');
      await expect(video).toHaveJSProperty('volume', 0.95);
      for (const language of [lang === 'es' ? 'en' : 'es', '']) {
        await frame.locator('.captions').selectOption(language);
        await expect
          .poll(() =>
            video.evaluate(
              (v: HTMLVideoElement) =>
                Array.from(v.textTracks).find((t) => t.mode === 'showing')?.language ?? '',
            ),
          )
          .toBe(language);
      }
      await frame.locator('.full').click();
      await expect(page.locator('.film-frame:fullscreen')).toHaveCount(1);
      await frame.locator('.full').click();
      await expect(page.locator('.film-frame:fullscreen')).toHaveCount(0);
      await frame.locator('.native').click();
      await expect(video).toHaveJSProperty('controls', true);
      await expect(play).toBeHidden();
      await frame.locator('.native').click();
      await expect(video).toHaveJSProperty('controls', false);
      await expect(play).toBeVisible();
    });

    test('vídeos, subtítulos y marcas del descenso', async ({ page }) => {
      const videos = page.locator('video');
      await expect(videos).toHaveCount(3);
      for (const video of await videos.all()) {
        await expect(video).toHaveJSProperty('muted', true);
        await expect(video.locator('track[default]')).toHaveAttribute('srclang', lang);
        await video.scrollIntoViewIfNeeded();
        await video.evaluate((v: HTMLVideoElement) => v.play());
        await expect
          .poll(
            () =>
              video.evaluate(
                (v: HTMLVideoElement) =>
                  Array.from(v.textTracks).find((t) => t.mode === 'showing')?.cues?.length ?? 0,
              ),
            { timeout: 15000 },
          )
          .toBeGreaterThan(0);
      }
      await page.locator('#landing .jumps button').last().scrollIntoViewIfNeeded();
      // Registrar el estado al iniciar el fragmento, antes de que pueda terminar en CI.
      await videos.nth(1).evaluate((video: HTMLVideoElement) => {
        video.addEventListener(
          'playing',
          () => {
            video.dataset.playback = JSON.stringify({
              paused: Array.from(document.querySelectorAll('video'), (v) => v.paused),
              time: video.currentTime,
            });
          },
          { once: true },
        );
      });
      await page.locator('#landing .jumps button').last().press('Enter');
      await expect(videos.nth(1)).toHaveAttribute('data-playback', /paused/, { timeout: 15000 });
      const playback = JSON.parse((await videos.nth(1).getAttribute('data-playback'))!);
      expect(playback.paused).toEqual([true, false, true]);
      expect(playback.time).toBeGreaterThanOrEqual(40);
    });

    test('cielo interactivo, movimiento reducido y noche lunar', async ({ page }) => {
      const sky = page.locator('#space');
      const canvas = sky.locator('canvas');
      await expect(sky).toHaveCSS('opacity', '0.8');
      await expect(canvas).toHaveCSS('pointer-events', 'none');
      const snapshot = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
      await expect
        .poll(() =>
          canvas.evaluate((el: HTMLCanvasElement) =>
            el
              .getContext('2d')!
              .getImageData(0, 0, el.width, el.height)
              .data.some((v) => v > 0),
          ),
        )
        .toBe(true);
      const still = await snapshot();
      await page.mouse.move(100, 150, { steps: 5 });
      expect((await snapshot()) === still).toBe(true);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.mouse.move(250, 350, { steps: 5 });
      await expect.poll(async () => (await snapshot()) !== still).toBe(true);
      await page.locator('#motion-toggle').click();
      const pause = page.locator('#sky-toggle');
      await pause.click();
      await expect(pause).toHaveAttribute('data-paused', '');
      await expect.poll(async () => (await snapshot()) === still).toBe(true);
      await page.mouse.move(80, 110, { steps: 5 });
      expect((await snapshot()) === still).toBe(true);
      await pause.click();
      await page.keyboard.press('Escape');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect.poll(async () => (await snapshot()) === still).toBe(true);
      await page.locator('#moonwalk').evaluate((el) => el.scrollIntoView());
      await expect(sky).toHaveCSS('opacity', '0');
      await page.locator('.epilogue').evaluate((el) => el.scrollIntoView());
      await expect(sky).toHaveCSS('opacity', '0.8');
    });

    test('lectura en ambos sentidos: Saturn V en PC y trayectoria en móvil', async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) await page.setViewportSize({ width: 1280, height: 600 });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(page.locator('#craft')).toBeVisible();
      const blocks = page.locator(isMobile ? '.milestones section' : '.notes section');
      const diagram = page.locator(isMobile ? '.orbit' : '.diagram');
      for (const i of isMobile ? [0, 1, 2, 1] : [0, 1, 2, 3, 1]) {
        const block = blocks.nth(i);
        await block.evaluate((el, mobile) => {
          window.scrollBy({
            top: el.getBoundingClientRect().top - innerHeight * (mobile ? 0.63 : 0.09),
            behavior: 'instant',
          });
        }, isMobile);
        await expect(diagram).toBeInViewport({ ratio: 0.98 });
        if (isMobile) {
          await expect(page.locator('.flight-event')).toHaveText(await block.locator('h3').innerText());
          await expect
            .poll(async () => Number(await page.locator('#travelled').getAttribute('stroke-dashoffset')))
            .toBeCloseTo(1 - i / 2, 1);
        } else {
          await expect(page.locator('.diagram .stage.selected')).toHaveAttribute(
            'data-stage',
            (await block.getAttribute('id'))!,
          );
          expect((await diagram.boundingBox())!.x).toBeGreaterThan(640);
        }
      }
    });

    test('trayectoria y movimiento reducido', async ({ page }) => {
      const craft = page.locator('#craft');
      await expect(craft).toBeHidden();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(craft).toBeVisible();
      await page
        .locator('.flight')
        .evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
      await expect
        .poll(() => page.locator('#travelled').getAttribute('stroke-dashoffset').then(Number))
        .toBeLessThan(0.01);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(craft).toBeHidden();
      await expect(page.locator('#travelled')).toHaveAttribute('stroke-dashoffset', '1');
    });

    test('los créditos mantienen el cielo final y enlazan el proyecto', async ({ page }) => {
      const footer = page.getByRole('contentinfo');
      await footer.evaluate((element) => element.scrollIntoView({ block: 'end' }));
      await expect(page.locator('#space')).toHaveAttribute('data-scene', 'credits');
      await expect(footer.getByRole('heading')).toHaveCount(4);
      await expect(footer.locator('.technology a')).toHaveCount(5);
      await expect(footer.locator('a[href="#apollo"]')).toBeVisible();
      await expect(footer.getByRole('link', { name: 'EmilioCDZ' })).toHaveAttribute(
        'href',
        'https://github.com/icloud2004',
      );
      await expect(footer.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
        'href',
        'https://github.com/icloud2004/apollo-11',
      );
    });

    test('accesibilidad y ancho de página', async ({ page }) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        page.viewportSize()!.width,
      );
      const result = await new AxeBuilder({ page }).analyze();
      expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    });
  });
}

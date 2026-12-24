import { expect, test } from '@playwright/test';

for (const path of ['/', '/en/']) {
  test(`Eagle es opcional y devuelve el foco al documental ${path}`, async ({ page }) => {
    const requests = new Set<string>();
    page.on('request', (request) => requests.add(new URL(request.url()).pathname));
    await page.goto(`${path}#simulator`);
    const pilot = page.locator('#pilot');
    await pilot.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await pilot.focus();
    const top = await pilot.evaluate((el) => el.getBoundingClientRect().top);
    expect(requests.has('/lunar/blue-marble.webp')).toBe(false);
    await pilot.press('Enter');
    await page.waitForURL(`**${path}eagle/#documentary`);
    await expect(page.locator('#orbit-transition')).toBeHidden();
    await page.locator('#back').click();
    await page.waitForURL(`**${path}#simulator`);
    await expect(pilot).toBeFocused();
    await expect
      .poll(async () => Math.abs((await pilot.evaluate((el) => el.getBoundingClientRect().top)) - top))
      .toBeLessThan(3);
    await page.locator('#simulator a[href="#moonwalk"]').click();
    await expect(page).toHaveURL(/#moonwalk$/);
  });
}

test('el vuelo respeta el sonido guardado sin descargar la música del menú', async ({ page }) => {
  const audio = new Set<string>();
  page.on('request', (request) => audio.add(new URL(request.url()).pathname));
  await page.addInitScript(() => localStorage.setItem('eagle-sound', 'on'));
  await page.goto('/eagle/');
  test.skip((await page.locator('body').getAttribute('data-phase')) === 'error', 'Sin WebGL');
  const sound = page.getByRole('button', { name: 'Sonido' });
  await expect(sound.locator('[data-height]')).toHaveCount(5);
  if (!(await page.evaluate(() => Boolean(window.AudioContext)))) {
    await expect(sound).toBeDisabled();
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#start').click();
    await expect(page.locator('body')).toHaveAttribute('data-phase', 'flight');
    expect([...audio].some((path) => path.startsWith('/audio/'))).toBe(false);
    return;
  }
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#start').click();
  await expect.poll(() => audio.has('/audio/thrust.mp3')).toBe(true);
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('eagle-sound'))).toBe('off');
  expect(audio.has('/audio/ambient.mp3')).toBe(false);
});

test('el simulador explica cómo continuar sin WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype;
    proto.getContext = new Proxy(proto.getContext, {
      apply(target, canvas, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.goto('/eagle/');
  await expect(page.locator('h1')).toContainText('WebGL 2');
  await expect(page.locator('#start')).toBeHidden();
  await expect(page.getByRole('link', { name: 'Apollo 11' })).toHaveAttribute('href', '/');
});

test('el nivel conserva el récord y permite pilotar con el teclado', async ({ page }) => {
  await page.goto('/en/eagle/');
  test.skip(
    (await page.locator('body').getAttribute('data-phase')) === 'error',
    'WebGL 2 no disponible',
  );
  await page.evaluate(() => localStorage.setItem('apollo-eagle-v1-commander', '710'));
  const commander = page.getByRole('button', { name: 'Commander' });
  await commander.click();
  await expect(commander).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#margin')).toHaveText('±1.25 m');
  await expect(page.locator('#burn')).toHaveText('5.7 s');
  await expect(page.locator('b')).toHaveText('710');
  await page.getByRole('button', { name: 'Start descent' }).click();
  await expect(page.locator('dl i')).toHaveCount(1);
  await expect(page.locator('dl div:last-child i')).toBeVisible();
  await expect(page.locator('#radio')).toContainText('Off target');
  await expect(page.locator('dd').nth(2)).toHaveCSS('text-decoration-line', 'none');
  await page.keyboard.down('ArrowUp');
  await expect(page.getByRole('button', { name: 'Thrust' })).toHaveClass(/active/);
  await expect(page.locator('dd').last()).not.toHaveText('100%');
  await page.keyboard.up('ArrowUp');
  await expect(page.getByRole('button', { name: 'Thrust' })).not.toHaveClass(/active/);
});

test('cada dificultad explica su maniobra y muestra el margen y el tiempo de motor', async ({
  page,
}) => {
  await page.goto('/eagle/');
  test.skip(
    (await page.locator('body').getAttribute('data-phase')) === 'error',
    'WebGL 2 no disponible',
  );
  for (const [name, tip, margin, burn] of [
    ['Cadete', 'centro', '±4 m', '25 s'],
    ['Astronauta', 'hacia la derecha', '±2,5 m', '9,6 s'],
    ['Comandante', 'Derivas a la izquierda', '±1,25 m', '5,7 s'],
  ]) {
    await page.getByRole('button', { name }).click();
    await expect(page.locator('#tip')).toContainText(tip);
    await expect(page.locator('#margin')).toHaveText(margin);
    await expect(page.locator('#burn')).toHaveText(burn);
  }
});

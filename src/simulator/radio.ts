const messages = {
  lift: [
    ['¡Eleva la nave!', 'Mantén ↑ para frenar'],
    ['Pull up!', 'Hold ↑ to brake'],
  ],
  brake: [
    ['Frena el descenso', 'Activa el motor ↑'],
    ['Slow your descent', 'Fire the engine ↑'],
  ],
  tilt: [
    ['Nivela el módulo', 'Suelta ← y →'],
    ['Level the lander', 'Release ← and →'],
  ],
  drift: [
    ['Reduce la deriva', 'Impúlsate en sentido contrario'],
    ['Reduce drift', 'Thrust against the drift'],
  ],
  zone: [
    ['Fuera de zona', 'Vuelve entre las marcas'],
    ['Off target', 'Aim between the markers'],
  ],
  low: [
    ['Combustible bajo', 'Usa impulsos cortos'],
    ['Low fuel', 'Use short bursts'],
  ],
  empty: [
    ['Sin combustible', 'Motor apagado'],
    ['Out of fuel', 'Engine off'],
  ],
  landed: [
    ['Contacto confirmado', 'Motor apagado'],
    ['Touchdown confirmed', 'Engine off'],
  ],
  impact: [
    ['Impacto detectado', 'Fin del descenso'],
    ['Impact detected', 'Descent ended'],
  ],
};

export function houston(en: boolean) {
  const radio = document.querySelector<HTMLElement>('#radio')!;
  const title = radio.querySelector('span')!;
  const hint = radio.querySelector('small')!;
  const clock = radio.querySelector('time')!;
  const hud = document.querySelector('dl')!;
  const controls = document.querySelector('footer')!;
  let previous: keyof typeof messages | null = null;
  let width = 0,
    height = 0,
    top = 0,
    bottom = 0;
  let lastSecond = -1;
  window.addEventListener('resize', () => {
    width = 0;
  });
  return (key: keyof typeof messages | null, seconds: number, x: number, y: number, radius: number) => {
    if (!key) {
      previous = null;
      radio.hidden = true;
      return;
    }
    if (lastSecond !== Math.floor(seconds)) {
      lastSecond = Math.floor(seconds);
      clock.textContent = `${String(Math.floor(lastSecond / 60)).padStart(2, '0')}:${String(lastSecond % 60).padStart(2, '0')}`;
    }
    if (previous !== key || !width) {
      const [heading, detail] = messages[key][Number(en)];
      title.textContent = heading;
      hint.textContent = detail;
      radio.dataset.priority = ['lift', 'empty', 'impact'].includes(key)
        ? 'critical'
        : key === 'landed'
          ? 'info'
          : 'warning';
      radio.hidden = false;
      width = radio.offsetWidth;
      height = radio.offsetHeight;
      top = hud.getBoundingClientRect().bottom + 10;
      bottom = controls.getBoundingClientRect().top - 10;
      previous = key;
    }
    const gap = radius + 18;
    let left = x - width / 2,
      ypos = y - height / 2;
    let side = 'above';
    if (innerWidth < 600 && y - gap - height >= top) {
      ypos = y - gap - height;
    } else if (x + gap + width < innerWidth - 10) {
      left = x + gap;
      side = 'right';
    } else if (x - gap - width > 10) {
      left = x - gap - width;
      side = 'left';
    } else if (y - gap - height >= top) {
      ypos = y - gap - height;
    } else {
      ypos = y + gap;
      side = 'below';
    }
    radio.dataset.side = side;
    radio.style.left = `${Math.round(Math.max(8, Math.min(left, innerWidth - width - 8)))}px`;
    radio.style.top = `${Math.round(Math.max(top, Math.min(ypos, bottom - height)))}px`;
  };
}

// El desplazamiento exterior no modifica el giro WebGL ni el zoom de ScrollTrigger.
export function enableMoonDrag(moon: HTMLElement, sky: HTMLElement, reduced: MediaQueryList) {
  const track = moon.parentElement!;
  const hit = moon.querySelector<HTMLElement>('.moon-hit')!;
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  let pointer: number | undefined;
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    last = 0,
    frame = 0;
  let px = 0,
    py = 0,
    left = 0,
    right = 0,
    top = 0,
    bottom = 0;

  function place(a: number, b: number) {
    x = clamp(a, left, right);
    y = clamp(b, top, bottom);
    track.style.translate = `${x}px ${y}px`;
    track.style.opacity = String(1 - 0.46 * Math.min(1, Math.max(-x / innerWidth, y / innerHeight) * 3));
    track.setAttribute('data-moved', '');
  }

  function reset() {
    cancelAnimationFrame(frame);
    if (pointer !== undefined && hit.hasPointerCapture(pointer)) hit.releasePointerCapture(pointer);
    pointer = undefined;
    track.removeAttribute('data-held');
    track.removeAttribute('data-moved');
    track.style.removeProperty('translate');
    track.style.removeProperty('opacity');
    x = y = vx = vy = 0;
  }

  hit.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || pointer !== undefined) return;
    cancelAnimationFrame(frame);
    const rect = moon.getBoundingClientRect();
    const cover = track.getBoundingClientRect();
    const margin = Math.min(rect.width * 0.28, innerWidth * 0.4);
    left = cover.left - rect.right + rect.width * 0.46;
    right = cover.right - rect.left - margin;
    top = Math.min(0, cover.top - rect.top - rect.height * 0.26);
    bottom = cover.bottom - rect.top - margin;
    px = event.clientX;
    py = event.clientY;
    last = event.timeStamp;
    vx = vy = 0;
    pointer = event.pointerId;
    hit.setPointerCapture(pointer);
    track.setAttribute('data-held', '');
  });
  hit.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer) return;
    const dt = Math.max(8, event.timeStamp - last);
    const dx = event.clientX - px,
      dy = event.clientY - py;
    vx = clamp(0.4 * vx + (0.6 * dx) / dt, -1.5, 1.5);
    vy = clamp(0.4 * vy + (0.6 * dy) / dt, -1.5, 1.5);
    last = event.timeStamp;
    px = event.clientX;
    py = event.clientY;
    place(x + dx, y + dy);
  });
  function release(event: PointerEvent) {
    if (pointer !== event.pointerId) return;
    pointer = undefined;
    track.removeAttribute('data-held');
    if (reduced.matches || sky.hasAttribute('data-static') || (!x && !y)) return reset();
    if (event.type !== 'pointerup' || event.timeStamp - last > 85) vx = vy = 0;
    const start = performance.now(),
      fromX = x,
      fromY = y;
    function settle(now: number) {
      const t = Math.max(0, now - start);
      if (t >= 1250 || reduced.matches || sky.hasAttribute('data-static')) return reset();
      // Impulso corto seguido de un retorno amortiguado sin rebote.
      const inertia = t * Math.exp(-t / 105);
      const u = t / 1250;
      const remaining = (1 - u) ** 3 * (1 + 3 * u);
      place(fromX * remaining + vx * inertia, fromY * remaining + vy * inertia);
      frame = requestAnimationFrame(settle);
    }
    frame = requestAnimationFrame(settle);
  }
  hit.addEventListener('pointerup', release);
  hit.addEventListener('pointercancel', release);
  hit.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', reset);
  window.addEventListener('resize', reset);
  window.addEventListener('pagehide', reset);
}

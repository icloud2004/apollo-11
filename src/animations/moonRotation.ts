import type { Euler } from 'three';

export function moonRotation(moon: HTMLElement, rotation: Euler, redraw: () => void) {
  const hit = moon.querySelector<HTMLElement>('.moon-hit')!;
  const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
  let pointer: number | undefined;
  let x = 0,
    y = 0,
    last = 0,
    sensitivity = 0;
  let yaw = 0,
    pitch = 0.035,
    vx = 0,
    vy = 0,
    phase = 0,
    resumeAt = 0;

  function move(horizontal: number, vertical: number) {
    yaw = (yaw + horizontal) % (2 * Math.PI);
    pitch = clamp(pitch + vertical, Math.PI / 3);
  }
  function stop() {
    if (pointer !== undefined && hit.hasPointerCapture(pointer)) hit.releasePointerCapture(pointer);
    pointer = undefined;
    moon.removeAttribute('data-held');
    vx = vy = 0;
  }
  hit.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || pointer !== undefined) return;
    pointer = event.pointerId;
    hit.setPointerCapture(pointer);
    moon.setAttribute('data-held', '');
    x = event.clientX;
    y = event.clientY;
    last = event.timeStamp;
    sensitivity = Math.PI / moon.getBoundingClientRect().width;
    vx = vy = 0;
  });
  hit.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer) return;
    const dx = (event.clientX - x) * sensitivity;
    const dy = (event.clientY - y) * sensitivity;
    const dt = Math.max(8, event.timeStamp - last) / 1000;
    vx = clamp(0.35 * vx + (0.65 * dx) / dt, 3);
    vy = clamp(0.35 * vy + (0.65 * dy) / dt, 2);
    x = event.clientX;
    y = event.clientY;
    last = event.timeStamp;
    move(dx, dy);
    redraw();
  });
  function release(event: PointerEvent) {
    if (pointer !== event.pointerId) return;
    if (event.type !== 'pointerup' || event.timeStamp - last > 90) vx = vy = 0;
    pointer = undefined;
    moon.removeAttribute('data-held');
    resumeAt = performance.now() + 4000;
    redraw();
  }
  hit.addEventListener('pointerup', release);
  hit.addEventListener('pointercancel', release);
  hit.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', stop);

  function update(now: number, dt: number, automatic: boolean) {
    if (!automatic) vx = vy = 0;
    const held = pointer !== undefined;
    const coasting = !held && Math.abs(vx) + Math.abs(vy) > 0.008;
    if (coasting) {
      const decay = Math.exp(-5 * dt);
      move((vx * (1 - decay)) / 5, (vy * (1 - decay)) / 5);
      vx *= decay;
      vy *= decay;
    }
    // Sumar el giro ambiental al ángulo elegido evita saltos al reanudarlo.
    if (automatic && !held && now >= resumeAt) phase += (dt * 2 * Math.PI) / 90;
    rotation.set(pitch, yaw + (Math.PI / 12) * Math.sin(phase), -0.09, 'ZXY');
    if (!automatic || held) return Infinity;
    return coasting ? 0 : now < resumeAt ? resumeAt - now : undefined;
  }
  return { update, stop };
}

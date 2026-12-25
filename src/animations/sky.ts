import { gsap } from 'gsap';
import { reduced } from '../scripts/motion';

// Opacidad del cielo y de sus estrellas, por separado.
const scenes: Record<string, [number, number]> = {
  apollo: [0.8, 0.92],
  mission: [0.6, 0.48],
  'crew-title': [0.5, 0.32],
  saturn: [0.85, 0.42],
  launch: [0.65, 0.26],
  journey: [1, 1],
  landing: [0.22, 0.16],
  moonwalk: [0, 0],
  return: [0.95, 0.46],
  credits: [0.8, 0.92],
};

export function createSky() {
  const sky = document.querySelector<HTMLElement>('#space')!;
  const canvas = sky.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const toggle = document.querySelector<HTMLButtonElement>('#sky-toggle')!;
  if (!ctx) return () => {};
  const dust = new Image();
  dust.fetchPriority = 'low';
  dust.onload = schedule;
  dust.src = '/dust.webp';
  const layers = [1, 0.52, 0.16].map((depth) => ({ depth, x: 0, y: 0 }));
  const stars: {
    x: number;
    y: number;
    layer: (typeof layers)[number];
    radius: number;
    light: number;
    tint: string;
  }[] = [];
  let width = 0,
    height = 0,
    frame = 0,
    last = 0;
  let targetX = 0,
    targetY = 0,
    time = 0,
    timer = 0,
    proximity = 0;
  let paused = false;
  try {
    paused = localStorage.getItem('apollo-sky') === 'paused';
  } catch {
    /* Almacenamiento restringido. */
  }
  const still = () => reduced.matches || paused;
  let chapter = '',
    credits = false,
    visible = true;
  let scroll = 0;
  let hovering = false;

  function render(now: number) {
    frame = 0;
    if (!ctx || !visible || document.hidden) return;
    const dt = Math.min(120, now - last);
    last = now;
    if (!still()) time += dt / 1000;
    proximity += (Number(hovering) - proximity) * (1 - Math.exp(-dt / 110));
    let moving = Math.abs(Number(hovering) - proximity) > 0.002;
    for (const layer of layers) {
      const ease = 1 - Math.exp(-dt / (275 - 175 * layer.depth));
      layer.x += (targetX - layer.x) * ease;
      layer.y += (targetY - layer.y) * ease;
      moving ||= Math.abs(layer.x - targetX) + Math.abs(layer.y - targetY) > 0.0005;
    }
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = chapter === 'journey' ? 0.95 : 0.68;
    if (dust.naturalWidth)
      ctx.drawImage(
        dust,
        -40 + 20 * Math.sin(time * 0.043) - layers[2].x * 14,
        -35 + 15 * Math.sin(time * 0.032) - layers[2].y * 10,
        width + 80,
        height + 70,
      );
    const px = ((layers[0].x + 1) * width) / 2;
    const py = ((layers[0].y + 1) * height) / 2;
    if (proximity > 0.002) {
      const light = ctx.createRadialGradient(px, py, 0, px, py, 210);
      light.addColorStop(0, '#7cb3ed');
      light.addColorStop(1, '#7cb3ed00');
      ctx.globalAlpha = proximity * 0.055;
      ctx.fillStyle = light;
      ctx.fillRect(px - 210, py - 210, 420, 420);
    }
    for (const star of stars) {
      const { depth, x, y } = star.layer;
      const sx = star.x - x * depth * 50;
      const drift = (scroll * 0.055 + time * 1.75) * depth;
      const sy =
        ((((star.y - drift) % (height + 80)) + height + 80) % (height + 80)) - 40 - y * depth * 35;
      const dx = sx - px,
        dy = sy - py;
      const glow = proximity * Math.max(0, 1 - (dx * dx + dy * dy) / 27000);
      const pulse = star.light > 0.55 ? 0.095 * Math.sin(time * (0.5 + star.radius * 0.3) + star.x) : 0;
      ctx.fillStyle = star.tint;
      ctx.globalAlpha = Math.min(0.97, star.light + glow * 0.42 + pulse);
      ctx.beginPath();
      ctx.arc(sx, sy, star.radius + glow * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    if (moving) schedule();
    else if (!still()) timer = window.setTimeout(schedule, 85);
  }

  function schedule() {
    clearTimeout(timer);
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2, 3000 / Math.max(width, height));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Semilla estable para conservar las constelaciones al cambiar de idioma.
    let seed = 19690720;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    stars.length = 0;
    const count = Math.min(950, Math.ceil((width * height) / (width < 700 ? 1150 : 1550)));
    const clusters = Array.from({ length: width < 700 ? 4 : 9 }, () => ({
      x: random() * width,
      y: random() * height,
      spread: 35 + random() * 95,
    }));
    for (let i = 0; i < count; i++) {
      const layer = layers[i % 7 === 0 ? 0 : i % 7 < 3 ? 1 : 2];
      const cluster = i % 4 === 3 ? clusters[Math.floor(random() * clusters.length)] : null;
      const offset = () => random() + random() + random() - 1.5;
      const tint = random();
      stars.push({
        x: cluster ? cluster.x + offset() * cluster.spread : random() * (width + 110) - 55,
        y: cluster ? cluster.y + offset() * cluster.spread : random() * (height + 80),
        layer,
        radius: 0.38 + 0.65 * layer.depth + random() ** 2 * 0.55,
        light: 0.17 + layer.depth * 0.28 + random() * 0.34,
        tint: tint < 0.32 ? '#adceff' : tint > 0.88 ? '#ffdfb7' : '#f2f0eb',
      });
    }
    schedule();
  }

  function applyScene(instant = false) {
    const scene = credits && chapter === 'return' ? 'credits' : chapter;
    const [opacity, light] = scenes[scene] ?? scenes.apollo;
    const lunar = scene === 'landing' || scene === 'moonwalk';
    const duration = instant || still() ? 0 : lunar ? 1.2 : 0.85;
    sky.dataset.scene = scene;
    // Las estrellas se atenúan antes de que el cielo termine de oscurecerse.
    gsap.to(sky, { opacity, duration, ease: 'sine.inOut', overwrite: true });
    gsap.to(canvas, {
      opacity: light,
      duration: lunar ? duration * 0.65 : duration,
      ease: 'sine.out',
      overwrite: true,
    });
    visible = light > 0;
    scroll = still() ? 0 : scrollY;
    schedule();
  }

  new ResizeObserver(resize).observe(sky);
  const visibleCredits = new Set<Element>();
  const closing = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleCredits.add(entry.target);
      else visibleCredits.delete(entry.target);
    }
    if (credits === visibleCredits.size > 0) return;
    credits = visibleCredits.size > 0;
    if (chapter === 'return') applyScene();
  });
  document.querySelectorAll('.epilogue, #credits').forEach((element) => closing.observe(element));
  let releaseTimer = 0;
  function point(event: PointerEvent) {
    if (still() || !event.isPrimary || !width || !height) return;
    clearTimeout(releaseTimer);
    hovering = true;
    targetX = (event.clientX / width) * 2 - 1;
    targetY = (event.clientY / height) * 2 - 1;
    schedule();
  }
  function leave() {
    hovering = false;
    targetX = targetY = 0;
    schedule();
  }
  function release(event: PointerEvent) {
    if (!event.isPrimary || event.pointerType === 'mouse' || !hovering) return;
    clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(leave, 320);
  }
  window.addEventListener('pointerdown', point, { passive: true });
  window.addEventListener('pointermove', point, { passive: true });
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  document.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') leave();
  });
  window.addEventListener(
    'scroll',
    () => {
      if (still()) return;
      scroll = scrollY;
      schedule();
    },
    { passive: true },
  );
  document.addEventListener('visibilitychange', schedule);
  function syncMotion() {
    toggle.hidden = reduced.matches;
    toggle.toggleAttribute('data-paused', paused);
    toggle.textContent = (paused ? toggle.dataset.resume : toggle.dataset.pause)!;
    sky.toggleAttribute('data-static', still());
    hovering = false;
    time = proximity = targetX = targetY = 0;
    for (const layer of layers) layer.x = layer.y = 0;
    applyScene(true);
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    try {
      localStorage.setItem('apollo-sky', paused ? 'paused' : 'playing');
    } catch {
      /* Solo esta página. */
    }
    syncMotion();
  });
  reduced.addEventListener('change', syncMotion);
  syncMotion();
  return (id: string) => {
    const first = !chapter;
    chapter = id;
    applyScene(first);
  };
}

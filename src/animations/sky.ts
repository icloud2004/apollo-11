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

// Estas pequeñas texturas se reutilizan en todos los fotogramas.
function starHalo(tint: string, rays: boolean) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const brush = sprite.getContext('2d')!;
  const halo = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
  halo.addColorStop(0, tint);
  halo.addColorStop(0.12, tint + '88');
  halo.addColorStop(0.35, tint + '2b');
  halo.addColorStop(0.7, tint + '09');
  halo.addColorStop(1, tint + '00');
  brush.fillStyle = halo;
  brush.fillRect(0, 0, 64, 64);
  if (rays) {
    brush.translate(32, 32);
    for (let i = 0; i < 4; i++) {
      const ray = brush.createLinearGradient(0, 0, 0, 28);
      ray.addColorStop(0, '#ffffffde');
      ray.addColorStop(1, tint + '00');
      brush.fillStyle = ray;
      brush.beginPath();
      brush.moveTo(-2, 0);
      brush.lineTo(0, 28);
      brush.lineTo(2, 0);
      brush.fill();
      brush.rotate(Math.PI / 2);
    }
  }
  return sprite;
}

export function createSky() {
  const sky = document.querySelector<HTMLElement>('#space')!;
  const canvas = sky.querySelector('canvas')!;
  const earth = document.querySelector<HTMLElement>('.earth')!;
  const ctx = canvas.getContext('2d');
  const toggle = document.querySelector<HTMLButtonElement>('#sky-toggle')!;
  if (!ctx) return () => {};
  const dust = new Image();
  dust.fetchPriority = 'low';
  dust.onload = schedule;
  dust.src = '/dust.webp';
  const layers = [1, 0.62, 0.32, 0.15, 0.055].map((depth) => ({ depth, x: 0, y: 0 }));
  const distant = layers[3];
  const background = layers[4];
  const palette = ['#acceff', '#f2f4ff', '#ffdbac'].map((tint) => ({
    tint,
    halo: starHalo(tint, false),
    rays: starHalo(tint, true),
  }));
  const stars: {
    x: number;
    y: number;
    layer: (typeof layers)[number];
    radius: number;
    light: number;
    tint: string;
    sprite?: HTMLCanvasElement;
    extent: number;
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
    // Usar la capa lejana para que la Tierra siga el fondo sin capturar el gesto.
    if (chapter === 'apollo' && !still()) {
      const depth = width < 700 ? 3 : 7;
      earth.style.setProperty(
        '--earth-offset',
        `${(-distant.x * depth).toFixed(2)}px ${(-distant.y * depth).toFixed(2)}px`,
      );
    }
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = chapter === 'journey' ? 0.95 : 0.68;
    if (dust.naturalWidth)
      ctx.drawImage(
        dust,
        -40 + 12 * Math.sin(time * 0.043) - background.x * 3,
        -35 + 8 * Math.sin(time * 0.032) - background.y * 2,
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
      const pulse = star.light > 0.55 ? 0.035 * Math.sin(time * (0.4 + star.radius * 0.2) + star.x) : 0;
      if (star.sprite) {
        const r = star.extent * (1 + glow * 0.35);
        ctx.globalAlpha = Math.min(1, star.light * 0.78 + glow * 0.45 + pulse);
        ctx.drawImage(star.sprite, sx - r, sy - r, r * 2, r * 2);
      }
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
    const count = Math.min(1800, Math.ceil((width * height) / (width < 700 ? 660 : 880)));
    const clusters = Array.from({ length: width < 700 ? 4 : 9 }, () => ({
      x: random() * width,
      y: random() * height,
      spread: 35 + random() * 95,
    }));
    for (let i = 0; i < count; i++) {
      const featured = i % 177 === 0;
      const band = !featured && i % 4 === 1;
      const layer = featured
        ? layers[0]
        : band
          ? distant
          : layers[i % 11 === 0 ? 1 : i % 3 === 0 ? 2 : 3];
      const cluster = i % 8 === 3 ? clusters[Math.floor(random() * clusters.length)] : null;
      const offset = () => random() + random() + random() - 1.5;
      const tint = random();
      const color = palette[tint < 0.32 ? 0 : tint > 0.89 ? 2 : 1];
      const x = cluster ? cluster.x + offset() * cluster.spread : random() * (width + 110) - 55;
      const y = band
        ? ((x / width) * 0.64 + offset() * 0.18) * height + 40
        : cluster
          ? cluster.y + offset() * cluster.spread
          : random() * (height + 80);
      const radius = featured
        ? 1.25 + random() * 0.35
        : 0.31 + layer.depth * 0.63 + random() ** 3 * 0.56;
      stars.push({
        x,
        y,
        layer,
        radius,
        light: featured ? 0.96 : 0.24 + layer.depth * 0.35 + random() * 0.37,
        tint: color.tint,
        sprite: featured ? color.rays : radius > 0.86 ? color.halo : undefined,
        extent: radius * (featured ? 10 : 6),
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
    earth.style.removeProperty('--earth-offset');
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

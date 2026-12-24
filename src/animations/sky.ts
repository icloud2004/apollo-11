import { gsap } from 'gsap';

// Opacidad del cielo y de sus estrellas, por separado.
const scenes: Record<string, [number, number]> = {
  apollo: [.8, .92],
  mission: [.6, .48],
  'crew-title': [.5, .32],
  saturn: [.85, .42],
  launch: [.65, .26],
  journey: [1, 1],
  landing: [.22, .16],
  moonwalk: [0, 0],
  return: [.95, .46],
  credits: [.8, .92],
};

export function createSky() {
  const sky = document.querySelector<HTMLElement>('#space')!;
  const canvas = sky.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stars: { x: number; y: number; depth: number; radius: number; light: number; tint: string }[] = [];
  let width = 0, height = 0, frame = 0, last = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let chapter = '', credits = false, visible = true;
  let scroll = 0;
  let hovering = false;

  function render(now: number) {
    frame = 0;
    if (!ctx || !visible || document.hidden) return;
    const ease = 1 - Math.exp(-Math.min(50, now - last) / 125);
    last = now;
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const sx = star.x - x * star.depth * 38;
      const drift = scroll * star.depth * .055;
      const sy = ((star.y - drift) % (height + 80) + height + 80) % (height + 80) - 40
        - y * star.depth * 28;
      const dx = sx - (x + 1) * width / 2;
      const dy = sy - (y + 1) * height / 2;
      const glow = hovering ? Math.max(0, 1 - (dx * dx + dy * dy) / 23000) : 0;
      ctx.fillStyle = star.tint;
      ctx.globalAlpha = Math.min(.97, star.light + glow * .42);
      ctx.beginPath();
      ctx.arc(sx, sy, star.radius + glow * .38, 0, Math.PI * 2);
      ctx.fill();
    }
    if (Math.abs(x - targetX) + Math.abs(y - targetY) > .0004) schedule();
  }

  function schedule() {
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
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    stars.length = 0;
    const count = Math.min(950, Math.ceil(width * height / (width < 700 ? 1150 : 1550)));
    for (let i = 0; i < count; i++) {
      const depth = [1, .55, .55, .18, .18, .18, .18][i % 7];
      stars.push({
        x: random() * (width + 90) - 45, y: random() * (height + 80), depth,
        radius: .44 + .65 * depth + random() * .35,
        light: .16 + depth * .28 + random() * .32,
        tint: random() < .35 ? '#adceff' : '#f2f0eb',
      });
    }
    schedule();
  }

  function applyScene(instant = false) {
    const [opacity, light] = scenes[credits && chapter === 'return' ? 'credits' : chapter] ?? scenes.apollo;
    const duration = instant || reduced.matches ? 0 : .85;
    gsap.to(sky, { opacity, duration, overwrite: true });
    gsap.to(canvas, { opacity: light, duration, overwrite: true });
    visible = light > 0;
    scroll = reduced.matches ? 0 : scrollY;
    schedule();
  }

  new ResizeObserver(resize).observe(sky);
  new IntersectionObserver(([entry]) => {
    credits = entry.isIntersecting;
    if (chapter === 'return') applyScene();
  }).observe(document.querySelector('.epilogue')!);
  window.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse' || !width || !height) return;
    hovering = true;
    targetX = event.clientX / width * 2 - 1;
    targetY = event.clientY / height * 2 - 1;
    schedule();
  }, { passive: true });
  document.addEventListener('pointerleave', () => {
    hovering = false;
    targetX = targetY = 0;
    schedule();
  });
  window.addEventListener('scroll', () => {
    if (reduced.matches) return;
    scroll = scrollY;
    schedule();
  }, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    hovering = false;
    x = y = targetX = targetY = 0;
    applyScene(true);
  });
  return (id: string) => {
    const first = !chapter;
    chapter = id;
    applyScene(first);
  };
}

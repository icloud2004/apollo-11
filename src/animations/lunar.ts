import { enableMoonDrag } from './moonDrag';

const moon = document.querySelector<HTMLElement>('.moon')!;
const sky = document.querySelector<HTMLElement>('#space')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let requested = false;
let scene: Awaited<ReturnType<typeof import('./lunarScene').createLunarScene>> | undefined;

async function update() {
  const active = visible && !document.hidden;
  if (scene) {
    scene.setActive(active, !reduced.matches && !sky.hasAttribute('data-static'));
    return;
  }
  if (!active || requested) return;
  requested = true;
  const canvas = document.createElement('canvas');
  try {
    const context = canvas.getContext('webgl2', { alpha: true, powerPreference: 'low-power' });
    if (!context) return;
    const { createLunarScene } = await import('./lunarScene');
    scene = await createLunarScene(moon, canvas, context);
    enableMoonDrag(moon, sky, reduced);
    await update();
  } catch {
    canvas.remove();
    moon.removeAttribute('data-rendered');
  }
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  void update();
}).observe(moon);
new MutationObserver(update).observe(sky, { attributes: true, attributeFilter: ['data-static'] });
document.addEventListener('visibilitychange', update);
reduced.addEventListener('change', update);

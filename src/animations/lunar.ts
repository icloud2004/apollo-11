import { reduced } from '../scripts/motion';

const sky = document.querySelector<HTMLElement>('#space')!;
function observeGlobe(selector: string, factory: 'createLunarScene' | 'createEarthScene') {
  const host = document.querySelector<HTMLElement>(selector)!;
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
      const scenes = await import('./lunarScene');
      scene = await scenes[factory](host, canvas, context);
      await update();
    } catch {
      canvas.remove();
      host.removeAttribute('data-rendered');
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    void update();
  }).observe(host);
  new MutationObserver(update).observe(sky, { attributes: true, attributeFilter: ['data-static'] });
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
}
observeGlobe('.moon', 'createLunarScene');
observeGlobe('.earth', 'createEarthScene');

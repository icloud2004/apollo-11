// La foto es la vista inicial y también la alternativa si falla el renderizado.
const moon = document.querySelector<HTMLElement>('.moon')!;
const sky = document.querySelector<HTMLElement>('#space')!;
const choice = new URLSearchParams(location.search).get('moon');
const connection = (
  navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }
).connection;
const constrained = connection?.saveData || connection?.effectiveType?.includes('2g');
let pending = false;
let visible = false;
let scene: Awaited<ReturnType<typeof import('./lunarScene').createLunarScene>> | undefined;

function update() {
  const active = visible && !document.hidden && !sky.hasAttribute('data-static');
  if (scene) {
    scene.setActive(active);
    return;
  }
  if (!active || pending || choice === 'photo' || (constrained && choice !== '3d')) return;
  pending = true;
  const load = async () => {
    if (!visible || document.hidden || sky.hasAttribute('data-static')) {
      pending = false;
      return;
    }
    const canvas = document.createElement('canvas');
    try {
      const context = canvas.getContext('webgl2', {
        alpha: true,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: choice !== '3d',
      });
      if (!context) return;
      const { createLunarScene } = await import('./lunarScene');
      scene = await createLunarScene(moon, canvas, context);
      update();
    } catch {
      canvas.remove();
      moon.removeAttribute('data-rendered');
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 1600 });
  else setTimeout(load, 250);
}

function observe() {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(moon);
  new MutationObserver(update).observe(sky, { attributes: true, attributeFilter: ['data-static'] });
  document.addEventListener('visibilitychange', update);
}
function start() {
  // Dejar que termine la entrada de la fotografía antes de preparar WebGL.
  if (choice === 'photo') return;
  if (choice === '3d' || location.hash || window.scrollY > 0) observe();
  else window.setTimeout(observe, 1250);
}
if (document.readyState === 'complete') start();
else window.addEventListener('load', start, { once: true });

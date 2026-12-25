const system = matchMedia('(prefers-reduced-motion: reduce)');
const key = 'apollo-motion';
const root = document.documentElement;
const select = document.querySelector<HTMLSelectElement>('#motion-mode');
let mode = 'auto';

export const reduced = Object.assign(new EventTarget(), { matches: system.matches });

function sync(value: string | null) {
  mode = value === 'full' || value === 'reduce' ? value : 'auto';
  if (select) select.value = mode;
  const next = mode === 'auto' ? system.matches : mode === 'reduce';
  root.dataset.motion = next ? 'reduce' : 'full';
  if (next === reduced.matches) return;
  reduced.matches = next;
  reduced.dispatchEvent(new Event('change'));
}

function restore() {
  try {
    sync(localStorage.getItem(key));
  } catch {
    sync(mode);
  }
}
restore();
system.addEventListener('change', () => sync(mode));
window.addEventListener('storage', (event) => {
  if (event.key === key || event.key === null) restore();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) restore();
});
select?.addEventListener('change', () => {
  sync(select.value);
  try {
    localStorage.setItem(key, mode);
  } catch {
    // La selección sigue vigente en esta página.
  }
});

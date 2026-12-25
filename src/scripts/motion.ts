const system = matchMedia('(prefers-reduced-motion: reduce)');
const key = 'apollo-motion';
const root = document.documentElement;
const options = document.querySelectorAll<HTMLInputElement>('#motion-mode input');
const toggle = document.querySelector<HTMLElement>('#motion-toggle');
let mode = 'auto';

export const reduced = Object.assign(new EventTarget(), { matches: system.matches });

function sync(value: string | null) {
  mode = value === 'full' || value === 'reduce' ? value : 'auto';
  for (const option of options) option.checked = option.value === mode;
  if (toggle) toggle.dataset.mode = mode;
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
for (const option of options)
  option.addEventListener('change', () => {
    sync(option.value);
    try {
      localStorage.setItem(key, mode);
    } catch {
      // La selección sigue vigente en esta página.
    }
  });

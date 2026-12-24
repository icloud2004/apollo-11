type Point = { x: number; y: number };
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));

export function setupZoom(dialog: HTMLDialogElement, navigate: (step: number) => void) {
  const stage = dialog.querySelector<HTMLElement>('.photo-stage')!;
  const image = stage.querySelector('img')!;
  const minus = dialog.querySelector<HTMLButtonElement>('[data-out]')!;
  const plus = dialog.querySelector<HTMLButtonElement>('[data-in]')!;
  const reset = dialog.querySelector<HTMLButtonElement>('[data-reset]')!;
  const pointers = new Map<number, Point>();
  let start: Point | undefined;
  let scale = 1,
    x = 0,
    y = 0;

  function render() {
    // Limitar el desplazamiento a la superficie visible de la foto con object-fit: contain.
    const { clientWidth: w, clientHeight: h } = stage;
    const ratio = image.naturalWidth / image.naturalHeight || 1;
    x = clamp(x, Math.max(0, (Math.min(w, h * ratio) * scale - w) / 2));
    y = clamp(y, Math.max(0, (Math.min(h, w / ratio) * scale - h) / 2));
    image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    stage.toggleAttribute('data-zoom', scale > 1);
    reset.textContent = `${Math.round(scale * 100)}%`;
    minus.disabled = scale === 1;
    plus.disabled = scale === 4;
  }

  function zoom(value: number, anchor = { x: 0, y: 0 }) {
    const next = Math.max(1, Math.min(4, value));
    x = anchor.x + ((x - anchor.x) * next) / scale;
    y = anchor.y + ((y - anchor.y) * next) / scale;
    scale = next;
    render();
  }
  function clear() {
    pointers.clear();
    start = undefined;
    zoom(1);
  }
  minus.onclick = () => zoom(scale - 0.5);
  plus.onclick = () => zoom(scale + 0.5);
  reset.onclick = clear;
  new ResizeObserver(render).observe(stage);
  image.addEventListener('load', render);
  dialog.addEventListener('close', clear);
  dialog.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') zoom(scale + 0.5);
    else if (e.key === '-') zoom(scale - 0.5);
    else if (e.key === '0') clear();
    else if (scale > 1 && e.key.startsWith('Arrow')) {
      e.stopImmediatePropagation();
      x += e.key === 'ArrowLeft' ? 50 : e.key === 'ArrowRight' ? -50 : 0;
      y += e.key === 'ArrowUp' ? 50 : e.key === 'ArrowDown' ? -50 : 0;
      render();
    } else return;
    e.preventDefault();
  });

  const point = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY });
  stage.onpointerdown = (e) => {
    if (e.button !== 0 || pointers.size >= 2) return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, point(e));
    start = pointers.size === 1 && scale === 1 ? point(e) : undefined;
  };
  stage.onpointermove = (e) => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const next = point(e);
    pointers.set(e.pointerId, next);
    const other = [...pointers.values()].find((p) => p !== next);
    if (other) {
      const box = stage.getBoundingClientRect();
      const distance = (p: Point) => Math.hypot(other.x - p.x, other.y - p.y);
      zoom((scale * distance(next)) / Math.max(1, distance(old)), {
        x: other.x - box.left - box.width / 2,
        y: other.y - box.top - box.height / 2,
      });
    } else if (scale > 1) {
      x += next.x - old.x;
      y += next.y - old.y;
      render();
    }
  };
  stage.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId) || !start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > Math.max(50, 1.5 * Math.abs(e.clientY - start.y))) navigate(dx < 0 ? 1 : -1);
    start = undefined;
  };
  stage.onlostpointercapture = (e) => {
    if (pointers.delete(e.pointerId)) start = undefined;
  };
  return clear;
}

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function trackStages() {
  const links = document.querySelectorAll<HTMLAnchorElement>('.diagram a');
  const diagram = document.querySelector<HTMLElement>('.diagram')!;
  const parts = diagram.querySelectorAll<SVGElement>('[data-stage]');
  let preview: HTMLAnchorElement | null = null;
  function highlight() {
    const active = preview ?? diagram.querySelector<HTMLAnchorElement>('a[aria-current]');
    for (const part of parts) {
      part.classList.toggle('selected', part.dataset.stage === active?.hash.slice(1));
    }
  }
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const activePoint = () =>
    window.matchMedia('(max-width: 720px) and (min-height: 651px)').matches ? '70%' : '50%';

  links.forEach((link) => {
    link.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType === 'mouse') {
          preview = link;
          highlight();
        }
      },
      options,
    );
    link.addEventListener(
      'focus',
      () => {
        if (link.matches(':focus-visible')) {
          preview = link;
          highlight();
        }
      },
      options,
    );
    const clear = () => {
      if (preview === link) {
        preview = null;
        highlight();
      }
    };
    link.addEventListener('pointerleave', clear, options);
    link.addEventListener('blur', clear, options);
    link.addEventListener('click', clear, options);
    ScrollTrigger.create({
      trigger: link.hash,
      start: () => `top ${activePoint()}`,
      end: () => `bottom ${activePoint()}`,
      onToggle: ({ isActive }) => {
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
        preview = null;
        highlight();
      },
    });
  });
  return () => listeners.abort();
}

export function revealStages() {
  gsap.utils.toArray<HTMLElement>('.notes section').forEach((note) => {
    gsap.from(note.querySelectorAll('h3, p'), {
      y: 14,
      opacity: 0.75,
      stagger: 0.08,
      duration: 0.45,
      scrollTrigger: { trigger: note, start: 'top 90%', once: true },
    });
  });
}

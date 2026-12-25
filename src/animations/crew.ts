import { gsap } from 'gsap';
import { reduced } from '../scripts/motion';

const crew = document.querySelector<HTMLElement>('.crew')!;
const desktop = matchMedia('(min-width: 56rem)');
let cleanup = reduced.matches ? alignProfiles() : animateProfiles();
reduced.addEventListener('change', () => {
  cleanup();
  cleanup = reduced.matches ? alignProfiles() : animateProfiles();
});

function alignProfiles() {
  function align(event: Event) {
    const item = event.target;
    if (item instanceof HTMLDetailsElement && item.open && item.contains(document.activeElement)) {
      item.querySelector('summary')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  crew.addEventListener('toggle', align, true);
  return () => crew.removeEventListener('toggle', align, true);
}

function animateProfiles() {
  let animation: gsap.core.Timeline | undefined;
  let previous: HTMLElement | undefined;
  let selected = crew.querySelector<HTMLDetailsElement>('details[open]');
  let timer: number;
  let revision = 0;

  function finish() {
    revision++;
    clearTimeout(timer);
    animation?.revert();
    previous?.remove();
    previous = undefined;
  }

  function change(event: Event) {
    const summary = (event.target as Element).closest('summary');
    if (!summary || event.defaultPrevented) return;
    const item = summary.closest('details')!;
    finish();
    const id = revision;

    // Los details con el mismo nombre se cierran entre sí. Conservar solo
    // una copia visual del retrato hasta que se decodifique el siguiente.
    if (desktop.matches && selected?.open) {
      previous = selected.querySelector('.portrait')!.cloneNode(true) as HTMLElement;
      previous.classList.add('crew-previous');
      previous.setAttribute('aria-hidden', 'true');
      crew.append(previous);
    }
    selected = item.open ? null : item;
    const outgoing = previous;
    const timeline = gsap.timeline();
    animation = timeline;
    if (!selected) {
      if (outgoing)
        timeline.to(outgoing, { opacity: 0, duration: 0.35, onComplete: () => outgoing.remove() });
      return;
    }

    const image = item.querySelector('img')!;
    image.loading = 'eager';
    timeline.from(
      item.querySelectorAll('strong, p'),
      {
        opacity: 0,
        y: 9,
        duration: 0.38,
        stagger: 0.1,
        ease: 'power2.out',
      },
      0.16,
    );
    image
      .decode()
      .catch(() => {})
      .then(() => {
        if (revision !== id || !item.open) return;
        const at = timeline.time();
        timeline.from(image, { scale: 1.055, duration: 0.8, ease: 'power2.out' }, at);
        if (outgoing) {
          timeline.to(
            outgoing,
            { opacity: 0, duration: 0.6, ease: 'power1.inOut', onComplete: () => outgoing.remove() },
            at,
          );
        } else {
          timeline.from(image, { opacity: 0, duration: 0.45 }, at);
        }
      });

    // Al contraerse el perfil anterior, el nombre puede quedar sobre la pantalla.
    timer = window.setTimeout(() => {
      const top = summary.getBoundingClientRect().top;
      if (item.open && top < document.querySelector('header')!.offsetHeight) {
        summary.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    }, 410);
  }

  crew.addEventListener('click', change);
  return () => {
    crew.removeEventListener('click', change);
    finish();
  };
}

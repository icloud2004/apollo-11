import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function trackStages() {
  const links = document.querySelectorAll<HTMLAnchorElement>('.diagram a');
  const activePoint = () => window.matchMedia('(max-width: 720px) and (min-height: 651px)').matches
    ? '70%' : '50%';

  links.forEach((link) => {
    ScrollTrigger.create({
      trigger: link.hash,
      start: () => `top ${activePoint()}`,
      end: () => `bottom ${activePoint()}`,
      onToggle: ({ isActive }) => {
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      },
    });
  });
}

export function revealStages() {
  gsap.utils.toArray<HTMLElement>('.notes section').forEach((note) => {
    gsap.from(note.querySelectorAll('h3, p'), {
      y: 14, opacity: 0.75, stagger: 0.08, duration: 0.45,
      scrollTrigger: { trigger: note, start: 'top 90%', once: true },
    });
  });
}

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// GSAP revierte los estilos y elimina los disparadores si cambia la preferencia.
const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference) and (min-height: 531px)', () => {
  // La ruta y la nave comparten las coordenadas del viewBox.
  gsap.set('#craft', { visibility: 'visible', svgOrigin: '0 0', smoothOrigin: false });
  gsap.to('#craft', {
    motionPath: { path: '#transfer', autoRotate: true },
    ease: 'none',
    scrollTrigger: {
      trigger: '.flight',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    },
  });
  gsap.to('.orbit svg', {
    scale: 1.45,
    transformOrigin: '96% 45%',
    ease: 'power2.in',
    scrollTrigger: {
      trigger: '.milestones section:last-child',
      start: 'top 85%',
      end: 'bottom bottom',
      scrub: true,
    },
  });
});
media.add('all', () => {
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
});

media.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('#return .reunion img', {
    scale: 0.9,
    ease: 'none',
    scrollTrigger: { trigger: '.reunion', start: 'top bottom', end: 'center center', scrub: true },
  });
  gsap.from('#moonwalk blockquote span', {
    opacity: 0.25, y: 16, duration: 0.8, stagger: 0.35,
    scrollTrigger: { trigger: '#moonwalk blockquote', start: 'top 90%', once: true },
  });
  gsap.utils.toArray<HTMLElement>('.notes section').forEach((note) => {
    gsap.from(note.querySelectorAll('h3, p'), {
      y: 14, opacity: 0.5, stagger: 0.08, duration: 0.45,
      scrollTrigger: { trigger: note, start: 'top 90%', once: true },
    });
  });
  if (window.scrollY === 0 && !location.hash) {
    gsap.timeline({ defaults: { ease: 'power2.out' } })
      .from('.moon', { opacity: 0.45, duration: 1.25 })
      .from('.intro > *', { y: 16, opacity: 0.25, stagger: 0.1, duration: 0.65 }, 0);
  }

  // La escala individual conserva el translateY que posiciona la imagen en CSS.
  gsap.to('.moon', {
    css: { '--approach': 1.18 },
    ease: 'none',
    scrollTrigger: {
      trigger: '.cover',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  gsap.utils.toArray<HTMLElement>('.timeline article').forEach((row) => {
    gsap.from(row, {
      opacity: 0.35,
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      scrollTrigger: { trigger: row, start: 'top 95%', once: true },
    });
  });
});

if (import.meta.hot) import.meta.hot.dispose(() => media.revert());

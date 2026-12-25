import { gsap } from 'gsap';
import { reduced } from '../scripts/motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { animateIntro } from './intro';
import { animateChapters } from './chapters';
import { animateJourney } from './journey';
import { animateTotals } from './totals';
import { trackStages, revealStages } from './saturn';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// ScrollTrigger mide desde el inicio del documento y después restaura la posición.
// WebKit puede animar ese salto al cambiar la preferencia de movimiento.
const beginMeasure = () => document.documentElement.setAttribute('data-measuring', '');
const endMeasure = () => document.documentElement.removeAttribute('data-measuring');
ScrollTrigger.addEventListener('refreshInit', beginMeasure);
ScrollTrigger.addEventListener('refresh', endMeasure);

// GSAP revierte los estilos y elimina los disparadores si cambia la preferencia.
const media = gsap.matchMedia();
media.add('all', trackStages);
const effects = gsap.matchMedia();
function syncMotion() {
  effects.revert();
  if (!reduced.matches) {
    effects.add('(min-height: 531px) and (width > 820px)', () => animateJourney(false));
    effects.add('(min-height: 531px) and (max-width: 820px)', () => animateJourney(true));
    effects.add('all', animateTotals);
    effects.add('all', animateChapters);
    effects.add('all', animateDocumentary);
  }
}
syncMotion();
reduced.addEventListener('change', syncMotion);
function animateDocumentary() {
  animateIntro();
  revealStages();
  for (const trigger of ['.recovery', '.epilogue']) {
    gsap.from(`${trigger} img`, {
      opacity: 0.35,
      duration: 0.8,
      scrollTrigger: { trigger, start: 'top 85%', once: true },
    });
    gsap.from(`${trigger} > :not(img)`, {
      y: 14,
      duration: 0.65,
      stagger: 0.12,
      scrollTrigger: { trigger, start: 'top 85%', once: true },
    });
  }
  gsap.from('#moonwalk blockquote span', {
    opacity: 0.65,
    y: 16,
    duration: 0.8,
    stagger: 0.35,
    scrollTrigger: { trigger: '#moonwalk blockquote', start: 'top 90%', once: true },
  });
  gsap.from('#return .reunion img', {
    scale: 0.9,
    ease: 'none',
    scrollTrigger: { trigger: '.reunion', start: 'top bottom', end: 'center center', scrub: true },
  });
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    media.revert();
    effects.revert();
    reduced.removeEventListener('change', syncMotion);
    ScrollTrigger.removeEventListener('refreshInit', beginMeasure);
    ScrollTrigger.removeEventListener('refresh', endMeasure);
    endMeasure();
  });
}

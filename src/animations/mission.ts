import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { animateIntro } from './intro';
import { animateJourney } from './journey';
import { trackStages, revealStages } from './saturn';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// GSAP revierte los estilos y elimina los disparadores si cambia la preferencia.
const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference) and (min-height: 531px)', animateJourney);
media.add('all', trackStages);
media.add('(prefers-reduced-motion: no-preference)', () => {
  animateIntro();
  revealStages();
  gsap.from('#moonwalk blockquote span', {
    opacity: 0.65, y: 16, duration: 0.8, stagger: 0.35,
    scrollTrigger: { trigger: '#moonwalk blockquote', start: 'top 90%', once: true },
  });
  gsap.from('#return .reunion img', {
    scale: 0.9,
    ease: 'none',
    scrollTrigger: { trigger: '.reunion', start: 'top bottom', end: 'center center', scrub: true },
  });
});

if (import.meta.hot) import.meta.hot.dispose(() => media.revert());

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { animateIntro } from './intro';
import { animateJourney } from './journey';
import { animateTotals } from './totals';
import { trackStages, revealStages } from './saturn';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// GSAP revierte los estilos y elimina los disparadores si cambia la preferencia.
const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference) and (min-height: 531px)', animateJourney);
media.add('all', trackStages);
media.add('(prefers-reduced-motion: no-preference)', animateTotals);
media.add('(prefers-reduced-motion: no-preference)', () => {
  animateIntro();
  revealStages();
  for (const section of gsap.utils.toArray<HTMLElement>('main > section:not(.cover)')) {
    const heading = section.querySelector('h2');
    if (!heading) continue;
    gsap.from(heading, {
      opacity: 0.65,
      y: 12,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 72%', scrub: true },
    });
  }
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
});

if (import.meta.hot) import.meta.hot.dispose(() => media.revert());

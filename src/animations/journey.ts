import { gsap } from 'gsap';

export function animateJourney() {
  // La ruta y la nave comparten las coordenadas del viewBox.
  gsap.set('#craft', { visibility: 'visible', svgOrigin: '0 0', smoothOrigin: false });
  const flight = gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: {
      trigger: '.flight',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    },
  });
  flight
    .to('#craft', { motionPath: { path: '#transfer', autoRotate: true } })
    .to('#travelled', { attr: { 'stroke-dashoffset': 0 } }, 0);
  gsap.to('.orbit svg', {
    scale: 1.25,
    transformOrigin: '96% 45%',
    ease: 'power2.in',
    scrollTrigger: {
      trigger: '.milestones section:last-child',
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
    },
  });
}

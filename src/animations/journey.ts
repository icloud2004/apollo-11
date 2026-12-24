import { gsap } from 'gsap';

export function animateJourney() {
  // La ruta y la nave comparten las coordenadas del viewBox.
  gsap.set('#craft', {
    visibility: 'visible',
    svgOrigin: '0 0',
    smoothOrigin: false,
    motionPath: { path: '#transfer', autoRotate: true, end: 0 },
  });
  const label = document.querySelector<HTMLElement>('.flight-event')!;
  const events = gsap.utils.toArray<HTMLElement>('.milestones section');
  const updateLabel = () => {
    const point = innerHeight * (innerWidth <= 820 ? 0.65 : 0.5);
    const current = events.filter((el) => el.getBoundingClientRect().top <= point).at(-1) ?? events[0];
    const text = current.querySelector('h3')!.textContent;
    if (label.textContent !== text) label.textContent = text;
  };
  const flight = gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: {
      trigger: '.flight',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.25,
      onUpdate: updateLabel,
      onRefresh: updateLabel,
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
      scrub: 0.25,
    },
  });
  return () => {
    label.textContent = '';
  };
}

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function animateJourney(mobile: boolean) {
  // La ruta y la nave comparten las coordenadas del viewBox.
  gsap.set('#craft', {
    visibility: 'visible',
    svgOrigin: '0 0',
    smoothOrigin: false,
    motionPath: { path: '#transfer', autoRotate: true, end: 0 },
  });
  const label = document.querySelector<HTMLElement>('.flight-event')!;
  const events = gsap.utils.toArray<HTMLElement>('.milestones section');
  const flight = gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    paused: true,
  });
  flight
    .to('#craft', { motionPath: { path: '#transfer', autoRotate: true } })
    .to('#travelled', { attr: { 'stroke-dashoffset': 0 } }, 0);
  function sync() {
    const line = innerHeight * (mobile ? 0.65 : 0.5);
    const tops = events.map((el) => el.getBoundingClientRect().top);
    const index = Math.max(
      0,
      tops.findLastIndex((top) => top <= line),
    );
    const text = events[index].querySelector('h3')!.textContent;
    if (label.textContent !== text) label.textContent = text;
    if (!mobile) return;
    // Cada tramo termina cuando el siguiente hito alcanza la línea de lectura del MET.
    const next = tops[index + 1];
    const fraction =
      next === undefined ? 0 : gsap.utils.clamp(0, 1, (line - tops[index]) / (next - tops[index]));
    flight.progress((index + fraction) / (events.length - 1));
  }
  ScrollTrigger.create({
    trigger: '.flight',
    start: mobile ? 'top bottom' : 'top top',
    end: mobile ? 'bottom top' : 'bottom bottom',
    ...(mobile ? {} : { animation: flight, scrub: 0.25 }),
    onUpdate: sync,
    onRefresh: sync,
  });
  gsap.to('.orbit svg', {
    scale: mobile ? 1.04 : 1.25,
    transformOrigin: '96% 45%',
    ease: 'power2.in',
    scrollTrigger: {
      trigger: '.milestones section:last-child',
      start: 'top bottom',
      end: mobile ? 'top 65%' : 'bottom bottom',
      scrub: mobile ? true : 0.25,
    },
  });
  return () => {
    label.textContent = '';
  };
}

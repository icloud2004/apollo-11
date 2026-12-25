import { gsap } from 'gsap';

const openedAtTop =
  !location.hash && window.scrollY === 0 && document.documentElement.dataset.motion === 'full';
let entered = false;

export function animateIntro() {
  if (openedAtTop && !entered && window.scrollY === 0 && !location.hash) {
    entered = true;
    // Las texturas tienen su propio fundido si la conexión tarda en entregarlas.
    gsap
      .timeline({ defaults: { ease: 'power2.out' } })
      .from('.earth', { '--earth-light': 0, duration: 0.95 }, 0.3)
      .from('.moon', { opacity: 0, duration: 1.15 }, 0.6)
      .from(
        '.intro .mission-date, .intro h1',
        { y: 12, opacity: 0.55, stagger: 0.07, duration: 0.7 },
        0.9,
      )
      .from('.intro p:last-child', { y: 9, opacity: 0.6, duration: 0.6 }, 1.2)
      .from('.mission > .explore', { opacity: 0.65, duration: 0.5 }, 1.5);
  }

  gsap.to('.earth', {
    '--recession': 1,
    autoAlpha: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.cover', start: 'top top', end: '24% top', scrub: true },
  });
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
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      scrollTrigger: { trigger: row, start: 'top 95%', once: true },
    });
  });
}

import { gsap } from 'gsap';

export function animateIntro() {
  if (window.scrollY === 0 && !location.hash) {
    gsap
      .timeline({ defaults: { ease: 'power2.out' } })
      .from('.moon', { opacity: 0.45, duration: 1.25 })
      .from('.intro > *', { y: 16, opacity: 0.75, stagger: 0.1, duration: 0.65 }, 0);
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
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      scrollTrigger: { trigger: row, start: 'top 95%', once: true },
    });
  });
}

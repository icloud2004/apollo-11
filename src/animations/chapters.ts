import { gsap } from 'gsap';

export function animateChapters() {
  const originals = new Map<HTMLHeadingElement, Node>();
  for (const heading of document.querySelectorAll<HTMLHeadingElement>('main > section h2')) {
    if (heading.childNodes.length !== 1 || !(heading.firstChild instanceof Text)) continue;
    originals.set(heading, heading.firstChild);
    // Los espacios siguen siendo texto para conservar los saltos de línea y el nombre accesible.
    const words = (heading.textContent ?? '')
      .trim()
      .split(/\s+/)
      .map((text) => {
        const word = document.createElement('span');
        word.textContent = text;
        word.style.display = 'inline-block';
        return word;
      });
    heading.replaceChildren(...words.flatMap((word, i) => (i ? [' ', word] : [word])));
    gsap.from(words, {
      yPercent: 24,
      opacity: 0.62,
      ease: 'power1.out',
      duration: 1,
      stagger: { amount: 0.55 },
      scrollTrigger: { trigger: heading, start: 'top bottom', end: 'top 72%', scrub: true },
    });
  }

  // Cada bloque termina de entrar antes de llegar a la zona central de lectura.
  for (const block of document.querySelectorAll(
    '#launch .brief, #landing .descent > div:last-child, #return .reunion > div',
  )) {
    gsap.from(block.querySelectorAll(':scope > time, :scope > p:not(.coordinates)'), {
      y: 12,
      opacity: 0.82,
      ease: 'power1.out',
      stagger: 0.12,
      scrollTrigger: { trigger: block, start: 'top 94%', end: 'top 65%', scrub: true },
    });
  }

  return () => {
    for (const [heading, original] of originals) heading.replaceChildren(original);
  };
}

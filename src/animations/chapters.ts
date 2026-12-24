import { gsap } from 'gsap';

export function animateChapters() {
  const originals = new Map<HTMLHeadingElement, Node>();
  // Registrar también las animaciones creadas después de la carga para poder revertirlas.
  const context = gsap.context(() => {});
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        context.add(() => {
          if (target instanceof HTMLHeadingElement) animateHeading(target);
          else animateBlock(target);
        });
      }
    },
    { rootMargin: '100% 0px' },
  );
  for (const heading of document.querySelectorAll<HTMLHeadingElement>('main > section h2')) {
    observer.observe(heading);
  }
  function animateHeading(heading: HTMLHeadingElement) {
    if (heading.childNodes.length !== 1 || !(heading.firstChild instanceof Text)) return;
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
    observer.observe(block);
  }
  function animateBlock(block: Element) {
    gsap.from(block.querySelectorAll(':scope > time, :scope > p:not(.coordinates)'), {
      y: 12,
      opacity: 0.82,
      ease: 'power1.out',
      stagger: 0.12,
      scrollTrigger: { trigger: block, start: 'top 94%', end: 'top 65%', scrub: true },
    });
  }

  return () => {
    observer.disconnect();
    context.revert();
    for (const [heading, original] of originals) heading.replaceChildren(original);
  };
}

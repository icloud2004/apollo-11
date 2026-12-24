import { gsap } from 'gsap';
import { sampleGrams, sampleWeight } from '../data/mission';

function clock(seconds: number, hourDigits: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours, minutes, seconds % 60]
    .map((part, index) => String(part).padStart(index === 0 ? hourDigits : 2, '0'))
    .join(':');
}

export function animateTotals() {
  const counters = document.querySelectorAll<HTMLElement>('.finale .counter');
  counters.forEach((counter, index) => {
    const row = counter.closest('dd')!;
    const duration = row.querySelector('time')?.textContent?.trim();
    // Contar en segundos para que minutos y segundos nunca superen 59.
    const target = duration
      ? duration.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
      : sampleGrams;
    const value = { amount: 0 };
    function paint() {
      const amount = Math.floor(value.amount);
      counter.textContent = duration
        ? clock(amount, duration.indexOf(':'))
        : sampleWeight(amount, document.documentElement.lang);
    }
    paint();
    counter.hidden = false;
    gsap.to(value, {
      amount: target,
      duration: 1.4,
      delay: index * 0.12,
      ease: 'power2.out',
      scrollTrigger: { trigger: row, start: 'top 92%', once: true },
      onUpdate: paint,
      onComplete: () => {
        counter.hidden = true;
      },
    });
  });
  return () =>
    counters.forEach((counter) => {
      counter.hidden = true;
    });
}

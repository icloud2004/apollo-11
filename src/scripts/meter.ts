// El analizador lee la pista existente. El sonido conserva su salida directa.
export function setupMeter(audio: HTMLAudioElement, toggle: HTMLButtonElement, mix?: GainNode) {
  const bars = Array.from(toggle.querySelectorAll<SVGPathElement>('path[data-height]'));
  const heights = bars.map((bar) => Number(bar.dataset.height));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bins = new Uint8Array(512);
  const bands = [1, 3, 6, 13, 32, 90];
  let context: AudioContext | undefined = mix?.context as AudioContext | undefined;
  let effects = false;
  let analyser: AnalyserNode | undefined;
  let frame = 0;
  let last = 0;
  const fallback: Animation[] = [];

  function indicatePlayback() {
    bars.forEach((bar, i) => {
      fallback.push(
        bar.animate([{ transform: 'scaleY(0.4)' }, { transform: `scaleY(${16 / heights[i]})` }], {
          duration: 340 + ((i * 137) % 290),
          direction: 'alternate',
          iterations: Infinity,
          easing: 'ease-in-out',
        }),
      );
    });
  }

  function draw(now: number) {
    if (!analyser || reduced.matches || (audio.paused && !effects) || document.hidden) return reset();
    frame = requestAnimationFrame(draw);
    if (now - last < 65) return;
    last = now;
    analyser.getByteFrequencyData(bins);
    bars.forEach((bar, i) => {
      let peak = 0;
      for (let bin = bands[i]; bin < bands[i + 1]; bin++) peak = Math.max(peak, bins[bin]);
      const level = Math.min(1, (peak / 255) * (1.1 + i * 0.16));
      const height = 3 + level ** 2 * (i % 2 ? 17 : 12);
      bar.style.transform = `scaleY(${height / heights[i]})`;
    });
  }

  function reset() {
    cancelAnimationFrame(frame);
    fallback.splice(0).forEach((animation) => animation.cancel());
    for (const bar of bars) bar.style.removeProperty('transform');
  }

  function start() {
    reset();
    if (reduced.matches || (audio.paused && !effects) || document.hidden) return;
    if (!window.AudioContext) return indicatePlayback();
    try {
      context ??= new AudioContext();
      if (context.state !== 'running') return indicatePlayback();
      if (!analyser) {
        const meter = context.createAnalyser();
        meter.fftSize = bins.length * 2;
        meter.smoothingTimeConstant = 0.65;
        meter.maxDecibels = -24;
        const source = context.createMediaElementSource(audio);
        source.connect(mix ?? context.destination);
        (mix ?? source).connect(meter);
        analyser = meter;
      }
      frame = requestAnimationFrame(draw);
    } catch {
      indicatePlayback();
    }
  }
  toggle.addEventListener('click', () => {
    if (mix || reduced.matches || !audio.paused || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      void context.resume().then(start).catch(reset);
    } catch {
      reset();
    }
  });
  audio.addEventListener('playing', start);
  const pause = () => {
    if (!effects) reset();
  };
  audio.addEventListener('waiting', pause);
  audio.addEventListener('pause', pause);
  reduced.addEventListener('change', start);
  return (active: boolean) => {
    if (effects === active) return;
    effects = active;
    start();
  };
}

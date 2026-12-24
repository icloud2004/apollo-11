import { setupMeter } from '../scripts/meter';

export function cockpit() {
  let mix: GainNode | undefined;
  let meter: ReturnType<typeof setupMeter> | undefined;
  const button = document.querySelector<HTMLButtonElement>('#sound')!;
  const caption = document.querySelector<HTMLElement>('#caption')!;
  const files = ['open', 'close', 'contact', 'thrust', 'landed'] as const;
  type Clip = (typeof files)[number];
  const buffers = new Map<Clip, AudioBuffer>();
  const active = new Set<AudioBufferSourceNode>();
  let ctx: AudioContext | undefined,
    enabled = false,
    engine: GainNode | undefined;
  let previous: string | null = null,
    nextTone = 0,
    timer = 0;
  const ambient = new Audio();
  let engineVolume = 0;
  ambient.loop = true;
  ambient.volume = 0.12;
  try {
    enabled = localStorage.getItem('eagle-sound') === 'on';
  } catch {
    /* Opcional */
  }
  function paint() {
    button.setAttribute('aria-pressed', String(enabled));
    button.title = document.documentElement.lang === 'en' ? 'Sound' : 'Sonido';
  }
  function play(name: Clip, volume: number, rate = 1) {
    const buffer = buffers.get(name);
    if (!enabled || document.hidden || !ctx || !buffer) return;
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = name === 'thrust';
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain).connect(mix ?? ctx.destination);
    active.add(source);
    meter?.(true);
    source.onended = () => {
      if (active.delete(source) && name === 'landed') caption.hidden = true;
      if (!active.size) meter?.(false);
    };
    source.start();
    if (name === 'landed') caption.hidden = false;
    return gain;
  }
  function stop() {
    clearTimeout(timer);
    for (const source of active) source.stop();
    active.clear();
    meter?.(false);
    engine = undefined;
    engineVolume = 0;
    ambient.pause();
    caption.hidden = true;
    previous = null;
  }
  async function unlock() {
    if (!enabled || document.hidden || !window.AudioContext) return;
    if (!ctx) {
      try {
        ctx = new AudioContext();
      } catch {
        enabled = false;
        button.disabled = true;
        paint();
        return;
      }
      const context = ctx;
      mix = context.createGain();
      mix.connect(context.destination);
      meter = setupMeter(ambient, button, mix);
      for (const file of files) {
        void fetch(`/audio/${file}.mp3`)
          .then((r) => r.arrayBuffer())
          .then((data) => context.decodeAudioData(data))
          .then((buffer) => buffers.set(file, buffer))
          .catch(() => {});
      }
    }
    await ctx.resume().catch(() => {});
    if (enabled && !document.hidden && document.body.dataset.phase === 'ready') {
      if (!ambient.src) ambient.src = '/audio/ambient.mp3';
      void ambient.play().catch(() => {});
    }
  }
  button.disabled = !window.AudioContext;
  if (button.disabled) enabled = false;
  paint();
  button.onclick = () => {
    enabled = !enabled;
    paint();
    try {
      localStorage.setItem('eagle-sound', enabled ? 'on' : 'off');
    } catch {
      /* Opcional */
    }
    if (enabled) void unlock();
    else stop();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
      void ctx?.suspend();
    } else if (ctx) void unlock();
  });
  window.addEventListener('pagehide', stop);
  return {
    reset(start: boolean) {
      stop();
      if (start || ctx) void unlock();
      nextTone = performance.now() + 950;
      if (start) timer = window.setTimeout(() => play('open', 0.14), 350);
    },
    flight(power: boolean, tilt: number, warning: string | null) {
      if (!enabled || document.hidden || !ctx) return;
      if (!engine && (power || tilt)) engine = play('thrust', 0);
      const volume = power ? 0.55 : tilt ? 0.16 : 0;
      if (engine && engineVolume !== volume) {
        engineVolume = volume;
        engine.gain.setTargetAtTime(volume, ctx.currentTime, 0.055);
      }
      if (warning && warning !== previous && performance.now() > nextTone) {
        const urgent = ['lift', 'empty', 'low'].includes(warning);
        play(urgent ? 'close' : 'open', urgent ? 0.24 : 0.13);
        nextTone = performance.now() + 1400;
      }
      previous = warning;
    },
    result(success: boolean, touched: boolean) {
      stop();
      if (!enabled || document.hidden) return;
      if (touched) play('contact', success ? 0.26 : 0.7, success ? 1 : 0.8);
      timer = window.setTimeout(
        () => {
          play('close', success ? 0.14 : 0.15);
          if (success) timer = window.setTimeout(() => play('landed', 0.85), 300);
        },
        success ? 720 : 650,
      );
    },
  };
}

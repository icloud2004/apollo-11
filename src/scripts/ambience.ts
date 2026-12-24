import { setupMeter } from './meter';

export function setupAmbience(toggle: HTMLButtonElement, videos: HTMLVideoElement[]) {
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  if (audio instanceof HTMLAudioElement) setupMeter(audio, toggle);
  let enabled = false;
  let fade = 0;
  let request = 0;

  function setEnabled(value: boolean) {
    enabled = value;
    toggle.setAttribute('aria-pressed', String(value));
    try {
      localStorage.setItem('apollo-ambience', String(value));
    } catch {
      // La preferencia aún funciona durante esta visita.
    }
    sync();
  }

  function stop() {
    request++;
    cancelAnimationFrame(fade);
    audio.pause();
  }

  function fadeIn() {
    cancelAnimationFrame(fade);
    const start = performance.now();
    function step(now: number) {
      const progress = Math.max(0, Math.min(1, (now - start) / 3000));
      audio.volume = 0.25 * progress;
      if (progress < 1) fade = requestAnimationFrame(step);
    }
    fade = requestAnimationFrame(step);
  }

  function sync() {
    // El vídeo tiene prioridad incluso silenciado, en espera de datos o con controles nativos.
    if (!enabled || document.hidden || videos.some((video) => !video.paused && !video.ended)) {
      stop();
      return;
    }
    if (!audio.paused) return;
    if (!audio.src) audio.src = toggle.dataset.track!;
    audio.volume = 0;
    const token = ++request;
    audio
      .play()
      .then(() => {
        if (token === request) fadeIn();
      })
      .catch(() => {
        if (token !== request) return;
        enabled = false;
        toggle.setAttribute('aria-pressed', 'false');
        stop();
      });
  }

  toggle.onclick = () => setEnabled(!enabled);
  toggle.hidden = false;
  for (const video of videos) {
    video.addEventListener('play', stop);
    video.addEventListener('pause', sync);
    video.addEventListener('ended', sync);
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => {
    stop();
    for (const video of videos) video.pause();
  });
  window.addEventListener('pageshow', sync);
  try {
    enabled = localStorage.getItem('apollo-ambience') === 'true';
  } catch {
    // El sonido permanece apagado por defecto.
  }
  toggle.setAttribute('aria-pressed', String(enabled));
  sync();
}

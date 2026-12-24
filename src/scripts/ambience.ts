const scenes: Record<string, string> = {
  apollo: 'space',
  mission: 'flight',
  'crew-title': 'human',
  saturn: 'flight',
  launch: 'flight',
  journey: 'space',
  landing: 'flight',
  return: 'human',
};

export function setupAmbience(toggle: HTMLButtonElement, videos: HTMLVideoElement[]) {
  const sky = document.querySelector<HTMLElement>('#space')!;
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  let enabled = false;
  let track = '';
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

  function ramp(target: number, done?: () => void) {
    cancelAnimationFrame(fade);
    const from = audio.volume;
    const start = performance.now();
    const duration = target ? 3000 : 650;
    function step(now: number) {
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      audio.volume = from + (target - from) * progress;
      if (progress < 1) fade = requestAnimationFrame(step);
      else done?.();
    }
    fade = requestAnimationFrame(step);
  }

  function sync() {
    // El vídeo tiene prioridad incluso silenciado, en espera de datos o con controles nativos.
    if (!enabled || document.hidden || videos.some((video) => !video.paused && !video.ended)) {
      stop();
      return;
    }
    const next = scenes[sky.dataset.scene ?? 'apollo'];
    if (!audio.paused) {
      if (next === track) ramp(0.25);
      else
        ramp(0, () => {
          stop();
          sync();
        });
      return;
    }
    // La caminata y los créditos quedan en silencio.
    if (!next) return;
    if (track !== next) {
      track = next;
      audio.src = `/audio/${track}.mp3`;
    }
    audio.volume = 0;
    const token = ++request;
    audio
      .play()
      .then(() => {
        if (token === request) ramp(0.25);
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
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', sync);
  new MutationObserver(sync).observe(sky, { attributes: true, attributeFilter: ['data-scene'] });
  try {
    enabled = localStorage.getItem('apollo-ambience') === 'true';
  } catch {
    // El sonido permanece apagado por defecto.
  }
  toggle.setAttribute('aria-pressed', String(enabled));
  sync();
}

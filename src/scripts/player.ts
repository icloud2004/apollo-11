function format(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function state(button: HTMLButtonElement, active: boolean) {
  const label = (active ? button.dataset.on : button.dataset.off)!;
  button.toggleAttribute('data-active', active);
  button.setAttribute('aria-label', label);
  button.title = label;
}

function setup(frame: HTMLElement) {
  const video = frame.querySelector('video')!;
  const deck = frame.querySelector<HTMLElement>('.deck')!;
  const play = deck.querySelector<HTMLButtonElement>('.play')!;
  const sound = deck.querySelector<HTMLButtonElement>('.sound')!;
  const volume = deck.querySelector<HTMLInputElement>('.volume')!;
  const seek = deck.querySelector<HTMLInputElement>('.seek')!;
  const elapsed = deck.querySelector<HTMLElement>('.elapsed')!;
  const duration = deck.querySelector<HTMLElement>('.duration')!;
  const captions = deck.querySelector('select')!;
  const full = deck.querySelector<HTMLButtonElement>('.full')!;
  const native = frame.querySelector<HTMLButtonElement>('.native')!;

  function useNative(enabled: boolean) {
    video.controls = enabled;
    deck.hidden = enabled;
    native.textContent = (enabled ? native.dataset.on : native.dataset.off)!;
    if (enabled && document.fullscreenElement === frame) void document.exitFullscreen();
  }
  function toggle() {
    if (video.paused) {
      video.play().catch((error) => {
        if (error.name !== 'AbortError') useNative(true);
      });
    } else video.pause();
  }
  function syncTime() {
    elapsed.textContent = format(video.currentTime);
    if (!Number.isFinite(video.duration)) return;
    duration.textContent = ` / ${format(video.duration)}`;
    seek.disabled = false;
    seek.max = String(video.duration);
    seek.value = String(video.currentTime);
    seek.style.setProperty('--fill', `${(100 * video.currentTime) / video.duration}%`);
    seek.setAttribute('aria-valuetext', `${elapsed.textContent}${duration.textContent}`);
  }
  function syncSound() {
    volume.value = String(video.muted ? 0 : video.volume);
    volume.style.setProperty('--fill', `${100 * volume.valueAsNumber}%`);
    state(sound, !video.muted && video.volume > 0);
  }
  function syncCaptions() {
    captions.value =
      Array.from(video.textTracks).find((track) => track.mode === 'showing')?.language ?? '';
  }

  play.onclick = toggle;
  video.addEventListener('click', () => {
    if (!video.controls) toggle();
  });
  native.onclick = () => useNative(!video.controls);
  seek.oninput = () => {
    video.currentTime = seek.valueAsNumber;
    syncTime();
  };
  sound.onclick = () => {
    const audible = !video.muted && video.volume > 0;
    if (!video.volume) video.volume = 1;
    video.muted = audible;
  };
  volume.oninput = () => {
    video.volume = volume.valueAsNumber;
    video.muted = volume.valueAsNumber === 0;
    syncSound();
  };
  function selectCaptions() {
    for (const track of video.textTracks) {
      track.mode = track.language === captions.value ? 'showing' : 'disabled';
    }
  }
  captions.onchange = selectCaptions;
  full.hidden = !document.fullscreenEnabled;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement === frame) await document.exitFullscreen();
      else await frame.requestFullscreen();
    } catch {
      useNative(true);
    }
  };
  document.addEventListener('fullscreenchange', () => state(full, document.fullscreenElement === frame));
  for (const event of ['play', 'pause', 'ended']) {
    video.addEventListener(event, () => state(play, !video.paused));
  }
  for (const event of ['durationchange', 'timeupdate', 'seeked'])
    video.addEventListener(event, syncTime);
  video.addEventListener('volumechange', syncSound);
  video.textTracks.addEventListener('change', syncCaptions);
  video.addEventListener('error', () => useNative(true));
  syncTime();
  syncSound();
  state(play, !video.paused);
  state(full, false);
  native.hidden = false;
  useNative(Boolean(video.error));
  // WebKit puede ignorar el atributo default al retirar los controles nativos.
  if (!video.controls) selectCaptions();
}

document.querySelectorAll<HTMLElement>('.film-frame').forEach(setup);

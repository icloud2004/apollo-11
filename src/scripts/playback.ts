const videos = document.querySelectorAll<HTMLVideoElement>('main video');
const toggle = document.querySelector<HTMLButtonElement>('#ambience[data-ready]');
if (toggle) {
  import('./ambience').then(({ setupAmbience }) => setupAmbience(toggle, Array.from(videos)));
}

for (const video of videos) {
  video.addEventListener('play', () => {
    for (const other of videos) {
      if (other !== video) other.pause();
    }
  });
}

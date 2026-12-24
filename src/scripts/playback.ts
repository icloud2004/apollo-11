const videos = document.querySelectorAll<HTMLVideoElement>('main video');

for (const video of videos) {
  video.addEventListener('play', () => {
    for (const other of videos) {
      if (other !== video) other.pause();
    }
  });
}

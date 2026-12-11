(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.ai-model-preview').forEach(box => {
    const video = box.querySelector('video');
    if (!video) return;
    video.muted = true;
    let loaded = false;
    let usedFallback = false;
    const start = () => {
      if (!loaded) { video.src = video.dataset.src; loaded = true; }
      video.play().catch(() => box.classList.remove('is-playing'));
    };
    video.addEventListener('playing', () => box.classList.add('is-playing'));
    video.addEventListener('error', () => {
      box.classList.remove('is-playing');
      if (!usedFallback && video.dataset.fallback) {
        usedFallback = true;
        video.src = video.dataset.fallback;
        video.play().catch(() => box.classList.remove('is-playing'));
      }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) start();
          else video.pause();
        });
      }, {threshold: 0.1}).observe(box);
    } else start();
  });
})();
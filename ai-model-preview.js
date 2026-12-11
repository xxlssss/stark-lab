(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = document.querySelectorAll('.ai-production-art[data-media-loading]');
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => {
      const video = target.querySelector('video');
      if (video && target.classList.contains('media-ready') && !reduced.matches) {
        if (isIntersecting) video.play().catch(() => {});
        else video.pause();
      }
    });
  }, {threshold:.1}) : null;
  async function download(url, paint) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP '+response.status);
    const total = Number(response.headers.get('Content-Length'));
    if (!response.body) { paint(99); return response.blob(); }
    const reader = response.body.getReader(), chunks = [];
    let received = 0;
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      chunks.push(value); received += value.byteLength;
      if (total > 0) paint(Math.min(99, Math.floor(received / total * 100)));
      else paint(99);
    }
    return new Blob(chunks,{type:response.headers.get('Content-Type') || (url.endsWith('.mov')?'video/quicktime':url.endsWith('.mp4')?'video/mp4':'image/png')});
  }
  cards.forEach(async box => {
    const media = box.querySelector('img,video');
    if (!media) return;
    const meter = box.querySelector('.ai-media-loader');
    const value = meter.querySelector('.ai-media-value');
    const fill = meter.querySelector('.ai-media-fill');
    const paint = n => {
      value.textContent = n === null ? '…' : String(n).padStart(3,'0')+'%';
      fill.style.transform = 'scaleX('+(n === null ? 0 : n/100)+')';
      if(n === null) meter.removeAttribute('aria-valuenow');
      else meter.setAttribute('aria-valuenow',String(n));
    };
    const video = media.tagName === 'VIDEO';
    async function load(url) {
      paint(0);
      const blob = await download(url,paint);
      const objectURL = URL.createObjectURL(blob);
      try {
        if (video) {
          media.muted = true;
          await new Promise((resolve,reject) => {
            const clean = () => {media.removeEventListener('loadeddata',ready);media.removeEventListener('error',fail);};
            const ready = () => {clean();resolve();};
            const fail = () => {clean();reject(new Error('Video decode failed'));};
            media.addEventListener('loadeddata',ready);
            media.addEventListener('error',fail);
            media.src = objectURL; media.load();
            if(media.readyState >= 2) ready();
          });
        } else {
          media.src = objectURL;
          await media.decode();
        }
      } catch(e) { URL.revokeObjectURL(objectURL); throw e; }
      paint(100);
      box.classList.add('media-ready');
      box.removeAttribute('aria-busy');
      meter.hidden = true;
      if (video) {
        if (observer) observer.observe(box);
        else if (!reduced.matches) media.play().catch(() => {});
      }
    }
    try { await load(media.dataset.src); }
    catch(e) {
      try { if(!media.dataset.fallback) throw e; await load(media.dataset.fallback); }
      catch(e) { value.textContent = '—'; meter.setAttribute('aria-label','Media unavailable'); meter.removeAttribute('aria-valuenow'); box.removeAttribute('aria-busy'); }
    }
  });
})();
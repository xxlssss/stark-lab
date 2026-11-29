(() => {
  const curtain = document.getElementById('intro-curtain');
  const counter = curtain.querySelector('.intro-progress span');
  const totalDuration = 800;
  const exitDuration = 330; // Matches the CSS transition.
  const duration = totalDuration - exitDuration;
  let frame;
  let exitTimer;
  let hideTimer;
  let generation = 0;

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.back-to-top')?.addEventListener('click', backToTop);
    // The 3D keyboard loads independently; it never gates the intro.
    import('./keyboard.js?v=printed-logo').catch(() => {});
  }, { once: true });

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let headline;
  let scale = 1;
  let scaleFrame = 0;
  let previousTime = 0;
  let scrollRange = 1;

  function paintScale(now) {
    const progress = Math.max(0, Math.min(1, window.scrollY / scrollRange));
    const target = motion.matches ? 1 : 1 - .28 * progress;
    const elapsed = previousTime ? now - previousTime : 16;
    previousTime = now;
    scale += (target - scale) * (1 - Math.exp(-elapsed / 100));
    if (motion.matches || Math.abs(target - scale) < .0002) scale = target;
    headline.style.transform = `scale(${scale})`;
    scaleFrame = scale === target ? 0 : requestAnimationFrame(paintScale);
    if (!scaleFrame) previousTime = 0;
  }

  function syncScale() {
    if (headline && !scaleFrame) scaleFrame = requestAnimationFrame(paintScale);
  }

  function measureHeadline() {
    if (!headline.getClientRects().length) return;
    const parent = headline.parentElement.getBoundingClientRect();
    scrollRange = Math.max(window.innerHeight * .45, parent.bottom + window.scrollY);
    syncScale();
  }

  document.addEventListener('DOMContentLoaded', () => {
    headline = document.getElementById('hero-title');
    headline.style.transformOrigin = 'left center';
    new ResizeObserver(measureHeadline).observe(headline.parentElement);
    measureHeadline();
  }, { once: true });
  window.addEventListener('scroll', syncScale, {passive: true});
  window.addEventListener('resize', () => { if (headline) measureHeadline(); });
  motion.addEventListener('change', syncScale);

  function backToTop() {
    document.querySelector('.site-header .brand').focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: motion.matches ? 'instant' : 'smooth'});
  }

  function showCurtain() {
    const run = ++generation;
    cancelAnimationFrame(frame);
    clearTimeout(exitTimer);
    clearTimeout(hideTimer);
    curtain.classList.remove('is-leaving');
    counter.textContent = '001';
    curtain.hidden = false;
    const start = performance.now();
    let leaving = false;

    function hide() {
      if (run !== generation) return;
      cancelAnimationFrame(frame);
      clearTimeout(exitTimer);
      counter.textContent = '100';
      curtain.hidden = true;
    }

    function leave() {
      if (run !== generation || leaving) return;
      leaving = true;
      cancelAnimationFrame(frame);
      counter.textContent = '100';
      if (performance.now() - start >= totalDuration || motion.matches) {
        hide();
        return;
      }
      curtain.classList.add('is-leaving');
      if (headline && isHome()) {
        scale = .72;
        previousTime = performance.now();
        headline.style.transform = 'scale(.72)';
        syncScale();
      }
    }

    function advance(now) {
      if (run !== generation || leaving) return;
      const elapsed = now - start;
      if (elapsed >= totalDuration) return hide();
      if (elapsed >= duration) return leave();
      counter.textContent = String(Math.max(1, Math.min(99, 1 + Math.floor(99 * elapsed / duration)))).padStart(3, '0');
      frame = requestAnimationFrame(advance);
    }

    // Set both timers from the same start: the final deadline never waits for a frame or asset.
    hideTimer = setTimeout(hide, totalDuration);
    exitTimer = setTimeout(leave, duration);
    frame = requestAnimationFrame(advance);
  }

  const isHome = () => !location.hash || location.hash === '#home';
  window.addEventListener('hashchange', () => {
    if (isHome()) showCurtain();
  });
  // Same-hash links do not fire hashchange.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || location.hash !== '#home') return;
    if (event.target.closest('a[href="#home"]')) showCurtain();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && isHome()) showCurtain();
  });
  showCurtain();
})();

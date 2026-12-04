(() => {
  const scene = document.getElementById('scene');
  const meter = scene.querySelector('.keyboard-loader');
  const value = meter.querySelector('.keyboard-loader-value');
  const fill = meter.querySelector('.keyboard-loader-fill');
  let shown = 1;
  let stage = 1;
  let completion = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  let lastTime = performance.now();
  let lastPercent = -1;

  function paint(progress) {
    const percent = Math.floor(progress);
    if (percent !== lastPercent) {
      value.textContent = String(percent).padStart(3, '0') + '%';
      meter.setAttribute('aria-valuenow', String(percent));
      lastPercent = percent;
    }
    // Render fractional progress so the bar moves smoothly between whole numbers.
    fill.style.transform = 'scaleX(' + progress / 100 + ')';
  }

  function advance(now) {
    const elapsed = Math.min(50, Math.max(0, now - lastTime)) / 1000;
    lastTime = now;
    if (completion) {
      const t = Math.min(1, Math.max(0, (now - completion.start) / completion.duration));
      shown = completion.from + (100 - completion.from) * (1 - Math.pow(1 - t, 3));
      paint(shown);
      if (t >= 1) {
        stopProgress();
        frame = requestAnimationFrame(reveal);
        return;
      }
    } else {
      // Estimated progress continues during network waits, capped at 99%.
      const baseRate = shown < 80 ? 26 : shown < 94 ? 17 : 10;
      const boost = Math.min(10, Math.max(0, stage - shown) * .16);
      shown = Math.min(99, shown + (baseRate + boost) * elapsed);
      paint(shown);
    }
    frame = requestAnimationFrame(advance);
  }

  function setTarget(event) {
    if (Number.isFinite(event.detail)) stage = Math.max(stage, Math.min(99, event.detail));
  }

  function reveal() {
    scene.classList.remove('keyboard-loading');
    meter.hidden = true;
  }

  function stopProgress() {
    cancelAnimationFrame(frame);
    window.removeEventListener('keyboard:progress', setTarget);
    window.removeEventListener('keyboard:first-frame', finish);
  }

  function finish() {
    if (completion) return;
    if (reducedMotion.matches) {
      stopProgress();
      paint(100);
      reveal();
      return;
    }
    // Complete within 250ms of the actual first frame, or sooner near 99%.
    completion = {
      from: shown,
      start: performance.now(),
      duration: Math.min(250, Math.max(70, (100 - shown) * 3))
    };
  }

  scene.classList.add('keyboard-loading');
  meter.hidden = false;
  paint(1);
  window.addEventListener('keyboard:progress', setTarget);
  window.addEventListener('keyboard:first-frame', finish, { once: true });
  frame = requestAnimationFrame(advance);
  // Start after parsing so every key control exists, independently of the intro timer.
  document.addEventListener('DOMContentLoaded', () => {
    import('./keyboard.js?v=stark-lab-2-rocket-small').catch(() => {
      stopProgress();
      reveal();
    });
  }, { once: true });
})();

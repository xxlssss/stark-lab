(() => {
  const scene = document.getElementById('scene');
  const meter = scene.querySelector('.keyboard-loader');
  const value = meter.querySelector('.keyboard-loader-value');
  const fill = meter.querySelector('.keyboard-loader-fill');
  let shown = 1;
  let target = 38;
  let frame;
  let lastTime = performance.now();

  function paint(percent) {
    value.textContent = String(percent).padStart(3, '0') + '%';
    meter.setAttribute('aria-valuenow', String(percent));
    fill.style.transform = 'scaleX(' + percent / 100 + ')';
  }

  function advance(now) {
    const elapsed = now - lastTime;
    lastTime = now;
    shown += (target - shown) * (1 - Math.exp(-elapsed / 520));
    paint(Math.round(shown));
    if (target - shown > .1) frame = requestAnimationFrame(advance);
    else frame = undefined;
  }

  function setTarget(event) {
    target = event.detail;
    if (frame === undefined) {
      lastTime = performance.now();
      frame = requestAnimationFrame(advance);
    }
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
    stopProgress();
    paint(100);
    setTimeout(reveal, 160);
  }

  scene.classList.add('keyboard-loading');
  meter.hidden = false;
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

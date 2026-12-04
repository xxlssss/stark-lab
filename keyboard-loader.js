(() => {
  const scene = document.getElementById('scene');
  const meter = scene.querySelector('.keyboard-loader');
  const value = meter.querySelector('.keyboard-loader-value');
  const fill = meter.querySelector('.keyboard-loader-fill');
  let shown = 1;
  let stage = 1;
  let ready = false;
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
    const ceiling = ready ? 100 : 99;
    // Estimated visual progress continues during network waits; real milestones
    // gently accelerate it, but only the first rendered frame unlocks 100%.
    const baseRate = shown < 80 ? 26 : shown < 94 ? 17 : 10;
    const boost = Math.min(10, Math.max(0, stage - shown) * .16);
    const rate = ready ? 65 : baseRate + boost;
    shown = Math.min(ceiling, shown + rate * elapsed);
    paint(shown);
    if (ready && shown >= 100) {
      stopProgress();
      setTimeout(reveal, 160);
      return;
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
    ready = true;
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

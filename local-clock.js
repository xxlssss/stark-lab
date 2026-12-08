/* STARK LAB — visitor-local date and time. No location or network access. */
(() => {
  const clock = document.querySelector('[data-local-clock]');
  if (!clock) return;
  const locale = document.documentElement.lang === 'ru' ? 'ru-RU' : 'en-GB';
  const month = new Intl.DateTimeFormat(locale, {month: 'long'});
  const yearNode = clock.querySelector('[data-clock-year]');
  const monthNode = clock.querySelector('[data-clock-month]');
  const dayNode = clock.querySelector('[data-clock-day]');
  const timeNode = clock.querySelector('[data-clock-time]');
  const pad = n => String(n).padStart(2, '0');
  let timer;
  function tick() {
    clearTimeout(timer);
    const now = new Date();
    yearNode.textContent = String(now.getFullYear());
    monthNode.textContent = month.format(now).toLocaleLowerCase(locale);
    dayNode.textContent = pad(now.getDate());
    timeNode.textContent = [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad).join(':');
    clock.dateTime = now.toISOString();
    clock.hidden = false;
    timer = setTimeout(tick, 1000 - now.getMilliseconds() + 10);
  }
  tick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  window.addEventListener('pageshow', tick);
})();

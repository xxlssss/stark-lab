(() => {
  const root = document.querySelector('.pricing-content');
  if (!root) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const items = Array.from(document.querySelectorAll('.pricing-content :is(.price-card, .price-section h2, .price-special h1, .price-steps li)'));
  let pending = false;
  const clamp = value => Math.max(0, Math.min(1, value));
  function drawPricingMotion() {
    pending = false;
    const page = document.scrollingElement || document.documentElement;
    const height = window.innerHeight || page.clientHeight;
    const scroll = page.scrollTop;
    const limit = Math.max(0, page.scrollHeight - page.clientHeight);
    const values = items.map(el => {
      if (reduced.matches) return 0;
      const parent = el.offsetParent;
      if (!parent) return 0;
      const top = parent.getBoundingClientRect().top + scroll + el.offsetTop;
      const isCard = el.classList.contains('price-card');
      const index = isCard ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      const columns = isCard && height > 0 ? Math.max(1, getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length) : 1;
      const start = top - height + (isCard ? (index % columns) * 18 : 0);
      const finish = Math.min(limit, start + height * (isCard ? .36 : .28));
      const progress = finish <= start ? 1 : clamp((scroll - start) / (finish - start));
      return (1 - progress) ** 2;
    });
    items.forEach((el, i) => el.style.setProperty('--price-travel', values[i].toFixed(4)));
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(drawPricingMotion); }
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('load', schedule);
  window.addEventListener('pageshow', schedule);
  root.querySelectorAll('.industry-tile, .industry-fold').forEach(tile => tile.addEventListener('toggle', schedule));
  if (reduced.addEventListener) reduced.addEventListener('change', schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  schedule();
})();

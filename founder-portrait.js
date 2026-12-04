(() => {
  const figure = document.querySelector('.studio-founder-card .founder-portrait');
  const img = figure?.querySelector('img');
  if (!img) return;
  const show = () => { if (img.naturalWidth > 0) figure.hidden = false; };
  img.addEventListener('load', show, {once:true});
  if (img.complete) show();
})();

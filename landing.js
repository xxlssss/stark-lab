(() => {
  const studioText = document.querySelectorAll('.studio-profile h3, .studio-profile p, .studio-profile h4, .studio-roles');
  const figures = document.querySelectorAll('.studio-figures strong, .team-number');
  const cardGrids = document.querySelectorAll('.offerings');
  const titles = document.querySelectorAll('[data-reveal-title]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gallery = document.querySelector('.work-gallery');
  const strips = [...gallery.querySelectorAll('.work-strip')];
  // A second sequence of real cards keeps the looping track filled even
  // when a row contains exactly two projects on a two-card desktop layout.
  strips.forEach(strip => {
    const originals = [...strip.children];
    if (originals.length < 2) return;
    originals.forEach(card => {
      const copy = card.cloneNode(true);
      copy.dataset.carouselCopy = 'true';
      // Copies remain clickable; the original sequence is keyboard accessible.
      copy.querySelectorAll('button,a,input,[tabindex]').forEach(el => el.tabIndex = -1);
      strip.append(copy);
    });
  });
  const worksHeading = document.getElementById('works');
  const rowState = strips.map(() => ({ manual: 0, target: 0, frame: 0 }));
  function stripStep(strip) {
    return strip.firstElementChild.getBoundingClientRect().width +
      (parseFloat(getComputedStyle(strip).columnGap) || 0);
  }
  // Both rows snap to the visible grid, including the scroll-driven offset.
  function stripScrollOffset(row) {
    const upperOffset = Math.max(0, -worksHeading.getBoundingClientRect().top) * .30;
    return reduced.matches ? 0 : upperOffset / (row === 0 ? 1 : 4);
  }
  function snapTarget(strip, base, direction) {
    const row = strips.indexOf(strip);
    const step = stripStep(strip);
    if (!step) return base + direction;
    const phase = stripScrollOffset(row) / step;
    const position = base + phase;
    const nearest = Math.round(position);
    // Advance to the next boundary in the requested direction, not past it.
    const aligned = Math.abs(position - nearest) < .002;
    const slot = direction === 0 ? nearest :
      aligned ? nearest + direction :
      direction > 0 ? Math.ceil(position) : Math.floor(position);
    return slot - phase;
  }
  function paintStrips() {
    strips.forEach((strip, row) => {
      const step = stripStep(strip);
      if (!step) return;
      const cards = Array.from(strip.children).filter(card => !card.hidden);
      const period = cards.length * step;
      const travel = rowState[row].manual * step + stripScrollOffset(row);
      const inset = strip.getBoundingClientRect().left;
      const offset = (((travel - inset) % period) + period) % period + inset;
      cards.forEach((card, i) => {
        const wrap = (i + 1) * step + inset <= offset + 0.01 ? period : 0;
        card.style.transform = 'translateX(' + (wrap - offset) + 'px)';
      });
    });
  }
  function settle(state, target) {
    cancelAnimationFrame(state.frame);
    const from = state.manual;
    state.target = target;
    if (reduced.matches || Math.abs(target - from) < .001) {
      state.manual = target;
      paintStrips();
      return;
    }
    const start = performance.now();
    function advance(now) {
      const t = Math.min(1, (now - start) / 300);
      state.manual = from + (target - from) * (1 - (1 - t) ** 3);
      if (t === 1) state.manual = target;
      paintStrips();
      if (t < 1) state.frame = requestAnimationFrame(advance);
    }
    state.frame = requestAnimationFrame(advance);
  }
  gallery.querySelectorAll('.work-arrows button').forEach(button => {
    const strip = document.getElementById(button.getAttribute('aria-controls'));
    const state = rowState[strips.indexOf(strip)];
    button.addEventListener('click', () => settle(state, snapTarget(strip, state.target, Number(button.dataset.direction))));
  });
  function installStripGestures(strip, state) {
    let gesture = null;
    let ignoreClickUntil = 0;
    let wheelTimer = 0;
    let wheelTotal = 0;
    let wheelConsumed = false;
    strip.addEventListener('pointerdown', e => {
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      ignoreClickUntil = 0;
      gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,dragging:false,base:state.target,delta:0};
    });
    window.addEventListener('pointermove', e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      const dx = e.clientX - gesture.x;
      const dy = e.clientY - gesture.y;
      if (!gesture.dragging) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { gesture = null; return; }
        if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy)) return;
        cancelAnimationFrame(state.frame);
        gesture.base = state.target;
        gesture.dragging = true;
        strip.classList.add('is-dragging');
        try { strip.setPointerCapture(e.pointerId); } catch {}
      }
      if (e.cancelable) e.preventDefault();
      gesture.delta = -dx;
      const size = stripStep(strip);
      if (!size) return;
      state.manual = gesture.base + Math.max(-1, Math.min(1, gesture.delta / size));
      paintStrips();
    }, {passive:false});
    const finish = e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      const g = gesture;
      gesture = null;
      if (g.dragging) {
        ignoreClickUntil = performance.now() + 450;
        strip.classList.remove('is-dragging');
        const threshold = Math.min(65, Math.max(24, stripStep(strip) * .10));
        const direction = e.type === 'pointerup' && Math.abs(g.delta) >= threshold ? Math.sign(g.delta) : 0;
        settle(state, snapTarget(strip, g.base, direction));
        try { if (strip.hasPointerCapture(e.pointerId)) strip.releasePointerCapture(e.pointerId); } catch {}
      }
    };
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    strip.addEventListener('lostpointercapture', e => { if (e.target === strip) finish(e); });
    strip.addEventListener('click', e => {
      if (e.detail !== 0 && performance.now() < ignoreClickUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
    strip.addEventListener('dragstart', e => e.preventDefault());
    strip.addEventListener('wheel', e => {
      const horizontal = e.shiftKey && Math.abs(e.deltaX) < Math.abs(e.deltaY) ? e.deltaY : e.deltaX;
      if (!horizontal || (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) || e.ctrlKey) return;
      if (e.cancelable) e.preventDefault();
      clearTimeout(wheelTimer);
      // All events in one trackpad gesture, including momentum, count once.
      wheelTimer = setTimeout(() => { wheelTotal = 0; wheelConsumed = false; }, 240);
      if (wheelConsumed || gesture?.dragging) return;
      wheelTotal += horizontal * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? strip.clientWidth : 1);
      if (Math.abs(wheelTotal) >= 22) {
        wheelConsumed = true;
        settle(state, snapTarget(strip, state.target, Math.sign(wheelTotal)));
      }
    }, {passive:false});
    strip.addEventListener('keydown', e => {
      if (e.target !== strip || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      settle(state, snapTarget(strip, state.target, e.key === 'ArrowLeft' ? -1 : 1));
    });
  }
  strips.forEach((strip, i) => installStripGestures(strip, rowState[i]));
  new ResizeObserver(paintStrips).observe(strips[0]);
  reduced.addEventListener('change', paintStrips);
  let pending = false;
  function draw() {
    pending = false;
    paintStrips();
    const page = document.scrollingElement;

    // Measure grid positions before transforms so each card has a stable destination.
    const scrollLimit = page.scrollHeight - page.clientHeight;
    for (const block of studioText) {
      const bounds = block.getBoundingClientRect();
      const distance = Math.abs(bounds.top + bounds.height / 2 - page.clientHeight / 2);
      const proximity = Math.max(0, 1 - distance / ((page.clientHeight + bounds.height) / 2));
      block.style.transform = reduced.matches ? 'none' : `scale(${0.94 + 0.06 * proximity})`;
    }
    for (const number of figures) {
      const rowTop = number.parentElement.getBoundingClientRect().top;
      const growth = Math.max(0, Math.min(1, (page.clientHeight - rowTop) / (page.clientHeight * .34)));
      number.style.transform = reduced.matches ? 'none' : `scale(${.72 + .28 * growth})`;
    }

    for (const grid of cardGrids) {
      const gridTop = grid.getBoundingClientRect().top + page.scrollTop;
      Array.from(grid.children).forEach((card, index) => {
        const begin = gridTop + card.offsetTop - page.clientHeight + (index % 3) * 18;
        const finish = Math.min(scrollLimit, begin + page.clientHeight * .36);
        const t = finish <= begin ? 1 : Math.max(0, Math.min(1,
          (page.scrollTop - begin) / (finish - begin)));
        const travel = reduced.matches ? 0 : (1 - t) ** 2;
        card.style.setProperty('--travel', travel.toFixed(4));
      });
    }

    for (const title of titles) {
      const titleTop = title.getBoundingClientRect().top + page.scrollTop;
      const titleStart = Math.max(0, titleTop - page.clientHeight);
      const titleEnd = Math.min(scrollLimit, titleStart + page.clientHeight * .28);
      const reveal = titleEnd <= titleStart ? 1 : (page.scrollTop - titleStart) / (titleEnd - titleStart);
      Array.from(title.children).forEach((word, i) => {
        const clarity = Math.max(0, Math.min(1, (reveal - i * .2) / .8));
        word.style.setProperty('--clarity', clarity.toFixed(3));
      });
    }
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  function scrollToSection() {
    const aliases = new Map([['#projects', '#works'], ['#about', '#studio']]);
    const target = aliases.get(location.hash);
    if (target) history.replaceState(history.state, '', target);
    for (const link of document.querySelectorAll('.site-header nav a')) {
      if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (location.hash === '#works' || location.hash === '#studio' || location.hash === '#contacts' || location.hash === '#pricing' || location.hash === '#subscription-heading' || location.hash === '#business-problems' || location.hash === '#ai-production') {
      const section = document.getElementById(location.hash.slice(1));
      requestAnimationFrame(() => section.scrollIntoView({
        behavior: reduced.matches ? 'instant' : 'smooth', block: 'start'
      }));
    }
  }
  window.addEventListener('hashchange', scrollToSection);
  window.addEventListener('load', scrollToSection);
  reduced.addEventListener('change', schedule);
  const observer = new ResizeObserver(schedule);
  cardGrids.forEach(grid => observer.observe(grid));
  schedule();
})();

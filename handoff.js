(() => {
  'use strict';

  const overlay = document.getElementById('chapter-handoff');
  const entry = document.getElementById('entry-overlay');
  const fromFigure = overlay.querySelector('.handoff-from');
  const toFigure = overlay.querySelector('.handoff-to');
  const kicker = overlay.querySelector('.handoff-kicker');
  const headline = overlay.querySelector('.handoff-headline');
  const skipButton = document.getElementById('handoff-skip');
  const motionToggle = document.getElementById('motion-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const handoffDurationMs = (parseFloat(getComputedStyle(overlay).getPropertyValue('--handoff-duration')) || 2.5) * 1000;
  const asset = name => `assets/${name}`;
  const bridges = [
    { id: 'about', theme: 'web', kicker: 'The origin', headline: 'THE WEB PULLS US IN', back: 'BACK TO THE SIGNAL', from: asset('thakshil-avatar.png'), to: asset('thakshil-suit-front-cutout.png') },
    { id: 'projects', theme: 'circuit', kicker: 'The workshop', headline: 'WEB BECOMES CIRCUIT', back: 'BACK TO THE ORIGIN', from: asset('thakshil-suit-front-cutout.png'), to: asset('thakshil-iron-front-cutout.png') },
    { id: 'project-gallery', theme: 'blast', kicker: 'The targets', headline: 'POWER MEETS PRECISION', back: 'BACK TO THE WORKSHOP', from: asset('thakshil-iron-front-cutout.png'), to: asset('thakshil-hawkeye-cutout.png') },
    { id: 'research', theme: 'portal', kicker: 'The evidence', headline: 'A NEW DIMENSION OPENS', back: 'BACK TO THE BUILDS', from: asset('thakshil-hawkeye-cutout.png'), to: asset('thakshil-strange-front-cutout.png') },
    { id: 'achievements', theme: 'shield', kicker: 'The mission', headline: 'MAGIC BECOMES MISSION', back: 'BACK TO THE EVIDENCE', from: asset('thakshil-strange-front-cutout.png'), to: asset('thakshil-cap-front-cutout.png') },
    { id: 'contact', theme: 'assemble', kicker: 'The next mission', headline: "ASSEMBLE WHAT'S NEXT", back: 'BACK TO THE TEAM', from: asset('thakshil-cap-front-cutout.png'), to: asset('thakshil-avatar.png') }
  ].map(bridge => ({ ...bridge, section: document.getElementById(bridge.id) }));

  let previousY = scrollY;
  let ticking = false;
  let playing = false;
  let finishTimer = 0;
  let lastBridge = '';
  let lastStart = 0;
  let lockedY = 0;
  const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

  function syncViewMode() {
    const quick = document.documentElement.classList.contains('quick-view');
    motionToggle.setAttribute('aria-pressed', String(quick));
    motionToggle.setAttribute('aria-label', quick ? 'Switch to cinematic view' : 'Switch to quick view');
    motionToggle.textContent = quick ? 'Cinematic view' : 'Quick view';
  }
  if (sessionStorage.getItem('portfolio-view') === 'quick') document.documentElement.classList.add('quick-view');
  syncViewMode();

  function finish() {
    clearTimeout(finishTimer);
    if (Math.abs(scrollY - lockedY) > 1) scrollTo({ top: lockedY, behavior: 'instant' });
    overlay.classList.remove('is-playing', 'is-reverse');
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('handoff-playing');
    playing = false;
    previousY = scrollY;
    document.dispatchEvent(new Event('portfolio-handoff-end'));
  }

  function sectionTop(section) {
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return Math.max(0, scrollY + section.getBoundingClientRect().top - scrollPadding);
  }

  function play(bridge, reverse, destination) {
    if (playing || reducedMotion.matches || document.documentElement.classList.contains('quick-view') || !entry.classList.contains('is-hidden')) return false;
    const now = performance.now();
    if (lastBridge === bridge.id && now - lastStart < handoffDurationMs + 400) return false;
    lastBridge = bridge.id;
    lastStart = now;
    playing = true;
    overlay.className = 'handoff';
    overlay.dataset.theme = bridge.theme;
    fromFigure.src = reverse ? bridge.to : bridge.from;
    toFigure.src = reverse ? bridge.from : bridge.to;
    kicker.textContent = bridge.kicker;
    headline.textContent = reverse ? bridge.back : bridge.headline;
    void overlay.offsetWidth;
    overlay.classList.add('is-playing');
    overlay.setAttribute('aria-hidden', 'false');
    if (reverse) overlay.classList.add('is-reverse');
    scrollTo({ top: destination, behavior: 'instant' });
    lockedY = scrollY;
    document.documentElement.classList.add('handoff-playing');
    document.dispatchEvent(new Event('portfolio-handoff-start'));
    finishTimer = setTimeout(finish, handoffDurationMs);
    return true;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (playing && link) { event.preventDefault(); return; }
    if (!link) return;
    const bridge = bridges.find(item => item.id === link.hash.slice(1));
    if (!bridge || reducedMotion.matches || document.documentElement.classList.contains('quick-view') || !entry.classList.contains('is-hidden')) return;
    event.preventDefault();
    const destination = sectionTop(bridge.section);
    if (!play(bridge, destination < scrollY - 2, destination)) {
      scrollTo({ top: destination, behavior: 'instant' });
    }
    history.pushState(null, '', link.hash);
  }, true);
  skipButton.addEventListener('click', finish);
  motionToggle.addEventListener('click', () => {
    const quick = document.documentElement.classList.toggle('quick-view');
    sessionStorage.setItem('portfolio-view', quick ? 'quick' : 'cinematic');
    if (quick && playing) finish();
    syncViewMode();
  });
  addEventListener('wheel', event => { if (playing) event.preventDefault(); }, { passive: false, capture: true });
  addEventListener('touchmove', event => { if (playing) event.preventDefault(); }, { passive: false, capture: true });
  addEventListener('keydown', event => {
    if (playing && scrollKeys.has(event.key)) event.preventDefault();
    if (playing && event.key === 'Escape') finish();
  }, true);

  function inspectBoundaries() {
    const nextY = scrollY;
    const delta = nextY - previousY;
    previousY = nextY;
    ticking = false;
    if (playing) {
      if (Math.abs(nextY - lockedY) > 1) scrollTo({ top: lockedY, behavior: 'instant' });
      previousY = lockedY;
      return;
    }
    if (Math.abs(delta) < 1 || reducedMotion.matches || document.documentElement.classList.contains('quick-view') || !entry.classList.contains('is-hidden')) return;
    const line = innerHeight * .62;
    for (const bridge of bridges) {
      const top = bridge.section.getBoundingClientRect().top;
      const oldTop = top + delta;
      const down = delta > 0 && oldTop > line && top <= line;
      const up = delta < 0 && oldTop <= line && top > line;
      if (!down && !up) continue;
      const destination = down
        ? sectionTop(bridge.section)
        : Math.max(0, sectionTop(bridge.section) - innerHeight + 80);
      play(bridge, up, destination);
      break;
    }
  }

  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(inspectBoundaries);
  }, { passive: true });
  addEventListener('resize', () => { previousY = scrollY; }, { passive: true });
})();

(() => {
  'use strict';

  const pages = {
    'index.html': { key: 'home', label: 'Home', theme: 'assemble', image: 'thakshil-avatar.png', headline: 'THE STORY BEGINS' },
    'about.html': { key: 'about', label: 'The origin', theme: 'web', image: 'thakshil-suit-front-cutout.png', headline: 'THE WEB PULLS US IN' },
    'building.html': { key: 'building', label: 'The workshop', theme: 'circuit', image: 'thakshil-iron-front-cutout.png', headline: 'IDEAS BECOME SYSTEMS' },
    'projects.html': { key: 'projects', label: 'The targets', theme: 'blast', image: 'thakshil-hawkeye-cutout.png', headline: 'FOUR BUILDS. FOUR TARGETS.' },
    'research.html': { key: 'research', label: 'The evidence', theme: 'portal', image: 'thakshil-strange-front-cutout.png', headline: 'STEP INTO THE EVIDENCE' },
    'leadership.html': { key: 'leadership', label: 'The team', theme: 'shield', image: 'thakshil-cap-front-cutout.png', headline: 'THE TEAM ASSEMBLES' },
    'contact.html': { key: 'contact', label: 'The next mission', theme: 'assemble', image: 'thakshil-avatar.png', headline: "LET'S BUILD WHAT'S NEXT" }
  };
  const pathLeaf = location.pathname.split('/').pop() || 'index.html';
  const currentFile = pages[pathLeaf] ? pathLeaf : (pages[`${pathLeaf}.html`] ? `${pathLeaf}.html` : 'index.html');
  const current = pages[currentFile] || pages['index.html'];
  const overlay = document.getElementById('chapter-handoff');
  const fromFigure = overlay.querySelector('.handoff-from');
  const toFigure = overlay.querySelector('.handoff-to');
  const skip = document.getElementById('handoff-skip');
  const motionToggle = document.getElementById('motion-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = (parseFloat(getComputedStyle(overlay).getPropertyValue('--handoff-duration')) || 2.5) * 1000;
  let nextUrl = null;
  let timer = 0;
  let lastWheelAt = 0;
  let burstStartedAt = 0;
  let burstDirection = 0;
  let burstUsed = false;
  let wheelTotal = 0;
  let scrollAnimation = 0;
  let scrollFrame = 0;

  function moveOneStep(direction) {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    const animation = ++scrollAnimation;
    const start = scrollY;
    const limit = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const distance = Math.min(340, Math.max(180, innerHeight * .42));
    let end = Math.max(0, Math.min(limit, start + direction * distance));
    if (end === start) return;
    if (reducedMotion.matches) {
      scrollTo({ top: end, behavior: 'instant' });
      return;
    }
    const started = performance.now();
    function frame(now) {
      if (animation !== scrollAnimation || nextUrl) return;
      const currentLimit = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      end = Math.max(0, Math.min(currentLimit, end));
      const progress = Math.min(1, (now - started) / 520);
      const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      scrollTo({ top: start + (end - start) * eased, behavior: 'instant' });
      if (progress === 1 || Math.abs(end - scrollY) < .6) {
        scrollFrame = 0;
        return;
      }
      scrollFrame = requestAnimationFrame(frame);
    }
    scrollFrame = requestAnimationFrame(frame);
  }

  if (sessionStorage.getItem('portfolio-view') === 'quick') document.documentElement.classList.add('quick-view');
  function syncView() {
    const quick = document.documentElement.classList.contains('quick-view');
    motionToggle.setAttribute('aria-pressed', String(quick));
    motionToggle.setAttribute('aria-label', quick ? 'Switch to cinematic view' : 'Switch to quick view');
    motionToggle.textContent = quick ? 'Cinematic view' : 'Quick view';
  }
  syncView();
  motionToggle.addEventListener('click', () => {
    const quick = document.documentElement.classList.toggle('quick-view');
    sessionStorage.setItem('portfolio-view', quick ? 'quick' : 'cinematic');
    syncView();
  });

  document.querySelectorAll('.main-nav a,.hero-actions a,.chapter-index-links a').forEach(link => {
    if (link.getAttribute('href') === currentFile || (current.key === 'home' && link.hash === '#about')) link.setAttribute('aria-current', 'page');
  });

  function go() {
    if (!nextUrl) return;
    clearTimeout(timer);
    location.assign(nextUrl);
  }
  skip.addEventListener('click', go);

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.target === '_blank' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = new URL(link.href, location.href);
    if (target.origin !== location.origin) return;
    if (new URLSearchParams(location.search).get('sound') === 'on') target.searchParams.set('sound', 'on');
    const file = target.pathname.split('/').pop() || 'index.html';
    if (target.hash === '#about' && current.key === 'home' && file === 'index.html') {
      event.preventDefault();
      document.getElementById('about').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      history.replaceState(history.state, '', `${location.pathname}${location.search}#about`);
      return;
    }
    if (target.hash === '#about' && file === 'index.html') {
      event.preventDefault();
      location.assign(target.href);
      return;
    }
    if (target.hash) return;
    const destination = pages[file];
    if (!destination) return;
    event.preventDefault();
    if (nextUrl) return;
    if (file === currentFile) {
      scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      return;
    }
    if (reducedMotion.matches || document.documentElement.classList.contains('quick-view')) {
      location.assign(target.href);
      return;
    }
    nextUrl = target.href;
    scrollAnimation++;
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    overlay.dataset.theme = destination.theme;
    fromFigure.src = `assets/${current.image}`;
    toFigure.src = `assets/${destination.image}`;
    overlay.querySelector('.handoff-kicker').textContent = destination.label;
    overlay.querySelector('.handoff-headline').textContent = destination.headline;
    overlay.classList.remove('is-playing', 'is-reverse');
    void overlay.offsetWidth;
    overlay.classList.add('is-playing');
    overlay.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('handoff-playing');
    document.dispatchEvent(new Event('portfolio-handoff-start'));
    timer = setTimeout(go, duration - 100);
  }, true);

  const blockedKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
  addEventListener('wheel', event => {
    if (nextUrl) {
      event.preventDefault();
      return;
    }
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('textarea,select,[contenteditable="true"]')) return;
    // Let independently scrolling panels keep their native wheel behavior.
    for (let node = target; node && node !== document.body; node = node.parentElement) {
      const overflow = getComputedStyle(node).overflowY;
      if (/^(auto|scroll)$/.test(overflow) && node.scrollHeight > node.clientHeight + 1) return;
    }
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const delta = event.deltaY * unit;
    if (!delta) return;
    const now = performance.now();
    const direction = Math.sign(delta);
    // Bound a stream of wheel events, but never latch scrolling indefinitely.
    if (now - lastWheelAt > 260 || direction !== burstDirection || now - burstStartedAt > 820) {
      burstStartedAt = now;
      burstDirection = direction;
      burstUsed = false;
      wheelTotal = 0;
    }
    lastWheelAt = now;
    if (burstUsed) return;
    wheelTotal += Math.abs(delta);
    if (wheelTotal < 18) return;
    burstUsed = true;
    moveOneStep(direction);
  }, { passive: false, capture: true });
  addEventListener('touchmove', event => { if (nextUrl) event.preventDefault(); }, { passive: false, capture: true });
  addEventListener('keydown', event => {
    if (!nextUrl) return;
    if (event.key === 'Escape') go();
    else if (blockedKeys.has(event.key)) event.preventDefault();
  }, true);
})();

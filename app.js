(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');
  const overlay = document.getElementById('entry-overlay');
  const progress = document.getElementById('scroll-fill');
  const scenes = [...document.querySelectorAll('.scene[data-scene]')];
  const heroSection = document.getElementById('top');
  let introAudio = document.getElementById('intro-audio');
  const spiderSection = document.getElementById('about');
  const spiderSticky = spiderSection.querySelector('.spider-sticky');
  const spiderBeatOne = spiderSection.querySelector('.spider-beat-one');
  const spiderBeatTwo = spiderSection.querySelector('.spider-beat-two');
  let spiderAudio = document.getElementById('spider-audio');
  const spiderReplay = document.getElementById('spider-audio-replay');
  const soundToggle = document.getElementById('sound-toggle');
  const ironSection = document.getElementById('projects');
  const ironSticky = ironSection.querySelector('.iron-sticky');
  const ironBeatOne = ironSection.querySelector('.iron-beat-one');
  const ironBeatTwo = ironSection.querySelector('.iron-beat-two');
  let ironAudio = document.getElementById('iron-audio');
  const ironReplay = document.getElementById('iron-audio-replay');
  const hawkeyeSection = document.getElementById('project-gallery');
  const hawkeyeSticky = hawkeyeSection.querySelector('.hawkeye-sticky');
  const hawkeyeCards = [...hawkeyeSection.querySelectorAll('.project-card')];
  let arrowAudio = document.getElementById('arrow-audio');
  const strangeSection = document.getElementById('research');
  const strangeSticky = strangeSection.querySelector('.strange-sticky');
  const strangeBeatOne = strangeSection.querySelector('.strange-beat-one');
  const strangeBeatTwo = strangeSection.querySelector('.strange-beat-two');
  let strangeAudio = document.getElementById('strange-audio');
  const strangeReplay = document.getElementById('strange-audio-replay');
  const capSection = document.getElementById('achievements');
  const capSticky = capSection.querySelector('.cap-sticky');
  const capBeatOne = capSection.querySelector('.cap-beat-one');
  const capBeatTwo = capSection.querySelector('.cap-beat-two');
  let capAudio = document.getElementById('cap-audio');
  const capReplay = document.getElementById('cap-audio-replay');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let ticking = false;
  let spiderTarget = 0;
  let spiderCurrent = 0;
  let spiderAnimating = false;
  let ironTarget = 0;
  let ironCurrent = 0;
  let ironAnimating = false;
  let hawkeyeTarget = 0;
  let hawkeyeCurrent = 0;
  let hawkeyeAnimating = false;
  let strangeTarget = 0;
  let strangeCurrent = 0;
  let strangeAnimating = false;
  let capTarget = 0;
  let capCurrent = 0;
  let capAnimating = false;
  let entered = true;
  let soundEnabled = (() => {
    if (new URLSearchParams(location.search).get('sound') === 'on') return true;
    if (new URLSearchParams(location.search).get('sound') === 'off') return false;
    try { return localStorage.getItem('portfolio-sound') !== 'off'; }
    catch { return true; }
  })();
  let introCueActive = false;
  let spiderCuePlayed = false;
  let ironCuePlayed = false;
  let capCuePlayed = false;
  let strangeCuePlayed = false;
  const arrowImpactPlayed = new Set();
  let lastArrowStage = -1;
  let chapterCueTimer = 0;

  function chapterSceneActive(section) {
    const rect = section.getBoundingClientRect();
    return rect.top <= innerHeight * .58 && rect.bottom >= innerHeight * .42;
  }

  function heroSceneActive() {
    const rect = heroSection.getBoundingClientRect();
    return rect.top <= innerHeight * .5 && rect.bottom >= innerHeight * .5;
  }

  function spiderSceneActive() {
    return chapterSceneActive(spiderSection);
  }

  function ironSceneActive() {
    return chapterSceneActive(ironSection);
  }

  function capSceneActive() {
    return chapterSceneActive(capSection);
  }

  function strangeSceneActive() {
    return chapterSceneActive(strangeSection);
  }

  function syncSoundToggle() {
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundToggle.setAttribute('aria-label', soundEnabled ? 'Turn portfolio sound off' : 'Turn portfolio sound on');
    soundToggle.title = soundEnabled ? 'Mute portfolio sound' : 'Enable portfolio sound effects';
    soundToggle.querySelector('.sound-label').textContent = soundEnabled ? 'Sound on' : 'Enable sound';
    soundToggle.querySelector('.sound-icon').textContent = soundEnabled ? '♫' : '♪';
    if (soundEnabled) soundToggle.classList.remove('needs-gesture');
  }

  function rememberSound() {
    try { localStorage.setItem('portfolio-sound', soundEnabled ? 'on' : 'off'); }
    catch { /* The control still works for this page when storage is unavailable. */ }
    const url = new URL(location.href);
    if (soundEnabled) url.searchParams.set('sound', 'on');
    else url.searchParams.delete('sound');
    history.replaceState(history.state, '', url);
  }

  function handlePlaybackError(error) {
    if (error?.name !== 'NotAllowedError') return;
    syncSoundToggle();
    soundToggle.classList.add('needs-gesture');
    soundToggle.querySelector('.sound-label').textContent = 'Tap to start sound';
    soundToggle.setAttribute('aria-label', 'Sound is on. Tap to start playback');
  }

  function playVisibleCue() {
    let playCue;
    if (heroSceneActive()) playCue = playIntroCue;
    else if (spiderSceneActive()) playCue = () => playSpiderCue(true);
    else if (ironSceneActive()) playCue = () => playIronCue(true);
    else if (capSceneActive()) playCue = () => playCapCue(true);
    else if (strangeSceneActive()) playCue = () => playStrangeCue(true);
    if (!playCue) return false;
    soundToggle.classList.remove('needs-gesture');
    syncSoundToggle();
    playCue();
    return true;
  }

  function resumeSoundOnInteraction(event) {
    if (!soundEnabled || !soundToggle.classList.contains('needs-gesture')) return;
    if (event.target?.closest?.('#sound-toggle, .spider-audio-replay')) return;
    playVisibleCue();
  }
  document.addEventListener('pointerdown', resumeSoundOnInteraction, { capture: true });
  document.addEventListener('keydown', resumeSoundOnInteraction, { capture: true });

  function freshCue(audio, replayButton) {
    audio.pause();
    const fresh = audio.cloneNode(false);
    audio.replaceWith(fresh);
    if (replayButton) {
      replayButton.classList.remove('is-playing');
      fresh.addEventListener('play', () => { if (fresh.isConnected) replayButton.classList.add('is-playing'); });
      ['pause', 'ended'].forEach(event => fresh.addEventListener(event, () => { if (fresh.isConnected) replayButton.classList.remove('is-playing'); }));
    }
    return fresh;
  }

  function stopIntroCue() {
    introCueActive = false;
    introAudio.pause();
  }

  function playIntroCue() {
    if (!entered || !soundEnabled) return;
    introAudio = freshCue(introAudio);
    introAudio.playbackRate = 2;
    introCueActive = true;
    const current = introAudio;
    current.addEventListener('ended', () => {
      if (introAudio !== current) return;
      introCueActive = false;
      scheduleChapterCues();
    }, { once: true });
    const attempt = current.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(error => {
        if (introAudio !== current) return;
        introCueActive = false;
        handlePlaybackError(error);
        scheduleChapterCues();
      });
    }
  }

  function playSpiderCue(replay = false) {
    if (!entered || !soundEnabled || (spiderCuePlayed && !replay)) return;
    spiderCuePlayed = true;
    spiderAudio = freshCue(spiderAudio, spiderReplay);
    const attempt = spiderAudio.play();
    if (attempt && typeof attempt.catch === 'function') {
      const current = spiderAudio;
      attempt.catch(error => { if (spiderAudio === current) { spiderCuePlayed = false; spiderReplay.classList.remove('is-playing'); handlePlaybackError(error); } });
    }
  }

  function updateSpiderCue(allowPlay = true) {
    if (!entered) return;
    if (spiderSceneActive()) {
      if (allowPlay && soundEnabled && !spiderCuePlayed) playSpiderCue();
    } else {
      if (!spiderAudio.paused) spiderAudio.pause();
      spiderCuePlayed = false;
    }
  }

  function playIronCue(replay = false) {
    if (!entered || !soundEnabled || (ironCuePlayed && !replay)) return;
    ironCuePlayed = true;
    ironAudio = freshCue(ironAudio, ironReplay);
    const attempt = ironAudio.play();
    if (attempt && typeof attempt.catch === 'function') {
      const current = ironAudio;
      attempt.catch(error => { if (ironAudio === current) { ironCuePlayed = false; ironReplay.classList.remove('is-playing'); handlePlaybackError(error); } });
    }
  }

  function updateIronCue(allowPlay = true) {
    if (!entered) return;
    if (ironSceneActive()) {
      if (allowPlay && soundEnabled && !ironCuePlayed) playIronCue();
    } else {
      if (!ironAudio.paused) ironAudio.pause();
      ironCuePlayed = false;
    }
  }

  function playCapCue(replay = false) {
    if (!entered || !soundEnabled || (capCuePlayed && !replay)) return;
    capCuePlayed = true;
    capAudio = freshCue(capAudio, capReplay);
    const attempt = capAudio.play();
    if (attempt && typeof attempt.catch === 'function') {
      const current = capAudio;
      attempt.catch(error => { if (capAudio === current) { capCuePlayed = false; capReplay.classList.remove('is-playing'); handlePlaybackError(error); } });
    }
  }

  function updateCapCue(allowPlay = true) {
    if (!entered) return;
    if (capSceneActive()) {
      if (allowPlay && soundEnabled && !capCuePlayed) playCapCue();
    } else {
      if (!capAudio.paused) capAudio.pause();
      capCuePlayed = false;
    }
  }

  function playStrangeCue(replay = false) {
    if (!entered || !soundEnabled || (strangeCuePlayed && !replay)) return;
    strangeCuePlayed = true;
    strangeAudio = freshCue(strangeAudio, strangeReplay);
    const attempt = strangeAudio.play();
    if (attempt && typeof attempt.catch === 'function') {
      const current = strangeAudio;
      attempt.catch(error => { if (strangeAudio === current) { strangeCuePlayed = false; strangeReplay.classList.remove('is-playing'); handlePlaybackError(error); } });
    }
  }

  function updateStrangeCue(allowPlay = true) {
    if (!entered) return;
    if (strangeSceneActive()) {
      if (allowPlay && soundEnabled && !strangeCuePlayed) playStrangeCue();
    } else {
      if (!strangeAudio.paused) strangeAudio.pause();
      strangeCuePlayed = false;
    }
  }

  function updateChapterCues(allowPlay = true) {
    allowPlay = allowPlay && !introCueActive && !document.documentElement.classList.contains('handoff-playing');
    updateSpiderCue(allowPlay);
    updateIronCue(allowPlay);
    updateCapCue(allowPlay);
    updateStrangeCue(allowPlay);
  }

  function scheduleChapterCues() {
    clearTimeout(chapterCueTimer);
    if (entered) chapterCueTimer = setTimeout(updateChapterCues, 220);
  }

  document.addEventListener('portfolio-handoff-start', () => {
    clearTimeout(chapterCueTimer);
    stopIntroCue();
    spiderAudio.pause();
    ironAudio.pause();
    arrowAudio.pause();
    capAudio.pause();
    strangeAudio.pause();
  });
  document.addEventListener('portfolio-handoff-end', scheduleChapterCues);

  soundToggle.addEventListener('click', () => {
    if (soundEnabled && soundToggle.classList.contains('needs-gesture')) {
      playVisibleCue();
      return;
    }
    soundEnabled = !soundEnabled;
    rememberSound();
    syncSoundToggle();
    if (!soundEnabled) {
      stopIntroCue();
      spiderAudio.pause();
      ironAudio.pause();
      arrowAudio.pause();
      capAudio.pause();
      strangeAudio.pause();
    } else if (heroSceneActive()) playIntroCue();
    else if (spiderSceneActive()) playSpiderCue(true);
    else if (ironSceneActive()) playIronCue(true);
    else if (capSceneActive()) playCapCue(true);
    else if (strangeSceneActive()) playStrangeCue(true);
    else if (hawkeyeSection.getBoundingClientRect().top < innerHeight && hawkeyeSection.getBoundingClientRect().bottom > 0) {
      arrowAudio = freshCue(arrowAudio);
      const attempt = arrowAudio.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(handlePlaybackError);
    }
  });
  spiderReplay.addEventListener('click', () => {
    soundEnabled = true;
    rememberSound();
    syncSoundToggle();
    stopIntroCue();
    playSpiderCue(true);
  });
  ironReplay.addEventListener('click', () => {
    soundEnabled = true;
    rememberSound();
    syncSoundToggle();
    stopIntroCue();
    playIronCue(true);
  });
  capReplay.addEventListener('click', () => {
    soundEnabled = true;
    rememberSound();
    syncSoundToggle();
    stopIntroCue();
    playCapCue(true);
  });
  strangeReplay.addEventListener('click', () => {
    soundEnabled = true;
    rememberSound();
    syncSoundToggle();
    stopIntroCue();
    playStrangeCue(true);
  });

  syncSoundToggle();

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .08, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  const projectObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      projectObserver.unobserve(entry.target);
      if (reducedMotion.matches) return;
      const figure = hawkeyeSection.querySelector('.hawkeye-figure');
      figure.classList.remove('is-firing');
      void figure.offsetWidth;
      figure.classList.add('is-firing');
      setTimeout(() => figure.classList.remove('is-firing'), 1100);
      if (!soundEnabled) return;
      arrowAudio = freshCue(arrowAudio);
      const attempt = arrowAudio.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(handlePlaybackError);
    });
  }, { threshold: .16 });
  hawkeyeCards.forEach(card => projectObserver.observe(card));

  const navLinks = [...document.querySelectorAll('.main-nav a')];
  const sceneObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (visible.length) navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${visible[0].target.id}`));
  }, { threshold: [.15, .35, .6], rootMargin: '-15% 0px -30% 0px' });
  scenes.forEach(scene => sceneObserver.observe(scene));

  function paintSpider(p) {
    const mobile = innerWidth <= 740;
    const travel = smoothstep(0, 1, p);
    const x = (mobile ? 22 : 17) + (mobile ? 56 : 66) * travel;
    const turnToFront = smoothstep(.2, .46, p);
    const turnToSide = smoothstep(.54, .8, p);
    const first = 1 - smoothstep(.28, .45, p);
    const second = smoothstep(.55, .72, p);
    const mid = smoothstep(.33, .46, p) * (1 - smoothstep(.54, .67, p));
    const web = reducedMotion.matches ? 0 : smoothstep(.36, .47, p) * (1 - smoothstep(.64, .77, p));
    const webCatch = web * smoothstep(.48, .62, p);
    spiderSticky.style.setProperty('--spider-x', `${x.toFixed(2)}%`);
    spiderSticky.style.setProperty('--spider-lift', `${((mobile ? 18 : 60) * Math.sin(p * Math.PI)).toFixed(1)}px`);
    spiderSticky.style.setProperty('--spider-scale', (1 + (mobile ? .02 : .03) * Math.sin(p * Math.PI)).toFixed(3));
    spiderSticky.style.setProperty('--spider-start-opacity', (1 - turnToFront).toFixed(3));
    spiderSticky.style.setProperty('--spider-front-opacity', (turnToFront * (1 - turnToSide)).toFixed(3));
    spiderSticky.style.setProperty('--spider-end-opacity', turnToSide.toFixed(3));
    spiderSticky.style.setProperty('--spider-start-rotation', `${(-27 * turnToFront).toFixed(1)}deg`);
    spiderSticky.style.setProperty('--spider-front-rotation', `${(22 * (1 - turnToFront) - 22 * turnToSide).toFixed(1)}deg`);
    spiderSticky.style.setProperty('--spider-end-rotation', `${(27 * (1 - turnToSide)).toFixed(1)}deg`);
    spiderSticky.style.setProperty('--spider-label-opacity', mid.toFixed(3));
    spiderSticky.style.setProperty('--spider-label-scale', (.92 + .08 * mid).toFixed(3));
    spiderSticky.style.setProperty('--spider-beat-one-opacity', first.toFixed(3));
    spiderSticky.style.setProperty('--spider-beat-two-opacity', second.toFixed(3));
    spiderSticky.style.setProperty('--spider-beat-one-shift', `${((1 - first) * -32).toFixed(1)}px`);
    spiderSticky.style.setProperty('--spider-beat-two-shift', `${((1 - second) * 32).toFixed(1)}px`);
    spiderSticky.style.setProperty('--spider-web-x', `${(x + (mobile ? 8 : 10)).toFixed(2)}%`);
    spiderSticky.style.setProperty('--spider-web-y', `${((mobile ? 64 : 60) + 2 * Math.sin(p * Math.PI)).toFixed(2)}%`);
    spiderSticky.style.setProperty('--spider-web-opacity', web.toFixed(3));
    spiderSticky.style.setProperty('--spider-web-extend', smoothstep(.33, .57, p).toFixed(3));
    spiderSticky.style.setProperty('--spider-web-flash-scale', (.5 + .5 * web).toFixed(3));
    spiderSticky.style.setProperty('--spider-web-catch-opacity', webCatch.toFixed(3));
    spiderSticky.style.setProperty('--spider-web-catch-scale', (.25 + 1.1 * smoothstep(.48, .7, p)).toFixed(3));
    spiderSticky.style.setProperty('--spider-web-rotation', `${(30 * p).toFixed(1)}deg`);
    spiderSticky.style.setProperty('--spider-rail', `${(p * 100).toFixed(1)}%`);
    spiderBeatOne.style.pointerEvents = first > .5 ? 'auto' : 'none';
    spiderBeatTwo.style.pointerEvents = second > .5 ? 'auto' : 'none';
    spiderReplay.inert = first <= .5;
  }

  function animateSpider() {
    spiderCurrent += (spiderTarget - spiderCurrent) * .14;
    if (Math.abs(spiderTarget - spiderCurrent) < .001) spiderCurrent = spiderTarget;
    paintSpider(spiderCurrent);
    if (spiderCurrent !== spiderTarget) requestAnimationFrame(animateSpider);
    else spiderAnimating = false;
  }

  function measureSpider() {
    const rect = spiderSection.getBoundingClientRect();
    spiderTarget = clamp(-rect.top / Math.max(1, rect.height - innerHeight), 0, 1);
    if (reducedMotion.matches) { spiderCurrent = spiderTarget; paintSpider(spiderCurrent); return; }
    if (!spiderAnimating) { spiderAnimating = true; requestAnimationFrame(animateSpider); }
  }

  function paintIron(p) {
    const mobile = innerWidth <= 740;
    const travel = smoothstep(0, 1, p);
    const x = (mobile ? 10 : 17) + (mobile ? 80 : 66) * travel;
    const turnToFront = smoothstep(.2, .46, p);
    const turnToSide = smoothstep(.54, .8, p);
    const first = 1 - smoothstep(.28, .45, p);
    const second = smoothstep(.57, .74, p);
    const blast = smoothstep(.43, .51, p) * (1 - smoothstep(.6, .72, p));
    const expandingRing = smoothstep(.49, .68, p);
    ironSticky.style.setProperty('--iron-x', `${x.toFixed(2)}%`);
    ironSticky.style.setProperty('--iron-lift', `${((mobile ? 18 : 60) * Math.sin(p * Math.PI)).toFixed(1)}px`);
    ironSticky.style.setProperty('--iron-scale', (1 + (mobile ? .02 : .03) * Math.sin(p * Math.PI)).toFixed(3));
    ironSticky.style.setProperty('--iron-start-opacity', (1 - turnToFront).toFixed(3));
    ironSticky.style.setProperty('--iron-front-opacity', (turnToFront * (1 - turnToSide)).toFixed(3));
    ironSticky.style.setProperty('--iron-end-opacity', turnToSide.toFixed(3));
    ironSticky.style.setProperty('--iron-start-rotation', `${(-25 * turnToFront).toFixed(1)}deg`);
    ironSticky.style.setProperty('--iron-front-rotation', `${(20 * (1 - turnToFront) - 20 * turnToSide).toFixed(1)}deg`);
    ironSticky.style.setProperty('--iron-end-rotation', `${(25 * (1 - turnToSide)).toFixed(1)}deg`);
    ironSticky.style.setProperty('--iron-beat-one-opacity', first.toFixed(3));
    ironSticky.style.setProperty('--iron-beat-two-opacity', second.toFixed(3));
    ironSticky.style.setProperty('--iron-beat-one-shift', `${((1 - first) * -32).toFixed(1)}px`);
    ironSticky.style.setProperty('--iron-beat-two-shift', `${((1 - second) * 32).toFixed(1)}px`);
    ironSticky.style.setProperty('--iron-blast-opacity', blast.toFixed(3));
    ironSticky.style.setProperty('--iron-blast-scale', (.2 + .8 * blast).toFixed(3));
    ironSticky.style.setProperty('--iron-beam-scale', smoothstep(.46, .6, p).toFixed(3));
    ironSticky.style.setProperty('--iron-ring-opacity', (blast * .75).toFixed(3));
    ironSticky.style.setProperty('--iron-ring-scale', (.3 + 1.4 * expandingRing).toFixed(3));
    ironSticky.style.setProperty('--iron-flash-opacity', (blast * .38).toFixed(3));
    ironSticky.style.setProperty('--iron-reactor-scale', (1 + .07 * blast).toFixed(3));
    ironSticky.style.setProperty('--iron-reactor-opacity', (.55 + .35 * blast).toFixed(3));
    ironSticky.style.setProperty('--iron-rail', `${(p * 100).toFixed(1)}%`);
    ironBeatOne.style.pointerEvents = first > .5 ? 'auto' : 'none';
    ironReplay.inert = first <= .5;
    ironBeatTwo.style.pointerEvents = second > .5 ? 'auto' : 'none';
  }

  function animateIron() {
    ironCurrent += (ironTarget - ironCurrent) * .14;
    if (Math.abs(ironTarget - ironCurrent) < .001) ironCurrent = ironTarget;
    paintIron(ironCurrent);
    if (ironCurrent !== ironTarget) requestAnimationFrame(animateIron);
    else ironAnimating = false;
  }

  function measureIron() {
    const rect = ironSection.getBoundingClientRect();
    ironTarget = clamp(-rect.top / Math.max(1, rect.height - innerHeight), 0, 1);
    if (reducedMotion.matches) { ironCurrent = ironTarget; paintIron(ironCurrent); return; }
    if (!ironAnimating) { ironAnimating = true; requestAnimationFrame(animateIron); }
  }

  function paintHawkeye(p) {
    if (reducedMotion.matches) return;
    const mobile = innerWidth <= 740;
    const stage = Math.min(hawkeyeCards.length - .001, p * hawkeyeCards.length);
    const active = Math.floor(stage);
    const beat = p >= 1 ? .78 : stage - active;
    if (active !== lastArrowStage) {
      arrowImpactPlayed.delete(active);
      lastArrowStage = active;
    }
    const flight = smoothstep(.04, .29, beat);
    const arrow = smoothstep(.03, .09, beat) * (1 - smoothstep(.31, .39, beat));
    const impact = smoothstep(.27, .34, beat) * (1 - smoothstep(.39, .53, beat));
    const reveal = smoothstep(.28, .43, beat) * (1 - smoothstep(.89, .99, beat));
    const range = hawkeyeSection.getBoundingClientRect();
    const sceneVisible = range.bottom > 0 && range.top < innerHeight;
    if (entered && sceneVisible && beat >= .29 && beat < .89 && !arrowImpactPlayed.has(active)) {
      arrowImpactPlayed.add(active);
      if (soundEnabled) {
        arrowAudio = freshCue(arrowAudio);
        const attempt = arrowAudio.play();
        if (attempt && typeof attempt.catch === 'function') attempt.catch(handlePlaybackError);
      }
    }
    const figureRecoil = Math.sin(flight * Math.PI) * (1 - smoothstep(.34, .47, beat));
    hawkeyeSticky.style.setProperty('--hawkeye-arrow-x', `${(43 + 35 * flight).toFixed(2)}%`);
    hawkeyeSticky.style.setProperty('--hawkeye-arrow-y', `${((mobile ? 41 : 34) + (mobile ? 6 : 13) * flight).toFixed(2)}%`);
    hawkeyeSticky.style.setProperty('--hawkeye-arrow-opacity', arrow.toFixed(3));
    hawkeyeSticky.style.setProperty('--hawkeye-trail-scale', flight.toFixed(3));
    hawkeyeSticky.style.setProperty('--hawkeye-impact-opacity', impact.toFixed(3));
    hawkeyeSticky.style.setProperty('--hawkeye-impact-scale', (.25 + 1.55 * smoothstep(.29, .53, beat)).toFixed(3));
    hawkeyeSticky.style.setProperty('--hawkeye-recoil', `${(-12 * figureRecoil).toFixed(1)}px`);
    hawkeyeSticky.style.setProperty('--hawkeye-drift', `${(10 * Math.sin(p * Math.PI * 4)).toFixed(1)}px`);
    hawkeyeSticky.style.setProperty('--hawkeye-rail', `${(p * 100).toFixed(1)}%`);
    hawkeyeCards.forEach((card, index) => {
      const visible = index === active ? reveal : 0;
      card.style.setProperty('--project-visibility', visible.toFixed(3));
      card.style.setProperty('--project-shift', `${((1 - visible) * 90).toFixed(1)}px`);
      card.style.setProperty('--project-blur', `${((1 - visible) * 12).toFixed(1)}px`);
      card.style.setProperty('--project-rotation', `${((-13) * (1 - visible)).toFixed(1)}deg`);
      card.style.setProperty('--project-scale', (.94 + .06 * visible).toFixed(3));
      card.style.pointerEvents = visible > .45 ? 'auto' : 'none';
      card.inert = visible < .45;
    });
    hawkeyeSticky.dataset.target = String(active + 1).padStart(2, '0');
  }

  function animateHawkeye() {
    hawkeyeCurrent += (hawkeyeTarget - hawkeyeCurrent) * .18;
    if (Math.abs(hawkeyeTarget - hawkeyeCurrent) < .0003) hawkeyeCurrent = hawkeyeTarget;
    paintHawkeye(hawkeyeCurrent);
    if (hawkeyeCurrent !== hawkeyeTarget) requestAnimationFrame(animateHawkeye);
    else hawkeyeAnimating = false;
  }

  function measureHawkeye() {
    if (reducedMotion.matches) return;
    const rect = hawkeyeSection.getBoundingClientRect();
    hawkeyeTarget = clamp(-rect.top / Math.max(1, rect.height - innerHeight), 0, 1);
    if (!hawkeyeAnimating) { hawkeyeAnimating = true; requestAnimationFrame(animateHawkeye); }
  }

  function paintStrange(p) {
    const mobile = innerWidth <= 740;
    const travel = smoothstep(.15, .65, p);
    const x = (mobile ? 10 : 17) + (mobile ? 80 : 66) * travel;
    const turnToFront = smoothstep(.2, .46, p);
    const turnToSide = smoothstep(.54, .8, p);
    const reveal = smoothstep(.42, .64, p);
    const first = 1 - reveal;
    const second = reveal;
    const orbit = p * Math.PI * 2;
    const handX = x + 6 + turnToFront - 13 * turnToSide;
    const orbs = [
      [handX, 47 - 3 * Math.sin(orbit), 'one'],
      [x - 11 + 7 * Math.sin(orbit + 1.8), 36 + 12 * Math.sin(orbit + .8), 'two'],
      [x + 6 + 13 * Math.sin(orbit + 1.2), 61 - 11 * Math.sin(orbit * 1.5), 'three'],
      [x - 3 + 17 * Math.sin(orbit * 2 + .4), 57 + 9 * Math.cos(orbit), 'four']
    ];
    strangeSticky.style.setProperty('--strange-x', `${x.toFixed(2)}%`);
    strangeSticky.style.setProperty('--strange-lift', `${((mobile ? 18 : 60) * Math.sin(p * Math.PI)).toFixed(1)}px`);
    strangeSticky.style.setProperty('--strange-scale', (1 + (mobile ? .02 : .03) * Math.sin(p * Math.PI)).toFixed(3));
    strangeSticky.style.setProperty('--strange-start-opacity', (1 - turnToFront).toFixed(3));
    strangeSticky.style.setProperty('--strange-front-opacity', (turnToFront * (1 - turnToSide)).toFixed(3));
    strangeSticky.style.setProperty('--strange-end-opacity', turnToSide.toFixed(3));
    strangeSticky.style.setProperty('--strange-start-rotation', `${(-25 * turnToFront).toFixed(1)}deg`);
    strangeSticky.style.setProperty('--strange-front-rotation', `${(20 * (1 - turnToFront) - 20 * turnToSide).toFixed(1)}deg`);
    strangeSticky.style.setProperty('--strange-end-rotation', `${(25 * (1 - turnToSide)).toFixed(1)}deg`);
    strangeSticky.style.setProperty('--strange-beat-one-opacity', first.toFixed(3));
    strangeSticky.style.setProperty('--strange-beat-two-opacity', second.toFixed(3));
    strangeSticky.style.setProperty('--strange-beat-one-shift', `${((1 - first) * -32).toFixed(1)}px`);
    strangeSticky.style.setProperty('--strange-beat-two-shift', `${((1 - second) * 32).toFixed(1)}px`);
    strangeSticky.style.setProperty('--strange-magic-opacity', (reducedMotion.matches ? 0 : .6 + .4 * Math.sin(p * Math.PI)).toFixed(3));
    strangeSticky.style.setProperty('--strange-orb-scale', (1 + .2 * Math.sin(p * Math.PI)).toFixed(3));
    orbs.forEach(([orbX, orbY, name]) => {
      strangeSticky.style.setProperty(`--strange-orb-${name}-x`, `${orbX.toFixed(2)}%`);
      strangeSticky.style.setProperty(`--strange-orb-${name}-y`, `${orbY.toFixed(2)}%`);
    });
    strangeSticky.style.setProperty('--strange-portal-spin', `${(72 * p).toFixed(1)}deg`);
    strangeSticky.style.setProperty('--strange-portal-scale', (1 + .08 * Math.sin(p * Math.PI)).toFixed(3));
    strangeSticky.style.setProperty('--strange-portal-opacity', (.6 + .25 * Math.sin(p * Math.PI)).toFixed(3));
    strangeSticky.style.setProperty('--strange-rail', `${(p * 100).toFixed(1)}%`);
    strangeBeatOne.style.pointerEvents = first > .5 ? 'auto' : 'none';
    strangeReplay.inert = first <= .5;
    strangeBeatTwo.style.pointerEvents = second > .5 ? 'auto' : 'none';
  }

  function animateStrange() {
    strangeCurrent += (strangeTarget - strangeCurrent) * .14;
    if (Math.abs(strangeTarget - strangeCurrent) < .001) strangeCurrent = strangeTarget;
    paintStrange(strangeCurrent);
    if (strangeCurrent !== strangeTarget) requestAnimationFrame(animateStrange);
    else strangeAnimating = false;
  }

  function measureStrange() {
    const rect = strangeSection.getBoundingClientRect();
    strangeTarget = clamp(-rect.top / Math.max(1, rect.height - innerHeight), 0, 1);
    if (reducedMotion.matches) { strangeCurrent = strangeTarget; paintStrange(strangeCurrent); return; }
    if (!strangeAnimating) { strangeAnimating = true; requestAnimationFrame(animateStrange); }
  }

  function paintCap(p) {
    const mobile = innerWidth <= 740;
    const travel = smoothstep(0, 1, p);
    const x = (mobile ? 10 : 17) + (mobile ? 80 : 66) * travel;
    const turnToFront = smoothstep(.2, .46, p);
    const turnToSide = smoothstep(.54, .8, p);
    const first = 1 - smoothstep(.28, .45, p);
    const second = smoothstep(.58, .75, p);
    const launch = smoothstep(.39, .58, p);
    const returning = smoothstep(.58, .76, p);
    const shield = reducedMotion.matches ? 0 : smoothstep(.39, .45, p) * (1 - smoothstep(.7, .79, p));
    const impact = smoothstep(.55, .6, p) * (1 - smoothstep(.62, .71, p));
    capSticky.style.setProperty('--cap-x', `${x.toFixed(2)}%`);
    capSticky.style.setProperty('--cap-lift', `${((mobile ? 18 : 60) * Math.sin(p * Math.PI)).toFixed(1)}px`);
    capSticky.style.setProperty('--cap-scale', (1 + (mobile ? .02 : .03) * Math.sin(p * Math.PI)).toFixed(3));
    capSticky.style.setProperty('--cap-start-opacity', (1 - turnToFront).toFixed(3));
    capSticky.style.setProperty('--cap-front-opacity', (turnToFront * (1 - turnToSide)).toFixed(3));
    capSticky.style.setProperty('--cap-end-opacity', turnToSide.toFixed(3));
    capSticky.style.setProperty('--cap-start-rotation', `${(-25 * turnToFront).toFixed(1)}deg`);
    capSticky.style.setProperty('--cap-front-rotation', `${(20 * (1 - turnToFront) - 20 * turnToSide).toFixed(1)}deg`);
    capSticky.style.setProperty('--cap-end-rotation', `${(25 * (1 - turnToSide)).toFixed(1)}deg`);
    capSticky.style.setProperty('--cap-beat-one-opacity', first.toFixed(3));
    capSticky.style.setProperty('--cap-beat-two-opacity', second.toFixed(3));
    capSticky.style.setProperty('--cap-beat-one-shift', `${((1 - first) * -32).toFixed(1)}px`);
    capSticky.style.setProperty('--cap-beat-two-shift', `${((1 - second) * 32).toFixed(1)}px`);
    capSticky.style.setProperty('--cap-shield-opacity', shield.toFixed(3));
    capSticky.style.setProperty('--cap-shield-x', `${(53 + (mobile ? 42 : 60) * launch - (mobile ? 17 : 29) * returning).toFixed(2)}%`);
    capSticky.style.setProperty('--cap-shield-y', `${(49 - 18 * Math.sin(launch * Math.PI) + 5 * returning).toFixed(2)}%`);
    capSticky.style.setProperty('--cap-shield-spin', `${(900 * launch + 180 * returning).toFixed(1)}deg`);
    capSticky.style.setProperty('--cap-shield-scale', (.65 + .5 * Math.sin(launch * Math.PI)).toFixed(3));
    capSticky.style.setProperty('--cap-streak-scale', (launch * (1 - returning)).toFixed(3));
    capSticky.style.setProperty('--cap-launch-x', `${(x + (mobile ? 25 : 8)).toFixed(2)}%`);
    capSticky.style.setProperty('--cap-launch-opacity', (smoothstep(.39, .45, p) * (1 - smoothstep(.52, .64, p))).toFixed(3));
    capSticky.style.setProperty('--cap-launch-scale', (.4 + .6 * smoothstep(.39, .56, p)).toFixed(3));
    capSticky.style.setProperty('--cap-impact-opacity', impact.toFixed(3));
    capSticky.style.setProperty('--cap-impact-scale', (.25 + 1.35 * smoothstep(.55, .7, p)).toFixed(3));
    capSticky.style.setProperty('--cap-ring-scale', (1 + .06 * Math.sin(p * Math.PI)).toFixed(3));
    capSticky.style.setProperty('--cap-emblem-spin', `${(12 * Math.sin(p * Math.PI)).toFixed(1)}deg`);
    capSticky.style.setProperty('--cap-rail', `${(p * 100).toFixed(1)}%`);
    capBeatOne.style.pointerEvents = first > .5 ? 'auto' : 'none';
    capReplay.inert = first <= .5;
    capBeatTwo.style.pointerEvents = second > .5 ? 'auto' : 'none';
  }

  function animateCap() {
    capCurrent += (capTarget - capCurrent) * .14;
    if (Math.abs(capTarget - capCurrent) < .001) capCurrent = capTarget;
    paintCap(capCurrent);
    if (capCurrent !== capTarget) requestAnimationFrame(animateCap);
    else capAnimating = false;
  }

  function measureCap() {
    const rect = capSection.getBoundingClientRect();
    capTarget = clamp(-rect.top / Math.max(1, rect.height - innerHeight), 0, 1);
    if (reducedMotion.matches) { capCurrent = capTarget; paintCap(capCurrent); return; }
    if (!capAnimating) { capAnimating = true; requestAnimationFrame(animateCap); }
  }

  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (introCueActive && !heroSceneActive()) stopIntroCue();
      updateScroll(); measureSpider(); measureIron(); measureStrange(); measureCap();
      updateChapterCues(false);
      scheduleChapterCues();
      const range = hawkeyeSection.getBoundingClientRect();
      if (range.bottom < 0 || range.top > innerHeight) {
        if (!arrowAudio.paused) arrowAudio.pause();
        arrowImpactPlayed.clear();
        lastArrowStage = -1;
      }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();
  if (soundEnabled && heroSceneActive()) playIntroCue();
})();

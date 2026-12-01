(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.hawkeye-story .project-card').forEach((card, cardIndex) => {
    const title = card.querySelector('h3')?.textContent.trim();
    if (!title) return;

    const overlay = document.createElement('div');
    overlay.className = 'project-assemble';
    overlay.setAttribute('aria-hidden', 'true');
    const kicker = document.createElement('span');
    kicker.className = 'project-assemble-kicker';
    kicker.textContent = `Target 0${cardIndex + 1} / materializing`;
    const assembledTitle = document.createElement('span');
    assembledTitle.className = 'project-assemble-title';
    [...title].forEach((character, index) => {
      const letter = document.createElement('span');
      letter.className = 'project-assemble-letter';
      letter.textContent = character === ' ' ? '\u00a0' : character;
      const angle = ((index * 137 + cardIndex * 71) % 360) * Math.PI / 180;
      const radius = 150 + (index * 67 % 190);
      letter.style.setProperty('--scatter-x', `${Math.round(Math.cos(angle) * radius)}px`);
      letter.style.setProperty('--scatter-y', `${Math.round(Math.sin(angle) * radius * .65)}px`);
      letter.style.setProperty('--scatter-rotation', `${index % 2 ? 28 : -28}deg`);
      letter.style.setProperty('--letter-delay', `${Math.min(index * 9, 135)}ms`);
      assembledTitle.append(letter);
    });
    const scan = document.createElement('span');
    scan.className = 'project-assemble-line';
    overlay.append(kicker, assembledTitle, scan);
    card.append(overlay);

    let clearAnimation = 0;
    const play = () => {
      if (reducedMotion.matches) return;
      card.classList.remove('is-assembling');
      void card.offsetWidth;
      card.classList.add('is-assembling');
      clearTimeout(clearAnimation);
      clearAnimation = setTimeout(() => card.classList.remove('is-assembling'), 1080);
    };
    card.addEventListener('pointerenter', play);
    card.addEventListener('focusin', event => {
      if (!card.contains(event.relatedTarget)) play();
    });
  });
})();

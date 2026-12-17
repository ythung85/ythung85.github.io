(function () {
  const dog = document.querySelector('[data-scroll-dog]');
  if (!dog) return;

  const frames = Array.from(dog.querySelectorAll('.scroll-dog-frame'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  let displayedProgress = 0;

  function smoothstep(value) {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
  }

  function update() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    // Ease the scroll signal itself so small wheel movements become continuous motion.
    displayedProgress += (progress - displayedProgress) * (reduceMotion.matches ? 1 : .22);
    const position = displayedProgress * (frames.length - 1);

    frames.forEach((frame, index) => {
      const arrival = index === 0 ? 1 : smoothstep((position - (index - .6)) / .6);
      const departure = index === frames.length - 1 ? 1 : 1 - smoothstep((position - (index + .4)) / .6);
      frame.style.opacity = reduceMotion.matches ? Number(index === Math.round(position)) : arrival * departure;
      if (!reduceMotion.matches) {
        const phase = position - index;
        frame.style.setProperty('--pose-y', `${(-5 * phase + Math.sin(displayedProgress * Math.PI * 5) * 1.5).toFixed(2)}px`);
        frame.style.setProperty('--pose-rotate', `${(phase * 3.5).toFixed(2)}deg`);
      }
    });
    dog.style.setProperty('--dog-progress', `${(displayedProgress * 100).toFixed(1)}%`);
    dog.style.setProperty('--dog-lift', reduceMotion.matches ? '0px' : `${(-7 * Math.sin(displayedProgress * Math.PI)).toFixed(2)}px`);
    dog.style.setProperty('--dog-tilt', reduceMotion.matches ? '0deg' : `${(2.5 * Math.sin(displayedProgress * Math.PI * 2)).toFixed(2)}deg`);
    scheduled = false;
    if (Math.abs(progress - displayedProgress) > .0005) scheduleUpdate();
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  update();
})();

(function () {
  const map = document.querySelector('[data-research-map]');
  if (!map) return;

  const planets = Array.from(map.querySelectorAll('[data-interest]'));
  const graph = map.querySelector('.research-map-graph');
  const resultsWrap = map.querySelector('.research-map-results-wrap');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;
  let closeTimer = null;

  // Keep each label upright while its planet follows a shared elliptical path.
  const startingAngles = [-3 * Math.PI / 4, -Math.PI / 4, 3 * Math.PI / 4, Math.PI / 4];
  let phase = 0;
  let lastFrame = 0;
  let orbitRunning = false;
  let orbitVisible = false;

  function placePlanets() {
    const width = graph.clientWidth;
    const height = graph.clientHeight;
    const radiusX = Math.min(100, Math.max(0, (width - 112) / 2));
    const radiusY = Math.min(82, Math.max(0, (height - 92) / 2));
    planets.forEach((planet, index) => {
      const angle = startingAngles[index] + phase;
      const x = Math.cos(angle) * radiusX;
      const y = Math.sin(angle) * radiusY;
      planet.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });
  }

  function orbitFrame(now) {
    if (!orbitRunning) return;
    const aiming = graph.querySelector('.map-planet:hover, .map-planet:focus-visible');
    if (lastFrame && !aiming) phase += Math.min(now - lastFrame, 64) * (2 * Math.PI / 52000);
    lastFrame = now;
    placePlanets();
    window.requestAnimationFrame(orbitFrame);
  }

  function syncOrbit() {
    const shouldRun = orbitVisible && !document.hidden && !reduceMotion.matches;
    if (shouldRun && !orbitRunning) {
      orbitRunning = true;
      lastFrame = 0;
      window.requestAnimationFrame(orbitFrame);
    } else if (!shouldRun) {
      orbitRunning = false;
      lastFrame = 0;
      placePlanets();
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      orbitVisible = entries[0].isIntersecting;
      syncOrbit();
    }, { threshold: 0.05 }).observe(graph);
  } else {
    orbitVisible = true;
    syncOrbit();
  }
  window.addEventListener('resize', placePlanets);
  document.addEventListener('visibilitychange', syncOrbit);
  reduceMotion.addEventListener?.('change', syncOrbit);
  placePlanets();

  planets.forEach(planet => {
    planet.addEventListener('click', () => {
      window.clearTimeout(closeTimer);
      const chosen = planet.dataset.interest;
      const next = chosen === active ? null : chosen;

      planets.forEach(button => {
        const selected = button.dataset.interest === next;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-expanded', String(selected));
      });

      if (next) {
        map.querySelectorAll('.research-map-results').forEach(panel => {
          panel.hidden = panel.id !== `map-list-${next}`;
        });
        resultsWrap.classList.add('is-open');
      } else {
        resultsWrap.classList.remove('is-open');
        closeTimer = window.setTimeout(() => {
          if (!active) map.querySelectorAll('.research-map-results').forEach(panel => { panel.hidden = true; });
        }, reduceMotion.matches ? 0 : 420);
      }
      active = next;
    });
  });
})();

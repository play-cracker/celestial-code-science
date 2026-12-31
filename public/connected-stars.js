(() => {
  const palettes = {
    light: { stars: ['#886c9d', '#a2775b', '#706588'], line: '128, 96, 143', opacity: 0.36 },
    dark: { stars: ['#f7ebd0', '#f5e0a8', '#f4edf8'], line: '255, 255, 255', opacity: 0.5 },
  };

  function mountStarfield(element) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;

    element.append(canvas);
    const palette = element.dataset.tone === 'light' ? palettes.light : palettes.dark;
    const loadingScreen = document.getElementById('celestial-loading');
    const insideLoadingScreen = loadingScreen?.contains(element);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let connectionDistance = 0;
    let frame = 0;
    let lastFrame = 0;
    let stars = [];

    function paint() {
      context.clearRect(0, 0, width, height);
      context.lineWidth = 0.85;
      const maxDistanceSquared = connectionDistance ** 2;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        for (let j = i + 1; j < stars.length; j++) {
          const other = stars[j];
          const distanceSquared = (star.x - other.x) ** 2 + (star.y - other.y) ** 2;
          if (distanceSquared >= maxDistanceSquared) continue;

          const opacity = (1 - Math.sqrt(distanceSquared) / connectionDistance) * palette.opacity;
          context.strokeStyle = `rgba(${palette.line}, ${opacity})`;
          context.beginPath();
          context.moveTo(star.x, star.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      }

      for (const star of stars) {
        context.globalAlpha = star.opacity;
        context.fillStyle = star.color;
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function animate(now) {
      const elapsed = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      for (const star of stars) {
        star.x += star.vx * elapsed;
        star.y += star.vy * elapsed;

        if (star.x < 0 || star.x > width) {
          star.x = Math.max(0, Math.min(width, star.x));
          star.vx *= -1;
        }
        if (star.y < 0 || star.y > height) {
          star.y = Math.max(0, Math.min(height, star.y));
          star.vy *= -1;
        }
      }

      paint();
      frame = window.requestAnimationFrame(animate);
    }

    function updateMotion() {
      window.cancelAnimationFrame(frame);
      if (!width || !height || document.hidden) return;

      const loadingVisible = Boolean(loadingScreen && !loadingScreen.hasAttribute('data-ready'));
      const visible = insideLoadingScreen
        ? loadingVisible && !loadingScreen.hasAttribute('data-failed')
        : !loadingVisible;

      paint();
      if (!visible || reducedMotion.matches) return;

      lastFrame = performance.now();
      frame = window.requestAnimationFrame(animate);
    }

    function resize() {
      const bounds = element.getBoundingClientRect();
      const previousWidth = width;
      const previousHeight = height;
      width = bounds.width;
      height = bounds.height;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const mobile = width < 768;
      const count = mobile ? 24 : 50;
      connectionDistance = mobile ? 106 : 138;

      if (stars.length === count && previousWidth && previousHeight) {
        for (const star of stars) {
          star.x *= width / previousWidth;
          star.y *= height / previousHeight;
        }
      } else {
        stars = Array.from({ length: count }, (_, index) => {
          const direction = Math.random() * Math.PI * 2;
          const speed = (mobile ? 7 : 11) + Math.random() * 12;
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: Math.cos(direction) * speed,
            vy: Math.sin(direction) * speed,
            radius: 0.85 + Math.random() * (mobile ? 0.9 : 1.3),
            opacity: 0.38 + Math.random() * 0.32,
            color: palette.stars[index % palette.stars.length],
          };
        });
      }

      updateMotion();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(element);
    const loadingObserver = new MutationObserver(updateMotion);
    if (loadingScreen) loadingObserver.observe(loadingScreen, { attributeFilter: ['data-ready', 'data-failed'] });
    reducedMotion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateMotion);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      loadingObserver.disconnect();
      reducedMotion.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateMotion);
      canvas.remove();
    };
  }

  class CelestialStarfield extends HTMLElement {
    #unmount;

    connectedCallback() {
      this.#unmount = mountStarfield(this);
    }

    disconnectedCallback() {
      this.#unmount?.();
    }
  }

  customElements.define('celestial-starfield', CelestialStarfield);
})();

(() => {
  const palettes = {
    light: { stars: ['#886c9d', '#a2775b', '#706588'], line: '128, 96, 143', opacity: 0.36 },
    dark: { stars: ['#f7ebd0', '#f5e0a8', '#f4edf8'], line: '255, 255, 255', opacity: 0.5 },
  };

  const planetStyles = [
    { x: 0.075, y: 0.27, radius: 13, light: '#f4e7fc', mid: '#ac8fbd', shade: '#6b507d' },
    { x: 0.945, y: 0.47, radius: 17, light: '#fff1d4', mid: '#d3a481', shade: '#99617b', ring: '#a27b85' },
    { x: 0.16, y: 0.83, radius: 10, light: '#edf3e5', mid: '#9eb7a4', shade: '#61877f' },
  ];

  function wrap(position, size) {
    return ((position % size) + size) % size;
  }

  function makePlanet(style, pixelRatio, scale) {
    const radius = style.radius * scale;
    const half = Math.ceil(radius * (style.ring ? 2.1 : 1.2));
    const size = half * 2;
    const image = document.createElement('canvas');
    image.width = Math.ceil(size * pixelRatio);
    image.height = image.width;
    const brush = image.getContext('2d');
    if (!brush) return null;

    brush.setTransform(pixelRatio, 0, 0, pixelRatio, half * pixelRatio, half * pixelRatio);

    function drawRing(start, end) {
      brush.save();
      brush.rotate(-0.4);
      brush.strokeStyle = style.ring;
      brush.lineWidth = 1;
      for (const spread of [1.65, 1.9]) {
        brush.beginPath();
        brush.ellipse(0, 0, radius * spread, radius * 0.45 * spread / 1.9, 0, start, end);
        brush.stroke();
      }
      brush.restore();
    }

    if (style.ring) drawRing(0, Math.PI * 2);

    const surface = brush.createRadialGradient(-radius * 0.4, -radius * 0.4, 0, 0, 0, radius);
    surface.addColorStop(0, style.light);
    surface.addColorStop(0.62, style.mid);
    surface.addColorStop(1, style.shade);
    brush.fillStyle = surface;
    brush.beginPath();
    brush.arc(0, 0, radius, 0, Math.PI * 2);
    brush.fill();

    if (style.ring) drawRing(0, Math.PI);

    return { image, size, x: style.x, y: style.y };
  }

  function mountStarfield(element) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;

    element.append(canvas);
    const palette = element.dataset.tone === 'light' ? palettes.light : palettes.dark;
    const pageField = element.dataset.scene === 'page';
    const loadingScreen = document.getElementById('celestial-loading');
    const insideLoadingScreen = loadingScreen?.contains(element);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let mobile = false;
    let connectionDistance = 0;
    let frame = 0;
    let lastFrame = 0;
    let skyTime = 0;
    let scrollTarget = pageField ? window.scrollY : 0;
    let scrollPosition = scrollTarget;
    let stars = [];
    let distantStars = [];
    let planets = [];
    let meteor;
    let nextMeteor = 2.2;

    function paintDistantStars(scroll) {
      for (const star of distantStars) {
        const phase = skyTime * star.rate + star.phase;
        const x = star.x * width + Math.sin(phase) * 1.8;
        const y = wrap(star.y * height + Math.cos(phase) * 2 - scroll * 0.018, height);
        const radius = star.radius;

        context.globalAlpha = star.opacity + Math.sin(phase) * 0.07;
        context.fillStyle = star.color;
        context.beginPath();
        if (star.sparkle) {
          context.moveTo(x, y - radius * 2);
          context.lineTo(x + radius, y);
          context.lineTo(x, y + radius * 2);
          context.lineTo(x - radius, y);
          context.closePath();
        } else {
          context.arc(x, y, radius, 0, Math.PI * 2);
        }
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function paintPlanets(scroll) {
      context.globalAlpha = mobile ? 0.34 : 0.48;
      planets.forEach((planet, index) => {
        const half = planet.size / 2;
        const drift = skyTime * 0.28 + index * 1.7;
        const x = planet.x * width + Math.sin(drift) * 6;
        const y = wrap(planet.y * height + Math.cos(drift) * 8 - scroll * 0.11 + half, height + planet.size) - half;
        context.drawImage(planet.image, x - half, y - half, planet.size, planet.size);
      });
      context.globalAlpha = 1;
    }

    function startMeteor() {
      const direction = Math.random() < 0.5 ? 1 : -1;
      meteor = {
        born: skyTime,
        direction,
        x: width * (direction > 0 ? 0.09 + Math.random() * 0.23 : 0.69 + Math.random() * 0.23),
        y: height * (0.16 + Math.random() * 0.22),
      };
      nextMeteor = skyTime + 8 + Math.random() * 7;
    }

    function paintMeteor() {
      if (!meteor || reducedMotion.matches) return;
      const age = skyTime - meteor.born;
      const duration = 1.2;
      if (age >= duration) return;

      const length = mobile ? 55 : 98;
      const speed = mobile ? 155 : 280;
      const x = meteor.x + meteor.direction * age * speed;
      const y = meteor.y + age * speed * 0.4;
      const tailX = x - length * meteor.direction;
      const tailY = y - length * 0.4;
      const trail = context.createLinearGradient(tailX, tailY, x, y);
      trail.addColorStop(0, `rgba(${palette.line}, 0)`);
      trail.addColorStop(0.8, `rgba(${palette.line}, 0.5)`);
      trail.addColorStop(1, palette.stars[1]);

      context.globalAlpha = Math.sin(age / duration * Math.PI) * 0.8;
      context.lineWidth = 1.4;
      context.strokeStyle = trail;
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(x, y);
      context.stroke();
      context.fillStyle = palette.stars[1];
      context.beginPath();
      context.arc(x, y, 1.6, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
    }

    function paint() {
      context.clearRect(0, 0, width, height);
      const scroll = reducedMotion.matches ? 0 : scrollPosition;
      const shift = scroll * 0.045;
      if (pageField) {
        paintDistantStars(scroll);
        paintPlanets(scroll);
      }

      context.lineWidth = 0.85;
      const maxDistanceSquared = connectionDistance ** 2;

      for (const star of stars) star.screenY = shift ? wrap(star.y - shift, height) : star.y;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        for (let j = i + 1; j < stars.length; j++) {
          const other = stars[j];
          const distanceSquared = (star.x - other.x) ** 2 + (star.screenY - other.screenY) ** 2;
          if (distanceSquared >= maxDistanceSquared) continue;

          const opacity = (1 - Math.sqrt(distanceSquared) / connectionDistance) * palette.opacity;
          context.strokeStyle = `rgba(${palette.line}, ${opacity})`;
          context.beginPath();
          context.moveTo(star.x, star.screenY);
          context.lineTo(other.x, other.screenY);
          context.stroke();
        }
      }

      for (const star of stars) {
        context.globalAlpha = star.opacity;
        context.fillStyle = star.color;
        context.beginPath();
        context.arc(star.x, star.screenY, star.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      paintMeteor();
    }

    function animate(now) {
      frame = window.requestAnimationFrame(animate);
      const difference = now - lastFrame;
      if (pageField && mobile && difference < 30) return;

      const elapsed = Math.min(difference / 1000, 0.05);
      lastFrame = now;
      skyTime += elapsed;
      scrollPosition += (scrollTarget - scrollPosition) * Math.min(elapsed * 9, 1);

      if (pageField && skyTime >= nextMeteor) startMeteor();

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
      mobile = width < 768;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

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

      if (pageField) {
        const distantCount = mobile ? 42 : 78;
        if (distantStars.length !== distantCount) {
          distantStars = Array.from({ length: distantCount }, (_, index) => ({
            x: Math.random(),
            y: Math.random(),
            radius: 0.45 + Math.random() * 0.65,
            opacity: 0.22 + Math.random() * 0.14,
            phase: Math.random() * Math.PI * 2,
            rate: 0.45 + Math.random() * 0.55,
            color: palette.stars[index % palette.stars.length],
            sparkle: index % 9 === 0,
          }));
        }
        const visiblePlanets = mobile ? planetStyles.slice(0, 2) : planetStyles;
        planets = visiblePlanets.map(style => makePlanet(style, ratio, mobile ? 0.65 : 1)).filter(Boolean);
      }

      updateMotion();
    }

    function readScroll() {
      scrollTarget = window.scrollY;
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(element);
    const loadingObserver = new MutationObserver(updateMotion);
    if (loadingScreen) loadingObserver.observe(loadingScreen, { attributeFilter: ['data-ready', 'data-failed'] });
    reducedMotion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateMotion);
    if (pageField) window.addEventListener('scroll', readScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      loadingObserver.disconnect();
      reducedMotion.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateMotion);
      if (pageField) window.removeEventListener('scroll', readScroll);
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


import { useEffect, useRef } from 'react';

interface Star {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  brightness: number;
}

const AnimatedStars = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    // Reduce star count on mobile devices
    const isMobile = window.innerWidth < 768;
    const starCount = isMobile ? 20 : 50; // Reduced from 50 to 20 on mobile
    const stars: Star[] = [];
    const connectionDistance = isMobile ? 80 : 100; // Shorter connections on mobile

    // Initialize stars with reduced brightness on mobile
    for (let i = 0; i < starCount; i++) {
      stars.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * (isMobile ? 1 : 2), // Slower movement on mobile
        vy: (Math.random() - 0.5) * (isMobile ? 1 : 2),
        size: Math.random() * (isMobile ? 1 : 1.5) + (isMobile ? 1 : 2), // Smaller stars on mobile
        brightness: Math.random() * (isMobile ? 0.2 : 0.4) + (isMobile ? 0.3 : 0.7), // Much dimmer on mobile
      });
    }

    starsRef.current = stars;

    // Create star elements with mobile-optimized styling
    stars.forEach((star) => {
      const starElement = document.createElement('div');
      starElement.className = 'absolute rounded-full';
      starElement.style.width = `${star.size}px`;
      starElement.style.height = `${star.size}px`;
      // Use dimmer colors on mobile
      const baseColor = isMobile ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.8)';
      starElement.style.background = `rgba(255, 255, 255, ${star.brightness})`;
      const glowIntensity = isMobile ? star.size * 2 : star.size * 6;
      const secondaryGlow = isMobile ? star.size * 1 : star.size * 3;
      starElement.style.boxShadow = `0 0 ${glowIntensity}px rgba(255, 255, 255, ${star.brightness * (isMobile ? 0.3 : 0.9)}), 0 0 ${secondaryGlow}px rgba(255, 215, 0, ${star.brightness * (isMobile ? 0.2 : 0.5)})`;
      starElement.id = `star-${star.id}`;
      container.appendChild(starElement);
    });

    const animate = () => {
      const container = containerRef.current;
      if (!container) return;

      // Clear existing connection lines
      const existingLines = container.querySelectorAll('.connection-line');
      existingLines.forEach(line => line.remove());

      starsRef.current.forEach((star) => {
        // Update star position
        star.x += star.vx;
        star.y += star.vy;

        // Bounce off edges instead of wrapping
        if (star.x < 0 || star.x > window.innerWidth) {
          star.vx *= -1;
          star.x = Math.max(0, Math.min(window.innerWidth, star.x));
        }
        if (star.y < 0 || star.y > window.innerHeight) {
          star.vy *= -1;
          star.y = Math.max(0, Math.min(window.innerHeight, star.y));
        }

        // Update star element position
        const starElement = document.getElementById(`star-${star.id}`);
        if (starElement) {
          starElement.style.left = `${star.x}px`;
          starElement.style.top = `${star.y}px`;
        }

        // Check for connections with other stars (reduced on mobile)
        starsRef.current.forEach((otherStar) => {
          if (star.id >= otherStar.id) return;

          const dx = otherStar.x - star.x;
          const dy = otherStar.y - star.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < connectionDistance) {
            // Create dimmer connection lines on mobile
            const line = document.createElement('div');
            line.className = 'connection-line';
            
            const angle = Math.atan2(dy, dx);
            const maxOpacity = isMobile ? 0.2 : 0.6; // Much dimmer on mobile
            const opacity = Math.max(0, 1 - distance / connectionDistance) * maxOpacity;
            
            line.style.position = 'absolute';
            line.style.left = `${star.x}px`;
            line.style.top = `${star.y}px`;
            line.style.width = `${distance}px`;
            line.style.height = '1px';
            line.style.transform = `rotate(${angle}rad)`;
            line.style.transformOrigin = '0 0';
            line.style.background = `rgba(255, 255, 255, ${opacity})`;
            line.style.pointerEvents = 'none';
            
            container.appendChild(line);
          }
        });
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle window resize
    const handleResize = () => {
      starsRef.current.forEach((star) => {
        if (star.x > window.innerWidth) star.x = window.innerWidth;
        if (star.y > window.innerHeight) star.y = window.innerHeight;
      });
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <div ref={containerRef} className="stars-container" />;
};

export default AnimatedStars;

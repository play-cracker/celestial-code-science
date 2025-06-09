
import { useEffect, useRef } from 'react';

interface Star {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

const AnimatedStars = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const starCount = 50;
    const stars: Star[] = [];
    const connectionDistance = 150;

    // Initialize stars
    for (let i = 0; i < starCount; i++) {
      stars.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
      });
    }

    starsRef.current = stars;

    // Create star elements
    stars.forEach((star) => {
      const starElement = document.createElement('div');
      starElement.className = 'absolute rounded-full bg-white opacity-80';
      starElement.style.width = `${star.size}px`;
      starElement.style.height = `${star.size}px`;
      starElement.style.boxShadow = `0 0 ${star.size * 2}px rgba(241, 245, 249, 0.6)`;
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

        // Wrap around screen edges
        if (star.x < 0) star.x = window.innerWidth;
        if (star.x > window.innerWidth) star.x = 0;
        if (star.y < 0) star.y = window.innerHeight;
        if (star.y > window.innerHeight) star.y = 0;

        // Update star element position
        const starElement = document.getElementById(`star-${star.id}`);
        if (starElement) {
          starElement.style.left = `${star.x}px`;
          starElement.style.top = `${star.y}px`;
        }

        // Check for connections with other stars
        starsRef.current.forEach((otherStar) => {
          if (star.id >= otherStar.id) return;

          const distance = Math.sqrt(
            Math.pow(star.x - otherStar.x, 2) + Math.pow(star.y - otherStar.y, 2)
          );

          if (distance < connectionDistance) {
            // Create connection line
            const line = document.createElement('div');
            line.className = 'connection-line';
            
            const angle = Math.atan2(otherStar.y - star.y, otherStar.x - star.x);
            const opacity = Math.max(0, 1 - distance / connectionDistance) * 0.4;
            
            line.style.left = `${star.x}px`;
            line.style.top = `${star.y}px`;
            line.style.width = `${distance}px`;
            line.style.transform = `rotate(${angle}rad)`;
            line.style.transformOrigin = '0 0';
            line.style.opacity = opacity.toString();
            line.style.background = `linear-gradient(90deg, transparent, rgba(217, 119, 6, ${opacity}), transparent)`;
            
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

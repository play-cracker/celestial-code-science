import { useEffect, useRef } from 'react';

interface Planet {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  orbitRadius: number;
  orbitSpeed: number;
  centerX: number;
  centerY: number;
  angle: number;
}

const PlanetBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const planetsRef = useRef<Planet[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const planetCount = window.innerWidth < 768 ? 4 : 6; // Fewer planets on mobile
    const planets: Planet[] = [];

    // Planet color palette inspired by real planets
    const planetColors = [
      'rgba(255, 165, 0, 0.3)',   // Jupiter-like orange
      'rgba(255, 69, 0, 0.25)',   // Mars-like red
      'rgba(135, 206, 235, 0.3)', // Neptune-like blue  
      'rgba(255, 215, 0, 0.2)',   // Venus-like golden
      'rgba(128, 0, 128, 0.25)',  // Mystic purple
      'rgba(0, 128, 128, 0.3)',   // Teal cosmic
    ];

    // Initialize planets with orbital motion
    for (let i = 0; i < planetCount; i++) {
      const centerX = Math.random() * window.innerWidth;
      const centerY = Math.random() * window.innerHeight;
      const orbitRadius = 50 + Math.random() * 150; // Orbit distance from center
      const angle = Math.random() * Math.PI * 2; // Starting angle

      planets.push({
        id: i,
        x: centerX + Math.cos(angle) * orbitRadius,
        y: centerY + Math.sin(angle) * orbitRadius,
        size: window.innerWidth < 768 ? 20 + Math.random() * 30 : 30 + Math.random() * 50,
        color: planetColors[i % planetColors.length],
        orbitRadius,
        orbitSpeed: 0.001 + Math.random() * 0.002, // Slow orbital motion
        centerX,
        centerY,
        angle,
      });
    }

    planetsRef.current = planets;

    // Create planet elements
    planets.forEach((planet) => {
      const planetElement = document.createElement('div');
      planetElement.className = 'absolute rounded-full planet-element';
      planetElement.style.width = `${planet.size}px`;
      planetElement.style.height = `${planet.size}px`;
      planetElement.style.background = `radial-gradient(circle at 30% 30%, ${planet.color.replace('0.', '0.6')}, ${planet.color})`;
      planetElement.style.boxShadow = `
        0 0 ${planet.size}px ${planet.color},
        inset -${planet.size/4}px -${planet.size/4}px ${planet.size/2}px rgba(0,0,0,0.3)
      `;
      planetElement.style.filter = 'blur(0.5px)';
      planetElement.id = `planet-${planet.id}`;
      container.appendChild(planetElement);

      // Add a subtle orbit path (barely visible)
      const orbitElement = document.createElement('div');
      orbitElement.className = 'absolute rounded-full border border-cosmic-amber/5';
      orbitElement.style.width = `${planet.orbitRadius * 2}px`;
      orbitElement.style.height = `${planet.orbitRadius * 2}px`;
      orbitElement.style.left = `${planet.centerX - planet.orbitRadius}px`;
      orbitElement.style.top = `${planet.centerY - planet.orbitRadius}px`;
      orbitElement.style.pointerEvents = 'none';
      container.appendChild(orbitElement);
    });

    const animate = () => {
      planetsRef.current.forEach((planet) => {
        // Update orbital position
        planet.angle += planet.orbitSpeed;
        planet.x = planet.centerX + Math.cos(planet.angle) * planet.orbitRadius;
        planet.y = planet.centerY + Math.sin(planet.angle) * planet.orbitRadius;

        // Keep planets within screen bounds by adjusting orbit center if needed
        if (planet.x < 0 || planet.x > window.innerWidth || 
            planet.y < 0 || planet.y > window.innerHeight) {
          planet.centerX = Math.max(planet.orbitRadius, Math.min(window.innerWidth - planet.orbitRadius, planet.centerX));
          planet.centerY = Math.max(planet.orbitRadius, Math.min(window.innerHeight - planet.orbitRadius, planet.centerY));
        }

        // Update planet element position
        const planetElement = document.getElementById(`planet-${planet.id}`);
        if (planetElement) {
          planetElement.style.left = `${planet.x - planet.size/2}px`;
          planetElement.style.top = `${planet.y - planet.size/2}px`;
        }
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle window resize
    const handleResize = () => {
      planetsRef.current.forEach((planet) => {
        planet.centerX = Math.min(planet.centerX, window.innerWidth - planet.orbitRadius);
        planet.centerY = Math.min(planet.centerY, window.innerHeight - planet.orbitRadius);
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

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-0" />;
};

export default PlanetBackground;

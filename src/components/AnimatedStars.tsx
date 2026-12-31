import { createElement } from 'react';

interface AnimatedStarsProps {
  className?: string;
  scene?: 'page';
  tone?: 'dark' | 'light';
}

export default function AnimatedStars({ className = 'stars-container', scene, tone = 'dark' }: AnimatedStarsProps) {
  return createElement('celestial-starfield', {
    class: className,
    'data-scene': scene,
    'data-tone': tone,
    'aria-hidden': true,
  });
}

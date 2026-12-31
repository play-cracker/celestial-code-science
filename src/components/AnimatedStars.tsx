import { createElement } from 'react';

interface AnimatedStarsProps {
  className?: string;
  tone?: 'dark' | 'light';
}

export default function AnimatedStars({ className = 'stars-container', tone = 'dark' }: AnimatedStarsProps) {
  return createElement('celestial-starfield', {
    class: className,
    'data-tone': tone,
    'aria-hidden': true,
  });
}

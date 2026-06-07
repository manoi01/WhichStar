'use client';

import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  layer: 'far' | 'near';
}

function StarLayer({
  stars,
  x,
  y,
}: {
  stars: Star[];
  x: MotionValue<number>;
  y: MotionValue<number>;
}) {
  return (
    <motion.div className="absolute inset-0" style={{ x, y }}>
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
            willChange: 'opacity, transform',
          }}
        />
      ))}
    </motion.div>
  );
}

export default function StarsBackground() {
  const [stars, setStars] = useState<Star[]>([]);
  const prefersReducedMotion = useReducedMotion();

  // Smoothed pointer position drives two depth layers — far stars drift less
  // than near ones, giving the sky subtle depth as the cursor moves.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 50, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 50, damping: 20 });
  const farX = useTransform(smoothX, (v) => v * -10);
  const farY = useTransform(smoothY, (v) => v * -10);
  const nearX = useTransform(smoothX, (v) => v * -25);
  const nearY = useTransform(smoothY, (v) => v * -25);

  useEffect(() => {
    setStars(
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 0.5,
        delay: Math.random() * 4,
        duration: Math.random() * 2 + 2,
        layer: Math.random() < 0.6 ? 'far' : 'near',
      }))
    );
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const handlePointerMove = (e: PointerEvent) => {
      pointerX.set((e.clientX / window.innerWidth - 0.5) * 2);
      pointerY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [prefersReducedMotion, pointerX, pointerY]);

  const farStars = stars.filter((star) => star.layer === 'far');
  const nearStars = stars.filter((star) => star.layer === 'near');

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
      aria-hidden="true"
    >
      <StarLayer stars={farStars} x={farX} y={farY} />
      <StarLayer stars={nearStars} x={nearX} y={nearY} />
    </div>
  );
}

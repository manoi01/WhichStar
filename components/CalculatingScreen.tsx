'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { startCalculatingLoop, stopCalculatingLoop } from '@/lib/sounds';

interface Props {
  onComplete: () => void;
}

// Particles burst outward from the star at evenly spaced angles around the circle.
const PARTICLES = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2;
  return { id: i, dx: Math.cos(angle) * 80, dy: Math.sin(angle) * 80, delay: i * 0.18 };
});

export default function CalculatingScreen({ onComplete }: Props) {
  const [showAlmostDone, setShowAlmostDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(onComplete, 2200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  useEffect(() => {
    const timer = setTimeout(() => setShowAlmostDone(true), 1400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    startCalculatingLoop();
    return () => stopCalculatingLoop();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 text-center"
    >
      <div className="relative mb-8">
        <div className="animate-pulse-star text-7xl" role="img" aria-label="กำลังคำนวณ">
          ⭐
        </div>
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-white"
              animate={{ x: [0, p.dx], y: [0, p.dy], opacity: [0.8, 0], scale: [1, 0.4] }}
              transition={{ duration: 1.6, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
        </div>
      </div>
      <p className="font-serif text-xl text-white/80 mb-2">
        กำลังอ่านดวงดาว...
      </p>
      <p className="font-sans text-sm text-white/40">
        ห้วงจักรวาลกำลังค้นหาดาวของคุณ
      </p>
      <AnimatePresence>
        {showAlmostDone && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="font-sans text-xs text-white/30 mt-3"
          >
            เกือบเสร็จแล้ว...
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

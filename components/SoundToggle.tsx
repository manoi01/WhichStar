'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { isMuted, setMuted } from '@/lib/sounds';

export default function SoundToggle() {
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    // localStorage is unavailable during SSR, so the persisted preference can
    // only be read after mount — this one-time sync can't be a render value.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMutedState(isMuted());
  }, []);

  const toggle = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.9, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
      onClick={toggle}
      aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
      aria-pressed={muted}
      className="fixed top-4 right-4 z-20 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 border border-white/20 text-base text-white backdrop-blur-sm hover:bg-white/18 active:bg-white/22 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a1f]"
    >
      <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
    </motion.button>
  );
}

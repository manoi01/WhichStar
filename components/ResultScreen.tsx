'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, type Variants, type TargetAndTransition } from 'framer-motion';
import { toPng } from 'html-to-image';
import { StarType, Scores } from '@/lib/types';
import { results } from '@/lib/results';
import { compatibility } from '@/lib/compatibility';
import { playSound } from '@/lib/sounds';
import { haptic } from '@/lib/haptics';
import DownloadableResultCard from './DownloadableResultCard';

interface Props {
  scores: Scores;
  resultType: StarType;
  onReplay: () => void;
}

const STAR_ICONS: Record<StarType, string> = {
  meteor: '☄️',
  nebula: '🌌',
  planet: '🪐',
  sun: '☀️',
};

const STAR_LABELS: Record<StarType, string> = {
  meteor: 'ดาวตก',
  nebula: 'เนบิวลา',
  planet: 'ดาวเคราะห์',
  sun: 'ดาวฤกษ์',
};

const STAR_COLORS: Record<StarType, string> = {
  meteor: '#e24b4a',
  nebula: '#7f77dd',
  planet: '#1d9e75',
  sun: '#ef9f27',
};

const STAR_TYPES: StarType[] = ['meteor', 'nebula', 'planet', 'sun'];

// The card fades/slides in like every other screen, then orchestrates a
// line-by-line reveal of its children via staggerChildren.
const screenVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, staggerChildren: 0.1, delayChildren: 0.15 },
  },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

const revealItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

const iconReveal: Variants = {
  hidden: { opacity: 0, scale: 0, rotate: -180 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 200, damping: 16 },
  },
};

const tapSpring: TargetAndTransition = {
  scale: 0.97,
  transition: { type: 'spring', stiffness: 400, damping: 20 },
};

export default function ResultScreen({ scores, resultType, onReplay }: Props) {
  const [shared, setShared] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadHint, setDownloadHint] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const result = results[resultType];
  const compat = compatibility[resultType];
  const total = Object.values(scores).reduce((a, b) => a + b, 0);

  useEffect(() => {
    playSound('chime');
    haptic([20, 50, 30]);
  }, []);

  const handleShare = async () => {
    const url = `${window.location.origin}/result/${resultType}`;
    const text = `ฉันคือ ${result.name} — ${result.subtitle}!\nค้นพบดาวของคุณที่ WhichStar ⭐`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'WhichStar - คุณคือดาวดวงไหน?', text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {
      // user cancelled
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    haptic(15);
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      if (isIOS) {
        window.open(dataUrl, '_blank');
        setDownloadHint(true);
      } else {
        const link = document.createElement('a');
        link.download = `whichstar-${resultType}.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch {
      // canvas capture failed — nothing we can do, just stay silent
    } finally {
      setDownloading(false);
    }
  };

  return (
    <motion.div
      variants={screenVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex flex-col min-h-screen px-6 py-10"
    >
      {/* Hero */}
      <div className="text-center mb-8">
        <motion.div variants={iconReveal} className="text-7xl mb-4" role="img" aria-label={result.name}>
          {result.icon}
        </motion.div>
        <motion.h2 variants={revealItem} className="font-serif text-3xl font-bold text-white mb-1">
          {result.name}
        </motion.h2>
        <motion.p variants={revealItem} className="font-sans text-base font-semibold" style={{ color: result.color }}>
          {result.subtitle}
        </motion.p>
      </div>

      {/* Description */}
      <motion.div variants={revealItem} className="mb-5 p-4 bg-white/5 rounded-2xl border border-white/10">
        <p className="font-sans text-sm text-white/80 leading-relaxed">
          {result.description}
        </p>
      </motion.div>

      {/* Strengths & Warnings */}
      <motion.div variants={revealItem} className="space-y-3 mb-6">
        <div
          className="p-4 rounded-xl border"
          style={{
            borderColor: `${result.color}50`,
            backgroundColor: `${result.color}12`,
          }}
        >
          <p className="font-sans text-xs text-white/55 uppercase tracking-wider mb-1">
            จุดแข็ง
          </p>
          <p className="font-sans text-sm text-white/90">{result.strengths}</p>
        </div>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="font-sans text-xs text-white/55 uppercase tracking-wider mb-1">
            ระวัง
          </p>
          <p className="font-sans text-sm text-white/75">{result.warnings}</p>
        </div>
      </motion.div>

      {/* Score Breakdown */}
      <motion.div variants={revealItem} className="mb-8">
        <p className="font-sans text-xs text-white/55 uppercase tracking-wider mb-3">
          สัดส่วนพลังดาว
        </p>
        <div className="space-y-2.5">
          {STAR_TYPES.map((type, idx) => {
            const pct = total > 0 ? Math.round((scores[type] / total) * 100) : 0;
            return (
              <div key={type} className="flex items-center gap-3">
                <span className="text-base w-5">{STAR_ICONS[type]}</span>
                <span className="font-sans text-xs text-white/55 w-16 shrink-0">
                  {STAR_LABELS[type]}
                </span>
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, delay: 0.85 + idx * 0.1, ease: 'easeOut' }}
                    style={{ backgroundColor: STAR_COLORS[type] }}
                  />
                </div>
                <span className="font-sans text-xs text-white/45 w-8 text-right shrink-0">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Compatibility */}
      <motion.div variants={revealItem} className="space-y-3 mb-8">
        <p className="font-sans text-xs text-white/55 uppercase tracking-wider mb-1">
          ดวงดาวที่เข้ากันได้
        </p>
        <div
          className="p-4 rounded-xl border"
          style={{
            borderColor: `${STAR_COLORS[compat.best.type]}50`,
            backgroundColor: `${STAR_COLORS[compat.best.type]}12`,
          }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xl" role="img" aria-label={STAR_LABELS[compat.best.type]}>
              {STAR_ICONS[compat.best.type]}
            </span>
            <span className="font-sans text-sm font-semibold text-white">
              เข้ากันดีกับ{STAR_LABELS[compat.best.type]}
            </span>
          </div>
          <p className="font-sans text-sm text-white/75 leading-relaxed">{compat.best.reason}</p>
        </div>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xl" role="img" aria-label={STAR_LABELS[compat.challenge.type]}>
              {STAR_ICONS[compat.challenge.type]}
            </span>
            <span className="font-sans text-sm font-semibold text-white/80">
              ต้องปรับจูนกับ{STAR_LABELS[compat.challenge.type]}
            </span>
          </div>
          <p className="font-sans text-sm text-white/65 leading-relaxed">{compat.challenge.reason}</p>
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div variants={revealItem} className="space-y-3">
        <motion.button
          whileTap={tapSpring}
          onClick={handleShare}
          className="w-full min-h-[44px] py-3 bg-white/10 border border-white/20 rounded-full text-white font-sans text-sm font-medium hover:bg-white/16 active:bg-white/22 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a1f]"
          aria-label="แชร์ผลลัพธ์"
        >
          {shared ? '✅ คัดลอกแล้ว' : '✨ แชร์ผลลัพธ์'}
        </motion.button>
        <div className="flex gap-3">
          <motion.button
            whileTap={tapSpring}
            onClick={handleDownload}
            disabled={downloading}
            className="flex-1 min-h-[44px] py-3 bg-white/5 border border-white/12 rounded-full text-white/65 font-sans text-sm hover:bg-white/10 active:bg-white/14 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a1f] disabled:opacity-50"
            aria-label="ดาวน์โหลดรูปผลลัพธ์"
          >
            {downloading ? '⏳ กำลังสร้างรูป...' : '📥 ดาวน์โหลดรูป'}
          </motion.button>
          <motion.button
            whileTap={tapSpring}
            onClick={onReplay}
            className="flex-1 min-h-[44px] py-3 bg-white/5 border border-white/12 rounded-full text-white/65 font-sans text-sm hover:bg-white/10 active:bg-white/14 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a1f]"
            aria-label="เล่นอีกครั้ง"
          >
            🔄 เล่นอีกครั้ง
          </motion.button>
        </div>
        {downloadHint && (
          <p className="text-center font-sans text-xs text-white/40">
            รูปเปิดในแท็บใหม่แล้ว — กดค้างที่รูปแล้วเลือก “บันทึกรูปภาพ” เพื่อบันทึกลงเครื่อง
          </p>
        )}
      </motion.div>

      {/* Off-screen card captured for the download — kept out of the visible layout */}
      <div className="fixed top-0 -left-[9999px] pointer-events-none" aria-hidden="true">
        <div ref={cardRef}>
          <DownloadableResultCard result={result} />
        </div>
      </div>
    </motion.div>
  );
}

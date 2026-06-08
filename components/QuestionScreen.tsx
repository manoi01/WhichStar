'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Question, StarType } from '@/lib/types';
import { playSound } from '@/lib/sounds';
import { haptic } from '@/lib/haptics';
import ProgressDots from './ProgressDots';

interface Props {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  onAnswer: (type: StarType) => void;
}

// Cycle through the app's star palette so each placeholder scene looks distinct.
const SCENE_ACCENTS = [
  'var(--color-meteor)',
  'var(--color-nebula)',
  'var(--color-planet)',
  'var(--color-sun)',
];

const shimmer = (w: number, h: number) => `
<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#1a1535" offset="20%" />
      <stop stop-color="#0a0a1f" offset="50%" />
      <stop stop-color="#1a1535" offset="70%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#0a0a1f" />
  <rect width="${w}" height="${h}" fill="url(#g)" />
  <animate xlink:href="#g" attributeName="x" from="-${w}" to="${w}" dur="1s" repeatCount="indefinite" />
</svg>`;

const toBase64 = (str: string) =>
  typeof window === 'undefined' ? Buffer.from(str).toString('base64') : window.btoa(str);

const BLUR_DATA_URL = `data:image/svg+xml;base64,${toBase64(shimmer(700, 394))}`;

export default function QuestionScreen({
  question,
  questionIndex,
  totalQuestions,
  onAnswer,
}: Props) {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const isLastQuestion = questionIndex === totalQuestions - 1;
  const accent = SCENE_ACCENTS[questionIndex % SCENE_ACCENTS.length];

  const handleChoiceClick = (index: number) => {
    playSound('tap');
    haptic(10);
    setSelectedChoice(index);
  };

  const handleNext = () => {
    if (selectedChoice === null) return;
    playSound('swoosh');
    haptic([15, 30]);
    onAnswer(question.choices[selectedChoice].type);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col min-h-screen px-5 py-8"
    >
      <div className="mb-7">
        <ProgressDots total={totalQuestions} current={questionIndex} />
      </div>

      <div className="flex-1 flex flex-col">
        <div className="mb-6">
          <p className="font-sans text-xs text-white/55 uppercase tracking-widest mb-2">
            ภารกิจที่ {questionIndex + 1}
          </p>
          <h2 className="font-serif text-2xl font-bold text-white mb-4">
            {question.title}
          </h2>
          <p className="font-sans text-sm text-white/70 leading-relaxed">
            {question.scenario}
          </p>
        </div>

        <motion.div
          className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 mb-6"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {imageFailed ? (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background: `radial-gradient(circle at 50% 35%, color-mix(in srgb, ${accent} 30%, var(--color-cosmic)), var(--color-cosmic) 75%)`,
              }}
              role="img"
              aria-label={question.imageAlt}
            >
              <span className="text-5xl opacity-70" aria-hidden="true">
                ✨
              </span>
            </div>
          ) : (
            <Image
              src={question.image}
              alt={question.imageAlt}
              fill
              sizes="(max-width: 480px) 100vw, 480px"
              className="object-cover"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              onError={() => {
                console.warn(`[QuestionScreen] scene image not found: ${question.image}`);
                setImageFailed(true);
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-cosmic/40 to-transparent pointer-events-none" />
        </motion.div>

        <div className="mt-auto">
          <div className="space-y-3 pb-3">
            {question.choices.map((choice, i) => {
              const selected = selectedChoice === i;
              return (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08, type: 'spring', stiffness: 260, damping: 24 }}
                  whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
                  onClick={() => handleChoiceClick(i)}
                  aria-pressed={selected}
                  className={`w-full min-h-[56px] px-4 py-4 flex items-center justify-between gap-3 text-left border rounded-2xl font-sans text-sm leading-relaxed transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a1f] ${
                    selected
                      ? 'bg-white/[0.08] border-sun/60 text-white scale-[1.02] shadow-inner shadow-sun/10'
                      : 'bg-white/5 border-white/12 text-white/85 hover:bg-white/10 hover:border-white/28 active:bg-white/14'
                  }`}
                >
                  <span>{choice.text}</span>
                  {selected && (
                    <span className="text-sun shrink-0" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          <motion.button
            onClick={handleNext}
            disabled={selectedChoice === null}
            aria-label={isLastQuestion ? 'ดูผลลัพธ์' : 'ไปยังคำถามถัดไป'}
            aria-disabled={selectedChoice === null}
            whileHover={selectedChoice !== null ? { scale: 1.02 } : undefined}
            whileTap={selectedChoice !== null ? { scale: 0.98 } : undefined}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className={`w-full min-h-[48px] mt-5 mb-4 rounded-full font-sans text-sm font-medium transition-colors ${
              selectedChoice === null
                ? 'bg-white/5 text-white/40 cursor-not-allowed'
                : 'bg-gradient-to-r from-sun to-sun/70 text-cosmic shadow-lg shadow-sun/20'
            }`}
          >
            {selectedChoice === null
              ? 'เลือกคำตอบของคุณ'
              : isLastQuestion
                ? 'ดูผลลัพธ์ ✨'
                : 'ถัดไป →'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

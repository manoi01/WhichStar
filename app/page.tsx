'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { StarType, Scores, Question } from '@/lib/types';
import { questions } from '@/lib/questions';
import { getRandomQuestions } from '@/lib/quizEngine';
import { playSound } from '@/lib/sounds';
import StarsBackground from '@/components/StarsBackground';
import SoundToggle from '@/components/SoundToggle';
import LandingScreen from '@/components/LandingScreen';
import IntroScreen from '@/components/IntroScreen';
import QuestionScreen from '@/components/QuestionScreen';
import CalculatingScreen from '@/components/CalculatingScreen';
import ResultScreen from '@/components/ResultScreen';

const TOTAL_QUESTIONS = 5;
const INITIAL_SCORES: Scores = { meteor: 0, nebula: 0, planet: 0, sun: 0 };
// Tie-breaker priority: meteor > planet > nebula > sun
const TIE_BREAKER: StarType[] = ['meteor', 'planet', 'nebula', 'sun'];

// Steps: 0=landing, 1=intro, 2..6=questions, 7=calculating, 8=result
const STEP_CALCULATING = 2 + TOTAL_QUESTIONS;
const STEP_RESULT = STEP_CALCULATING + 1;

export default function Home() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Scores>(INITIAL_SCORES);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>(() =>
    getRandomQuestions(questions, TOTAL_QUESTIONS)
  );

  const handleAnswer = useCallback((type: StarType) => {
    setScores((prev) => ({ ...prev, [type]: prev[type] + 1 }));
    setStep((s) => s + 1);
  }, []);

  const reset = useCallback(() => {
    playSound('swoosh');
    setScores(INITIAL_SCORES);
    setActiveQuestions(getRandomQuestions(questions, TOTAL_QUESTIONS));
    setStep(0);
  }, []);

  const goToStep = useCallback((next: number) => {
    playSound('swoosh');
    setStep(next);
  }, []);

  const getResultType = (s: Scores): StarType => {
    let best = TIE_BREAKER[0];
    for (const type of TIE_BREAKER) {
      if (s[type] > s[best]) best = type;
    }
    return best;
  };

  const renderScreen = () => {
    if (step === 0) {
      return <LandingScreen key="landing" onStart={() => goToStep(1)} />;
    }
    if (step === 1) {
      return <IntroScreen key="intro" onAccept={() => goToStep(2)} />;
    }
    if (step >= 2 && step < STEP_CALCULATING) {
      const qIndex = step - 2;
      return (
        <QuestionScreen
          key={`question-${qIndex}`}
          question={activeQuestions[qIndex]}
          questionIndex={qIndex}
          totalQuestions={TOTAL_QUESTIONS}
          onAnswer={handleAnswer}
        />
      );
    }
    if (step === STEP_CALCULATING) {
      return (
        <CalculatingScreen key="calculating" onComplete={() => goToStep(STEP_RESULT)} />
      );
    }
    if (step === STEP_RESULT) {
      return (
        <ResultScreen
          key="result"
          scores={scores}
          resultType={getResultType(scores)}
          onReplay={reset}
        />
      );
    }
    return null;
  };

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative min-h-screen bg-cosmic overflow-hidden"
        aria-label="WhichStar - แบบทดสอบบุคลิกภาพ"
      >
        <span className="sr-only">WhichStar</span>
        <StarsBackground />
        <SoundToggle />
        <div
          className="relative z-10 min-h-screen flex justify-center"
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="w-full max-w-[480px]">
            <AnimatePresence mode="wait">{renderScreen()}</AnimatePresence>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}

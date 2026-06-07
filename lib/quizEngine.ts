import { Question } from './types';

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleChoices(question: Question): Question {
  return { ...question, choices: shuffle(question.choices) };
}

export function getRandomQuestions(pool: Question[], count: number): Question[] {
  return shuffle(pool).slice(0, count).map(shuffleChoices);
}

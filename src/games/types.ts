import type React from 'react';

export type Subject = 'chemistry' | 'physics' | 'math';

export interface GameResult {
  gameId: string;
  correct: number;
  total?: number;
  totalAttempts?: number;
  score?: number;
  durationMs: number;
  finishedAt: string;
}

export interface GameProps {
  onFinish: (result: GameResult) => void;
  onExit?: () => void;
  initialSeed?: number;
}

export interface Round {
  prompt: string;
  choices: string[];
  answer: string;
  extra?: Record<string, string | number>;
}

export interface GameModule {
  id: string;
  subject: Subject;
  title: string;
  description: string;
  difficulty: 1 | 2 | 3;
  estimatedMinutes: number;
  component: React.FC<GameProps>;
  buildRounds?: () => Round[];
}

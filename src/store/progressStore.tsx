import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameModule, GameResult } from '../games/types';

const STORAGE_KEY = 'stem-progress';

export interface GameProgress {
  gameId: string;
  subject: GameModule['subject'];
  title: string;
  attempts: number;
  correct: number;
  lastPlayedAt: string;
}

interface ProgressContextValue {
  progress: Record<string, GameProgress>;
  loading: boolean;
  recordResult: (game: GameModule, result: GameResult) => Promise<void>;
  resetProgress: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<Record<string, GameProgress>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setProgress(JSON.parse(stored));
        }
      } catch (error) {
        console.warn('Failed to load progress', error);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const persist = async (next: Record<string, GameProgress>) => {
    setProgress(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const recordResult = async (game: GameModule, result: GameResult) => {
    const attempts = result.total ?? result.totalAttempts ?? 0;
    const correct = result.correct ?? 0;
    const finishedAt = result.finishedAt || new Date().toISOString();
    const prev = progress[result.gameId];
    const updated: Record<string, GameProgress> = {
      ...progress,
      [result.gameId]: {
        gameId: result.gameId,
        subject: game.subject,
        title: game.title,
        attempts: (prev?.attempts || 0) + attempts,
        correct: (prev?.correct || 0) + correct,
        lastPlayedAt: finishedAt
      }
    };
    await persist(updated);
  };

  const resetProgress = async () => {
    setProgress({});
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({ progress, loading, recordResult, resetProgress }),
    [progress, loading]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export const useProgress = () => {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
};

import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import type { GameProps, GameResult, Round } from '../types';
import THEME from '../../theme';

const TOTAL_ROUNDS = 10;

const buildRounds = (): Round[] => {
  const rounds: Round[] = [];
  for (let i = 0; i < TOTAL_ROUNDS; i += 1) {
    const distance = 50 + Math.floor(Math.random() * 150); // meters
    const time = 2 + Math.floor(Math.random() * 8); // seconds
    const speed = Number((distance / time).toFixed(1));
    const offsets = [-2, -1, 1, 2].map(offset => Number((speed + offset).toFixed(1)));
    const choices = shuffle([speed, ...offsets]).slice(0, 4).map(choice => `${choice} m/s`);
    rounds.push({
      prompt: `Distance ${distance} m in ${time} s. What is the speed?`,
      choices,
      answer: `${speed} m/s`,
      extra: { distance, time }
    });
  }
  return rounds;
};

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const SpeedTrack: React.FC<GameProps> = ({ onFinish }) => {
  const rounds = useMemo(() => buildRounds(), []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const startTime = useRef(Date.now());

  const currentRound = rounds[currentIndex];

  const handleSelect = (choice: string) => {
    if (selected) {
      return;
    }
    setSelected(choice);
    if (choice === currentRound.answer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    const isLast = currentIndex === rounds.length - 1;
    if (isLast) {
      const result: GameResult = {
        gameId: 'speed-track',
        correct: score,
        total: rounds.length,
        durationMs: Date.now() - startTime.current,
        finishedAt: new Date().toISOString()
      };
      onFinish(result);
      return;
    }
    setCurrentIndex(prev => prev + 1);
    setSelected(null);
  };

  const isCorrect = selected && selected === currentRound.answer;
  const hasAnswered = !!selected;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Speed Track</Text>
      <Text style={styles.howTo}>How to play: Calculate speed from distance and time. Pick the best option. 10 rounds.</Text>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>Round {currentIndex + 1}/{rounds.length}</Text>
        <Text style={styles.meta}>Score {score}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.prompt}>{currentRound.prompt}</Text>
        <View style={styles.options}>
          {currentRound.choices.map(choice => {
            const isChosen = selected === choice;
            const isAnswer = choice === currentRound.answer;
            const backgroundColor = isChosen ? (isAnswer ? THEME.colors.success : THEME.colors.danger) : THEME.colors.card;
            const textColor = isChosen ? THEME.colors.textLight : THEME.colors.text;
            return (
              <Pressable
                key={choice}
                onPress={() => handleSelect(choice)}
                style={[styles.option, { backgroundColor }, isChosen && styles.optionSelected]}
              >
                <Text style={[styles.optionText, { color: textColor }]}>{choice}</Text>
              </Pressable>
            );
          })}
        </View>
        {hasAnswered && (
          <View style={styles.feedback}>
            <Text style={[styles.feedbackText, { color: isCorrect ? THEME.colors.success : THEME.colors.danger }]}>
              {isCorrect ? 'Correct!' : 'Try again next time'}
            </Text>
            <Text style={styles.feedbackSub}>
              Speed = distance / time → {currentRound.extra?.distance} m / {currentRound.extra?.time} s = {currentRound.answer}.
            </Text>
          </View>
        )}
        {hasAnswered && (
          <Pressable style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>{currentIndex === rounds.length - 1 ? 'See results' : 'Next question'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default SpeedTrack;
export { buildRounds as buildSpeedTrackRounds };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 8
  },
  howTo: {
    fontSize: 14,
    color: THEME.colors.muted,
    marginBottom: 12
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  meta: {
    color: THEME.colors.muted,
    fontWeight: '600'
  },
  card: {
    backgroundColor: THEME.colors.card,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  },
  prompt: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.text,
    marginBottom: 12
  },
  options: {
    gap: 10
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.colors.border
  },
  optionSelected: {
    borderColor: 'transparent'
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600'
  },
  feedback: {
    marginTop: 14,
    padding: 12,
    backgroundColor: THEME.colors.cardAlt,
    borderRadius: 10
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: '700'
  },
  feedbackSub: {
    marginTop: 6,
    color: THEME.colors.muted
  },
  nextButton: {
    marginTop: 14,
    backgroundColor: THEME.colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center'
  },
  nextButtonText: {
    color: THEME.colors.textLight,
    fontWeight: '700'
  }
});

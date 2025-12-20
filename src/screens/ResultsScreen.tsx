import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ResultCard from '../components/ResultCard';
import { games, getGameById, getGamesBySubject } from '../games/registry';
import type { RootStackParamList } from '../navigation/types';
import THEME from '../theme';
import { useProgress } from '../store/progressStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Results'>;

const ResultsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { result } = route.params;
  const game = getGameById(result.gameId);
  const { progress } = useProgress();

  const recommended = useMemo(() => {
    if (!game) return games.slice(0, 2);
    const subjectGames = getGamesBySubject(game.subject).filter(g => g.id !== game.id);
    return subjectGames
      .map(g => {
        const stats = progress[g.id];
        const accuracy = stats && stats.attempts ? stats.correct / stats.attempts : 0;
        return { game: g, score: stats ? accuracy : -1 };
      })
      .sort((a, b) => a.score - b.score)
      .slice(0, 3)
      .map(item => item.game);
  }, [game, progress]);

  if (!game) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Results</Text>
        <Text style={styles.subtitle}>Game not found.</Text>
      </View>
    );
  }

  const handleReplay = () => navigation.replace('GameRunner', { gameId: game.id });
  const handleBackToSubject = () => navigation.navigate('SubjectHub', { subject: game.subject });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Results</Text>
      <ResultCard
        title={game.title}
        correct={result.correct}
        total={result.total ?? result.totalAttempts ?? result.correct}
        durationMs={result.durationMs}
      />
      {result.score != null && (
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{result.score}</Text>
        </View>
      )}
      <View style={styles.actions}>
        <Pressable style={styles.primary} onPress={handleReplay}>
          <Text style={styles.primaryText}>Play again</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={handleBackToSubject}>
          <Text style={styles.secondaryText}>Back to {game.subject}</Text>
        </Pressable>
      </View>
      <Text style={styles.subtitle}>Recommended next</Text>
      {recommended.length === 0 ? (
        <Text style={styles.helper}>You have played everything in this subject. Try another tab!</Text>
      ) : (
        recommended.map(item => {
          const stats = progress[item.id];
          const accuracy = stats && stats.attempts ? Math.round((stats.correct / stats.attempts) * 100) : null;
          return (
            <Pressable
              key={item.id}
              style={styles.recommendCard}
              onPress={() => navigation.replace('GameRunner', { gameId: item.id })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.recommendTitle}>{item.title}</Text>
                <Text style={styles.recommendDesc}>{item.description}</Text>
                <Text style={styles.recommendMeta}>
                  Lvl {item.difficulty} - ~{item.estimatedMinutes} min
                </Text>
              </View>
              <Text style={styles.recommendCTA}>{accuracy === null ? 'New' : `${accuracy}%`}</Text>
            </Pressable>
          );
        })
      )}
    </View>
  );
};

export default ResultsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    padding: 16
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 8
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.text,
    marginBottom: 8
  },
  helper: {
    color: THEME.colors.muted
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12
  },
  primary: {
    flex: 1,
    backgroundColor: THEME.colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center'
  },
  primaryText: {
    color: THEME.colors.textLight,
    fontWeight: '700'
  },
  secondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: THEME.colors.card
  },
  secondaryText: {
    color: THEME.colors.text,
    fontWeight: '700'
  },
  recommendCard: {
    backgroundColor: THEME.colors.card,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  recommendTitle: {
    fontWeight: '800',
    fontSize: 16,
    color: THEME.colors.text
  },
  recommendDesc: {
    color: THEME.colors.muted,
    marginTop: 4
  },
  recommendMeta: {
    color: THEME.colors.muted,
    marginTop: 4,
    fontWeight: '600'
  },
  recommendCTA: {
    color: THEME.colors.primary,
    fontWeight: '800'
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: THEME.colors.card,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  scoreLabel: {
    fontWeight: '700',
    color: THEME.colors.text
  },
  scoreValue: {
    fontWeight: '800',
    color: THEME.colors.primary,
    fontSize: 18
  }
});

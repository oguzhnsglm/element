import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { games } from '../games/registry';
import { useProgress } from '../store/progressStore';
import THEME from '../theme';

const ProgressScreen: React.FC = () => {
  const { progress, loading } = useProgress();

  const subjectSummary = useMemo(() => {
    const summary: Record<string, { attempts: number; correct: number }> = {};
    Object.values(progress).forEach(item => {
      const bucket = summary[item.subject] || { attempts: 0, correct: 0 };
      bucket.attempts += item.attempts;
      bucket.correct += item.correct;
      summary[item.subject] = bucket;
    });
    return summary;
  }, [progress]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Progress</Text>
      {loading ? <Text style={styles.helper}>Loading progress...</Text> : null}
      <View style={styles.summaryRow}>
        {['chemistry', 'physics', 'math'].map(subject => {
          const stats = subjectSummary[subject] || { attempts: 0, correct: 0 };
          const accuracy = stats.attempts ? Math.round((stats.correct / stats.attempts) * 100) : 0;
          return (
            <View key={subject} style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>{subject}</Text>
              <Text style={styles.summaryValue}>{accuracy}%</Text>
              <Text style={styles.helper}>{stats.correct}/{stats.attempts} correct</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.subtitle}>Games</Text>
      {games.map(game => {
        const stats = progress[game.id];
        const accuracy = stats && stats.attempts ? Math.round((stats.correct / stats.attempts) * 100) : null;
        return (
          <View key={game.id} style={styles.gameRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.gameTitle}>{game.title}</Text>
              <Text style={styles.helper}>{game.description}</Text>
            </View>
            <Text style={styles.gameMeta}>{accuracy === null ? 'New' : `${accuracy}%`}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
};

export default ProgressScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background
  },
  content: {
    padding: 16
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 12
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.text,
    marginTop: 8,
    marginBottom: 8
  },
  helper: {
    color: THEME.colors.muted
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  summaryCard: {
    flex: 1,
    backgroundColor: THEME.colors.card,
    padding: 12,
    borderRadius: 12,
    marginRight: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  summaryTitle: {
    fontWeight: '700',
    color: THEME.colors.text
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '800',
    marginVertical: 4,
    color: THEME.colors.primary
  },
  gameRow: {
    backgroundColor: THEME.colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  gameTitle: {
    fontWeight: '800',
    color: THEME.colors.text
  },
  gameMeta: {
    fontWeight: '800',
    color: THEME.colors.primary
  }
});

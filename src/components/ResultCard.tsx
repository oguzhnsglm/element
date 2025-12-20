import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import THEME from '../theme';

interface ResultCardProps {
  title: string;
  correct: number;
  total: number;
  durationMs: number;
}

const ResultCard: React.FC<ResultCardProps> = ({ title, correct, total, durationMs }) => {
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  const minutes = Math.max(1, Math.round(durationMs / 60000));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.summary}>Accuracy: {accuracy}% ({correct}/{total})</Text>
      <Text style={styles.summary}>Time: ~{minutes} min</Text>
    </View>
  );
};

export default ResultCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.card,
    padding: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    marginBottom: 16
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 8
  },
  summary: {
    color: THEME.colors.muted,
    marginBottom: 4
  }
});

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import THEME from '../theme';
import type { GameModule } from '../games/types';

interface GameCardProps {
  game: GameModule;
  onPress: () => void;
  progressText?: string;
}

const GameCard: React.FC<GameCardProps> = ({ game, onPress, progressText }) => (
  <View style={styles.card}>
    <View style={styles.headerRow}>
      <Text style={styles.title}>{game.title}</Text>
      <View style={[styles.badge, difficultyColor(game.difficulty)]}>
        <Text style={styles.badgeText}>Lvl {game.difficulty}</Text>
      </View>
    </View>
    <Text style={styles.description}>{game.description}</Text>
    <View style={styles.metaRow}>
      <Text style={styles.meta}>~{game.estimatedMinutes} min</Text>
      {progressText ? <Text style={styles.meta}>{progressText}</Text> : null}
    </View>
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>Play</Text>
    </Pressable>
  </View>
);

export default GameCard;

const difficultyColor = (level: number) => {
  if (level === 1) return { backgroundColor: THEME.colors.accentSoft, borderColor: THEME.colors.accent };
  if (level === 2) return { backgroundColor: '#e8f0ff', borderColor: THEME.colors.primary };
  return { backgroundColor: '#ffe4e6', borderColor: THEME.colors.danger };
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.card,
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.text
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1
  },
  badgeText: {
    fontWeight: '700',
    color: THEME.colors.text
  },
  description: {
    marginTop: 8,
    color: THEME.colors.muted
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10
  },
  meta: {
    color: THEME.colors.muted,
    fontWeight: '600'
  },
  button: {
    marginTop: 12,
    backgroundColor: THEME.colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center'
  },
  buttonText: {
    color: THEME.colors.textLight,
    fontWeight: '700'
  }
});

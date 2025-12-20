import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getGameById } from '../games/registry';
import type { GameResult } from '../games/types';
import type { RootStackParamList } from '../navigation/types';
import { useProgress } from '../store/progressStore';
import THEME from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'GameRunner'>;

const GameRunnerScreen: React.FC<Props> = ({ route, navigation }) => {
  const { gameId } = route.params;
  const game = getGameById(gameId);
  const { recordResult } = useProgress();

  if (!game) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>Game not found.</Text>
      </View>
    );
  }

  const GameComponent = game.component;

  const handleFinish = async (result: GameResult) => {
    await recordResult(game, result);
    navigation.replace('Results', { result });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{game.title}</Text>
        <Text style={styles.meta}>Difficulty {game.difficulty} · ~{game.estimatedMinutes} min</Text>
      </View>
      <GameComponent onFinish={handleFinish} />
    </View>
  );
};

export default GameRunnerScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.colors.text
  },
  meta: {
    color: THEME.colors.muted,
    marginTop: 4
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  missingText: {
    color: THEME.colors.muted
  }
});

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getGamesBySubject } from '../games/registry';
import type { RootStackParamList } from '../navigation/types';
import GameCard from '../components/GameCard';
import { useProgress } from '../store/progressStore';
import THEME from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SubjectHub'>;

const SubjectHubScreen: React.FC<Props> = ({ route, navigation }) => {
  const { subject } = route.params;
  const games = useMemo(() => getGamesBySubject(subject), [subject]);
  const { progress } = useProgress();

  const subjectTitle = subject.charAt(0).toUpperCase() + subject.slice(1);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{subjectTitle} Hub</Text>
      <Text style={styles.subtitle}>Choose a mini-game to play.</Text>
      <FlatList
        data={games}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const stats = progress[item.id];
          const progressText = stats ? `${stats.correct}/${stats.attempts} correct` : 'Not played yet';
          return (
            <GameCard
              game={item}
              progressText={progressText}
              onPress={() => navigation.navigate('GameRunner', { gameId: item.id })}
            />
          );
        }}
      />
    </View>
  );
};

export default SubjectHubScreen;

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
    marginBottom: 6
  },
  subtitle: {
    color: THEME.colors.muted,
    marginBottom: 12
  },
  list: {
    paddingBottom: 24
  }
});

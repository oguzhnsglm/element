import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useProgress } from '../store/progressStore';
import THEME from '../theme';

const SettingsScreen: React.FC = () => {
  const { resetProgress } = useProgress();

  const handleReset = () => {
    Alert.alert('Reset progress', 'This will clear attempts and scores for all games.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          resetProgress();
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Progress</Text>
        <Text style={styles.helper}>Clear saved progress and start fresh.</Text>
        <Pressable style={styles.button} onPress={handleReset}>
          <Text style={styles.buttonText}>Reset progress</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default SettingsScreen;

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
    marginBottom: 12
  },
  card: {
    backgroundColor: THEME.colors.card,
    padding: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  },
  cardTitle: {
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 6
  },
  helper: {
    color: THEME.colors.muted,
    marginBottom: 12
  },
  button: {
    backgroundColor: THEME.colors.danger,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center'
  },
  buttonText: {
    color: THEME.colors.textLight,
    fontWeight: '700'
  }
});

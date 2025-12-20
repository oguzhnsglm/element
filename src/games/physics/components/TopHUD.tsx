import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import THEME from '../../../theme';

interface TopHUDProps {
  levelIndex: number;
  totalLevels: number;
  mission: string;
  score: number;
  streak: number;
  distance?: number;
  time?: number;
}

const TopHUD: React.FC<TopHUDProps> = ({ levelIndex, totalLevels, mission, score, streak, distance, time }) => {
  return (
    <View style={styles.container}>
      <View style={styles.block}>
        <Text style={styles.label}>Seviye</Text>
        <Text style={styles.value}>{levelIndex + 1}/{totalLevels}</Text>
      </View>
      <View style={[styles.block, styles.mission]}>
        <Text style={styles.label}>Görev</Text>
        <Text style={styles.missionText} numberOfLines={1}>
          {mission}
        </Text>
      </View>
      <View style={styles.block}>
        <Text style={styles.label}>Puan</Text>
        <Text style={styles.value}>{score}</Text>
        <Text style={styles.streak}>{streak}x</Text>
      </View>
      {(distance != null || time != null) && (
        <View style={[styles.block, styles.miniBlock]}>
          {distance != null && <Text style={styles.smallValue}>x {distance.toFixed(0)} m</Text>}
          {time != null && <Text style={styles.smallValue}>t {time.toFixed(1)} s</Text>}
        </View>
      )}
    </View>
  );
};

export default React.memo(TopHUD);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17,28,56,0.72)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    marginHorizontal: 12,
    marginTop: 10
  },
  block: {
    minWidth: 80
  },
  label: {
    color: THEME.colors.muted,
    fontSize: 12,
    letterSpacing: 0.5
  },
  value: {
    color: THEME.colors.textLight,
    fontWeight: '900',
    fontSize: 16
  },
  streak: {
    color: '#7dd3fc',
    fontWeight: '700',
    fontSize: 12
  },
  mission: {
    flex: 1,
    paddingHorizontal: 8
  },
  missionText: {
    color: THEME.colors.textLight,
    fontWeight: '800',
    fontSize: 14
  },
  miniBlock: {
    alignItems: 'flex-end'
  },
  smallValue: {
    color: THEME.colors.textLight,
    fontWeight: '700',
    fontSize: 12
  }
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import THEME from '../../../theme';

interface HUDProps {
  levelTitle: string;
  levelDescription: string;
  speed: number;
  acceleration: number;
  distance: number;
  time: number;
  timeLimit: number;
  score: number;
  streak: number;
}

const HUD: React.FC<HUDProps> = ({
  levelTitle,
  levelDescription,
  speed,
  acceleration,
  distance,
  time,
  timeLimit,
  score,
  streak
}) => {
  const progressRatio = Math.min(1, time / timeLimit);
  const speedBar = Math.min(1, speed / 20);

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <View style={[styles.speedometer, { marginRight: 10 }]}>
          <View style={styles.speedInner}>
            <Text style={styles.label}>v</Text>
            <Text style={styles.speedText}>{speed.toFixed(1)}</Text>
            <Text style={styles.subLabel}>m/s</Text>
            <View style={styles.speedBar}>
              <View style={[styles.speedFill, { width: `${speedBar * 100}%` }]} />
            </View>
          </View>
        </View>
        <View style={[styles.mission, { marginRight: 10 }]}>
          <Text style={styles.missionLabel}>Görev</Text>
          <Text style={styles.missionTitle}>{levelTitle}</Text>
          <Text style={styles.missionDesc}>{levelDescription}</Text>
          <View style={styles.progressRail}>
            <View style={[styles.progressFill, { width: `${progressRatio * 100}%` }]} />
          </View>
        </View>
        <View style={styles.scoreBlock}>
          <View style={styles.chip}>
            <Text style={styles.label}>Puan</Text>
            <Text style={styles.bigText}>{score}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.label}>Seri</Text>
            <Text style={styles.bigText}>{streak}x</Text>
          </View>
        </View>
      </View>

      <View style={styles.chipRow}>
        <SmallChip label="x" value={`${distance.toFixed(1)} m`} style={{ marginRight: 8 }} />
        <SmallChip label="a" value={`${acceleration.toFixed(2)} m/s^2`} style={{ marginRight: 8 }} />
        <SmallChip label="t" value={`${time.toFixed(2)} s`} />
      </View>
    </View>
  );
};

export default HUD;

const SmallChip = ({ label, value, style }: { label: string; value: string; style?: object }) => (
  <View style={[styles.smallChip, style]}>
    <Text style={styles.smallLabel}>{label}</Text>
    <Text style={styles.smallValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 12,
    paddingTop: 8
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'stretch'
  },
  speedometer: {
    width: 110,
    borderRadius: 14,
    backgroundColor: '#0f1a33',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 10,
    justifyContent: 'center'
  },
  speedInner: { alignItems: 'center' },
  label: {
    color: THEME.colors.muted,
    fontSize: 12,
    letterSpacing: 0.5
  },
  speedText: {
    color: THEME.colors.textLight,
    fontWeight: '900',
    fontSize: 24
  },
  subLabel: { color: THEME.colors.muted, fontSize: 12 },
  speedBar: {
    marginTop: 8,
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 999,
    overflow: 'hidden'
  },
  speedFill: {
    height: '100%',
    backgroundColor: '#38bdf8',
    borderRadius: 999
  },
  mission: {
    flex: 1,
    backgroundColor: '#111c38',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)'
  },
  missionLabel: { color: '#7dd3fc', fontSize: 12, letterSpacing: 0.6 },
  missionTitle: { color: THEME.colors.textLight, fontWeight: '900', fontSize: 16, marginTop: 4 },
  missionDesc: { color: THEME.colors.muted, marginTop: 2 },
  progressRail: {
    marginTop: 10,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.colors.accent
  },
  scoreBlock: {
    width: 110
  },
  chip: {
    flex: 1,
    backgroundColor: '#0f1a33',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  bigText: {
    color: THEME.colors.textLight,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2
  },
  chipRow: {
    marginTop: 10,
    flexDirection: 'row'
  },
  smallChip: {
    flex: 1,
    backgroundColor: '#0f1a33',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)'
  },
  smallLabel: { color: THEME.colors.muted, fontWeight: '700' },
  smallValue: { color: THEME.colors.textLight, marginTop: 4, fontWeight: '800' }
});

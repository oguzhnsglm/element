import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import THEME from '../../../theme';

interface VelocitySparklineProps {
  samples: number[];
  targetSamples?: number[];
  height?: number;
  width?: number;
  label?: string;
}

const VelocitySparkline: React.FC<VelocitySparklineProps> = ({
  samples,
  targetSamples = [],
  height = 82,
  width = 200,
  label = 'v(t)'
}) => {
  const count = Math.max(samples.length, targetSamples.length, 12);
  const maxVal = Math.max(12, ...samples, ...targetSamples);
  const barWidth = width / count;

  return (
    <View style={[styles.container, { height, width }]}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.graph}>
        {targetSamples.map((v, idx) => {
          const h = Math.min(1, v / maxVal) * (height - 26);
          return (
            <View
              key={`t-${idx}`}
              style={[styles.targetBar, { left: idx * barWidth, height: h, width: Math.max(4, barWidth - 2) }]}
            />
          );
        })}
        {samples.map((v, idx) => {
          const h = Math.min(1, v / maxVal) * (height - 26);
          return (
            <View
              key={`s-${idx}`}
              style={[styles.liveBar, { left: idx * barWidth, height: h, width: Math.max(4, barWidth - 2) }]}
            />
          );
        })}
      </View>
    </View>
  );
};

export default VelocitySparkline;

const styles = StyleSheet.create({
  container: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#0d142b',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  label: {
    color: THEME.colors.muted,
    fontWeight: '700',
    marginBottom: 6
  },
  graph: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: '#0b1120',
    overflow: 'hidden'
  },
  targetBar: {
    position: 'absolute',
    bottom: 0,
    width: 6,
    backgroundColor: 'rgba(56,189,248,0.35)',
    borderRadius: 6
  },
  liveBar: {
    position: 'absolute',
    bottom: 0,
    width: 6,
    backgroundColor: '#22c55e',
    borderRadius: 6
  }
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import THEME from '../../../theme';

interface SparklineProps {
  samples: number[];
  label?: string;
  width?: number;
  height?: number;
}

const Sparkline: React.FC<SparklineProps> = ({ samples, label = 'v(t)', width = 220, height = 90 }) => {
  const count = Math.max(samples.length, 12);
  const maxVal = Math.max(12, ...samples);
  const barWidth = width / count;

  return (
    <View style={[styles.container, { width, height }]}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.graph}>
        {samples.map((v, idx) => {
          const h = Math.min(1, v / maxVal) * (height - 30);
          return (
            <View
              key={idx}
              style={[
                styles.bar,
                {
                  left: idx * barWidth,
                  width: Math.max(4, barWidth - 2),
                  height: h
                }
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

export default Sparkline;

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
  bar: {
    position: 'absolute',
    bottom: 0,
    backgroundColor: '#22c55e',
    borderRadius: 6
  }
});

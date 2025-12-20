import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View, Vibration } from 'react-native';
import THEME from '../../../theme';
import Sparkline from './Sparkline';

interface Metric {
  label: string;
  value: string;
}

interface ResultModalProps {
  visible: boolean;
  success: boolean;
  title: string;
  message: string;
  metrics: Metric[];
  sparkline: number[];
  tip?: string;
  onRetry: () => void;
  onNext?: () => void;
  onExit: () => void;
}

const ResultModal: React.FC<ResultModalProps> = ({
  visible,
  success,
  title,
  message,
  metrics,
  sparkline,
  tip,
  onRetry,
  onNext,
  onExit
}) => {
  const vibratedRef = useRef(false);
  useEffect(() => {
    if (visible && !vibratedRef.current) {
      Vibration.vibrate(15);
      vibratedRef.current = true;
    }
    if (!visible) vibratedRef.current = false;
  }, [visible]);

  if (!visible) return null;
  return (
    <View style={[styles.overlay, success ? styles.success : styles.fail]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <View style={styles.metricRow}>
        {metrics.map(m => (
          <View key={m.label} style={styles.metric}>
            <Text style={styles.metricLabel}>{m.label}</Text>
            <Text style={styles.metricValue}>{m.value}</Text>
          </View>
        ))}
      </View>
      <Sparkline samples={sparkline} />
      {tip ? <Text style={styles.tip}>İpucu: {tip}</Text> : null}
      <View style={styles.buttons}>
        <Pressable style={[styles.btn, styles.secondary]} onPress={onRetry}>
          <Text style={styles.btnText}>Tekrar</Text>
        </Pressable>
        {onNext ? (
          <Pressable style={[styles.btn, styles.primary]} onPress={onNext}>
            <Text style={[styles.btnText, styles.btnTextDark]}>Sonraki</Text>
          </Pressable>
        ) : (
          <Pressable style={[styles.btn, styles.primary]} onPress={onExit}>
            <Text style={[styles.btnText, styles.btnTextDark]}>Çık</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default ResultModal;

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: '20%',
    left: 14,
    right: 14,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 }
  },
  success: {
    backgroundColor: '#0f2c24',
    borderColor: '#22c55e'
  },
  fail: {
    backgroundColor: '#2a1620',
    borderColor: '#ef4444'
  },
  title: {
    color: THEME.colors.textLight,
    fontWeight: '900',
    fontSize: 20
  },
  message: { color: THEME.colors.textLight, marginTop: 6 },
  metricRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10
  },
  metric: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 10,
    marginRight: 8,
    marginBottom: 8
  },
  metricLabel: { color: THEME.colors.muted, fontSize: 12 },
  metricValue: { color: THEME.colors.textLight, fontWeight: '800' },
  tip: { color: THEME.colors.muted, marginTop: 8 },
  buttons: {
    flexDirection: 'row',
    marginTop: 12
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1
  },
  primary: { backgroundColor: THEME.colors.accent, borderColor: THEME.colors.accent },
  secondary: { backgroundColor: '#0f1a33', borderColor: 'rgba(255,255,255,0.12)', marginRight: 8 },
  btnText: { color: THEME.colors.textLight, fontWeight: '800' },
  btnTextDark: { color: '#0b1120' }
});

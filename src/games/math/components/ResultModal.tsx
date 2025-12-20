import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  visible: boolean;
  success: boolean;
  message: string;
  details: string[];
  onNext: () => void;
  onRetry: () => void;
}

const ResultModal: React.FC<Props> = ({ visible, success, message, details, onNext, onRetry }) => {
  if (!visible) return null;
  return (
    <View style={[styles.overlay, success ? styles.ok : styles.fail]}>
      <Text style={styles.title}>{success ? 'BASARILI' : 'TEKRAR DENE'}</Text>
      <Text style={styles.message}>{message}</Text>
      {details.map((d, idx) => (
        <Text key={idx} style={styles.detail}>
          {d}
        </Text>
      ))}
      <View style={styles.row}>
        {!success && (
          <Pressable style={[styles.btn, styles.secondary]} onPress={onRetry}>
            <Text style={styles.btnText}>Tekrar</Text>
          </Pressable>
        )}
        <Pressable style={[styles.btn, styles.primary]} onPress={onNext}>
          <Text style={[styles.btnText, styles.btnDark]}>{success ? 'Sonraki' : 'Devam'}</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default ResultModal;

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: '20%',
    left: 12,
    right: 12,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1
  },
  ok: { backgroundColor: '#0f2e23', borderColor: '#22c55e' },
  fail: { backgroundColor: '#2e1b1b', borderColor: '#ef4444' },
  title: { color: '#fff', fontWeight: '900', fontSize: 18 },
  message: { color: '#e2e8f0', marginTop: 6 },
  detail: { color: '#cbd5e1', marginTop: 4, fontSize: 12 },
  row: { flexDirection: 'row', marginTop: 12 },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center'
  },
  secondary: { backgroundColor: '#1f2937', marginRight: 8 },
  primary: { backgroundColor: '#22c55e' },
  btnText: { fontWeight: '800', color: '#fff' },
  btnDark: { color: '#0b1120' }
});

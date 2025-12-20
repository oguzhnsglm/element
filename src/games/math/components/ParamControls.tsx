import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  mode: 'linear' | 'parabola';
  params: { m?: number; b?: number; a?: number; c?: number };
  onChange: (delta: Partial<{ m: number; b: number; a: number; c: number }>) => void;
}

const ControlRow: React.FC<{
  label: string;
  value: number;
  onMinus: () => void;
  onPlus: () => void;
}> = ({ label, value, onMinus, onPlus }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <View style={styles.rowControls}>
      <Pressable style={styles.btn} onPress={onMinus}>
        <Text style={styles.btnText}>-</Text>
      </Pressable>
      <Text style={styles.value}>{value.toFixed(2)}</Text>
      <Pressable style={styles.btn} onPress={onPlus}>
        <Text style={styles.btnText}>+</Text>
      </Pressable>
    </View>
  </View>
);

const ParamControls: React.FC<Props> = ({ mode, params, onChange }) => {
  const step = 0.2;
  if (mode === 'linear') {
    return (
      <View style={styles.container}>
        <ControlRow
          label="m"
          value={params.m ?? 0}
          onMinus={() => onChange({ m: -step })}
          onPlus={() => onChange({ m: step })}
        />
        <ControlRow
          label="b"
          value={params.b ?? 0}
          onMinus={() => onChange({ b: -step })}
          onPlus={() => onChange({ b: step })}
        />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <ControlRow
        label="a"
        value={params.a ?? 0}
        onMinus={() => onChange({ a: -step })}
        onPlus={() => onChange({ a: step })}
      />
      <ControlRow
        label="c"
        value={params.c ?? 0}
        onMinus={() => onChange({ c: -step })}
        onPlus={() => onChange({ c: step })}
      />
    </View>
  );
};

export default ParamControls;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e6f2ff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)'
  },
  row: {
    marginBottom: 10
  },
  rowLabel: {
    color: '#0f172a',
    fontWeight: '800',
    marginBottom: 4
  },
  rowControls: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  btn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#0ea5e9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 18
  },
  value: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '800',
    color: '#0f172a'
  }
});

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, Text, Vibration, View } from 'react-native';
import THEME from '../../../theme';

interface ControlPedalSliderProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
}

const ControlPedalSlider: React.FC<ControlPedalSliderProps> = ({ value, min = -3, max = 3, onChange }) => {
  const [width, setWidth] = useState(260);
  const thumb = useRef(new Animated.Value(0)).current;
  const lastVal = useRef(value);

  useEffect(() => {
    const px = valueToPx(value, min, max, width);
    Animated.spring(thumb, {
      toValue: px,
      speed: 12,
      bounciness: 4,
      useNativeDriver: true
    }).start();
    lastVal.current = value;
  }, [value, min, max, width, thumb]);

  const handleChange = (next: number) => {
    const clamped = Math.max(min, Math.min(max, next));
    const crossedZero = (lastVal.current < 0 && clamped >= 0) || (lastVal.current > 0 && clamped <= 0);
    if (crossedZero) Vibration.vibrate(12);
    lastVal.current = clamped;
    onChange(clamped);
  };

  const updateFromLocation = (locX: number) => {
    const ratio = Math.max(0, Math.min(1, locX / width));
    const next = min + ratio * (max - min);
    handleChange(next);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: evt => {
          updateFromLocation(evt.nativeEvent.locationX);
        },
        onPanResponderMove: evt => {
          updateFromLocation(evt.nativeEvent.locationX);
        },
        onPanResponderRelease: () => {},
        onPanResponderTerminationRequest: () => false
      }),
    [width]
  );

  const minLabel = `${min.toFixed(0)} a`;
  const maxLabel = `${max.toFixed(0)} a`;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Pedal Slider</Text>
      <View
        style={styles.track}
        onLayout={e => setWidth(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={styles.zoneRow}>
          <View style={styles.brakeZone} />
          <View style={styles.neutralZone} />
          <View style={styles.gasZone} />
        </View>
        <View style={styles.labelsRow}>
          <Text style={styles.zoneLabel}>{minLabel}</Text>
          <Text style={styles.zoneLabel}>0</Text>
          <Text style={styles.zoneLabel}>{maxLabel}</Text>
        </View>
        <Animated.View style={[styles.thumb, { transform: [{ translateX: thumb }] }]}>
          <Text style={styles.thumbText}>{value.toFixed(1)} m/s^2</Text>
        </Animated.View>
      </View>
    </View>
  );
};

export default ControlPedalSlider;

const valueToPx = (val: number, min: number, max: number, width: number) => {
  const ratio = (val - min) / (max - min);
  return ratio * width - width / 2;
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 12,
    backgroundColor: '#0f1a33',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  title: {
    color: THEME.colors.textLight,
    fontWeight: '800',
    marginBottom: 8
  },
  track: {
    backgroundColor: '#0b1224',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 10
  },
  zoneRow: {
    height: 16,
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden'
  },
  brakeZone: { flex: 1, backgroundColor: '#3f1f29' },
  neutralZone: { width: 6, backgroundColor: '#1f2937' },
  gasZone: { flex: 1, backgroundColor: '#113445' },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingHorizontal: 2
  },
  zoneLabel: { color: THEME.colors.muted, fontSize: 12 },
  thumb: {
    position: 'absolute',
    top: 4,
    width: 96,
    height: 32,
    marginLeft: -48,
    borderRadius: 12,
    backgroundColor: '#22c55e',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#22c55e',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }
  },
  thumbText: { color: '#0b1120', fontWeight: '900', fontSize: 12 }
});

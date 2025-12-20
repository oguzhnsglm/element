import React, { useMemo } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import THEME from '../../../theme';
import CarSprite from './CarSprite';

interface TrackStageProps {
  width: number;
  visibleRange: number;
  carX: number;
  velocity: number;
  acceleration: number;
  targetZone: { start: number; end: number };
  cameraOffset: Animated.Value;
  focusPx: number;
  scale: number;
}

const TrackStage: React.FC<TrackStageProps> = ({
  width,
  visibleRange,
  carX,
  velocity,
  acceleration,
  targetZone,
  cameraOffset,
  focusPx,
  scale
}) => {
  const markers = useMemo(() => {
    const start = Math.max(0, carX - visibleRange * 0.35);
    const first = Math.floor(start / 10) * 10;
    const end = carX + visibleRange * 0.9;
    const items: { value: number; left: number }[] = [];
    for (let m = first; m <= end; m += 10) {
      const left = m * scale;
      items.push({ value: m, left });
    }
    return items;
  }, [carX, scale, visibleRange]);

  const targetLeft = targetZone.start * scale;
  const targetWidth = (targetZone.end - targetZone.start) * scale;
  const laneDashCount = Math.ceil((width + visibleRange * scale) / 36);
  const laneDashes = new Array(laneDashCount).fill(0).map((_, i) => i);

  return (
    <View style={[styles.container, { width }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.gridLayer,
          {
            transform: [{ translateX: Animated.multiply(cameraOffset, 0.35) }]
          }
        ]}
      >
        <View style={styles.gridLines}>
          {Array.from({ length: Math.ceil(width / 40) + 4 }).map((_, idx) => (
            <View key={`v-${idx}`} style={[styles.gridLineV, { left: idx * 40 }]} />
          ))}
          {Array.from({ length: 8 }).map((_, idx) => (
            <View key={`h-${idx}`} style={[styles.gridLineH, { top: idx * 36 }]} />
          ))}
        </View>
      </Animated.View>

      <View style={styles.roadShell}>
        <View style={styles.roadEdge} />
        <View style={styles.road} />
        <View style={styles.roadEdge} />
      </View>

      <Animated.View style={[styles.worldLayer, { transform: [{ translateX: cameraOffset }] }]}>
        <View style={[styles.targetZone, { left: targetLeft, width: targetWidth }]} />
        <View style={styles.laneMarks}>
          {laneDashes.map(idx => (
            <View key={idx} style={[styles.laneDash, { left: idx * 36 }]} />
          ))}
        </View>
        <View style={styles.distanceLayer}>
          {markers.map(marker => (
            <View key={marker.value} style={[styles.marker, { left: marker.left }]}>
              <View style={styles.markerLine} />
              <Text style={styles.markerLabel}>{marker.value}m</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <View style={[styles.carSlot, { left: focusPx - 42 }]}>
        <CarSprite velocity={velocity} acceleration={acceleration} />
      </View>
    </View>
  );
};

export default TrackStage;

const styles = StyleSheet.create({
  container: {
    height: 260,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#0a1024',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  gridLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.25
  },
  gridLines: {
    flex: 1
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#1c2c5a'
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#1c2c5a'
  },
  roadShell: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 40,
    bottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  road: {
    flex: 1,
    backgroundColor: '#111a33',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  roadEdge: {
    width: 14,
    backgroundColor: '#0c1428',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  worldLayer: {
    ...StyleSheet.absoluteFillObject
  },
  laneMarks: {
    position: 'absolute',
    top: 110,
    height: 6,
    flexDirection: 'row'
  },
  laneDash: {
    position: 'absolute',
    width: 20,
    height: '100%',
    backgroundColor: '#38bdf8',
    borderRadius: 999,
    opacity: 0.9
  },
  targetZone: {
    position: 'absolute',
    top: 80,
    height: 80,
    backgroundColor: 'rgba(34,197,94,0.16)',
    borderWidth: 1,
    borderColor: '#22c55e',
    borderRadius: 14
  },
  distanceLayer: {
    position: 'absolute',
    bottom: 18,
    height: 40
  },
  marker: {
    position: 'absolute',
    alignItems: 'center'
  },
  markerLine: {
    width: 2,
    height: 20,
    backgroundColor: '#38bdf8',
    opacity: 0.45
  },
  markerLabel: {
    color: THEME.colors.textLight,
    fontSize: 11,
    marginTop: 2,
    opacity: 0.7
  },
  carSlot: {
    position: 'absolute',
    bottom: 22,
    width: 84,
    height: 70
  }
});

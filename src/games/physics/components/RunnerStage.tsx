import React, { useMemo } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import THEME from '../../../theme';
import CarSprite from './CarSprite';

interface Gate {
  start: number;
  end: number;
}

interface Band {
  start: number;
  end: number;
}

interface RunnerStageProps {
  width: number;
  height: number;
  pxPerM: number;
  carY: number;
  x: number;
  velocity: number;
  acceleration: number;
  gate: Gate;
  cruiseBand?: Band;
  scrollY: Animated.Value;
  gasPressed?: boolean;
}

const stripeStepM = 10;
const markerStepM = 20;

const RunnerStage: React.FC<RunnerStageProps> = ({
  width,
  height,
  pxPerM,
  carY,
  x,
  velocity,
  acceleration,
  gate,
  cruiseBand,
  scrollY,
  gasPressed = false
}) => {
  const screenYFor = (worldY: number) => carY - (worldY - x) * pxPerM;

  const stripes = useMemo(() => {
    const maxAhead = (height - carY) / pxPerM + 80;
    const minBehind = carY / pxPerM + 20;
    const start = Math.max(0, x - minBehind);
    const end = x + maxAhead;
    const list: number[] = [];
    for (let d = Math.floor(start / stripeStepM) * stripeStepM; d < end; d += stripeStepM) {
      list.push(d);
    }
    return list;
  }, [x, height, carY, pxPerM]);

  const markers = useMemo(() => {
    const maxAhead = (height - carY) / pxPerM + 120;
    const minBehind = carY / pxPerM + 40;
    const start = Math.max(0, x - minBehind);
    const end = x + maxAhead;
    const list: number[] = [];
    for (let d = Math.floor(start / markerStepM) * markerStepM; d < end; d += markerStepM) {
      list.push(d);
    }
    return list;
  }, [x, height, carY, pxPerM]);

  const lights = useMemo(
    () =>
      new Array(10).fill(0).map((_, i) => ({
        left: 30 + (i * 37) % (width - 60),
        baseY: (i * 90) % height
      })),
    [width, height]
  );
  const sideBlocks = useMemo(
    () =>
      new Array(6).fill(0).map((_, i) => ({
        side: i % 2 === 0 ? 'left' : 'right',
        width: 26 + (i % 3) * 6,
        height: 40 + (i % 4) * 12,
        baseY: (i * 140) % height
      })),
    [height]
  );

  const gateTop = screenYFor(gate.end);
  const gateBottom = screenYFor(gate.start);

  const cruiseTop = cruiseBand ? screenYFor(cruiseBand.end) : 0;
  const cruiseBottom = cruiseBand ? screenYFor(cruiseBand.start) : 0;

  const glowScale = 1 + Math.min(0.12, Math.abs(velocity) * 0.01);

  return (
    <View style={[styles.container, { width, height }]}>
      <Animated.View
        style={[
          styles.bgLayer,
          {
            transform: [{ translateY: Animated.multiply(scrollY, 0.08) }]
          }
        ]}
      >
        {lights.map((l, idx) => (
          <View key={idx} style={[styles.light, { left: l.left, top: (l.baseY + x * pxPerM * 0.12) % height }]} />
        ))}
        <View style={styles.grid} />
      </Animated.View>
      <Animated.View
        style={[
          styles.sideLayer,
          {
            transform: [{ translateY: Animated.multiply(scrollY, 0.12) }]
          }
        ]}
        pointerEvents="none"
      >
        {sideBlocks.map((b, idx) => (
          <View
            key={idx}
            style={[
              styles.sideBlock,
              {
                left: b.side === 'left' ? 6 : undefined,
                right: b.side === 'right' ? 6 : undefined,
                width: b.width,
                height: b.height,
                top: (b.baseY + x * pxPerM * 0.2) % height
              }
            ]}
          />
        ))}
      </Animated.View>

      <View style={styles.roadOuter}>
        <View style={styles.shoulder} />
        <View style={styles.roadCore}>
          {cruiseBand ? (
            <View
              style={[
                styles.cruiseBand,
                {
                  top: cruiseTop,
                  height: cruiseBottom - cruiseTop
                }
              ]}
            />
          ) : null}

          <View style={styles.laneLinesWrapper}>
            {stripes.map(val => {
              const y = screenYFor(val);
              return (
                <React.Fragment key={val}>
                  <View style={[styles.laneStripe, { top: y, left: '33%' }]} />
                  <View style={[styles.laneStripe, { top: y, left: '66%' }]} />
                </React.Fragment>
              );
            })}
          </View>

          <View style={[styles.gate, { top: gateTop, height: gateBottom - gateTop, transform: [{ scale: glowScale }] }]} />
          <View style={[styles.gateGlow, { top: gateTop - 6, height: gateBottom - gateTop + 12 }]} />
        </View>
        <View style={styles.shoulder} />
      </View>

      <View style={styles.markerLayer}>
        {markers.map(val => {
          const y = screenYFor(val);
          return (
            <View key={val} style={[styles.marker, { top: y }]}>
              <View style={styles.markerLine} />
              <Text style={styles.markerText}>{val}m</Text>
            </View>
          );
        })}
      </View>

      <View style={[styles.carSlot, { top: carY - 70, left: width / 2 - 45 }]}>
        <CarSprite velocity={velocity} acceleration={acceleration} gasPressed={gasPressed} />
      </View>
    </View>
  );
};

export default RunnerStage;

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: '#0c1124',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)'
  },
  bgLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.12,
    borderColor: 'rgba(255,255,255,0.05)',
    borderWidth: 0
  },
  light: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8b5cf6'
  },
  sideLayer: {
    ...StyleSheet.absoluteFillObject
  },
  sideBlock: {
    position: 'absolute',
    backgroundColor: 'rgba(59,130,246,0.12)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)'
  },
  roadOuter: {
    flex: 1,
    flexDirection: 'row'
  },
  shoulder: {
    width: '12%',
    backgroundColor: '#0e182d'
  },
  roadCore: {
    flex: 1,
    backgroundColor: '#0d162c',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  laneLinesWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-start'
  },
  laneStripe: {
    position: 'absolute',
    width: 6,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 6,
    opacity: 0.55
  },
  gate: {
    position: 'absolute',
    left: '4%',
    right: '4%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#22c55e',
    backgroundColor: 'rgba(34,197,94,0.18)'
  },
  gateGlow: {
    position: 'absolute',
    left: '2%',
    right: '2%',
    borderRadius: 22,
    backgroundColor: 'rgba(34,197,94,0.12)',
    shadowColor: '#22c55e',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 }
  },
  cruiseBand: {
    position: 'absolute',
    left: '8%',
    right: '8%',
    backgroundColor: 'rgba(56,189,248,0.16)',
    borderWidth: 1,
    borderColor: '#38bdf8',
    borderRadius: 16
  },
  markerLayer: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none'
  },
  marker: {
    position: 'absolute',
    left: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  markerLine: {
    width: 8,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginRight: 4
  },
  markerText: {
    color: THEME.colors.textLight,
    fontSize: 11,
    opacity: 0.7
  },
  carSlot: {
    position: 'absolute'
  }
});

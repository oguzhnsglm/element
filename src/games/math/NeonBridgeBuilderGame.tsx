import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { GameProps, GameResult } from '../types';
import { LEVELS, type LevelConfig } from './levels';
import GridStage from './components/GridStage';
import CurveRenderer from './components/CurveRenderer';
import Checkpoint from './components/Checkpoint';
import ParamControls from './components/ParamControls';

const worldRange = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };

interface RunState {
  running: boolean;
  hitAll: boolean;
}

const NeonBridgeBuilderGame: React.FC<GameProps> = ({ onFinish }) => {
  const [levelIndex, setLevelIndex] = useState(0);
  const [params, setParams] = useState<{ m?: number; b?: number; a?: number; c?: number }>({ m: 1, b: 0 });
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(0);
  const [adjustments, setAdjustments] = useState(0);
  const [fitBadge, setFitBadge] = useState(false);
  const runnerProgress = useRef(new Animated.Value(0)).current;
  const [runState, setRunState] = useState<RunState>({ running: false, hitAll: false });
  const startTsRef = useRef<number>(Date.now());

  const level = LEVELS[levelIndex];

  useEffect(() => {
    if (level.mode === 'linear') setParams({ m: 1, b: 0 });
    else setParams({ a: 0.2, c: 0 });
    setAdjustments(0);
    setFitBadge(false);
    setRunState({ running: false, hitAll: false });
    runnerProgress.setValue(0);
    startTsRef.current = Date.now();
  }, [levelIndex, level.mode, runnerProgress]);

  const mappedCheckpoints = useMemo(() => {
    return level.checkpoints.map(p => mapToScreen(p, worldRange, 320, 320));
  }, [level]);

  const curveFits = useMemo(() => {
    const errs = level.checkpoints.map(cp => {
      const predicted = predictY(level.mode, params, cp.x);
      const dist = Math.abs(predicted - cp.y);
      return dist;
    });
    const maxErr = Math.max(...errs);
    const fit = maxErr <= level.tolerance;
    setFitBadge(fit);
    return { fit, fitError: maxErr };
  }, [level, params]);

  const onParamChange = (delta: Partial<{ m: number; b: number; a: number; c: number }>) => {
    setParams(prev => {
      const next = { ...prev };
      Object.entries(delta).forEach(([k, v]) => {
        const key = k as keyof typeof next;
        next[key] = (next[key] ?? 0) + (v ?? 0);
      });
      setAdjustments(a => a + 1);
      return next;
    });
  };

  const runCurve = () => {
    if (runState.running) return;
    setAttempts(a => a + 1);
    setRunState({ running: true, hitAll: false });
    runnerProgress.setValue(0);
    Animated.timing(runnerProgress, {
      toValue: 1,
      duration: 2400,
      useNativeDriver: false
    }).start(() => {
      const hitAll = checkHits(level, params, level.tolerance);
      setRunState({ running: false, hitAll });
      const timeMs = Date.now() - startTsRef.current;
      if (hitAll) {
        setScore(s => s + Math.max(50, 120 - adjustments * 2));
        nextLevelOrFinish(timeMs);
      }
    });
  };

  const nextLevelOrFinish = (timeMs: number) => {
    if (levelIndex < LEVELS.length - 1) {
      setLevelIndex(i => i + 1);
    } else {
      const result: GameResult = {
        gameId: 'math.neon-bridge-builder',
        correct: LEVELS.length,
        totalAttempts: attempts + 1,
        score,
        durationMs: timeMs,
        finishedAt: new Date().toISOString()
      };
      onFinish(result);
    }
  };

  const renderRunner = () => {
    const pts = sampleCurve(level.mode, params, 80, worldRange).map(p => mapToScreen(p, worldRange, 320, 320));
    const idx = runnerProgress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, pts.length - 1]
    });
    return (
      <Animated.View
        style={{
          position: 'absolute',
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: '#22c55e',
          transform: [
            {
              translateX: idx.interpolate({
                inputRange: pts.map((_, i) => i),
                outputRange: pts.map(p => p.x - 6)
              })
            },
            {
              translateY: idx.interpolate({
                inputRange: pts.map((_, i) => i),
                outputRange: pts.map(p => p.y - 6)
              })
            }
          ]
        }}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>Seviye</Text>
          <Text style={styles.badgeValue}>{levelIndex + 1}/{LEVELS.length}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>Skor</Text>
          <Text style={styles.badgeValue}>{score}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>Deneme</Text>
          <Text style={styles.badgeValue}>{attempts}</Text>
        </View>
      </View>

      <GridStage width={320} height={320}>
        <CurveRenderer mode={level.mode} params={params} width={320} height={320} worldRange={worldRange} />
        {mappedCheckpoints.map((cp, idx) => (
          <Checkpoint key={idx} x={cp.x} y={cp.y} />
        ))}
        {renderRunner()}
        {fitBadge && (
          <View style={styles.fitBadge}>
            <Text style={styles.fitText}>FIT!</Text>
          </View>
        )}
      </GridStage>

      <View style={styles.controls}>
        <Text style={styles.title}>{level.mode === 'linear' ? 'Doğruyu Hizala (y = m x + b)' : 'Parabol Kur (y = a x^2 + c)'}</Text>
        <ParamControls mode={level.mode} params={params} onChange={onParamChange} />
        <View style={styles.runRow}>
          <Pressable style={[styles.runBtn, curveFits.fit ? styles.runBtnActive : styles.runBtnDisabled]} onPress={runCurve}>
            <Text style={styles.runText}>{runState.running ? 'KOŞUYOR...' : 'RUN'}</Text>
          </Pressable>
          <View style={styles.fitRow}>
            <Text style={styles.fitLabel}>Hata</Text>
            <Text style={styles.fitValue}>{curveFits.fitError.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default NeonBridgeBuilderGame;

// --- Helpers ---
const predictY = (mode: LevelConfig['mode'], params: { m?: number; b?: number; a?: number; c?: number }, x: number) => {
  if (mode === 'linear') {
    const m = params.m ?? 0;
    const b = params.b ?? 0;
    return m * x + b;
  }
  const a = params.a ?? 0;
  const c = params.c ?? 0;
  return a * x * x + c;
};

const sampleCurve = (mode: LevelConfig['mode'], params: { m?: number; b?: number; a?: number; c?: number }, count: number, range: typeof worldRange) => {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const x = range.xMin + (range.xMax - range.xMin) * t;
    const y = predictY(mode, params, x);
    pts.push({ x, y });
  }
  return pts;
};

const mapToScreen = (p: { x: number; y: number }, range: typeof worldRange, w: number, h: number) => {
  const nx = (p.x - range.xMin) / (range.xMax - range.xMin);
  const ny = (p.y - range.yMin) / (range.yMax - range.yMin);
  return { x: nx * w, y: h - ny * h };
};

const checkHits = (level: LevelConfig, params: { m?: number; b?: number; a?: number; c?: number }, tolerance: number) => {
  return level.checkpoints.every(cp => {
    const y = predictY(level.mode, params, cp.x);
    return Math.abs(y - cp.y) <= tolerance;
  });
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f3f7ff',
    padding: 12
  },
  header: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8
  },
  badge: {
    flex: 1,
    backgroundColor: '#e0ebff',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)'
  },
  badgeLabel: { color: '#334155', fontWeight: '700', fontSize: 12 },
  badgeValue: { color: '#0f172a', fontWeight: '900', fontSize: 16 },
  controls: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)'
  },
  title: {
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 8,
    fontSize: 16
  },
  runRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12
  },
  runBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center'
  },
  runBtnActive: {
    backgroundColor: '#22c55e'
  },
  runBtnDisabled: {
    backgroundColor: '#cbd5e1'
  },
  runText: {
    color: '#0b1120',
    fontWeight: '900',
    fontSize: 16
  },
  fitRow: {
    marginLeft: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#e2e8f0'
  },
  fitLabel: {
    color: '#475569',
    fontWeight: '700',
    fontSize: 12
  },
  fitValue: {
    color: '#0f172a',
    fontWeight: '900'
  },
  fitBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#22c55e',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    zIndex: 10
  },
  fitText: { color: '#0b1120', fontWeight: '900' }
});

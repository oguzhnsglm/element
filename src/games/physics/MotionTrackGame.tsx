import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View, Vibration } from 'react-native';
import type { GameProps, GameResult } from '../types';
import { LEVELS, type LevelConfig } from './levels';
import THEME from '../../theme';
import RunnerStage from './components/RunnerStage';
import TopHUD from './components/TopHUD';
import Pedals from './components/Pedals';
import ResultModal from './components/ResultModal';

const DT = 1 / 60;
const UI_REFRESH_MS = 80;
const PX_PER_M = 7;
const MAX_ACCEL = 3;
const SMOOTH = 5;

interface OverlayData {
  success: boolean;
  title: string;
  message: string;
  metrics: { label: string; value: string }[];
  tip?: string;
  sparkline: number[];
}

const MotionTrackGame: React.FC<GameProps> = ({ onFinish, onExit }) => {
  const [levelIndex, setLevelIndex] = useState(0);
  const [uiState, setUiState] = useState({ x: 0, v: 0, t: 0, a: 0 });
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [overlay, setOverlay] = useState<OverlayData | null>(null);
  const [sparkline, setSparkline] = useState<number[]>([]);
  const [stageSize, setStageSize] = useState({ width: Dimensions.get('window').width - 24, height: 520 });
  const [gasPressed, setGasPressed] = useState(false);
  const [brakePressed, setBrakePressed] = useState(false);

  const scrollY = useRef(new Animated.Value(0)).current;
  const levelRef = useRef<LevelConfig>(LEVELS[0]);
  const rafRef = useRef<number | null>(null);
  const lastUpdateRef = useRef(Date.now());
  const lastUiRef = useRef(Date.now());
  const gateEnteredRef = useRef(false);

  const runRef = useRef({
    x: 0,
    v: 0,
    a: 0,
    aTarget: 0,
    t: 0,
    timeInBand: 0,
    profileError: 0,
    samples: [] as number[],
    lastSampleT: 0
  });

  useEffect(() => {
    levelRef.current = LEVELS[levelIndex];
    resetRun();
    startLoop();
    return stopLoop;
  }, [levelIndex]);

  const resetRun = () => {
    runRef.current = {
      x: 0,
      v: 0,
      a: 0,
      aTarget: 0,
      t: 0,
      timeInBand: 0,
      profileError: 0,
      samples: [],
      lastSampleT: 0
    };
    gateEnteredRef.current = false;
    setOverlay(null);
    setSparkline([]);
    setUiState({ x: 0, v: 0, t: 0, a: 0 });
    lastUpdateRef.current = Date.now();
    lastUiRef.current = Date.now();
    scrollY.setValue(0);
  };

  const startLoop = () => {
    stopLoop();
    const loop = () => {
      const now = Date.now();
      const dtSec = Math.min(0.05, (now - lastUpdateRef.current) / 1000);
      lastUpdateRef.current = now;
      const steps = Math.max(1, Math.round(dtSec / DT));
      const lvl = levelRef.current;
      for (let i = 0; i < steps; i += 1) {
        const s = runRef.current;
        s.a += (s.aTarget - s.a) * SMOOTH * DT;
        s.v += s.a * DT;
        if (s.v < 0) s.v = 0;
        s.x += s.v * DT;
        s.t += DT;

        if (lvl.goalType === 'cruise_control' && lvl.params.vMin && lvl.params.vMax && lvl.params.band) {
          const inBand = s.x >= lvl.params.band[0] && s.x <= lvl.params.band[1];
          if (inBand && s.v >= lvl.params.vMin && s.v <= lvl.params.vMax) {
            s.timeInBand += DT;
          }
        }

        if (lvl.goalType === 'match_profile' && lvl.params.profile) {
          const target = targetVelocityAt(lvl, s.t);
          s.profileError += Math.abs(target - s.v) * DT;
        }

        if (lvl.goalType === 'stop_at_target' && lvl.params.targetRange) {
          const inGate = s.x >= lvl.params.targetRange[0] && s.x <= lvl.params.targetRange[1];
          if (inGate && !gateEnteredRef.current) {
            gateEnteredRef.current = true;
            Vibration.vibrate(10);
          }
        }

        if (s.t >= lvl.durationSec) {
          endLevel();
          return;
        }
      }

      const s = runRef.current;
      if (s.t - s.lastSampleT >= 0.12) {
        const nextSamples = [...s.samples, s.v].slice(-30);
        s.samples = nextSamples;
        s.lastSampleT = s.t;
        setSparkline(nextSamples);
      }

      if (now - lastUiRef.current > UI_REFRESH_MS) {
        lastUiRef.current = now;
        setUiState({ x: s.x, v: s.v, t: s.t, a: s.a });
        scrollY.setValue(s.x * PX_PER_M);
      }

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
  };

  const setAccelerationTarget = (value: number) => {
    runRef.current.aTarget = value;
  };

  const endLevel = (forceFail = false) => {
    stopLoop();
    setAttempts(prev => prev + 1);
    const lvl = levelRef.current;
    const result = evaluateLevel(lvl, runRef.current);
    const ok = !forceFail && result.pass;
    if (ok) {
      setScore(prev => prev + 80);
      setStreak(prev => prev + 1);
      Vibration.vibrate(18);
    } else {
      setStreak(0);
      Vibration.vibrate(12);
    }
    const metrics = [
      result.metrics.distanceError != null && { label: 'Mesafe', value: `${result.metrics.distanceError.toFixed(1)} m` },
      { label: 'v son', value: `${result.metrics.endSpeed.toFixed(1)} m/s` },
      { label: 'a', value: `${runRef.current.a.toFixed(2)} m/s^2` },
      { label: 't', value: `${result.metrics.timeUsed.toFixed(1)} s` },
      { label: 'Deneme', value: `${attempts + 1}` }
    ].filter(Boolean) as { label: string; value: string }[];

    setOverlay({
      success: ok,
      title: ok ? 'LEVEL CLEARED' : 'TRY AGAIN',
      message: result.reason,
      metrics,
      tip: result.tip,
      sparkline: runRef.current.samples
    });
  };

  const evaluateLevel = (
    lvl: LevelConfig,
    s: { x: number; v: number; t: number; timeInBand: number; profileError: number }
  ) => {
    if (lvl.goalType === 'stop_at_target' && lvl.params.targetRange && lvl.params.targetTime) {
      const center = (lvl.params.targetRange[0] + lvl.params.targetRange[1]) / 2;
      const distanceError = Math.abs(s.x - center);
      const inGate = s.x >= lvl.params.targetRange[0] && s.x <= lvl.params.targetRange[1];
      const slow = s.v <= 1;
      const timeOk = s.t <= lvl.params.targetTime;
      return {
        pass: inGate && slow && timeOk,
        reason: inGate && !slow ? 'Daha erken frenle.' : inGate ? 'Süre doldu.' : 'Kapıyı kaçırdın.',
        tip: 'Önceden frenlemeye başla, kapıya girerken v≈0 olsun.',
        metrics: { distanceError, endSpeed: s.v, timeUsed: s.t }
      };
    }
    if (lvl.goalType === 'cruise_control' && lvl.params.vMin && lvl.params.vMax && lvl.params.cruiseDuration && lvl.params.band) {
      const pass = s.timeInBand >= lvl.params.cruiseDuration;
      return {
        pass,
        reason: pass ? 'Cruise bandı korundu.' : 'Band içinde v aralığında kalamadın.',
        tip: 'Gazı küçük tut, band içindeyken a≈0 bırak.',
        metrics: { endSpeed: s.v, timeUsed: s.t }
      };
    }
    if (lvl.goalType === 'match_profile' && lvl.params.profile) {
      const avgError = s.profileError / Math.max(0.001, s.t);
      const pass = avgError <= 2.5;
      return {
        pass,
        reason: pass ? 'v(t) profili tutturuldu.' : 'Profilde sapma var.',
        tip: 'Gazla hedefe çık, ortada a=0, finalde frenle.',
        metrics: { endSpeed: s.v, timeUsed: s.t, distanceError: undefined }
      };
    }
    return {
      pass: false,
      reason: 'Tamamlanamadı',
      tip: 'Kontrolleri tekrar dene.',
      metrics: { endSpeed: s.v, timeUsed: s.t }
    };
  };

  const nextLevel = () => {
    if (levelIndex < LEVELS.length - 1) {
      setLevelIndex(levelIndex + 1);
    } else {
      finishGame();
    }
  };

  const retryLevel = () => {
    resetRun();
    startLoop();
  };

  const finishGame = () => {
    const durationMs = runRef.current.t * 1000;
    const result: GameResult = {
      gameId: 'physics.motion-track',
      correct: levelIndex + 1,
      total: LEVELS.length,
      totalAttempts: attempts + 1,
      score,
      durationMs,
      finishedAt: new Date().toISOString()
    };
    if (onFinish) onFinish(result);
  };

  const level = LEVELS[levelIndex];
  const carY = stageSize.height * 0.75;
  const gate = level.params.targetRange
    ? { start: level.params.targetRange[0], end: level.params.targetRange[1] }
    : { start: (level.params.targetX || 100) - 5, end: (level.params.targetX || 100) + 5 };

  const cruiseBand = level.params.band ? { start: level.params.band[0], end: level.params.band[1] } : undefined;

  const chips = useMemo(
    () => [
      { label: 'x', value: `${uiState.x.toFixed(1)} m` },
      { label: 'v', value: `${uiState.v.toFixed(1)} m/s` },
      { label: 'a', value: `${uiState.a.toFixed(2)} m/s^2` }
    ],
    [uiState.x, uiState.v, uiState.a]
  );

  return (
    <View style={styles.screen}>
      <TopHUD
        levelIndex={levelIndex}
        totalLevels={LEVELS.length}
        mission={level.description}
        score={score}
        streak={streak}
        distance={uiState.x}
        time={uiState.t}
      />

      <View
        style={styles.stageWrapper}
        onLayout={e => setStageSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      >
        <RunnerStage
          width={stageSize.width}
          height={stageSize.height}
          pxPerM={PX_PER_M}
          carY={carY}
          x={uiState.x}
          velocity={uiState.v}
          acceleration={runRef.current.a}
          gate={gate}
          cruiseBand={cruiseBand}
          scrollY={scrollY}
          gasPressed={gasPressed}
        />
        <View style={styles.chips}>
          {chips.map(chip => (
            <View key={chip.label} style={styles.chip}>
              <Text style={styles.chipLabel}>{chip.label}</Text>
              <Text style={styles.chipValue}>{chip.value}</Text>
            </View>
          ))}
        </View>
      </View>

      <Pedals
        onGasDown={() => {
          setGasPressed(true);
          setAccelerationTarget(MAX_ACCEL);
        }}
        onGasUp={() => {
          setGasPressed(false);
          setAccelerationTarget(0);
        }}
        onBrakeDown={() => {
          setBrakePressed(true);
          setAccelerationTarget(-MAX_ACCEL);
        }}
        onBrakeUp={() => {
          setBrakePressed(false);
          setAccelerationTarget(0);
        }}
      />

      <ResultModal
        visible={!!overlay}
        success={overlay?.success ?? false}
        title={overlay?.title ?? ''}
        message={overlay?.message ?? ''}
        metrics={overlay?.metrics ?? []}
        sparkline={overlay?.sparkline ?? sparkline}
        tip={overlay?.tip}
        onRetry={retryLevel}
        onNext={overlay?.success ? nextLevel : undefined}
        onExit={() => {
          if (onExit) onExit();
          else finishGame();
        }}
      />
    </View>
  );
};

export default MotionTrackGame;

const targetVelocityAt = (lvl: LevelConfig, t: number) => {
  if (!lvl.params.profile) return 0;
  const seg = lvl.params.profile.find(p => t >= p.start && t <= p.end) || lvl.params.profile[lvl.params.profile.length - 1];
  return seg?.targetV ?? 0;
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    paddingBottom: 16
  },
  stageWrapper: {
    flex: 1,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 18,
    overflow: 'hidden'
  },
  chips: {
    position: 'absolute',
    top: 12,
    left: 12
  },
  chip: {
    backgroundColor: '#0f1a33',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  chipLabel: { color: THEME.colors.muted, fontWeight: '700' },
  chipValue: { color: THEME.colors.textLight, fontWeight: '800' }
});

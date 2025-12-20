import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Circle, Line, Path, Svg, Text as SvgText } from 'react-native-svg';
import type { GameProps, GameResult } from '../types';
import { GAP_LEVELS, type GapLevel } from './levels';
import ResultModal from './components/ResultModal';

type WorldBounds = { xMin: number; xMax: number; yMin: number; yMax: number };
type ScreenDims = { width: number; height: number };
type Marker = { x: number; y: number; label: string; color: string };

const PATH_SAMPLES = 160;
const SAMPLE_COMPARE_COUNT = 160;
const ROOT_TOL = 0.2;

const hintTexts = [
  'Kokler x eksenini kestigi yerlerdir.',
  'Koklerde y=0 olur.',
  'Eksen uzerindeki sayilardan x degerlerini oku.',
  'x1 ve x2 yaklasik olarak halkalarin oldugu noktalar.'
];

const GraphBridgeGame: React.FC<GameProps> = ({ onFinish }) => {
  const { width: deviceWidth, height: deviceHeight } = useWindowDimensions();
  const stageWidth = Math.min(360, Math.max(260, deviceWidth * 0.9));
  const stageHeight = Math.min(320, Math.max(220, deviceHeight * 0.42));
  const stageDims = useMemo(() => ({ width: stageWidth, height: stageHeight }), [stageWidth, stageHeight]);

  const [levelIndex, setLevelIndex] = useState(0);
  const level = GAP_LEVELS[levelIndex];
  const world = useMemo(() => computeWorldBounds(level), [level]);

  const [rootInputs, setRootInputs] = useState<{ x1: string; x2: string }>({ x1: '', x2: '' });
  const [userA, setUserA] = useState(1);
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(0);
  const [hintStep, setHintStep] = useState(0);
  const [result, setResult] = useState<{ show: boolean; success: boolean; message: string; details: string[] }>({
    show: false,
    success: false,
    message: '',
    details: []
  });
  const runner = useRef(new Animated.Value(0)).current;
  const [canRun, setCanRun] = useState(false);
  const [runBall, setRunBall] = useState(false);
  const startTimeRef = useRef(Date.now());
  const finishCache = useRef<{ durationMs: number; earned: number } | null>(null);

  useEffect(() => {
    setRootInputs({ x1: '', x2: '' });
    setUserA(1);
    setHintStep(0);
    setCanRun(false);
    setRunBall(false);
    runner.setValue(0);
    startTimeRef.current = Date.now();
    finishCache.current = null;
  }, [levelIndex, level, runner]);

  const trueRoots = useMemo(() => computeRoots(level), [level]);
  const hasRealRoots = trueRoots.length > 0;

  const userRoots = useMemo(() => {
    if (!hasRealRoots) return [];
    const parsed = [parseFloat(rootInputs.x1), parseFloat(rootInputs.x2)].filter(v => !Number.isNaN(v));
    if (trueRoots.length === 1) return parsed.slice(0, 1);
    if (parsed.length < 2) return parsed;
    return parsed.sort((a, b) => a - b).slice(0, 2);
  }, [rootInputs, hasRealRoots, trueRoots.length]);

  const rootPass = useMemo(() => {
    if (!hasRealRoots) return true;
    if (userRoots.length !== trueRoots.length) return false;
    const sortedTrue = [...trueRoots].sort((a, b) => a - b);
    for (let i = 0; i < sortedTrue.length; i += 1) {
      if (Math.abs(sortedTrue[i] - userRoots[i]) > ROOT_TOL) return false;
    }
    return true;
  }, [hasRealRoots, trueRoots, userRoots]);

  const curveFit = useMemo(() => {
    const xs = linspace(world.xMin, world.xMax, SAMPLE_COMPARE_COUNT);
    let err = 0;
    xs.forEach(x => {
      const uy = hasRealRoots ? evaluateUser(userA, userRoots, x) : evaluateTrue(level, x);
      const ty = evaluateTrue(level, x);
      err += Math.abs(uy - ty);
    });
    return err / xs.length;
  }, [level, userA, userRoots, hasRealRoots, world]);

  const readyForA = rootPass;
  const aPass = readyForA && (!hasRealRoots || curveFit <= 0.35);
  useEffect(() => {
    setCanRun(rootPass && aPass);
  }, [rootPass, aPass]);

  const trueCurvePoints = useMemo(
    () => sampleParabolaPoints(level, world, stageDims, PATH_SAMPLES),
    [level, world, stageDims]
  );
  const parabolaPath = useMemo(() => buildPathFromPoints(trueCurvePoints), [trueCurvePoints]);

  const axisX = useMemo(() => toScreenY(0, world, stageDims), [world, stageDims]);
  const axisY = useMemo(() => toScreenX(0, world, stageDims), [world, stageDims]);
  const gridLines = useMemo(() => buildGridLines(world, stageDims), [world, stageDims]);
  const labelData = useMemo(() => buildAxisLabels(world, stageDims), [world, stageDims]);
  const markers = useMemo(
    () => buildMarkers(trueRoots, level.c, world, stageDims, rootPass),
    [trueRoots, level.c, world, stageDims, rootPass]
  );

  const runnerStyle = useMemo(() => {
    if (!canRun && !runBall) return {};
    const idx = runner.interpolate({ inputRange: [0, 1], outputRange: [0, trueCurvePoints.length - 1] });
    return {
      transform: [
        {
          translateX: idx.interpolate({
            inputRange: trueCurvePoints.map((_, i) => i),
            outputRange: trueCurvePoints.map(p => p.x - 5)
          })
        },
        {
          translateY: idx.interpolate({
            inputRange: trueCurvePoints.map((_, i) => i),
            outputRange: trueCurvePoints.map(p => p.y - 5)
          })
        }
      ]
    };
  }, [runner, trueCurvePoints, canRun, runBall]);

  const onRun = () => {
    if (!canRun) return;
    setRunBall(true);
    runner.setValue(0);
    Animated.timing(runner, { toValue: 1, duration: 1800, useNativeDriver: false }).start(() => {
      setRunBall(false);
      handleFinish(true);
    });
  };

  const handleFinish = (success: boolean) => {
    const details: string[] = [];
    if (!success) {
      if (!rootPass) details.push('Kok degerlerin uzak kaldi.');
      if (rootPass && !aPass) details.push('Egrinin seklini veya a degerini duzelt.');
    }
    setResult({
      show: true,
      success,
      message: success ? 'Kopru tamamlandi!' : 'Kisitlar tutmadi',
      details: details.length ? details : ['Tekrar dene.']
    });
    if (success) {
      const durationMs = Date.now() - startTimeRef.current;
      const hintPenalty = hintStep * 5;
      const base = 100;
      const earned = Math.max(40, base - attempts * 5 - hintPenalty);
      setScore(s => s + earned);
      finishCache.current = { durationMs, earned };
    }
  };

  const onCheck = () => {
    setAttempts(a => a + 1);
    if (rootPass && aPass) {
      onRun();
    } else {
      handleFinish(false);
    }
  };

  const hint = hintStep > 0 ? hintTexts[Math.min(hintStep - 1, hintTexts.length - 1)] : '';

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Text style={styles.badge}>Seviye {levelIndex + 1}/{GAP_LEVELS.length}</Text>
        <Text style={styles.badge}>Skor {score}</Text>
        <Text style={styles.badge}>Deneme {attempts}</Text>
      </View>
      <Text style={styles.mission}>Kokleri bul, a katsayisini ayarla. Kopruyu kur.</Text>

      <View style={styles.stageWrapper}>
        <View style={[styles.stage, { width: stageWidth, height: stageHeight }]}>
          <Svg width={stageWidth} height={stageHeight}>
            {gridLines.vertical.map((x, idx) => (
              <Line
                key={`gv-${idx}`}
                x1={x}
                x2={x}
                y1={0}
                y2={stageHeight}
                stroke="rgba(15,23,42,0.05)"
                strokeWidth={1}
              />
            ))}
            {gridLines.horizontal.map((y, idx) => (
              <Line
                key={`gh-${idx}`}
                x1={0}
                x2={stageWidth}
                y1={y}
                y2={y}
                stroke="rgba(15,23,42,0.05)"
                strokeWidth={1}
              />
            ))}

            <Line x1={0} x2={stageWidth} y1={axisX} y2={axisX} stroke="rgba(15,23,42,0.3)" strokeWidth={1.4} />
            <Line x1={axisY} x2={axisY} y1={0} y2={stageHeight} stroke="rgba(15,23,42,0.3)" strokeWidth={1.4} />

            <Path
              d={parabolaPath}
              stroke="rgba(37,99,235,0.12)"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <Path
              d={parabolaPath}
              stroke="#2563eb"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {markers.map(m => (
              <React.Fragment key={`${m.label}-${m.x}-${m.y}`}>
                <Circle cx={m.x} cy={m.y} r={6} stroke={m.color} strokeWidth={1.5} fill="#fff" />
                <Circle cx={m.x} cy={m.y} r={3} fill={m.color} />
                <SvgText
                  x={clamp(m.x + 8, 8, stageWidth - 8)}
                  y={clamp(m.y - 10, 12, stageHeight - 8)}
                  fontSize={10}
                  fill="rgba(15,23,42,0.7)"
                  fontWeight="700"
                >
                  {m.label}
                </SvgText>
              </React.Fragment>
            ))}

            {labelData.xLabels.map(lbl => (
              <SvgText
                key={`lx-${lbl.text}-${lbl.x}`}
                x={lbl.x}
                y={lbl.y}
                fontSize={10}
                fill="rgba(15,23,42,0.55)"
                fontWeight="700"
                textAnchor="middle"
              >
                {lbl.text}
              </SvgText>
            ))}
            {labelData.yLabels.map(lbl => (
              <SvgText
                key={`ly-${lbl.text}-${lbl.y}`}
                x={lbl.x}
                y={lbl.y}
                fontSize={10}
                fill="rgba(15,23,42,0.55)"
                fontWeight="700"
                textAnchor="start"
              >
                {lbl.text}
              </SvgText>
            ))}
          </Svg>

          <View style={styles.legendBadge} pointerEvents="none">
            <Text style={styles.legendText}>Grafikten oku: x-kesisimleri = kokler</Text>
          </View>

          {runBall && <Animated.View style={[styles.runner, runnerStyle]} />}
        </View>
      </View>

      <View style={styles.bottomPanel}>
        <Text style={styles.eqFactor}>
          {trueRoots.length === 2
            ? `y = a(x - ${rootInputs.x1 || 'x1'})(x - ${rootInputs.x2 || 'x2'})`
            : `y = a(x - ${rootInputs.x1 || 'x0'})^2`}
        </Text>
        <Text style={styles.subLabel}>Kokler y=0 yapan x degerleridir.</Text>
        {hasRealRoots ? (
          <View style={styles.inputRow}>
            <EquationInput label="x1" value={rootInputs.x1} onChangeText={t => setRootInputs(p => ({ ...p, x1: t }))} locked={rootPass} />
            {trueRoots.length === 2 && (
              <EquationInput label="x2" value={rootInputs.x2} onChangeText={t => setRootInputs(p => ({ ...p, x2: t }))} locked={rootPass} />
            )}
          </View>
        ) : (
          <View style={styles.noRootsBadge}>
            <Text style={styles.noRootsText}>Gercek kok yok (x eksenini kesmez)</Text>
          </View>
        )}
        {rootPass ? <Text style={styles.hintBannerText}>Kokler, y=0 yapan x degerleridir (x ekseni kesisimi).</Text> : null}

        <View style={styles.aRow}>
          <Text style={styles.aLabel}>a katsayisi</Text>
          <View style={styles.aControls}>
            <View style={styles.stepRow}>
              <Pressable style={[styles.stepBtn, !readyForA && styles.disabledBtn]} onPress={() => readyForA && setUserA(a => a - 0.5)} disabled={!readyForA}>
                <Text style={styles.stepText}>-</Text>
              </Pressable>
              <Text style={styles.aValue}>{userA.toFixed(2)}</Text>
              <Pressable style={[styles.stepBtn, !readyForA && styles.disabledBtn]} onPress={() => readyForA && setUserA(a => a + 0.5)} disabled={!readyForA}>
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
            <View style={styles.chipRow}>
              {[0.5, 1, 2, -1].map(val => (
                <Pressable key={val} style={[styles.chip, !readyForA && styles.disabledChip]} onPress={() => readyForA && setUserA(val)} disabled={!readyForA}>
                  <Text style={styles.chipText}>{val}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
        <View style={styles.bottomRow}>
          <Pressable style={styles.hintBtn} onPress={() => setHintStep(h => Math.min(h + 1, hintTexts.length))}>
            <Text style={styles.hintText}>Ipucu Al</Text>
          </Pressable>
          <Pressable style={[styles.runBtn, canRun ? styles.runActive : styles.runDisabled]} onPress={onRun} disabled={!canRun}>
            <Text style={styles.runText}>{canRun ? 'RUN' : 'Kok + a gerekli'}</Text>
          </Pressable>
          <Pressable style={styles.checkBtn} onPress={onCheck}>
            <Text style={styles.checkText}>Check</Text>
          </Pressable>
        </View>
        {hint ? (
          <View style={styles.hintBanner}>
            <Text style={styles.hintBannerText}>{hint}</Text>
          </View>
        ) : null}
      </View>

      <ResultModal
        visible={result.show}
        success={result.success}
        message={result.message}
        details={result.details}
        onRetry={() => setResult(r => ({ ...r, show: false }))}
        onNext={() => {
          setResult(r => ({ ...r, show: false }));
          if (result.success) {
            if (levelIndex < GAP_LEVELS.length - 1) {
              setLevelIndex(i => i + 1);
              startTimeRef.current = Date.now();
              finishCache.current = null;
            } else if (finishCache.current) {
              const res: GameResult = {
                gameId: level.gameId,
                correct: levelIndex + 1,
                total: GAP_LEVELS.length,
                totalAttempts: attempts + 1,
                score: score + finishCache.current.earned,
                durationMs: finishCache.current.durationMs,
                finishedAt: new Date().toISOString()
              };
              onFinish(res);
            }
          }
        }}
      />
    </View>
  );
};

export default GraphBridgeGame;

const evaluateUser = (a: number, roots: number[], x: number) => {
  if (!roots.length) return a * x * x;
  if (roots.length === 1) return a * (x - roots[0]) * (x - roots[0]);
  return a * (x - roots[0]) * (x - roots[1]);
};

const evaluateTrue = (lvl: GapLevel, x: number) => lvl.a * x * x + lvl.b * x + lvl.c;

const computeRoots = (lvl: GapLevel) => {
  const d = lvl.b * lvl.b - 4 * lvl.a * lvl.c;
  if (d < 0) return [];
  if (Math.abs(d) < 1e-6) return [-lvl.b / (2 * lvl.a)];
  const r1 = (-lvl.b + Math.sqrt(d)) / (2 * lvl.a);
  const r2 = (-lvl.b - Math.sqrt(d)) / (2 * lvl.a);
  return [r1, r2].sort((x, y) => x - y);
};

const computeWorldBounds = (lvl: GapLevel): WorldBounds => {
  const { a, b, c } = lvl;
  const xv = -b / (2 * a);
  const roots = computeRoots(lvl);
  const xCandidates = [0, xv, ...roots];
  let xMin = Math.min(...xCandidates) - 3;
  let xMax = Math.max(...xCandidates) + 3;
  const spanX = xMax - xMin;
  if (spanX < 12) {
    const pad = (12 - spanX) / 2;
    xMin -= pad;
    xMax += pad;
  }

  const xs = linspace(xMin, xMax, PATH_SAMPLES);
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  xs.forEach(x => {
    const y = evaluateTrue(lvl, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  });
  const yMin = Math.min(-6, minY - 2);
  const yMax = Math.min(12, Math.max(10, maxY + 2));
  return { xMin, xMax, yMin, yMax };
};

const mapToScreen = (x: number, y: number, world: WorldBounds, dims: ScreenDims) => {
  const nx = (x - world.xMin) / (world.xMax - world.xMin);
  const ny = (y - world.yMin) / (world.yMax - world.yMin);
  return { x: nx * dims.width, y: dims.height - ny * dims.height };
};
const toScreenX = (x: number, world: WorldBounds, dims: ScreenDims) => mapToScreen(x, 0, world, dims).x;
const toScreenY = (y: number, world: WorldBounds, dims: ScreenDims) => mapToScreen(0, y, world, dims).y;

const sampleParabolaPoints = (lvl: GapLevel, world: WorldBounds, dims: ScreenDims, count: number) => {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const xw = world.xMin + (world.xMax - world.xMin) * t;
    pts.push(mapToScreen(xw, evaluateTrue(lvl, xw), world, dims));
  }
  return pts;
};

const buildPathFromPoints = (pts: { x: number; y: number }[]) =>
  pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');

const linspace = (a: number, b: number, n: number) => {
  const arr: number[] = [];
  for (let i = 0; i < n; i += 1) {
    const t = i / (n - 1);
    arr.push(a + (b - a) * t);
  }
  return arr;
};

const formatTick = (v: number) => String(Math.round(v));

const buildGridLines = (world: WorldBounds, dims: ScreenDims) => {
  const vertical: number[] = [];
  const horizontal: number[] = [];
  const stepX = 1;
  for (let x = Math.ceil(world.xMin); x <= world.xMax + 1e-6; x += stepX) {
    if (Math.abs(x) < 1e-6) continue;
    vertical.push(toScreenX(x, world, dims));
  }
  const stepY = 1;
  for (let y = Math.ceil(world.yMin); y <= world.yMax + 1e-6; y += stepY) {
    if (Math.abs(y) < 1e-6) continue;
    horizontal.push(toScreenY(y, world, dims));
  }
  return { vertical, horizontal };
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const buildAxisLabels = (world: WorldBounds, dims: ScreenDims) => {
  const axisX = toScreenY(0, world, dims);
  const axisY = toScreenX(0, world, dims);
  const xLabels: { x: number; y: number; text: string }[] = [];
  for (let x = Math.ceil(world.xMin); x <= world.xMax + 1e-6; x += 1) {
    xLabels.push({
      x: toScreenX(x, world, dims),
      y: clamp(axisX + 14, 12, dims.height - 8),
      text: formatTick(x)
    });
  }

  const yLabels: { x: number; y: number; text: string }[] = [];
  for (let y = Math.ceil(world.yMin); y <= world.yMax + 1e-6; y += 1) {
    yLabels.push({
      x: clamp(axisY + 8, 8, dims.width - 18),
      y: clamp(toScreenY(y, world, dims) + 4, 12, dims.height - 6),
      text: formatTick(y)
    });
  }

  return { xLabels, yLabels };
};

const buildMarkers = (roots: number[], c: number, world: WorldBounds, dims: ScreenDims, rootPass: boolean): Marker[] => {
  const markers: Marker[] = [];
  roots.forEach(r => {
    markers.push({ x: toScreenX(r, world, dims), y: toScreenY(0, world, dims), label: '', color: rootPass ? '#22c55e' : '#f97316' });
  });
  markers.push({ x: toScreenX(0, world, dims), y: toScreenY(c, world, dims), label: 'y-int', color: '#0ea5e9' });
  return markers;
};

const EquationInput = ({ label, value, onChangeText, locked }: { label: string; value: string; onChangeText: (t: string) => void; locked: boolean }) => (
  <View style={styles.eqInputWrap}>
    <Text style={styles.eqInputLabel}>{label}</Text>
    <TextInput
      style={[styles.eqInput, locked && styles.eqInputLocked]}
      value={value}
      onChangeText={onChangeText}
      editable={!locked}
      keyboardType="numeric"
      placeholder={label}
      placeholderTextColor="#94a3b8"
    />
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#eef5ff', padding: 12 },
  topBar: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  badge: { backgroundColor: '#e2e8f0', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10, fontWeight: '800', color: '#0f172a' },
  mission: { color: '#0f172a', fontWeight: '800', marginBottom: 8 },
  subLabel: { color: '#334155', marginTop: 4 },
  inputRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  noRootsBadge: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fee2e2', borderRadius: 10 },
  noRootsText: { color: '#b91c1c', fontWeight: '800' },
  eqFactor: { marginTop: 6, fontWeight: '800', color: '#0f172a' },
  stageWrapper: { alignItems: 'center', marginVertical: 10 },
  stage: {
    position: 'relative',
    backgroundColor: '#fdfefe',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 }
  },
  legendBadge: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(15,23,42,0.08)', borderRadius: 12, zIndex: 5 },
  legendText: { color: '#0f172a', fontWeight: '700', fontSize: 11, opacity: 0.75 },
  runner: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#22c55e', borderWidth: 1.5, borderColor: '#fff', shadowColor: '#22c55e', shadowOpacity: 0.5, shadowRadius: 6 },
  bottomPanel: { backgroundColor: '#fff', borderRadius: 16, padding: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)' },
  aRow: { marginBottom: 8 },
  aLabel: { fontWeight: '800', color: '#0f172a', marginBottom: 4 },
  aControls: {},
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#0ea5e9', alignItems: 'center', justifyContent: 'center' },
  disabledBtn: { backgroundColor: '#cbd5e1' },
  stepText: { color: '#fff', fontWeight: '900', fontSize: 18 },
  aValue: { fontWeight: '900', color: '#0f172a', fontSize: 18, marginHorizontal: 10 },
  chipRow: { flexDirection: 'row', marginTop: 8, gap: 8 },
  chip: { backgroundColor: '#e2e8f0', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  disabledChip: { opacity: 0.5 },
  chipText: { color: '#0f172a', fontWeight: '800' },
  bottomRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  hintBtn: { paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#e2e8f0', borderRadius: 10 },
  hintText: { color: '#0f172a', fontWeight: '800' },
  runBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  runActive: { backgroundColor: '#22c55e' },
  runDisabled: { backgroundColor: '#cbd5e1' },
  runText: { color: '#0b1120', fontWeight: '900' },
  checkBtn: { paddingVertical: 12, paddingHorizontal: 14, backgroundColor: '#0ea5e9', borderRadius: 12 },
  checkText: { color: '#fff', fontWeight: '900' },
  hintBanner: { marginTop: 6, backgroundColor: '#e0f2fe', borderRadius: 10, padding: 8 },
  hintBannerText: { color: '#0f172a', fontWeight: '700' },
  eqInputWrap: { flex: 1 },
  eqInputLabel: { fontWeight: '700', color: '#0f172a' },
  eqInput: { backgroundColor: '#f1f5f9', borderRadius: 10, paddingHorizontal: 10, height: 42, color: '#0f172a', fontWeight: '800' },
  eqInputLocked: { backgroundColor: '#d1fae5' }
});

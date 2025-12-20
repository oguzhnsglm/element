import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  AccessibilityInfo,
  Easing,
  ScrollView
} from 'react-native';
import PeriodicTableGrid from '../../components/PeriodicTableGrid';
import type { GameProps, GameResult } from '../types';
import THEME from '../../theme';
import { CHEMISTRY_ELEMENTS } from '../../data/chemistryElements';
import type { ElementSeed } from '../../data/chemistryElements';

type ElementCard = {
  id: string;
  element: ElementSeed;
  pan: Animated.ValueXY;
  isPlaced: boolean;
  ref: React.RefObject<View>;
  home?: { x: number; y: number; width: number; height: number };
};

const TOTAL_ROUNDS = 5;

const randomPick = <T,>(list: T[], count: number) => {
  const pool = [...list];
  const result: T[] = [];
  while (pool.length && result.length < count) {
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(idx, 1)[0]);
  }
  return result;
};

const getRangePool = (roundIndex: number) => {
  const max = roundIndex < 2 ? 20 : 36;
  return CHEMISTRY_ELEMENTS.filter(e => e.atomicNumber <= max);
};

const createDecoys = (targets: ElementSeed[], pool: ElementSeed[], count: number) => {
  const decoys: ElementSeed[] = [];
  const targetGroups = new Set(targets.map(t => t.group));
  const targetPeriods = new Set(targets.map(t => t.period));
  const targetLetters = targets.map(t => t.symbol[0]);

  const candidates = pool.filter(
    e =>
      !targets.some(t => t.atomicNumber === e.atomicNumber) &&
      (targetGroups.has(e.group) || targetPeriods.has(e.period) || targetLetters.includes(e.symbol[0]))
  );
  decoys.push(...randomPick(candidates.length ? candidates : pool, count));
  return decoys.slice(0, count);
};

const AtomicPeriodicDragMatchGame: React.FC<GameProps> = ({ onFinish }) => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [targets, setTargets] = useState<ElementSeed[]>([]);
  const [cards, setCards] = useState<ElementCard[]>([]);
  const [locked, setLocked] = useState<Set<number>>(new Set());
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'good' | 'bad'; msg: string; fact?: string } | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const cellRects = useRef<Map<number, { x: number; y: number; width: number; height: number }>>(new Map());
  const startTimeRef = useRef(Date.now());
  const toastOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.().then(value => {
      if (value != null) setReduceMotion(value);
    });
  }, []);

  useEffect(() => {
    buildRound(0);
    startTimeRef.current = Date.now();
  }, []);

  const buildRound = (index: number) => {
    const pool = getRangePool(index);
    const pickTargets = randomPick(pool, 4);
    const decoys = createDecoys(pickTargets, pool, 2);
    const seedCards = randomPick([...pickTargets, ...decoys], 6);
    const nextCards: ElementCard[] = seedCards.map(seed => ({
      id: `card-${seed.atomicNumber}-${Math.random().toString(16).slice(2, 6)}`,
      element: seed,
      pan: new Animated.ValueXY(),
      isPlaced: false,
      ref: React.createRef<View>()
    }));
    setTargets(pickTargets);
    setLocked(new Set());
    setCards(nextCards);
  };

  const showToast = (type: 'good' | 'bad', msg: string, fact?: string) => {
    setFeedback({ type, msg, fact });
    toastOpacity.setValue(0);
    Animated.timing(toastOpacity, {
      toValue: 1,
      duration: reduceMotion ? 80 : 180,
      useNativeDriver: true
    }).start(() => {
      Animated.timing(toastOpacity, {
        toValue: 0,
        delay: 700,
        duration: reduceMotion ? 80 : 200,
        useNativeDriver: true
      }).start();
    });
  };

  const onCellLayout = (atomicNumber: number, rect: { x: number; y: number; width: number; height: number }) => {
    cellRects.current.set(atomicNumber, rect);
  };

  const onCardLayout = (card: ElementCard) => {
    if (card.ref.current && 'measureInWindow' in card.ref.current) {
      (card.ref.current as any).measureInWindow((x: number, y: number, width: number, height: number) => {
        setCards(prev => prev.map(c => (c.id === card.id ? { ...c, home: { x, y, width, height } } : c)));
      });
    }
  };

  const handleDrop = (card: ElementCard, moveX: number, moveY: number) => {
    const rectEntries = Array.from(cellRects.current.entries());
    const hit = rectEntries.find(([, rect]) => moveX >= rect.x && moveX <= rect.x + rect.width && moveY >= rect.y && moveY <= rect.y + rect.height);

    const targetSet = new Set(targets.map(t => t.atomicNumber));
    if (hit) {
      setAttempts(prev => prev + 1);
      const atomicNumber = hit[0];
      if (locked.has(atomicNumber) || !targetSet.has(atomicNumber)) {
        shake(card);
        setStreak(0);
        showToast('bad', 'Try again', `İpucu: ${card.element.symbol[0]}...`);
        return;
      }
      if (atomicNumber === card.element.atomicNumber) {
        const nextStreak = streak + 1;
        const earned = 10 + Math.max(0, (nextStreak - 1) * 2);
        setScore(prev => prev + earned);
        setCorrect(prev => prev + 1);
        setStreak(nextStreak);
        const fact = `${card.element.symbol}: Grup ${card.element.group}, Periyot ${card.element.period}`;
        showToast('good', `Harika! +${earned}`, fact);
        snapToCell(card, hit[1]);
        setLocked(prev => new Set(prev).add(atomicNumber));
        setCards(prev => prev.map(c => (c.id === card.id ? { ...c, isPlaced: true } : c)));

        const placedCount = targets.filter(t => locked.has(t.atomicNumber)).length + 1;
        if (placedCount === targets.length) {
          setTimeout(() => {
            if (roundIndex === TOTAL_ROUNDS - 1) {
              const durationMs = Date.now() - startTimeRef.current;
              const result: GameResult = {
                gameId: 'atomic-drag-match',
                correct: correct + 1,
                totalAttempts: attempts + 1,
                score: score + earned,
                durationMs,
                finishedAt: new Date().toISOString()
              };
              onFinish(result);
            } else {
              setRoundIndex(prev => prev + 1);
              buildRound(roundIndex + 1);
              setStreak(0);
            }
          }, reduceMotion ? 120 : 320);
        }
        return;
      }
    }

    shake(card);
    setStreak(0);
    showToast('bad', 'Try again', `İpucu: ${card.element.symbol[0]}...`);
  };

  const snapToCell = (card: ElementCard, rect: { x: number; y: number; width: number; height: number }) => {
    if (!card.home) return;
    const dx = rect.x + rect.width / 2 - (card.home.x + card.home.width / 2);
    const dy = rect.y + rect.height / 2 - (card.home.y + card.home.height / 2);
    Animated.spring(card.pan, {
      toValue: { x: dx, y: dy },
      useNativeDriver: true,
      speed: reduceMotion ? 40 : 14,
      bounciness: reduceMotion ? 0 : 12
    }).start();
  };

  const shake = (card: ElementCard) => {
    Animated.sequence([
      Animated.timing(card.pan, { toValue: { x: 12, y: 0 }, duration: reduceMotion ? 70 : 90, useNativeDriver: true }),
      Animated.timing(card.pan, { toValue: { x: -12, y: 0 }, duration: reduceMotion ? 70 : 90, useNativeDriver: true }),
      Animated.spring(card.pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true, speed: reduceMotion ? 40 : 12, bounciness: reduceMotion ? 0 : 8 })
    ]).start();
  };

  const createResponder = (card: ElementCard) =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => !card.isPlaced,
      onMoveShouldSetPanResponder: () => !card.isPlaced,
      onPanResponderMove: Animated.event([null, { dx: card.pan.x, dy: card.pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_evt, gesture) => {
        if (card.isPlaced) return;
        handleDrop(card, gesture.moveX, gesture.moveY);
      }
    });

  const renderCard = (card: ElementCard) => {
    const panStyle = { transform: card.pan.getTranslateTransform() };
    const responder = createResponder(card);
    return (
      <Animated.View
        key={card.id}
        ref={card.ref}
        onLayout={() => onCardLayout(card)}
        style={[styles.card, card.isPlaced && styles.cardPlaced, panStyle]}
        {...responder.panHandlers}
      >
        <View style={styles.cardBadge}>
          <Text style={styles.cardNumber}>{card.element.atomicNumber}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardSymbol}>{card.element.symbol}</Text>
          <Text style={styles.cardName}>{card.element.name}</Text>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.screen}>
      <Animated.View
        style={[
          styles.toast,
          feedback?.type === 'good' ? styles.toastGood : styles.toastBad,
          { opacity: toastOpacity }
        ]}
      >
        <Text style={styles.toastText}>{feedback?.msg}</Text>
        {feedback?.fact ? <Text style={styles.toastFact}>{feedback.fact}</Text> : null}
      </Animated.View>

      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>Skor</Text>
          <Text style={styles.headerValue}>{score}</Text>
        </View>
        <View>
          <Text style={styles.headerLabel}>Seri</Text>
          <Text style={styles.headerValue}>{streak}x</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerLabel}>Tur</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((roundIndex + 1) / TOTAL_ROUNDS) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{roundIndex + 1}/{TOTAL_ROUNDS}</Text>
        </View>
      </View>

      <View style={styles.tableContainer}>
        <PeriodicTableGrid
          elements={CHEMISTRY_ELEMENTS}
          highlightedAtomicNumbers={targets.map(t => t.atomicNumber).filter(n => !locked.has(n))}
          lockedCells={locked}
          onCellLayout={onCellLayout}
        />
      </View>

      <View style={styles.cardTray}>
        <Text style={styles.trayTitle}>Kartlar</Text>
        <ScrollView contentContainerStyle={styles.trayGrid}>
          {cards.map(renderCard)}
        </ScrollView>
      </View>
    </View>
  );
};

export default AtomicPeriodicDragMatchGame;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: THEME.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4
  },
  headerLabel: { color: THEME.colors.muted, fontWeight: '700' },
  headerValue: { color: THEME.colors.text, fontWeight: '900', fontSize: 18 },
  progressBar: {
    height: 8,
    backgroundColor: THEME.colors.cardAlt,
    borderRadius: 8,
    marginTop: 4,
    overflow: 'hidden'
  },
  progressFill: { height: '100%', backgroundColor: THEME.colors.primary },
  progressText: { color: THEME.colors.muted, fontSize: 12, marginTop: 2 },
  tableContainer: {
    flex: 1,
    paddingHorizontal: 8,
    paddingTop: 8
  },
  cardTray: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 6,
    backgroundColor: THEME.colors.surface,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)'
  },
  trayTitle: { color: THEME.colors.text, fontWeight: '800', marginBottom: 6 },
  trayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 12
  },
  card: {
    width: '31%',
    minWidth: 100,
    backgroundColor: THEME.colors.card,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    flexDirection: 'row',
    alignItems: 'center'
  },
  cardPlaced: { opacity: 0.45 },
  cardBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(125,211,252,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(125,211,252,0.5)'
  },
  cardNumber: { color: THEME.colors.primary, fontWeight: '800' },
  cardSymbol: { color: THEME.colors.text, fontWeight: '900', fontSize: 16 },
  cardName: { color: THEME.colors.muted },
  toast: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    zIndex: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 }
  },
  toastGood: { backgroundColor: '#15312a', borderWidth: 1, borderColor: '#22c55e' },
  toastBad: { backgroundColor: '#301b1f', borderWidth: 1, borderColor: '#ef4444' },
  toastText: { color: THEME.colors.text, fontWeight: '800' },
  toastFact: { color: THEME.colors.muted, marginTop: 4 }
});

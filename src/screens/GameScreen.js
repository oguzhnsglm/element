import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import THEME from '../theme';
import ELEMENTS from '../data/elements';
import COMPOUNDS from '../data/compounds';
import { formatFormula } from '../lib/chem';
import AnimatedButton from '../components/AnimatedButton';

const MAX_LIVES = 3;
const CHALLENGE_TYPES = ['ATOMIC', 'SYMBOL', 'FORMULA'];

function shuffle(array) {
  const clone = [...array];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function sampleDifferent(arr, count, exclude) {
  const pool = arr.filter(item => item !== exclude);
  return shuffle(pool).slice(0, count);
}

function createAtomicRound() {
  const element = pickRandom(ELEMENTS);
  const distractors = sampleDifferent(ELEMENTS, 2, element).map(el => el.nameTR);
  const options = shuffle([element.nameTR, ...distractors]).map(name => ({ label: name, value: name }));
  return {
    type: 'ATOMIC',
    badge: 'Atom',
    prompt: `Z = ${element.atomicNumber} olan elementi seç`,
    tip: 'Atom numarası proton sayısıdır.',
    options,
    correct: element.nameTR
  };
}

function createSymbolRound() {
  const element = pickRandom(ELEMENTS);
  const distractors = sampleDifferent(ELEMENTS, 2, element).map(el => el.symbol);
  const options = shuffle([element.symbol, ...distractors]).map(symbol => ({ label: symbol, value: symbol }));
  return {
    type: 'SYMBOL',
    badge: 'Sembol',
    prompt: `${element.nameTR} için doğru sembol hangisi?`,
    tip: 'Semboller büyük harfle başlar, ikinci harf varsa küçük yazılır.',
    options,
    correct: element.symbol
  };
}

function createFormulaRound() {
  const compound = pickRandom(COMPOUNDS);
  const distractors = sampleDifferent(COMPOUNDS, 2, compound).map(cp => cp.formula);
  const options = shuffle([compound.formula, ...distractors]).map(formula => ({
    label: formatFormula(formula),
    value: formula
  }));
  return {
    type: 'FORMULA',
    badge: 'Bileşik',
    prompt: `${compound.nameTR} bileşiğinin formülü?`,
    tip: 'İyon yüklerini dengeleyerek doğru formülü bul.',
    options,
    correct: compound.formula
  };
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function createRound() {
  const type = pickRandom(CHALLENGE_TYPES);
  if (type === 'ATOMIC') return createAtomicRound();
  if (type === 'SYMBOL') return createSymbolRound();
  return createFormulaRound();
}

const GameScreen = ({ onGoHome }) => {
  const [round, setRound] = useState(createRound);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [result, setResult] = useState(null);
  const glow = useRef(new Animated.Value(0)).current;

  const gameOver = lives <= 0;

  const triggerGlow = () => {
    glow.setValue(0);
    Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 400, useNativeDriver: true })
    ]).start();
  };

  const handlePick = value => {
    if (result?.locked || gameOver) return;
    const isCorrect = value === round.correct;
    setResult({ selected: value, isCorrect, locked: true });
    if (isCorrect) {
      triggerGlow();
      setScore(prev => prev + 150 + combo * 25);
      setCombo(prev => prev + 1);
    } else {
      setCombo(0);
      setLives(prev => Math.max(0, prev - 1));
    }
  };

  const nextRound = () => {
    setRound(createRound());
    setResult(null);
  };

  const resetGame = () => {
    setRound(createRound());
    setResult(null);
    setScore(0);
    setCombo(0);
    setLives(MAX_LIVES);
  };

  const renderLives = () => (
    <View style={styles.lives}>
      {Array.from({ length: MAX_LIVES }).map((_, index) => (
        <Text
          key={index}
          style={[styles.life, index < lives ? styles.lifeActive : styles.lifeLost]}
        >
          ⚛️
        </Text>
      ))}
    </View>
  );

  if (gameOver) {
    return (
      <View style={styles.container}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Simya Oyunu</Text>
          <Text style={styles.summaryScore}>{score}</Text>
          <Text style={styles.summaryHint}>Seriyi yeniden başlat ve rekor kır.</Text>
        </View>
        <AnimatedButton label="Tekrar Oyna" onPress={resetGame} />
        <AnimatedButton label="Ana ekrana dön" variant="outline" onPress={onGoHome} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.statusBar}>
        <View>
          <Text style={styles.statusLabel}>Skor</Text>
          <Text style={styles.statusValue}>{score}</Text>
        </View>
        <View>
          <Text style={styles.statusLabel}>Seri</Text>
          <Text style={styles.statusValue}>{combo}x</Text>
        </View>
        {renderLives()}
      </View>
      <View style={styles.roundCard}>
        <View style={styles.roundHeader}>
          <Text style={styles.badge}>{round.badge}</Text>
          <Text style={styles.tip}>{round.tip}</Text>
        </View>
        <Text style={styles.roundPrompt}>{round.prompt}</Text>
        <View style={styles.optionGrid}>
          {round.options.map(option => {
            const isSelected = result?.selected === option.value;
            const isCorrect = option.value === round.correct;
            const isWrong = result && isSelected && !result.isCorrect;
            return (
              <TouchableOpacity
                key={option.value}
                style={styles.optionWrapper}
                onPress={() => handlePick(option.value)}
                disabled={result?.locked}
              >
                <View
                  style={[
                    styles.optionCard,
                    isSelected && styles.optionSelected,
                    isCorrect && styles.optionCorrect,
                    isWrong && styles.optionWrong
                  ]}
                >
                  {isCorrect && <Animated.View style={[styles.optionGlow, { opacity: glow }]} />}
                  <Text style={styles.optionLabel}>{option.label}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
        <AnimatedButton
          label={result ? 'Yeni Görev' : 'Cevap seç'}
          variant={result ? 'accent' : 'outline'}
          disabled={!result}
          onPress={nextRound}
        />
      </View>
      <AnimatedButton label="Oyunu sıfırla" variant="outline" onPress={resetGame} />
      <AnimatedButton label="Ana ekrana dön" variant="outline" onPress={onGoHome} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: THEME.spacing(3)
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.spacing(2)
  },
  statusLabel: {
    color: THEME.colors.muted,
    fontSize: THEME.fontSizes.small
  },
  statusValue: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700',
    color: THEME.colors.text
  },
  lives: {
    flexDirection: 'row'
  },
  life: {
    fontSize: 20,
    marginLeft: THEME.spacing(0.5)
  },
  lifeActive: {
    color: THEME.colors.neon
  },
  lifeLost: {
    color: THEME.colors.border
  },
  roundCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius,
    padding: THEME.spacing(3),
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: THEME.spacing(2),
    shadowColor: THEME.shadow.color,
    shadowOpacity: 0.08,
    shadowRadius: THEME.shadow.radius,
    shadowOffset: THEME.shadow.offset,
    elevation: 4
  },
  roundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.spacing(1)
  },
  badge: {
    backgroundColor: THEME.colors.cardAlt,
    color: THEME.colors.primary,
    paddingHorizontal: THEME.spacing(1.5),
    paddingVertical: THEME.spacing(0.5),
    borderRadius: 999,
    fontWeight: '700'
  },
  tip: {
    fontSize: THEME.fontSizes.small,
    color: THEME.colors.muted,
    flex: 1,
    textAlign: 'right',
    marginLeft: THEME.spacing(1)
  },
  roundPrompt: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700',
    color: THEME.colors.text,
    marginBottom: THEME.spacing(2)
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing(2)
  },
  optionWrapper: {
    width: '48%',
    marginBottom: THEME.spacing(1.5)
  },
  optionCard: {
    borderWidth: 2,
    borderColor: THEME.colors.cardAlt,
    borderRadius: THEME.radius,
    paddingVertical: THEME.spacing(2),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  optionSelected: {
    borderColor: THEME.colors.primary
  },
  optionCorrect: {
    borderColor: THEME.colors.neon
  },
  optionWrong: {
    borderColor: THEME.colors.danger
  },
  optionGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: THEME.colors.neon,
    opacity: 0.4
  },
  optionLabel: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700',
    color: THEME.colors.text
  },
  summaryCard: {
    backgroundColor: THEME.colors.card,
    padding: THEME.spacing(4),
    borderRadius: THEME.radius,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: THEME.spacing(2)
  },
  summaryLabel: {
    color: THEME.colors.muted,
    fontSize: THEME.fontSizes.subtitle
  },
  summaryScore: {
    fontSize: 64,
    fontWeight: '800',
    color: THEME.colors.primary
  },
  summaryHint: {
    marginTop: THEME.spacing(1),
    color: THEME.colors.muted
  }
});

export default GameScreen;

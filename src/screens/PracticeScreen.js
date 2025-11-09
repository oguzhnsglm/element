import React, { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import THEME from '../theme';
import COMPOUNDS from '../data/compounds';
import { formatFormula, compareAnswers } from '../lib/chem';
import AnimatedButton from '../components/AnimatedButton';

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

const PracticeScreen = ({ onGoHome }) => {
  const [formulaCard, setFormulaCard] = useState(() => pickRandom(COMPOUNDS));
  const [nameCard, setNameCard] = useState(() => pickRandom(COMPOUNDS));
  const [formulaInput, setFormulaInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [formulaResult, setFormulaResult] = useState(null);
  const [nameResult, setNameResult] = useState(null);

  const formulaAnim = useRef(new Animated.Value(1)).current;
  const nameAnim = useRef(new Animated.Value(1)).current;

  const animateCard = anim => {
    anim.setValue(0.92);
    Animated.spring(anim, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true
    }).start();
  };

  const refreshFormulaCard = () => {
    setFormulaCard(pickRandom(COMPOUNDS));
    setFormulaInput('');
    setFormulaResult(null);
    animateCard(formulaAnim);
  };

  const refreshNameCard = () => {
    setNameCard(pickRandom(COMPOUNDS));
    setNameInput('');
    setNameResult(null);
    animateCard(nameAnim);
  };

  const validateFormulaCard = text => {
    setFormulaInput(text);
    setFormulaResult({
      isCorrect: compareAnswers(formulaCard.nameTR, text, 'text'),
      correct: formulaCard.nameTR
    });
  };

  const validateNameCard = text => {
    setNameInput(text);
    setNameResult({
      isCorrect: compareAnswers(nameCard.formula, text, 'formula'),
      correct: formatFormula(nameCard.formula)
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Anlık Alıştırmalar</Text>
        <View style={styles.chip}><Text style={styles.chipText}>Sınırsız tekrar</Text></View>
      </View>
      <Text style={styles.hint}>Cevabı yazdığın anda kontrol edilir. Yenile ile yeni örnek al.</Text>

      <Animated.View style={[styles.card, { transform: [{ scale: formulaAnim }] }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Formül → İsim</Text>
          <TouchableOpacity onPress={refreshFormulaCard}>
            <Text style={styles.refresh}>Yeni</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.prompt}>{formatFormula(formulaCard.formula)}</Text>
        <TextInput
          style={styles.input}
          placeholder="Türkçe adı yaz"
          placeholderTextColor={THEME.colors.muted}
          value={formulaInput}
          onChangeText={validateFormulaCard}
        />
        {formulaResult && (
          <Text style={[styles.feedback, formulaResult.isCorrect ? styles.correct : styles.incorrect]}>
            {formulaResult.isCorrect ? 'Doğru!' : `Doğru cevap: ${formulaResult.correct}`}
          </Text>
        )}
      </Animated.View>

      <Animated.View style={[styles.card, { transform: [{ scale: nameAnim }] }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>İsim → Formül</Text>
          <TouchableOpacity onPress={refreshNameCard}>
            <Text style={styles.refresh}>Yeni</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.prompt}>{nameCard.nameTR}</Text>
        <TextInput
          style={styles.input}
          placeholder="Kimyasal formül"
          placeholderTextColor={THEME.colors.muted}
          autoCapitalize="characters"
          value={nameInput}
          onChangeText={validateNameCard}
        />
        {nameResult && (
          <Text style={[styles.feedback, nameResult.isCorrect ? styles.correct : styles.incorrect]}>
            {nameResult.isCorrect ? 'Doğru!' : `Doğru formül: ${nameResult.correct}`}
          </Text>
        )}
      </Animated.View>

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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: THEME.fontSizes.title,
    fontWeight: '800',
    color: THEME.colors.text
  },
  chip: {
    backgroundColor: THEME.colors.cardAlt,
    paddingHorizontal: THEME.spacing(1.5),
    paddingVertical: THEME.spacing(0.75),
    borderRadius: 999
  },
  chipText: {
    color: THEME.colors.primary,
    fontWeight: '600'
  },
  hint: {
    marginTop: THEME.spacing(1),
    marginBottom: THEME.spacing(2),
    color: THEME.colors.muted
  },
  card: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius,
    padding: THEME.spacing(3),
    borderWidth: 1,
    borderColor: THEME.colors.border,
    shadowColor: THEME.shadow.color,
    shadowOpacity: 0.08,
    shadowRadius: THEME.shadow.radius,
    shadowOffset: THEME.shadow.offset,
    elevation: 4,
    marginBottom: THEME.spacing(2)
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.spacing(1)
  },
  cardTitle: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700',
    color: THEME.colors.text
  },
  refresh: {
    color: THEME.colors.primary,
    fontWeight: '700'
  },
  prompt: {
    fontSize: THEME.fontSizes.subtitle,
    marginBottom: THEME.spacing(1),
    color: THEME.colors.primaryDark
  },
  input: {
    borderWidth: 2,
    borderColor: THEME.colors.cardAlt,
    borderRadius: THEME.radius,
    padding: THEME.spacing(1.5),
    fontSize: THEME.fontSizes.body,
    marginBottom: THEME.spacing(1)
  },
  feedback: {
    fontWeight: '700'
  },
  correct: {
    color: THEME.colors.success
  },
  incorrect: {
    color: THEME.colors.danger
  }
});

export default PracticeScreen;

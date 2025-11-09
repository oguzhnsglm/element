import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Animated } from 'react-native';
import THEME from '../theme';
import ELEMENTS from '../data/elements';
import COMPOUNDS from '../data/compounds';
import { formatFormula, compareAnswers } from '../lib/chem';
import AnimatedButton from '../components/AnimatedButton';

const QUESTION_COUNT = 10;
const QUESTION_TYPES = ['FORMULA_TO_NAME', 'NAME_TO_FORMULA', 'SYMBOL_TO_NAME'];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function createQuestion() {
  const type = pickRandom(QUESTION_TYPES);
  if (type === 'FORMULA_TO_NAME') {
    const compound = pickRandom(COMPOUNDS);
    return {
      type,
      prompt: `${formatFormula(compound.formula)} bileşiğinin adı nedir?`,
      answer: compound.nameTR,
      answerType: 'text',
      correctLabel: compound.nameTR,
      rule: 'Metal + ametal → "-ür/-at" ekiyle adlandırılır.'
    };
  }
  if (type === 'NAME_TO_FORMULA') {
    const compound = pickRandom(COMPOUNDS);
    return {
      type,
      prompt: `${compound.nameTR} bileşiğinin formülü nedir?`,
      answer: compound.formula,
      answerType: 'formula',
      correctLabel: formatFormula(compound.formula),
      rule: 'İyon yüklerini eşitleyerek formülü yaz.'
    };
  }
  const element = pickRandom(ELEMENTS);
  return {
    type: 'SYMBOL_TO_NAME',
    prompt: `${element.symbol} sembolünün Türkçe adı nedir?`,
    answer: element.nameTR,
    answerType: 'text',
    correctLabel: element.nameTR,
    rule: 'Element isimleri büyük harfle başlar.'
  };
}

function generateQuestionSet() {
  return Array.from({ length: QUESTION_COUNT }, () => createQuestion());
}

const QuizScreen = ({ onGoHome }) => {
  const [questions, setQuestions] = useState(generateQuestionSet);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(1)).current;

  const currentQuestion = questions[currentIndex];
  const quizFinished = currentIndex >= questions.length;
  const progressValue = quizFinished ? 1 : currentIndex / questions.length;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progressValue,
      duration: 400,
      useNativeDriver: false
    }).start();
  }, [progressValue, progressAnim]);

  useEffect(() => {
    cardAnim.setValue(0.94);
    Animated.spring(cardAnim, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true
    }).start();
  }, [currentIndex, cardAnim]);

  const handleCheck = () => {
    if (!currentQuestion) return;
    const isCorrect = compareAnswers(currentQuestion.answer, input, currentQuestion.answerType);
    setFeedback({
      isCorrect,
      correctLabel: currentQuestion.correctLabel,
      rule: currentQuestion.rule
    });
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (!feedback) return;
    setCurrentIndex(prev => prev + 1);
    setInput('');
    setFeedback(null);
  };

  const resetQuiz = () => {
    setQuestions(generateQuestionSet());
    setCurrentIndex(0);
    setInput('');
    setFeedback(null);
    setScore(0);
    progressAnim.setValue(0);
  };

  if (quizFinished) {
    return (
      <View style={styles.container}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Skor</Text>
          <Text style={styles.summaryScore}>{score}</Text>
          <Text style={styles.summaryTotal}>/{questions.length}</Text>
          <Text style={styles.summaryHint}>Yeni set için "Tekrar Dene".</Text>
        </View>
        <AnimatedButton label="Tekrar Dene" onPress={resetQuiz} />
        <AnimatedButton label="Ana Ekrana Dön" variant="outline" onPress={onGoHome} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.chip}>
          <View style={styles.dot} />
          <Text style={styles.chipText}>Test Modu</Text>
        </View>
        <Text style={styles.progressLabel}>Skor: {score}</Text>
      </View>
      <View style={styles.progressBar}>
        <Animated.View
          style={[
            styles.progressFill,
            { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }
          ]}
        />
      </View>
      <Animated.View style={[styles.card, { transform: [{ scale: cardAnim }] }] }>
        <Text style={styles.prompt}>{currentQuestion.prompt}</Text>
        <TextInput
          style={styles.input}
          value={input}
          placeholder="Cevabını yaz"
          placeholderTextColor={THEME.colors.muted}
          onChangeText={setInput}
          autoCapitalize="none"
        />
        <AnimatedButton label="Kontrol Et" onPress={handleCheck} />
        {feedback && (
          <View style={[styles.feedback, feedback.isCorrect ? styles.correct : styles.incorrect]}>
            <Text style={styles.feedbackText}>{feedback.isCorrect ? 'Harika!' : 'Yanlış cevap'}</Text>
            {!feedback.isCorrect && <Text style={styles.feedbackDetail}>Doğru: {feedback.correctLabel}</Text>}
            <Text style={styles.feedbackRule}>{feedback.rule}</Text>
          </View>
        )}
        <AnimatedButton
          label="Sonraki Soru"
          variant="outline"
          disabled={!feedback}
          onPress={handleNext}
        />
      </Animated.View>
      <AnimatedButton
        label="Ana ekrana dön"
        variant="outline"
        onPress={onGoHome}
        style={styles.ghostButton}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: THEME.spacing(3)
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.spacing(1)
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.cardAlt,
    paddingHorizontal: THEME.spacing(1.5),
    paddingVertical: THEME.spacing(0.5),
    borderRadius: 999
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.colors.primary,
    marginRight: THEME.spacing(0.5)
  },
  chipText: {
    fontSize: THEME.fontSizes.small,
    fontWeight: '600',
    color: THEME.colors.primary
  },
  progressLabel: {
    fontWeight: '700',
    color: THEME.colors.muted
  },
  progressBar: {
    height: 8,
    backgroundColor: THEME.colors.cardAlt,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: THEME.spacing(2)
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.colors.primary
  },
  card: {
    flex: 1,
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius,
    padding: THEME.spacing(3),
    borderWidth: 1,
    borderColor: THEME.colors.border,
    shadowColor: THEME.shadow.color,
    shadowOpacity: THEME.shadow.opacity,
    shadowRadius: THEME.shadow.radius,
    shadowOffset: THEME.shadow.offset,
    elevation: 5
  },
  prompt: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700',
    color: THEME.colors.text,
    marginBottom: THEME.spacing(2)
  },
  input: {
    borderWidth: 2,
    borderColor: THEME.colors.cardAlt,
    borderRadius: THEME.radius,
    padding: THEME.spacing(1.5),
    fontSize: THEME.fontSizes.body,
    marginBottom: THEME.spacing(2)
  },
  feedback: {
    borderRadius: THEME.radius,
    padding: THEME.spacing(2),
    marginBottom: THEME.spacing(1)
  },
  correct: {
    backgroundColor: '#d7f8eb'
  },
  incorrect: {
    backgroundColor: '#ffe1e6'
  },
  feedbackText: {
    fontWeight: '700',
    marginBottom: THEME.spacing(0.5)
  },
  feedbackDetail: {
    marginBottom: THEME.spacing(0.5)
  },
  feedbackRule: {
    color: THEME.colors.muted,
    fontSize: THEME.fontSizes.small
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
    fontSize: THEME.fontSizes.subtitle,
    color: THEME.colors.muted
  },
  summaryScore: {
    fontSize: 64,
    fontWeight: '800',
    color: THEME.colors.primary
  },
  summaryTotal: {
    fontSize: THEME.fontSizes.subtitle,
    color: THEME.colors.text
  },
  summaryHint: {
    marginTop: THEME.spacing(1),
    color: THEME.colors.muted
  },
  ghostButton: {
    marginTop: THEME.spacing(3)
  }
});

export default QuizScreen;

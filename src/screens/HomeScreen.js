import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableWithoutFeedback, StyleSheet, Animated } from 'react-native';
import THEME from '../theme';

const BUTTONS = [
  { label: 'Hızlı Test', target: 'QUIZ', description: '10 soruluk karışık sınav', badge: 'Süreli' },
  { label: 'Alıştırma', target: 'PRACTICE', description: 'Formül ↔ İsim antrenmanı', badge: 'Serbest' },
  { label: 'Kaynakça', target: 'REFERENCE', description: 'Element ve bileşik rehberi', badge: 'Sözlük' },
  { label: 'Simya Oyunu', target: 'GAME', description: 'Görevleri tamamla, puan topla', badge: 'Oyun' }
];

const HomeScreen = ({ onNavigate }) => {
  const heroAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const pressAnims = useRef(BUTTONS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(heroAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      }),
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true
      })
    ]).start();
  }, [heroAnim, cardAnim]);

  const handlePressIn = index => {
    Animated.spring(pressAnims[index], {
      toValue: 1,
      useNativeDriver: true
    }).start();
  };

  const handlePressOut = index => {
    Animated.spring(pressAnims[index], {
      toValue: 0,
      useNativeDriver: true
    }).start();
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.hero,
          {
            opacity: heroAnim,
            transform: [
              {
                translateY: heroAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] })
              }
            ]
          }
        ]}
      >
        <Text style={styles.tag}>Yeni!</Text>
        <Text style={styles.title}>Kimya Öğren</Text>
        <Text style={styles.subtitle}>Formül, sembol ve isim arasında ışık hızında geçiş yap.</Text>
      </Animated.View>
      {BUTTONS.map((button, index) => {
        const pressValue = pressAnims[index];
        const scale = pressValue.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] });
        const glowOpacity = pressValue.interpolate({ inputRange: [0, 1], outputRange: [0, 0.4] });
        return (
          <TouchableWithoutFeedback
            key={button.target}
            onPressIn={() => handlePressIn(index)}
            onPressOut={() => handlePressOut(index)}
            onPress={() => onNavigate(button.target)}
          >
            <Animated.View
              style={[
                styles.card,
                {
                  opacity: cardAnim,
                  transform: [
                    {
                      translateY: cardAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20 * (index + 1) * 0.12, 0]
                      })
                    },
                    { scale }
                  ]
                }
              ]}
            >
              <Animated.View style={[styles.cardGlow, { opacity: glowOpacity }]} />
              <View style={styles.cardContent}>
                <View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{button.badge}</Text>
                  </View>
                  <Text style={styles.buttonTitle}>{button.label}</Text>
                  <Text style={styles.buttonText}>{button.description}</Text>
                </View>
                <Text style={styles.chevron}>{'>'}</Text>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: THEME.spacing(3)
  },
  hero: {
    backgroundColor: THEME.colors.primary,
    padding: THEME.spacing(4),
    borderRadius: THEME.radius,
    marginBottom: THEME.spacing(3),
    shadowColor: THEME.shadow.color,
    shadowOffset: THEME.shadow.offset,
    shadowOpacity: THEME.shadow.opacity,
    shadowRadius: THEME.shadow.radius,
    elevation: 6
  },
  tag: {
    color: THEME.colors.accent,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: THEME.spacing(1)
  },
  title: {
    fontSize: THEME.fontSizes.display,
    fontWeight: '800',
    color: THEME.colors.textLight,
    marginBottom: THEME.spacing(1)
  },
  subtitle: {
    fontSize: THEME.fontSizes.body,
    color: '#dfe7ff'
  },
  card: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius,
    marginBottom: THEME.spacing(2),
    borderWidth: 1,
    borderColor: THEME.colors.border,
    shadowColor: THEME.shadow.color,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    overflow: 'hidden'
  },
  cardGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: THEME.colors.neon,
    opacity: 0
  },
  cardContent: {
    padding: THEME.spacing(3),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: THEME.colors.accentSoft,
    paddingHorizontal: THEME.spacing(1.5),
    paddingVertical: THEME.spacing(0.5),
    borderRadius: 999
  },
  badgeText: {
    fontSize: THEME.fontSizes.small,
    fontWeight: '600',
    color: THEME.colors.accent
  },
  buttonTitle: {
    fontSize: THEME.fontSizes.title,
    fontWeight: '700',
    color: THEME.colors.text,
    marginTop: THEME.spacing(1)
  },
  buttonText: {
    fontSize: THEME.fontSizes.body,
    color: THEME.colors.muted,
    marginTop: THEME.spacing(0.5)
  },
  chevron: {
    fontSize: 30,
    color: THEME.colors.primary,
    fontWeight: '600'
  }
});

export default HomeScreen;

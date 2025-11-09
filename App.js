import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, StatusBar, Animated } from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import QuizScreen from './src/screens/QuizScreen';
import PracticeScreen from './src/screens/PracticeScreen';
import ReferenceScreen from './src/screens/ReferenceScreen';
import GameScreen from './src/screens/GameScreen';
import ChemBackground from './src/components/ChemBackground';
import THEME from './src/theme';

const SCREENS = {
  HOME: HomeScreen,
  QUIZ: QuizScreen,
  PRACTICE: PracticeScreen,
  REFERENCE: ReferenceScreen,
  GAME: GameScreen
};

const SCREEN_NAMES = {
  HOME: 'Ana ekran',
  QUIZ: 'Hızlı Test',
  PRACTICE: 'Alıştırma',
  REFERENCE: 'Kaynakça',
  GAME: 'Simya Oyunu'
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('HOME');
  const ScreenComponent = SCREENS[currentScreen] || HomeScreen;
  const transition = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    transition.setValue(0.85);
    Animated.spring(transition, {
      toValue: 1,
      useNativeDriver: true,
      friction: 7,
      tension: 80
    }).start();
  }, [currentScreen, transition]);

  const goHome = () => setCurrentScreen('HOME');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <Animated.View style={[styles.header, { transform: [{ scale: transition }] }]}>
        <View>
          <Text style={styles.headerEyebrow}>Kimya Öğren</Text>
          <Text style={styles.headerTitle}>{SCREEN_NAMES[currentScreen]}</Text>
        </View>
        {currentScreen !== 'HOME' && (
          <TouchableOpacity style={styles.headerButton} onPress={goHome}>
            <Text style={styles.headerButtonText}>Ana ekran</Text>
          </TouchableOpacity>
        )}
      </Animated.View>
      <View style={styles.body}>
        <ChemBackground>
          {currentScreen === 'HOME' ? (
            <ScreenComponent onNavigate={setCurrentScreen} />
          ) : (
            <ScreenComponent onGoHome={goHome} />
          )}
        </ChemBackground>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.background
  },
  header: {
    margin: THEME.spacing(2),
    padding: THEME.spacing(2.5),
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: THEME.shadow.color,
    shadowOffset: THEME.shadow.offset,
    shadowOpacity: 0.08,
    shadowRadius: THEME.shadow.radius,
    elevation: 5
  },
  headerEyebrow: {
    color: THEME.colors.muted,
    fontSize: THEME.fontSizes.small,
    letterSpacing: 1
  },
  headerTitle: {
    fontSize: THEME.fontSizes.title,
    fontWeight: '800',
    color: THEME.colors.text
  },
  headerButton: {
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: THEME.spacing(2),
    paddingVertical: THEME.spacing(1),
    borderRadius: 999
  },
  headerButtonText: {
    color: THEME.colors.textLight,
    fontWeight: '700'
  },
  body: {
    flex: 1
  }
});

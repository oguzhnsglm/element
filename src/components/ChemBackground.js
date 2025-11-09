import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import THEME from '../theme';

const ChemBackground = ({ children }) => {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 6000,
          useNativeDriver: true
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 6000,
          useNativeDriver: true
        })
      ])
    ).start();
  }, [float]);

  const translateOne = float.interpolate({ inputRange: [0, 1], outputRange: [0, -15] });
  const translateTwo = float.interpolate({ inputRange: [0, 1], outputRange: [10, -5] });

  return (
    <View style={styles.wrapper}>
      <View style={styles.gradient} />
      <Animated.View pointerEvents="none" style={[styles.bubbleLarge, { transform: [{ translateY: translateOne }] }]} />
      <Animated.View pointerEvents="none" style={[styles.bubbleSmall, { transform: [{ translateY: translateTwo }] }]} />
      <View pointerEvents="none" style={styles.moleculeCluster}>
        <View style={styles.atomCore} />
        <View style={styles.atomNode} />
        <View style={[styles.atomNode, styles.atomNodeOffset]} />
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: THEME.colors.background
  },
  bubbleLarge: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: THEME.colors.cardAlt,
    opacity: 0.7,
    top: -60,
    right: -80
  },
  bubbleSmall: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: THEME.colors.accentSoft,
    opacity: 0.4,
    bottom: -40,
    left: -40
  },
  moleculeCluster: {
    position: 'absolute',
    top: 120,
    left: 20,
    width: 80,
    height: 80
  },
  atomCore: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.colors.plasma,
    opacity: 0.35,
    top: 24,
    left: 24
  },
  atomNode: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: THEME.colors.primary,
    opacity: 0.4,
    top: 0,
    left: 0
  },
  atomNodeOffset: {
    top: 50,
    left: 50
  },
  content: {
    flex: 1
  }
});

export default ChemBackground;

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native';
import THEME from '../theme';

const AnimatedButton = ({
  label,
  subLabel,
  onPress,
  variant = 'primary',
  disabled = false,
  fullWidth = true,
  style
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true
        })
      ])
    ).start();
  }, [glow]);

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true
    }).start();
  };

  const handlePress = () => {
    if (disabled) return;
    onPress?.();
  };

  const isOutline = variant === 'outline';
  const isAccent = variant === 'accent';

  const containerStyles = [
    styles.button,
    fullWidth && { alignSelf: 'stretch' },
    isOutline && styles.outline,
    isAccent && styles.accent,
    disabled && styles.disabled,
    style
  ];

  const textColor = isOutline ? THEME.colors.primary : THEME.colors.textLight;

  return (
    <TouchableWithoutFeedback onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={handlePress}>
      <Animated.View style={[containerStyles, { transform: [{ scale }] }] }>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glow,
            {
              opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.45] })
            }
          ]}
        />
        <View style={styles.textWrapper}>
          <Text style={[styles.label, { color: textColor }]}>{label}</Text>
          {subLabel ? <Text style={[styles.subLabel, { color: textColor }]}>{subLabel}</Text> : null}
        </View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.radius,
    paddingVertical: THEME.spacing(1.5),
    paddingHorizontal: THEME.spacing(2),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginVertical: THEME.spacing(0.5),
    shadowColor: THEME.colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: THEME.colors.primary,
    shadowOpacity: 0
  },
  accent: {
    backgroundColor: THEME.colors.accent,
    shadowColor: THEME.colors.accent
  },
  disabled: {
    opacity: 0.5
  },
  glow: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    left: -10,
    right: -10,
    backgroundColor: '#ffffff33'
  },
  textWrapper: {
    alignItems: 'center'
  },
  label: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700'
  },
  subLabel: {
    fontSize: THEME.fontSizes.small,
    marginTop: 2
  }
});

export default AnimatedButton;

import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import THEME from '../../../theme';

interface PedalsProps {
  onGasDown: () => void;
  onGasUp: () => void;
  onBrakeDown: () => void;
  onBrakeUp: () => void;
}

const Pedals: React.FC<PedalsProps> = ({ onGasDown, onGasUp, onBrakeDown, onBrakeUp }) => {
  const gasAnim = useRef(new Animated.Value(0)).current;
  const brakeAnim = useRef(new Animated.Value(0)).current;

  const pressIn = (anim: Animated.Value) => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 5 }).start();
  };

  const pressOut = (anim: Animated.Value) => {
    Animated.spring(anim, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 4 }).start();
  };

  const gasStyle = {
    transform: [
      {
        scale: gasAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] })
      }
    ],
    shadowOpacity: gasAnim.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.3] })
  };

  const brakeStyle = {
    transform: [
      {
        scale: brakeAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] })
      }
    ],
    shadowOpacity: brakeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.3] })
  };

  useEffect(() => () => {
    gasAnim.setValue(0);
    brakeAnim.setValue(0);
  }, [gasAnim, brakeAnim]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.pedal, styles.brake, brakeStyle]}>
        <Pressable
          style={styles.pressable}
          onPressIn={() => {
            pressIn(brakeAnim);
            onBrakeDown();
          }}
          onPressOut={() => {
            pressOut(brakeAnim);
            onBrakeUp();
          }}
        >
          <View style={styles.iconRow}>
            <Text style={styles.icon}>🛑</Text>
          </View>
          <Text style={styles.label}>FREN</Text>
        </Pressable>
      </Animated.View>

      <Animated.View style={[styles.pedal, styles.gas, gasStyle]}>
        <Pressable
          style={styles.pressable}
          onPressIn={() => {
            pressIn(gasAnim);
            onGasDown();
          }}
          onPressOut={() => {
            pressOut(gasAnim);
            onGasUp();
          }}
        >
          <View style={styles.iconRow}>
            <Text style={styles.icon}>🚀</Text>
          </View>
          <Text style={styles.label}>GAZ</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
};

export default Pedals;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    marginTop: 12
  },
  pedal: {
    flex: 1,
    height: 96,
    borderRadius: 18,
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    overflow: 'hidden'
  },
  pressable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14
  },
  brake: {
    backgroundColor: '#2a1b22',
    borderWidth: 1,
    borderColor: '#f472b6'
  },
  gas: {
    backgroundColor: '#102a23',
    borderWidth: 1,
    borderColor: '#34d399'
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },
  icon: {
    fontSize: 22,
    color: THEME.colors.textLight
  },
  label: {
    color: THEME.colors.textLight,
    fontWeight: '900',
    letterSpacing: 1,
    fontSize: 16
  }
});

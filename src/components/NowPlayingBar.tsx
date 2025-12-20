import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import THEME from '../theme';

interface NowPlayingBarProps {
  title: string;
  artist: string;
  onPrev?: () => void;
  onNext?: () => void;
}

const NowPlayingBar: React.FC<NowPlayingBarProps> = ({ title, artist, onPrev, onNext }) => (
  <View style={styles.container}>
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.artist}>{artist}</Text>
    </View>
    <View style={styles.controls}>
      <Pressable style={styles.btn} onPress={onPrev}>
        <Text style={styles.btnText}>⏮</Text>
      </Pressable>
      <Pressable style={[styles.btn, styles.play]}>
        <Text style={[styles.btnText, styles.playText]}>▶</Text>
      </Pressable>
      <Pressable style={styles.btn} onPress={onNext}>
        <Text style={styles.btnText}>⏭</Text>
      </Pressable>
    </View>
  </View>
);

export default NowPlayingBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(19, 25, 34, 0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)'
  },
  title: {
    color: THEME.colors.textLight,
    fontWeight: '800'
  },
  artist: {
    color: THEME.colors.muted
  },
  controls: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center'
  },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnText: {
    color: THEME.colors.textLight,
    fontWeight: '700'
  },
  play: {
    backgroundColor: THEME.colors.primary,
    borderColor: 'transparent'
  },
  playText: {
    color: '#0b1220'
  }
});

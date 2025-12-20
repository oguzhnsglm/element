import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import SidebarNav from '../components/SidebarNav';
import NowPlayingBar from '../components/NowPlayingBar';
import type { RootStackParamList } from '../navigation/types';
import type { Subject } from '../games/types';
import THEME from '../theme';
import { games, getGamesBySubject } from '../games/registry';

const SUBJECTS: { subject: Subject; title: string; tag: string; color: string }[] = [
  { subject: 'chemistry', title: 'Kimya', tag: '🧪 Reaksiyonlar', color: '#8b5cf6' },
  { subject: 'physics', title: 'Fizik', tag: '⚡ Hareket', color: '#22c55e' },
  { subject: 'math', title: 'Matematik', tag: '📐 Mantık', color: '#f59e0b' }
];

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [activeNav, setActiveNav] = useState('home');

  const featured = games[0];
  const chemistryGames = useMemo(() => getGamesBySubject('chemistry'), []);
  const physicsGames = useMemo(() => getGamesBySubject('physics'), []);
  const mathGames = useMemo(() => getGamesBySubject('math'), []);

  const openSubject = (subject: Subject) => {
    setActiveNav(subject);
    navigation.navigate('SubjectHub', { subject });
  };

  const openGame = (id: string) => navigation.navigate('GameRunner', { gameId: id });

  return (
    <View style={styles.screen}>
      <View style={styles.backgroundGrid}>
        {Array.from({ length: 14 }).map((_, i) => (
          <View key={i} style={styles.bgSquare} />
        ))}
      </View>
      <View style={styles.topBar}>
        <Text style={styles.logo}>STEM Play</Text>
        <View style={styles.search}>
          <TextInput placeholder="Ne oynamak istiyorsun?" placeholderTextColor="#6b7280" style={styles.searchInput} />
        </View>
        <View style={styles.topActions}>
          <Pressable style={styles.iconBtn}><Text style={styles.iconTxt}>🔔</Text></Pressable>
          <Pressable style={styles.iconBtn}><Text style={styles.iconTxt}>👤</Text></Pressable>
        </View>
      </View>

      <View style={styles.mainRow}>
        <SidebarNav
          active={activeNav}
          onSelect={id => {
            setActiveNav(id);
            if (id === 'home') return;
            if (id === 'progress') navigation.navigate('Tabs', { screen: 'Progress' } as any);
            else if (id === 'settings') navigation.navigate('Tabs', { screen: 'Settings' } as any);
            else navigation.navigate('SubjectHub', { subject: id as Subject });
          }}
        />

        <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 120 }}>
          <View style={styles.hero}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>Haftanın Oyunu</Text>
              <Text style={styles.heroTitle}>{featured?.title}</Text>
              <Text style={styles.heroDesc}>{featured?.description}</Text>
              <View style={styles.heroTags}>
                <Text style={styles.heroTag}>🎯 Streak bonus</Text>
                <Text style={styles.heroTag}>⏱️ {featured?.estimatedMinutes} dk</Text>
              </View>
              <Pressable style={styles.playBtn} onPress={() => openGame(featured.id)}>
                <Text style={styles.playBtnText}>Hemen Oyna</Text>
              </Pressable>
            </View>
            <View style={styles.heroArt} />
          </View>

          <Text style={styles.sectionTitle}>Dersler</Text>
          <View style={styles.subjectRow}>
            {SUBJECTS.map(item => (
              <Pressable key={item.subject} style={[styles.subjectCard, { borderColor: item.color }]} onPress={() => openSubject(item.subject)}>
                <Text style={styles.subjectIcon}>{item.tag.split(' ')[0]}</Text>
                <Text style={styles.subjectTitle}>{item.title}</Text>
                <Text style={styles.subjectTag}>{item.tag}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Kimya Sevilenler</Text>
          <View style={styles.grid}>
            {chemistryGames.map(game => (
              <Pressable key={game.id} style={styles.gameCard} onPress={() => openGame(game.id)}>
                <View style={styles.gameBadge}><Text style={styles.gameBadgeText}>Kimya</Text></View>
                <Text style={styles.gameTitle}>{game.title}</Text>
                <Text style={styles.gameDesc}>{game.description}</Text>
                <Text style={styles.gameMeta}>Lvl {game.difficulty} · ~{game.estimatedMinutes} dk</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Fizik & Matematik</Text>
          <View style={styles.grid}>
            {[...physicsGames, ...mathGames].map(game => (
              <Pressable key={game.id} style={styles.gameCard} onPress={() => openGame(game.id)}>
                <View style={styles.gameBadge}><Text style={styles.gameBadgeText}>{game.subject === 'physics' ? 'Fizik' : 'Mat'}</Text></View>
                <Text style={styles.gameTitle}>{game.title}</Text>
                <Text style={styles.gameDesc}>{game.description}</Text>
                <Text style={styles.gameMeta}>Lvl {game.difficulty} · ~{game.estimatedMinutes} dk</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <NowPlayingBar title="Atomic Drag Match" artist="STEM Beats" />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: THEME.colors.background
  },
  backgroundGrid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    flexWrap: 'wrap',
    opacity: 0.12,
    paddingTop: 24,
    paddingHorizontal: 8
  },
  bgSquare: {
    width: '20%',
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: '#1f2937',
    borderRadius: 12,
    margin: 4
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 12
  },
  logo: {
    color: THEME.colors.textLight,
    fontSize: 20,
    fontWeight: '800'
  },
  search: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  searchInput: {
    height: 42,
    color: THEME.colors.textLight
  },
  topActions: {
    flexDirection: 'row',
    gap: 8
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)'
  },
  iconTxt: {
    color: THEME.colors.textLight
  },
  mainRow: {
    flex: 1,
    flexDirection: 'row'
  },
  content: {
    flex: 1,
    paddingHorizontal: 12
  },
  hero: {
    backgroundColor: THEME.colors.card,
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(125,211,252,0.25)',
    shadowColor: THEME.shadow.color,
    shadowOpacity: THEME.shadow.opacity,
    shadowRadius: THEME.shadow.radius,
    shadowOffset: THEME.shadow.offset
  },
  eyebrow: {
    color: THEME.colors.muted,
    fontWeight: '700'
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: THEME.colors.text,
    marginTop: 4
  },
  heroDesc: {
    color: THEME.colors.muted,
    marginTop: 6
  },
  heroTags: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10
  },
  heroTag: {
    backgroundColor: THEME.colors.cardAlt,
    color: THEME.colors.text,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    fontWeight: '700'
  },
  playBtn: {
    marginTop: 12,
    backgroundColor: THEME.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: 'center'
  },
  playBtnText: {
    color: '#0b1220',
    fontWeight: '800'
  },
  heroArt: {
    width: 120,
    height: 120,
    backgroundColor: THEME.colors.accentSoft,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.colors.accent,
    marginLeft: 12
  },
  sectionTitle: {
    color: THEME.colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginVertical: 10,
    marginLeft: 4
  },
  subjectRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8
  },
  subjectCard: {
    flex: 1,
    backgroundColor: THEME.colors.cardAlt,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1
  },
  subjectIcon: {
    fontSize: 22,
    marginBottom: 6
  },
  subjectTitle: {
    color: THEME.colors.text,
    fontWeight: '800',
    fontSize: 16
  },
  subjectTag: {
    color: THEME.colors.muted,
    marginTop: 4
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12
  },
  gameCard: {
    width: '48%',
    backgroundColor: THEME.colors.card,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
  },
  gameBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(125,211,252,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(125,211,252,0.5)',
    marginBottom: 8
  },
  gameBadgeText: {
    color: THEME.colors.primary,
    fontWeight: '700'
  },
  gameTitle: {
    color: THEME.colors.text,
    fontWeight: '800',
    fontSize: 16
  },
  gameDesc: {
    color: THEME.colors.muted,
    marginTop: 4
  },
  gameMeta: {
    color: THEME.colors.muted,
    marginTop: 8,
    fontWeight: '700'
  }
});

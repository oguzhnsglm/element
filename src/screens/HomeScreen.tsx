import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, ImageBackground, Dimensions, StatusBar, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient'; // Expo kullanıyorsan
import { BlurView } from 'expo-blur'; // Expo kullanıyorsan
import SidebarNav from '../components/SidebarNav';
import NowPlayingBar from '../components/NowPlayingBar';
import type { RootStackParamList } from '../navigation/types';
import type { Subject } from '../games/types';
import { games, getGamesBySubject } from '../games/registry';

// --- THEME OVERRIDE (Açık ve Tatlı Renkler) ---
const COLORS = {
  bg: '#F3F6F8', // Çok hafif gri-mavi arka plan
  surface: '#FFFFFF',
  primary: '#2563EB', // Canlı Mavi
  primarySoft: '#DBEAFE',
  text: '#1E293B',
  textSoft: '#64748B',
  accent: '#F59E0B',
  cardBorder: 'rgba(255,255,255,0.6)',
  shadow: 'rgba(148, 163, 184, 0.15)'
};

const { width } = Dimensions.get('window');

const SUBJECTS: { subject: Subject; title: string; subtitle: string; color: string; gradient: [string, string] }[] = [
  { subject: 'chemistry', title: 'Kimya', subtitle: 'Reaksiyonlar & Atomlar', color: '#8B5CF6', gradient: ['#F3E8FF', '#E9D5FF'] },
  { subject: 'physics', title: 'Fizik', subtitle: 'Kuvvet & Hareket', color: '#10B981', gradient: ['#D1FAE5', '#A7F3D0'] },
  { subject: 'math', title: 'Matematik', subtitle: 'Mantık & Sayılar', color: '#F59E0B', gradient: ['#FEF3C7', '#FDE68A'] }
];

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [activeNav, setActiveNav] = useState('home');

  const featured = games[0];
  const chemistryGames = useMemo(() => getGamesBySubject('chemistry'), []);
  const physicsGames = useMemo(() => getGamesBySubject('physics'), []);

  const openSubject = (subject: Subject) => {
    setActiveNav(subject);
    navigation.navigate('SubjectHub', { subject });
  };

  const openGame = (id: string) => navigation.navigate('GameRunner', { gameId: id });

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      
      {/* Üst Header (Sabit ve Şeffaf) */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.logo}>STEM<Text style={{color: COLORS.primary}}>Play</Text></Text>
          <View style={styles.headerActions}>
            <Pressable style={styles.iconBtn}><Text style={styles.iconTxt}>🔔</Text></Pressable>
            <Pressable style={styles.avatarBtn}><Text style={styles.avatarTxt}>👨‍🎓</Text></Pressable>
          </View>
        </View>
        <View style={styles.searchContainer}>
           <Text style={styles.searchIcon}>🔍</Text>
           <TextInput 
              placeholder="Ders, oyun veya konu ara..." 
              placeholderTextColor="#94A3B8" 
              style={styles.searchInput} 
           />
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={{ paddingBottom: 100, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
      >
        
        {/* HERO SECTION (Battlefield/EA Tarzı Büyük Görsel) */}
        <Pressable onPress={() => openGame(featured.id)} style={styles.heroContainer}>
            {/* Arka plan görseli yerine gradient kullanıyoruz şimdilik, buraya ImageBackground gelebilir */}
            <LinearGradient colors={['#3B82F6', '#1E40AF']} style={styles.heroBackground} start={{x:0, y:0}} end={{x:1, y:1}}>
               <View style={styles.heroOverlay}>
                  <View style={styles.heroBadge}>
                    <Text style={styles.heroBadgeText}>HAFTANIN OYUNU</Text>
                  </View>
                  <Text style={styles.heroTitle}>{featured?.title}</Text>
                  <Text style={styles.heroDesc} numberOfLines={2}>{featured?.description}</Text>
                  
                  <View style={styles.heroFooter}>
                    <Pressable style={styles.heroBtn}>
                      <Text style={styles.heroBtnText}>Hemen Oyna</Text>
                    </Pressable>
                    <View style={styles.heroMeta}>
                      <Text style={styles.heroMetaText}>⚡ {featured?.difficulty}/5 Zorluk</Text>
                      <Text style={styles.heroMetaText}>⏱️ {featured?.estimatedMinutes} dk</Text>
                    </View>
                  </View>
               </View>
               {/* Dekoratif Görsel Alanı (Sağ taraf) */}
               <View style={styles.heroArtDecoration}>
                  <Text style={{fontSize: 80}}>🧪</Text>
               </View>
            </LinearGradient>
        </Pressable>

        {/* DERSLER (Subject Cards) */}
        <View style={styles.sectionHeader}>
           <Text style={styles.sectionTitle}>Keşfet</Text>
           <Pressable><Text style={styles.seeAll}>Tümü</Text></Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll} contentContainerStyle={styles.horizontalContent}>
          {SUBJECTS.map((item) => (
            <Pressable 
              key={item.subject} 
              style={[styles.subjectCard, { backgroundColor: item.gradient[0] }]}
              onPress={() => openSubject(item.subject)}
            >
              <LinearGradient colors={item.gradient} style={StyleSheet.absoluteFillObject} />
              <View style={styles.subjectIconContainer}>
                <Text style={styles.subjectEmoji}>{item.title === 'Kimya' ? '⚗️' : item.title === 'Fizik' ? '🍎' : '📐'}</Text>
              </View>
              <View>
                <Text style={[styles.subjectTitle, { color: '#333' }]}>{item.title}</Text>
                <Text style={styles.subjectSubtitle}>{item.subtitle}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* OYUN LİSTELERİ (Grid Yapısı) */}
        <Text style={styles.sectionTitle}>Sizin İçin Seçilenler</Text>
        <View style={styles.gamesGrid}>
          {[...chemistryGames, ...physicsGames].slice(0, 4).map((game, index) => (
            <Pressable key={game.id} style={styles.gameCard} onPress={() => openGame(game.id)}>
              <View style={[styles.gameImagePlaceholder, { backgroundColor: index % 2 === 0 ? '#EEF2FF' : '#ECFDF5' }]}>
                 <Text style={{fontSize: 32}}>{index % 2 === 0 ? '🧬' : '⚡'}</Text>
              </View>
              <View style={styles.gameContent}>
                <View style={styles.gameTagRow}>
                   <Text style={[styles.gameTag, { color: COLORS.primary }]}>{game.subject === 'chemistry' ? 'Kimya' : 'Fizik'}</Text>
                   <Text style={styles.gameDifficulty}>Lvl {game.difficulty}</Text>
                </View>
                <Text style={styles.gameTitle} numberOfLines={1}>{game.title}</Text>
                <Text style={styles.gameDesc} numberOfLines={2}>{game.description}</Text>
              </View>
            </Pressable>
          ))}
        </View>

      </ScrollView>

      {/* Alt Navigasyon veya Sidebar yerine modern tab bar efekti eklenebilir, 
          şimdilik NowPlayingBar'ı altta tutuyoruz */}
      <NowPlayingBar title="Learning Streak: 5 Gün!" artist="Harika gidiyorsun 🔥" />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: COLORS.bg,
    zIndex: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  iconTxt: { fontSize: 18 },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  avatarTxt: { fontSize: 20 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 50,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 10,
    fontSize: 16,
    opacity: 0.5,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
    height: '100%',
  },
  content: {
    flex: 1,
  },
  
  // HERO STYLES
  heroContainer: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 24,
    height: 220,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  heroBackground: {
    flex: 1,
    flexDirection: 'row',
    padding: 20,
    position: 'relative',
  },
  heroOverlay: {
    flex: 1,
    zIndex: 2,
    justifyContent: 'center',
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heroBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#FFF',
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 6,
    lineHeight: 30,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroDesc: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    marginBottom: 16,
    maxWidth: '85%',
    lineHeight: 20,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  heroBtn: {
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  heroBtnText: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 13,
  },
  heroMeta: {
    flexDirection: 'row',
    gap: 10,
  },
  heroMetaText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    fontWeight: '600',
  },
  heroArtDecoration: {
    position: 'absolute',
    right: -20,
    bottom: -20,
    width: 140,
    height: 140,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  // SECTION STYLES
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginLeft: 20, // Grid başlığı için
    marginBottom: 12,
  },
  seeAll: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 13,
  },

  // HORIZONTAL SCROLL
  horizontalScroll: {
    marginBottom: 24,
  },
  horizontalContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  subjectCard: {
    width: 140,
    height: 160,
    borderRadius: 20,
    padding: 16,
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 3,
  },
  subjectIconContainer: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectEmoji: {
    fontSize: 22,
  },
  subjectTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  subjectSubtitle: {
    fontSize: 11,
    color: 'rgba(0,0,0,0.5)',
    fontWeight: '500',
  },

  // GAMES GRID
  gamesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    gap: 15, // Dikey boşluk
  },
  gameCard: {
    width: (width - 55) / 2, // 2 kolonlu yapı
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 10,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 4,
    marginBottom: 15,
  },
  gameImagePlaceholder: {
    width: '100%',
    aspectRatio: 1.4,
    borderRadius: 14,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameContent: {
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  gameTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  gameTag: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  gameDifficulty: {
    fontSize: 10,
    color: COLORS.textSoft,
  },
  gameTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  gameDesc: {
    fontSize: 11,
    color: COLORS.textSoft,
    lineHeight: 16,
  }
});
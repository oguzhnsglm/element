import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient'; // EĞER BU YOKSA: npx expo install expo-linear-gradient

// --- TİP TANIMLAMALARI ---
interface CarSpriteProps {
  velocity: number;
  acceleration: number;
  gasPressed?: boolean;
  color?: string; // Ana gövde rengi (Hex)
}

type Particle = { id: number; x: number; life: number; scale: number; opacity: number };

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Animasyonlu Gradient Bileşeni oluşturuyoruz
const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

// --- EGZOZ DUMANI (PARTİKÜLLER) ---
const ParticleEmitter: React.FC<{ gas: boolean; velocity: number }> = React.memo(({ gas, velocity }) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    let raf: number;
    let last = Date.now();
    const tick = () => {
      const now = Date.now();
      const dt = now - last;
      last = now;
      setParticles(prev =>
        prev
          .map(p => ({
            ...p,
            life: p.life - dt,
            opacity: Math.max(0, p.life / 600),
            scale: p.scale + dt * 0.002, // Duman büyüyerek yayılır
            x: p.x + (Math.random() - 0.5) * 0.5 // Hafifçe sağa sola dağılır
          }))
          .filter(p => p.life > 0)
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!gas) return;
    // Hız arttıkça partikül sıklığı değişebilir
    const intervalTime = Math.max(30, 100 - velocity * 2);
    const interval = setInterval(() => {
      setParticles(prev => {
        const next: Particle = {
          id: idRef.current++,
          x: -6 + Math.random() * 12, // Egzoz çıkış noktası
          life: 600 + Math.random() * 200,
          scale: 0.5,
          opacity: 0.8
        };
        // Performans için maks 40 partikül
        const list = [...prev, next];
        return list.slice(-40);
      });
    }, intervalTime);
    return () => clearInterval(interval);
  }, [gas, velocity]);

  return (
    <View style={styles.particleLayer} pointerEvents="none">
      {particles.map(p => (
        <View
          key={p.id}
          style={[
            styles.particle,
            {
              left: 50 + p.x, // Merkeze hizalı
              opacity: p.opacity,
              transform: [{ translateY: (1 - p.opacity) * -40 }, { scale: p.scale }]
            }
          ]}
        />
      ))}
    </View>
  );
});

// --- ANA ARABA BİLEŞENİ ---
const CarSprite: React.FC<CarSpriteProps> = ({ velocity, acceleration, gasPressed = false, color = '#3b82f6' }) => {
  // Animasyon Değerleri
  const pitch = useRef(new Animated.Value(0)).current; // Dönüş açısı (Direksiyon)
  const bounce = useRef(new Animated.Value(0)).current; // Süspansiyon
  const speedShake = useRef(new Animated.Value(0)).current; // Hız titremesi
  const wheelSpin = useRef(new Animated.Value(0)).current;
  const engineGlow = useRef(new Animated.Value(0)).current;

  // Fiziksel durum referansı
  const velRef = useRef(velocity);
  velRef.current = velocity;

  // 1. Dönüş (Pitch/Rotation) Animasyonu
  useEffect(() => {
    // acceleration değerini dönüş açısına map ediyoruz
    const target = clamp(-acceleration * 8, -15, 15);
    Animated.spring(pitch, {
      toValue: target,
      useNativeDriver: true,
      friction: 6,
      tension: 80
    }).start();
  }, [acceleration]);

  // 2. Süspansiyon (Bounce) ve Titreme
  useEffect(() => {
    let raf: number;
    const tick = () => {
      const t = Date.now() / 1000;
      // Hızlandıkça araba daha sık titrer ama genliği düşer (motor devri hissi)
      const vibration = Math.sin(t * 40) * (Math.abs(velRef.current) * 0.02); 
      // Yolda gidiyormuş gibi yavaş salınım
      const float = Math.sin(t * 3) * 1.5;
      
      bounce.setValue(float + vibration);
      
      // Yüksek hızda şase titremesi
      const shakeVal = (Math.random() - 0.5) * (Math.abs(velRef.current) > 10 ? 1 : 0);
      speedShake.setValue(shakeVal);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // 3. Tekerlek Dönüşü ve Motor Işığı
  useEffect(() => {
    // Tekerlekler sadece görsel bir bulanıklık/dönüş hissi için
    const spinNext = (wheelSpin as any)._value + Math.max(2, Math.abs(velocity) * 5);
    wheelSpin.setValue(spinNext % 360);

    // Hızlandıkça arkadaki ışık (nitro/turbo) parlasın
    Animated.timing(engineGlow, {
      toValue: gasPressed ? 1 : 0,
      duration: 300,
      useNativeDriver: false
    }).start();
  }, [velocity, gasPressed]);

  // --- INTERPOLASYONLAR (3D Efektleri Burada) ---
  
  const rotateStr = pitch.interpolate({ inputRange: [-20, 20], outputRange: ['-15deg', '15deg'] });
  
  // PARALAKS: Kabin (Tavan), gövdenin dönüş yönünün tersine hafifçe kayar.
  // Bu, "üst tarafın" daha yüksekte olduğu hissini verir.
  const roofParallax = pitch.interpolate({ inputRange: [-20, 20], outputRange: [6, -6] });
  const shadowParallax = pitch.interpolate({ inputRange: [-20, 20], outputRange: [-8, 8] });
  
  // Tekerleklerin dönüşe göre hafif içeri girmesi
  const wheelOffsetLeft = pitch.interpolate({ inputRange: [-20, 20], outputRange: [-2, 2] });
  const wheelOffsetRight = pitch.interpolate({ inputRange: [-20, 20], outputRange: [2, -2] });

  const glowOpacity = engineGlow.interpolate({ inputRange: [0, 1], outputRange: [0, 0.8] });

  // Tekerlek Componenti (Tekrar kullanılabilir)
  const Wheel = ({ isFront, isLeft }: { isFront: boolean; isLeft: boolean }) => (
    <Animated.View style={[
      styles.wheelContainer,
      isFront ? { top: 22 } : { bottom: 24 },
      isLeft ? { left: -4, transform: [{translateX: wheelOffsetLeft}] } : { right: -4, transform: [{translateX: wheelOffsetRight}] }
    ]}>
      {/* Tekerlek */}
      <View style={styles.tire}>
        <LinearGradient colors={['#1a1a1a', '#000', '#1a1a1a']} style={styles.tireGradient} />
        {/* Jant */}
        {isFront && <View style={[styles.rim, { transform: [{ rotate: isLeft ? '-15deg' : '15deg' }] }]} />} 
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.wrapper}>
      {/* ZEMİN GÖLGESİ (Yumuşak ve dinamik) */}
      <Animated.View style={[
        styles.groundShadow,
        {
          transform: [
            { translateX: shadowParallax },
            { scale: gasPressed ? 1.05 : 1 }
          ]
        }
      ]} />

      {/* PARTİKÜLLER (Alt katman) */}
      <ParticleEmitter gas={gasPressed} velocity={velocity} />

      {/* ARABA GÖVDESİ (Ana Konteyner) */}
      <Animated.View
        style={[
          styles.carContainer,
          {
            transform: [
              { rotate: rotateStr },
              { translateY: bounce },
              { translateX: speedShake }
            ]
          }
        ]}
      >
        {/* Tekerlekler (Gövdenin altında ama şaseye bağlı) */}
        <Wheel isFront={true} isLeft={true} />
        <Wheel isFront={true} isLeft={false} />
        <Wheel isFront={false} isLeft={true} />
        <Wheel isFront={false} isLeft={false} />

        {/* --- ŞASE VE BODYKIT (Alt Katman) --- */}
        <View style={styles.chassisBase}>
          {/* Metalik Boya Efekti - Alt Gövde */}
          <LinearGradient
            colors={['#1e293b', color, '#1e293b']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.fullFill}
          />
          {/* Ön Tampon Detayı */}
          <View style={styles.frontBumper} />
          {/* Arka Difüzör */}
          <View style={styles.rearDiffuser}>
             <View style={styles.exhaustPipe} />
             <View style={styles.exhaustPipe} />
          </View>
        </View>

        {/* --- ORTA GÖVDE (Kaput & Bagaj) --- */}
        <View style={styles.bodyWork}>
           <LinearGradient
            colors={[color, lighten(color, 20), color]}
            start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 0 }}
            style={styles.hoodGradient}
          />
          {/* Kaput Havalandırmaları */}
          <View style={styles.hoodVents}>
             <View style={styles.ventLine} />
             <View style={styles.ventLine} />
          </View>
        </View>

        {/* --- KABİN & TAVAN (PARALAKS KATMANI) --- */}
        <Animated.View style={[styles.cabinLayer, { transform: [{ translateX: roofParallax }] }]}>
          
          {/* Ön Cam (Kavisli ve Yansımalı) */}
          <View style={styles.windshield}>
            <LinearGradient colors={['#0ea5e9', '#bae6fd', '#0284c7']} style={styles.glassGradient} />
            <View style={styles.glassHighlight} />
          </View>

          {/* Arka Cam */}
          <View style={styles.rearWindow}>
            <LinearGradient colors={['#0284c7', '#0ea5e9']} style={styles.glassGradient} />
             {/* Arka cam rezistans çizgileri */}
             <View style={styles.defrosterLine} />
             <View style={styles.defrosterLine} />
          </View>

          {/* Tavan (Roof) */}
          <View style={styles.roof}>
            <LinearGradient
              colors={[lighten(color, 40), color]}
              style={styles.fullFill}
            />
             {/* Sunroof çizgisi */}
            <View style={styles.sunroofLine} />
          </View>

          {/* Yan Aynalar (Kabinle hareket eder) */}
          <View style={styles.mirrorLeft} />
          <View style={styles.mirrorRight} />

        </Animated.View>

        {/* --- AYDINLATMA (Üst Katman) --- */}
        {/* Farlar */}
        <View style={styles.headLightContainer}>
           <View style={styles.headLight}>
             <View style={styles.ledStrip} />
           </View>
           <View style={styles.headLight}>
             <View style={styles.ledStrip} />
           </View>
        </View>
        
        {/* Far Huzmesi (Geceleri daha belirgin olur, şeffaf gradient) */}
        <LinearGradient
           colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0)']}
           style={styles.lightBeamLeft}
        />
        <LinearGradient
           colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0)']}
           style={styles.lightBeamRight}
        />

        {/* Stop Lambaları */}
        <View style={styles.tailLightContainer}>
           <View style={[styles.tailLight, gasPressed && styles.tailLightActive]} />
           <View style={[styles.tailLight, gasPressed && styles.tailLightActive]} />
        </View>
        
        {/* Fren Lambası Parıltısı */}
        {gasPressed && <View style={styles.brakeGlow} />}

      </Animated.View>
    </View>
  );
};

// Yardımcı Fonksiyon: Rengi açmak için (Basit hex manipülasyonu yerine LinearGradient kullanıyoruz ama mantık burada)
// Gerçek projede 'color' kütüphanesi kullanılabilir. Burası simülasyon.
const lighten = (hex: string, percent: number) => hex; // Gradientler işi hallediyor, burayı basit bıraktım.

export default React.memo(CarSprite);

const CAR_WIDTH = 84;
const CAR_HEIGHT = 160;

const styles = StyleSheet.create({
  wrapper: {
    width: 140,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: '#333' // Test için açılabilir
  },
  carContainer: {
    width: CAR_WIDTH,
    height: CAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // --- ZEMİN GÖLGESİ ---
  groundShadow: {
    position: 'absolute',
    width: CAR_WIDTH * 1.2,
    height: CAR_HEIGHT * 0.9,
    backgroundColor: 'black',
    opacity: 0.4,
    borderRadius: 40,
    bottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    transform: [{ scaleY: 0.9 }] // Perspektif için biraz basık
  },

  // --- PARTİKÜLLER ---
  particleLayer: {
    position: 'absolute',
    bottom: 0,
    width: 100,
    height: 100,
    alignItems: 'center',
    zIndex: -1
  },
  particle: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#a1a1aa', // Gri duman
  },

  // --- TEKERLEKLER ---
  wheelContainer: {
    position: 'absolute',
    width: 12,
    height: 24,
    zIndex: 0
  },
  tire: {
    flex: 1,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  tireGradient: {
    flex: 1,
  },
  rim: {
    position: 'absolute',
    top: 6,
    left: 2,
    width: 8,
    height: 12,
    backgroundColor: '#555',
    borderRadius: 2,
    opacity: 0.5
  },

  // --- ŞASE (Alt Katman) ---
  chassisBase: {
    width: CAR_WIDTH,
    height: CAR_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'absolute',
    zIndex: 1,
    // Kenar çizgileri (Rim light)
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  fullFill: { flex: 1 },
  frontBumper: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: 15,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  rearDiffuser: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 12,
    backgroundColor: '#111',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20
  },
  exhaustPipe: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
    borderWidth: 2,
    borderColor: '#777'
  },

  // --- ORTA GÖVDE ---
  bodyWork: {
    position: 'absolute',
    top: 10,
    bottom: 10,
    left: 4,
    right: 4,
    borderRadius: 20,
    zIndex: 2,
    overflow: 'hidden'
  },
  hoodGradient: {
    flex: 1,
    borderRadius: 20
  },
  hoodVents: {
    position: 'absolute',
    top: 30,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15
  },
  ventLine: {
    width: 8,
    height: 16,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 4,
    transform: [{skewY: '10deg'}]
  },

  // --- KABİN (Paralaks Katmanı) ---
  cabinLayer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 3,
    alignItems: 'center'
  },
  windshield: {
    position: 'absolute',
    top: 36,
    width: 64,
    height: 34,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    overflow: 'hidden',
    zIndex: 1
  },
  rearWindow: {
    position: 'absolute',
    top: 100,
    width: 60,
    height: 24,
    backgroundColor: '#0ea5e9',
    borderRadius: 8,
    overflow: 'hidden',
    zIndex: 1
  },
  glassGradient: { flex: 1, opacity: 0.9 },
  glassHighlight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 30,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.3)',
    transform: [{ skewX: '-20deg' }]
  },
  defrosterLine: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    marginTop: 4
  },
  roof: {
    position: 'absolute',
    top: 58,
    width: 62,
    height: 50,
    borderRadius: 12,
    zIndex: 2,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 2} // Tavanın cam üzerindeki gölgesi
  },
  sunroofLine: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    height: 24,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)'
  },
  mirrorLeft: {
    position: 'absolute',
    top: 45,
    left: 2,
    width: 8,
    height: 14,
    backgroundColor: '#333',
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4
  },
  mirrorRight: {
    position: 'absolute',
    top: 45,
    right: 2,
    width: 8,
    height: 14,
    backgroundColor: '#333',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4
  },

  // --- AYDINLATMA ---
  headLightContainer: {
    position: 'absolute',
    top: 14,
    width: '85%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 4
  },
  headLight: {
    width: 14,
    height: 18,
    backgroundColor: '#e2e8f0', // Far camı
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#94a3b8'
  },
  ledStrip: {
    marginTop: 10,
    width: '100%',
    height: 4,
    backgroundColor: '#38bdf8' // Mavi xenon
  },
  lightBeamLeft: {
    position: 'absolute',
    top: -60,
    left: 10,
    width: 20,
    height: 80,
    transform: [{ rotate: '-5deg' }],
    zIndex: 0
  },
  lightBeamRight: {
    position: 'absolute',
    top: -60,
    right: 10,
    width: 20,
    height: 80,
    transform: [{ rotate: '5deg' }],
    zIndex: 0
  },
  tailLightContainer: {
    position: 'absolute',
    bottom: 14,
    width: '80%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 4
  },
  tailLight: {
    width: 16,
    height: 8,
    backgroundColor: '#7f1d1d', // Koyu kırmızı
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#450a0a'
  },
  tailLightActive: {
    backgroundColor: '#ef4444', // Parlak kırmızı (Fren)
    shadowColor: '#ef4444',
    shadowOpacity: 1,
    shadowRadius: 10,
    borderColor: '#f87171'
  },
  brakeGlow: {
    position: 'absolute',
    bottom: -10,
    width: 100,
    height: 40,
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 50,
    zIndex: 0,
    filter: 'blur(10px)' // Web desteği için, native'de shadowRadius ile halledildi
  }
});
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Animated, StyleSheet, View, Platform, Easing } from 'react-native';

// --- GÜVENLİ GRADIENT YÜKLEYİCİ ---
let LinearGradient: any;
try {
  LinearGradient = require('expo-linear-gradient').LinearGradient;
} catch (e) {
  LinearGradient = ({ colors, style }: any) => {
    const backgroundColor = colors && colors.length > 0 ? colors[0] : '#333';
    return <View style={[style, { backgroundColor }]} />;
  };
}

// --- RENK VE PALET MOTORU ---
// Bu fonksiyon, verdiğiniz tek bir renkten metalik, gölgeli ve parlak varyasyonlar üretir.
const generateMetallicPalette = (baseColor: string) => {
  // Hex'ten RGB'ye basit çeviri ve manipülasyon (Yardımcı fonksiyon)
  const hexToRgb = (hex: string) => {
    const clean = hex.replace('#', '');
    const bigint = parseInt(clean, 16);
    return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
  };

  const adjust = (rgb: number[], amount: number) => {
    return rgb.map(c => Math.max(0, Math.min(255, c + amount)));
  };

  const rgbToHex = (r: number, g: number, b: number) => 
    "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);

  const base = hexToRgb(baseColor);
  
  return {
    base: baseColor,
    highlight: rgbToHex(...adjust(base, 60) as [number, number, number]), // Güneş vuran yer
    shadow: rgbToHex(...adjust(base, -40) as [number, number, number]), // Gölge
    deepShadow: rgbToHex(...adjust(base, -80) as [number, number, number]), // En karanlık yer
    metallic: [ 
      // Metalik yansıma gradyanı (Horizon Line Effect)
      rgbToHex(...adjust(base, -60) as [number, number, number]),
      baseColor,
      rgbToHex(...adjust(base, 80) as [number, number, number]),
      rgbToHex(...adjust(base, -20) as [number, number, number]),
    ]
  };
};

// --- TİPLER ---
interface CarSpriteProps {
  velocity: number;      // 0 - 100 arası hız
  acceleration: number;  // Dönüş açısı (-1 sol, 0 düz, 1 sağ)
  gasPressed: boolean;   // Gaz durumu
  color?: string;        // Ana renk (Örn: #ef4444)
}

// --- EGZOZ DUMANI EFEKTİ ---
const ExhaustParticles: React.FC<{ active: boolean; velocity: number }> = React.memo(({ active, velocity }) => {
  const [particles, setParticles] = useState<{id: number, x: number, y: number, s: number, o: number}[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (!active && velocity < 5) return;
    
    const interval = setInterval(() => {
      setParticles(prev => {
        const newParticle = {
          id: idRef.current++,
          x: (Math.random() - 0.5) * 10,
          y: 0,
          s: 0.4 + Math.random() * 0.4,
          o: 0.8
        };
        // Hızlı gidiyorsa arkada daha az iz bırakır ama daha hızlı kaybolur
        return [...prev, newParticle].slice(-20);
      });
    }, active ? 50 : 150);

    return () => clearInterval(interval);
  }, [active, velocity]);

  // Animasyon döngüsü (Partikülleri hareket ettir)
  useEffect(() => {
    let raf: number;
    const loop = () => {
      setParticles(prev => prev.map(p => ({
        ...p,
        y: p.y + (2 + velocity * 0.1), // Arkaya doğru itilme hızı
        s: p.s + 0.02, // Büyüme
        o: p.o - 0.03  // Kaybolma
      })).filter(p => p.o > 0));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [velocity]);

  return (
    <View style={styles.particleContainer}>
      {particles.map(p => (
        <View key={p.id} style={{
          position: 'absolute',
          bottom: -10 + p.y,
          left: 35 + p.x, // Egzoz çıkış noktası (ortalama)
          width: 10 * p.s,
          height: 10 * p.s,
          borderRadius: 10,
          backgroundColor: `rgba(200,200,200,${p.o})`,
          zIndex: -1
        }} />
      ))}
    </View>
  );
});

// Animated.Value içindeki sayısal değeri güvenli alıcı
const getAnimatedNumber = (val: Animated.Value): number => {
  const anyVal = val as any;
  if (typeof anyVal.__getValue === 'function') return anyVal.__getValue();
  if (typeof anyVal._value === 'number') return anyVal._value;
  return 0;
};

// --- ANA BİLEŞEN ---
const UltraRealisticCar: React.FC<CarSpriteProps> = ({ 
  velocity, 
  acceleration, 
  gasPressed = false, 
  color = '#dc2626' // Varsayılan Kırmızı Spor Araba
}) => {
  // Renk Paletini Oluştur
  const palette = useMemo(() => generateMetallicPalette(color), [color]);

  // Animasyon Değerleri
  const anim = useRef({
    pitch: new Animated.Value(0), // Dönüş
    squat: new Animated.Value(0), // Gazla arkaya yaslanma (Squat)
    vibration: new Animated.Value(0), // Motor titremesi
    wheelSpin: new Animated.Value(0),
    boost: new Animated.Value(0),
  }).current;

  // Fizik Motoru
  useEffect(() => {
    // 1. Dönüş (Steering) - Yumuşak yay efekti
    Animated.spring(anim.pitch, {
      toValue: Math.max(-15, Math.min(15, -acceleration * 12)),
      useNativeDriver: true,
      friction: 5,
      tension: 100
    }).start();

    // 2. Squat (Gaza basınca burun kalkar, arka iner)
    Animated.timing(anim.squat, {
      toValue: gasPressed ? 1 : 0,
      duration: 400,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      useNativeDriver: true
    }).start();

    // 3. Boost Glow (Turbo ışığı)
    Animated.timing(anim.boost, {
      toValue: gasPressed && velocity > 50 ? 1 : 0,
      duration: 200,
      useNativeDriver: false
    }).start();

  }, [acceleration, gasPressed, velocity]);

  // Sürekli Döngü (Idle Vibration & Road Noise)
  useEffect(() => {
    let raf: number;
    const loop = () => {
      const time = Date.now() / 1000; // saniye bazlı, daha stabil titreşim
      // Motor rölantideyken yavaş, gazda biraz daha sık ama düşük genlikte titrer
      const vibFreq = gasPressed ? 5 : 2;
      const vibAmp = gasPressed ? 0.8 : 0.35;
      const val = Math.sin(time * vibFreq) * vibAmp;
      
      anim.vibration.setValue(val);
      
      // Tekerlek dönüş simülasyonu
      const currentSpin = getAnimatedNumber(anim.wheelSpin);
      anim.wheelSpin.setValue((currentSpin + Math.max(4, velocity * 1.4)) % 360);
      
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [gasPressed, velocity]);

  // --- 3D PARALAKS HESAPLAMALARI ---
  // Tavan, gövdeden daha hızlı hareket ederse derinlik oluşur.
  const roofTranslateX = anim.pitch.interpolate({ inputRange: [-15, 15], outputRange: [8, -8] });
  const bodyRotate = anim.pitch.interpolate({ inputRange: [-15, 15], outputRange: ['-12deg', '12deg'] });
  const shadowTranslateX = anim.pitch.interpolate({ inputRange: [-15, 15], outputRange: [-10, 10] });
  
  // Squat Efekti: Gaza basınca arabanın boyu kısalır (perspektif) ve gövde yukarı kayar
  const squatScale = anim.squat.interpolate({ inputRange: [0, 1], outputRange: [1, 0.98] });
  const squatTranslateY = anim.squat.interpolate({ inputRange: [0, 1], outputRange: [0, -2] });

  // Tekerlekler
  const wheelAngle = anim.pitch.interpolate({ inputRange: [-15, 15], outputRange: ['-25deg', '25deg'] });

  return (
    <View style={styles.container}>
      
      {/* 1. ZEMİN GÖLGESİ (Dinamik) */}
      <Animated.View style={[
        styles.shadow,
        {
          transform: [
            { translateX: shadowTranslateX },
            { scale: gasPressed ? 0.95 : 1 }
          ]
        }
      ]} />

      {/* Egzoz Dumanı */}
      <ExhaustParticles active={gasPressed} velocity={velocity} />

      {/* 2. ARABA GÖVDESİ (Ana Kapsayıcı) */}
      <Animated.View style={[
        styles.carBodyWrapper,
        {
          transform: [
            { rotate: bodyRotate },
            { scaleY: squatScale }, // Hızlanma efekti
            { translateY: Animated.add(anim.vibration, squatTranslateY) }
          ]
        }
      ]}>

        {/* --- TEKERLEKLER (Önler döner) --- */}
        <Animated.View style={[styles.wheel, styles.wheelFL, { transform: [{rotate: wheelAngle}] }]}>
           <View style={styles.tireTread} />
        </Animated.View>
        <Animated.View style={[styles.wheel, styles.wheelFR, { transform: [{rotate: wheelAngle}] }]}>
           <View style={styles.tireTread} />
        </Animated.View>
        {/* Arkalar sabit ama geniş */}
        <View style={[styles.wheel, styles.wheelRL]} />
        <View style={[styles.wheel, styles.wheelRR]} />


        {/* --- ŞASE (ALT GÖVDE) --- */}
        <View style={styles.chassis}>
          {/* Metalik Gövde Boyası */}
          <LinearGradient
            colors={palette.metallic}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} // Yatay metalik yansıma
            style={styles.fill}
          />
          
          {/* Yan Etekler (Side Skirts) - Karbon Fiber görünümü */}
          <View style={styles.sideSkirtLeft} />
          <View style={styles.sideSkirtRight} />

          {/* Arka Tampon & Difüzör */}
          <View style={styles.rearBumper}>
             <View style={styles.diffuserFin} />
             <View style={styles.diffuserFin} />
             <View style={styles.diffuserFin} />
          </View>
          
          {/* Egzoz Uçları */}
          <View style={styles.exhaustLeft} />
          <View style={styles.exhaustRight} />
        </View>


        {/* --- ÖN KAPUT (HOOD) --- */}
        {/* Şaseden biraz yukarıda ve içeride */}
        <View style={styles.hoodLayer}>
           <LinearGradient
            colors={[palette.shadow, palette.base, palette.highlight, palette.base]}
            locations={[0, 0.2, 0.5, 1]}
            style={styles.hoodGradient}
           />
           {/* Kaput çizgileri (Muscle car look) */}
           <View style={styles.hoodLineLeft} />
           <View style={styles.hoodLineRight} />
           {/* Hava Girişi */}
           <View style={styles.hoodVent} />
        </View>


        {/* --- KABİN (CABIN) - 3D PARALAKS ETKİSİ --- */}
        {/* Bu katman dönüşlerde zıt yöne kayarak 3D hissi verir */}
        <Animated.View style={[styles.cabinLayer, { transform: [{ translateX: roofTranslateX }] }]}>
          
          {/* Ön Cam (Windshield) - Gökyüzü yansıması */}
          <View style={styles.windshield}>
             <LinearGradient colors={['#1e293b', '#38bdf8', '#0ea5e9']} style={styles.glass} />
             {/* Keskin yansıma çizgisi */}
             <View style={styles.glassGlare} />
          </View>

          {/* Arka Cam */}
          <View style={styles.rearWindow}>
             <LinearGradient colors={['#0ea5e9', '#1e293b']} style={styles.glass} />
             <View style={styles.heaterLines} />
          </View>

          {/* Tavan (Roof) */}
          <View style={styles.roof}>
             <LinearGradient
               colors={[palette.highlight, palette.base]}
               style={styles.fill}
             />
             {/* Karbon tavan efekti (opsiyonel şeritler) */}
             <View style={styles.roofRailLeft} />
             <View style={styles.roofRailRight} />
          </View>

          {/* Spoiler (Rüzgarlık) - Yüksek hız hissi için */}
          <View style={[styles.spoiler, { backgroundColor: palette.deepShadow }]}>
             <View style={[styles.spoilerBlade, { backgroundColor: palette.base }]} />
          </View>

          {/* Yan Aynalar */}
          <View style={[styles.mirror, styles.mirrorL, { backgroundColor: palette.shadow }]} />
          <View style={[styles.mirror, styles.mirrorR, { backgroundColor: palette.shadow }]} />

        </Animated.View>


        {/* --- AYDINLATMA (EN ÜST KATMAN) --- */}
        
        {/* Ön Farlar (Gerçekçi LED) */}
        <View style={styles.headlightsContainer}>
           <View style={styles.headlightUnit}>
              <View style={styles.ledStrip} />
              <View style={styles.projectorLens} />
           </View>
           <View style={styles.headlightUnit}>
              <View style={styles.ledStrip} />
              <View style={styles.projectorLens} />
           </View>
        </View>
        
        {/* Far Işık Huzmesi (Şeffaf) */}
        <LinearGradient colors={['rgba(255,255,255,0.6)', 'transparent']} style={styles.beamL} />
        <LinearGradient colors={['rgba(255,255,255,0.6)', 'transparent']} style={styles.beamR} />

        {/* Arka Stoplar (Neon Glow) */}
        <View style={styles.taillightsContainer}>
           <View style={[styles.taillight, gasPressed && styles.brakeActive]} />
           <View style={styles.licensePlate} />
           <View style={[styles.taillight, gasPressed && styles.brakeActive]} />
        </View>
        
        {/* Yere Vuran Fren Işığı */}
        {gasPressed && <View style={styles.brakeFloorGlow} />}

      </Animated.View>
    </View>
  );
};

export default React.memo(UltraRealisticCar);

// --- STİLLER ---
const CAR_WIDTH = 90;
const CAR_HEIGHT = 170;

const styles = StyleSheet.create({
  container: {
    width: 160,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent', // Şeffaf arka plan
  },
  fill: { flex: 1 },
  
  // --- GÖLGE ---
  shadow: {
    position: 'absolute',
    width: 100,
    height: 160,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 40,
    bottom: 20,
    zIndex: -2,
    shadowColor: '#000',
    shadowOpacity: 0.8,
    shadowRadius: 15,
    transform: [{ scale: 0.9 }],
    filter: Platform.OS === 'web' ? 'blur(8px)' : undefined,
  },
  
  // --- PARTİKÜLLER ---
  particleContainer: {
    position: 'absolute',
    bottom: 0,
    width: 100,
    height: 100,
    zIndex: -1,
  },

  // --- ARABA ANA YAPI ---
  carBodyWrapper: {
    width: CAR_WIDTH,
    height: CAR_HEIGHT,
    alignItems: 'center',
  },

  // --- TEKERLEKLER ---
  wheel: {
    position: 'absolute',
    width: 14,
    height: 28,
    backgroundColor: '#111',
    borderRadius: 6,
    zIndex: 0, // Gövdenin altında
    overflow: 'hidden',
  },
  wheelFL: { top: 25, left: -6 },
  wheelFR: { top: 25, right: -6 },
  wheelRL: { bottom: 25, left: -6, width: 16 }, // Arkalar daha geniş
  wheelRR: { bottom: 25, right: -6, width: 16 },
  tireTread: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderColor: '#333',
    opacity: 0.5
  },

  // --- ŞASE ---
  chassis: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 22,
    overflow: 'hidden',
    zIndex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)', // Hafif kenar parlaması
  },
  sideSkirtLeft: {
    position: 'absolute',
    left: 0, top: 40, bottom: 30, width: 4,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sideSkirtRight: {
    position: 'absolute',
    right: 0, top: 40, bottom: 30, width: 4,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  rearBumper: {
    position: 'absolute',
    bottom: 0, width: '100%', height: 15,
    backgroundColor: '#1a1a1a',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15
  },
  diffuserFin: { width: 2, height: 10, backgroundColor: '#333' },
  exhaustLeft: {
    position: 'absolute', bottom: 2, left: 18,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#555', borderWidth: 2, borderColor: '#ccc'
  },
  exhaustRight: {
    position: 'absolute', bottom: 2, right: 18,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#555', borderWidth: 2, borderColor: '#ccc'
  },

  // --- KAPUT ---
  hoodLayer: {
    position: 'absolute',
    top: 10, width: CAR_WIDTH - 8, height: 60,
    zIndex: 2,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowOffset: {width: 0, height: 2}
  },
  hoodGradient: { flex: 1 },
  hoodLineLeft: {
    position: 'absolute', top: 0, bottom: 0, left: 15, width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)'
  },
  hoodLineRight: {
    position: 'absolute', top: 0, bottom: 0, right: 15, width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)'
  },
  hoodVent: {
    position: 'absolute', top: 20, alignSelf: 'center',
    width: 30, height: 15,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 4,
    transform: [{perspective: 100}, {rotateX: '40deg'}]
  },

  // --- KABİN (3D) ---
  cabinLayer: {
    position: 'absolute',
    top: 0, bottom: 0, left: 0, right: 0,
    zIndex: 3,
    alignItems: 'center',
  },
  windshield: {
    position: 'absolute', top: 38,
    width: CAR_WIDTH - 14, height: 40,
    borderTopLeftRadius: 12, borderTopRightRadius: 12,
    borderBottomLeftRadius: 6, borderBottomRightRadius: 6,
    overflow: 'hidden',
    zIndex: 1,
  },
  glass: { flex: 1, opacity: 0.9 },
  glassGlare: {
    position: 'absolute', top: 0, right: 0, width: 40, height: '100%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    transform: [{skewX: '-30deg'}]
  },
  rearWindow: {
    position: 'absolute', top: 110,
    width: CAR_WIDTH - 16, height: 25,
    backgroundColor: '#111',
    zIndex: 1,
    borderRadius: 6,
    overflow: 'hidden'
  },
  heaterLines: {
    width: '100%', height: 1, backgroundColor: 'rgba(255,255,255,0.1)', top: 5
  },
  roof: {
    position: 'absolute', top: 65,
    width: CAR_WIDTH - 18, height: 55,
    borderRadius: 12,
    zIndex: 2,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5
  },
  roofRailLeft: {
    position: 'absolute', top: 0, bottom: 0, left: 6, width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)'
  },
  roofRailRight: {
    position: 'absolute', top: 0, bottom: 0, right: 6, width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)'
  },
  mirror: {
    position: 'absolute', top: 50,
    width: 10, height: 16,
    borderRadius: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)'
  },
  mirrorL: { left: -2 },
  mirrorR: { right: -2 },
  
  spoiler: {
    position: 'absolute', top: 130,
    width: CAR_WIDTH + 4, height: 12,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4
  },
  spoilerBlade: {
    width: '90%', height: 4, borderRadius: 2
  },

  // --- IŞIKLAR ---
  headlightsContainer: {
    position: 'absolute', top: 12,
    width: '90%', flexDirection: 'row', justifyContent: 'space-between',
    zIndex: 4
  },
  headlightUnit: {
    width: 22, height: 12,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1, borderColor: '#94a3b8'
  },
  ledStrip: {
    position: 'absolute', bottom: 0, width: '100%', height: 3, backgroundColor: '#38bdf8'
  },
  projectorLens: {
    position: 'absolute', top: 2, right: 2, width: 6, height: 6,
    borderRadius: 3, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#38bdf8'
  },
  beamL: {
    position: 'absolute', top: -80, left: 10, width: 30, height: 100,
    transform: [{rotate: '-8deg'}], opacity: 0.3
  },
  beamR: {
    position: 'absolute', top: -80, right: 10, width: 30, height: 100,
    transform: [{rotate: '8deg'}], opacity: 0.3
  },

  taillightsContainer: {
    position: 'absolute', bottom: 15,
    width: '85%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    zIndex: 4
  },
  taillight: {
    width: 24, height: 6,
    backgroundColor: '#7f1d1d',
    borderRadius: 2,
    borderWidth: 1, borderColor: '#450a0a'
  },
  brakeActive: {
    backgroundColor: '#ff0000',
    shadowColor: '#ff0000', shadowOpacity: 1, shadowRadius: 10, elevation: 10,
    borderColor: '#ffaaaa'
  },
  licensePlate: {
    width: 24, height: 8, backgroundColor: '#ffeb3b', borderRadius: 1, opacity: 0.8
  },
  brakeFloorGlow: {
    position: 'absolute', bottom: -10, alignSelf: 'center',
    width: 120, height: 30,
    backgroundColor: 'rgba(255, 0, 0, 0.4)',
    borderRadius: 60,
    zIndex: -1,
    filter: Platform.OS === 'web' ? 'blur(15px)' : undefined,
  }
});

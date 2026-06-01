import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Alert, Animated,
  NativeSyntheticEvent, NativeScrollEvent, useWindowDimensions, Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Path, Defs, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
// 🎨 THEME
// ═══════════════════════════════════════════════════════════════
const THEME = {
  dark: '#06090F',
  darkAlt: '#0C1117',
  surface: '#111820',
  surfaceLight: '#1A2332',
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.08)',
  gold: '#D4A574',
  goldLight: '#E8C9A0',
  goldDark: '#B8895A',
  text: '#F5F0EB',
  textSecondary: 'rgba(245,240,235,0.60)',
  textMuted: 'rgba(245,240,235,0.30)',
  accent1: '#6B8FD4',
};

// ═══════════════════════════════════════════════════════════════
// 📐 RESPONSIVE HOOK
// ═══════════════════════════════════════════════════════════════
function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isSmall = width < 375;
  const isTiny = width < 340;
  const isLandscape = width > height;

  const scale = (base: number) => {
    if (isTablet) return base * 1.12;
    if (isTiny) return base * 0.82;
    if (isSmall) return base * 0.9;
    return base;
  };

  const hp = (percent: number) => (height * percent) / 100;
  const wp = (percent: number) => (width * percent) / 100;

  return { isTablet, isSmall, isTiny, isLandscape, scale, width, height, hp, wp };
}

// ═══════════════════════════════════════════════════════════════
// 🎭 ANIMATION HOOKS (más suaves)
// ═══════════════════════════════════════════════════════════════
const useAnimatedEntry = (delay = 0) => {
  const fade = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(35)).current;
  const scaleVal = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1, duration: 1200, delay, useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0, duration: 1000, delay, useNativeDriver: true,
      }),
      Animated.timing(scaleVal, {
        toValue: 1, duration: 1000, delay, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return { fade, translateY, scale: scaleVal };
};

const useSmoothLoop = (toValue: number, duration: number) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue, duration, useNativeDriver: true, }),
        Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true, }),
      ])
    ).start();
  }, []);
  return anim;
};

const usePulse = () => useSmoothLoop(1.04, 2500);
const useFloat = () => useSmoothLoop(-8, 3500);

const useContinuousWave = (duration = 8000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(anim, {
        toValue: 1, duration, useNativeDriver: true,
      })
    ).start();
  }, []);
  return anim;
};

// ═══════════════════════════════════════════════════════════════
// 🌊 WAVE BACKGROUND - Más fluido
// ═══════════════════════════════════════════════════════════════
const WaveBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousWave(12000);
  const wave2 = useContinuousWave(16000);
  const wave3 = useContinuousWave(20000);

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -25, -50, -25, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 20, 40, 20, 0],
  });
  const tx3 = wave3.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -15, -30, -15, 0],
  });

  const svgW = w + 120;
  const waveH1 = h * 0.35;
  const waveH2 = h * 0.28;
  const waveH3 = h * 0.22;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Layer 1 - bottom, gold */}
      <Animated.View style={{
        position: 'absolute', bottom: 0, left: -60,
        transform: [{ translateX: tx1 }],
        opacity: 0.6,
      }}>
        <Svg width={svgW} height={waveH1} viewBox={`0 0 ${svgW} ${waveH1}`}>
          <Defs>
            <SvgLinearGradient id="w1" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${waveH1 * 0.4} Q${svgW * 0.15},${waveH1 * 0.15} ${svgW * 0.3},${waveH1 * 0.35} T${svgW * 0.6},${waveH1 * 0.3} T${svgW * 0.9},${waveH1 * 0.25} T${svgW},${waveH1 * 0.4} L${svgW},${waveH1} L0,${waveH1} Z`}
            fill="url(#w1)"
          />
        </Svg>
      </Animated.View>

      {/* Layer 2 - middle, accent */}
      <Animated.View style={{
        position: 'absolute', bottom: h * 0.15, left: -40,
        transform: [{ translateX: tx2 }],
        opacity: 0.5,
      }}>
        <Svg width={svgW} height={waveH2} viewBox={`0 0 ${svgW} ${waveH2}`}>
          <Defs>
            <SvgLinearGradient id="w2" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0.01" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${waveH2 * 0.5} Q${svgW * 0.2},${waveH2 * 0.2} ${svgW * 0.4},${waveH2 * 0.45} T${svgW * 0.7},${waveH2 * 0.35} T${svgW},${waveH2 * 0.5} L${svgW},${waveH2} L0,${waveH2} Z`}
            fill="url(#w2)"
          />
        </Svg>
      </Animated.View>

      {/* Layer 3 - top, subtle gold */}
      <Animated.View style={{
        position: 'absolute', top: 0, left: -50,
        transform: [{ translateX: tx3 }],
        opacity: 0.4,
      }}>
        <Svg width={svgW} height={waveH3} viewBox={`0 0 ${svgW} ${waveH3}`}>
          <Defs>
            <SvgLinearGradient id="w3" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${waveH3 * 0.6} Q${svgW * 0.25},${waveH3 * 0.8} ${svgW * 0.5},${waveH3 * 0.5} T${svgW},${waveH3 * 0.7} L${svgW},0 L0,0 Z`}
            fill="url(#w3)"
          />
        </Svg>
      </Animated.View>

      {/* Extra flowing wave - mid screen */}
      <Animated.View style={{
        position: 'absolute', top: h * 0.4, left: -60,
        transform: [{ translateX: tx1 }],
        opacity: 0.3,
      }}>
        <Svg width={svgW} height={100} viewBox={`0 0 ${svgW} 100`}>
          <Path
            d={`M0,50 Q${svgW * 0.15},20 ${svgW * 0.3},50 T${svgW * 0.6},50 T${svgW},50`}
            stroke={THEME.gold}
            strokeWidth="1"
            strokeOpacity="0.08"
            fill="none"
          />
          <Path
            d={`M0,60 Q${svgW * 0.2},30 ${svgW * 0.4},60 T${svgW * 0.8},60 T${svgW},60`}
            stroke={THEME.accent1}
            strokeWidth="0.8"
            strokeOpacity="0.05"
            fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🌊 WAVE SEPARATOR
// ═══════════════════════════════════════════════════════════════
const WaveSeparator = ({ width: w, color = THEME.gold, flip = false }: {
  width: number; color?: string; flip?: boolean;
}) => {
  const wave = useContinuousWave(10000);
  const tx = wave.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -20, 0],
  });

  return (
    <Animated.View style={{
      width: w, height: 60, overflow: 'hidden', alignSelf: 'center',
      transform: [
        { translateX: tx },
        ...(flip ? [{ scaleY: -1 as number }] : []),
      ],
      marginVertical: 4,
    }}>
      <Svg width={w + 40} height={60} viewBox={`0 0 ${w + 40} 60`}>
        <Defs>
          <SvgLinearGradient id="sepGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={color} stopOpacity="0" />
            <Stop offset="0.3" stopColor={color} stopOpacity="0.12" />
            <Stop offset="0.7" stopColor={color} stopOpacity="0.12" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </SvgLinearGradient>
        </Defs>
        <Path
          d={`M0,30 Q${w * 0.12},12 ${w * 0.25},30 T${w * 0.5},30 T${w * 0.75},30 T${w + 40},30`}
          stroke="url(#sepGrad)" strokeWidth="1.5" fill="none"
        />
        <Path
          d={`M0,38 Q${w * 0.15},22 ${w * 0.3},38 T${w * 0.6},38 T${w * 0.9},38 T${w + 40},38`}
          stroke="url(#sepGrad)" strokeWidth="1" fill="none" opacity="0.5"
        />
      </Svg>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🪟 GLASS CARD
// ═══════════════════════════════════════════════════════════════
const GlassCard = ({
  children, style, intensity = 20, borderColor = THEME.glassBorder,
  borderRadius = 24, glowColor, ...rest
}: any) => {
  const isIOS = Platform.OS === 'ios';

  const container = [
    {
      borderRadius,
      overflow: 'hidden' as const,
      borderWidth: 1,
      borderColor,
      ...Platform.select({
        ios: {
          shadowColor: glowColor || '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: glowColor ? 0.2 : 0.15,
          shadowRadius: 24,
        },
        android: { elevation: 8 },
      }),
    },
    style,
  ];

  if (isIOS) {
    return (
      <View style={container} {...rest}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: THEME.glass }]} />
        <LinearGradient
          colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.01)', 'transparent']}
          style={[StyleSheet.absoluteFill, { height: '45%' }]}
        />
        {children}
      </View>
    );
  }

  return (
    <View style={container} {...rest}>
      <LinearGradient
        colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)', 'rgba(255,255,255,0.01)']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// ✨ ANIMATED TOUCHABLE
// ═══════════════════════════════════════════════════════════════
const AnimatedTouchable = ({ onPress, style, children }: any) => {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: sc }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={() => Animated.spring(sc, { toValue: 0.95, friction: 5, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(sc, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start()}
        activeOpacity={0.85}
        style={style}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 💫 GLOW ORB
// ═══════════════════════════════════════════════════════════════
const GlowOrb = ({ size, top, left, right, bottom, color = THEME.gold, delay: d = 0 }: any) => {
  const glow = useRef(new Animated.Value(0.06)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 0.18, duration: 4000 + d, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.06, duration: 4000 + d, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={{
      position: 'absolute', width: size, height: size, borderRadius: size / 2,
      backgroundColor: color, opacity: glow, top, left, right, bottom,
    }} />
  );
};

// ═══════════════════════════════════════════════════════════════
// 🌟 PARTICLES
// ═══════════════════════════════════════════════════════════════
const FloatingParticles = ({ width: w, height: h }: { width: number; height: number }) => {
  const particles = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * w,
      y: Math.random() * h,
      size: 1.5 + Math.random() * 3,
      dur: 5000 + Math.random() * 7000,
      del: Math.random() * 4000,
    })), [w, h]
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p) => {
        const ty = useRef(new Animated.Value(0)).current;
        const op = useRef(new Animated.Value(0)).current;
        useEffect(() => {
          Animated.loop(Animated.sequence([
            Animated.delay(p.del),
            Animated.parallel([
              Animated.timing(ty, { toValue: -50, duration: p.dur, useNativeDriver: true }),
              Animated.sequence([
                Animated.timing(op, { toValue: 0.5, duration: p.dur * 0.25, useNativeDriver: true }),
                Animated.timing(op, { toValue: 0, duration: p.dur * 0.75, useNativeDriver: true }),
              ]),
            ]),
            Animated.timing(ty, { toValue: 0, duration: 0, useNativeDriver: true }),
          ])).start();
        }, []);
        return (
          <Animated.View key={p.id} style={{
            position: 'absolute', left: p.x, top: p.y,
            width: p.size, height: p.size, borderRadius: p.size / 2,
            backgroundColor: THEME.gold, opacity: op,
            transform: [{ translateY: ty }],
          }} />
        );
      })}
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📊 DATA
// ═══════════════════════════════════════════════════════════════
const ABOUT_DATA = [
  { icon: 'cut-outline' as const, title: 'Estilo Profesional', text: 'Barberos certificados con años de experiencia en las últimas tendencias.', color: THEME.gold },
  { icon: 'time-outline' as const, title: 'Puntualidad', text: 'Reserva tu cita y te atendemos a la hora exacta, sin esperas.', color: THEME.accent1 },
  { icon: 'star-outline' as const, title: 'Calidad Premium', text: 'Productos de primera línea y técnicas actualizadas constantemente.', color: THEME.goldDark },
  { icon: 'shield-checkmark-outline' as const, title: 'Higiene Total', text: 'Instrumentos esterilizados y protocolos de limpieza rigurosos.', color: '#7BC4A5' },
];

const FOOTER_DATA = {
  Servicios: ['Corte Clásico', 'Barba Premium', 'Fade & Blend', 'Afeitado Ritual'],
  Empresa: ['Sobre nosotros', 'Equipo', 'Blog', 'Empleo'],
  Soporte: ['Contacto', 'FAQ', 'Términos', 'Privacidad'],
};

// ═══════════════════════════════════════════════════════════════
// 🏠 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function WelcomeScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { isTablet, isSmall, isTiny, scale, width, height, wp } = useResponsive();
  const { hc } = useAccessible();

  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 900, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  // ── Animations ──
  const heroAnim = useAnimatedEntry(200);
  const aboutAnim = useAnimatedEntry(500);
  const contactAnim = useAnimatedEntry(700);
  const footerOpacity = useRef(new Animated.Value(0)).current;
  const [footerVisible, setFooterVisible] = useState(false);
  const logoPulse = usePulse();
  const logoFloat = useFloat();
  const cardAnims = ABOUT_DATA.map((_, i) => useAnimatedEntry(600 + i * 180));

  // ── Contact form ──
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 250 && !footerVisible) {
      setFooterVisible(true);
      Animated.timing(footerOpacity, {
        toValue: 1, duration: 800, useNativeDriver: true,
      }).start();
    }
  };

  const handleContact = () => {
    if (!name || !email || !message) {
      Alert.alert('Campos requeridos', 'Por favor, completa todos los campos.');
      return;
    }
    Alert.alert('✅ Mensaje enviado', 'Gracias por contactarnos.');
    setName(''); setEmail(''); setMessage('');
  };

  const inputStyle = (field: string): any => ({
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1.5,
    borderColor: focused === field ? `${THEME.gold}70` : 'rgba(255,255,255,0.07)',
    borderRadius: s(14),
    paddingHorizontal: s(16),
    paddingVertical: s(14),
    fontSize: s(14),
    color: THEME.text,
    ...(focused === field ? Platform.select({
      ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 14 },
      android: { elevation: 3 },
    }) : {}),
  });

  // ── Button sizing responsive ──
  const btnMaxWidth = isTablet ? s(200) : isSmall ? '100%' : wp(42);
  const btnPaddingV = s(14);
  const btnPaddingH = isSmall ? s(20) : s(28);
  const btnFontSize = isSmall ? s(14) : s(15);
  const btnIconSize = isSmall ? s(17) : s(18);
  const btnRadius = s(14);

  // ═════════════════════════ RENDER ═════════════════════════
  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      {/* ══════ BACKGROUND LAYERS ══════ */}
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#070A10', THEME.dark]}
        locations={[0, 0.2, 0.5, 0.8, 1]}
        style={StyleSheet.absoluteFill}
      />
      <WaveBackground width={width} height={height * 3} />
      <FloatingParticles width={width} height={height} />
      <GlowOrb size={s(280)} top={-100} right={-80} color={THEME.gold} delay={0} />
      <GlowOrb size={s(220)} bottom={height * 0.3} left={-110} color={THEME.accent1} delay={2000} />
      <GlowOrb size={s(180)} bottom={-50} right={-50} color={THEME.gold} delay={4000} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right', 'bottom']}>
        <ScrollView
          contentContainerStyle={{ paddingTop: insets.top, paddingBottom: s(20) }}
          showsVerticalScrollIndicator={false}
          bounces={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          <View style={maxContent}>

            {/* ═══════════════════════ HERO ═══════════════════════ */}
            <Animated.View style={{
              opacity: heroAnim.fade,
              transform: [{ translateY: heroAnim.translateY }, { scale: heroAnim.scale }],
              paddingTop: s(50),
              paddingBottom: s(40),
              paddingHorizontal: s(24),
              minHeight: isTablet ? 480 : isSmall ? 380 : 420,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              {/* Decorative lines */}
              <View style={{
                position: 'absolute', top: s(25), right: s(35),
                width: s(60), height: 1, backgroundColor: `${THEME.gold}12`,
                transform: [{ rotate: '45deg' }],
              }} />
              <View style={{
                position: 'absolute', bottom: s(35), left: s(30),
                width: s(40), height: 1, backgroundColor: `${THEME.gold}08`,
                transform: [{ rotate: '-30deg' }],
              }} />

              {/* ── Logo ── */}
              <Animated.View style={{
                transform: [{ translateY: logoFloat }, { scale: logoPulse }],
                marginBottom: s(24),
              }}>
                <GlassCard
                  style={{
                    width: s(88), height: s(88), borderRadius: s(44),
                    justifyContent: 'center', alignItems: 'center',
                  }}
                  borderColor={`${THEME.gold}25`}
                  glowColor={THEME.gold}
                  intensity={25}
                >
                  <Ionicons name="cut" size={s(42)} color={THEME.gold} />
                </GlassCard>
              </Animated.View>

              {/* ── Brand ── */}
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                marginBottom: s(8), gap: s(12),
              }}>
                <View style={{ width: s(28), height: 1.5, backgroundColor: `${THEME.gold}45` }} />
                <Text style={{
                  fontSize: isSmall ? s(30) : s(36),
                  fontWeight: '900', color: THEME.text,
                  letterSpacing: isSmall ? s(4) : s(7),
                  textAlign: 'center',
                }} maxFontSizeMultiplier={1.1}>
                  URBAN BLADE
                </Text>
                <View style={{ width: s(28), height: 1.5, backgroundColor: `${THEME.gold}45` }} />
              </View>

              {/* Accent */}
              <LinearGradient
                colors={[`${THEME.gold}00`, THEME.gold, `${THEME.gold}00`]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={{ width: s(70), height: 2.5, borderRadius: 2, marginBottom: s(18) }}
              />

              {/* Tagline */}
              <Text style={{
                fontSize: s(14), color: THEME.textSecondary,
                textAlign: 'center', lineHeight: s(23),
                maxWidth: isTablet ? 460 : '85%',
                marginBottom: s(36), letterSpacing: 0.3,
              }} maxFontSizeMultiplier={1.1}>
                Tu barbería de confianza.{'\n'}
                Reserva tu cita con los mejores barberos de la ciudad.
              </Text>

              {/* ══════ CTA BUTTONS ══════ */}
              <View style={{
                flexDirection: isSmall ? 'column' : 'row',
                gap: s(14),
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                maxWidth: isTablet ? 480 : '100%',
                paddingHorizontal: isSmall ? s(16) : s(24),
              }}>
                {/* Primary */}
                <AnimatedTouchable
                  onPress={() => navigation.navigate('Login')}
                  style={{
                    backgroundColor: THEME.gold,
                    borderRadius: btnRadius,
                    paddingVertical: btnPaddingV,
                    paddingHorizontal: btnPaddingH,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: s(8),
                    width: isSmall ? '100%' : undefined,
                    maxWidth: btnMaxWidth,
                    minWidth: isSmall ? undefined : s(160),
                    alignSelf: 'center',
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.gold,
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.4,
                        shadowRadius: 16,
                      },
                      android: { elevation: 10 },
                    }),
                  }}
                >
                  <Ionicons name="log-in-outline" size={btnIconSize} color={THEME.dark} />
                  <Text style={{
                    fontSize: btnFontSize, fontWeight: '800',
                    color: THEME.dark, letterSpacing: 0.6,
                  }}>Iniciar Sesión</Text>
                </AnimatedTouchable>

                {/* Secondary - Glass */}
                <AnimatedTouchable
                  onPress={() => navigation.navigate('Register')}
                  style={{
                    borderRadius: btnRadius, overflow: 'hidden',
                    width: isSmall ? '100%' : undefined,
                    maxWidth: btnMaxWidth,
                    minWidth: isSmall ? undefined : s(160),
                    alignSelf: 'center',
                  }}
                >
                  <GlassCard
                    style={{
                      paddingVertical: btnPaddingV,
                      paddingHorizontal: btnPaddingH,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: s(8),
                    }}
                    borderColor={`${THEME.gold}35`}
                    borderRadius={btnRadius}
                    intensity={18}
                  >
                    <Ionicons name="person-add-outline" size={btnIconSize} color={THEME.gold} />
                    <Text style={{
                      fontSize: btnFontSize, fontWeight: '700',
                      color: THEME.gold, letterSpacing: 0.5,
                    }}>Crear Cuenta</Text>
                  </GlassCard>
                </AnimatedTouchable>
              </View>
            </Animated.View>

            {/* ═══════════════════ WAVE DIVIDER ═══════════════════ */}
            <WaveSeparator width={width} />

            {/* ═══════════════════ QUIÉNES SOMOS ═══════════════════ */}
            <Animated.View style={{
              opacity: aboutAnim.fade,
              transform: [{ translateY: aboutAnim.translateY }],
              paddingHorizontal: s(20),
              paddingVertical: s(36),
            }}>
              {/* Header */}
              <View style={{ alignItems: 'center', marginBottom: s(32) }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(10), marginBottom: s(10) }}>
                  <LinearGradient
                    colors={[`${THEME.gold}00`, `${THEME.gold}50`]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: s(26), height: 2, borderRadius: 1 }}
                  />
                  <View style={{
                    width: s(28), height: s(28), borderRadius: s(7),
                    backgroundColor: `${THEME.gold}08`, borderWidth: 1,
                    borderColor: `${THEME.gold}18`,
                    justifyContent: 'center', alignItems: 'center',
                    transform: [{ rotate: '45deg' }],
                  }}>
                    <View style={{ transform: [{ rotate: '-45deg' }] }}>
                      <Ionicons name="diamond-outline" size={s(12)} color={THEME.gold} />
                    </View>
                  </View>
                  <LinearGradient
                    colors={[`${THEME.gold}50`, `${THEME.gold}00`]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: s(26), height: 2, borderRadius: 1 }}
                  />
                </View>

                <Text style={{
                  fontSize: isSmall ? s(24) : s(28), fontWeight: '800',
                  color: THEME.text, textAlign: 'center',
                  letterSpacing: 1.5, textTransform: 'uppercase',
                }} maxFontSizeMultiplier={1.1}>
                  ¿Quiénes Somos?
                </Text>

                <LinearGradient
                  colors={[`${THEME.gold}00`, THEME.gold, `${THEME.gold}00`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ width: s(50), height: 2.5, borderRadius: 2, marginTop: s(12), marginBottom: s(14) }}
                />

                <Text style={{
                  fontSize: s(13), color: THEME.textSecondary,
                  textAlign: 'center', lineHeight: s(21),
                  maxWidth: isTablet ? 500 : '90%', letterSpacing: 0.2,
                }} maxFontSizeMultiplier={1.1}>
                  En Urban Blade combinamos tradición y modernidad para ofrecerte la mejor experiencia en barbería.
                </Text>
              </View>

              {/* Cards */}
              <View style={{
                flexDirection: 'row', flexWrap: 'wrap',
                justifyContent: 'center', gap: s(14),
                paddingHorizontal: isSmall ? 0 : s(4),
              }}>
                {ABOUT_DATA.map((item, i) => {
                  const ca = cardAnims[i];
                  const cardWidth = isTablet
                    ? '46%'
                    : isSmall
                      ? '100%'
                      : `${Math.min(47, (width - s(60)) / width * 50)}%`;

                  return (
                    <Animated.View key={i} style={{
                      opacity: ca.fade,
                      transform: [{ translateY: ca.translateY }, { scale: ca.scale }],
                      width: cardWidth as any,
                    }}>
                      <GlassCard
                        style={{
                          padding: s(20), alignItems: 'center',
                          minHeight: s(175), justifyContent: 'center',
                        }}
                        borderColor={`${item.color}15`}
                        glowColor={item.color}
                        borderRadius={s(20)}
                        intensity={18}
                      >
                        <LinearGradient
                          colors={[`${item.color}10`, 'transparent']}
                          style={{
                            position: 'absolute', top: 0, right: 0,
                            width: s(70), height: s(70),
                            borderTopRightRadius: s(20),
                          }}
                        />
                        <View style={{
                          width: s(52), height: s(52), borderRadius: s(15),
                          backgroundColor: `${item.color}0D`,
                          borderWidth: 1, borderColor: `${item.color}22`,
                          justifyContent: 'center', alignItems: 'center',
                          marginBottom: s(14),
                        }}>
                          <Ionicons name={item.icon} size={s(24)} color={item.color} />
                        </View>
                        <Text style={{
                          fontSize: s(14), fontWeight: '700', color: THEME.text,
                          textAlign: 'center', marginBottom: s(6), letterSpacing: 0.4,
                        }} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={{
                          fontSize: s(11.5), color: THEME.textSecondary,
                          textAlign: 'center', lineHeight: s(18),
                        }}>
                          {item.text}
                        </Text>
                      </GlassCard>
                    </Animated.View>
                  );
                })}
              </View>
            </Animated.View>

            {/* ═══════════════════ WAVE DIVIDER ═══════════════════ */}
            <WaveSeparator width={width} color={THEME.accent1} flip />

            {/* ═══════════════════ CONTÁCTANOS ═══════════════════ */}
            <Animated.View style={{
              opacity: contactAnim.fade,
              transform: [{ translateY: contactAnim.translateY }],
              paddingHorizontal: s(20),
              paddingVertical: s(36),
            }}>
              {/* Header */}
              <View style={{ alignItems: 'center', marginBottom: s(28) }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(10), marginBottom: s(10) }}>
                  <LinearGradient
                    colors={[`${THEME.gold}00`, `${THEME.gold}50`]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: s(26), height: 2, borderRadius: 1 }}
                  />
                  <View style={{
                    width: s(28), height: s(28), borderRadius: s(14),
                    backgroundColor: `${THEME.gold}08`, borderWidth: 1,
                    borderColor: `${THEME.gold}18`,
                    justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Ionicons name="mail-outline" size={s(12)} color={THEME.gold} />
                  </View>
                  <LinearGradient
                    colors={[`${THEME.gold}50`, `${THEME.gold}00`]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: s(26), height: 2, borderRadius: 1 }}
                  />
                </View>

                <Text style={{
                  fontSize: isSmall ? s(24) : s(28), fontWeight: '800',
                  color: THEME.text, textAlign: 'center',
                  letterSpacing: 1.5, textTransform: 'uppercase',
                }} maxFontSizeMultiplier={1.1}>
                  Contáctanos
                </Text>

                <LinearGradient
                  colors={[`${THEME.gold}00`, THEME.gold, `${THEME.gold}00`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ width: s(50), height: 2.5, borderRadius: 2, marginTop: s(12), marginBottom: s(14) }}
                />

                <Text style={{
                  fontSize: s(13), color: THEME.textSecondary,
                  textAlign: 'center', lineHeight: s(21),
                  maxWidth: isTablet ? 460 : '90%',
                }} maxFontSizeMultiplier={1.1}>
                  ¿Tienes preguntas? Escríbenos y te responderemos lo antes posible.
                </Text>
              </View>

              {/* Form */}
              <GlassCard
                style={{
                  padding: s(24),
                  maxWidth: isTablet ? 560 : '100%',
                  alignSelf: 'center', width: '100%',
                }}
                borderColor={`${THEME.gold}10`}
                glowColor={THEME.gold}
                borderRadius={s(24)}
                intensity={22}
              >
                <LinearGradient
                  colors={[`${THEME.gold}00`, `${THEME.gold}20`, `${THEME.gold}00`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{
                    position: 'absolute', top: 0,
                    left: s(35), right: s(35), height: 2, borderRadius: 1,
                  }}
                />

                {/* Name */}
                <View style={{ marginBottom: s(18) }}>
                  <Text style={{
                    fontSize: s(11), fontWeight: '700', color: THEME.textSecondary,
                    marginBottom: s(8), letterSpacing: 1, textTransform: 'uppercase',
                  }}>
                    <Ionicons name="person-outline" size={s(10)} color={THEME.gold} /> {'  '}Nombre
                  </Text>
                  <TextInput
                    style={inputStyle('name')}
                    placeholder="Tu nombre completo"
                    placeholderTextColor={THEME.textMuted}
                    value={name} onChangeText={setName}
                    onFocus={() => setFocused('name')}
                    onBlur={() => setFocused(null)}
                  />
                </View>

                {/* Email */}
                <View style={{ marginBottom: s(18) }}>
                  <Text style={{
                    fontSize: s(11), fontWeight: '700', color: THEME.textSecondary,
                    marginBottom: s(8), letterSpacing: 1, textTransform: 'uppercase',
                  }}>
                    <Ionicons name="mail-outline" size={s(10)} color={THEME.gold} /> {'  '}Correo electrónico
                  </Text>
                  <TextInput
                    style={inputStyle('email')}
                    placeholder="ejemplo@correo.com"
                    placeholderTextColor={THEME.textMuted}
                    value={email} onChangeText={setEmail}
                    keyboardType="email-address" autoCapitalize="none"
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                  />
                </View>

                {/* Message */}
                <View style={{ marginBottom: s(24) }}>
                  <Text style={{
                    fontSize: s(11), fontWeight: '700', color: THEME.textSecondary,
                    marginBottom: s(8), letterSpacing: 1, textTransform: 'uppercase',
                  }}>
                    <Ionicons name="chatbubble-outline" size={s(10)} color={THEME.gold} /> {'  '}Mensaje
                  </Text>
                  <TextInput
                    style={{
                      ...inputStyle('message'),
                      minHeight: s(120), textAlignVertical: 'top', paddingTop: s(14),
                    }}
                    placeholder="¿En qué podemos ayudarte?"
                    placeholderTextColor={THEME.textMuted}
                    value={message} onChangeText={setMessage}
                    multiline numberOfLines={4}
                    onFocus={() => setFocused('message')}
                    onBlur={() => setFocused(null)}
                  />
                </View>

                {/* Submit */}
                <AnimatedTouchable
                  onPress={handleContact}
                  style={{
                    backgroundColor: THEME.gold, borderRadius: s(14),
                    paddingVertical: s(15), paddingHorizontal: s(28),
                    flexDirection: 'row', alignItems: 'center',
                    justifyContent: 'center', gap: s(8), width: '100%',
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.gold,
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.35, shadowRadius: 16,
                      },
                      android: { elevation: 8 },
                    }),
                  }}
                >
                  <Ionicons name="send-outline" size={s(16)} color={THEME.dark} />
                  <Text style={{
                    fontSize: s(15), fontWeight: '800',
                    color: THEME.dark, letterSpacing: 0.5,
                  }}>Enviar Mensaje</Text>
                </AnimatedTouchable>
              </GlassCard>
            </Animated.View>

            {/* ═══════════════════ FOOTER ═══════════════════ */}
            <Animated.View style={{ opacity: footerOpacity, marginTop: s(24) }}>
              <WaveSeparator width={width} flip />

              <GlassCard
                style={{
                  paddingTop: s(36), paddingBottom: s(24),
                  paddingHorizontal: s(20),
                }}
                borderColor={`${THEME.gold}06`}
                borderRadius={0}
                intensity={12}
              >
                <View style={{
                  flexDirection: isTablet ? 'row' : 'column',
                  gap: s(28), marginBottom: s(32),
                }}>
                  {/* Brand */}
                  <View style={{ flex: isTablet ? 1.3 : undefined, marginBottom: isTablet ? 0 : s(6) }}>
                    <View style={{
                      flexDirection: 'row', alignItems: 'center',
                      gap: s(10), marginBottom: s(14),
                    }}>
                      <View style={{
                        width: s(36), height: s(36), borderRadius: s(10),
                        backgroundColor: `${THEME.gold}0D`,
                        justifyContent: 'center', alignItems: 'center',
                        borderWidth: 1, borderColor: `${THEME.gold}18`,
                      }}>
                        <Ionicons name="cut" size={s(18)} color={THEME.gold} />
                      </View>
                      <Text style={{
                        fontSize: s(17), fontWeight: '800',
                        color: THEME.text, letterSpacing: 2.5,
                      }}>URBAN BLADE</Text>
                    </View>
                    <Text style={{
                      lineHeight: s(20), fontSize: s(12),
                      color: THEME.textSecondary, maxWidth: isTablet ? 280 : '95%',
                    }}>
                      La mejor experiencia en barbería. Reserva tu cita con barberos profesionales.
                    </Text>
                  </View>

                  {/* Links */}
                  <View style={{
                    flexDirection: 'row', flex: isTablet ? 2 : undefined,
                    gap: s(16), flexWrap: 'wrap',
                  }}>
                    {Object.entries(FOOTER_DATA).map(([key, links]) => (
                      <View key={key} style={{ flex: 1, minWidth: isTiny ? '45%' : s(95) }}>
                        <Text style={{
                          fontSize: s(12), fontWeight: '700', color: THEME.text,
                          textTransform: 'uppercase', letterSpacing: 1,
                          marginBottom: s(12),
                        }}>{key}</Text>
                        <LinearGradient
                          colors={[THEME.gold, `${THEME.gold}00`]}
                          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                          style={{ width: s(22), height: 1.5, borderRadius: 1, marginBottom: s(10) }}
                        />
                        {links.map(l => (
                          <TouchableOpacity key={l} activeOpacity={0.7}>
                            <Text style={{
                              fontSize: s(12), color: THEME.textSecondary,
                              marginBottom: s(9),
                            }}>{l}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    ))}
                  </View>
                </View>

                {/* Divider */}
                <LinearGradient
                  colors={[`${THEME.gold}00`, `${THEME.gold}12`, `${THEME.gold}00`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ width: '100%', height: 1, marginBottom: s(20) }}
                />

                {/* Socials + Copyright */}
                <View style={{ alignItems: 'center', gap: s(16) }}>
                  <View style={{ flexDirection: 'row', gap: s(12) }}>
                    {['logo-instagram', 'logo-facebook', 'logo-tiktok'].map(icon => (
                      <TouchableOpacity key={icon} activeOpacity={0.7}>
                        <GlassCard
                          style={{
                            width: s(42), height: s(42),
                            justifyContent: 'center', alignItems: 'center',
                          }}
                          borderColor={`${THEME.gold}12`}
                          borderRadius={s(12)}
                          intensity={12}
                        >
                          <Ionicons name={icon as any} size={s(19)} color={THEME.gold} />
                        </GlassCard>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={{
                    textAlign: 'center', fontSize: s(11),
                    color: THEME.textMuted, letterSpacing: 0.3,
                  }}>
                    © 2025 Urban Blade. Todos los derechos reservados.
                  </Text>
                </View>
              </GlassCard>
            </Animated.View>

          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
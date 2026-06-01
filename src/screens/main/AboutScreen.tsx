import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, {
  Path,
  Defs,
  Circle,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import { useAccessible } from '../../context/AccessibilityContext';

const THEME = {
  dark: '#06090F',
  darkAlt: '#0C1117',
  surface: '#111820',
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.08)',
  gold: '#D4A574',
  goldLight: '#E8C9A0',
  goldDark: '#B8895A',
  text: '#F5F0EB',
  textSec: 'rgba(245,240,235,0.68)',
  textMuted: 'rgba(245,240,235,0.34)',
  accent1: '#6B8FD4',
  accent2: '#E8C547',
  accent3: '#5CE1E6',
  accent4: '#FF7A5C',
  accent5: '#A78BFA',
  success: '#4AE88B',
  error: '#E85454',
};

const VALUES = [
  { icon: 'cut-outline', label: 'Calidad sin compromiso', color: THEME.accent2 },
  { icon: 'time-outline', label: 'Respeto por tu tiempo', color: THEME.accent3 },
  { icon: 'people-outline', label: 'Trato personalizado', color: THEME.accent5 },
  { icon: 'trending-up-outline', label: 'Mejora continua', color: THEME.accent4 },
];

const TEAM = [
  { name: 'Miguel', spec: 'Fades', color: THEME.accent2 },
  { name: 'Carlos', spec: 'Barba', color: THEME.accent3 },
  { name: 'Luis', spec: 'Moderno', color: THEME.accent5 },
  { name: 'Andrés', spec: 'Clásico', color: THEME.accent4 },
];

// ─── HOOKS ───
function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isSmall = width < 375;
  const isTiny = width < 340;
  const scale = (base: number) => {
    if (isTablet) return base * 1.12;
    if (isTiny) return base * 0.84;
    if (isSmall) return base * 0.92;
    return base;
  };
  return { width, height, isTablet, isSmall, isTiny, scale };
}

const useAnimatedEntry = (delay = 0) => {
  const fade = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(28)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 800, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 750, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { fade, translateY };
};

const useFloatAnim = (duration = 9000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return anim;
};

const usePulse = () => {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return pulse;
};

// ─── BACKGROUND ───
const AmbientBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const a1 = useFloatAnim(10000);
  const a2 = useFloatAnim(14000);
  const a3 = useFloatAnim(18000);

  const tx1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-20, 20] });
  const ty1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-12, 12] });
  const tx2 = a2.interpolate({ inputRange: [0, 1], outputRange: [18, -18] });
  const ty2 = a2.interpolate({ inputRange: [0, 1], outputRange: [10, -14] });
  const tx3 = a3.interpolate({ inputRange: [0, 1], outputRange: [-14, 22] });
  const ty3 = a3.interpolate({ inputRange: [0, 1], outputRange: [14, -10] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View
        style={{
          position: 'absolute', top: -50, right: -70,
          width: w * 0.7, height: w * 0.7, borderRadius: w,
          opacity: 0.25,
          transform: [{ translateX: tx1 }, { translateY: ty1 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(212,165,116,0.22)', 'rgba(167,139,250,0.06)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', bottom: h * 0.2, left: -80,
          width: w * 0.65, height: w * 0.65, borderRadius: w,
          opacity: 0.22,
          transform: [{ translateX: tx2 }, { translateY: ty2 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(92,225,230,0.18)', 'rgba(107,143,212,0.06)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', top: h * 0.4, right: -60,
          width: w * 0.5, height: w * 0.5, borderRadius: w,
          opacity: 0.18,
          transform: [{ translateX: tx3 }, { translateY: ty3 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(255,122,92,0.16)', 'rgba(232,197,71,0.05)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

// ─── HERO SVG ───
const HeroDecoration = ({ width: w, height: h }: { width: number; height: number }) => (
  <Svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice">
    <Defs>
      <SvgLinearGradient id="heroBg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor={THEME.darkAlt} stopOpacity="1" />
        <Stop offset="1" stopColor={THEME.surface} stopOpacity="1" />
      </SvgLinearGradient>
      <SvgLinearGradient id="heroAccent" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.15" />
        <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.06" />
      </SvgLinearGradient>
    </Defs>

    <Path d={`M0,0 L${w},0 L${w},${h} L0,${h} Z`} fill="url(#heroBg)" />

    {/* Líneas decorativas */}
    <Path d={`M0,${h * 0.3} Q${w * 0.25},${h * 0.15} ${w * 0.5},${h * 0.3} T${w},${h * 0.25}`} stroke={`${THEME.gold}18`} strokeWidth="1" fill="none" />
    <Path d={`M0,${h * 0.6} Q${w * 0.3},${h * 0.45} ${w * 0.6},${h * 0.6} T${w},${h * 0.55}`} stroke={`${THEME.accent5}14`} strokeWidth="1" fill="none" />
    <Path d={`M0,${h * 0.85} Q${w * 0.35},${h * 0.72} ${w * 0.7},${h * 0.85} T${w},${h * 0.8}`} stroke={`${THEME.accent3}12`} strokeWidth="1" fill="none" />

    {/* Círculos */}
    <Circle cx={w * 0.15} cy={h * 0.2} r={3} fill={`${THEME.gold}30`} />
    <Circle cx={w * 0.85} cy={h * 0.35} r={2.5} fill={`${THEME.accent5}25`} />
    <Circle cx={w * 0.7} cy={h * 0.75} r={2} fill={`${THEME.accent3}22`} />
    <Circle cx={w * 0.25} cy={h * 0.8} r={3.5} fill={`${THEME.gold}20`} />

    {/* Glow central */}
    <Circle cx={w * 0.5} cy={h * 0.48} r={w * 0.22} fill="url(#heroAccent)" />
  </Svg>
);

// ─── GLASS CARD ───
const GlassCard = ({
  children, style, intensity = 16, borderColor, borderRadius: br = 20, glowColor,
}: any) => {
  const isIOS = Platform.OS === 'ios';
  const containerStyle = [{
    borderRadius: br,
    overflow: 'hidden' as const,
    borderWidth: 1,
    borderColor: borderColor || THEME.glassBorder,
    backgroundColor: 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: glowColor || '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: glowColor ? 0.18 : 0.1,
        shadowRadius: 18,
      },
      android: { elevation: 5 },
    }),
  }, style];

  if (isIOS) {
    return (
      <View style={containerStyle}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: THEME.glass }]} />
        <LinearGradient
          colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.015)', 'transparent']}
          style={[StyleSheet.absoluteFill, { height: '40%' }]}
        />
        {children}
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      <LinearGradient
        colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

const AnimatedTouchable = ({ onPress, style, children, disabled, activeOpacity = 0.88, ...rest }: any) => {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: sc }], flex: style?.flex }}>
      <TouchableOpacity
        onPress={onPress} disabled={disabled} activeOpacity={activeOpacity}
        onPressIn={() => !disabled && Animated.spring(sc, { toValue: 0.97, friction: 5, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(sc, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start()}
        style={style} {...rest}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── SCREEN ───
export default function AboutScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { accessibleMode } = useAccessible();
  const { width, height, isTablet, scale } = useResponsive();
  const s = (v: number) => scale(v);

  const headerAnim = useAnimatedEntry(0);
  const heroAnim = useAnimatedEntry(100);
  const contentAnim = useAnimatedEntry(200);
  const teamAnim = useAnimatedEntry(350);
  const pulse = usePulse();

  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />
      <AmbientBackground width={width} height={height} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      {/* ── HEADER ── */}
      <Animated.View style={{
        paddingTop: insets.top + s(14),
        paddingHorizontal: s(20),
        paddingBottom: s(10),
        opacity: headerAnim.fade,
        transform: [{ translateY: headerAnim.translateY }],
        ...maxContent,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(14) }}>
          <AnimatedTouchable onPress={() => navigation.goBack()} accessibilityLabel="Volver">
            <GlassCard
              style={{ width: s(44), height: s(44), justifyContent: 'center', alignItems: 'center' }}
              borderColor={`${THEME.gold}15`} borderRadius={s(14)} intensity={14}
            >
              <Ionicons name="arrow-back" size={s(20)} color={THEME.text} />
            </GlassCard>
          </AnimatedTouchable>

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{ fontSize: s(22), fontWeight: '800', color: THEME.text, letterSpacing: 0.3 }}
              numberOfLines={1} maxFontSizeMultiplier={1.2}
            >
              Sobre Nosotros
            </Text>
            <Text
              style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }}
              maxFontSizeMultiplier={1.2}
            >
              Conoce nuestra historia
            </Text>
          </View>

          <GlassCard
            style={{ paddingHorizontal: s(12), paddingVertical: s(8), alignItems: 'center' }}
            borderColor={`${THEME.gold}24`} borderRadius={s(12)} intensity={14}
          >
            <Text
              style={{ color: THEME.gold, fontSize: s(11), fontWeight: '800', letterSpacing: 0.4 }}
              maxFontSizeMultiplier={1.1}
            >
              v1.0.0
            </Text>
          </GlassCard>
        </View>
      </Animated.View>

      {/* ── SCROLL ── */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: s(8), paddingBottom: insets.bottom + s(40) }}
      >
        <View style={{ paddingHorizontal: s(20), ...maxContent }}>

          {/* ═══ HERO ═══ */}
          <Animated.View style={{
            opacity: heroAnim.fade,
            transform: [{ translateY: heroAnim.translateY }],
          }}>
            <GlassCard
              style={{ height: s(190), overflow: 'hidden', marginBottom: s(18) }}
              borderColor={`${THEME.gold}22`} borderRadius={s(22)}
              glowColor={THEME.gold} intensity={14}
            >
              <View style={StyleSheet.absoluteFill}>
                <HeroDecoration width={width} height={s(190)} />
              </View>

              <LinearGradient
                colors={['transparent', 'rgba(6,9,15,0.4)', 'rgba(6,9,15,0.85)']}
                style={StyleSheet.absoluteFill}
              />

              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                {/* Anillo pulsante */}
                <Animated.View style={{
                  position: 'absolute',
                  width: s(90), height: s(90), borderRadius: s(45),
                  backgroundColor: `${THEME.gold}12`,
                  borderWidth: 1, borderColor: `${THEME.gold}25`,
                  transform: [{ scale: pulse }],
                }} />

                {/* Icono central */}
                <View style={{
                  width: s(62), height: s(62), borderRadius: s(20),
                  backgroundColor: `${THEME.gold}20`,
                  borderWidth: 2, borderColor: THEME.gold,
                  alignItems: 'center', justifyContent: 'center',
                  ...Platform.select({
                    ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.5, shadowRadius: 16 },
                    android: { elevation: 10 },
                  }),
                }}>
                  <Ionicons name="cut" size={s(30)} color={THEME.gold} />
                </View>
              </View>

              {/* Nombre inferior */}
              <View style={{
                position: 'absolute', bottom: s(16), left: s(16), right: s(16),
                alignItems: 'center',
              }}>
                <Text style={{
                  fontSize: s(20), fontWeight: '800', color: THEME.text, letterSpacing: 1,
                }} maxFontSizeMultiplier={1.2}>
                  Urban Blade
                </Text>
                <Text style={{
                  fontSize: s(11), color: THEME.textSec, marginTop: s(3),
                  fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase',
                }} maxFontSizeMultiplier={1.2}>
                  Barbería Premium · Desde 2020
                </Text>
              </View>
            </GlassCard>
          </Animated.View>

          {/* ═══ NUESTRA HISTORIA ═══ */}
          <Animated.View style={{
            opacity: contentAnim.fade,
            transform: [{ translateY: contentAnim.translateY }],
          }}>
            {/* Section label */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(12) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.gold, borderRadius: s(2) }} />
              <Ionicons name="book-outline" size={s(15)} color={THEME.gold} />
              <Text style={{
                fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase',
              }} maxFontSizeMultiplier={1.2}>
                Nuestra Historia
              </Text>
            </View>

            <GlassCard
              style={{ padding: s(18), marginBottom: s(22) }}
              borderColor={`${THEME.gold}14`} borderRadius={s(18)} intensity={14}
            >
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: s(14) }}>
                <View style={{
                  width: s(44), height: s(44), borderRadius: s(14),
                  backgroundColor: `${THEME.gold}14`, borderWidth: 1, borderColor: `${THEME.gold}28`,
                  alignItems: 'center', justifyContent: 'center', marginTop: s(2),
                }}>
                  <Ionicons name="sparkles" size={s(20)} color={THEME.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    color: THEME.textSec, fontSize: s(13), lineHeight: s(21),
                  }} maxFontSizeMultiplier={1.3}>
                    Fundada en 2020, Urban Blade nació con la misión de ofrecer cortes de alta calidad
                    en un ambiente moderno y accesible. Lo que comenzó como una pequeña barbería se ha
                    convertido en el destino favorito de quienes buscan estilo, precisión y una
                    experiencia única.
                  </Text>
                </View>
              </View>
            </GlassCard>

            {/* ═══ VALORES ═══ */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(12) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.accent5, borderRadius: s(2) }} />
              <Ionicons name="diamond-outline" size={s(15)} color={THEME.accent5} />
              <Text style={{
                fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase',
              }} maxFontSizeMultiplier={1.2}>
                Nuestros Valores
              </Text>
            </View>

            <View style={{
              flexDirection: 'row', flexWrap: 'wrap',
              gap: s(10), marginBottom: s(22),
            }}>
              {VALUES.map((v) => (
                <GlassCard
                  key={v.label}
                  style={{
                    width: (width - s(50)) / 2,
                    padding: s(16),
                    alignItems: 'center',
                  }}
                  borderColor={`${v.color}20`}
                  borderRadius={s(16)}
                  intensity={12}
                >
                  <View style={{
                    width: s(46), height: s(46), borderRadius: s(14),
                    backgroundColor: `${v.color}14`, borderWidth: 1, borderColor: `${v.color}30`,
                    alignItems: 'center', justifyContent: 'center', marginBottom: s(10),
                    ...Platform.select({
                      ios: { shadowColor: v.color, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10 },
                      android: { elevation: 4 },
                    }),
                  }}>
                    <Ionicons name={v.icon as any} size={s(22)} color={v.color} />
                  </View>
                  <Text style={{
                    fontWeight: '700', color: THEME.text, fontSize: s(12),
                    textAlign: 'center', lineHeight: s(17), letterSpacing: 0.2,
                  }} maxFontSizeMultiplier={1.25}>
                    {v.label}
                  </Text>
                </GlassCard>
              ))}
            </View>
          </Animated.View>

          {/* ═══ EQUIPO ═══ */}
          <Animated.View style={{
            opacity: teamAnim.fade,
            transform: [{ translateY: teamAnim.translateY }],
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(12) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.accent3, borderRadius: s(2) }} />
              <Ionicons name="people-outline" size={s(15)} color={THEME.accent3} />
              <Text style={{
                fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase',
              }} maxFontSizeMultiplier={1.2}>
                Nuestro Equipo
              </Text>

              <View style={{ marginLeft: 'auto' }}>
                <GlassCard
                  style={{ paddingHorizontal: s(10), paddingVertical: s(6) }}
                  borderColor={`${THEME.accent3}25`} borderRadius={s(10)} intensity={10}
                >
                  <Text style={{
                    color: THEME.accent3, fontSize: s(11), fontWeight: '800',
                  }} maxFontSizeMultiplier={1.1}>
                    {TEAM.length} barberos
                  </Text>
                </GlassCard>
              </View>
            </View>

            <GlassCard
              style={{ padding: s(14), marginBottom: s(22) }}
              borderColor={`${THEME.accent3}14`} borderRadius={s(18)} intensity={14}
            >
              <View style={{ flexDirection: 'row', gap: s(8) }}>
                {TEAM.map((t) => (
                  <View key={t.name} style={{ flex: 1, alignItems: 'center' }}>
                    <View style={{
                      width: s(56), height: s(56), borderRadius: s(18),
                      backgroundColor: `${t.color}14`, borderWidth: 1.5, borderColor: `${t.color}30`,
                      alignItems: 'center', justifyContent: 'center', marginBottom: s(8),
                      ...Platform.select({
                        ios: { shadowColor: t.color, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },
                        android: { elevation: 4 },
                      }),
                    }}>
                      <Ionicons name="person" size={s(24)} color={t.color} />
                    </View>

                    <Text style={{
                      fontWeight: '700', color: THEME.text, fontSize: s(12),
                      letterSpacing: 0.2, marginBottom: s(2),
                    }} maxFontSizeMultiplier={1.2}>
                      {t.name}
                    </Text>

                    <View style={{
                      paddingHorizontal: s(8), paddingVertical: s(3),
                      borderRadius: s(8), backgroundColor: `${t.color}12`,
                    }}>
                      <Text style={{
                        color: t.color, fontSize: s(10), fontWeight: '700', letterSpacing: 0.3,
                      }} maxFontSizeMultiplier={1.1}>
                        {t.spec}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* ═══ MISIÓN CARD ═══ */}
            <GlassCard
              style={{
                flexDirection: 'row', alignItems: 'center',
                padding: s(14), gap: s(12), marginBottom: s(22),
              }}
              borderColor={`${THEME.accent1}16`} borderRadius={s(16)} intensity={12}
            >
              <View style={{
                width: s(42), height: s(42), borderRadius: s(13),
                backgroundColor: `${THEME.accent1}14`, borderWidth: 1, borderColor: `${THEME.accent1}25`,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Ionicons name="flag-outline" size={s(20)} color={THEME.accent1} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={{
                  color: THEME.text, fontSize: s(13), fontWeight: '700', marginBottom: s(3),
                }} maxFontSizeMultiplier={1.2}>
                  Nuestra Misión
                </Text>
                <Text style={{
                  color: THEME.textSec, fontSize: s(11), lineHeight: s(17),
                }} maxFontSizeMultiplier={1.25}>
                  Ofrecer una experiencia de barbería premium, accesible para todos, donde cada cliente
                  se sienta en casa.
                </Text>
              </View>
            </GlassCard>

            {/* ═══ FOOTER VERSION ═══ */}
            <View style={{ alignItems: 'center', paddingVertical: s(10) }}>
              <GlassCard
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: s(8),
                  paddingHorizontal: s(16), paddingVertical: s(10),
                }}
                borderColor={`${THEME.gold}12`} borderRadius={s(12)} intensity={10}
              >
                <Ionicons name="code-slash-outline" size={s(14)} color={THEME.textMuted} />
                <Text style={{
                  color: THEME.textMuted, fontSize: s(11), fontWeight: '600', letterSpacing: 0.3,
                }} maxFontSizeMultiplier={1.1}>
                  Urban Blade · v1.0.0
                </Text>
              </GlassCard>
            </View>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}
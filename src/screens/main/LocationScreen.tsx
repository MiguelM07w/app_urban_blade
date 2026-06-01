import React, { useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  Linking,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, {
  Path,
  Defs,
  Stop,
  Circle,
  LinearGradient as SvgLinearGradient,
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
  textSec: 'rgba(245,240,235,0.60)',
  textMuted: 'rgba(245,240,235,0.30)',
  accent1: '#6B8FD4',
  accent2: '#E8C547',
  accent3: '#5CE1E6',
  accent4: '#FF7A5C',
  accent5: '#A78BFA',
  success: '#4AE88B',
  warning: '#FF9800',
  error: '#E85454',
  whatsapp: '#25D366',
  instagram: '#E4405F',
  facebook: '#1877F2',
};

// ─── HOOKS ───
function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isSmall = width < 375;
  const isTiny = width < 340;
  const scale = (base: number) => {
    if (isTablet) return base * 1.12;
    if (isTiny) return base * 0.82;
    if (isSmall) return base * 0.9;
    return base;
  };
  return { isTablet, isSmall, isTiny, scale, width, height };
}

const useContinuousAnim = (duration = 8000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })).start();
  }, []);
  return anim;
};

const useAnimatedEntry = (delay = 0) => {
  const fade = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 900, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 800, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { fade, translateY };
};

const usePulse = () => {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.2, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return pulse;
};

// ═══════════════════════════════════════════════════════════
//   FONDO CREATIVO: OLAS FLUIDAS MULTICAPA
// ═══════════════════════════════════════════════════════════
const DynamicWavesBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousAnim(9000);
  const wave2 = useContinuousAnim(13000);
  const wave3 = useContinuousAnim(17000);
  const wave4 = useContinuousAnim(21000);
  const wave5 = useContinuousAnim(25000);
  const verticalFlow = useContinuousAnim(15000);

  const tx1 = wave1.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -40, -80, -40, 0] });
  const tx2 = wave2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 60, 0] });
  const tx3 = wave3.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, -50, 30, 0] });
  const tx4 = wave4.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -70, 0] });
  const tx5 = wave5.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 90, 0] });
  const ty1 = verticalFlow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -12, 0] });
  const ty2 = verticalFlow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 8, 0] });
  const scale1 = wave2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.05, 1] });
  const rotate3 = wave3.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '3deg'] });

  const svgW = w + 200;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={{ position: 'absolute', top: -60, left: -100, transform: [{ translateX: tx5 }, { translateY: ty2 }], opacity: 0.5 }}>
        <Svg width={svgW} height={h * 0.55} viewBox={`0 0 ${svgW} ${h * 0.55}`}>
          <Defs>
            <SvgLinearGradient id="topAmbient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0.05" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,0 L0,${h * 0.32} C${svgW * 0.2},${h * 0.42} ${svgW * 0.35},${h * 0.22} ${svgW * 0.5},${h * 0.3} S${svgW * 0.8},${h * 0.4} ${svgW},${h * 0.28} L${svgW},0 Z`} fill="url(#topAmbient)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: h * 0.05, left: -150, transform: [{ translateX: tx4 }], opacity: 0.35 }}>
        <Svg width={svgW + 100} height={h * 0.4} viewBox={`0 0 ${svgW + 100} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="topSecondary" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.accent3} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.18} C${svgW * 0.15},${h * 0.08} ${svgW * 0.3},${h * 0.28} ${svgW * 0.5},${h * 0.18} S${svgW * 0.75},${h * 0.08} ${svgW + 100},${h * 0.2} L${svgW + 100},0 L0,0 Z`} fill="url(#topSecondary)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: h * 0.3, left: -120, transform: [{ translateX: tx3 }, { translateY: ty1 }, { rotate: rotate3 }], opacity: 0.3 }}>
        <Svg width={svgW} height={h * 0.5} viewBox={`0 0 ${svgW} ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="midWave" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.25} C${svgW * 0.2},${h * 0.15} ${svgW * 0.4},${h * 0.35} ${svgW * 0.6},${h * 0.25} S${svgW * 0.85},${h * 0.15} ${svgW},${h * 0.28} L${svgW},${h * 0.5} L0,${h * 0.5} Z`} fill="url(#midWave)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', bottom: h * 0.05, left: -100, transform: [{ translateX: tx2 }, { scale: scale1 }], opacity: 0.45 }}>
        <Svg width={svgW} height={h * 0.45} viewBox={`0 0 ${svgW} ${h * 0.45}`}>
          <Defs>
            <SvgLinearGradient id="bottomFlow" x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.4" stopColor={THEME.accent2} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.2} C${svgW * 0.18},${h * 0.05} ${svgW * 0.35},${h * 0.3} ${svgW * 0.5},${h * 0.15} S${svgW * 0.75},${h * 0.3} ${svgW},${h * 0.18} L${svgW},${h * 0.45} L0,${h * 0.45} Z`} fill="url(#bottomFlow)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', bottom: -40, left: -80, transform: [{ translateX: tx1 }, { translateY: ty2 }], opacity: 0.6 }}>
        <Svg width={svgW} height={h * 0.4} viewBox={`0 0 ${svgW} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="bottomMain" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.goldDark} stopOpacity="0.07" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.15} C${svgW * 0.12},${h * 0.02} ${svgW * 0.28},${h * 0.25} ${svgW * 0.42},${h * 0.12} S${svgW * 0.65},${h * 0.28} ${svgW * 0.78},${h * 0.15} S${svgW * 0.95},${h * 0.05} ${svgW},${h * 0.12} L${svgW},${h * 0.4} L0,${h * 0.4} Z`} fill="url(#bottomMain)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', right: -100, top: h * 0.25, transform: [{ translateX: tx1 }], opacity: 0.4 }}>
        <Svg width={250} height={h * 0.5} viewBox={`0 0 250 ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="sideGlow" x1="1" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M250,0 C200,${h * 0.1} 230,${h * 0.2} 180,${h * 0.3} C130,${h * 0.4} 200,${h * 0.45} 250,${h * 0.5} L250,0 Z`} fill="url(#sideGlow)" />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ─── MAPA DECORATIVO SVG (Vista previa estilizada) ───
const DecorativeMap = ({ width: w, height: h }: { width: number; height: number }) => {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice">
      <Defs>
        <SvgLinearGradient id="mapBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={THEME.darkAlt} stopOpacity="1" />
          <Stop offset="1" stopColor={THEME.surface} stopOpacity="1" />
        </SvgLinearGradient>
      </Defs>

      {/* Fondo del mapa */}
      <Path d={`M0,0 L${w},0 L${w},${h} L0,${h} Z`} fill="url(#mapBg)" />

      {/* Calles horizontales */}
      <Path d={`M0,${h * 0.2} L${w},${h * 0.2}`} stroke={`${THEME.gold}25`} strokeWidth="1" />
      <Path d={`M0,${h * 0.5} L${w},${h * 0.5}`} stroke={`${THEME.gold}30`} strokeWidth="2" />
      <Path d={`M0,${h * 0.75} L${w},${h * 0.75}`} stroke={`${THEME.gold}20`} strokeWidth="1" />

      {/* Calles verticales */}
      <Path d={`M${w * 0.2},0 L${w * 0.2},${h}`} stroke={`${THEME.accent1}20`} strokeWidth="1" />
      <Path d={`M${w * 0.5},0 L${w * 0.5},${h}`} stroke={`${THEME.accent1}30`} strokeWidth="2" />
      <Path d={`M${w * 0.8},0 L${w * 0.8},${h}`} stroke={`${THEME.accent1}20`} strokeWidth="1" />

      {/* Calle diagonal */}
      <Path d={`M${w * 0.1},${h * 0.9} L${w * 0.9},${h * 0.1}`} stroke={`${THEME.accent5}25`} strokeWidth="1.5" />

      {/* Bloques de "edificios" */}
      <Path d={`M${w * 0.25},${h * 0.25} L${w * 0.35},${h * 0.25} L${w * 0.35},${h * 0.45} L${w * 0.25},${h * 0.45} Z`} fill={`${THEME.gold}08`} />
      <Path d={`M${w * 0.55},${h * 0.55} L${w * 0.7},${h * 0.55} L${w * 0.7},${h * 0.7} L${w * 0.55},${h * 0.7} Z`} fill={`${THEME.accent1}08`} />
      <Path d={`M${w * 0.1},${h * 0.55} L${w * 0.18},${h * 0.55} L${w * 0.18},${h * 0.68} L${w * 0.1},${h * 0.68} Z`} fill={`${THEME.accent5}08`} />
    </Svg>
  );
};

// ─── GLASS CARD ───
const GlassCard = ({ children, style, intensity = 18, borderColor, borderRadius: br = 22, glowColor, ...rest }: any) => {
  const isIOS = Platform.OS === 'ios';
  const containerStyle = [{
    borderRadius: br,
    overflow: 'hidden' as const,
    borderWidth: 1,
    borderColor: borderColor || THEME.glassBorder,
    ...Platform.select({
      ios: {
        shadowColor: glowColor || '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: glowColor ? 0.18 : 0.12,
        shadowRadius: 20,
      },
      android: { elevation: 6 },
    }),
  }, style];

  if (isIOS) {
    return (
      <View style={containerStyle} {...rest}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: THEME.glass }]} />
        <LinearGradient
          colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.01)', 'transparent']}
          style={[StyleSheet.absoluteFill, { height: '35%' }]}
        />
        {children}
      </View>
    );
  }

  return (
    <View style={containerStyle} {...rest}>
      <LinearGradient
        colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

const AnimatedTouchable = ({ onPress, style, children, disabled, activeOpacity = 0.85, ...rest }: any) => {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: sc }], flex: style?.flex }}>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        onPressIn={() => !disabled && Animated.spring(sc, { toValue: 0.96, friction: 5, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(sc, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start()}
        activeOpacity={activeOpacity}
        style={style}
        {...rest}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── PANTALLA ───
export default function LocationScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode, targets } = useAccessible();
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const headerAnim = useAnimatedEntry(0);
  const contentAnim = useAnimatedEntry(150);
  const pulse = usePulse();

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };

  const openMaps = () => {
    speak('Abriendo Google Maps');
    Linking.openURL('https://maps.google.com/?q=Av+Reforma+123+CDMX').catch(() => {});
  };
  const callPhone = () => {
    speak('Llamando');
    Linking.openURL('tel:+525512345678').catch(() => {});
  };
  const openWhatsApp = () => {
    speak('Abriendo WhatsApp');
    Linking.openURL('whatsapp://send?phone=525512345678').catch(() => {});
  };
  const sendEmail = () => {
    speak('Abriendo correo');
    Linking.openURL('mailto:info@urbanblade.com').catch(() => {});
  };

  const hours = [
    ['Lunes - Viernes', '09:00 - 20:00', false],
    ['Sábado', '10:00 - 16:00', false],
    ['Domingo', 'Cerrado', true],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <DynamicWavesBackground width={width} height={height} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      <View style={{ flex: 1 }}>
        {/* ── HEADER ── */}
        <Animated.View style={{
          paddingTop: insets.top + s(14),
          paddingHorizontal: s(20),
          paddingBottom: s(8),
          opacity: headerAnim.fade,
          transform: [{ translateY: headerAnim.translateY }],
          ...maxContent,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(14) }}>
            <AnimatedTouchable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Volver"
            >
              <GlassCard
                style={{
                  width: s(44),
                  height: s(44),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                borderColor={`${THEME.gold}15`}
                borderRadius={s(14)}
                intensity={14}
              >
                <Ionicons name="arrow-back" size={s(20)} color={THEME.text} />
              </GlassCard>
            </AnimatedTouchable>

            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={{
                  fontSize: s(22),
                  fontWeight: '800',
                  color: THEME.text,
                  letterSpacing: 0.4,
                }}
                numberOfLines={1}
                allowFontScaling={false}
              >
                Cómo Llegar
              </Text>
              <Text style={{
                fontSize: s(12),
                color: THEME.textSec,
                marginTop: s(2),
              }}
                allowFontScaling={false}
              >
                Visítanos en nuestra barbería
              </Text>
            </View>

            {/* Status badge */}
            <GlassCard
              style={{
                paddingHorizontal: s(12),
                paddingVertical: s(8),
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(6),
              }}
              borderColor={`${THEME.success}30`}
              borderRadius={s(12)}
              intensity={14}
              glowColor={THEME.success}
            >
              <Animated.View style={{
                transform: [{ scale: pulse }],
                width: s(8),
                height: s(8),
                borderRadius: s(4),
                backgroundColor: THEME.success,
              }} />
              <Text style={{
                fontSize: s(11),
                fontWeight: '800',
                color: THEME.success,
                letterSpacing: 0.3,
              }}
                allowFontScaling={false}
              >
                ABIERTO
              </Text>
            </GlassCard>
          </View>
        </Animated.View>

        {/* ── SCROLL ── */}
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: insets.bottom + s(40),
            paddingTop: s(8),
          }}
        >
          <View style={{ paddingHorizontal: s(20), ...maxContent }}>
            <Animated.View style={{
              opacity: contentAnim.fade,
              transform: [{ translateY: contentAnim.translateY }],
            }}>

              {/* ═══════════════════════════════════════════
                  MAPA DECORATIVO + PIN
                  ═══════════════════════════════════════════ */}
              <AnimatedTouchable
                onPress={openMaps}
                activeOpacity={0.85}
                accessibilityLabel="Abrir en Google Maps"
                accessibilityHint="Toca para abrir navegación"
              >
                <GlassCard
                  style={{
                    height: s(200),
                    overflow: 'hidden',
                    marginBottom: s(16),
                  }}
                  borderColor={`${THEME.gold}25`}
                  borderRadius={s(20)}
                  glowColor={THEME.gold}
                  intensity={14}
                >
                  {/* Mapa decorativo SVG */}
                  <View style={StyleSheet.absoluteFill}>
                    <DecorativeMap width={width} height={s(200)} />
                  </View>

                  {/* Overlay con gradiente */}
                  <LinearGradient
                    colors={['transparent', 'rgba(6,9,15,0.5)', 'rgba(6,9,15,0.9)']}
                    style={StyleSheet.absoluteFill}
                  />

                  {/* Pin central pulsante */}
                  <View style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {/* Anillos pulsantes */}
                    <Animated.View style={{
                      position: 'absolute',
                      width: s(80),
                      height: s(80),
                      borderRadius: s(40),
                      backgroundColor: `${THEME.gold}15`,
                      borderWidth: 1,
                      borderColor: `${THEME.gold}30`,
                      transform: [{ scale: pulse }],
                    }} />

                    {/* Pin */}
                    <View style={{
                      width: s(52),
                      height: s(52),
                      borderRadius: s(16),
                      backgroundColor: `${THEME.gold}25`,
                      borderWidth: 2,
                      borderColor: THEME.gold,
                      alignItems: 'center',
                      justifyContent: 'center',
                      ...Platform.select({
                        ios: {
                          shadowColor: THEME.gold,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.6,
                          shadowRadius: 14,
                        },
                        android: { elevation: 10 },
                      }),
                    }}>
                      <Ionicons name="location" size={s(28)} color={THEME.gold} />
                    </View>
                  </View>

                  {/* CTA inferior */}
                  <View style={{
                    position: 'absolute',
                    bottom: s(14),
                    left: s(14),
                    right: s(14),
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: s(10),
                  }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{
                        fontSize: s(11),
                        color: THEME.textMuted,
                        fontWeight: '700',
                        letterSpacing: 0.5,
                        textTransform: 'uppercase',
                      }}
                        allowFontScaling={false}
                      >
                        Toca para abrir
                      </Text>
                      <Text style={{
                        fontSize: s(14),
                        color: THEME.text,
                        fontWeight: '700',
                        marginTop: s(2),
                      }}
                        allowFontScaling={false}
                      >
                        Google Maps
                      </Text>
                    </View>
                    <View style={{
                      width: s(36),
                      height: s(36),
                      borderRadius: s(11),
                      backgroundColor: THEME.gold,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name="arrow-forward" size={s(16)} color={THEME.dark} />
                    </View>
                  </View>
                </GlassCard>
              </AnimatedTouchable>

              {/* ═══════════════════════════════════════════
                  DIRECCIÓN
                  ═══════════════════════════════════════════ */}
              <GlassCard
                style={{
                  padding: s(18),
                  marginBottom: s(16),
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(14),
                }}
                borderColor={`${THEME.gold}18`}
                borderRadius={s(18)}
                intensity={16}
              >
                <View style={{
                  width: s(50),
                  height: s(50),
                  borderRadius: s(15),
                  backgroundColor: `${THEME.gold}15`,
                  borderWidth: 1.5,
                  borderColor: `${THEME.gold}35`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  ...Platform.select({
                    ios: {
                      shadowColor: THEME.gold,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 10,
                    },
                    android: { elevation: 6 },
                  }),
                }}>
                  <Ionicons name="storefront" size={s(24)} color={THEME.gold} />
                </View>

                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{
                    fontWeight: '800',
                    color: THEME.text,
                    fontSize: s(isSmall ? 14 : 16),
                    marginBottom: s(4),
                    letterSpacing: 0.3,
                  }}
                    allowFontScaling={false}
                  >
                    Urban Blade Barbería
                  </Text>
                  <Text style={{
                    color: THEME.textSec,
                    fontSize: s(12),
                    lineHeight: s(17),
                  }}
                    allowFontScaling={false}
                  >
                    Av. Reforma 123, Col. Centro{'\n'}Ciudad de México, CP 06000
                  </Text>
                </View>
              </GlassCard>

              {/* ═══════════════════════════════════════════
                  BOTONES: Cómo llegar + Llamar
                  ═══════════════════════════════════════════ */}
              <View style={{
                flexDirection: 'row',
                gap: s(10),
                marginBottom: s(20),
              }}>
                <AnimatedTouchable
                  onPress={openMaps}
                  activeOpacity={0.85}
                  style={{ flex: 1 }}
                  accessibilityLabel="Cómo llegar"
                >
                  <LinearGradient
                    colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      borderRadius: s(14),
                      paddingVertical: s(14),
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: s(8),
                      ...Platform.select({
                        ios: {
                          shadowColor: THEME.gold,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.4,
                          shadowRadius: 12,
                        },
                        android: { elevation: 8 },
                      }),
                    }}
                  >
                    <Ionicons name="navigate" size={s(16)} color={THEME.dark} />
                    <Text style={{
                      fontWeight: '800',
                      fontSize: s(13),
                      color: THEME.dark,
                      letterSpacing: 0.5,
                    }}
                      allowFontScaling={false}
                    >
                      CÓMO LLEGAR
                    </Text>
                  </LinearGradient>
                </AnimatedTouchable>

                <AnimatedTouchable
                  onPress={callPhone}
                  activeOpacity={0.85}
                  style={{ flex: 1 }}
                  accessibilityLabel="Llamar"
                >
                  <LinearGradient
                    colors={[THEME.success, '#38D47A']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      borderRadius: s(14),
                      paddingVertical: s(14),
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: s(8),
                      ...Platform.select({
                        ios: {
                          shadowColor: THEME.success,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.4,
                          shadowRadius: 12,
                        },
                        android: { elevation: 8 },
                      }),
                    }}
                  >
                    <Ionicons name="call" size={s(16)} color={THEME.dark} />
                    <Text style={{
                      fontWeight: '800',
                      fontSize: s(13),
                      color: THEME.dark,
                      letterSpacing: 0.5,
                    }}
                      allowFontScaling={false}
                    >
                      LLAMAR
                    </Text>
                  </LinearGradient>
                </AnimatedTouchable>
              </View>

              {/* ═══════════════════════════════════════════
                  SECTION: HORARIO
                  ═══════════════════════════════════════════ */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(12),
              }}>
                <View style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.accent1,
                  borderRadius: s(2),
                }} />
                <Ionicons name="time-outline" size={s(15)} color={THEME.accent1} />
                <Text style={{
                  fontSize: s(13),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
                  allowFontScaling={false}
                >
                  Horario de atención
                </Text>
              </View>

              <GlassCard
                style={{ padding: s(16), marginBottom: s(20) }}
                borderColor={`${THEME.accent1}15`}
                borderRadius={s(18)}
                intensity={14}
              >
                {/* Status actual */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(10),
                  paddingBottom: s(14),
                  borderBottomWidth: 1,
                  borderBottomColor: THEME.glassBorder,
                  marginBottom: s(14),
                }}>
                  <Animated.View style={{
                    transform: [{ scale: pulse }],
                    width: s(12),
                    height: s(12),
                    borderRadius: s(6),
                    backgroundColor: THEME.success,
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.success,
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 0.8,
                        shadowRadius: 6,
                      },
                    }),
                  }} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{
                      fontWeight: '800',
                      fontSize: s(14),
                      color: THEME.success,
                      letterSpacing: 0.3,
                    }}
                      allowFontScaling={false}
                    >
                      Abierto ahora
                    </Text>
                    <Text style={{
                      color: THEME.textSec,
                      fontSize: s(11),
                      marginTop: s(2),
                    }}
                      allowFontScaling={false}
                    >
                      Cierra a las 20:00
                    </Text>
                  </View>
                </View>

                {/* Lista de días */}
                <View style={{ gap: s(6) }}>
                  {hours.map(([day, time, isClosed]) => (
                    <View
                      key={day as string}
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: s(8),
                        paddingHorizontal: s(10),
                        borderRadius: s(10),
                        backgroundColor: THEME.glass,
                        borderWidth: 1,
                        borderColor: THEME.glassBorder,
                      }}
                    >
                      <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: s(8),
                      }}>
                        <View style={{
                          width: s(6),
                          height: s(6),
                          borderRadius: s(3),
                          backgroundColor: isClosed ? THEME.error : THEME.success,
                        }} />
                        <Text style={{
                          color: THEME.text,
                          fontSize: s(13),
                          fontWeight: '600',
                        }}
                          allowFontScaling={false}
                        >
                          {day}
                        </Text>
                      </View>
                      <Text style={{
                        color: isClosed ? THEME.error : THEME.gold,
                        fontSize: s(12),
                        fontWeight: '700',
                        letterSpacing: 0.3,
                      }}
                        allowFontScaling={false}
                      >
                        {time}
                      </Text>
                    </View>
                  ))}
                </View>
              </GlassCard>

              {/* ═══════════════════════════════════════════
                  SECTION: CONTACTO
                  ═══════════════════════════════════════════ */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(12),
              }}>
                <View style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.accent3,
                  borderRadius: s(2),
                }} />
                <Ionicons name="chatbox-outline" size={s(15)} color={THEME.accent3} />
                <Text style={{
                  fontSize: s(13),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
                  allowFontScaling={false}
                >
                  Contacto directo
                </Text>
              </View>

              <View style={{ gap: s(10), marginBottom: s(20) }}>
                {/* Teléfono */}
                <AnimatedTouchable
                  onPress={callPhone}
                  accessibilityLabel="Llamar por teléfono"
                >
                  <GlassCard
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: s(14),
                      gap: s(12),
                    }}
                    borderColor={`${THEME.success}18`}
                    borderRadius={s(14)}
                    intensity={12}
                  >
                    <View style={{
                      width: s(44),
                      height: s(44),
                      borderRadius: s(13),
                      backgroundColor: `${THEME.success}15`,
                      borderWidth: 1,
                      borderColor: `${THEME.success}28`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name="call" size={s(20)} color={THEME.success} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{
                        fontWeight: '700',
                        color: THEME.text,
                        fontSize: s(13),
                        letterSpacing: 0.2,
                      }}
                        allowFontScaling={false}
                      >
                        Teléfono
                      </Text>
                      <Text style={{
                        color: THEME.textSec,
                        fontSize: s(12),
                        marginTop: s(2),
                      }}
                        allowFontScaling={false}
                      >
                        +52 55 1234 5678
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={s(16)} color={THEME.textMuted} />
                  </GlassCard>
                </AnimatedTouchable>

                {/* WhatsApp */}
                <AnimatedTouchable
                  onPress={openWhatsApp}
                  accessibilityLabel="Enviar WhatsApp"
                >
                  <GlassCard
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: s(14),
                      gap: s(12),
                    }}
                    borderColor={`${THEME.whatsapp}18`}
                    borderRadius={s(14)}
                    intensity={12}
                  >
                    <View style={{
                      width: s(44),
                      height: s(44),
                      borderRadius: s(13),
                      backgroundColor: `${THEME.whatsapp}15`,
                      borderWidth: 1,
                      borderColor: `${THEME.whatsapp}28`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name="logo-whatsapp" size={s(20)} color={THEME.whatsapp} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{
                        fontWeight: '700',
                        color: THEME.text,
                        fontSize: s(13),
                        letterSpacing: 0.2,
                      }}
                        allowFontScaling={false}
                      >
                        WhatsApp
                      </Text>
                      <Text style={{
                        color: THEME.textSec,
                        fontSize: s(12),
                        marginTop: s(2),
                      }}
                        allowFontScaling={false}
                      >
                        +52 55 1234 5678
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={s(16)} color={THEME.textMuted} />
                  </GlassCard>
                </AnimatedTouchable>

                {/* Email */}
                <AnimatedTouchable
                  onPress={sendEmail}
                  accessibilityLabel="Enviar email"
                >
                  <GlassCard
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: s(14),
                      gap: s(12),
                    }}
                    borderColor={`${THEME.accent3}18`}
                    borderRadius={s(14)}
                    intensity={12}
                  >
                    <View style={{
                      width: s(44),
                      height: s(44),
                      borderRadius: s(13),
                      backgroundColor: `${THEME.accent3}15`,
                      borderWidth: 1,
                      borderColor: `${THEME.accent3}28`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name="mail" size={s(20)} color={THEME.accent3} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{
                        fontWeight: '700',
                        color: THEME.text,
                        fontSize: s(13),
                        letterSpacing: 0.2,
                      }}
                        allowFontScaling={false}
                      >
                        Email
                      </Text>
                      <Text style={{
                        color: THEME.textSec,
                        fontSize: s(12),
                        marginTop: s(2),
                      }}
                        allowFontScaling={false}
                      >
                        info@urbanblade.com
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={s(16)} color={THEME.textMuted} />
                  </GlassCard>
                </AnimatedTouchable>
              </View>

              {/* ═══════════════════════════════════════════
                  SECTION: REDES SOCIALES
                  ═══════════════════════════════════════════ */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(12),
              }}>
                <View style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.accent5,
                  borderRadius: s(2),
                }} />
                <Ionicons name="share-social-outline" size={s(15)} color={THEME.accent5} />
                <Text style={{
                  fontSize: s(13),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
                  allowFontScaling={false}
                >
                  Síguenos
                </Text>
              </View>

              <View style={{
                flexDirection: 'row',
                gap: s(10),
                marginBottom: s(16),
              }}>
                {/* Instagram */}
                <AnimatedTouchable
                  activeOpacity={0.85}
                  style={{ flex: 1 }}
                  accessibilityLabel="Instagram"
                  onPress={() => speak('Abrir Instagram')}
                >
                  <GlassCard
                    style={{
                      paddingVertical: s(14),
                      paddingHorizontal: s(12),
                      alignItems: 'center',
                      gap: s(8),
                    }}
                    borderColor={`${THEME.instagram}25`}
                    borderRadius={s(14)}
                    intensity={12}
                  >
                    <View style={{
                      width: s(36),
                      height: s(36),
                      borderRadius: s(11),
                      backgroundColor: `${THEME.instagram}15`,
                      borderWidth: 1,
                      borderColor: `${THEME.instagram}30`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name="logo-instagram" size={s(18)} color={THEME.instagram} />
                    </View>
                    <Text style={{
                      fontWeight: '700',
                      color: THEME.text,
                      fontSize: s(11),
                      letterSpacing: 0.2,
                    }}
                      numberOfLines={1}
                      allowFontScaling={false}
                    >
                      @urbanblade_mx
                    </Text>
                  </GlassCard>
                </AnimatedTouchable>

                {/* Facebook */}
                <AnimatedTouchable
                  activeOpacity={0.85}
                  style={{ flex: 1 }}
                  accessibilityLabel="Facebook"
                  onPress={() => speak('Abrir Facebook')}
                >
                  <GlassCard
                    style={{
                      paddingVertical: s(14),
                      paddingHorizontal: s(12),
                      alignItems: 'center',
                      gap: s(8),
                    }}
                    borderColor={`${THEME.facebook}25`}
                    borderRadius={s(14)}
                    intensity={12}
                  >
                    <View style={{
                      width: s(36),
                      height: s(36),
                      borderRadius: s(11),
                      backgroundColor: `${THEME.facebook}15`,
                      borderWidth: 1,
                      borderColor: `${THEME.facebook}30`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name="logo-facebook" size={s(18)} color={THEME.facebook} />
                    </View>
                    <Text style={{
                      fontWeight: '700',
                      color: THEME.text,
                      fontSize: s(11),
                      letterSpacing: 0.2,
                    }}
                      numberOfLines={1}
                      allowFontScaling={false}
                    >
                      Urban Blade
                    </Text>
                  </GlassCard>
                </AnimatedTouchable>
              </View>

              {/* ═══════════════════════════════════════════
                  INFO HINT FINAL
                  ═══════════════════════════════════════════ */}
              <GlassCard
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: s(14),
                  gap: s(12),
                }}
                borderColor={`${THEME.gold}12`}
                borderRadius={s(14)}
                intensity={12}
              >
                <View style={{
                  width: s(32),
                  height: s(32),
                  borderRadius: s(10),
                  backgroundColor: `${THEME.gold}12`,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Ionicons name="bulb-outline" size={s(16)} color={THEME.gold} />
                </View>
                <Text
                  style={{
                    flex: 1,
                    fontSize: s(11),
                    color: THEME.textSec,
                    lineHeight: s(16),
                  }}
                  allowFontScaling={false}
                >
                  Te recomendamos llegar 5 minutos antes de tu cita. Contamos con estacionamiento gratuito.
                </Text>
              </GlassCard>

            </Animated.View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
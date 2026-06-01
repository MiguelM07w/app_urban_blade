import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  Switch,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, {
  Path,
  Defs,
  Stop,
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
  error: '#E85454',
  warning: '#FF9800',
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
export default function AccessibilitySettingsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const {
    hc, targets, fontSize: ctxFontSize,
    accessibleMode, setAccessibleMode,
    voiceGuide, setVoiceGuide,
    hapticFeedback, setHapticFeedback,
    largeTargets, setLargeTargets,
    setFontSize,
  } = useAccessible();

  // ✅ Garantiza un valor numérico válido siempre (fallback a 1.0)
  const fontSize = typeof ctxFontSize === 'number' && !isNaN(ctxFontSize) ? ctxFontSize : 1.0;

  // ✅ Estado local para vista previa instantánea (por si el contexto tarda en actualizar)
  const [previewFontSize, setPreviewFontSize] = useState<number>(fontSize);

  // Sincroniza el estado local cuando cambia el contexto
  useEffect(() => {
    setPreviewFontSize(fontSize);
  }, [fontSize]);

  const { isTablet, isSmall, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const headerAnim = useAnimatedEntry(0);
  const contentAnim = useAnimatedEntry(150);

  const speak = (msg: string) => {
    if (voiceGuide || accessibleMode) {
      Speech.speak(msg, { language: 'es-MX', rate: 0.85 });
    }
  };

  const haptic = () => {
    if (hapticFeedback || accessibleMode) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  };

  // ─── Modo accesible + Guía de voz unificados ───
  const handleToggleAccessibleAndVoice = (val: boolean) => {
    setAccessibleMode(val);
    setVoiceGuide(val);
    if (val) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      Speech.speak(
        'Modo accesible y guía de voz activados. La interfaz se simplificará y los elementos se leerán en voz alta.',
        { language: 'es-MX', rate: 0.85 },
      );
    } else {
      Speech.stop();
    }
  };

  const handleToggleHaptic = (val: boolean) => {
    setHapticFeedback(val);
    if (val) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  };

  const handleToggleLargeTargets = (val: boolean) => {
    setLargeTargets(val);
    haptic();
    speak(val ? 'Áreas táctiles ampliadas activadas.' : 'Áreas táctiles desactivadas.');
  };

  // ✅ Función mejorada de cambio de tamaño con validaciones robustas
  const changeFontSize = (delta: number) => {
    const current = typeof previewFontSize === 'number' && !isNaN(previewFontSize)
      ? previewFontSize
      : 1.0;
    const raw = current + delta;
    const clamped = Math.max(0.8, Math.min(1.6, raw));
    const next = Math.round(clamped * 100) / 100;

    // Actualiza estado local inmediato
    setPreviewFontSize(next);

    // Actualiza contexto (puede ser async)
    if (typeof setFontSize === 'function') {
      setFontSize(next);
    }

    haptic();
    const pct = Math.round(next * 100);
    speak(`Tamaño de texto ${pct} por ciento`);
  };

  // ✅ Helper para mostrar el porcentaje siempre válido
  const displayPct = Math.round((previewFontSize || 1) * 100);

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
                Accesibilidad
              </Text>
              <Text style={{
                fontSize: s(12),
                color: THEME.textSec,
                marginTop: s(2),
              }}
                allowFontScaling={false}
              >
                Personaliza tu experiencia
              </Text>
            </View>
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
                  🚧 ANUNCIO DE DESARROLLO
                  ═══════════════════════════════════════════ */}
              <GlassCard
                style={{ padding: s(16), marginBottom: s(20) }}
                borderColor={`${THEME.warning}35`}
                borderRadius={s(18)}
                glowColor={THEME.warning}
                intensity={16}
              >
                <LinearGradient
                  colors={[`${THEME.warning}10`, 'transparent']}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: s(80),
                  }}
                />

                <View style={{
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  gap: s(12),
                }}>
                  <View style={{
                    width: s(40),
                    height: s(40),
                    borderRadius: s(12),
                    backgroundColor: `${THEME.warning}18`,
                    borderWidth: 1,
                    borderColor: `${THEME.warning}30`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Ionicons name="construct" size={s(20)} color={THEME.warning} />
                  </View>

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(6),
                      marginBottom: s(4),
                    }}>
                      <Text
                        style={{
                          fontSize: s(13),
                          fontWeight: '800',
                          color: THEME.warning,
                          letterSpacing: 0.5,
                        }}
                        allowFontScaling={false}
                      >
                        EN DESARROLLO
                      </Text>
                      <View style={{
                        backgroundColor: `${THEME.warning}20`,
                        paddingHorizontal: s(6),
                        paddingVertical: s(2),
                        borderRadius: s(6),
                        borderWidth: 1,
                        borderColor: `${THEME.warning}30`,
                      }}>
                        <Text
                          style={{
                            fontSize: s(9),
                            fontWeight: '700',
                            color: THEME.warning,
                            letterSpacing: 0.4,
                          }}
                          allowFontScaling={false}
                        >
                          BETA
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={{
                        fontSize: s(12),
                        color: THEME.textSec,
                        lineHeight: s(17),
                      }}
                      allowFontScaling={false}
                    >
                      Algunas funcionalidades como{' '}
                      <Text style={{ color: THEME.text, fontWeight: '700' }}>
                        Tamaño de texto
                      </Text>{' '}
                      y{' '}
                      <Text style={{ color: THEME.text, fontWeight: '700' }}>
                        Áreas táctiles
                      </Text>{' '}
                      aún están en desarrollo. Por ahora se muestran como una vista previa demostrativa.
                    </Text>
                  </View>
                </View>
              </GlassCard>

              {/* ── HERO CARD ── */}
              <GlassCard
                style={{
                  padding: s(22),
                  alignItems: 'center',
                  marginBottom: s(20),
                }}
                borderColor={`${THEME.gold}18`}
                borderRadius={s(22)}
                glowColor={THEME.gold}
                intensity={18}
              >
                <LinearGradient
                  colors={[`${THEME.gold}10`, 'transparent']}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: s(100),
                  }}
                />

                <View style={{
                  width: s(72),
                  height: s(72),
                  borderRadius: s(22),
                  backgroundColor: `${THEME.gold}12`,
                  borderWidth: 2,
                  borderColor: `${THEME.gold}35`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: s(14),
                  ...Platform.select({
                    ios: {
                      shadowColor: THEME.gold,
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.4,
                      shadowRadius: 18,
                    },
                    android: { elevation: 10 },
                  }),
                }}>
                  <Ionicons name="accessibility" size={s(34)} color={THEME.gold} />
                </View>

                <Text
                  style={{
                    fontSize: s(17),
                    fontWeight: '800',
                    color: THEME.text,
                    letterSpacing: 0.3,
                    marginBottom: s(6),
                  }}
                  allowFontScaling={false}
                >
                  Una experiencia para todos
                </Text>
                <Text
                  style={{
                    color: THEME.textSec,
                    textAlign: 'center',
                    lineHeight: s(18),
                    fontSize: s(12),
                    paddingHorizontal: s(8),
                  }}
                  allowFontScaling={false}
                >
                  Activa el modo accesible para una interfaz simplificada con guía de voz, retroalimentación háptica y elementos más grandes.
                </Text>
              </GlassCard>

              {/* ═══════════════════════════════════════════
                  SECCIÓN: PRINCIPAL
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
                  backgroundColor: THEME.gold,
                  borderRadius: s(2),
                }} />
                <Text style={{
                  fontSize: s(13),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
                  allowFontScaling={false}
                >
                  Configuración principal
                </Text>
              </View>

              {/* ── 1. Modo accesible + Guía de voz (UNIFICADO) ── */}
              <AnimatedTouchable
                onPress={() => handleToggleAccessibleAndVoice(!accessibleMode)}
                accessibilityRole="switch"
                accessibilityState={{ checked: accessibleMode }}
                accessibilityLabel="Modo accesible con guía de voz"
              >
                <GlassCard
                  style={{ padding: s(16), marginBottom: s(10) }}
                  borderColor={accessibleMode ? `${THEME.success}35` : `${THEME.success}12`}
                  borderRadius={s(16)}
                  glowColor={accessibleMode ? THEME.success : undefined}
                  intensity={accessibleMode ? 18 : 14}
                >
                  {accessibleMode && (
                    <View style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: s(3),
                      backgroundColor: THEME.success,
                      borderTopLeftRadius: s(16),
                      borderBottomLeftRadius: s(16),
                    }} />
                  )}

                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(12),
                      flex: 1,
                    }}>
                      <View style={{
                        width: s(46),
                        height: s(46),
                        borderRadius: s(14),
                        backgroundColor: `${THEME.success}15`,
                        borderWidth: 1,
                        borderColor: `${THEME.success}28`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Ionicons
                          name={accessibleMode ? 'volume-high' : 'eye-outline'}
                          size={s(22)}
                          color={THEME.success}
                        />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: s(6),
                          flexWrap: 'wrap',
                        }}>
                          <Text
                            style={{
                              fontWeight: '700',
                              color: THEME.text,
                              fontSize: s(isSmall ? 14 : 15),
                              letterSpacing: 0.2,
                            }}
                            allowFontScaling={false}
                          >
                            Modo accesible
                          </Text>
                          <View style={{
                            backgroundColor: `${THEME.gold}15`,
                            paddingHorizontal: s(6),
                            paddingVertical: s(2),
                            borderRadius: s(6),
                            borderWidth: 1,
                            borderColor: `${THEME.gold}25`,
                          }}>
                            <Text
                              style={{
                                fontSize: s(9),
                                fontWeight: '700',
                                color: THEME.gold,
                                letterSpacing: 0.4,
                              }}
                              allowFontScaling={false}
                            >
                              + VOZ
                            </Text>
                          </View>
                        </View>
                        <Text
                          style={{
                            color: THEME.textSec,
                            fontSize: s(11),
                            marginTop: s(3),
                            lineHeight: s(15),
                          }}
                          numberOfLines={2}
                          allowFontScaling={false}
                        >
                          Interfaz simplificada con guía de voz activada
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={accessibleMode}
                      onValueChange={handleToggleAccessibleAndVoice}
                      trackColor={{
                        false: 'rgba(255,255,255,0.10)',
                        true: `${THEME.success}50`,
                      }}
                      thumbColor={accessibleMode ? THEME.success : '#666'}
                      ios_backgroundColor="rgba(255,255,255,0.10)"
                    />
                  </View>
                </GlassCard>
              </AnimatedTouchable>

              {/* ── 2. Feedback háptico ── */}
              <AnimatedTouchable
                onPress={() => handleToggleHaptic(!hapticFeedback)}
                accessibilityRole="switch"
                accessibilityState={{ checked: hapticFeedback }}
                accessibilityLabel="Feedback háptico"
              >
                <GlassCard
                  style={{ padding: s(16), marginBottom: s(10) }}
                  borderColor={hapticFeedback ? `${THEME.accent4}35` : `${THEME.accent4}12`}
                  borderRadius={s(16)}
                  glowColor={hapticFeedback ? THEME.accent4 : undefined}
                  intensity={hapticFeedback ? 18 : 14}
                >
                  {hapticFeedback && (
                    <View style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: s(3),
                      backgroundColor: THEME.accent4,
                      borderTopLeftRadius: s(16),
                      borderBottomLeftRadius: s(16),
                    }} />
                  )}

                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(12),
                      flex: 1,
                    }}>
                      <View style={{
                        width: s(46),
                        height: s(46),
                        borderRadius: s(14),
                        backgroundColor: `${THEME.accent4}15`,
                        borderWidth: 1,
                        borderColor: `${THEME.accent4}28`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Ionicons name="phone-portrait-outline" size={s(20)} color={THEME.accent4} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          style={{
                            fontWeight: '700',
                            color: THEME.text,
                            fontSize: s(isSmall ? 14 : 15),
                            letterSpacing: 0.2,
                          }}
                          allowFontScaling={false}
                        >
                          Feedback háptico
                        </Text>
                        <Text
                          style={{
                            color: THEME.textSec,
                            fontSize: s(11),
                            marginTop: s(3),
                            lineHeight: s(15),
                          }}
                          allowFontScaling={false}
                        >
                          Vibración al tocar botones
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={hapticFeedback}
                      onValueChange={handleToggleHaptic}
                      trackColor={{
                        false: 'rgba(255,255,255,0.10)',
                        true: `${THEME.accent4}50`,
                      }}
                      thumbColor={hapticFeedback ? THEME.accent4 : '#666'}
                      ios_backgroundColor="rgba(255,255,255,0.10)"
                    />
                  </View>
                </GlassCard>
              </AnimatedTouchable>

              {/* ═══════════════════════════════════════════
                  SECCIÓN: EN DESARROLLO
                  ═══════════════════════════════════════════ */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(12),
                marginTop: s(16),
              }}>
                <View style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.warning,
                  borderRadius: s(2),
                }} />
                <Ionicons name="construct-outline" size={s(14)} color={THEME.warning} />
                <Text style={{
                  fontSize: s(13),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
                  allowFontScaling={false}
                >
                  Vista previa · En desarrollo
                </Text>
              </View>

              {/* ── 3. Tamaño de texto (DEMO) ── */}
              <GlassCard
                style={{ padding: s(16), marginBottom: s(10) }}
                borderColor={`${THEME.accent3}15`}
                borderRadius={s(16)}
                intensity={14}
              >
                {/* Badge "DEMO" */}
                <View style={{
                  position: 'absolute',
                  top: s(10),
                  right: s(10),
                  backgroundColor: `${THEME.warning}18`,
                  paddingHorizontal: s(7),
                  paddingVertical: s(2),
                  borderRadius: s(6),
                  borderWidth: 1,
                  borderColor: `${THEME.warning}30`,
                  zIndex: 10,
                }}>
                  <Text
                    style={{
                      fontSize: s(8),
                      fontWeight: '800',
                      color: THEME.warning,
                      letterSpacing: 0.5,
                    }}
                    allowFontScaling={false}
                  >
                    DEMO
                  </Text>
                </View>

                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(12),
                  marginBottom: s(14),
                }}>
                  <View style={{
                    width: s(46),
                    height: s(46),
                    borderRadius: s(14),
                    backgroundColor: `${THEME.accent3}15`,
                    borderWidth: 1,
                    borderColor: `${THEME.accent3}28`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Ionicons name="text-outline" size={s(20)} color={THEME.accent3} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      style={{
                        fontWeight: '700',
                        color: THEME.text,
                        fontSize: s(isSmall ? 14 : 15),
                        letterSpacing: 0.2,
                      }}
                      allowFontScaling={false}
                    >
                      Tamaño de texto
                    </Text>
                    <Text
                      style={{
                        color: THEME.textSec,
                        fontSize: s(11),
                        marginTop: s(3),
                        lineHeight: s(15),
                      }}
                      allowFontScaling={false}
                    >
                      Prueba ajustando con los botones A / A
                    </Text>
                  </View>
                </View>

                {/* Controles A/A funcionales */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: s(16),
                }}>
                  <AnimatedTouchable
                    onPress={() => changeFontSize(-0.1)}
                    accessibilityRole="button"
                    accessibilityLabel="Reducir texto"
                    hitSlop={targets?.hitSlop}
                  >
                    <GlassCard
                      style={{
                        width: s(52),
                        height: s(52),
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      borderColor={`${THEME.accent3}25`}
                      borderRadius={s(14)}
                      intensity={14}
                    >
                      <Text
                        style={{
                          fontSize: s(16),
                          fontWeight: '800',
                          color: THEME.text,
                        }}
                        allowFontScaling={false}
                      >
                        A
                      </Text>
                    </GlassCard>
                  </AnimatedTouchable>

                  <View style={{
                    minWidth: s(80),
                    alignItems: 'center',
                    paddingVertical: s(10),
                    paddingHorizontal: s(14),
                    borderRadius: s(12),
                    backgroundColor: `${THEME.gold}10`,
                    borderWidth: 1,
                    borderColor: `${THEME.gold}25`,
                  }}>
                    <Text
                      style={{
                        fontSize: s(18),
                        fontWeight: '800',
                        color: THEME.gold,
                        letterSpacing: 0.4,
                      }}
                      allowFontScaling={false}
                    >
                      {displayPct}%
                    </Text>
                  </View>

                  <AnimatedTouchable
                    onPress={() => changeFontSize(0.1)}
                    accessibilityRole="button"
                    accessibilityLabel="Aumentar texto"
                    hitSlop={targets?.hitSlop}
                  >
                    <GlassCard
                      style={{
                        width: s(52),
                        height: s(52),
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      borderColor={`${THEME.accent3}25`}
                      borderRadius={s(14)}
                      intensity={14}
                    >
                      <Text
                        style={{
                          fontSize: s(24),
                          fontWeight: '800',
                          color: THEME.text,
                        }}
                        allowFontScaling={false}
                      >
                        A
                      </Text>
                    </GlassCard>
                  </AnimatedTouchable>
                </View>
              </GlassCard>

              {/* ── 4. Áreas táctiles (DEMO) ── */}
              <AnimatedTouchable
                onPress={() => handleToggleLargeTargets(!largeTargets)}
                accessibilityRole="switch"
                accessibilityState={{ checked: largeTargets }}
                accessibilityLabel="Áreas táctiles ampliadas"
              >
                <GlassCard
                  style={{ padding: s(16), marginBottom: s(10) }}
                  borderColor={largeTargets ? `${THEME.accent2}35` : `${THEME.accent2}12`}
                  borderRadius={s(16)}
                  glowColor={largeTargets ? THEME.accent2 : undefined}
                  intensity={largeTargets ? 18 : 14}
                >
                  {largeTargets && (
                    <View style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: s(3),
                      backgroundColor: THEME.accent2,
                      borderTopLeftRadius: s(16),
                      borderBottomLeftRadius: s(16),
                    }} />
                  )}

                  {/* Badge DEMO */}
                  <View style={{
                    position: 'absolute',
                    top: s(10),
                    right: s(70),
                    backgroundColor: `${THEME.warning}18`,
                    paddingHorizontal: s(7),
                    paddingVertical: s(2),
                    borderRadius: s(6),
                    borderWidth: 1,
                    borderColor: `${THEME.warning}30`,
                    zIndex: 10,
                  }}>
                    <Text
                      style={{
                        fontSize: s(8),
                        fontWeight: '800',
                        color: THEME.warning,
                        letterSpacing: 0.5,
                      }}
                      allowFontScaling={false}
                    >
                      DEMO
                    </Text>
                  </View>

                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(12),
                      flex: 1,
                    }}>
                      <View style={{
                        width: s(46),
                        height: s(46),
                        borderRadius: s(14),
                        backgroundColor: `${THEME.accent2}15`,
                        borderWidth: 1,
                        borderColor: `${THEME.accent2}28`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Ionicons name="finger-print-outline" size={s(20)} color={THEME.accent2} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          style={{
                            fontWeight: '700',
                            color: THEME.text,
                            fontSize: s(isSmall ? 14 : 15),
                            letterSpacing: 0.2,
                          }}
                          allowFontScaling={false}
                        >
                          Áreas táctiles ampliadas
                        </Text>
                        <Text
                          style={{
                            color: THEME.textSec,
                            fontSize: s(11),
                            marginTop: s(3),
                            lineHeight: s(15),
                          }}
                          allowFontScaling={false}
                        >
                          Botones más grandes para tocar
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={largeTargets}
                      onValueChange={handleToggleLargeTargets}
                      trackColor={{
                        false: 'rgba(255,255,255,0.10)',
                        true: `${THEME.accent2}50`,
                      }}
                      thumbColor={largeTargets ? THEME.accent2 : '#666'}
                      ios_backgroundColor="rgba(255,255,255,0.10)"
                    />
                  </View>
                </GlassCard>
              </AnimatedTouchable>

              {/* ═══════════════════════════════════════════
                  SECCIÓN: VISTA PREVIA EN VIVO
                  ═══════════════════════════════════════════ */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(12),
                marginTop: s(20),
              }}>
                <View style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.accent5,
                  borderRadius: s(2),
                }} />
                <Ionicons name="eye-outline" size={s(14)} color={THEME.accent5} />
                <Text style={{
                  fontSize: s(13),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
                  allowFontScaling={false}
                >
                  Vista previa en vivo
                </Text>
              </View>

              <GlassCard
                style={{ padding: s(20), alignItems: 'center' }}
                borderColor={`${THEME.gold}30`}
                borderRadius={s(18)}
                glowColor={THEME.gold}
                intensity={18}
              >
                <LinearGradient
                  colors={[`${THEME.gold}08`, 'transparent']}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: s(60),
                  }}
                />

                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(6),
                  marginBottom: s(12),
                }}>
                  <View style={{
                    width: s(6),
                    height: s(6),
                    borderRadius: s(3),
                    backgroundColor: THEME.success,
                  }} />
                  <Text
                    style={{
                      fontSize: s(10),
                      fontWeight: '800',
                      color: THEME.success,
                      letterSpacing: 0.5,
                      textTransform: 'uppercase',
                    }}
                    allowFontScaling={false}
                  >
                    En tiempo real · {displayPct}%
                  </Text>
                </View>

                {/* ✅ Texto que CAMBIA con previewFontSize */}
                <Text
                  style={{
                    color: THEME.text,
                    fontSize: s(14) * (previewFontSize || 1),
                    lineHeight: s(20) * (previewFontSize || 1),
                    textAlign: 'center',
                    marginBottom: s(16),
                    fontWeight: '500',
                    paddingHorizontal: s(4),
                  }}
                  allowFontScaling={false}
                >
                  Este es un ejemplo de cómo se verá el texto con tu configuración actual.
                </Text>

                {/* Botón de prueba */}
                <AnimatedTouchable
                  onPress={() => {
                    haptic();
                    speak('Botón de prueba. Tu configuración está funcionando correctamente.');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Botón de prueba"
                  hitSlop={targets?.hitSlop}
                  style={{ width: '100%' }}
                >
                  <LinearGradient
                    colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      borderRadius: s(14),
                      paddingVertical: largeTargets || accessibleMode ? s(18) : s(14),
                      paddingHorizontal: s(20),
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: s(8),
                      minHeight: targets?.buttonHeight || s(48),
                      ...Platform.select({
                        ios: {
                          shadowColor: THEME.gold,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.4,
                          shadowRadius: 14,
                        },
                        android: { elevation: 8 },
                      }),
                    }}
                  >
                    <Ionicons name="volume-high-outline" size={s(18)} color={THEME.dark} />
                    <Text
                      style={{
                        color: THEME.dark,
                        fontWeight: '800',
                        fontSize: s(14) * (previewFontSize || 1),
                        letterSpacing: 0.6,
                      }}
                      allowFontScaling={false}
                    >
                      BOTÓN DE PRUEBA
                    </Text>
                  </LinearGradient>
                </AnimatedTouchable>

                <Text
                  style={{
                    fontSize: s(10),
                    color: THEME.textMuted,
                    textAlign: 'center',
                    marginTop: s(10),
                    fontStyle: 'italic',
                  }}
                  allowFontScaling={false}
                >
                  Toca para probar tu configuración
                </Text>
              </GlassCard>

              {/* ── INFO FINAL ── */}
              <GlassCard
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: s(14),
                  gap: s(12),
                  marginTop: s(16),
                }}
                borderColor={`${THEME.accent1}15`}
                borderRadius={s(14)}
                intensity={12}
              >
                <View style={{
                  width: s(32),
                  height: s(32),
                  borderRadius: s(10),
                  backgroundColor: `${THEME.accent1}12`,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Ionicons
                    name="information-circle-outline"
                    size={s(16)}
                    color={THEME.accent1}
                  />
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
                  Las preferencias se guardan automáticamente. Estamos trabajando para que las funciones en desarrollo estén disponibles pronto.
                </Text>
              </GlassCard>

            </Animated.View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
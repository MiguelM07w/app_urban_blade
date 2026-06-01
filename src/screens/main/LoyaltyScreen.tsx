import React, { useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Platform,
  Alert,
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
  LinearGradient as SvgLinearGradient,
} from 'react-native-svg';
import { useAccessible } from '../../context/AccessibilityContext';
import { useLoyalty } from '../../context/LoyaltyContext';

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
};

const REWARDS = [
  { id: '1', name: 'Cejas gratis',         points: 200,  icon: 'eye-outline',      accent: '#5CE1E6' },
  { id: '2', name: '$50 de descuento',     points: 500,  icon: 'pricetag-outline', accent: '#FF7A5C' },
  { id: '3', name: 'Barba Premium gratis', points: 800,  icon: 'man-outline',      accent: '#A78BFA' },
  { id: '4', name: 'Corte Clásico gratis', points: 1000, icon: 'cut-outline',      accent: '#E8C547' },
];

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
        Animated.timing(pulse, { toValue: 1.08, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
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
export default function LoyaltyScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode } = useAccessible();
  const { points, tier, nextTier, nextTierPoints, transactions, redeemPoints } = useLoyalty();
  const { isTablet, isSmall, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const progress = Math.min((points || 0) / (nextTierPoints || 1), 1);
  const progressPct = Math.round(progress * 100);
  const remaining = Math.max((nextTierPoints || 0) - (points || 0), 0);

  const headerAnim = useAnimatedEntry(0);
  const heroAnim = useAnimatedEntry(120);
  const pulse = usePulse();

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };

  const handleRedeem = (reward: typeof REWARDS[0]) => {
    if ((points || 0) < reward.points) {
      speak('No tienes suficientes puntos');
      Alert.alert('Puntos insuficientes', `Necesitas ${reward.points - (points || 0)} puntos más`);
      return;
    }
    Alert.alert('Canjear', `¿Canjear ${reward.points} puntos por ${reward.name}?`, [
      { text: 'No', style: 'cancel' },
      {
        text: 'Sí, canjear',
        onPress: () => {
          redeemPoints(reward.points, reward.name);
          speak(`${reward.name} canjeado exitosamente`);
        },
      },
    ]);
  };

  // ─── Tier color map ───
  const tierColors: Record<string, string> = {
    Bronze: '#CD7F32',
    Silver: '#C0C0C0',
    Gold: THEME.gold,
    Platinum: '#E5E4E2',
    Diamond: THEME.accent3,
  };
  const currentTierColor = tierColors[tier] || THEME.gold;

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
        <FlatList
          data={transactions}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + s(14),
            paddingBottom: insets.bottom + s(40),
          }}
          ListHeaderComponent={
            <View>
              {/* ── HEADER ── */}
              <Animated.View style={{
                opacity: headerAnim.fade,
                transform: [{ translateY: headerAnim.translateY }],
                ...maxContent,
              }}>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(14),
                  paddingHorizontal: s(20),
                  marginBottom: s(20),
                }}>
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
                      Mis Puntos
                    </Text>
                    <Text style={{
                      fontSize: s(13),
                      color: THEME.textSec,
                      marginTop: s(2),
                    }}
                      allowFontScaling={false}
                    >
                      Programa de lealtad
                    </Text>
                  </View>

                  <GlassCard
                    style={{
                      paddingHorizontal: s(14),
                      paddingVertical: s(8),
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(6),
                    }}
                    borderColor={`${currentTierColor}30`}
                    borderRadius={s(12)}
                    intensity={14}
                    glowColor={currentTierColor}
                  >
                    <Ionicons name="trophy" size={s(13)} color={currentTierColor} />
                    <Text
                      style={{
                        fontSize: s(12),
                        fontWeight: '800',
                        color: currentTierColor,
                      }}
                      allowFontScaling={false}
                    >
                      {tier}
                    </Text>
                  </GlassCard>
                </View>
              </Animated.View>

              {/* ── HERO CARD CON PUNTOS ── */}
              <Animated.View style={{
                opacity: heroAnim.fade,
                transform: [{ translateY: heroAnim.translateY }],
                paddingHorizontal: s(20),
                marginBottom: s(20),
                ...maxContent,
              }}>
                <GlassCard
                  style={{ padding: s(24), alignItems: 'center' }}
                  borderColor={`${THEME.gold}25`}
                  borderRadius={s(24)}
                  glowColor={THEME.gold}
                  intensity={20}
                >
                  {/* Gradiente decorativo superior */}
                  <LinearGradient
                    colors={[`${THEME.gold}12`, 'transparent']}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: s(140),
                    }}
                  />

                  {/* Trofeo animado pulsante */}
                  <Animated.View style={{
                    transform: [{ scale: pulse }],
                    width: s(70),
                    height: s(70),
                    borderRadius: s(22),
                    backgroundColor: `${THEME.gold}15`,
                    borderWidth: 2,
                    borderColor: `${THEME.gold}40`,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: s(12),
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.gold,
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.5,
                        shadowRadius: 20,
                      },
                      android: { elevation: 12 },
                    }),
                  }}>
                    <Ionicons name="trophy" size={s(34)} color={THEME.gold} />
                  </Animated.View>

                  {/* Puntos grandes con gradiente */}
                  <Text
                    style={{
                      fontSize: s(56),
                      fontWeight: '800',
                      color: THEME.gold,
                      letterSpacing: 1,
                      lineHeight: s(64),
                      ...Platform.select({
                        ios: {
                          shadowColor: THEME.gold,
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.5,
                          shadowRadius: 12,
                        },
                      }),
                    }}
                    allowFontScaling={false}
                  >
                    {points || 0}
                  </Text>

                  <Text
                    style={{
                      color: THEME.textSec,
                      marginTop: s(4),
                      fontSize: s(13),
                      letterSpacing: 0.3,
                      textTransform: 'uppercase',
                      fontWeight: '600',
                    }}
                    allowFontScaling={false}
                  >
                    Puntos acumulados
                  </Text>

                  {/* Tier flow: Actual → Siguiente */}
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(8),
                    marginTop: s(18),
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(5),
                      backgroundColor: `${currentTierColor}20`,
                      paddingHorizontal: s(12),
                      paddingVertical: s(5),
                      borderRadius: s(20),
                      borderWidth: 1,
                      borderColor: `${currentTierColor}40`,
                    }}>
                      <Ionicons name="medal" size={s(12)} color={currentTierColor} />
                      <Text
                        style={{
                          fontWeight: '800',
                          color: currentTierColor,
                          fontSize: s(12),
                          letterSpacing: 0.4,
                        }}
                        allowFontScaling={false}
                      >
                        {tier}
                      </Text>
                    </View>

                    <Ionicons name="arrow-forward" size={s(13)} color={THEME.textMuted} />

                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(5),
                      backgroundColor: `${THEME.gold}10`,
                      paddingHorizontal: s(12),
                      paddingVertical: s(5),
                      borderRadius: s(20),
                      borderWidth: 1,
                      borderStyle: 'dashed',
                      borderColor: `${THEME.gold}30`,
                    }}>
                      <Ionicons name="trophy-outline" size={s(12)} color={THEME.gold} />
                      <Text
                        style={{
                          color: THEME.gold,
                          fontSize: s(12),
                          fontWeight: '700',
                          letterSpacing: 0.3,
                        }}
                        allowFontScaling={false}
                      >
                        {nextTier}
                      </Text>
                    </View>
                  </View>

                  {/* Barra de progreso premium */}
                  <View style={{
                    width: '100%',
                    height: s(10),
                    borderRadius: s(5),
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    marginTop: s(16),
                    overflow: 'hidden',
                    borderWidth: 1,
                    borderColor: THEME.glassBorder,
                  }}>
                    <LinearGradient
                      colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        height: '100%',
                        width: `${progressPct}%`,
                        borderRadius: s(5),
                      }}
                    />
                  </View>

                  {/* Info de progreso */}
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                    marginTop: s(8),
                  }}>
                    <Text
                      style={{
                        color: THEME.gold,
                        fontSize: s(11),
                        fontWeight: '700',
                      }}
                      allowFontScaling={false}
                    >
                      {progressPct}% completado
                    </Text>
                    <Text
                      style={{
                        color: THEME.textMuted,
                        fontSize: s(11),
                        fontWeight: '600',
                      }}
                      allowFontScaling={false}
                    >
                      Faltan {remaining} pts
                    </Text>
                  </View>
                </GlassCard>
              </Animated.View>

              {/* ── SECTION: CANJEAR PUNTOS ── */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: s(20),
                marginBottom: s(14),
                gap: s(8),
                ...maxContent,
              }}>
                <View style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.gold,
                  borderRadius: s(2),
                }} />
                <Ionicons name="gift-outline" size={s(15)} color={THEME.gold} />
                <Text style={{
                  fontSize: s(13),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
                  allowFontScaling={false}
                >
                  Canjear puntos
                </Text>
              </View>

              {/* REWARDS LIST */}
              <View style={{ ...maxContent, paddingHorizontal: s(20), gap: s(10), marginBottom: s(20) }}>
                {REWARDS.map((r, idx) => {
                  const canRedeem = (points || 0) >= r.points;
                  const pct = Math.min(((points || 0) / r.points) * 100, 100);
                  return (
                    <AnimatedTouchable
                      key={r.id}
                      onPress={() => handleRedeem(r)}
                      activeOpacity={0.85}
                      accessibilityLabel={`Canjear ${r.points} puntos por ${r.name}`}
                    >
                      <GlassCard
                        style={{ padding: s(14) }}
                        borderColor={canRedeem ? `${r.accent}30` : `${r.accent}10`}
                        borderRadius={s(16)}
                        glowColor={canRedeem ? r.accent : undefined}
                        intensity={canRedeem ? 16 : 12}
                      >
                        {canRedeem && (
                          <View style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: s(3),
                            backgroundColor: r.accent,
                            borderTopLeftRadius: s(16),
                            borderBottomLeftRadius: s(16),
                          }} />
                        )}

                        <View style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: s(12),
                        }}>
                          {/* Icono */}
                          <View style={{
                            width: s(48),
                            height: s(48),
                            borderRadius: s(14),
                            backgroundColor: `${r.accent}15`,
                            borderWidth: 1,
                            borderColor: `${r.accent}28`,
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: canRedeem ? 1 : 0.5,
                          }}>
                            <Ionicons name={r.icon as any} size={s(22)} color={r.accent} />
                          </View>

                          {/* Info y progreso */}
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text
                              style={{
                                fontWeight: '700',
                                color: canRedeem ? THEME.text : THEME.textSec,
                                fontSize: s(isSmall ? 13 : 14),
                                letterSpacing: 0.2,
                              }}
                              numberOfLines={1}
                              allowFontScaling={false}
                            >
                              {r.name}
                            </Text>

                            <View style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: s(5),
                              marginTop: s(4),
                            }}>
                              <Ionicons
                                name="diamond-outline"
                                size={s(10)}
                                color={canRedeem ? r.accent : THEME.textMuted}
                              />
                              <Text
                                style={{
                                  color: canRedeem ? r.accent : THEME.textMuted,
                                  fontSize: s(11),
                                  fontWeight: '700',
                                }}
                                allowFontScaling={false}
                              >
                                {r.points} pts
                              </Text>
                            </View>

                            {/* Mini barra de progreso por recompensa */}
                            {!canRedeem && (
                              <View style={{
                                marginTop: s(8),
                                height: s(3),
                                borderRadius: s(2),
                                backgroundColor: 'rgba(255,255,255,0.06)',
                                overflow: 'hidden',
                              }}>
                                <View style={{
                                  height: '100%',
                                  width: `${pct}%`,
                                  backgroundColor: r.accent,
                                  opacity: 0.6,
                                }} />
                              </View>
                            )}
                          </View>

                          {/* Botón canjear */}
                          {canRedeem ? (
                            <View>
                              <LinearGradient
                                colors={[r.accent, `${r.accent}DD`]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={{
                                  paddingHorizontal: s(14),
                                  paddingVertical: s(8),
                                  borderRadius: s(10),
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: s(5),
                                  ...Platform.select({
                                    ios: {
                                      shadowColor: r.accent,
                                      shadowOffset: { width: 0, height: 4 },
                                      shadowOpacity: 0.35,
                                      shadowRadius: 8,
                                    },
                                    android: { elevation: 4 },
                                  }),
                                }}
                              >
                                <Ionicons name="gift" size={s(12)} color={THEME.dark} />
                                <Text
                                  style={{
                                    fontWeight: '800',
                                    fontSize: s(11),
                                    color: THEME.dark,
                                    letterSpacing: 0.5,
                                  }}
                                  allowFontScaling={false}
                                >
                                  Canjear
                                </Text>
                              </LinearGradient>
                            </View>
                          ) : (
                            <View style={{
                              paddingHorizontal: s(10),
                              paddingVertical: s(8),
                              borderRadius: s(10),
                              backgroundColor: THEME.glass,
                              borderWidth: 1,
                              borderColor: THEME.glassBorder,
                              alignItems: 'center',
                            }}>
                              <Text
                                style={{
                                  fontWeight: '700',
                                  fontSize: s(9),
                                  color: THEME.textMuted,
                                  letterSpacing: 0.3,
                                }}
                                allowFontScaling={false}
                              >
                                Faltan
                              </Text>
                              <Text
                                style={{
                                  fontWeight: '800',
                                  fontSize: s(11),
                                  color: r.accent,
                                  marginTop: s(1),
                                }}
                                allowFontScaling={false}
                              >
                                {r.points - (points || 0)}
                              </Text>
                            </View>
                          )}
                        </View>
                      </GlassCard>
                    </AnimatedTouchable>
                  );
                })}
              </View>

              {/* ── SECTION: HISTORIAL ── */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: s(20),
                marginBottom: s(14),
                marginTop: s(4),
                gap: s(8),
                ...maxContent,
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
                  Historial de puntos
                </Text>
              </View>
            </View>
          }
          renderItem={({ item, index }) => {
            const isEarn = item.type === 'earn';
            const color = isEarn ? THEME.success : THEME.error;
            return (
              <View style={{
                paddingHorizontal: s(20),
                marginBottom: s(8),
                ...maxContent,
              }}>
                <GlassCard
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(12),
                    padding: s(12),
                  }}
                  borderColor={`${color}15`}
                  borderRadius={s(14)}
                  intensity={12}
                >
                  <View style={{
                    width: s(36),
                    height: s(36),
                    borderRadius: s(11),
                    backgroundColor: `${color}15`,
                    borderWidth: 1,
                    borderColor: `${color}25`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Ionicons
                      name={isEarn ? 'add' : 'remove'}
                      size={s(18)}
                      color={color}
                    />
                  </View>

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      style={{
                        color: THEME.text,
                        fontSize: s(13),
                        fontWeight: '600',
                      }}
                      numberOfLines={1}
                      allowFontScaling={false}
                    >
                      {item.description}
                    </Text>
                    <Text
                      style={{
                        color: THEME.textMuted,
                        fontSize: s(11),
                        marginTop: s(2),
                      }}
                      allowFontScaling={false}
                    >
                      {item.date}
                    </Text>
                  </View>

                  <View style={{
                    backgroundColor: `${color}12`,
                    paddingHorizontal: s(10),
                    paddingVertical: s(5),
                    borderRadius: s(10),
                    borderWidth: 1,
                    borderColor: `${color}22`,
                  }}>
                    <Text
                      style={{
                        fontWeight: '800',
                        fontSize: s(13),
                        color: color,
                        letterSpacing: 0.3,
                      }}
                      allowFontScaling={false}
                    >
                      {isEarn ? '+' : '-'}{item.points}
                    </Text>
                  </View>
                </GlassCard>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={{
              paddingHorizontal: s(20),
              alignItems: 'center',
              ...maxContent,
            }}>
              <GlassCard
                style={{
                  padding: s(24),
                  alignItems: 'center',
                  width: '100%',
                }}
                borderColor={THEME.glassBorder}
                borderRadius={s(18)}
                intensity={12}
              >
                <View style={{
                  width: s(56),
                  height: s(56),
                  borderRadius: s(18),
                  backgroundColor: `${THEME.gold}10`,
                  borderWidth: 1,
                  borderColor: `${THEME.gold}20`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: s(12),
                }}>
                  <Ionicons name="receipt-outline" size={s(28)} color={THEME.gold} />
                </View>
                <Text
                  style={{
                    color: THEME.text,
                    fontSize: s(14),
                    fontWeight: '700',
                    textAlign: 'center',
                  }}
                  allowFontScaling={false}
                >
                  Sin movimientos aún
                </Text>
                <Text
                  style={{
                    color: THEME.textSec,
                    fontSize: s(12),
                    textAlign: 'center',
                    marginTop: s(6),
                    lineHeight: s(17),
                  }}
                  allowFontScaling={false}
                >
                  Tu historial de puntos aparecerá aquí
                </Text>
              </GlassCard>
            </View>
          }
        />
      </View>
    </View>
  );
}
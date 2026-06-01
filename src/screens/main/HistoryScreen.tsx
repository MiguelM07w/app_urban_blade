import React, { useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Platform,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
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
  warning: '#FF9800',
  error: '#E85454',
};

const HISTORY = [
  { id: '1', service: 'Corte Clásico',  barber: 'Miguel Ángel', date: '27 Ene 2025', time: '15:00', amount: 80,  status: 'completed', reviewed: false, icon: 'cut-outline' },
  { id: '2', service: 'Fade & Blend',   barber: 'Miguel Ángel', date: '15 Ene 2025', time: '12:00', amount: 120, status: 'completed', reviewed: true,  icon: 'color-wand-outline' },
  { id: '3', service: 'Barba Premium',  barber: 'Carlos Ruiz',  date: '20 Dic 2024', time: '10:00', amount: 60,  status: 'completed', reviewed: true,  icon: 'man-outline' },
  { id: '4', service: 'Corte Clásico',  barber: 'Luis Moreno',  date: '10 Dic 2024', time: '16:00', amount: 80,  status: 'completed', reviewed: false, icon: 'cut-outline' },
  { id: '5', service: 'Afeitado Ritual',barber: 'Miguel Ángel', date: '25 Nov 2024', time: '11:00', amount: 90,  status: 'completed', reviewed: true,  icon: 'sparkles-outline' },
];

// Mapa de colores por servicio
const SERVICE_COLORS: Record<string, string> = {
  'Corte Clásico': THEME.accent2,
  'Fade & Blend': THEME.accent4,
  'Barba Premium': THEME.accent3,
  'Afeitado Ritual': THEME.accent5,
};

// ✅ Iconos válidos en Ionicons (fallback si llega 'account-circle')
const VALID_IONICONS: Record<string, string> = {
  'account-circle': 'person-circle-outline',
};

const sanitizeIonicon = (iconName: string): any => {
  return VALID_IONICONS[iconName] || iconName;
};

function groupByMonth(items: typeof HISTORY) {
  const groups: Record<string, typeof HISTORY> = {};
  items.forEach(i => {
    const parts = i.date.split(' ');
    const key = `${parts[1]} ${parts[2]}`;
    (groups[key] = groups[key] || []).push(i);
  });
  return Object.entries(groups);
}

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
export default function HistoryScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode } = useAccessible();
  // ✅ FIX: Agregado 'isTiny' al destructuring
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const grouped = groupByMonth(HISTORY);
  const totalSpent = HISTORY.reduce((s2, h) => s2 + h.amount, 0);
  const pendingReviews = HISTORY.filter(h => !h.reviewed).length;

  const headerAnim = useAnimatedEntry(0);
  const summaryAnim = useAnimatedEntry(120);

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };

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
          data={grouped}
          keyExtractor={([m]) => m}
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
                      Historial
                    </Text>
                    <Text style={{
                      fontSize: s(13),
                      color: THEME.textSec,
                      marginTop: s(2),
                    }}
                      allowFontScaling={false}
                    >
                      Todos tus servicios pasados
                    </Text>
                  </View>

                  <GlassCard
                    style={{
                      paddingHorizontal: s(14),
                      paddingVertical: s(8),
                    }}
                    borderColor={`${THEME.gold}20`}
                    borderRadius={s(12)}
                    intensity={14}
                  >
                    <Text style={{
                      fontSize: s(13),
                      fontWeight: '700',
                      color: THEME.gold,
                    }}
                      allowFontScaling={false}
                    >
                      {HISTORY.length}
                    </Text>
                  </GlassCard>
                </View>
              </Animated.View>

              {/* ── SUMMARY: 3 STATS CARDS ── */}
              <Animated.View style={{
                opacity: summaryAnim.fade,
                transform: [{ translateY: summaryAnim.translateY }],
                paddingHorizontal: s(20),
                marginBottom: s(20),
                ...maxContent,
              }}>
                <View style={{
                  flexDirection: 'row',
                  gap: s(10),
                }}>
                  {/* Servicios */}
                  <View style={{ flex: 1 }}>
                    <GlassCard
                      style={{
                        padding: s(14),
                        alignItems: 'center',
                        gap: s(6),
                      }}
                      borderColor={`${THEME.accent1}20`}
                      borderRadius={s(16)}
                      intensity={14}
                    >
                      <View style={{
                        width: s(32),
                        height: s(32),
                        borderRadius: s(10),
                        backgroundColor: `${THEME.accent1}15`,
                        borderWidth: 1,
                        borderColor: `${THEME.accent1}25`,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Ionicons name="cut-outline" size={s(15)} color={THEME.accent1} />
                      </View>
                      <Text
                        style={{
                          fontSize: s(isTiny ? 18 : 22),
                          fontWeight: '800',
                          color: THEME.text,
                          letterSpacing: 0.3,
                        }}
                        allowFontScaling={false}
                      >
                        {HISTORY.length}
                      </Text>
                      <Text
                        style={{
                          color: THEME.textSec,
                          fontSize: s(10),
                          fontWeight: '600',
                          letterSpacing: 0.4,
                          textTransform: 'uppercase',
                        }}
                        allowFontScaling={false}
                      >
                        Servicios
                      </Text>
                    </GlassCard>
                  </View>

                  {/* Total gastado */}
                  <View style={{ flex: 1 }}>
                    <GlassCard
                      style={{
                        padding: s(14),
                        alignItems: 'center',
                        gap: s(6),
                      }}
                      borderColor={`${THEME.gold}25`}
                      borderRadius={s(16)}
                      glowColor={THEME.gold}
                      intensity={16}
                    >
                      <View style={{
                        width: s(32),
                        height: s(32),
                        borderRadius: s(10),
                        backgroundColor: `${THEME.gold}15`,
                        borderWidth: 1,
                        borderColor: `${THEME.gold}30`,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Ionicons name="cash-outline" size={s(15)} color={THEME.gold} />
                      </View>
                      <Text
                        style={{
                          fontSize: s(isTiny ? 18 : 22),
                          fontWeight: '800',
                          color: THEME.gold,
                          letterSpacing: 0.3,
                        }}
                        allowFontScaling={false}
                      >
                        ${totalSpent}
                      </Text>
                      <Text
                        style={{
                          color: THEME.textSec,
                          fontSize: s(10),
                          fontWeight: '600',
                          letterSpacing: 0.4,
                          textTransform: 'uppercase',
                        }}
                        allowFontScaling={false}
                      >
                        Gastado
                      </Text>
                    </GlassCard>
                  </View>

                  {/* Sin reseña */}
                  <View style={{ flex: 1 }}>
                    <GlassCard
                      style={{
                        padding: s(14),
                        alignItems: 'center',
                        gap: s(6),
                      }}
                      borderColor={pendingReviews > 0 ? `${THEME.warning}25` : `${THEME.success}15`}
                      borderRadius={s(16)}
                      glowColor={pendingReviews > 0 ? THEME.warning : undefined}
                      intensity={14}
                    >
                      <View style={{
                        width: s(32),
                        height: s(32),
                        borderRadius: s(10),
                        backgroundColor: pendingReviews > 0
                          ? `${THEME.warning}15`
                          : `${THEME.success}15`,
                        borderWidth: 1,
                        borderColor: pendingReviews > 0
                          ? `${THEME.warning}25`
                          : `${THEME.success}25`,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Ionicons
                          name={pendingReviews > 0 ? 'star-outline' : 'checkmark-circle-outline'}
                          size={s(15)}
                          color={pendingReviews > 0 ? THEME.warning : THEME.success}
                        />
                      </View>
                      <Text
                        style={{
                          fontSize: s(isTiny ? 18 : 22),
                          fontWeight: '800',
                          color: pendingReviews > 0 ? THEME.warning : THEME.success,
                          letterSpacing: 0.3,
                        }}
                        allowFontScaling={false}
                      >
                        {pendingReviews}
                      </Text>
                      <Text
                        style={{
                          color: THEME.textSec,
                          fontSize: s(10),
                          fontWeight: '600',
                          letterSpacing: 0.4,
                          textTransform: 'uppercase',
                        }}
                        allowFontScaling={false}
                      >
                        Sin reseña
                      </Text>
                    </GlassCard>
                  </View>
                </View>
              </Animated.View>
            </View>
          }
          renderItem={({ item: [month, items], index: groupIndex }) => {
            const groupTotal = items.reduce((acc, it) => acc + it.amount, 0);

            return (
              <View style={maxContent}>
                {/* MONTH HEADER */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: s(20),
                  paddingTop: s(8),
                  paddingBottom: s(12),
                  gap: s(8),
                }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(8),
                    flex: 1,
                    minWidth: 0,
                  }}>
                    <View style={{
                      width: s(4),
                      height: s(18),
                      backgroundColor: THEME.gold,
                      borderRadius: s(2),
                    }} />
                    <Ionicons name="calendar-outline" size={s(14)} color={THEME.gold} />
                    <Text
                      style={{
                        fontSize: s(13),
                        fontWeight: '700',
                        color: THEME.textSec,
                        letterSpacing: 0.4,
                        textTransform: 'uppercase',
                      }}
                      allowFontScaling={false}
                    >
                      {month}
                    </Text>
                  </View>

                  {/* Pill con total del mes */}
                  <View style={{
                    backgroundColor: `${THEME.gold}10`,
                    paddingHorizontal: s(10),
                    paddingVertical: s(4),
                    borderRadius: s(10),
                    borderWidth: 1,
                    borderColor: `${THEME.gold}20`,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(4),
                  }}>
                    <Text
                      style={{
                        fontSize: s(10),
                        color: THEME.textMuted,
                        fontWeight: '600',
                      }}
                      allowFontScaling={false}
                    >
                      {items.length} ·
                    </Text>
                    <Text
                      style={{
                        fontSize: s(11),
                        color: THEME.gold,
                        fontWeight: '800',
                      }}
                      allowFontScaling={false}
                    >
                      ${groupTotal}
                    </Text>
                  </View>
                </View>

                {/* CARDS DEL MES */}
                <View style={{ paddingHorizontal: s(20), gap: s(10) }}>
                  {items.map((item, itemIndex) => {
                    const serviceColor = SERVICE_COLORS[item.service] || THEME.gold;
                    // ✅ FIX: Sanitiza el nombre del icono por si llega 'account-circle'
                    const safeIconName = sanitizeIonicon(item.icon);

                    return (
                      <GlassCard
                        key={item.id}
                        style={{ overflow: 'hidden' }}
                        borderColor={`${serviceColor}15`}
                        borderRadius={s(16)}
                        intensity={14}
                        accessibilityLabel={`${item.service} con ${item.barber}, ${item.date}, $${item.amount}`}
                      >
                        {/* Top accent line */}
                        <LinearGradient
                          colors={
                            item.reviewed
                              ? [THEME.success, `${THEME.success}40`]
                              : [THEME.warning, `${THEME.warning}40`]
                          }
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={{ height: s(3) }}
                        />

                        <View style={{ padding: s(14) }}>
                          {/* CARD TOP */}
                          <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: s(12),
                          }}>
                            {/* Icono servicio */}
                            <View style={{
                              width: s(46),
                              height: s(46),
                              borderRadius: s(14),
                              backgroundColor: `${serviceColor}15`,
                              borderWidth: 1,
                              borderColor: `${serviceColor}28`,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}>
                              <Ionicons name={safeIconName} size={s(20)} color={serviceColor} />
                            </View>

                            {/* Info */}
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <Text
                                style={{
                                  fontWeight: '700',
                                  color: THEME.text,
                                  fontSize: s(isSmall ? 13 : 14),
                                  letterSpacing: 0.2,
                                  marginBottom: s(3),
                                }}
                                numberOfLines={1}
                                allowFontScaling={false}
                              >
                                {item.service}
                              </Text>

                              <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: s(5),
                                marginBottom: s(3),
                              }}>
                                <Ionicons name="person-outline" size={s(11)} color={THEME.textMuted} />
                                <Text
                                  style={{
                                    color: THEME.textSec,
                                    fontSize: s(11),
                                  }}
                                  numberOfLines={1}
                                  allowFontScaling={false}
                                >
                                  {item.barber}
                                </Text>
                              </View>

                              <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: s(5),
                              }}>
                                <Ionicons name="time-outline" size={s(11)} color={THEME.textMuted} />
                                <Text
                                  style={{
                                    color: THEME.textMuted,
                                    fontSize: s(11),
                                    fontWeight: '500',
                                  }}
                                  allowFontScaling={false}
                                >
                                  {item.date} · {item.time}
                                </Text>
                              </View>
                            </View>

                            {/* Amount + Status badge */}
                            <View style={{
                              alignItems: 'flex-end',
                              gap: s(6),
                            }}>
                              <Text
                                style={{
                                  fontWeight: '800',
                                  color: THEME.gold,
                                  fontSize: s(isTiny ? 14 : 17),
                                  letterSpacing: 0.3,
                                }}
                                allowFontScaling={false}
                              >
                                ${item.amount}
                              </Text>
                              <View style={{
                                backgroundColor: item.reviewed
                                  ? `${THEME.success}12`
                                  : `${THEME.warning}12`,
                                paddingHorizontal: s(7),
                                paddingVertical: s(2),
                                borderRadius: s(6),
                                borderWidth: 1,
                                borderColor: item.reviewed
                                  ? `${THEME.success}22`
                                  : `${THEME.warning}22`,
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: s(3),
                              }}>
                                <Ionicons
                                  name={item.reviewed ? 'checkmark-circle' : 'time'}
                                  size={s(9)}
                                  color={item.reviewed ? THEME.success : THEME.warning}
                                />
                                <Text
                                  style={{
                                    fontSize: s(9),
                                    fontWeight: '700',
                                    color: item.reviewed ? THEME.success : THEME.warning,
                                    letterSpacing: 0.3,
                                  }}
                                  allowFontScaling={false}
                                >
                                  {item.reviewed ? 'OK' : 'PEND'}
                                </Text>
                              </View>
                            </View>
                          </View>

                          {/* ACTIONS */}
                          <View style={{
                            flexDirection: 'row',
                            gap: s(8),
                            marginTop: s(12),
                            paddingTop: s(12),
                            borderTopWidth: 1,
                            borderTopColor: THEME.glassBorder,
                          }}>
                            {!item.reviewed && (
                              <AnimatedTouchable
                                onPress={() => {
                                  speak('Dejar reseña');
                                  navigation.navigate('LeaveReview', { appointment: item });
                                }}
                                style={{ flex: 1 }}
                                accessibilityLabel="Dejar reseña"
                              >
                                <View style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: s(6),
                                  paddingVertical: s(9),
                                  borderRadius: s(10),
                                  backgroundColor: `${THEME.accent2}15`,
                                  borderWidth: 1,
                                  borderColor: `${THEME.accent2}30`,
                                }}>
                                  <Ionicons name="star-outline" size={s(13)} color={THEME.accent2} />
                                  <Text
                                    style={{
                                      fontSize: s(12),
                                      fontWeight: '700',
                                      color: THEME.accent2,
                                      letterSpacing: 0.3,
                                    }}
                                    allowFontScaling={false}
                                  >
                                    Reseñar
                                  </Text>
                                </View>
                              </AnimatedTouchable>
                            )}

                            <AnimatedTouchable
                              onPress={() => {
                                speak('Reagendar');
                                navigation.navigate('Reschedule', { appointment: item });
                              }}
                              style={{ flex: 1 }}
                              accessibilityLabel="Reagendar"
                            >
                              <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: s(6),
                                paddingVertical: s(9),
                                borderRadius: s(10),
                                backgroundColor: `${THEME.gold}15`,
                                borderWidth: 1,
                                borderColor: `${THEME.gold}30`,
                              }}>
                                <Ionicons name="refresh-outline" size={s(13)} color={THEME.gold} />
                                <Text
                                  style={{
                                    fontSize: s(12),
                                    fontWeight: '700',
                                    color: THEME.gold,
                                    letterSpacing: 0.3,
                                  }}
                                  allowFontScaling={false}
                                >
                                  Reagendar
                                </Text>
                              </View>
                            </AnimatedTouchable>
                          </View>
                        </View>
                      </GlassCard>
                    );
                  })}
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={{
              paddingHorizontal: s(20),
              alignItems: 'center',
              paddingTop: s(20),
              ...maxContent,
            }}>
              <GlassCard
                style={{
                  padding: s(28),
                  alignItems: 'center',
                  width: '100%',
                }}
                borderColor={`${THEME.gold}15`}
                borderRadius={s(20)}
                intensity={14}
              >
                <View style={{
                  width: s(70),
                  height: s(70),
                  borderRadius: s(22),
                  backgroundColor: `${THEME.gold}10`,
                  borderWidth: 1.5,
                  borderColor: `${THEME.gold}25`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: s(14),
                }}>
                  <Ionicons name="time-outline" size={s(32)} color={THEME.gold} />
                </View>
                <Text
                  style={{
                    color: THEME.text,
                    fontSize: s(15),
                    fontWeight: '700',
                    textAlign: 'center',
                  }}
                  allowFontScaling={false}
                >
                  Aún sin historial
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
                  Tus servicios pasados aparecerán aquí
                </Text>
              </GlassCard>
            </View>
          }
        />
      </View>
    </View>
  );
}
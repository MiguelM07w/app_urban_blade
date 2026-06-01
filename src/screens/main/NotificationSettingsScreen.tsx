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
  accent5: '#A78BFA',
  success: '#4AE88B',
  error: '#E85454',
};

const SETTINGS = [
  { key: 'reminders',  label: 'Recordatorios de cita', desc: 'Te avisamos 1h y 24h antes',     icon: 'alarm-outline',            color: '#4CAF50', default: true,  category: 'citas' },
  { key: 'promos',     label: 'Promociones y ofertas', desc: 'Descuentos en servicios',         icon: 'pricetag-outline',         color: '#E8C547', default: true,  category: 'marketing' },
  { key: 'status',     label: 'Estado de cita',        desc: 'Confirmación, cancelación...',    icon: 'checkmark-circle-outline', color: '#5CE1E6', default: true,  category: 'citas' },
  { key: 'newService', label: 'Nuevos servicios',      desc: 'Cuando agregamos algo nuevo',     icon: 'add-circle-outline',       color: '#A78BFA', default: false, category: 'novedades' },
  { key: 'reviews',    label: 'Reseñas de barberos',   desc: 'Cuando otros clientes reseñan',   icon: 'star-outline',             color: '#FF7A5C', default: false, category: 'novedades' },
  { key: 'products',   label: 'Productos en oferta',   desc: 'Descuentos en tienda',            icon: 'bag-outline',              color: '#FF9800', default: true,  category: 'marketing' },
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

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -40, -80, -40, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 60, 0],
  });
  const tx3 = wave3.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [0, -50, 30, 0],
  });
  const tx4 = wave4.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -70, 0],
  });
  const tx5 = wave5.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 90, 0],
  });

  const ty1 = verticalFlow.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -12, 0],
  });
  const ty2 = verticalFlow.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 8, 0],
  });

  const scale1 = wave2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.05, 1],
  });

  const rotate3 = wave3.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '3deg'],
  });

  const svgW = w + 200;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={{
        position: 'absolute',
        top: -60,
        left: -100,
        transform: [{ translateX: tx5 }, { translateY: ty2 }],
        opacity: 0.5,
      }}>
        <Svg width={svgW} height={h * 0.55} viewBox={`0 0 ${svgW} ${h * 0.55}`}>
          <Defs>
            <SvgLinearGradient id="topAmbient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0.05" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,0 L0,${h * 0.32}
                C${svgW * 0.2},${h * 0.42} ${svgW * 0.35},${h * 0.22} ${svgW * 0.5},${h * 0.3}
                S${svgW * 0.8},${h * 0.4} ${svgW},${h * 0.28}
                L${svgW},0 Z`}
            fill="url(#topAmbient)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute',
        top: h * 0.05,
        left: -150,
        transform: [{ translateX: tx4 }],
        opacity: 0.35,
      }}>
        <Svg width={svgW + 100} height={h * 0.4} viewBox={`0 0 ${svgW + 100} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="topSecondary" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.accent3} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.18}
                C${svgW * 0.15},${h * 0.08} ${svgW * 0.3},${h * 0.28} ${svgW * 0.5},${h * 0.18}
                S${svgW * 0.75},${h * 0.08} ${svgW + 100},${h * 0.2}
                L${svgW + 100},0 L0,0 Z`}
            fill="url(#topSecondary)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute',
        top: h * 0.3,
        left: -120,
        transform: [
          { translateX: tx3 },
          { translateY: ty1 },
          { rotate: rotate3 },
        ],
        opacity: 0.3,
      }}>
        <Svg width={svgW} height={h * 0.5} viewBox={`0 0 ${svgW} ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="midWave" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.25}
                C${svgW * 0.2},${h * 0.15} ${svgW * 0.4},${h * 0.35} ${svgW * 0.6},${h * 0.25}
                S${svgW * 0.85},${h * 0.15} ${svgW},${h * 0.28}
                L${svgW},${h * 0.5} L0,${h * 0.5} Z`}
            fill="url(#midWave)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute',
        bottom: h * 0.05,
        left: -100,
        transform: [{ translateX: tx2 }, { scale: scale1 }],
        opacity: 0.45,
      }}>
        <Svg width={svgW} height={h * 0.45} viewBox={`0 0 ${svgW} ${h * 0.45}`}>
          <Defs>
            <SvgLinearGradient id="bottomFlow" x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.4" stopColor={THEME.accent2} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.2}
                C${svgW * 0.18},${h * 0.05} ${svgW * 0.35},${h * 0.3} ${svgW * 0.5},${h * 0.15}
                S${svgW * 0.75},${h * 0.3} ${svgW},${h * 0.18}
                L${svgW},${h * 0.45} L0,${h * 0.45} Z`}
            fill="url(#bottomFlow)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute',
        bottom: -40,
        left: -80,
        transform: [{ translateX: tx1 }, { translateY: ty2 }],
        opacity: 0.6,
      }}>
        <Svg width={svgW} height={h * 0.4} viewBox={`0 0 ${svgW} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="bottomMain" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.goldDark} stopOpacity="0.07" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.15}
                C${svgW * 0.12},${h * 0.02} ${svgW * 0.28},${h * 0.25} ${svgW * 0.42},${h * 0.12}
                S${svgW * 0.65},${h * 0.28} ${svgW * 0.78},${h * 0.15}
                S${svgW * 0.95},${h * 0.05} ${svgW},${h * 0.12}
                L${svgW},${h * 0.4} L0,${h * 0.4} Z`}
            fill="url(#bottomMain)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute',
        right: -100,
        top: h * 0.25,
        transform: [{ translateX: tx1 }],
        opacity: 0.4,
      }}>
        <Svg width={250} height={h * 0.5} viewBox={`0 0 250 ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="sideGlow" x1="1" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M250,0
                C200,${h * 0.1} 230,${h * 0.2} 180,${h * 0.3}
                C130,${h * 0.4} 200,${h * 0.45} 250,${h * 0.5}
                L250,0 Z`}
            fill="url(#sideGlow)"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ─── GLASS CARD ───
const GlassCard = ({
  children,
  style,
  intensity = 18,
  borderColor,
  borderRadius: br = 22,
  glowColor,
  ...rest
}: any) => {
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

const AnimatedTouchable = ({
  onPress,
  style,
  children,
  disabled,
  activeOpacity = 0.85,
  ...rest
}: any) => {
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
export default function NotificationSettingsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const { isTablet, isSmall, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const [prefs, setPrefs] = useState<Record<string, boolean>>(
    Object.fromEntries(SETTINGS.map(s => [s.key, s.default]))
  );

  const toggle = (key: string) => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const headerAnim = useAnimatedEntry(0);
  const contentAnim = useAnimatedEntry(150);

  // ─── Estadísticas de notificaciones ───
  const activeCount = Object.values(prefs).filter(Boolean).length;
  const totalCount = SETTINGS.length;

  // ─── Agrupar por categoría ───
  const categories = [
    { key: 'citas', label: 'Citas y reservas', icon: 'calendar-outline', accent: THEME.accent3 },
    { key: 'marketing', label: 'Ofertas y promos', icon: 'pricetag-outline', accent: THEME.accent2 },
    { key: 'novedades', label: 'Novedades', icon: 'sparkles-outline', accent: THEME.accent5 },
  ];

  // ─── Toggle all helpers ───
  const enableAll = () => {
    setPrefs(Object.fromEntries(SETTINGS.map(s => [s.key, true])));
  };
  const disableAll = () => {
    setPrefs(Object.fromEntries(SETTINGS.map(s => [s.key, false])));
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
        {/* ── HEADER ── */}
        <Animated.View style={{
          paddingTop: insets.top + s(14),
          paddingHorizontal: s(20),
          paddingBottom: s(8),
          opacity: headerAnim.fade,
          transform: [{ translateY: headerAnim.translateY }],
          ...maxContent,
        }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: s(14),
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
                maxFontSizeMultiplier={1.3}
              >
                Notificaciones
              </Text>
              <Text style={{
                fontSize: s(12),
                color: THEME.textSec,
                marginTop: s(2),
              }}>
                Personaliza tus alertas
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
              }}>
                {activeCount}/{totalCount}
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

              {/* ── HERO CARD: RESUMEN ── */}
              <GlassCard
                style={{ padding: s(18), marginBottom: s(20) }}
                borderColor={`${THEME.gold}18`}
                borderRadius={s(20)}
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
                    height: s(80),
                  }}
                />

                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(14),
                }}>
                  <View style={{
                    width: s(54),
                    height: s(54),
                    borderRadius: s(18),
                    backgroundColor: `${THEME.gold}12`,
                    borderWidth: 1.5,
                    borderColor: `${THEME.gold}30`,
                    alignItems: 'center',
                    justifyContent: 'center',
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.gold,
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.3,
                        shadowRadius: 12,
                      },
                      android: { elevation: 6 },
                    }),
                  }}>
                    <Ionicons
                      name={activeCount > 0 ? 'notifications' : 'notifications-off'}
                      size={s(24)}
                      color={THEME.gold}
                    />
                  </View>

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{
                      fontSize: s(15),
                      fontWeight: '800',
                      color: THEME.text,
                      letterSpacing: 0.3,
                    }}>
                      {activeCount === 0
                        ? 'Sin notificaciones'
                        : activeCount === totalCount
                          ? 'Todas activadas'
                          : `${activeCount} activas`}
                    </Text>
                    <Text style={{
                      fontSize: s(12),
                      color: THEME.textSec,
                      marginTop: s(2),
                      lineHeight: s(16),
                    }} numberOfLines={2}>
                      {activeCount === 0
                        ? 'Activa al menos una para no perderte nada'
                        : 'Mantente al día con lo que más te importa'}
                    </Text>
                  </View>
                </View>

                {/* Barra de progreso */}
                <View style={{ marginTop: s(14) }}>
                  <View style={{
                    height: s(6),
                    borderRadius: s(3),
                    backgroundColor: THEME.glassBorder,
                    overflow: 'hidden',
                  }}>
                    <LinearGradient
                      colors={[THEME.goldLight, THEME.gold]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        height: '100%',
                        width: `${(activeCount / totalCount) * 100}%`,
                      }}
                    />
                  </View>
                </View>

                {/* Botones rápidos */}
                <View style={{
                  flexDirection: 'row',
                  gap: s(10),
                  marginTop: s(14),
                }}>
                  <AnimatedTouchable
                    onPress={enableAll}
                    style={{ flex: 1 }}
                    accessibilityLabel="Activar todas las notificaciones"
                  >
                    <View style={{
                      paddingVertical: s(10),
                      borderRadius: s(12),
                      backgroundColor: `${THEME.success}12`,
                      borderWidth: 1,
                      borderColor: `${THEME.success}25`,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: s(6),
                    }}>
                      <Ionicons name="checkmark-done" size={s(14)} color={THEME.success} />
                      <Text style={{
                        fontSize: s(11),
                        fontWeight: '700',
                        color: THEME.success,
                        letterSpacing: 0.3,
                      }}>
                        Activar todas
                      </Text>
                    </View>
                  </AnimatedTouchable>

                  <AnimatedTouchable
                    onPress={disableAll}
                    style={{ flex: 1 }}
                    accessibilityLabel="Desactivar todas las notificaciones"
                  >
                    <View style={{
                      paddingVertical: s(10),
                      borderRadius: s(12),
                      backgroundColor: `${THEME.error}10`,
                      borderWidth: 1,
                      borderColor: `${THEME.error}20`,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: s(6),
                    }}>
                      <Ionicons name="close" size={s(14)} color={THEME.error} />
                      <Text style={{
                        fontSize: s(11),
                        fontWeight: '700',
                        color: THEME.error,
                        letterSpacing: 0.3,
                      }}>
                        Desactivar todas
                      </Text>
                    </View>
                  </AnimatedTouchable>
                </View>
              </GlassCard>

              {/* ── CATEGORÍAS Y SETTINGS ── */}
              {categories.map(cat => {
                const catSettings = SETTINGS.filter(s2 => s2.category === cat.key);
                if (catSettings.length === 0) return null;

                return (
                  <View key={cat.key} style={{ marginBottom: s(18) }}>
                    {/* Section label */}
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(8),
                      marginBottom: s(12),
                    }}>
                      <View style={{
                        width: s(4),
                        height: s(18),
                        backgroundColor: cat.accent,
                        borderRadius: s(2),
                      }} />
                      <Ionicons name={cat.icon as any} size={s(15)} color={cat.accent} />
                      <Text style={{
                        fontSize: s(13),
                        fontWeight: '700',
                        color: THEME.textSec,
                        letterSpacing: 0.4,
                        textTransform: 'uppercase',
                      }}>
                        {cat.label}
                      </Text>
                    </View>

                    {/* Settings cards */}
                    <View style={{ gap: s(10) }}>
                      {catSettings.map(setting => {
                        const isActive = prefs[setting.key];
                        return (
                          <AnimatedTouchable
                            key={setting.key}
                            onPress={() => toggle(setting.key)}
                            activeOpacity={0.85}
                            accessibilityRole="switch"
                            accessibilityState={{ checked: isActive }}
                            accessibilityLabel={`${setting.label}, ${isActive ? 'activado' : 'desactivado'}`}
                          >
                            <GlassCard
                              style={{ padding: s(14) }}
                              borderColor={isActive ? `${setting.color}30` : `${setting.color}10`}
                              borderRadius={s(16)}
                              glowColor={isActive ? setting.color : undefined}
                              intensity={isActive ? 16 : 12}
                            >
                              {/* Indicador izquierdo activo */}
                              {isActive && (
                                <View style={{
                                  position: 'absolute',
                                  left: 0,
                                  top: 0,
                                  bottom: 0,
                                  width: s(3),
                                  backgroundColor: setting.color,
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
                                  width: s(44),
                                  height: s(44),
                                  borderRadius: s(14),
                                  backgroundColor: isActive
                                    ? `${setting.color}15`
                                    : `${setting.color}08`,
                                  borderWidth: 1,
                                  borderColor: isActive
                                    ? `${setting.color}28`
                                    : `${setting.color}12`,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}>
                                  <Ionicons
                                    name={setting.icon as any}
                                    size={s(20)}
                                    color={isActive ? setting.color : THEME.textMuted}
                                  />
                                </View>

                                {/* Info */}
                                <View style={{ flex: 1, minWidth: 0 }}>
                                  <Text
                                    style={{
                                      fontWeight: '700',
                                      color: isActive ? THEME.text : THEME.textSec,
                                      fontSize: s(isSmall ? 13 : 14),
                                      letterSpacing: 0.2,
                                    }}
                                    numberOfLines={1}
                                    maxFontSizeMultiplier={1.3}
                                  >
                                    {setting.label}
                                  </Text>
                                  <Text
                                    style={{
                                      color: THEME.textMuted,
                                      fontSize: s(11),
                                      marginTop: s(2),
                                      lineHeight: s(15),
                                    }}
                                    numberOfLines={2}
                                  >
                                    {setting.desc}
                                  </Text>
                                </View>

                                {/* Switch nativo personalizado */}
                                <View style={{
                                  ...Platform.select({
                                    android: { transform: [{ scale: 1.05 }] },
                                  }),
                                }}>
                                  <Switch
                                    value={isActive}
                                    onValueChange={() => toggle(setting.key)}
                                    trackColor={{
                                      false: 'rgba(255,255,255,0.10)',
                                      true: `${setting.color}50`,
                                    }}
                                    thumbColor={isActive ? setting.color : '#666'}
                                    ios_backgroundColor="rgba(255,255,255,0.10)"
                                  />
                                </View>
                              </View>
                            </GlassCard>
                          </AnimatedTouchable>
                        );
                      })}
                    </View>
                  </View>
                );
              })}

              {/* ── INFO HINT ── */}
              <GlassCard
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: s(14),
                  gap: s(12),
                  marginTop: s(4),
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
                  maxFontSizeMultiplier={1.3}
                >
                  Puedes cambiar estas preferencias en cualquier momento. Los cambios se guardan automáticamente.
                </Text>
              </GlassCard>

            </Animated.View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
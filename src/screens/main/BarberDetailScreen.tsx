import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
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
  Circle,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
} from 'react-native-svg';
import { useAccessible } from '../../context/AccessibilityContext';
import { useFavorites } from '../../context/FavoritesContext';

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
  heart: '#E85454',
};

const PORTFOLIO = [
  { id: '1', title: 'Fade Moderno',          icon: 'color-wand-outline', accent: '#FF7A5C' },
  { id: '2', title: 'Diseño Tribal',          icon: 'brush-outline',      accent: '#A78BFA' },
  { id: '3', title: 'Barba Completa',         icon: 'man-outline',        accent: '#5CE1E6' },
  { id: '4', title: 'Corte Clásico Elegante', icon: 'cut-outline',        accent: '#E8C547' },
  { id: '5', title: 'Pompadour',              icon: 'sparkles-outline',   accent: '#4CAF50' },
];

const REVIEWS = [
  { id: '1', client: 'Juan Pérez',  rating: 5, text: 'Excelente fade, muy limpio.' },
  { id: '2', client: 'Carlos Ruiz', rating: 5, text: 'El mejor barbero de la zona.' },
  { id: '3', client: 'Luis Torres', rating: 4, text: 'Muy buen servicio, recomendado.' },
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

// ─── FONDO ANIMADO ───
const MeshWaveBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousAnim(16000);
  const wave2 = useContinuousAnim(22000);

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, -15, -30, -15, 5, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 20, 35, 20, 0],
  });

  const svgW = w + 120;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={{
        position: 'absolute',
        bottom: 0,
        left: -60,
        transform: [{ translateX: tx1 }],
        opacity: 0.4,
      }}>
        <Svg width={svgW} height={h * 0.42} viewBox={`0 0 ${svgW} ${h * 0.42}`}>
          <Defs>
            <SvgLinearGradient id="flowMesh1" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.03" />
              <Stop offset="0.5" stopColor={THEME.accent1} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.15} C${svgW * 0.15},${h * 0.05} ${svgW * 0.3},${h * 0.2} ${svgW * 0.45},${h * 0.1} S${svgW * 0.7},${h * 0.22} ${svgW * 0.85},${h * 0.12} S${svgW},${h * 0.18} ${svgW},${h * 0.15} L${svgW},${h * 0.42} L0,${h * 0.42} Z`}
            fill="url(#flowMesh1)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute',
        top: -40,
        right: -60,
        transform: [{ translateX: tx2 }],
        opacity: 0.22,
      }}>
        <Svg width={300} height={300} viewBox="0 0 300 300">
          <Defs>
            <RadialGradient id="flowGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.07" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="150" cy="150" r="150" fill="url(#flowGlow)" />
        </Svg>
      </Animated.View>
    </View>
  );
};

const GlowOrb = ({ size, top, left, right, bottom, color = THEME.gold, delay: d = 0 }: any) => {
  const glow = useRef(new Animated.Value(0.04)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 0.10, duration: 5000 + d, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.04, duration: 5000 + d, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <Animated.View style={{
      position: 'absolute',
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: color,
      opacity: glow,
      top,
      left,
      right,
      bottom,
    }} />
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

// ─── PANTALLA PRINCIPAL ───
export default function BarberDetailScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode, targets } = useAccessible();
  const { isFavorite, toggleFavorite, favorites } = useFavorites();
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const [footerHeight, setFooterHeight] = useState(0);
  const footerBottomPadding = Math.max(insets.bottom + s(16), s(28));

  const barber = route?.params?.barber;

  const barberAsFav = barber ? {
    id: barber.id,
    name: barber.name,
    specialty: barber.specialty,
    rating: barber.rating || 4.9,
    reviews: barber.reviews || 128,
    icon: barber.icon || 'account-circle',
    totalAppointments: 0,
  } : null;

  const isFav = barber ? isFavorite(barber.id) : false;

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };

  const headerAnim = useAnimatedEntry(0);
  const contentAnim = useAnimatedEntry(150);

  // ─── BARBERO NO ENCONTRADO ───
  if (!barber) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: THEME.dark,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: s(24),
      }}>
        <LinearGradient
          colors={[THEME.dark, '#080C14', THEME.darkAlt]}
          style={StyleSheet.absoluteFill}
        />
        <GlassCard
          style={{ padding: s(24), alignItems: 'center', gap: s(12) }}
          borderColor={`${THEME.gold}20`}
          borderRadius={s(20)}
        >
          <Ionicons name="alert-circle-outline" size={s(48)} color={THEME.gold} />
          <Text style={{
            color: THEME.text,
            fontSize: s(16),
            fontWeight: '700',
          }}>
            Barbero no encontrado
          </Text>
        </GlassCard>
      </View>
    );
  }

  // ─── SECTION LABEL ───
  const SectionLabel = ({ text, accentColor }: { text: string; accentColor?: string }) => (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: s(14),
      marginTop: s(8),
      gap: s(8),
    }}>
      <View style={{
        width: s(4),
        height: s(18),
        backgroundColor: accentColor || THEME.gold,
        borderRadius: s(2),
      }} />
      <Text style={{
        fontSize: s(15),
        fontWeight: '700',
        color: THEME.text,
        letterSpacing: 0.3,
      }}>
        {text}
      </Text>
    </View>
  );

  const portfolioCols = isTablet ? 4 : 3;
  const portfolioGap = s(10);
  const portfolioColW = (width - s(40) - portfolioGap * (portfolioCols - 1)) / portfolioCols;

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <MeshWaveBackground width={width} height={height} />
      <GlowOrb size={s(250)} top={-90} right={-80} color={THEME.gold} delay={0} />
      <GlowOrb size={s(180)} top={height * 0.45} left={-80} color={THEME.accent1} delay={2500} />
      <GlowOrb size={s(150)} bottom={height * 0.12} right={-50} color={THEME.accent5} delay={4000} />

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
                  fontSize: s(20),
                  fontWeight: '800',
                  color: THEME.text,
                  letterSpacing: 0.4,
                }}
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
              >
                Detalle
              </Text>
              <Text
                style={{
                  fontSize: s(12),
                  color: THEME.textSec,
                  marginTop: s(2),
                }}
                numberOfLines={1}
              >
                Información del barbero
              </Text>
            </View>

            <AnimatedTouchable
              onPress={() => {
                if (barberAsFav) {
                  toggleFavorite(barberAsFav);
                  speak(isFav
                    ? `${barber.name} removido de favoritos`
                    : `${barber.name} agregado a favoritos`);
                }
              }}
              accessibilityLabel={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
            >
              <GlassCard
                style={{
                  width: s(44),
                  height: s(44),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                borderColor={isFav ? `${THEME.heart}30` : `${THEME.gold}15`}
                borderRadius={s(14)}
                glowColor={isFav ? THEME.heart : undefined}
                intensity={14}
              >
                <Ionicons
                  name={isFav ? 'heart' : 'heart-outline'}
                  size={s(20)}
                  color={isFav ? THEME.heart : THEME.textSec}
                />
              </GlassCard>
            </AnimatedTouchable>
          </View>
        </Animated.View>

        {/* ── SCROLL CONTENT ── */}
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: footerHeight + s(20),
            paddingTop: s(8),
          }}
        >
          <View style={{ paddingHorizontal: s(20), ...maxContent }}>
            <Animated.View style={{
              opacity: contentAnim.fade,
              transform: [{ translateY: contentAnim.translateY }],
            }}>

              {/* ── AVATAR SECTION ── */}
              <GlassCard
                style={{
                  padding: s(20),
                  alignItems: 'center',
                  marginBottom: s(16),
                }}
                borderColor={`${THEME.gold}18`}
                borderRadius={s(22)}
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
                    height: s(120),
                  }}
                />

                <View style={{
                  width: s(100),
                  height: s(100),
                  borderRadius: s(30),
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
                      shadowOpacity: 0.3,
                      shadowRadius: 16,
                    },
                    android: { elevation: 8 },
                  }),
                }}>
                  <Text style={{
                    fontSize: s(40),
                    fontWeight: '800',
                    color: THEME.gold,
                  }}>
                    {barber.name?.charAt(0) || '?'}
                  </Text>
                </View>

                <Text
                  style={{
                    fontSize: s(22),
                    fontWeight: '800',
                    color: THEME.text,
                    letterSpacing: 0.4,
                    textAlign: 'center',
                  }}
                  maxFontSizeMultiplier={1.3}
                >
                  {barber.name}
                </Text>

                <Text style={{
                  fontSize: s(14),
                  color: THEME.gold,
                  fontWeight: '600',
                  marginTop: s(4),
                  letterSpacing: 0.3,
                }}>
                  {barber.specialty}
                </Text>

                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(4),
                  marginTop: s(12),
                  backgroundColor: `${THEME.accent2}10`,
                  borderRadius: s(12),
                  paddingHorizontal: s(12),
                  paddingVertical: s(6),
                  borderWidth: 1,
                  borderColor: `${THEME.accent2}20`,
                }}>
                  {[1, 2, 3, 4, 5].map(st => (
                    <Ionicons
                      key={st}
                      name={st <= Math.floor(barber.rating || 5) ? 'star' : 'star-outline'}
                      size={s(13)}
                      color={THEME.accent2}
                    />
                  ))}
                  <Text style={{
                    fontSize: s(13),
                    fontWeight: '700',
                    color: THEME.accent2,
                    marginLeft: s(4),
                  }}>
                    {barber.rating || 4.9}
                  </Text>
                  <Text style={{
                    fontSize: s(12),
                    color: THEME.textMuted,
                    fontWeight: '500',
                  }}>
                    ({barber.reviews || 128})
                  </Text>
                </View>
              </GlassCard>

              {/* ── STATS ── */}
              <View style={{
                flexDirection: 'row',
                gap: s(10),
                marginBottom: s(20),
              }}>
                {[
                  { num: barber.experience || '8 años', label: 'Experiencia', color: THEME.gold, icon: 'time-outline' },
                  { num: barber.reviews || 128, label: 'Reseñas', color: THEME.accent3, icon: 'chatbubble-outline' },
                  { num: barber.rating || 4.9, label: 'Rating', color: THEME.accent2, icon: 'star-outline' },
                ].map((stat, idx) => (
                  <View key={idx} style={{ flex: 1 }}>
                    <GlassCard
                      style={{
                        padding: s(14),
                        alignItems: 'center',
                        gap: s(6),
                      }}
                      borderColor={`${stat.color}15`}
                      borderRadius={s(16)}
                      intensity={14}
                    >
                      <View style={{
                        width: s(30),
                        height: s(30),
                        borderRadius: s(9),
                        backgroundColor: `${stat.color}12`,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Ionicons name={stat.icon as any} size={s(14)} color={stat.color} />
                      </View>
                      <Text
                        style={{
                          fontSize: s(isTiny ? 14 : 16),
                          fontWeight: '800',
                          color: THEME.text,
                          letterSpacing: 0.3,
                          textAlign: 'center',
                        }}
                        numberOfLines={1}
                      >
                        {stat.num}
                      </Text>
                      <Text style={{
                        fontSize: s(10),
                        color: THEME.textSec,
                        fontWeight: '600',
                        letterSpacing: 0.4,
                        textTransform: 'uppercase',
                      }}>
                        {stat.label}
                      </Text>
                    </GlassCard>
                  </View>
                ))}
              </View>

              {/* ── BIO ── */}
              <SectionLabel text={`Sobre ${(barber.name || '').split(' ')[0]}`} />
              <GlassCard
                style={{ padding: s(16), marginBottom: s(20) }}
                borderColor={`${THEME.gold}10`}
                borderRadius={s(18)}
                intensity={14}
              >
                <Text
                  style={{
                    fontSize: s(13),
                    color: THEME.textSec,
                    lineHeight: s(20),
                  }}
                  maxFontSizeMultiplier={1.3}
                >
                  {barber.bio || 'Especialista profesional con años de experiencia transformando looks con precisión y estilo.'}
                </Text>
              </GlassCard>

              {/* ── INFORMACIÓN ── */}
              <SectionLabel text="Información" accentColor={THEME.accent1} />
              <GlassCard
                style={{ padding: s(16), marginBottom: s(20) }}
                borderColor={`${THEME.accent1}15`}
                borderRadius={s(18)}
                intensity={14}
              >
                {[
                  {
                    icon: 'school-outline',
                    label: 'EDUCACIÓN',
                    value: barber.education || 'Academia de Barbería Profesional',
                    color: THEME.accent1,
                  },
                  {
                    icon: 'ribbon-outline',
                    label: 'ESPECIALIDAD',
                    value: barber.specialty,
                    color: THEME.gold,
                  },
                ].map((info, i, arr) => (
                  <View
                    key={i}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(12),
                      paddingVertical: s(10),
                      borderBottomWidth: i < arr.length - 1 ? 1 : 0,
                      borderBottomColor: THEME.glassBorder,
                    }}
                  >
                    <View style={{
                      width: s(36),
                      height: s(36),
                      borderRadius: s(11),
                      backgroundColor: `${info.color}12`,
                      borderWidth: 1,
                      borderColor: `${info.color}22`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Ionicons name={info.icon as any} size={s(16)} color={info.color} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{
                        fontSize: s(10),
                        color: THEME.textMuted,
                        letterSpacing: 0.5,
                        fontWeight: '700',
                      }}>
                        {info.label}
                      </Text>
                      <Text
                        style={{
                          fontSize: s(13),
                          fontWeight: '600',
                          color: THEME.text,
                          marginTop: s(2),
                        }}
                        maxFontSizeMultiplier={1.3}
                      >
                        {info.value}
                      </Text>
                    </View>
                  </View>
                ))}
              </GlassCard>

              {/* ── CERTIFICACIONES ── */}
              <SectionLabel text="Certificaciones" accentColor={THEME.success} />
              <View style={{ gap: s(8), marginBottom: s(20) }}>
                {(barber.certifications || ['Barbería Avanzada', 'Colorimetría']).map(
                  (cert: string, i: number) => (
                    <GlassCard
                      key={i}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: s(10),
                        padding: s(12),
                      }}
                      borderColor={`${THEME.success}18`}
                      borderRadius={s(14)}
                      intensity={12}
                    >
                      <View style={{
                        width: s(28),
                        height: s(28),
                        borderRadius: s(9),
                        backgroundColor: `${THEME.success}15`,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Ionicons name="checkmark" size={s(14)} color={THEME.success} />
                      </View>
                      <Text style={{
                        flex: 1,
                        fontSize: s(13),
                        fontWeight: '600',
                        color: THEME.text,
                      }}>
                        {cert}
                      </Text>
                    </GlassCard>
                  ),
                )}
              </View>

              {/* ── PORTFOLIO ── */}
              <SectionLabel text="Portafolio" accentColor={THEME.accent5} />
              <View style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: portfolioGap,
                marginBottom: s(20),
              }}>
                {PORTFOLIO.map(p => (
                  <View
                    key={p.id}
                    style={{ width: portfolioColW }}
                    accessibilityLabel={p.title}
                  >
                    <GlassCard
                      style={{
                        paddingVertical: s(16),
                        paddingHorizontal: s(8),
                        alignItems: 'center',
                        gap: s(8),
                      }}
                      borderColor={`${p.accent}20`}
                      borderRadius={s(14)}
                      intensity={12}
                    >
                      <View style={{
                        width: s(42),
                        height: s(42),
                        borderRadius: s(13),
                        backgroundColor: `${p.accent}12`,
                        borderWidth: 1,
                        borderColor: `${p.accent}22`,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Ionicons name={p.icon as any} size={s(20)} color={p.accent} />
                      </View>
                      <Text
                        style={{
                          fontSize: s(10),
                          color: THEME.textSec,
                          textAlign: 'center',
                          fontWeight: '600',
                          letterSpacing: 0.2,
                        }}
                        numberOfLines={2}
                      >
                        {p.title}
                      </Text>
                    </GlassCard>
                  </View>
                ))}
              </View>

              {/* ── REVIEWS ── */}
              <SectionLabel text="Reseñas de clientes" accentColor={THEME.accent2} />
              <View style={{ gap: s(10), marginBottom: s(16) }}>
                {REVIEWS.map(r => (
                  <GlassCard
                    key={r.id}
                    style={{ padding: s(14) }}
                    borderColor={`${THEME.accent2}12`}
                    borderRadius={s(14)}
                    intensity={12}
                  >
                    <View style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: s(8),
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
                          width: s(30),
                          height: s(30),
                          borderRadius: s(10),
                          backgroundColor: `${THEME.gold}12`,
                          borderWidth: 1,
                          borderColor: `${THEME.gold}22`,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <Text style={{
                            fontSize: s(13),
                            fontWeight: '800',
                            color: THEME.gold,
                          }}>
                            {r.client.charAt(0)}
                          </Text>
                        </View>
                        <Text
                          style={{
                            fontSize: s(13),
                            fontWeight: '700',
                            color: THEME.text,
                            flex: 1,
                          }}
                          numberOfLines={1}
                        >
                          {r.client}
                        </Text>
                      </View>
                      <View style={{
                        flexDirection: 'row',
                        gap: s(2),
                      }}>
                        {[1, 2, 3, 4, 5].map(st => (
                          <Ionicons
                            key={st}
                            name={st <= r.rating ? 'star' : 'star-outline'}
                            size={s(11)}
                            color={THEME.accent2}
                          />
                        ))}
                      </View>
                    </View>
                    <Text
                      style={{
                        color: THEME.textSec,
                        fontSize: s(12),
                        lineHeight: s(18),
                      }}
                      maxFontSizeMultiplier={1.3}
                    >
                      {r.text}
                    </Text>
                  </GlassCard>
                ))}
              </View>

            </Animated.View>
          </View>
        </ScrollView>

        {/* ── FOOTER CTA ── */}
        <View
          onLayout={e => setFooterHeight(e.nativeEvent.layout.height)}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: s(20),
            paddingTop: s(14),
            paddingBottom: footerBottomPadding,
            borderTopWidth: 1,
            borderTopColor: THEME.glassBorder,
            backgroundColor: THEME.dark,
          }}
        >
          <View style={{ ...maxContent, width: '100%' }}>
            <AnimatedTouchable
              onPress={() => {
                speak('Agendar cita');
                navigation.navigate('AppointmentFlow');
              }}
              activeOpacity={0.85}
              accessibilityLabel={`Agendar cita con ${barber.name}`}
            >
              <LinearGradient
                colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: s(16),
                  paddingVertical: s(16),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: s(10),
                  ...Platform.select({
                    ios: {
                      shadowColor: THEME.gold,
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.4,
                      shadowRadius: 18,
                    },
                    android: { elevation: 10 },
                  }),
                }}
              >
                <Ionicons name="calendar-outline" size={s(20)} color={THEME.dark} />
                <Text style={{
                  fontSize: s(15),
                  fontWeight: '800',
                  color: THEME.dark,
                  letterSpacing: 0.8,
                }}>
                  AGENDAR CITA
                </Text>
              </LinearGradient>
            </AnimatedTouchable>
          </View>
        </View>

      </View>
    </View>
  );
}
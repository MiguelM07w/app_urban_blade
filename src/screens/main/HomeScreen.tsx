import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, FlatList, Image,
  Animated, StatusBar, Platform, useWindowDimensions, StyleSheet,
  ImageSourcePropType,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useAuth } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';
import { useCart } from '../../context/CartContext';
import { useVoiceGuide } from '../../hooks/useVoiceGuide';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, {
  Path, Defs, Stop,
  LinearGradient as SvgLinearGradient,
} from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
// 📸 IMÁGENES
// ═══════════════════════════════════════════════════════════════
import barber1 from '../../../assets/images/barbers/barber-1.png';
import barber2 from '../../../assets/images/barbers/barber-2.png';
import barber3 from '../../../assets/images/barbers/barber-3.png';
import classicCut from '../../../assets/images/services/classic-cut.png';
import beardPremium from '../../../assets/images/services/beard-premium.png';
import fadeBlend from '../../../assets/images/services/fade-blend.png';
import shaveRitual from '../../../assets/images/services/shave-ritual.png';
import heroPromo from '../../../assets/images/hero-promo.png';

const BARBER_IMAGES: Record<string, ImageSourcePropType> = {
  '1': barber1,
  '2': barber2,
  '3': barber3,
};

const SERVICE_IMAGES: Record<string, ImageSourcePropType> = {
  '1': classicCut,
  '2': beardPremium,
  '3': fadeBlend,
  '4': shaveRitual,
};

// ═══════════════════════════════════════════════════════════════
// 🎨 THEME
// ═══════════════════════════════════════════════════════════════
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
  warning: '#E8C94A',
  error: '#E85454',
};

// ═══════════════════════════════════════════════════════════════
// 📐 RESPONSIVE
// ═══════════════════════════════════════════════════════════════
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

// ═══════════════════════════════════════════════════════════════
// 🎭 ANIMATIONS
// ═══════════════════════════════════════════════════════════════
const useAnimatedEntry = (delay = 0) => {
  const fade = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  const scaleVal = useRef(new Animated.Value(0.95)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 900, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 800, delay, useNativeDriver: true }),
      Animated.timing(scaleVal, { toValue: 1, duration: 800, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { fade, translateY, scale: scaleVal };
};

const useContinuousAnim = (duration = 8000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })).start();
  }, []);
  return anim;
};

const useSmoothLoop = (toValue: number, duration: number) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(anim, { toValue, duration, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true }),
    ])).start();
  }, []);
  return anim;
};

// ═══════════════════════════════════════════════════════════════
// 🌊 PURE WAVES BACKGROUND — Visible y separadas
// ═══════════════════════════════════════════════════════════════
const PureWavesBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousAnim(12000);
  const wave2 = useContinuousAnim(16000);
  const wave3 = useContinuousAnim(20000);
  const wave4 = useContinuousAnim(24000);
  const wave5 = useContinuousAnim(18000);

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, -18, -35, -18, 5, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 22, 40, 22, 0],
  });
  const tx3 = wave3.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [0, -28, 10, 0],
  });
  const tx4 = wave4.interpolate({
    inputRange: [0, 0.2, 0.5, 0.8, 1],
    outputRange: [0, 15, -20, 15, 0],
  });
  const tx5 = wave5.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -12, -25, -12, 0],
  });

  const svgW = w + 140;
  const screenH = h / 3;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">

      {/* ── Wave 1: Top — Gold filled ── */}
      <Animated.View style={{
        position: 'absolute', top: screenH * 0.02, left: -70,
        transform: [{ translateX: tx1 }],
      }}>
        <Svg width={svgW} height={200} viewBox={`0 0 ${svgW} 200`}>
          <Defs>
            <SvgLinearGradient id="pw1" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.12" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.12" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,120 C${svgW * 0.08},60 ${svgW * 0.18},150 ${svgW * 0.3},90 S${svgW * 0.45},160 ${svgW * 0.55},100 S${svgW * 0.72},140 ${svgW * 0.85},80 S${svgW},130 ${svgW},110 L${svgW},200 L0,200 Z`}
            fill="url(#pw1)"
          />
        </Svg>
      </Animated.View>

      {/* ── Wave 2: Upper — Blue accent ── */}
      <Animated.View style={{
        position: 'absolute', top: screenH * 0.35, left: -50,
        transform: [{ translateX: tx2 }],
      }}>
        <Svg width={svgW} height={180} viewBox={`0 0 ${svgW} 180`}>
          <Defs>
            <SvgLinearGradient id="pw2" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0" />
              <Stop offset="0.25" stopColor={THEME.accent1} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.accent1} stopOpacity="0.06" />
              <Stop offset="0.75" stopColor={THEME.accent1} stopOpacity="0.10" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,100 C${svgW * 0.12},40 ${svgW * 0.25},130 ${svgW * 0.38},70 S${svgW * 0.55},140 ${svgW * 0.7},60 S${svgW * 0.9},120 ${svgW},80 L${svgW},180 L0,180 Z`}
            fill="url(#pw2)"
          />
        </Svg>
      </Animated.View>

      {/* ── Wave 3: Center — Gold flowing lines ── */}
      <Animated.View style={{
        position: 'absolute', top: screenH * 0.7, left: -60,
        transform: [{ translateX: tx3 }],
      }}>
        <Svg width={svgW} height={160} viewBox={`0 0 ${svgW} 160`}>
          <Defs>
            <SvgLinearGradient id="pw3" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.18" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.18" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,50 Q${svgW * 0.08},15 ${svgW * 0.18},50 T${svgW * 0.36},50 T${svgW * 0.54},50 T${svgW * 0.72},50 T${svgW * 0.9},50 T${svgW},50`}
            stroke="url(#pw3)" strokeWidth="2" fill="none"
          />
          <Path
            d={`M0,80 Q${svgW * 0.1},45 ${svgW * 0.2},80 T${svgW * 0.4},80 T${svgW * 0.6},80 T${svgW * 0.8},80 T${svgW},80`}
            stroke="url(#pw3)" strokeWidth="1.3" fill="none" opacity="0.6"
          />
          <Path
            d={`M0,110 Q${svgW * 0.06},80 ${svgW * 0.16},110 T${svgW * 0.34},110 T${svgW * 0.52},110 T${svgW * 0.7},110 T${svgW * 0.88},110 T${svgW},110`}
            stroke="url(#pw3)" strokeWidth="0.8" fill="none" opacity="0.35"
          />
        </Svg>
      </Animated.View>

      {/* ── Wave 4: Lower mid — Purple filled ── */}
      <Animated.View style={{
        position: 'absolute', top: screenH * 1.15, left: -50,
        transform: [{ translateX: tx4 }],
      }}>
        <Svg width={svgW} height={200} viewBox={`0 0 ${svgW} 200`}>
          <Defs>
            <SvgLinearGradient id="pw4" x1="0" y1="0" x2="1" y2="0.5">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent5} stopOpacity="0.09" />
              <Stop offset="0.6" stopColor={THEME.accent5} stopOpacity="0.06" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,110 C${svgW * 0.15},40 ${svgW * 0.3},150 ${svgW * 0.45},80 S${svgW * 0.65},160 ${svgW * 0.8},70 S${svgW},140 ${svgW},100 L${svgW},200 L0,200 Z`}
            fill="url(#pw4)"
          />
        </Svg>
      </Animated.View>

      {/* ── Wave 5: Lower — Cyan lines ── */}
      <Animated.View style={{
        position: 'absolute', top: screenH * 1.55, left: -60,
        transform: [{ translateX: tx5 }],
      }}>
        <Svg width={svgW} height={120} viewBox={`0 0 ${svgW} 120`}>
          <Defs>
            <SvgLinearGradient id="pw5" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.accent3} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent3} stopOpacity="0.14" />
              <Stop offset="0.7" stopColor={THEME.accent3} stopOpacity="0.10" />
              <Stop offset="1" stopColor={THEME.accent3} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,45 Q${svgW * 0.1},10 ${svgW * 0.2},45 T${svgW * 0.4},45 T${svgW * 0.6},45 T${svgW * 0.8},45 T${svgW},45`}
            stroke="url(#pw5)" strokeWidth="1.8" fill="none"
          />
          <Path
            d={`M0,75 Q${svgW * 0.12},42 ${svgW * 0.22},75 T${svgW * 0.44},75 T${svgW * 0.66},75 T${svgW * 0.88},75 T${svgW},75`}
            stroke="url(#pw5)" strokeWidth="1" fill="none" opacity="0.5"
          />
        </Svg>
      </Animated.View>

      {/* ── Wave 6: Bottom — Gold filled ── */}
      <Animated.View style={{
        position: 'absolute', top: screenH * 2.0, left: -70,
        transform: [{ translateX: tx1 }],
      }}>
        <Svg width={svgW} height={220} viewBox={`0 0 ${svgW} 220`}>
          <Defs>
            <SvgLinearGradient id="pw6" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="0.3" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,130 C${svgW * 0.1},50 ${svgW * 0.22},160 ${svgW * 0.35},90 S${svgW * 0.5},180 ${svgW * 0.65},100 S${svgW * 0.82},150 ${svgW * 0.92},70 S${svgW},140 ${svgW},110 L${svgW},220 L0,220 Z`}
            fill="url(#pw6)"
          />
        </Svg>
      </Animated.View>

      {/* ── Wave 7: Far bottom — Gold lines ── */}
      <Animated.View style={{
        position: 'absolute', top: screenH * 2.45, left: -50,
        transform: [{ translateX: tx4 }],
      }}>
        <Svg width={svgW} height={100} viewBox={`0 0 ${svgW} 100`}>
          <Defs>
            <SvgLinearGradient id="pw7" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.25" stopColor={THEME.gold} stopOpacity="0.15" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.75" stopColor={THEME.gold} stopOpacity="0.15" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,35 Q${svgW * 0.12},5 ${svgW * 0.24},35 T${svgW * 0.48},35 T${svgW * 0.72},35 T${svgW},35`}
            stroke="url(#pw7)" strokeWidth="1.5" fill="none"
          />
          <Path
            d={`M0,60 Q${svgW * 0.1},32 ${svgW * 0.2},60 T${svgW * 0.4},60 T${svgW * 0.6},60 T${svgW * 0.8},60 T${svgW},60`}
            stroke="url(#pw7)" strokeWidth="0.8" fill="none" opacity="0.45"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🪟 GLASS CARD
// ═══════════════════════════════════════════════════════════════
const GlassCard = ({ children, style, intensity = 18, borderColor, borderRadius: br = 22, glowColor, ...rest }: any) => {
  const isIOS = Platform.OS === 'ios';
  const containerStyle = [{
    borderRadius: br, overflow: 'hidden' as const,
    borderWidth: 1, borderColor: borderColor || THEME.glassBorder,
    ...Platform.select({
      ios: { shadowColor: glowColor || '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: glowColor ? 0.18 : 0.12, shadowRadius: 20 },
      android: { elevation: 6 },
    }),
  }, style];

  if (isIOS) {
    return (
      <View style={containerStyle} {...rest}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: THEME.glass }]} />
        <LinearGradient colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.01)', 'transparent']} style={[StyleSheet.absoluteFill, { height: '35%' }]} />
        {children}
      </View>
    );
  }

  return (
    <View style={containerStyle} {...rest}>
      <LinearGradient colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// ✨ ANIMATED TOUCHABLE
// ═══════════════════════════════════════════════════════════════
const AnimatedTouchable = ({ onPress, style, children, disabled, ...rest }: any) => {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: sc }], flex: style?.flex }}>
      <TouchableOpacity onPress={onPress} disabled={disabled}
        onPressIn={() => !disabled && Animated.spring(sc, { toValue: 0.96, friction: 5, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(sc, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start()}
        activeOpacity={0.85} style={style} {...rest}>
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📊 DATA
// ═══════════════════════════════════════════════════════════════
const SERVICES_DATA = [
  { id: '1', name: 'Corte Clásico', price: '$80', priceNum: 80, icon: 'cut-outline', accent: THEME.accent2, duration: '30 min', tag: 'Popular' },
  { id: '2', name: 'Barba Premium', price: '$60', priceNum: 60, icon: 'man-outline', accent: THEME.accent3, duration: '20 min', tag: null },
  { id: '3', name: 'Fade & Blend', price: '$120', priceNum: 120, icon: 'color-wand-outline', accent: THEME.accent4, duration: '45 min', tag: 'Nuevo' },
  { id: '4', name: 'Afeitado Ritual', price: '$90', priceNum: 90, icon: 'sparkles-outline', accent: THEME.accent5, duration: '40 min', tag: null },
];

const UPCOMING = [
  { id: '1', barber: 'Miguel Ángel', service: 'Corte Clásico', date: 'Hoy, 15:00', status: 'confirmed', barberId: '1' },
  { id: '2', barber: 'Carlos Ruiz', service: 'Barba Premium', date: 'Mié 28, 11:00', status: 'pending', barberId: '2' },
];

const TOP_BARBERS = [
  { id: '1', name: 'Miguel Ángel', specialty: 'Fades & Diseños', rating: 4.9, reviews: 128 },
  { id: '2', name: 'Carlos Ruiz', specialty: 'Barba & Afeitado', rating: 4.8, reviews: 96 },
  { id: '3', name: 'Andrés López', specialty: 'Cortes Modernos', rating: 4.7, reviews: 74 },
];

const STATUS_META: Record<string, { label: string; color: string; icon: string }> = {
  confirmed: { label: 'Confirmada', color: THEME.success, icon: 'checkmark-circle' },
  pending: { label: 'Pendiente', color: THEME.warning, icon: 'time-outline' },
  cancelled: { label: 'Cancelada', color: THEME.error, icon: 'close-circle' },
};

const QUICK_ACTIONS = [
  { label: 'Mis Citas', icon: 'calendar-outline', screen: 'Appointments', color: THEME.accent2 },
  { label: 'Servicios', icon: 'cut-outline', screen: 'Services', color: THEME.accent3 },
  { label: 'Tienda', icon: 'bag-outline', screen: 'Store', color: THEME.accent4 },
  { label: 'Barberos', icon: 'people-outline', screen: 'Barbers', color: THEME.accent5 },
];

// ═══════════════════════════════════════════════════════════════
// 🏠 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function HomeScreen({ navigation }: any) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode, fontSize: fs } = useAccessible();
  const { count: cartCount } = useCart();
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();
  const firstName = user?.name?.split(' ')[0] ?? 'Usuario';

  const voice = useVoiceGuide({
    screenName: 'Inicio',
    elements: [
      'Saludo con tu nombre', 'Botón de carrito y notificaciones',
      'Barra de búsqueda', 'Banner promocional',
      'Acceso rápido', `${UPCOMING.length} próximas citas`,
      'Top barberos', 'Servicios destacados',
    ],
    delay: 1000,
  });

  const s = (b: number) => scale(b);
  const maxContent = isTablet ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const } : {};

  // Animations
  const headerAnim = useAnimatedEntry(0);
  const searchAnim = useAnimatedEntry(100);
  const heroAnim = useAnimatedEntry(200);
  const quickAnim = useAnimatedEntry(350);
  const upcomingAnim = useAnimatedEntry(500);
  const barbersAnim = useAnimatedEntry(650);
  const servicesAnim = useAnimatedEntry(800);
  const heroFloat = useSmoothLoop(-8, 3200);
  const heroPulse = useSmoothLoop(0.02, 3600);

  const haptic = (type: 'light' | 'medium') => {
    if (!accessibleMode) return;
    try { Haptics.impactAsync(type === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium); } catch {}
  };

  const navTo = useCallback((screen: string, label: string, params?: any) => {
    haptic('light');
    voice.announceNavigation(label);
    setTimeout(() => navigation.navigate(screen, params), 300);
  }, [voice, navigation]);

  const getGreetingIcon = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'sunny-outline';
    if (hr < 18) return 'partly-sunny-outline';
    return 'moon-outline';
  };

  // ═══════════════════════ SECTION HEADER ═══════════════════════
  const SectionHeader = ({ title, accentColor, icon, onSeeAll, count }: {
    title: string; accentColor: string; icon?: string; onSeeAll?: () => void; count?: number;
  }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: s(18) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
        <View style={{ width: s(4), height: s(20), backgroundColor: accentColor, borderRadius: s(2) }} />
        <Text style={{ fontSize: s(18), fontWeight: '800', color: THEME.text, letterSpacing: 0.5 }}
          maxFontSizeMultiplier={1.3}>{title}</Text>
        {icon ? <Ionicons name={icon as any} size={s(16)} color={accentColor} /> : null}
        {count !== undefined && count !== null ? (
          <View style={{
            backgroundColor: `${THEME.gold}15`, borderRadius: s(10),
            paddingHorizontal: s(10), paddingVertical: s(3), marginLeft: s(4),
          }}>
            <Text style={{ fontSize: s(11), fontWeight: '700', color: THEME.gold }}>{String(count)}</Text>
          </View>
        ) : null}
      </View>
      {onSeeAll ? (
        <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', gap: s(4) }}>
          <Text style={{ fontSize: s(13), fontWeight: '600', color: THEME.gold }}>{'Ver todos'}</Text>
          <Ionicons name="arrow-forward" size={s(14)} color={THEME.gold} />
        </TouchableOpacity>
      ) : null}
    </View>
  );

  // ═══════════════════════ RENDER ═══════════════════════
  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      {/* ══════ BACKGROUND ══════ */}
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <PureWavesBackground width={width} height={height * 3} />

      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
          <View style={maxContent}>

            {/* ═══════════════════════ HEADER ═══════════════════════ */}
            <Animated.View style={{
              paddingTop: insets.top + s(16), paddingHorizontal: s(20), paddingBottom: s(12),
              opacity: headerAnim.fade, transform: [{ translateY: headerAnim.translateY }],
              flexDirection: 'row', alignItems: 'center',
            }}>
              {/* Avatar */}
              <View style={{ position: 'relative' }}>
                <GlassCard style={{ width: s(52), height: s(52), justifyContent: 'center', alignItems: 'center' }}
                  borderColor={`${THEME.gold}25`} borderRadius={s(18)} glowColor={THEME.gold} intensity={15}>
                  <Text style={{ fontSize: s(22), fontWeight: '800', color: THEME.gold }}>
                    {firstName.charAt(0).toUpperCase()}
                  </Text>
                </GlassCard>
                <View style={{
                  position: 'absolute', bottom: -1, right: -2, width: s(14), height: s(14),
                  borderRadius: s(7), backgroundColor: THEME.success, borderWidth: 2.5, borderColor: THEME.dark,
                }} />
              </View>

              <View style={{ marginLeft: s(14), flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(6) }}>
                  <Ionicons name={getGreetingIcon() as any} size={s(14)} color={THEME.gold} />
                  <Text style={{ fontSize: s(18), fontWeight: '800', color: THEME.text, letterSpacing: 0.3 }} maxFontSizeMultiplier={1.3}>
                    {`Hola, ${firstName}`}
                  </Text>
                </View>
                <Text style={{ fontSize: s(13), color: THEME.textSec, marginTop: s(2), letterSpacing: 0.2 }} maxFontSizeMultiplier={1.3}>
                  {'¿Listo para tu próximo look?'}
                </Text>
              </View>

              {/* Action buttons */}
              <View style={{ flexDirection: 'row', gap: s(10) }}>
                {/* Cart */}
                <AnimatedTouchable
                  onPress={() => navTo('Cart', 'Carrito de compras')}
                  accessibilityRole="button"
                  accessibilityLabel={`Carrito, ${cartCount} productos`}
                  style={{ borderRadius: s(14), overflow: 'hidden' }}
                >
                  <GlassCard style={{ width: s(44), height: s(44), justifyContent: 'center', alignItems: 'center' }}
                    borderColor={`${THEME.gold}12`} borderRadius={s(14)} intensity={12}>
                    <Ionicons name="bag-outline" size={s(20)} color={THEME.text} />
                    {cartCount > 0 ? (
                      <View style={{
                        position: 'absolute', top: s(5), right: s(5),
                        minWidth: s(18), height: s(18), borderRadius: s(9),
                        backgroundColor: THEME.accent4, justifyContent: 'center', alignItems: 'center',
                        borderWidth: 2, borderColor: THEME.dark,
                      }}>
                        <Text style={{ color: THEME.dark, fontSize: s(9), fontWeight: '800' }}>{String(cartCount)}</Text>
                      </View>
                    ) : null}
                  </GlassCard>
                </AnimatedTouchable>

                {/* Notifications */}
                <AnimatedTouchable
                  onPress={() => navTo('Notifications', 'Notificaciones')}
                  accessibilityRole="button"
                  accessibilityLabel="Ver notificaciones"
                  style={{ borderRadius: s(14), overflow: 'hidden' }}
                >
                  <GlassCard style={{ width: s(44), height: s(44), justifyContent: 'center', alignItems: 'center' }}
                    borderColor={`${THEME.gold}12`} borderRadius={s(14)} intensity={12}>
                    <Ionicons name="notifications-outline" size={s(20)} color={THEME.text} />
                    <View style={{
                      position: 'absolute', top: s(8), right: s(8),
                      width: s(10), height: s(10), borderRadius: s(5),
                      backgroundColor: THEME.gold, borderWidth: 2, borderColor: THEME.dark,
                    }} />
                  </GlassCard>
                </AnimatedTouchable>
              </View>
            </Animated.View>

            {/* ═══════════════════════ SEARCH ═══════════════════════ */}
            <Animated.View style={{
              paddingHorizontal: s(20), marginTop: s(8), marginBottom: s(20),
              opacity: searchAnim.fade, transform: [{ translateY: searchAnim.translateY }],
            }}>
              <TouchableOpacity activeOpacity={0.8} accessibilityRole="search" accessibilityLabel="Buscar servicios y barberos"
                onPress={() => voice.announceElement('Barra de búsqueda', 'Escribe para buscar')}>
                <GlassCard style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: s(18), paddingVertical: s(14), gap: s(10) }}
                  borderColor={`${THEME.gold}10`} borderRadius={s(16)} intensity={15}>
                  <View style={{ width: s(34), height: s(34), borderRadius: s(10), backgroundColor: `${THEME.gold}10`, justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="search-outline" size={s(16)} color={THEME.gold} />
                  </View>
                  <Text style={{ flex: 1, fontSize: s(14), color: THEME.textMuted, letterSpacing: 0.2 }}>
                    {'Buscar servicios, barberos...'}
                  </Text>
                  <View style={{ width: s(36), height: s(36), borderRadius: s(12), backgroundColor: `${THEME.gold}08`, borderWidth: 1, borderColor: `${THEME.gold}12`, justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="options-outline" size={s(16)} color={THEME.gold} />
                  </View>
                </GlassCard>
              </TouchableOpacity>
            </Animated.View>

            {/* ═══════════════════════ HERO BANNER ═══════════════════════ */}
            <Animated.View style={{
              paddingHorizontal: s(20), marginBottom: s(28),
              opacity: heroAnim.fade, transform: [{ translateY: heroAnim.translateY }, { scale: heroAnim.scale }],
            }}>
              <GlassCard style={{ minHeight: s(220), overflow: 'hidden' }}
                borderColor={`${THEME.gold}15`} borderRadius={s(24)} glowColor={THEME.gold} intensity={20}>

                {/* Hero image */}
                <Image source={heroPromo} style={{
                  ...StyleSheet.absoluteFillObject, width: '100%', height: '100%',
                }} resizeMode="cover" />

                {/* Overlays */}
                <LinearGradient
                  colors={[`${THEME.dark}D0`, `${THEME.dark}95`, `${THEME.dark}50`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
                <LinearGradient
                  colors={['transparent', `${THEME.dark}40`]}
                  start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />

                <View style={{ padding: s(24), zIndex: 2, flex: 1 }}>
                  {/* Tag */}
                  <View style={{
                    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
                    backgroundColor: `${THEME.gold}18`, borderRadius: s(20),
                    paddingHorizontal: s(14), paddingVertical: s(6), gap: s(6),
                    marginBottom: s(14), borderWidth: 1, borderColor: `${THEME.gold}25`,
                  }}>
                    <Ionicons name="flash" size={s(13)} color={THEME.gold} />
                    <Text style={{ fontSize: s(11), fontWeight: '700', color: THEME.gold, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                      {'Promo de la semana'}
                    </Text>
                  </View>

                  <Text style={{ fontSize: s(28), fontWeight: '900', color: THEME.text, lineHeight: s(34), letterSpacing: 0.5, marginBottom: s(8) }}
                    maxFontSizeMultiplier={1.3}>
                    {'Fade & Blend\n'}
                    <Text style={{ color: THEME.gold, fontSize: s(32) }}>{'-20% OFF'}</Text>
                  </Text>

                  <Text style={{ fontSize: s(13), color: `${THEME.text}B0`, lineHeight: s(20), marginBottom: s(20) }}
                    maxFontSizeMultiplier={1.3}>
                    {'Reserva hoy y obtén descuento\nen nuestro servicio más popular'}
                  </Text>

                  <AnimatedTouchable
                    style={{
                      flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
                      backgroundColor: THEME.gold, borderRadius: s(14),
                      paddingVertical: s(14), paddingHorizontal: s(24), gap: s(8),
                      ...Platform.select({
                        ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16 },
                        android: { elevation: 8 },
                      }),
                    }}
                    onPress={() => { haptic('medium'); navTo('AppointmentFlow', 'Crear nueva cita'); }}
                    accessibilityRole="button" accessibilityLabel="Reservar ahora con descuento"
                  >
                    <Text style={{ fontSize: s(15), fontWeight: '700', color: THEME.dark, letterSpacing: 0.5 }}>{'Reservar Ahora'}</Text>
                    <Ionicons name="arrow-forward" size={s(16)} color={THEME.dark} />
                  </AnimatedTouchable>
                </View>
              </GlassCard>
            </Animated.View>

            {/* ═══════════════════════ QUICK ACTIONS ═══════════════════════ */}
            <Animated.View style={{
              paddingHorizontal: s(20), marginBottom: s(28),
              opacity: quickAnim.fade, transform: [{ translateY: quickAnim.translateY }],
            }}>
              <SectionHeader title="Acceso Rápido" accentColor={THEME.gold} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: s(10) }}>
                {QUICK_ACTIONS.map((action, index) => {
                  const anim = useAnimatedEntry(400 + index * 80);
                  return (
                    <Animated.View key={action.label} style={{ flex: 1, opacity: anim.fade, transform: [{ translateY: anim.translateY }, { scale: anim.scale }] }}>
                      <AnimatedTouchable onPress={() => {
                        haptic('light');
                        if (action.screen === 'Appointments') {
                          voice.announceNavigation(action.label);
                          setTimeout(() => navigation.navigate('ClientTabs', { screen: 'Appointments' }), 300);
                        } else { navTo(action.screen, action.label); }
                      }} accessibilityRole="button" accessibilityLabel={action.label}>
                        <GlassCard style={{ alignItems: 'center', paddingVertical: s(18), paddingHorizontal: s(4) }}
                          borderColor={`${action.color}12`} borderRadius={s(20)} intensity={14}>
                          <View style={{
                            width: s(48), height: s(48), borderRadius: s(16),
                            backgroundColor: `${action.color}12`, borderWidth: 1, borderColor: `${action.color}18`,
                            justifyContent: 'center', alignItems: 'center', marginBottom: s(10),
                          }}>
                            <Ionicons name={action.icon as any} size={s(22)} color={action.color} />
                          </View>
                          <Text style={{ fontSize: s(11), fontWeight: '600', color: THEME.textSec, textAlign: 'center', letterSpacing: 0.2 }}
                            maxFontSizeMultiplier={1.3}>{action.label}</Text>
                        </GlassCard>
                      </AnimatedTouchable>
                    </Animated.View>
                  );
                })}
              </View>
            </Animated.View>

            {/* ═══════════════════════ UPCOMING ═══════════════════════ */}
            <Animated.View style={{
              paddingHorizontal: s(20), marginBottom: s(28),
              opacity: upcomingAnim.fade, transform: [{ translateY: upcomingAnim.translateY }],
            }}>
              <SectionHeader title="Próximas Citas" accentColor={THEME.success} count={UPCOMING.length}
                onSeeAll={() => {
                  haptic('light');
                  voice.announceNavigation('Todas las citas');
                  setTimeout(() => navigation.navigate('ClientTabs', { screen: 'Appointments' }), 300);
                }}
              />

              {UPCOMING.map((apt, index) => {
                const meta = STATUS_META[apt.status];
                const cardAnim = useAnimatedEntry(600 + index * 120);
                return (
                  <Animated.View key={apt.id} style={{ opacity: cardAnim.fade, transform: [{ translateY: cardAnim.translateY }, { scale: cardAnim.scale }] }}>
                    <AnimatedTouchable
                      onPress={() => {
                        haptic('light');
                        voice.announceElement(`${apt.service} con ${apt.barber}`, `${apt.date}, ${meta.label}`);
                        setTimeout(() => navigation.navigate('ClientTabs', { screen: 'Appointments' }), 400);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${apt.service} con ${apt.barber}, ${apt.date}, ${meta.label}`}
                    >
                      <GlassCard style={{ flexDirection: 'row', padding: s(16), marginBottom: s(12) }}
                        borderColor={`${meta.color}12`} borderRadius={s(20)} glowColor={meta.color} intensity={14}>
                        {/* Timeline */}
                        <View style={{ alignItems: 'center', marginRight: s(14), paddingTop: s(4) }}>
                          <View style={{ width: s(12), height: s(12), borderRadius: s(6), backgroundColor: meta.color, borderWidth: 3, borderColor: `${meta.color}30` }} />
                          {index < UPCOMING.length - 1 ? (
                            <View style={{ width: 2, flex: 1, backgroundColor: THEME.glassBorder, marginTop: s(6), borderRadius: 1 }} />
                          ) : null}
                        </View>

                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: s(12) }}>
                            {/* Barber image */}
                            <View style={{
                              width: s(46), height: s(46), borderRadius: s(15),
                              overflow: 'hidden', borderWidth: 1.5, borderColor: `${THEME.gold}20`,
                            }}>
                              <Image source={BARBER_IMAGES[apt.barberId]} style={{ width: s(46), height: s(46) }} resizeMode="cover" />
                            </View>

                            <View style={{ flex: 1, marginLeft: s(12) }}>
                              <Text style={{ fontSize: s(15), fontWeight: '700', color: THEME.text, letterSpacing: 0.2 }} maxFontSizeMultiplier={1.3}>
                                {apt.service}
                              </Text>
                              <Text style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }} maxFontSizeMultiplier={1.3}>
                                {`con ${apt.barber}`}
                              </Text>
                            </View>

                            {/* Status */}
                            <View style={{
                              flexDirection: 'row', alignItems: 'center', backgroundColor: `${meta.color}12`,
                              borderRadius: s(10), paddingHorizontal: s(10), paddingVertical: s(5), gap: s(4),
                              borderWidth: 1, borderColor: `${meta.color}18`,
                            }}>
                              <Ionicons name={meta.icon as any} size={s(12)} color={meta.color} />
                              <Text style={{ color: meta.color, fontSize: s(11), fontWeight: '600' }}>{meta.label}</Text>
                            </View>
                          </View>

                          {/* Bottom row */}
                          <View style={{
                            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                            paddingTop: s(10), borderTopWidth: 1, borderTopColor: THEME.glassBorder,
                          }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(6) }}>
                              <View style={{ width: s(26), height: s(26), borderRadius: s(8), backgroundColor: `${THEME.gold}06`, justifyContent: 'center', alignItems: 'center' }}>
                                <Ionicons name="time-outline" size={s(13)} color={THEME.textSec} />
                              </View>
                              <Text style={{ fontSize: s(13), color: THEME.textSec, fontWeight: '500' }}>{apt.date}</Text>
                            </View>
                            <View style={{ width: s(30), height: s(30), borderRadius: s(10), backgroundColor: `${THEME.gold}06`, justifyContent: 'center', alignItems: 'center' }}>
                              <Ionicons name="chevron-forward" size={s(16)} color={THEME.textSec} />
                            </View>
                          </View>
                        </View>
                      </GlassCard>
                    </AnimatedTouchable>
                  </Animated.View>
                );
              })}
            </Animated.View>

            {/* ═══════════════════════ TOP BARBERS ═══════════════════════ */}
            <Animated.View style={{ marginBottom: s(28), opacity: barbersAnim.fade, transform: [{ translateY: barbersAnim.translateY }] }}>
              <View style={{ paddingHorizontal: s(20) }}>
                <SectionHeader title="Top Barberos" accentColor={THEME.accent2} icon="trophy"
                  onSeeAll={() => { haptic('light'); navTo('Barbers', 'Todos los barberos'); }} />
              </View>

              <FlatList horizontal showsHorizontalScrollIndicator={false} data={TOP_BARBERS} keyExtractor={i => i.id}
                contentContainerStyle={{ paddingLeft: s(20), paddingRight: s(24) }}
                ItemSeparatorComponent={() => <View style={{ width: s(14) }} />}
                renderItem={({ item, index }) => (
                  <AnimatedTouchable
                    onPress={() => { haptic('light'); navTo('BarberDetail', `Perfil de ${item.name}`, { barber: item }); }}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name}, ${item.specialty}, calificación ${item.rating}`}
                  >
                    <GlassCard style={{ width: s(165), alignItems: 'center', paddingBottom: s(18), paddingHorizontal: s(14), paddingTop: s(14) }}
                      borderColor={`${THEME.gold}10`} borderRadius={s(22)} glowColor={THEME.gold} intensity={14}>

                      {/* Rank */}
                      <View style={{
                        position: 'absolute', top: s(10), right: s(10), zIndex: 3,
                        width: s(26), height: s(26), borderRadius: s(9),
                        backgroundColor: `${THEME.accent2}20`, justifyContent: 'center', alignItems: 'center',
                        borderWidth: 1, borderColor: `${THEME.accent2}30`,
                      }}>
                        <Text style={{ fontSize: s(10), fontWeight: '800', color: THEME.accent2 }}>{`#${index + 1}`}</Text>
                      </View>

                      {/* Corner deco */}
                      <LinearGradient colors={[`${THEME.gold}08`, 'transparent']}
                        style={{ position: 'absolute', top: 0, left: 0, width: s(50), height: s(50), borderTopLeftRadius: s(22) }} />

                      {/* Barber image */}
                      <View style={{
                        width: s(78), height: s(78), borderRadius: s(24),
                        overflow: 'hidden', marginBottom: s(14),
                        borderWidth: 2, borderColor: `${THEME.gold}22`,
                        ...Platform.select({
                          ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 14 },
                          android: { elevation: 8 },
                        }),
                      }}>
                        <Image source={BARBER_IMAGES[item.id]} style={{ width: s(78), height: s(78) }} resizeMode="cover" />
                        <LinearGradient colors={['transparent', `${THEME.dark}50`]} style={[StyleSheet.absoluteFill, { top: '55%' }]} />
                      </View>

                      <Text style={{ fontSize: s(14), fontWeight: '700', color: THEME.text, textAlign: 'center', letterSpacing: 0.2, marginBottom: s(4) }}
                        numberOfLines={1} maxFontSizeMultiplier={1.3}>{item.name}</Text>
                      <Text style={{ fontSize: s(11), color: THEME.textSec, textAlign: 'center', marginBottom: s(12) }}
                        numberOfLines={1} maxFontSizeMultiplier={1.3}>{item.specialty}</Text>

                      {/* Rating */}
                      <View style={{
                        flexDirection: 'row', alignItems: 'center', backgroundColor: `${THEME.accent2}08`,
                        borderRadius: s(10), paddingHorizontal: s(10), paddingVertical: s(5), gap: s(4),
                      }}>
                        <Ionicons name="star" size={s(13)} color={THEME.accent2} />
                        <Text style={{ fontSize: s(13), fontWeight: '700', color: THEME.text }}>{String(item.rating)}</Text>
                        <Text style={{ fontSize: s(10), color: THEME.textMuted, marginLeft: s(2) }}>{`(${item.reviews})`}</Text>
                      </View>
                    </GlassCard>
                  </AnimatedTouchable>
                )}
              />
            </Animated.View>

            {/* ═══════════════════════ SERVICES ═══════════════════════ */}
            <Animated.View style={{ marginBottom: s(20), opacity: servicesAnim.fade, transform: [{ translateY: servicesAnim.translateY }] }}>
              <View style={{ paddingHorizontal: s(20) }}>
                <SectionHeader title="Servicios Destacados" accentColor={THEME.accent4} icon="sparkles"
                  onSeeAll={() => { haptic('light'); navTo('Services', 'Todos los servicios'); }} />
              </View>

              <FlatList horizontal showsHorizontalScrollIndicator={false} data={SERVICES_DATA} keyExtractor={i => i.id}
                contentContainerStyle={{ paddingLeft: s(20), paddingRight: s(24) }}
                ItemSeparatorComponent={() => <View style={{ width: s(14) }} />}
                renderItem={({ item }) => (
                  <AnimatedTouchable
                    onPress={() => { haptic('light'); navTo('Services', `Servicio ${item.name}`, { selectedId: item.id }); }}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name}, ${item.price}, ${item.duration}`}
                  >
                    <GlassCard style={{ width: s(180), overflow: 'hidden' }}
                      borderColor={`${item.accent}10`} borderRadius={s(22)} glowColor={item.accent} intensity={14}>

                      {/* Service image */}
                      <View style={{ width: s(180), height: s(115), overflow: 'hidden' }}>
                        <Image source={SERVICE_IMAGES[item.id]} style={{ width: s(180), height: s(115) }} resizeMode="cover" />

                        <LinearGradient
                          colors={['transparent', `${THEME.dark}60`, `${THEME.dark}E0`]}
                          locations={[0.15, 0.6, 1]}
                          style={StyleSheet.absoluteFill}
                        />

                        {/* Tag */}
                        {item.tag ? (
                          <View style={{
                            position: 'absolute', top: s(10), right: s(10),
                            backgroundColor: `${item.accent}30`, borderRadius: s(8),
                            paddingHorizontal: s(10), paddingVertical: s(4),
                            borderWidth: 1, borderColor: `${item.accent}40`,
                          }}>
                            <Text style={{ color: '#fff', fontSize: s(10), fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' }}>
                              {item.tag}
                            </Text>
                          </View>
                        ) : null}

                        {/* Icon overlay */}
                        <View style={{
                          position: 'absolute', bottom: s(10), left: s(12),
                          width: s(38), height: s(38), borderRadius: s(12),
                          backgroundColor: `${item.accent}30`, borderWidth: 1, borderColor: `${item.accent}40`,
                          justifyContent: 'center', alignItems: 'center',
                        }}>
                          <Ionicons name={item.icon as any} size={s(18)} color="#fff" />
                        </View>
                      </View>

                      {/* Content */}
                      <View style={{ padding: s(16) }}>
                        <Text style={{ fontSize: s(15), fontWeight: '700', color: THEME.text, letterSpacing: 0.2, marginBottom: s(6) }}
                          maxFontSizeMultiplier={1.3}>{item.name}</Text>

                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(5), marginBottom: s(14) }}>
                          <View style={{ width: s(22), height: s(22), borderRadius: s(7), backgroundColor: `${THEME.gold}06`, justifyContent: 'center', alignItems: 'center' }}>
                            <Ionicons name="time-outline" size={s(12)} color={THEME.textSec} />
                          </View>
                          <Text style={{ fontSize: s(12), color: THEME.textSec, fontWeight: '500' }}>{item.duration}</Text>
                        </View>

                        {/* Price row */}
                        <View style={{
                          flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                          paddingTop: s(12), borderTopWidth: 1, borderTopColor: THEME.glassBorder,
                        }}>
                          <Text style={{ fontSize: s(22), fontWeight: '800', color: THEME.gold, letterSpacing: 0.5 }}>{item.price}</Text>
                          <View style={{
                            width: s(34), height: s(34), borderRadius: s(11),
                            backgroundColor: item.accent, justifyContent: 'center', alignItems: 'center',
                            ...Platform.select({
                              ios: { shadowColor: item.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
                              android: { elevation: 4 },
                            }),
                          }}>
                            <Ionicons name="arrow-forward" size={s(16)} color={THEME.dark} />
                          </View>
                        </View>
                      </View>
                    </GlassCard>
                  </AnimatedTouchable>
                )}
              />
            </Animated.View>

            <View style={{ height: s(48) }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
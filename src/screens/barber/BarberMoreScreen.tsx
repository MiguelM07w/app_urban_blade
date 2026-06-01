import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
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
import * as Haptics from 'expo-haptics';
import Svg, {
  Circle,
  Line,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import { useAuth } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';

// ═══════════════════════════════════════════════════════════
// THEME
// ═══════════════════════════════════════════════════════════
const THEME = {
  dark: '#06090F',
  darkAlt: '#0C1117',
  surface: '#111820',
  glass: 'rgba(255,255,255,0.05)',
  glassOpaque: 'rgba(12,17,23,0.75)',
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
  warning: '#FF9800',
  error: '#E85454',
  errorDark: '#B83A3A',
  errorLight: '#FF6B6B',
  blue: '#2196F3',
};

// ═══════════════════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════════════════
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
      Animated.timing(fade, { toValue: 1, duration: 750, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 700, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { fade, translateY };
};

// ═══════════════════════════════════════════════════════════
// PARTICLE NETWORK
// ═══════════════════════════════════════════════════════════
interface ParticleData {
  id: number;
  baseX: number;
  baseY: number;
  r: number;
  color: string;
  opacity: number;
  speedX: number;
  speedY: number;
  rangeX: number;
  rangeY: number;
  phase: number;
}

const PARTICLE_COLORS = [
  THEME.gold, THEME.accent1, THEME.accent3,
  THEME.accent5, THEME.accent2, THEME.accent4,
];
const LINK_DISTANCE = 130;
const PARTICLE_COUNT = 24;

function createParticles(w: number, h: number): ParticleData[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    baseX: Math.random() * w,
    baseY: Math.random() * h,
    r: 1.5 + Math.random() * 2.5,
    color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    opacity: 0.3 + Math.random() * 0.4,
    speedX: 0.3 + Math.random() * 0.7,
    speedY: 0.3 + Math.random() * 0.7,
    rangeX: 20 + Math.random() * 40,
    rangeY: 15 + Math.random() * 35,
    phase: Math.random() * Math.PI * 2,
  }));
}

function getParticlePos(p: ParticleData, time: number) {
  return {
    x: p.baseX + Math.sin(time * p.speedX + p.phase) * p.rangeX,
    y: p.baseY + Math.cos(time * p.speedY + p.phase * 1.3) * p.rangeY,
  };
}

function getLinks(positions: { x: number; y: number }[]) {
  const links: { from: number; to: number; dist: number }[] = [];
  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const dx = positions[i].x - positions[j].x;
      const dy = positions[i].y - positions[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < LINK_DISTANCE) links.push({ from: i, to: j, dist });
    }
  }
  return links;
}

const ParticleNetwork = React.memo(
  ({ width: w, height: h }: { width: number; height: number }) => {
    const particles = useMemo(() => createParticles(w, h), [w, h]);
    const [time, setTime] = useState(0);
    const frameRef = useRef<number>();

    useEffect(() => {
      let t = 0;
      const tick = () => {
        t += 0.008;
        setTime(t);
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
      return () => {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      };
    }, []);

    const positions = useMemo(
      () => particles.map((p) => getParticlePos(p, time)),
      [particles, time],
    );
    const links = useMemo(() => getLinks(positions), [positions]);

    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width={w} height={h}>
          <Defs>
            <SvgLinearGradient id="linkGold" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.18" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.06" />
            </SvgLinearGradient>
          </Defs>
          {links.map((link, i) => {
            const op = Math.max(0, 1 - link.dist / LINK_DISTANCE) * 0.5;
            return (
              <Line
                key={`lk-${i}`}
                x1={positions[link.from].x}
                y1={positions[link.from].y}
                x2={positions[link.to].x}
                y2={positions[link.to].y}
                stroke={i % 2 === 0 ? THEME.gold : THEME.accent3}
                strokeWidth={0.6 + op * 0.6}
                opacity={op}
              />
            );
          })}
          {particles.map((p, i) => (
            <Circle
              key={`pt-${p.id}`}
              cx={positions[i].x}
              cy={positions[i].y}
              r={p.r}
              fill={p.color}
              opacity={p.opacity}
            />
          ))}
        </Svg>
      </View>
    );
  },
);

// ═══════════════════════════════════════════════════════════
// GLASS CARD
// ═══════════════════════════════════════════════════════════
const GlassCard = ({
  children,
  style,
  intensity = 22,
  borderColor,
  borderRadius: br = 20,
  glowColor,
  opaque = false,
}: any) => {
  const isIOS = Platform.OS === 'ios';
  const bgColor = opaque ? THEME.glassOpaque : THEME.glass;
  const containerStyle = [
    {
      borderRadius: br,
      overflow: 'hidden' as const,
      borderWidth: 1,
      borderColor: borderColor || THEME.glassBorder,
      backgroundColor: 'transparent',
      ...Platform.select({
        ios: {
          shadowColor: glowColor || '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: glowColor ? 0.2 : 0.12,
          shadowRadius: 20,
        },
        android: { elevation: 6 },
      }),
    },
    style,
  ];

  if (isIOS) {
    return (
      <View style={containerStyle}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: bgColor }]} />
        <LinearGradient
          colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'transparent']}
          style={[StyleSheet.absoluteFill, { height: '35%' }]}
        />
        {children}
      </View>
    );
  }
  return (
    <View style={containerStyle}>
      <LinearGradient
        colors={
          opaque
            ? ['rgba(12,17,23,0.85)', 'rgba(12,17,23,0.75)', 'rgba(12,17,23,0.68)']
            : ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

// ═══════════════════════════════════════════════════════════
// MENU ITEMS
// ═══════════════════════════════════════════════════════════
const MENU_ITEMS = [
  { key: 'BarberHistory',        icon: 'time-outline',            label: 'Historial de Servicios', desc: 'Servicios completados y montos',   color: THEME.accent3 },
  { key: 'BarberSchedule',       icon: 'calendar-number-outline', label: 'Mis Horarios',           desc: 'Días y horas de disponibilidad',   color: THEME.accent5 },
  { key: 'BarberNotificationsB', icon: 'notifications-outline',   label: 'Notificaciones',         desc: 'Alertas de citas y clientes',      color: THEME.accent4 },
  { key: 'BarberReviews',        icon: 'star-outline',            label: 'Reseñas',                desc: 'Calificaciones de clientes',       color: THEME.accent2 },
  { key: 'BarberPortfolio',      icon: 'images-outline',          label: 'Mi Portafolio',          desc: 'Galería de trabajos realizados',   color: THEME.success },
  { key: 'BarberProfile',        icon: 'person-outline',          label: 'Mi Perfil',              desc: 'Datos personales y profesionales', color: THEME.blue },
];

// ═══════════════════════════════════════════════════════════
// LOGOUT BUTTON COMPONENT
// ═══════════════════════════════════════════════════════════
const LogoutButton = ({ onPress, s }: { onPress: () => void; s: (b: number) => number }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.85}
        accessibilityLabel="Cerrar sesión"
        accessibilityRole="button"
      >
        <GlassCard
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            padding: s(16),
            gap: s(12),
          }}
          borderColor={`${THEME.error}30`}
          borderRadius={s(16)}
          intensity={22}
          opaque
          glowColor={THEME.error}
        >
          {/* Icono con fondo */}
          <View
            style={{
              width: s(40),
              height: s(40),
              borderRadius: s(12),
              backgroundColor: `${THEME.error}18`,
              borderWidth: 1,
              borderColor: `${THEME.error}35`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="power-outline" size={s(20)} color={THEME.error} />
          </View>

          {/* Texto */}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: s(15),
                fontWeight: '700',
                color: THEME.error,
                letterSpacing: 0.3,
              }}
              maxFontSizeMultiplier={1.3}
            >
              Cerrar Sesión
            </Text>
            <Text
              style={{
                fontSize: s(11),
                color: `${THEME.error}88`,
                fontWeight: '500',
                marginTop: s(2),
              }}
              maxFontSizeMultiplier={1.2}
            >
              Salir de tu cuenta de forma segura
            </Text>
          </View>

          {/* Flecha */}
          <View
            style={{
              width: s(32),
              height: s(32),
              borderRadius: s(10),
              backgroundColor: `${THEME.error}12`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="arrow-forward" size={s(16)} color={`${THEME.error}AA`} />
          </View>
        </GlassCard>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════
// SCREEN
// ═══════════════════════════════════════════════════════════
export default function BarberMoreScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const { width, height, isTablet, scale } = useResponsive();
  const { hc, accessibleMode } = useAccessible();

  const s = (b: number) => scale(accessibleMode ? b * 1.3 : b);

  const headerAnim = useAnimatedEntry(0);
  const listAnim = useAnimatedEntry(150);
  const logoutAnim = useAnimatedEntry(350);

  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const haptic = (t: 'light' | 'medium') => {
    if (!accessibleMode) return;
    Haptics.impactAsync(
      t === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
    ).catch(() => {});
  };

  const renderItem = ({ item, index }: { item: typeof MENU_ITEMS[0]; index: number }) => (
    <Animated.View
      style={{
        opacity: listAnim.fade,
        transform: [{ translateY: listAnim.translateY }],
      }}
    >
      <TouchableOpacity
        onPress={() => {
          haptic('light');
          navigation.navigate(item.key);
        }}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={item.label}
        accessibilityHint={item.desc}
        style={{ marginHorizontal: s(20), marginBottom: s(10) }}
      >
        <GlassCard
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: s(16),
            gap: s(14),
          }}
          borderColor={`${item.color}20`}
          borderRadius={s(16)}
          intensity={22}
          opaque
          glowColor={item.color}
        >
          {/* Ícono */}
          <View
            style={{
              width: s(48),
              height: s(48),
              borderRadius: s(14),
              backgroundColor: `${item.color}18`,
              borderWidth: 1,
              borderColor: `${item.color}30`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={item.icon as any} size={s(22)} color={item.color} />
          </View>

          {/* Texto */}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontWeight: '700',
                color: THEME.text,
                fontSize: s(15),
                letterSpacing: 0.2,
              }}
              maxFontSizeMultiplier={1.3}
            >
              {item.label}
            </Text>
            <Text
              style={{
                color: THEME.textMuted,
                fontSize: s(12),
                fontWeight: '500',
                marginTop: s(3),
                letterSpacing: 0.1,
              }}
              maxFontSizeMultiplier={1.3}
            >
              {item.desc}
            </Text>
          </View>

          {/* Chevron */}
          <View
            style={{
              width: s(30),
              height: s(30),
              borderRadius: s(10),
              backgroundColor: `${item.color}10`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="chevron-forward" size={s(16)} color={`${item.color}88`} />
          </View>
        </GlassCard>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      {/* Fondo degradado */}
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.12, 0.38, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Partículas */}
      <ParticleNetwork width={width} height={height} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      <FlatList
        data={MENU_ITEMS}
        keyExtractor={(i) => i.key}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + s(14),
          paddingBottom: insets.bottom + s(100),
          ...maxContent,
        }}
        ListHeaderComponent={
          <Animated.View
            style={{
              opacity: headerAnim.fade,
              transform: [{ translateY: headerAnim.translateY }],
              marginBottom: s(20),
              paddingHorizontal: s(20),
            }}
          >
            <GlassCard
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: s(18),
                gap: s(14),
              }}
              borderColor={`${THEME.gold}18`}
              borderRadius={s(20)}
              intensity={22}
              opaque
              glowColor={THEME.gold}
            >
              {/* Avatar */}
              <View
                style={{
                  width: s(54),
                  height: s(54),
                  borderRadius: s(18),
                  backgroundColor: `${THEME.gold}18`,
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
                }}
              >
                <Ionicons name="cut" size={s(24)} color={THEME.gold} />
              </View>

              {/* Info */}
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: s(20),
                    fontWeight: '800',
                    color: THEME.text,
                    letterSpacing: 0.3,
                  }}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {user?.name || 'Barbero'}
                </Text>
                <Text
                  style={{
                    fontSize: s(12),
                    color: THEME.textSec,
                    marginTop: s(3),
                    fontWeight: '500',
                  }}
                  maxFontSizeMultiplier={1.2}
                >
                  Más opciones y configuración
                </Text>
              </View>

              {/* Badge decorativo */}
              <View
                style={{
                  width: s(36),
                  height: s(36),
                  borderRadius: s(12),
                  backgroundColor: `${THEME.gold}12`,
                  borderWidth: 1,
                  borderColor: `${THEME.gold}25`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="ellipsis-horizontal" size={s(18)} color={THEME.gold} />
              </View>
            </GlassCard>
          </Animated.View>
        }
        renderItem={renderItem}
        ListFooterComponent={
          <Animated.View
            style={{
              opacity: logoutAnim.fade,
              transform: [{ translateY: logoutAnim.translateY }],
              marginTop: s(16),
              paddingHorizontal: s(20),
            }}
          >
            {/* Separador */}
            <View
              style={{
                height: 1,
                backgroundColor: THEME.glassBorder,
                marginBottom: s(20),
                marginHorizontal: s(10),
              }}
            />

            {/* Botón de cerrar sesión premium */}
            <LogoutButton
              onPress={() => {
                haptic('medium');
                logout();
              }}
              s={s}
            />

            {/* Versión */}
            <Text
              style={{
                textAlign: 'center',
                color: THEME.textMuted,
                fontSize: s(11),
                fontWeight: '500',
                marginTop: s(20),
                letterSpacing: 0.3,
              }}
              maxFontSizeMultiplier={1.1}
            >
              BarberApp v1.0.0
            </Text>
          </Animated.View>
        }
      />
    </View>
  );
}
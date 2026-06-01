import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Modal, TextInput,
  Alert, ScrollView, Animated, StatusBar, Platform,
  Keyboard, useWindowDimensions, StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useAccessible } from '../../context/AccessibilityContext';
import { useVoiceGuide } from '../../hooks/useVoiceGuide';
import Svg, {
  Path, Defs, Stop, Circle,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
} from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
// 🎨 THEME — Mismo que HomeScreen
// ═══════════════════════════════════════════════════════════════
const THEME = {
  dark: '#06090F',
  darkAlt: '#0C1117',
  surface: '#111820',
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.08)',
  glassStrong: 'rgba(255,255,255,0.10)',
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
// 📐 RESPONSIVE — Mismo que HomeScreen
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
// 🎭 ANIMATIONS — Mismo que HomeScreen
// ═══════════════════════════════════════════════════════════════
const useAnimatedEntry = (delay = 0) => {
  const fade = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  const scaleVal = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1, duration: 900, delay, useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0, duration: 800, delay, useNativeDriver: true,
      }),
      Animated.timing(scaleVal, {
        toValue: 1, duration: 800, delay, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return { fade, translateY, scale: scaleVal };
};

const useContinuousAnim = (duration = 8000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })
    ).start();
  }, []);
  return anim;
};

// ═══════════════════════════════════════════════════════════════
// 🌊 MESH BACKGROUND — Mismo que HomeScreen
// ═══════════════════════════════════════════════════════════════
const MeshWaveBackground = ({
  width: w,
  height: h,
}: {
  width: number;
  height: number;
}) => {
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
      {/* Layer 1 — Wave inferior */}
      <Animated.View style={{
        position: 'absolute',
        bottom: 0,
        left: -60,
        transform: [{ translateX: tx1 }],
        opacity: 0.4,
      }}>
        <Svg
          width={svgW}
          height={h * 0.4}
          viewBox={`0 0 ${svgW} ${h * 0.4}`}
        >
          <Defs>
            <SvgLinearGradient id="apptMesh1" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.03" />
              <Stop offset="0.5" stopColor={THEME.accent1} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.15} C${svgW * 0.15},${h * 0.05} ${svgW * 0.3},${h * 0.2} ${svgW * 0.45},${h * 0.1} S${svgW * 0.7},${h * 0.22} ${svgW * 0.85},${h * 0.12} S${svgW},${h * 0.18} ${svgW},${h * 0.15} L${svgW},${h * 0.4} L0,${h * 0.4} Z`}
            fill="url(#apptMesh1)"
          />
        </Svg>
      </Animated.View>

      {/* Layer 2 — Radial glow top-right */}
      <Animated.View style={{
        position: 'absolute',
        top: -40,
        right: -60,
        transform: [{ translateX: tx2 }],
        opacity: 0.25,
      }}>
        <Svg width={300} height={300} viewBox="0 0 300 300">
          <Defs>
            <RadialGradient id="apptGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.07" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="150" cy="150" r="150" fill="url(#apptGlow)" />
        </Svg>
      </Animated.View>

      {/* Layer 3 — Líneas horizontales sutiles */}
      <Animated.View style={{
        position: 'absolute',
        top: '30%',
        left: -40,
        transform: [{ translateX: tx1 }],
        opacity: 0.2,
      }}>
        <Svg width={svgW} height={150} viewBox={`0 0 ${svgW} 150`}>
          <Defs>
            <SvgLinearGradient id="apptLine" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,40 Q${svgW * 0.2},20 ${svgW * 0.4},40 T${svgW * 0.8},40 T${svgW},40`}
            stroke="url(#apptLine)"
            strokeWidth="1"
            fill="none"
          />
          <Path
            d={`M0,80 Q${svgW * 0.25},60 ${svgW * 0.5},80 T${svgW},80`}
            stroke="url(#apptLine)"
            strokeWidth="0.6"
            fill="none"
            opacity="0.5"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 💫 GLOW ORB — Mismo que HomeScreen
// ═══════════════════════════════════════════════════════════════
const GlowOrb = ({
  size,
  top,
  left,
  right,
  bottom,
  color = THEME.gold,
  delay: d = 0,
}: any) => {
  const glow = useRef(new Animated.Value(0.04)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 0.1,
          duration: 5000 + d,
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0.04,
          duration: 5000 + d,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={{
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
      }}
    />
  );
};

// ═══════════════════════════════════════════════════════════════
// 🪟 GLASS CARD — Mismo que HomeScreen
// ═══════════════════════════════════════════════════════════════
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

  const containerStyle = [
    {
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
    },
    style,
  ];

  if (isIOS) {
    return (
      <View style={containerStyle} {...rest}>
        <BlurView
          intensity={intensity}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: THEME.glass },
          ]}
        />
        <LinearGradient
          colors={[
            'rgba(255,255,255,0.05)',
            'rgba(255,255,255,0.01)',
            'transparent',
          ]}
          style={[StyleSheet.absoluteFill, { height: '35%' }]}
        />
        {children}
      </View>
    );
  }

  return (
    <View style={containerStyle} {...rest}>
      <LinearGradient
        colors={[
          'rgba(255,255,255,0.06)',
          'rgba(255,255,255,0.02)',
          'rgba(255,255,255,0.01)',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// ✨ ANIMATED TOUCHABLE — Mismo que HomeScreen
// ═══════════════════════════════════════════════════════════════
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
    <Animated.View style={[{ transform: [{ scale: sc }] }]}>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        onPressIn={() =>
          !disabled &&
          Animated.spring(sc, {
            toValue: 0.96,
            friction: 5,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(sc, {
            toValue: 1,
            friction: 4,
            tension: 80,
            useNativeDriver: true,
          }).start()
        }
        activeOpacity={activeOpacity}
        style={style}
        {...rest}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📊 TYPES & DATA
// ═══════════════════════════════════════════════════════════════
export interface Appointment {
  id: string;
  barber: string;
  service: string;
  date: string;
  time: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  notes?: string;
}

const INITIAL: Appointment[] = [
  {
    id: '1',
    barber: 'Miguel Ángel',
    service: 'Corte Clásico',
    date: '2025-01-27',
    time: '15:00',
    status: 'confirmed',
    notes: 'Sin notas',
  },
  {
    id: '2',
    barber: 'Carlos Ruiz',
    service: 'Barba Premium',
    date: '2025-01-28',
    time: '11:00',
    status: 'pending',
  },
  {
    id: '3',
    barber: 'Luis Moreno',
    service: 'Fade & Blend',
    date: '2025-01-20',
    time: '10:00',
    status: 'cancelled',
  },
];

// Ahora usa los colores del THEME
const STATUS_MAP: Record<
  string,
  { label: string; color: string; icon: string }
> = {
  confirmed: {
    label: 'Confirmada',
    color: THEME.success,
    icon: 'checkmark-circle',
  },
  pending: {
    label: 'Pendiente',
    color: THEME.warning,
    icon: 'time-outline',
  },
  cancelled: {
    label: 'Cancelada',
    color: THEME.error,
    icon: 'close-circle',
  },
};

const FILTER_OPTIONS = [
  { key: 'Todas', icon: 'apps-outline' },
  { key: 'Pendiente', icon: 'time-outline' },
  { key: 'Confirmada', icon: 'checkmark-circle-outline' },
  { key: 'Cancelada', icon: 'close-circle-outline' },
];

const BARBER_OPTIONS = [
  { id: '1', name: 'Miguel Ángel', subtitle: 'Fades & Diseños', icon: 'person-outline' },
  { id: '2', name: 'Carlos Ruiz', subtitle: 'Barba & Afeitado', icon: 'person-outline' },
  { id: '3', name: 'Luis Moreno', subtitle: 'Cortes Modernos', icon: 'person-outline' },
];

const SERVICE_OPTIONS = [
  {
    id: '1',
    name: 'Corte Clásico',
    icon: 'cut-outline',
    price: '$80',
    subtitle: '30 min',
  },
  {
    id: '2',
    name: 'Barba Premium',
    icon: 'man-outline',
    price: '$60',
    subtitle: '20 min',
  },
  {
    id: '3',
    name: 'Fade & Blend',
    icon: 'color-wand-outline',
    price: '$120',
    subtitle: '45 min',
  },
];

// Paleta de acentos por servicio — igual que en HomeScreen
const SERVICE_ICONS: Record<string, string> = {
  'Corte Clásico': 'cut-outline',
  'Barba Premium': 'man-outline',
  'Fade & Blend': 'color-wand-outline',
  'Afeitado Ritual': 'sparkles-outline',
};

const SERVICE_COLORS: Record<string, string> = {
  'Corte Clásico': THEME.accent2,
  'Barba Premium': THEME.accent3,
  'Fade & Blend': THEME.accent4,
  'Afeitado Ritual': THEME.accent5,
};

const EMPTY_FORM: Omit<Appointment, 'id'> = {
  barber: '',
  service: '',
  date: '',
  time: '',
  status: 'pending',
  notes: '',
};

// ═══════════════════════════════════════════════════════════════
// 🛠 HELPERS
// ═══════════════════════════════════════════════════════════════
function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function parseDateStr(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [h, min] = (timeStr || '00:00').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, h || 0, min || 0);
}

function displayDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = parseDateStr(dateStr, '00:00');
  const months = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// ═══════════════════════════════════════════════════════════════
// 📊 STAT CARD
// ═══════════════════════════════════════════════════════════════
const StatCard = ({ stat, index, s, voice }: any) => {
  const cardAnim = useAnimatedEntry(200 + index * 100);

  return (
    <Animated.View style={{
      flex: 1,
      opacity: cardAnim.fade,
      transform: [
        { translateY: cardAnim.translateY },
        { scale: cardAnim.scale },
      ],
    }}>
      <AnimatedTouchable
        onPress={() =>
          voice.announceElement(`${stat.count} ${stat.label}`)
        }
        accessibilityRole="button"
        accessibilityLabel={`${stat.count} ${stat.label}`}
      >
        <GlassCard
          style={{
            alignItems: 'center',
            paddingVertical: s(18),
            paddingHorizontal: s(10),
          }}
          borderColor={`${stat.color}15`}
          borderRadius={s(20)}
          glowColor={stat.color}
          intensity={14}
        >
          {/* Deco esquina */}
          <View style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: s(30),
            height: s(30),
            borderTopRightRadius: s(20),
            borderBottomLeftRadius: s(20),
            backgroundColor: `${stat.color}06`,
          }} />

          {/* Ícono */}
          <View style={{
            width: s(36),
            height: s(36),
            borderRadius: s(11),
            backgroundColor: `${stat.color}12`,
            borderWidth: 1,
            borderColor: `${stat.color}20`,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: s(10),
          }}>
            <Ionicons
              name={stat.icon as any}
              size={s(17)}
              color={stat.color}
            />
          </View>

          {/* Número */}
          <Text style={{
            fontSize: s(26),
            fontWeight: '800',
            color: THEME.text,
            marginBottom: s(3),
            letterSpacing: 0.5,
          }}>
            {stat.count}
          </Text>

          {/* Label */}
          <Text style={{
            fontSize: s(10),
            color: THEME.textSec,
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: 0.6,
          }}>
            {stat.label}
          </Text>
        </GlassCard>
      </AnimatedTouchable>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🏷 FILTER CHIP
// ═══════════════════════════════════════════════════════════════
const FilterChip = ({ opt, active, count, onPress, s }: any) => {
  return (
    <AnimatedTouchable
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`Filtrar: ${opt.key}, ${count} citas`}
    >
      <GlassCard
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: s(10),
          paddingHorizontal: s(16),
          gap: s(8),
        }}
        borderColor={active ? `${THEME.gold}30` : THEME.glassBorder}
        borderRadius={s(14)}
        glowColor={active ? THEME.gold : undefined}
        intensity={active ? 20 : 12}
      >
        {/* Fondo dorado si activo */}
        {active && (
          <View style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: `${THEME.gold}08`,
              borderRadius: s(14),
            },
          ]} />
        )}

        {/* Ícono */}
        <View style={{
          width: s(28),
          height: s(28),
          borderRadius: s(8),
          backgroundColor: active
            ? `${THEME.gold}15`
            : `${THEME.gold}06`,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <Ionicons
            name={opt.icon as any}
            size={s(15)}
            color={active ? THEME.gold : THEME.textSec}
          />
        </View>

        {/* Label */}
        <Text style={{
          fontSize: s(13),
          fontWeight: active ? '700' : '500',
          color: active ? THEME.gold : THEME.textSec,
          letterSpacing: 0.2,
        }}>
          {opt.key}
        </Text>

        {/* Contador */}
        <View style={{
          minWidth: s(22),
          height: s(22),
          borderRadius: s(7),
          backgroundColor: active
            ? `${THEME.gold}20`
            : `${THEME.gold}08`,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: s(5),
        }}>
          <Text style={{
            fontSize: s(11),
            fontWeight: '700',
            color: active ? THEME.gold : THEME.textMuted,
          }}>
            {count}
          </Text>
        </View>
      </GlassCard>
    </AnimatedTouchable>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📋 APPOINTMENT CARD
// ═══════════════════════════════════════════════════════════════
const AppointmentCard = ({
  item,
  index,
  s,
  openEdit,
  deleteApt,
}: any) => {
  const status = STATUS_MAP[item.status];
  const cardAnim = useAnimatedEntry(400 + index * 100);
  const serviceIcon = SERVICE_ICONS[item.service] || 'cut-outline';
  const accentColor = SERVICE_COLORS[item.service] || THEME.gold;

  return (
    <Animated.View style={{
      opacity: cardAnim.fade,
      transform: [
        { translateY: cardAnim.translateY },
        { scale: cardAnim.scale },
      ],
      marginBottom: s(14),
    }}>
      <AnimatedTouchable
        onPress={() => openEdit(item)}
        accessibilityRole="button"
        accessibilityLabel={`${item.service} con ${item.barber}, ${displayDate(item.date)}, ${status.label}`}
      >
        <GlassCard
          borderColor={`${status.color}15`}
          borderRadius={s(22)}
          glowColor={status.color}
          intensity={16}
        >
          {/* Barra lateral de color de estado */}
          <View style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: s(4),
            backgroundColor: status.color,
            borderTopLeftRadius: s(22),
            borderBottomLeftRadius: s(22),
          }} />

          <View style={{ padding: s(18), paddingLeft: s(22) }}>

            {/* ── Header ── */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: s(14),
            }}>
              {/* Ícono del servicio */}
              <View style={{
                width: s(52),
                height: s(52),
                borderRadius: s(16),
                backgroundColor: `${accentColor}12`,
                borderWidth: 1,
                borderColor: `${accentColor}22`,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <Ionicons
                  name={serviceIcon as any}
                  size={s(24)}
                  color={accentColor}
                />
              </View>

              {/* Texto */}
              <View style={{ flex: 1, marginLeft: s(14) }}>
                <Text style={{
                  fontSize: s(16),
                  fontWeight: '700',
                  color: THEME.text,
                  letterSpacing: 0.2,
                  marginBottom: s(4),
                }} maxFontSizeMultiplier={1.3}>
                  {item.service}
                </Text>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(5),
                }}>
                  <View style={{
                    width: s(18),
                    height: s(18),
                    borderRadius: s(6),
                    backgroundColor: `${THEME.gold}10`,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                    <Ionicons
                      name="person-outline"
                      size={s(10)}
                      color={THEME.gold}
                    />
                  </View>
                  <Text style={{
                    fontSize: s(13),
                    color: THEME.textSec,
                  }} maxFontSizeMultiplier={1.3}>
                    con {item.barber}
                  </Text>
                </View>
              </View>

              {/* Badge de estado */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: `${status.color}12`,
                borderRadius: s(10),
                paddingHorizontal: s(10),
                paddingVertical: s(5),
                gap: s(4),
                borderWidth: 1,
                borderColor: `${status.color}20`,
              }}>
                <Ionicons
                  name={status.icon as any}
                  size={s(12)}
                  color={status.color}
                />
                <Text style={{
                  color: status.color,
                  fontSize: s(11),
                  fontWeight: '600',
                  letterSpacing: 0.2,
                }}>
                  {status.label}
                </Text>
              </View>
            </View>

            {/* ── Meta: fecha y hora ── */}
            <View style={{
              flexDirection: 'row',
              gap: s(16),
              marginBottom: s(14),
              paddingVertical: s(10),
              paddingHorizontal: s(12),
              backgroundColor: `${THEME.glass}`,
              borderRadius: s(12),
              borderWidth: 1,
              borderColor: THEME.glassBorder,
            }}>
              {/* Fecha */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                flex: 1,
              }}>
                <View style={{
                  width: s(28),
                  height: s(28),
                  borderRadius: s(9),
                  backgroundColor: `${THEME.gold}08`,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Ionicons
                    name="calendar-outline"
                    size={s(14)}
                    color={THEME.gold}
                  />
                </View>
                <Text style={{
                  fontSize: s(13),
                  color: THEME.textSec,
                  fontWeight: '500',
                }}>
                  {displayDate(item.date)}
                </Text>
              </View>

              {/* Divider */}
              <View style={{
                width: 1,
                backgroundColor: THEME.glassBorder,
                alignSelf: 'stretch',
              }} />

              {/* Hora */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                flex: 1,
              }}>
                <View style={{
                  width: s(28),
                  height: s(28),
                  borderRadius: s(9),
                  backgroundColor: `${THEME.gold}08`,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Ionicons
                    name="time-outline"
                    size={s(14)}
                    color={THEME.gold}
                  />
                </View>
                <Text style={{
                  fontSize: s(13),
                  color: THEME.textSec,
                  fontWeight: '500',
                }}>
                  {item.time}
                </Text>
              </View>
            </View>

            {/* ── Footer ── */}
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: s(12),
              borderTopWidth: 1,
              borderTopColor: THEME.glassBorder,
            }}>
              {/* Notas */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(6),
                flex: 1,
              }}>
                <Ionicons
                  name="document-text-outline"
                  size={s(13)}
                  color={THEME.textMuted}
                />
                <Text style={{
                  fontSize: s(12),
                  color: THEME.textMuted,
                  fontStyle: item.notes ? 'normal' : 'italic',
                }}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {item.notes || 'Sin notas adicionales'}
                </Text>
              </View>

              {/* Botones */}
              <View style={{ flexDirection: 'row', gap: s(8) }}>
                {/* Editar */}
                <AnimatedTouchable
                  style={{
                    width: s(38),
                    height: s(38),
                    borderRadius: s(12),
                    backgroundColor: `${THEME.gold}10`,
                    borderWidth: 1,
                    borderColor: `${THEME.gold}18`,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  onPress={() => openEdit(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Editar ${item.service}`}
                >
                  <Ionicons
                    name="pencil"
                    size={s(15)}
                    color={THEME.gold}
                  />
                </AnimatedTouchable>

                {/* Eliminar */}
                <AnimatedTouchable
                  style={{
                    width: s(38),
                    height: s(38),
                    borderRadius: s(12),
                    backgroundColor: `${THEME.error}08`,
                    borderWidth: 1,
                    borderColor: `${THEME.error}18`,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  onPress={() =>
                    deleteApt(item.id, item.service, item.barber)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Eliminar ${item.service}`}
                >
                  <Ionicons
                    name="trash-outline"
                    size={s(15)}
                    color={THEME.error}
                  />
                </AnimatedTouchable>
              </View>
            </View>
          </View>
        </GlassCard>
      </AnimatedTouchable>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🔘 PICKER ITEM
// ═══════════════════════════════════════════════════════════════
const PickerItem = ({ item, isActive, onPress, s }: any) => {
  return (
    <AnimatedTouchable
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${item.name}${item.subtitle ? `, ${item.subtitle}` : ''}${item.price ? `, ${item.price}` : ''}`}
    >
      <GlassCard
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: s(16),
        }}
        borderColor={isActive ? `${THEME.gold}30` : THEME.glassBorder}
        borderRadius={s(18)}
        glowColor={isActive ? THEME.gold : undefined}
        intensity={isActive ? 20 : 12}
      >
        {/* Fondo activo */}
        {isActive && (
          <View style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: `${THEME.gold}06`,
              borderRadius: s(18),
            },
          ]} />
        )}

        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          flex: 1,
          gap: s(14),
        }}>
          {/* Ícono */}
          {item.icon && (
            <View style={{
              width: s(46),
              height: s(46),
              borderRadius: s(14),
              backgroundColor: isActive
                ? `${THEME.gold}15`
                : `${THEME.gold}06`,
              borderWidth: 1,
              borderColor: isActive
                ? `${THEME.gold}25`
                : `${THEME.gold}08`,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons
                name={item.icon as any}
                size={s(22)}
                color={isActive ? THEME.gold : THEME.textSec}
              />
            </View>
          )}

          {/* Texto */}
          <View style={{ flex: 1 }}>
            <Text style={{
              fontSize: s(15),
              fontWeight: isActive ? '700' : '600',
              color: isActive ? THEME.text : THEME.textSec,
              letterSpacing: 0.2,
            }}>
              {item.name}
            </Text>
            {item.subtitle && (
              <Text style={{
                fontSize: s(12),
                color: THEME.textMuted,
                marginTop: s(3),
              }}>
                {item.subtitle}
              </Text>
            )}
          </View>
        </View>

        {/* Precio + check */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(10),
        }}>
          {item.price && (
            <View style={{
              backgroundColor: isActive
                ? `${THEME.gold}15`
                : `${THEME.glass}`,
              borderRadius: s(10),
              paddingHorizontal: s(12),
              paddingVertical: s(5),
              borderWidth: 1,
              borderColor: isActive
                ? `${THEME.gold}25`
                : THEME.glassBorder,
            }}>
              <Text style={{
                fontSize: s(14),
                fontWeight: '700',
                color: isActive ? THEME.gold : THEME.textSec,
              }}>
                {item.price}
              </Text>
            </View>
          )}
          {isActive && (
            <View style={{
              width: s(26),
              height: s(26),
              borderRadius: s(13),
              backgroundColor: `${THEME.gold}20`,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons
                name="checkmark"
                size={s(15)}
                color={THEME.gold}
              />
            </View>
          )}
        </View>
      </GlassCard>
    </AnimatedTouchable>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🎛 OPTION PICKER MODAL
// ═══════════════════════════════════════════════════════════════
function OptionPicker({
  visible,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
  voice,
  s: scale,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: {
    id: string;
    name: string;
    subtitle?: string;
    icon?: string;
    price?: string;
  }[];
  selectedValue: string;
  onSelect: (name: string) => void;
  voice?: {
    announceElement: (name: string, extra?: string) => void;
    announceAction: (msg: string) => void;
  };
  s?: (v: number) => number;
}) {
  const sc = scale || ((v: number) => v);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.75)',
        justifyContent: 'flex-end',
      }}>
        <View style={{
          backgroundColor: THEME.darkAlt,
          borderTopLeftRadius: sc(28),
          borderTopRightRadius: sc(28),
          paddingBottom: sc(30),
          maxHeight: '75%',
          borderWidth: 1,
          borderColor: `${THEME.gold}10`,
          borderBottomWidth: 0,
          ...Platform.select({
            ios: {
              shadowColor: THEME.gold,
              shadowOffset: { width: 0, height: -8 },
              shadowOpacity: 0.15,
              shadowRadius: 24,
            },
            android: { elevation: 16 },
          }),
        }}>
          {/* Gradiente superior */}
          <LinearGradient
            colors={[
              `${THEME.gold}04`,
              'transparent',
            ]}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: sc(80),
              borderTopLeftRadius: sc(28),
              borderTopRightRadius: sc(28),
            }}
          />

          {/* Handle */}
          <View style={{
            width: sc(44),
            height: sc(5),
            borderRadius: sc(3),
            backgroundColor: `${THEME.textMuted}`,
            alignSelf: 'center',
            marginTop: sc(12),
            marginBottom: sc(16),
            opacity: 0.3,
          }} />

          {/* Título */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: sc(24),
            marginBottom: sc(16),
          }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: sc(10),
            }}>
              {/* Barra vertical dorada */}
              <View style={{
                width: sc(4),
                height: sc(22),
                backgroundColor: THEME.gold,
                borderRadius: sc(2),
              }} />
              <Text style={{
                fontSize: sc(20),
                fontWeight: '800',
                color: THEME.text,
                letterSpacing: 0.5,
              }}>
                {title}
              </Text>
            </View>

            {/* Botón cerrar */}
            <AnimatedTouchable
              onPress={onClose}
              style={{
                width: sc(38),
                height: sc(38),
                borderRadius: sc(12),
                backgroundColor: THEME.glass,
                borderWidth: 1,
                borderColor: THEME.glassBorder,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="close"
                size={sc(18)}
                color={THEME.text}
              />
            </AnimatedTouchable>
          </View>

          {/* Lista */}
          <FlatList
            data={options}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: sc(20),
              paddingBottom: sc(16),
              gap: sc(10),
            }}
            renderItem={({ item }) => (
              <PickerItem
                item={item}
                isActive={selectedValue === item.name}
                onPress={() => {
                  onSelect(item.name);
                  onClose();
                  voice?.announceElement(
                    item.name,
                    `Seleccionado${item.price ? `, ${item.price}` : ''}`,
                  );
                }}
                s={sc}
              />
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════
// 🏠 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function AppointmentsScreen() {
  const insets = useSafeAreaInsets();
  const { isTablet, isSmall, scale, width, height } = useResponsive();
  const { accessibleMode, targets } = useAccessible();

  const voice = useVoiceGuide({
    screenName: 'Mis Citas',
    elements: [
      'Encabezado con total de citas',
      'Estadísticas: confirmadas, pendientes y canceladas',
      'Filtros para buscar por estado',
      'Lista de citas con opciones de editar y eliminar',
      'Botón Nueva para crear una cita',
    ],
    delay: 1000,
  });

  const s = useCallback((b: number) => scale(b), [scale]);
  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  // ── State ──
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL);
  const [filter, setFilter] = useState('Todas');
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [form, setForm] = useState<Omit<Appointment, 'id'>>(EMPTY_FORM);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showBarberPicker, setShowBarberPicker] = useState(false);
  const [showServicePicker, setShowServicePicker] = useState(false);
  const [notesFocused, setNotesFocused] = useState(false);

  // ── Animations ──
  const headerAnim = useAnimatedEntry(0);
  const statsAnim = useAnimatedEntry(150);
  const filterAnim = useAnimatedEntry(300);

  // ── Haptics ──
  const haptic = (t: 'light' | 'medium' | 'heavy' | 'success') => {
    if (!accessibleMode) return;
    try {
      switch (t) {
        case 'light':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'heavy':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'success':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
      }
    } catch {}
  };

  // ── Computed ──
  const filtered = filter === 'Todas'
    ? appointments
    : appointments.filter(a => STATUS_MAP[a.status].label === filter);

  const counts = useMemo(() => ({
    Todas: appointments.length,
    Pendiente: appointments.filter(a => a.status === 'pending').length,
    Confirmada: appointments.filter(a => a.status === 'confirmed').length,
    Cancelada: appointments.filter(a => a.status === 'cancelled').length,
  }), [appointments]);

  // ── Handlers ──
  const openCreate = useCallback(() => {
    haptic('medium');
    setEditing(null);
    setForm(EMPTY_FORM);
    setSelectedDate(new Date());
    setModalVisible(true);
    voice.announceAction('Crear nueva cita.');
  }, [voice]);

  const openEdit = useCallback((item: Appointment) => {
    haptic('medium');
    setEditing(item);
    setForm({
      barber: item.barber,
      service: item.service,
      date: item.date,
      time: item.time,
      status: item.status,
      notes: item.notes ?? '',
    });
    setSelectedDate(parseDateStr(item.date, item.time));
    setModalVisible(true);
    voice.announceAction(`Editar cita con ${item.barber}.`);
  }, [voice]);

  const save = useCallback(() => {
    if (!form.barber || !form.service || !form.date) {
      voice.announceError('Faltan campos obligatorios.');
      Alert.alert('Campos requeridos', 'Completa todos los campos.');
      return;
    }
    haptic('success');
    if (editing) {
      setAppointments(p =>
        p.map(a => (a.id === editing.id ? { ...editing, ...form } : a))
      );
      voice.announceSuccess('Cita actualizada.');
    } else {
      setAppointments(p => [
        ...p,
        { id: Date.now().toString(), ...form, status: 'pending' },
      ]);
      voice.announceSuccess('Cita creada.');
    }
    setModalVisible(false);
  }, [form, editing, voice]);

  const deleteApt = useCallback(
    (id: string, service: string, barber: string) => {
      haptic('medium');
      Alert.alert(
        'Eliminar cita',
        `¿Eliminar ${service} con ${barber}?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Eliminar',
            style: 'destructive',
            onPress: () => {
              haptic('success');
              setAppointments(p => p.filter(a => a.id !== id));
              voice.announceSuccess(`${service} eliminada.`);
            },
          },
        ]
      );
    },
    [voice]
  );

  const changeFilter = useCallback(
    (key: string) => {
      haptic('light');
      setFilter(key);
    },
    []
  );

  const STATS_DATA = [
    {
      count: counts.Confirmada,
      label: 'Confirmadas',
      color: THEME.success,
      icon: 'checkmark-circle',
    },
    {
      count: counts.Pendiente,
      label: 'Pendientes',
      color: THEME.warning,
      icon: 'time-outline',
    },
    {
      count: counts.Cancelada,
      label: 'Canceladas',
      color: THEME.error,
      icon: 'close-circle',
    },
  ];

  // ── Selector de campo de formulario ──
  // Reutilizable para servicio, barbero, fecha, hora
  const FormFieldSelector = ({
    label,
    accentColor,
    icon,
    value,
    placeholder,
    onPress,
    displayValue,
  }: {
    label: string;
    accentColor: string;
    icon: string;
    value: string;
    placeholder: string;
    onPress: () => void;
    displayValue?: string;
  }) => (
    <View>
      {/* Label */}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: s(6),
        marginBottom: s(10),
      }}>
        <View style={{
          width: s(3),
          height: s(14),
          backgroundColor: accentColor,
          borderRadius: s(2),
        }} />
        <Text style={{
          fontSize: s(13),
          fontWeight: '700',
          color: THEME.textSec,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        }}>
          {label}
        </Text>
      </View>

      {/* Selector */}
      <AnimatedTouchable
        onPress={onPress}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={value ? `${label}: ${displayValue || value}` : placeholder}
      >
        <GlassCard
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: s(14),
            paddingHorizontal: s(16),
            minHeight: 52,
          }}
          borderColor={value ? `${accentColor}25` : THEME.glassBorder}
          borderRadius={s(16)}
          glowColor={value ? accentColor : undefined}
          intensity={value ? 18 : 12}
        >
          {value && (
            <View style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: `${accentColor}04`,
                borderRadius: s(16),
              },
            ]} />
          )}

          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: s(12),
            flex: 1,
          }}>
            {/* Ícono */}
            <View style={{
              width: s(36),
              height: s(36),
              borderRadius: s(11),
              backgroundColor: `${accentColor}10`,
              borderWidth: 1,
              borderColor: `${accentColor}18`,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Ionicons
                name={icon as any}
                size={s(17)}
                color={accentColor}
              />
            </View>

            {/* Texto */}
            <Text style={{
              fontSize: value ? s(15) : s(14),
              fontWeight: value ? '600' : '400',
              color: value ? THEME.text : THEME.textMuted,
              flex: 1,
            }}>
              {displayValue || value || placeholder}
            </Text>
          </View>

          {/* Chevron */}
          <View style={{
            width: s(28),
            height: s(28),
            borderRadius: s(9),
            backgroundColor: `${accentColor}06`,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <Ionicons
              name="chevron-down"
              size={s(15)}
              color={THEME.textMuted}
            />
          </View>
        </GlassCard>
      </AnimatedTouchable>
    </View>
  );

  // ══════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════
  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>

      {/* ── Fondo ── */}
      <LinearGradient
        colors={[
          THEME.dark,
          '#080C14',
          THEME.darkAlt,
          '#0A0E16',
          THEME.dark,
        ]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <MeshWaveBackground width={width} height={height} />
      <GlowOrb
        size={s(240)}
        top={-80}
        right={-70}
        color={THEME.gold}
        delay={0}
      />
      <GlowOrb
        size={s(180)}
        top={height * 0.45}
        left={-80}
        color={THEME.accent1}
        delay={2500}
      />
      <GlowOrb
        size={s(160)}
        bottom={height * 0.1}
        right={-50}
        color={THEME.accent5}
        delay={4000}
      />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <View style={maxContent}>

          {/* ════ HEADER ════ */}
          <Animated.View style={{
            paddingTop: insets.top + s(16),
            paddingHorizontal: s(20),
            paddingBottom: s(16),
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: headerAnim.fade,
            transform: [{ translateY: headerAnim.translateY }],
          }}>
            {/* Ícono + título */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: s(14),
              flex: 1,
            }}>
              <GlassCard
                style={{
                  width: s(50),
                  height: s(50),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                borderColor={`${THEME.gold}25`}
                borderRadius={s(16)}
                glowColor={THEME.gold}
                intensity={15}
              >
                <MaterialCommunityIcons
                  name="calendar-clock"
                  size={s(24)}
                  color={THEME.gold}
                />
              </GlassCard>

              <View>
                <Text style={{
                  fontSize: s(22),
                  fontWeight: '800',
                  color: THEME.text,
                  letterSpacing: 0.5,
                }} maxFontSizeMultiplier={1.3}>
                  Mis Citas
                </Text>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(6),
                  marginTop: s(3),
                }}>
                  <View style={{
                    width: s(6),
                    height: s(6),
                    borderRadius: s(3),
                    backgroundColor: THEME.success,
                  }} />
                  <Text style={{
                    fontSize: s(13),
                    color: THEME.textSec,
                  }} maxFontSizeMultiplier={1.3}>
                    {appointments.length} citas registradas
                  </Text>
                </View>
              </View>
            </View>

            {/* Botón Nueva */}
            <AnimatedTouchable
              onPress={openCreate}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Crear nueva cita"
            >
              <LinearGradient
                colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderRadius: s(14),
                  paddingVertical: s(12),
                  paddingHorizontal: s(18),
                  gap: s(6),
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
                <View style={{
                  width: s(22),
                  height: s(22),
                  borderRadius: s(7),
                  backgroundColor: 'rgba(0,0,0,0.15)',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Ionicons name="add" size={s(16)} color={THEME.dark} />
                </View>
                <Text style={{
                  fontSize: s(14),
                  fontWeight: '700',
                  color: THEME.dark,
                  letterSpacing: 0.3,
                }}>
                  Nueva
                </Text>
              </LinearGradient>
            </AnimatedTouchable>
          </Animated.View>

          {/* ════ STATS ════ */}
          <Animated.View style={{
            flexDirection: 'row',
            paddingHorizontal: s(20),
            gap: s(10),
            marginBottom: s(22),
            opacity: statsAnim.fade,
            transform: [{ translateY: statsAnim.translateY }],
          }}>
            {STATS_DATA.map((stat, index) => (
              <StatCard
                key={stat.label}
                stat={stat}
                index={index}
                s={s}
                voice={voice}
              />
            ))}
          </Animated.View>

          {/* ════ FILTERS ════ */}
          <Animated.View style={{
            marginBottom: s(18),
            opacity: filterAnim.fade,
            transform: [{ translateY: filterAnim.translateY }],
          }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: s(20),
                gap: s(10),
              }}
            >
              {FILTER_OPTIONS.map(opt => (
                <FilterChip
                  key={opt.key}
                  opt={opt}
                  active={filter === opt.key}
                  count={counts[opt.key as keyof typeof counts]}
                  onPress={() => changeFilter(opt.key)}
                  s={s}
                />
              ))}
            </ScrollView>
          </Animated.View>
        </View>

        {/* ════ LISTA ════ */}
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={({ item, index }) => (
            <AppointmentCard
              item={item}
              index={index}
              s={s}
              openEdit={openEdit}
              deleteApt={deleteApt}
            />
          )}
          contentContainerStyle={{
            paddingHorizontal: s(20),
            paddingBottom: insets.bottom + s(100),
            ...(isTablet
              ? { maxWidth: 960, alignSelf: 'center', width: '100%' }
              : {}),
          }}
          showsVerticalScrollIndicator={false}

          // ── Empty state ──
          ListEmptyComponent={
            <View style={{
              alignItems: 'center',
              marginTop: s(80),
              paddingHorizontal: s(40),
            }}>
              <GlassCard
                style={{
                  width: s(100),
                  height: s(100),
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: s(24),
                }}
                borderColor={`${THEME.gold}12`}
                borderRadius={s(30)}
                intensity={12}
              >
                <Ionicons
                  name="calendar-outline"
                  size={s(44)}
                  color={`${THEME.gold}`}
                  style={{ opacity: 0.35 }}
                />
              </GlassCard>

              <Text style={{
                color: THEME.text,
                fontSize: s(18),
                fontWeight: '700',
                marginBottom: s(8),
                letterSpacing: 0.3,
              }} maxFontSizeMultiplier={1.3}>
                Sin citas aquí
              </Text>

              <Text style={{
                color: THEME.textSec,
                fontSize: s(13),
                textAlign: 'center',
                lineHeight: s(21),
                marginBottom: s(28),
              }}>
                No hay citas en esta categoría.{'\n'}
                ¡Crea una nueva ahora!
              </Text>

              <AnimatedTouchable onPress={openCreate} activeOpacity={0.8}>
                <LinearGradient
                  colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    paddingHorizontal: s(28),
                    paddingVertical: s(14),
                    borderRadius: s(14),
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(8),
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
                  <Ionicons
                    name="add-circle-outline"
                    size={s(18)}
                    color={THEME.dark}
                  />
                  <Text style={{
                    color: THEME.dark,
                    fontWeight: '700',
                    fontSize: s(15),
                    letterSpacing: 0.3,
                  }}>
                    Crear Cita
                  </Text>
                </LinearGradient>
              </AnimatedTouchable>
            </View>
          }
        />

        {/* ════ MODAL CREAR / EDITAR ════ */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
        >
          <View style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.80)',
            justifyContent: 'flex-end',
          }}>
            <View style={{
              backgroundColor: THEME.darkAlt,
              borderTopLeftRadius: s(30),
              borderTopRightRadius: s(30),
              maxHeight: '92%',
              borderWidth: 1,
              borderColor: `${THEME.gold}10`,
              borderBottomWidth: 0,
              ...Platform.select({
                ios: {
                  shadowColor: THEME.gold,
                  shadowOffset: { width: 0, height: -10 },
                  shadowOpacity: 0.2,
                  shadowRadius: 30,
                },
                android: { elevation: 20 },
              }),
            }}>

              {/* Gradiente header del modal */}
              <LinearGradient
                colors={[`${THEME.gold}06`, 'transparent']}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: s(100),
                  borderTopLeftRadius: s(30),
                  borderTopRightRadius: s(30),
                }}
              />

              {/* Handle */}
              <View style={{
                width: s(48),
                height: s(5),
                borderRadius: s(3),
                backgroundColor: THEME.textMuted,
                alignSelf: 'center',
                marginTop: s(14),
                marginBottom: s(18),
                opacity: 0.25,
              }} />

              {/* Header del modal */}
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: s(24),
                marginBottom: s(22),
              }}>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(12),
                }}>
                  <GlassCard
                    style={{
                      width: s(44),
                      height: s(44),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                    borderColor={`${THEME.gold}25`}
                    borderRadius={s(14)}
                    glowColor={THEME.gold}
                    intensity={15}
                  >
                    <Ionicons
                      name={
                        editing
                          ? 'create-outline'
                          : 'add-circle-outline'
                      }
                      size={s(22)}
                      color={THEME.gold}
                    />
                  </GlassCard>

                  <View>
                    <Text style={{
                      fontSize: s(22),
                      fontWeight: '800',
                      color: THEME.text,
                      letterSpacing: 0.5,
                    }} maxFontSizeMultiplier={1.3}>
                      {editing ? 'Editar Cita' : 'Nueva Cita'}
                    </Text>
                    <Text style={{
                      fontSize: s(12),
                      color: THEME.textSec,
                      marginTop: s(2),
                    }}>
                      {editing
                        ? 'Modifica los detalles'
                        : 'Completa los campos'}
                    </Text>
                  </View>
                </View>

                {/* Cerrar */}
                <AnimatedTouchable
                  onPress={() => {
                    haptic('light');
                    setModalVisible(false);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Cerrar formulario"
                >
                  <GlassCard
                    style={{
                      width: s(40),
                      height: s(40),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                    borderColor={THEME.glassBorder}
                    borderRadius={s(13)}
                    intensity={12}
                  >
                    <Ionicons
                      name="close"
                      size={s(18)}
                      color={THEME.text}
                    />
                  </GlassCard>
                </AnimatedTouchable>
              </View>

              {/* Formulario */}
              <ScrollView
                contentContainerStyle={{
                  paddingHorizontal: s(24),
                  paddingBottom: s(20),
                  gap: s(18),
                }}
                showsVerticalScrollIndicator={false}
              >
                {/* Servicio */}
                <FormFieldSelector
                  label="Servicio *"
                  accentColor={THEME.gold}
                  icon="cut-outline"
                  value={form.service}
                  placeholder="Seleccionar servicio"
                  onPress={() => {
                    haptic('light');
                    setShowServicePicker(true);
                  }}
                />

                {/* Barbero */}
                <FormFieldSelector
                  label="Barbero *"
                  accentColor={THEME.accent3}
                  icon="person-outline"
                  value={form.barber}
                  placeholder="Seleccionar barbero"
                  onPress={() => {
                    haptic('light');
                    setShowBarberPicker(true);
                  }}
                />

                {/* Fecha + Hora en fila */}
                <View style={{
                  flexDirection: 'row',
                  gap: s(12),
                }}>
                  <View style={{ flex: 1 }}>
                    <FormFieldSelector
                      label="Fecha *"
                      accentColor={THEME.accent2}
                      icon="calendar-outline"
                      value={form.date}
                      displayValue={
                        form.date ? displayDate(form.date) : ''
                      }
                      placeholder="Fecha"
                      onPress={() => {
                        haptic('light');
                        setShowDatePicker(true);
                      }}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <FormFieldSelector
                      label="Hora *"
                      accentColor={THEME.accent5}
                      icon="time-outline"
                      value={form.time}
                      placeholder="Hora"
                      onPress={() => {
                        haptic('light');
                        setShowTimePicker(true);
                      }}
                    />
                  </View>
                </View>

                {/* Notas */}
                <View>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(6),
                    marginBottom: s(10),
                  }}>
                    <View style={{
                      width: s(3),
                      height: s(14),
                      backgroundColor: THEME.textMuted,
                      borderRadius: s(2),
                      opacity: 0.4,
                    }} />
                    <Text style={{
                      fontSize: s(13),
                      fontWeight: '700',
                      color: THEME.textSec,
                      letterSpacing: 0.5,
                      textTransform: 'uppercase',
                    }}>
                      Notas{' '}
                      <Text style={{
                        color: THEME.textMuted,
                        fontSize: s(11),
                        fontWeight: '400',
                        textTransform: 'none',
                      }}>
                        (opcional)
                      </Text>
                    </Text>
                  </View>

                  <GlassCard
                    borderColor={
                      notesFocused
                        ? `${THEME.gold}30`
                        : THEME.glassBorder
                    }
                    borderRadius={s(16)}
                    glowColor={notesFocused ? THEME.gold : undefined}
                    intensity={notesFocused ? 20 : 12}
                  >
                    <TextInput
                      style={{
                        minHeight: s(100),
                        textAlignVertical: 'top',
                        paddingHorizontal: s(16),
                        paddingVertical: s(14),
                        fontSize: s(14),
                        color: THEME.text,
                      }}
                      placeholder="Notas adicionales..."
                      placeholderTextColor={`${THEME.textMuted}`}
                      value={form.notes}
                      onChangeText={v =>
                        setForm(p => ({ ...p, notes: v }))
                      }
                      onFocus={() => {
                        setNotesFocused(true);
                        haptic('light');
                        if (accessibleMode) {
                          setTimeout(() => {
                            Speech.speak(
                              'Campo de notas. Escribe información adicional.',
                              { language: 'es-MX', rate: 0.85 }
                            );
                          }, 400);
                        }
                      }}
                      onBlur={() => setNotesFocused(false)}
                      multiline
                      accessibilityLabel="Notas adicionales"
                      accessibilityHint="Opcional."
                      maxFontSizeMultiplier={1.4}
                    />
                  </GlassCard>
                </View>

                {/* Estado actual — solo en edición */}
                {editing && (
                  <GlassCard
                    style={{
                      alignItems: 'center',
                      padding: s(18),
                    }}
                    borderColor={`${STATUS_MAP[editing.status].color}15`}
                    borderRadius={s(16)}
                    glowColor={STATUS_MAP[editing.status].color}
                    intensity={14}
                  >
                    <Text style={{
                      fontSize: s(11),
                      color: THEME.textSec,
                      marginBottom: s(12),
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      fontWeight: '600',
                    }}>
                      Estado actual
                    </Text>

                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(8),
                      backgroundColor: `${STATUS_MAP[editing.status].color}12`,
                      paddingHorizontal: s(20),
                      paddingVertical: s(10),
                      borderRadius: s(24),
                      borderWidth: 1,
                      borderColor: `${STATUS_MAP[editing.status].color}25`,
                    }}>
                      <Ionicons
                        name={STATUS_MAP[editing.status].icon as any}
                        size={s(18)}
                        color={STATUS_MAP[editing.status].color}
                      />
                      <Text style={{
                        fontSize: s(14),
                        fontWeight: '700',
                        color: STATUS_MAP[editing.status].color,
                        letterSpacing: 0.3,
                      }}>
                        {STATUS_MAP[editing.status].label}
                      </Text>
                    </View>

                    <Text style={{
                      fontSize: s(11),
                      color: THEME.textMuted,
                      marginTop: s(10),
                      textAlign: 'center',
                      lineHeight: s(16),
                    }}>
                      El barbero determina el estado del servicio
                    </Text>
                  </GlassCard>
                )}

                {/* Info — solo en creación */}
                {!editing && (
                  <GlassCard
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: s(16),
                      gap: s(12),
                    }}
                    borderColor={`${THEME.gold}12`}
                    borderRadius={s(16)}
                    intensity={12}
                  >
                    <View style={{
                      width: s(36),
                      height: s(36),
                      borderRadius: s(11),
                      backgroundColor: `${THEME.gold}10`,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                      <Ionicons
                        name="information-circle-outline"
                        size={s(20)}
                        color={THEME.gold}
                      />
                    </View>
                    <Text style={{
                      flex: 1,
                      fontSize: s(12),
                      color: THEME.textSec,
                      lineHeight: s(18),
                    }} maxFontSizeMultiplier={1.3}>
                      Tu cita se creará como pendiente. El barbero
                      confirmará el servicio.
                    </Text>
                  </GlassCard>
                )}
              </ScrollView>

              {/* Botón guardar */}
              <View style={{
                paddingHorizontal: s(24),
                paddingVertical: s(16),
                paddingBottom: s(28),
                borderTopWidth: 1,
                borderTopColor: THEME.glassBorder,
              }}>
                <AnimatedTouchable
                  onPress={save}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel={
                    editing ? 'Guardar cambios' : 'Agendar cita'
                  }
                >
                  <LinearGradient
                    colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      borderRadius: s(16),
                      paddingVertical: s(17),
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: s(10),
                      ...Platform.select({
                        ios: {
                          shadowColor: THEME.gold,
                          shadowOffset: { width: 0, height: 8 },
                          shadowOpacity: 0.45,
                          shadowRadius: 20,
                        },
                        android: { elevation: 10 },
                      }),
                    }}
                  >
                    <Ionicons
                      name={
                        editing ? 'save-outline' : 'calendar-outline'
                      }
                      size={s(20)}
                      color={THEME.dark}
                    />
                    <Text style={{
                      fontSize: s(16),
                      fontWeight: '800',
                      color: THEME.dark,
                      letterSpacing: 1,
                    }}>
                      {editing ? 'GUARDAR CAMBIOS' : 'AGENDAR CITA'}
                    </Text>
                  </LinearGradient>
                </AnimatedTouchable>
              </View>
            </View>
          </View>
        </Modal>

        {/* ════ PICKERS ════ */}
        <OptionPicker
          visible={showBarberPicker}
          onClose={() => setShowBarberPicker(false)}
          title="Seleccionar Barbero"
          options={BARBER_OPTIONS}
          selectedValue={form.barber}
          onSelect={name => setForm(p => ({ ...p, barber: name }))}
          voice={voice}
          s={s}
        />

        <OptionPicker
          visible={showServicePicker}
          onClose={() => setShowServicePicker(false)}
          title="Seleccionar Servicio"
          options={SERVICE_OPTIONS}
          selectedValue={form.service}
          onSelect={name => setForm(p => ({ ...p, service: name }))}
          voice={voice}
          s={s}
        />

        {(showDatePicker || showTimePicker) && (
          <DateTimePicker
            value={selectedDate}
            mode={showDatePicker ? 'date' : 'time'}
            is24Hour
            onChange={(event, date) => {
              setShowDatePicker(false);
              setShowTimePicker(false);
              if (date) {
                setSelectedDate(date);
                if (showDatePicker) {
                  setForm(p => ({
                    ...p,
                    date: formatDate(date),
                  }));
                } else {
                  setForm(p => ({
                    ...p,
                    time: formatTime(date),
                  }));
                }
              }
            }}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
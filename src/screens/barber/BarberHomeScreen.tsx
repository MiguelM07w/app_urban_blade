import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Platform,
  Alert,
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
  Circle,
  Line,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import { useAuth } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';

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
  blue: '#2196F3',
};

type Period = 'hoy' | 'semana' | 'mes';

const STATUS_MAP: Record<string, { label: string; color: string; icon: string }> = {
  confirmed: { label: 'Confirmada', color: '#4CAF50', icon: 'checkmark-circle' },
  pending: { label: 'Pendiente', color: '#FF9800', icon: 'time-outline' },
  completed: { label: 'Completada', color: '#2196F3', icon: 'checkmark-done-circle' },
  cancelled: { label: 'Cancelada', color: '#E53935', icon: 'close-circle' },
};

const SERVICE_ICONS: Record<string, string> = {
  'Corte Clásico': 'cut-outline',
  'Barba Premium': 'man-outline',
  'Fade & Blend': 'color-wand-outline',
  'Afeitado Ritual': 'sparkles-outline',
};

const INITIAL_APTS = [
  { id: '1', client: 'Juan Pérez', service: 'Corte Clásico', date: 'Hoy', time: '10:00', status: 'confirmed' },
  { id: '2', client: 'Carlos Ruiz', service: 'Fade & Blend', date: 'Hoy', time: '12:30', status: 'pending' },
  { id: '3', client: 'Luis Torres', service: 'Barba Premium', date: 'Hoy', time: '15:00', status: 'pending' },
  { id: '4', client: 'Pedro López', service: 'Corte Clásico', date: 'Mañana', time: '11:00', status: 'pending' },
  { id: '5', client: 'Andrés Díaz', service: 'Afeitado Ritual', date: 'Jueves', time: '14:00', status: 'confirmed' },
  { id: '6', client: 'Mario García', service: 'Fade & Blend', date: 'Viernes', time: '16:00', status: 'pending' },
];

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

const usePulse = () => {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 1300, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1300, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return pulse;
};

// ═══════════════════════════════════════════════════════════
// PARTICLE NETWORK — Nodos individuales animados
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

const PARTICLE_COLORS = [THEME.gold, THEME.accent1, THEME.accent3, THEME.accent5, THEME.accent2, THEME.accent4];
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

const ParticleNetwork = React.memo(({ width: w, height: h }: { width: number; height: number }) => {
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
});

// ═══════════════════════════════════════════════════════════
// GLASS CARD
// ═══════════════════════════════════════════════════════════
const GlassCard = ({
  children, style, intensity = 22, borderColor, borderRadius: br = 20, glowColor, opaque = false,
}: any) => {
  const isIOS = Platform.OS === 'ios';
  const bgColor = opaque ? THEME.glassOpaque : THEME.glass;
  const containerStyle = [{
    borderRadius: br, overflow: 'hidden' as const, borderWidth: 1,
    borderColor: borderColor || THEME.glassBorder, backgroundColor: 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: glowColor || '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: glowColor ? 0.2 : 0.12, shadowRadius: 20,
      },
      android: { elevation: 6 },
    }),
  }, style];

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
        colors={opaque
          ? ['rgba(12,17,23,0.85)', 'rgba(12,17,23,0.75)', 'rgba(12,17,23,0.68)']
          : ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};

const AnimatedTouchable = ({
  onPress, style, children, disabled, activeOpacity = 0.88, ...rest
}: any) => {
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

// ═══════════════════════════════════════════════════════════
// SCREEN
// ═══════════════════════════════════════════════════════════
export default function BarberHomeScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { width, height, isTablet, scale } = useResponsive();
  const { hc, accessibleMode } = useAccessible();

  const s = (b: number) => scale(accessibleMode ? b * 1.3 : b);
  const [period, setPeriod] = useState<Period>('hoy');
  const [appointments, setAppointments] = useState(INITIAL_APTS);

  const headerAnim = useAnimatedEntry(0);
  const tabsAnim = useAnimatedEntry(100);
  const statsAnim = useAnimatedEntry(200);
  const listAnim = useAnimatedEntry(300);
  const pulse = usePulse();

  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const haptic = (t: 'light' | 'medium' | 'success' | 'error') => {
    if (!accessibleMode) return;
    try {
      if (t === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (t === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (t === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (t === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {}
  };

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };

  // ── FILTROS (idénticos al original) ──
  const filtered = appointments.filter(a => {
    if (period === 'hoy') return a.date === 'Hoy';
    if (period === 'semana') return ['Hoy', 'Mañana', 'Jueves', 'Viernes'].includes(a.date);
    return true;
  });

  const confirmed = filtered.filter(a => a.status === 'confirmed').length;
  const pending = filtered.filter(a => a.status === 'pending').length;
  const completed = filtered.filter(a => a.status === 'completed').length;

  // ── CHANGE STATUS (idéntico al original) ──
  const changeStatus = (id: string, newStatus: string, client: string) => {
    const meta = STATUS_MAP[newStatus];
    Alert.alert(
      `Cambiar a ${meta.label}`,
      `¿Marcar la cita de ${client} como ${meta.label.toLowerCase()}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            haptic('success');
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
            speak(`Cita de ${client} marcada como ${meta.label}`);
          },
        },
      ]
    );
  };

  const periodLabel =
    period === 'hoy' ? 'Citas de Hoy'
    : period === 'semana' ? 'Citas de la Semana'
    : 'Citas del Mes';

  // ── Handler directo para tabs ──
  const handlePeriodChange = useCallback((newPeriod: Period) => {
    haptic('light');
    setPeriod(newPeriod);
  }, [accessibleMode]);

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.12, 0.38, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <ParticleNetwork width={width} height={height} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      {/* ── HEADER ── */}
      <Animated.View
        style={{
          paddingTop: insets.top + s(14), paddingHorizontal: s(20), paddingBottom: s(10),
          opacity: headerAnim.fade, transform: [{ translateY: headerAnim.translateY }],
          ...maxContent,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(14) }}>
          <View style={{
            width: s(50), height: s(50), borderRadius: s(16),
            backgroundColor: `${THEME.gold}18`, borderWidth: 1.5, borderColor: `${THEME.gold}35`,
            alignItems: 'center', justifyContent: 'center',
            ...Platform.select({
              ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10 },
              android: { elevation: 6 },
            }),
          }}>
            <Ionicons name="cut" size={s(22)} color={THEME.gold} />
          </View>

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: s(20), fontWeight: '800', color: THEME.text, letterSpacing: 0.3 }}
              numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {user?.name || 'Barbero'}
            </Text>
            <Text style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }} maxFontSizeMultiplier={1.2}>
              Panel de barbero
            </Text>
          </View>

          {pending > 0 && (
            <GlassCard
              style={{ paddingHorizontal: s(12), paddingVertical: s(8), flexDirection: 'row', alignItems: 'center', gap: s(6) }}
              borderColor={`${THEME.warning}30`} borderRadius={s(12)} intensity={22} opaque
            >
              <Animated.View style={{
                transform: [{ scale: pulse }], width: s(8), height: s(8),
                borderRadius: s(4), backgroundColor: THEME.warning,
              }} />
              <Text style={{ fontSize: s(11), fontWeight: '800', color: THEME.warning, letterSpacing: 0.3 }}
                maxFontSizeMultiplier={1.1}>
                {pending} PEND.
              </Text>
            </GlassCard>
          )}
        </View>
      </Animated.View>

      {/* ── PERIOD TABS — TouchableOpacity directo ── */}
      <Animated.View
        style={{
          paddingHorizontal: s(20), marginBottom: s(14),
          opacity: tabsAnim.fade, transform: [{ translateY: tabsAnim.translateY }],
          ...maxContent,
        }}
      >
        <GlassCard
          style={{ flexDirection: 'row', padding: s(4) }}
          borderColor={`${THEME.gold}14`} borderRadius={s(16)} intensity={22} opaque
        >
          {([['hoy', 'Hoy'], ['semana', 'Semana'], ['mes', 'Mes']] as [Period, string][]).map(([k, l]) => {
            const active = period === k;
            return (
              <TouchableOpacity
                key={k}
                onPress={() => handlePeriodChange(k)}
                activeOpacity={0.75}
                style={{ flex: 1 }}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
              >
                {active ? (
                  <LinearGradient
                    colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={{ paddingVertical: s(10), borderRadius: s(12), alignItems: 'center' }}
                  >
                    <Text style={{ fontWeight: '800', fontSize: s(13), color: THEME.dark, letterSpacing: 0.4 }}
                      maxFontSizeMultiplier={1.2}>
                      {l}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View style={{ paddingVertical: s(10), borderRadius: s(12), alignItems: 'center' }}>
                    <Text style={{ fontWeight: '700', fontSize: s(13), color: THEME.textMuted, letterSpacing: 0.3 }}
                      maxFontSizeMultiplier={1.2}>
                      {l}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </GlassCard>
      </Animated.View>

      {/* ── STATS ── */}
      <Animated.View
        style={{
          paddingHorizontal: s(20), marginBottom: s(16),
          opacity: statsAnim.fade, transform: [{ translateY: statsAnim.translateY }],
          ...maxContent,
        }}
      >
        <View style={{ flexDirection: 'row', gap: s(10) }}>
          {[
            { n: filtered.length, l: 'Total', c: THEME.gold, icon: 'calendar' },
            { n: confirmed, l: 'Confirmadas', c: '#4CAF50', icon: 'checkmark-circle' },
            { n: completed, l: 'Completadas', c: '#2196F3', icon: 'checkmark-done-circle' },
          ].map(st => (
            <GlassCard
              key={st.l}
              style={{ flex: 1, padding: s(14), alignItems: 'center' }}
              borderColor={`${st.c}20`} borderRadius={s(16)} intensity={22} opaque glowColor={st.c}
            >
              <View style={{
                width: s(36), height: s(36), borderRadius: s(11),
                backgroundColor: `${st.c}14`, borderWidth: 1, borderColor: `${st.c}30`,
                alignItems: 'center', justifyContent: 'center', marginBottom: s(8),
              }}>
                <Ionicons name={st.icon as any} size={s(16)} color={st.c} />
              </View>
              <Text style={{ fontWeight: '900', color: THEME.text, fontSize: s(22), letterSpacing: 0.3 }}
                maxFontSizeMultiplier={1.2}>
                {st.n}
              </Text>
              <Text style={{
                color: THEME.textMuted, fontSize: s(10), fontWeight: '700',
                letterSpacing: 0.3, textTransform: 'uppercase', marginTop: s(4),
              }} maxFontSizeMultiplier={1.1}>
                {st.l}
              </Text>
            </GlassCard>
          ))}
        </View>
      </Animated.View>

      {/* ── LIST ── */}
      <Animated.View style={{ flex: 1, opacity: listAnim.fade, transform: [{ translateY: listAnim.translateY }] }}>
        <FlatList
          data={filtered}
          keyExtractor={i => i.id}
          contentContainerStyle={{ paddingHorizontal: s(20), paddingBottom: insets.bottom + s(100), ...maxContent }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(14) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.gold, borderRadius: s(2) }} />
              <Ionicons name="list-outline" size={s(15)} color={THEME.gold} />
              <Text style={{
                fontSize: s(14), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase', flex: 1,
              }} maxFontSizeMultiplier={1.2}>
                {periodLabel}
              </Text>
              <GlassCard
                style={{ paddingHorizontal: s(10), paddingVertical: s(5) }}
                borderColor={`${THEME.gold}20`} borderRadius={s(10)} intensity={18} opaque
              >
                <Text style={{ color: THEME.gold, fontSize: s(11), fontWeight: '800' }} maxFontSizeMultiplier={1.1}>
                  {filtered.length}
                </Text>
              </GlassCard>
            </View>
          }
          ListEmptyComponent={
            <GlassCard
              style={{ padding: s(32), alignItems: 'center', marginTop: s(20) }}
              borderColor={`${THEME.gold}14`} borderRadius={s(20)} intensity={22} opaque
            >
              <View style={{
                width: s(60), height: s(60), borderRadius: s(20),
                backgroundColor: `${THEME.gold}12`, alignItems: 'center', justifyContent: 'center', marginBottom: s(14),
              }}>
                <Ionicons name="calendar-outline" size={s(28)} color={THEME.textMuted} />
              </View>
              <Text style={{ color: THEME.textSec, fontSize: s(14), fontWeight: '600' }} maxFontSizeMultiplier={1.2}>
                Sin citas para este período
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => {
            const meta = STATUS_MAP[item.status];
            const isActive = item.status === 'pending' || item.status === 'confirmed';
            const serviceIcon = SERVICE_ICONS[item.service] ?? 'cut-outline';

            return (
              <View style={{ marginBottom: s(10) }}>
                <GlassCard
                  style={{ overflow: 'hidden' }}
                  borderColor={`${meta.color}18`} borderRadius={s(18)} intensity={22} opaque
                  glowColor={isActive ? meta.color : undefined}
                >
                  {/* Accent bar */}
                  <View style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0, width: s(4),
                    backgroundColor: meta.color, borderTopLeftRadius: s(18), borderBottomLeftRadius: s(18),
                  }} />

                  <View style={{ padding: s(14), paddingLeft: s(18) }}>
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}
                      accessibilityLabel={`${item.service}, cliente ${item.client}, ${item.date} ${item.time}, ${meta.label}`}
                    >
                      <View style={{
                        width: s(46), height: s(46), borderRadius: s(14),
                        backgroundColor: `${THEME.gold}14`, borderWidth: 1, borderColor: `${THEME.gold}28`,
                        alignItems: 'center', justifyContent: 'center',
                        ...Platform.select({
                          ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 8 },
                          android: { elevation: 3 },
                        }),
                      }}>
                        <Ionicons name={serviceIcon as any} size={s(20)} color={THEME.gold} />
                      </View>

                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontWeight: '700', color: THEME.text, fontSize: s(14), letterSpacing: 0.2 }}
                          maxFontSizeMultiplier={1.3}>
                          {item.service}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(5), marginTop: s(3) }}>
                          <Ionicons name="person-outline" size={s(11)} color={THEME.textSec} />
                          <Text style={{ color: THEME.textSec, fontSize: s(12) }} maxFontSizeMultiplier={1.2}>
                            {item.client}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(5), marginTop: s(2) }}>
                          <Ionicons name="time-outline" size={s(11)} color={THEME.textMuted} />
                          <Text style={{ color: THEME.textMuted, fontSize: s(11) }} maxFontSizeMultiplier={1.2}>
                            {item.date} · {item.time}
                          </Text>
                        </View>
                      </View>

                      <View style={{
                        flexDirection: 'row', alignItems: 'center', gap: s(5),
                        paddingHorizontal: s(10), paddingVertical: s(6), borderRadius: s(10),
                        backgroundColor: `${meta.color}14`, borderWidth: 1, borderColor: `${meta.color}30`,
                      }}>
                        <Ionicons name={meta.icon as any} size={s(12)} color={meta.color} />
                        <Text style={{ color: meta.color, fontSize: s(10), fontWeight: '800', letterSpacing: 0.3 }}
                          maxFontSizeMultiplier={1.1}>
                          {meta.label}
                        </Text>
                      </View>
                    </View>

                    {/* ── Action buttons (lógica EXACTA del original) ── */}
                    {isActive && (
                      <View style={{
                        flexDirection: 'row', gap: s(8), marginTop: s(12),
                        paddingTop: s(12), borderTopWidth: 1, borderTopColor: THEME.glassBorder,
                      }}>
                        {item.status === 'pending' && (
                          <TouchableOpacity
                            style={{ flex: 1 }}
                            onPress={() => changeStatus(item.id, 'confirmed', item.client)}
                            activeOpacity={0.75}
                            accessibilityLabel={`Confirmar cita de ${item.client}`}
                          >
                            <LinearGradient
                              colors={['rgba(76,175,80,0.15)', 'rgba(76,175,80,0.08)']}
                              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                              style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                                gap: s(6), paddingVertical: s(10), borderRadius: s(12),
                                borderWidth: 1, borderColor: 'rgba(76,175,80,0.3)',
                              }}
                            >
                              <Ionicons name="checkmark-circle-outline" size={s(14)} color="#4CAF50" />
                              <Text style={{ color: '#4CAF50', fontWeight: '700', fontSize: s(12), letterSpacing: 0.3 }}
                                maxFontSizeMultiplier={1.2}>
                                Confirmar
                              </Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        )}

                        {item.status === 'confirmed' && (
                          <TouchableOpacity
                            style={{ flex: 1 }}
                            onPress={() => changeStatus(item.id, 'completed', item.client)}
                            activeOpacity={0.75}
                            accessibilityLabel={`Marcar como completada la cita de ${item.client}`}
                          >
                            <LinearGradient
                              colors={['rgba(33,150,243,0.15)', 'rgba(33,150,243,0.08)']}
                              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                              style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                                gap: s(6), paddingVertical: s(10), borderRadius: s(12),
                                borderWidth: 1, borderColor: 'rgba(33,150,243,0.3)',
                              }}
                            >
                              <Ionicons name="checkmark-done-outline" size={s(14)} color="#2196F3" />
                              <Text style={{ color: '#2196F3', fontWeight: '700', fontSize: s(12), letterSpacing: 0.3 }}
                                maxFontSizeMultiplier={1.2}>
                                Completar
                              </Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          style={{ flex: 1 }}
                          onPress={() => changeStatus(item.id, 'cancelled', item.client)}
                          activeOpacity={0.75}
                          accessibilityLabel={`Cancelar cita de ${item.client}`}
                        >
                          <LinearGradient
                            colors={['rgba(229,57,53,0.15)', 'rgba(229,57,53,0.08)']}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={{
                              flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                              gap: s(6), paddingVertical: s(10), borderRadius: s(12),
                              borderWidth: 1, borderColor: 'rgba(229,57,53,0.3)',
                            }}
                          >
                            <Ionicons name="close-circle-outline" size={s(14)} color="#E53935" />
                            <Text style={{ color: '#E53935', fontWeight: '700', fontSize: s(12), letterSpacing: 0.3 }}
                              maxFontSizeMultiplier={1.2}>
                              Cancelar
                            </Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </GlassCard>
              </View>
            );
          }}
        />
      </Animated.View>
    </View>
  );
}
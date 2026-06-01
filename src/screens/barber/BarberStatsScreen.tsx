import React, { useMemo, useState, useRef, useEffect } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';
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
  blue: '#2196F3',
};

type Period = 'dia' | 'semana' | 'mes';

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
// SCREEN
// ═══════════════════════════════════════════════════════════
export default function BarberStatsScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { width, height, isTablet, scale } = useResponsive();
  const { hc, accessibleMode } = useAccessible();

  const s = (b: number) => scale(accessibleMode ? b * 1.3 : b);
  const [period, setPeriod] = useState<Period>('semana');

  const headerAnim = useAnimatedEntry(0);
  const tabsAnim = useAnimatedEntry(100);
  const statsAnim = useAnimatedEntry(200);
  const chartsAnim = useAnimatedEntry(300);

  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  // Ancho del chart adaptado
  const chartW = isTablet ? (width - 120) / 2 : width - 88;

  // Config de chart adaptada al tema oscuro
  const chartCfg = (color: string) => ({
    backgroundGradientFrom: THEME.surface,
    backgroundGradientTo: THEME.darkAlt,
    backgroundGradientFromOpacity: 0,
    backgroundGradientToOpacity: 0,
    color: (op = 1) => {
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r},${g},${b},${op})`;
    },
    labelColor: () => THEME.textMuted,
    decimalPlaces: 0,
    propsForDots: { r: '4', strokeWidth: '2', stroke: color },
    propsForBackgroundLines: {
      stroke: THEME.glassBorder,
      strokeDasharray: '4',
    },
  });

  // ── DATA (lógica original intacta) ──
  const STATS = [
    {
      icon: 'calendar-outline',
      label: 'Citas Hoy',
      value: '12',
      color: THEME.gold,
      bg: `${THEME.gold}18`,
    },
    {
      icon: 'calendar',
      label: 'Semana',
      value: '45',
      color: THEME.accent3,
      bg: `${THEME.accent3}18`,
    },
    {
      icon: 'trending-up-outline',
      label: 'Ingresos',
      value: '$2.8k',
      color: THEME.accent5,
      bg: `${THEME.accent5}18`,
    },
    {
      icon: 'star-outline',
      label: 'Calificación',
      value: '4.9',
      color: THEME.accent2,
      bg: `${THEME.accent2}18`,
    },
  ];

  const LINE = {
    labels:
      period === 'dia'
        ? ['8am', '10am', '12pm', '2pm', '4pm', '6pm']
        : period === 'semana'
        ? ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
        : ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    datasets: [
      {
        data:
          period === 'dia'
            ? [2, 5, 8, 6, 10, 4]
            : period === 'semana'
            ? [8, 12, 10, 14, 18, 8]
            : [38, 45, 42, 50],
      },
    ],
  };

  const BAR = {
    labels: ['Corte', 'Fade', 'Barba', 'Afeitado'],
    datasets: [
      {
        data:
          period === 'dia'
            ? [5, 3, 2, 2]
            : period === 'semana'
            ? [18, 12, 8, 7]
            : [65, 48, 32, 28],
      },
    ],
  };

  const TOP_SERVICES = [
    { name: 'Corte Clásico', pct: 34, color: THEME.gold },
    { name: 'Fade & Blend', pct: 27, color: THEME.accent3 },
    { name: 'Barba Premium', pct: 21, color: THEME.accent5 },
    { name: 'Afeitado Ritual', pct: 18, color: THEME.accent4 },
  ];

  const periodLabel =
    period === 'dia' ? 'Hora' : period === 'semana' ? 'Día' : 'Semana';

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      {/* Fondo degradado */}
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.12, 0.38, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Red de partículas */}
      <ParticleNetwork width={width} height={height} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: s(20),
          paddingTop: insets.top + s(14),
          paddingBottom: insets.bottom + s(100),
          ...maxContent,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HEADER ── */}
        <Animated.View
          style={{
            opacity: headerAnim.fade,
            transform: [{ translateY: headerAnim.translateY }],
            flexDirection: 'row',
            alignItems: 'center',
            gap: s(12),
            marginBottom: s(20),
          }}
        >
          {/* Ícono decorativo */}
          <View
            style={{
              width: s(50),
              height: s(50),
              borderRadius: s(16),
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
            <Ionicons name="bar-chart-outline" size={s(22)} color={THEME.gold} />
          </View>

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
              Mi Rendimiento
            </Text>
            <Text
              style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }}
              maxFontSizeMultiplier={1.2}
            >
              Estadísticas de tu barbería
            </Text>
          </View>
        </Animated.View>

        {/* ── PERIOD TABS ── */}
        <Animated.View
          style={{
            opacity: tabsAnim.fade,
            transform: [{ translateY: tabsAnim.translateY }],
            marginBottom: s(20),
          }}
        >
          <GlassCard
            style={{ flexDirection: 'row', padding: s(4) }}
            borderColor={`${THEME.gold}14`}
            borderRadius={s(16)}
            intensity={22}
            opaque
          >
            {(
              [
                ['dia', 'Día'],
                ['semana', 'Semana'],
                ['mes', 'Mes'],
              ] as [Period, string][]
            ).map(([k, l]) => {
              const active = period === k;
              return (
                <TouchableOpacity
                  key={k}
                  onPress={() => setPeriod(k)}
                  activeOpacity={0.75}
                  style={{ flex: 1 }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                >
                  {active ? (
                    <LinearGradient
                      colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        paddingVertical: s(10),
                        borderRadius: s(12),
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: '800',
                          fontSize: s(13),
                          color: THEME.dark,
                          letterSpacing: 0.4,
                        }}
                        maxFontSizeMultiplier={1.2}
                      >
                        {l}
                      </Text>
                    </LinearGradient>
                  ) : (
                    <View
                      style={{
                        paddingVertical: s(10),
                        borderRadius: s(12),
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: '700',
                          fontSize: s(13),
                          color: THEME.textMuted,
                          letterSpacing: 0.3,
                        }}
                        maxFontSizeMultiplier={1.2}
                      >
                        {l}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </GlassCard>
        </Animated.View>

        {/* ── STATS GRID ── */}
        <Animated.View
          style={{
            opacity: statsAnim.fade,
            transform: [{ translateY: statsAnim.translateY }],
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: s(10),
            marginBottom: s(20),
          }}
        >
          {STATS.map((st, i) => (
            <GlassCard
              key={i}
              style={{
                flexGrow: 1,
                minWidth: s(100),
                padding: s(16),
              }}
              borderColor={`${st.color}20`}
              borderRadius={s(16)}
              intensity={22}
              opaque
              glowColor={st.color}
            >
              {/* Ícono */}
              <View
                style={{
                  width: s(38),
                  height: s(38),
                  borderRadius: s(12),
                  backgroundColor: st.bg,
                  borderWidth: 1,
                  borderColor: `${st.color}30`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: s(10),
                }}
              >
                <Ionicons name={st.icon as any} size={s(17)} color={st.color} />
              </View>

              <Text
                style={{
                  fontWeight: '900',
                  color: THEME.text,
                  fontSize: s(22),
                  letterSpacing: 0.3,
                }}
                maxFontSizeMultiplier={1.2}
              >
                {st.value}
              </Text>
              <Text
                style={{
                  color: THEME.textMuted,
                  fontSize: s(10),
                  fontWeight: '700',
                  letterSpacing: 0.3,
                  textTransform: 'uppercase',
                  marginTop: s(4),
                }}
                maxFontSizeMultiplier={1.1}
              >
                {st.label}
              </Text>
            </GlassCard>
          ))}
        </Animated.View>

        {/* ── CHARTS ── */}
        <Animated.View
          style={{
            opacity: chartsAnim.fade,
            transform: [{ translateY: chartsAnim.translateY }],
            gap: s(14),
          }}
        >
          {/* Line Chart */}
          <GlassCard
            style={{ padding: s(20) }}
            borderColor={`${THEME.gold}18`}
            borderRadius={s(20)}
            intensity={22}
            opaque
          >
            {/* Cabecera de la card */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(16),
              }}
            >
              <View
                style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.gold,
                  borderRadius: s(2),
                }}
              />
              <Ionicons name="trending-up-outline" size={s(15)} color={THEME.gold} />
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: s(14),
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                  flex: 1,
                }}
                maxFontSizeMultiplier={1.2}
              >
                Citas por {periodLabel}
              </Text>
            </View>

            <View
              style={{
                alignItems: 'center',
                overflow: 'hidden',
                borderRadius: s(12),
              }}
            >
              <LineChart
                data={LINE}
                width={chartW}
                height={200}
                chartConfig={chartCfg(THEME.gold)}
                bezier
                style={{ borderRadius: s(12) }}
              />
            </View>
          </GlassCard>

          {/* Bar Chart */}
          <GlassCard
            style={{ padding: s(20) }}
            borderColor={`${THEME.accent5}18`}
            borderRadius={s(20)}
            intensity={22}
            opaque
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(16),
              }}
            >
              <View
                style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.accent5,
                  borderRadius: s(2),
                }}
              />
              <Ionicons name="bar-chart-outline" size={s(15)} color={THEME.accent5} />
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: s(14),
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                  flex: 1,
                }}
                maxFontSizeMultiplier={1.2}
              >
                Citas por Servicio
              </Text>
            </View>

            <View
              style={{
                alignItems: 'center',
                overflow: 'hidden',
                borderRadius: s(12),
              }}
            >
              <BarChart
                data={BAR}
                width={chartW}
                height={200}
                chartConfig={chartCfg(THEME.accent5)}
                style={{ borderRadius: s(12) }}
              />
            </View>
          </GlassCard>

          {/* Top Services */}
          <GlassCard
            style={{ padding: s(20) }}
            borderColor={`${THEME.accent3}18`}
            borderRadius={s(20)}
            intensity={22}
            opaque
          >
            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(8),
                marginBottom: s(16),
              }}
            >
              <View
                style={{
                  width: s(4),
                  height: s(18),
                  backgroundColor: THEME.accent3,
                  borderRadius: s(2),
                }}
              />
              <Ionicons name="podium-outline" size={s(15)} color={THEME.accent3} />
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: s(14),
                  color: THEME.textSec,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                  flex: 1,
                }}
                maxFontSizeMultiplier={1.2}
              >
                Servicio más popular
              </Text>
            </View>

            {TOP_SERVICES.map((ts, index) => (
              <View
                key={ts.name}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(12),
                  paddingVertical: s(12),
                  borderBottomWidth: index < TOP_SERVICES.length - 1 ? 1 : 0,
                  borderBottomColor: THEME.glassBorder,
                }}
              >
                {/* Número de ranking */}
                <View
                  style={{
                    width: s(28),
                    height: s(28),
                    borderRadius: s(8),
                    backgroundColor: `${ts.color}14`,
                    borderWidth: 1,
                    borderColor: `${ts.color}30`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: s(11),
                      fontWeight: '800',
                      color: ts.color,
                    }}
                  >
                    {index + 1}
                  </Text>
                </View>

                {/* Nombre + barra */}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontWeight: '700',
                      color: THEME.text,
                      fontSize: s(13),
                      letterSpacing: 0.2,
                      marginBottom: s(6),
                    }}
                    maxFontSizeMultiplier={1.2}
                  >
                    {ts.name}
                  </Text>

                  {/* Track de la barra */}
                  <View
                    style={{
                      height: s(6),
                      backgroundColor: `${ts.color}14`,
                      borderRadius: s(3),
                    }}
                  >
                    <LinearGradient
                      colors={[`${ts.color}CC`, `${ts.color}66`]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        height: '100%',
                        width: `${ts.pct}%`,
                        borderRadius: s(3),
                      }}
                    />
                  </View>
                </View>

                {/* Porcentaje */}
                <Text
                  style={{
                    color: ts.color,
                    fontSize: s(13),
                    fontWeight: '800',
                    letterSpacing: 0.3,
                    minWidth: s(38),
                    textAlign: 'right',
                  }}
                  maxFontSizeMultiplier={1.1}
                >
                  {ts.pct}%
                </Text>
              </View>
            ))}
          </GlassCard>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

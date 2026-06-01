import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Platform,
  ScrollView,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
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
import { useVoiceGuide } from '../../hooks/useVoiceGuide';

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

const ALL_SERVICES = [
  { id: '1', name: 'Corte Clásico', price: '$80', priceNum: 80, icon: 'cut-outline', accent: '#E8C547', duration: '30 min', tag: 'Popular', description: 'Corte tradicional con tijera y máquina, incluye lavado y peinado final.' },
  { id: '2', name: 'Barba Premium', price: '$60', priceNum: 60, icon: 'man-outline', accent: '#5CE1E6', duration: '20 min', tag: null, description: 'Perfilado profesional de barba con navaja, toalla caliente y bálsamo.' },
  { id: '3', name: 'Fade & Blend', price: '$120', priceNum: 120, icon: 'color-wand-outline', accent: '#FF7A5C', duration: '45 min', tag: 'Nuevo', description: 'Degradado perfecto con técnicas avanzadas de blending y diseño personalizado.' },
  { id: '4', name: 'Afeitado Ritual', price: '$90', priceNum: 90, icon: 'sparkles-outline', accent: '#A78BFA', duration: '40 min', tag: null, description: 'Afeitado clásico con navaja, espuma artesanal, masaje facial y aftershave premium.' },
  { id: '5', name: 'Corte + Barba', price: '$130', priceNum: 130, icon: 'cut-outline', accent: '#4CAF50', duration: '50 min', tag: 'Combo', description: 'Combo de corte clásico más perfilado de barba. Ahorra $10.' },
  { id: '6', name: 'Cejas & Perfilado', price: '$30', priceNum: 30, icon: 'eye-outline', accent: '#FF9800', duration: '10 min', tag: null, description: 'Perfilado de cejas con navaja y cera para un acabado limpio.' },
];

const CATEGORIES = ['Todos', 'Popular', 'Nuevo', 'Combo'];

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
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })
    ).start();
  }, []);
  return anim;
};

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
            <SvgLinearGradient id="servicesMesh1" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.03" />
              <Stop offset="0.5" stopColor={THEME.accent1} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.15} C${svgW * 0.15},${h * 0.05} ${svgW * 0.3},${h * 0.2} ${svgW * 0.45},${h * 0.1} S${svgW * 0.7},${h * 0.22} ${svgW * 0.85},${h * 0.12} S${svgW},${h * 0.18} ${svgW},${h * 0.15} L${svgW},${h * 0.42} L0,${h * 0.42} Z`}
            fill="url(#servicesMesh1)"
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
        <Svg width={320} height={320} viewBox="0 0 320 320">
          <Defs>
            <RadialGradient id="servicesGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.07" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="160" cy="160" r="160" fill="url(#servicesGlow)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute',
        top: h * 0.3,
        left: -40,
        transform: [{ translateX: tx1 }],
        opacity: 0.18,
      }}>
        <Svg width={svgW} height={180} viewBox={`0 0 ${svgW} 180`}>
          <Defs>
            <SvgLinearGradient id="servicesLine" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,50 Q${svgW * 0.2},25 ${svgW * 0.45},50 T${svgW * 0.9},50 T${svgW},50`}
            stroke="url(#servicesLine)"
            strokeWidth="1"
            fill="none"
          />
          <Path
            d={`M0,95 Q${svgW * 0.25},70 ${svgW * 0.5},95 T${svgW},95`}
            stroke="url(#servicesLine)"
            strokeWidth="0.7"
            fill="none"
            opacity="0.55"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

const GlowOrb = ({ size, top, left, right, bottom, color = THEME.gold, delay: d = 0 }: any) => {
  const glow = useRef(new Animated.Value(0.04)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 0.1, duration: 5000 + d, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.04, duration: 5000 + d, useNativeDriver: true }),
      ])
    ).start();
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

const AnimatedTouchable = ({ onPress, style, children, disabled, activeOpacity = 0.85, ...rest }: any) => {
  const sc = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={{ transform: [{ scale: sc }] }}>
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

const CategoryChip = ({
  label,
  active,
  onPress,
  count,
  s,
}: any) => (
  <AnimatedTouchable
    onPress={onPress}
    activeOpacity={0.8}
    accessibilityRole="tab"
    accessibilityState={{ selected: active }}
    accessibilityLabel={`Filtrar por ${label}`}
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
      borderRadius={s(16)}
      glowColor={active ? THEME.gold : undefined}
      intensity={active ? 20 : 12}
    >
      {active && (
        <View style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: `${THEME.gold}08`,
            borderRadius: s(16),
          },
        ]} />
      )}

      <Text style={{
        fontSize: s(13),
        fontWeight: active ? '700' : '600',
        color: active ? THEME.gold : THEME.textSec,
        letterSpacing: 0.2,
      }}>
        {label}
      </Text>

      <View style={{
        minWidth: s(22),
        height: s(22),
        borderRadius: s(7),
        backgroundColor: active ? `${THEME.gold}18` : `${THEME.gold}08`,
        alignItems: 'center',
        justifyContent: 'center',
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

const ServiceCard = ({
  item,
  index,
  isExpanded,
  onToggle,
  onReserve,
  s,
}: any) => {
  const anim = useAnimatedEntry(250 + index * 90);

  return (
    <Animated.View
      style={{
        opacity: anim.fade,
        transform: [{ translateY: anim.translateY }, { scale: anim.scale }],
        marginBottom: s(14),
      }}
    >
      <AnimatedTouchable
        onPress={onToggle}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${item.price}, ${item.duration}`}
        accessibilityHint="Toca para ver detalle del servicio"
      >
        <GlassCard
          style={{ overflow: 'hidden' }}
          borderColor={isExpanded ? `${item.accent}30` : `${item.accent}12`}
          borderRadius={s(22)}
          glowColor={isExpanded ? item.accent : undefined}
          intensity={16}
        >
          <LinearGradient
            colors={[`${item.accent}16`, 'transparent']}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: s(70),
            }}
          />

          <View
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: s(4),
              backgroundColor: item.accent,
            }}
          />

          <View style={{ padding: s(18), paddingLeft: s(22) }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              marginBottom: s(12),
            }}>
              <View style={{
                width: s(52),
                height: s(52),
                borderRadius: s(16),
                backgroundColor: `${item.accent}12`,
                borderWidth: 1,
                borderColor: `${item.accent}22`,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: s(14),
              }}>
                <Ionicons name={item.icon as any} size={s(24)} color={item.accent} />
              </View>

              <View style={{ flex: 1 }}>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: s(10),
                }}>
                  <Text
                    style={{
                      flex: 1,
                      fontSize: s(16),
                      fontWeight: '700',
                      color: THEME.text,
                      letterSpacing: 0.2,
                    }}
                    maxFontSizeMultiplier={1.3}
                  >
                    {item.name}
                  </Text>

                  <View style={{
                    width: s(30),
                    height: s(30),
                    borderRadius: s(10),
                    backgroundColor: `${item.accent}10`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={s(16)}
                      color={item.accent}
                    />
                  </View>
                </View>

                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(8),
                  marginTop: s(6),
                  flexWrap: 'wrap',
                }}>
                  {item.tag && (
                    <View style={{
                      backgroundColor: `${item.accent}18`,
                      borderRadius: s(10),
                      paddingHorizontal: s(9),
                      paddingVertical: s(4),
                      borderWidth: 1,
                      borderColor: `${item.accent}25`,
                    }}>
                      <Text style={{
                        fontSize: s(10),
                        fontWeight: '700',
                        color: item.accent,
                        letterSpacing: 0.5,
                        textTransform: 'uppercase',
                      }}>
                        {item.tag}
                      </Text>
                    </View>
                  )}

                  <View style={{
                    backgroundColor: `${THEME.gold}08`,
                    borderRadius: s(10),
                    paddingHorizontal: s(9),
                    paddingVertical: s(4),
                    borderWidth: 1,
                    borderColor: `${THEME.gold}12`,
                  }}>
                    <Text style={{
                      fontSize: s(10),
                      fontWeight: '700',
                      color: THEME.gold,
                      letterSpacing: 0.5,
                    }}>
                      Premium
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <Text
              style={{
                fontSize: s(13),
                color: THEME.textSec,
                lineHeight: s(20),
                marginBottom: s(14),
              }}
              maxFontSizeMultiplier={1.3}
            >
              {item.description}
            </Text>

            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: s(12),
              paddingHorizontal: s(12),
              borderRadius: s(14),
              backgroundColor: THEME.glass,
              borderWidth: 1,
              borderColor: THEME.glassBorder,
            }}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(14),
              }}>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(6),
                }}>
                  <View style={{
                    width: s(26),
                    height: s(26),
                    borderRadius: s(8),
                    backgroundColor: `${item.accent}10`,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                    <Ionicons name="time-outline" size={s(13)} color={item.accent} />
                  </View>
                  <Text style={{
                    fontSize: s(12),
                    color: THEME.textSec,
                    fontWeight: '500',
                  }}>
                    {item.duration}
                  </Text>
                </View>
              </View>

              <View style={{
                alignItems: 'flex-end',
                gap: s(10),
              }}>
                <Text style={{
                  fontSize: s(22),
                  fontWeight: '800',
                  color: THEME.gold,
                  letterSpacing: 0.4,
                }}>
                  {item.price}
                </Text>
              </View>
            </View>

            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: s(14),
              marginTop: s(12),
              borderTopWidth: 1,
              borderTopColor: THEME.glassBorder,
            }}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(6),
              }}>
                <Ionicons name="sparkles-outline" size={s(13)} color={THEME.textMuted} />
                <Text style={{
                  fontSize: s(12),
                  color: THEME.textMuted,
                }}>
                  Servicio profesional
                </Text>
              </View>

              <TouchableOpacity
                style={{
                  borderRadius: s(12),
                  overflow: 'hidden',
                }}
                onPress={(e: any) => {
                  e.stopPropagation?.();
                  onReserve();
                }}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Reservar ${item.name} por ${item.price}`}
                accessibilityHint="Toca para agendar este servicio"
              >
                <LinearGradient
                  colors={[item.accent, item.accent]}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(6),
                    paddingHorizontal: s(14),
                    paddingVertical: s(10),
                    ...Platform.select({
                      ios: {
                        shadowColor: item.accent,
                        shadowOffset: { width: 0, height: 5 },
                        shadowOpacity: 0.28,
                        shadowRadius: 12,
                      },
                      android: { elevation: 5 },
                    }),
                  }}
                >
                  <Text style={{
                    color: THEME.dark,
                    fontWeight: '800',
                    fontSize: s(12),
                    letterSpacing: 0.4,
                  }}>
                    Reservar
                  </Text>
                  <Ionicons name="arrow-forward" size={s(14)} color={THEME.dark} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </GlassCard>
      </AnimatedTouchable>
    </Animated.View>
  );
};

export default function ServicesScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { accessibleMode } = useAccessible();
  const { isTablet, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);

  const [category, setCategory] = useState('Todos');
  const [selectedService, setSelectedService] = useState<string | null>(route?.params?.selectedId || null);

  const voice = useVoiceGuide({
    screenName: 'Servicios',
    elements: [
      'Filtros por categoría: Todos, Popular, Nuevo, Combo',
      `Lista de ${ALL_SERVICES.length} servicios disponibles`,
      'Cada servicio muestra nombre, precio, duración y botón Reservar',
    ],
    delay: 800,
  });

  const filtered = category === 'Todos'
    ? ALL_SERVICES
    : ALL_SERVICES.filter(sv => sv.tag === category);

  const counts = useMemo(() => ({
    Todos: ALL_SERVICES.length,
    Popular: ALL_SERVICES.filter(sv => sv.tag === 'Popular').length,
    Nuevo: ALL_SERVICES.filter(sv => sv.tag === 'Nuevo').length,
    Combo: ALL_SERVICES.filter(sv => sv.tag === 'Combo').length,
  }), []);

  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const headerAnim = useAnimatedEntry(0);
  const chipsAnim = useAnimatedEntry(150);

  const haptic = () => {
    if (accessibleMode) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const navToReserve = useCallback((serviceName: string) => {
    haptic();
    voice.announceNavigation(`Agendar cita para ${serviceName}`);
    setTimeout(() => {
      navigation.navigate('AppointmentFlow');
    }, 350);
  }, [voice, navigation]);

  useEffect(() => {
    if (route?.params?.selectedId) {
      setCategory('Todos');
      setSelectedService(route.params.selectedId);
    }
  }, [route?.params?.selectedId]);

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <MeshWaveBackground width={width} height={height} />
      <GlowOrb size={s(260)} top={-90} right={-80} color={THEME.gold} delay={0} />
      <GlowOrb size={s(180)} top={height * 0.46} left={-90} color={THEME.accent1} delay={2200} />
      <GlowOrb size={s(160)} bottom={height * 0.12} right={-50} color={THEME.accent5} delay={4200} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent={Platform.OS === 'android'}
        />

        <FlatList
          data={filtered}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: insets.bottom + s(50),
          }}
          ListHeaderComponent={
            <View style={maxContent}>
              <Animated.View style={{
                paddingTop: insets.top + s(14),
                paddingHorizontal: s(20),
                paddingBottom: s(18),
                opacity: headerAnim.fade,
                transform: [{ translateY: headerAnim.translateY }],
              }}>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: s(18),
                }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    flex: 1,
                    gap: s(12),
                  }}>
                    <AnimatedTouchable
                      onPress={() => {
                        haptic();
                        voice.announceNavigation('Pantalla anterior');
                        setTimeout(() => navigation.goBack(), 300);
                      }}
                      accessibilityLabel="Volver"
                      accessibilityHint="Toca para volver a la pantalla anterior"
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

                    <View style={{ flex: 1 }}>
                      <Text style={{
                        fontSize: s(22),
                        fontWeight: '800',
                        color: THEME.text,
                        letterSpacing: 0.4,
                      }}>
                        Servicios
                      </Text>
                      <Text style={{
                        fontSize: s(13),
                        color: THEME.textSec,
                        marginTop: s(3),
                      }}>
                        {filtered.length} disponibles para reservar
                      </Text>
                    </View>
                  </View>
                </View>

                <GlassCard
                  style={{
                    padding: s(20),
                    marginBottom: s(18),
                  }}
                  borderColor={`${THEME.gold}14`}
                  borderRadius={s(24)}
                  glowColor={THEME.gold}
                  intensity={18}
                >
                  <View style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: s(90),
                    height: s(90),
                    borderBottomLeftRadius: s(50),
                    backgroundColor: `${THEME.gold}05`,
                  }} />

                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-start',
                    backgroundColor: `${THEME.gold}12`,
                    borderRadius: s(18),
                    paddingHorizontal: s(12),
                    paddingVertical: s(6),
                    gap: s(6),
                    marginBottom: s(12),
                    borderWidth: 1,
                    borderColor: `${THEME.gold}18`,
                  }}>
                    <Ionicons name="sparkles-outline" size={s(13)} color={THEME.gold} />
                    <Text style={{
                      fontSize: s(11),
                      fontWeight: '700',
                      color: THEME.gold,
                      letterSpacing: 0.5,
                      textTransform: 'uppercase',
                    }}>
                      Catálogo premium
                    </Text>
                  </View>

                  <Text style={{
                    fontSize: s(24),
                    fontWeight: '900',
                    color: THEME.text,
                    lineHeight: s(30),
                    letterSpacing: 0.4,
                    marginBottom: s(6),
                  }}>
                    Elige tu próximo{'\n'}
                    <Text style={{ color: THEME.gold }}>look ideal</Text>
                  </Text>

                  <Text style={{
                    fontSize: s(13),
                    color: THEME.textSec,
                    lineHeight: s(20),
                  }}>
                    Explora nuestros servicios y reserva el que mejor se adapte a tu estilo.
                  </Text>
                </GlassCard>
              </Animated.View>

              <Animated.View style={{
                marginBottom: s(16),
                opacity: chipsAnim.fade,
                transform: [{ translateY: chipsAnim.translateY }],
              }}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingHorizontal: s(20),
                    gap: s(10),
                  }}
                >
                  {CATEGORIES.map(c => (
                    <CategoryChip
                      key={c}
                      label={c}
                      count={counts[c as keyof typeof counts]}
                      active={category === c}
                      s={s}
                      onPress={() => {
                        haptic();
                        setCategory(c);
                        voice.announceElement(
                          `Filtro ${c}`,
                          c === 'Todos'
                            ? `Mostrando los ${ALL_SERVICES.length} servicios`
                            : `Mostrando servicios de categoría ${c}`
                        );
                      }}
                    />
                  ))}
                </ScrollView>
              </Animated.View>
            </View>
          }
          renderItem={({ item, index }) => (
            <View style={[{ paddingHorizontal: s(20) }, maxContent]}>
              <ServiceCard
                item={item}
                index={index}
                isExpanded={selectedService === item.id}
                s={s}
                onToggle={() => {
                  haptic();
                  const nextExpanded = selectedService !== item.id;
                  setSelectedService(nextExpanded ? item.id : null);
                  if (nextExpanded) {
                    voice.announceElement(
                      item.name,
                      `${item.price}, ${item.duration}. ${item.description}`
                    );
                  }
                }}
                onReserve={() => navToReserve(item.name)}
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={[{ paddingHorizontal: s(20), paddingTop: s(40) }, maxContent]}>
              <GlassCard
                style={{
                  alignItems: 'center',
                  paddingVertical: s(30),
                  paddingHorizontal: s(24),
                }}
                borderColor={`${THEME.gold}12`}
                borderRadius={s(22)}
                intensity={14}
              >
                <View style={{
                  width: s(70),
                  height: s(70),
                  borderRadius: s(22),
                  backgroundColor: `${THEME.gold}08`,
                  borderWidth: 1,
                  borderColor: `${THEME.gold}12`,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: s(16),
                }}>
                  <Ionicons name="search-outline" size={s(30)} color={THEME.gold} style={{ opacity: 0.6 }} />
                </View>

                <Text style={{
                  fontSize: s(17),
                  fontWeight: '700',
                  color: THEME.text,
                  marginBottom: s(6),
                }}>
                  Sin servicios aquí
                </Text>

                <Text style={{
                  fontSize: s(13),
                  color: THEME.textSec,
                  textAlign: 'center',
                  lineHeight: s(20),
                }}>
                  No encontramos servicios para esta categoría.
                </Text>
              </GlassCard>
            </View>
          }
        />
      </SafeAreaView>
    </View>
  );
}
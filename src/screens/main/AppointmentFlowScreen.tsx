import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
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

type Step = 1 | 2 | 3 | 4;

const SERVICES = [
  { id: '1', name: 'Corte Clásico', price: 80, duration: '30 min', icon: 'cut-outline', accent: THEME.accent2 },
  { id: '2', name: 'Barba Premium', price: 60, duration: '20 min', icon: 'man-outline', accent: THEME.accent3 },
  { id: '3', name: 'Fade & Blend', price: 120, duration: '45 min', icon: 'color-wand-outline', accent: THEME.accent4 },
  { id: '4', name: 'Afeitado Ritual', price: 90, duration: '40 min', icon: 'sparkles-outline', accent: THEME.accent5 },
];

const BARBERS = [
  { id: '1', name: 'Miguel Ángel', specialty: 'Fades & Diseños', rating: 4.9, icon: 'account-circle' },
  { id: '2', name: 'Carlos Ruiz', specialty: 'Barba & Afeitado', rating: 4.8, icon: 'account-circle' },
  { id: '3', name: 'Luis Moreno', specialty: 'Cortes Modernos', rating: 4.6, icon: 'account-circle' },
];

const DAYS = [
  { day: 'Lun', date: 27, slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
  { day: 'Mar', date: 28, slots: ['10:00', '11:00', '12:00', '15:00', '16:00'] },
  { day: 'Mié', date: 29, slots: ['09:00', '10:00', '14:00', '15:00', '17:00'] },
  { day: 'Jue', date: 30, slots: ['11:00', '13:00', '14:00', '16:00'] },
  { day: 'Vie', date: 31, slots: ['09:00', '10:00', '11:00', '12:00', '15:00', '16:00', '17:00'] },
  { day: 'Sáb', date: 1, slots: ['10:00', '11:00', '12:00', '13:00'] },
];

const STEP_VOICE: Record<Step, { name: string; guide: string }> = {
  1: { name: 'Seleccionar servicio', guide: 'Paso 1 de 4. Selecciona un servicio de la lista.' },
  2: { name: 'Seleccionar barbero', guide: 'Paso 2 de 4. Elige tu barbero preferido.' },
  3: { name: 'Elegir fecha y hora', guide: 'Paso 3 de 4. Elige un día y luego un horario disponible.' },
  4: { name: 'Confirmar cita', guide: 'Paso 4 de 4. Revisa el resumen y confirma.' },
};

const STEP_META = [
  { label: 'Servicio', icon: 'cut-outline' },
  { label: 'Barbero', icon: 'person-outline' },
  { label: 'Fecha', icon: 'calendar-outline' },
  { label: 'Confirmar', icon: 'checkmark-circle-outline' },
];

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
    Animated.loop(Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })).start();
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

export default function AppointmentFlowScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { accessibleMode } = useAccessible();
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};
  const actionColWidth = isTiny ? s(52) : isSmall ? s(60) : s(74);

  const [footerHeight, setFooterHeight] = useState(0);

  const voice = useVoiceGuide({
    screenName: 'Nueva Cita',
    elements: ['Flujo de agendamiento paso a paso'],
    autoAnnounce: false,
  });

  const [step, setStep] = useState<Step>(1);
  const [selectedService, setSelectedService] = useState<typeof SERVICES[0] | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<typeof BARBERS[0] | null>(null);
  const [selectedDay, setSelectedDay] = useState<typeof DAYS[0] | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const headerAnim = useAnimatedEntry(0);
  const contentAnim = useAnimatedEntry(200);

  useEffect(() => {
    voice.speak(STEP_VOICE[step].guide, { rate: 0.82 });
  }, [step]);

  const haptic = () => {
    if (accessibleMode) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  };

  const next = () => {
    if (step === 1 && !selectedService) {
      voice.announceError('Debes seleccionar un servicio para continuar.');
      Alert.alert('Selecciona un servicio');
      return;
    }
    if (step === 2 && !selectedBarber) {
      voice.announceError('Debes seleccionar un barbero para continuar.');
      Alert.alert('Selecciona un barbero');
      return;
    }
    if (step === 3 && (!selectedDay || !selectedTime)) {
      voice.announceError('Debes seleccionar fecha y hora para continuar.');
      Alert.alert('Selecciona fecha y hora');
      return;
    }
    haptic();
    setStep(prev => (Math.min(prev + 1, 4) as Step));
  };

  const prev = () => {
    haptic();
    setStep(prev => (Math.max(prev - 1, 1) as Step));
  };

  const confirm = () => {
    haptic();
    voice.announceSuccess('Cita creada exitosamente.');
    Alert.alert(
      '¡Cita creada!',
      'Tu cita ha sido agendada. Estado: pendiente de confirmación.',
      [{ text: 'OK', onPress: () => navigation.goBack() }],
    );
  };

  const SectionLabel = ({ text, accentColor }: { text: string; accentColor?: string }) => (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: s(20),
      marginBottom: s(14),
      gap: s(8),
    }}>
      <View style={{
        width: s(4),
        height: s(18),
        backgroundColor: accentColor || THEME.gold,
        borderRadius: s(2),
      }} />
      <Text style={{
        fontSize: s(14),
        fontWeight: '700',
        color: THEME.textSec,
        letterSpacing: 0.3,
      }}>
        {text}
      </Text>
    </View>
  );

  // Padding inferior del footer (siempre garantiza espacio para gesture bar)
  const footerBottomPadding = Math.max(insets.bottom + s(16), s(28));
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

      {/* ── CONTENEDOR PRINCIPAL CON flex:1 ── */}
      <View style={{ flex: 1 }}>

        {/* ── HEADER ── */}
        <Animated.View style={{
          paddingTop: insets.top + s(14),
          paddingHorizontal: s(20),
          paddingBottom: s(12),
          opacity: headerAnim.fade,
          transform: [{ translateY: headerAnim.translateY }],
          ...maxContent,
        }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: s(14),
            marginBottom: s(20),
          }}>
            <AnimatedTouchable
              onPress={() => {
                voice.announceNavigation('Pantalla anterior');
                setTimeout(() => navigation.goBack(), 300);
              }}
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
                Nueva Cita
              </Text>
              <Text
                style={{
                  fontSize: s(13),
                  color: THEME.textSec,
                  marginTop: s(2),
                }}
                numberOfLines={1}
              >
                {STEP_VOICE[step].name}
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
                {step} / 4
              </Text>
            </GlassCard>
          </View>

          <View style={{ gap: s(10) }}>
            <View style={{ flexDirection: 'row', gap: s(6) }}>
              {[1, 2, 3, 4].map(n => (
                <View key={n} style={{ flex: 1 }}>
                  <View style={{
                    height: s(4),
                    borderRadius: s(2),
                    overflow: 'hidden',
                    backgroundColor: THEME.glassBorder,
                  }}>
                    {step >= n && (
                      <LinearGradient
                        colors={[THEME.goldLight, THEME.gold]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                  </View>
                </View>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: s(6) }}>
              {STEP_META.map((meta, i) => {
                const n = i + 1;
                const isActive = step === n;
                const isDone = step > n;
                return (
                  <View key={n} style={{ flex: 1, alignItems: 'center', gap: s(4) }}>
                    <View style={{
                      width: s(28),
                      height: s(28),
                      borderRadius: s(9),
                      backgroundColor: isDone
                        ? `${THEME.success}15`
                        : isActive
                          ? `${THEME.gold}15`
                          : THEME.glass,
                      borderWidth: 1,
                      borderColor: isDone
                        ? `${THEME.success}25`
                        : isActive
                          ? `${THEME.gold}30`
                          : THEME.glassBorder,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                      <Ionicons
                        name={(isDone ? 'checkmark' : meta.icon) as any}
                        size={s(13)}
                        color={isDone ? THEME.success : isActive ? THEME.gold : THEME.textMuted}
                      />
                    </View>
                    <Text style={{
                      fontSize: s(9),
                      fontWeight: isActive ? '700' : '500',
                      color: isActive ? THEME.gold : THEME.textMuted,
                      textAlign: 'center',
                      letterSpacing: 0.3,
                    }}>
                      {meta.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </Animated.View>

        {/* ── SCROLL OCUPANDO EL ESPACIO RESTANTE ── */}
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingBottom: footerHeight + s(20),
            paddingTop: s(8),
          }}
        >
          <View style={maxContent}>
            <Animated.View style={{
              opacity: contentAnim.fade,
              transform: [{ translateY: contentAnim.translateY }],
            }}>

              {/* ── STEP 1: Servicios ── */}
              {step === 1 && (
                <View>
                  <SectionLabel text="Paso 1 de 4 · Selecciona un servicio" accentColor={THEME.gold} />
                  <View style={{ paddingHorizontal: s(20), gap: s(12) }}>
                    {SERVICES.map((sv) => {
                      const active = selectedService?.id === sv.id;
                      return (
                        <AnimatedTouchable
                          key={sv.id}
                          onPress={() => {
                            setSelectedService(sv);
                            haptic();
                            voice.announceElement(sv.name, `$${sv.price}, ${sv.duration}`);
                          }}
                          activeOpacity={0.85}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          accessibilityLabel={`${sv.name}, $${sv.price}, ${sv.duration}`}
                        >
                          <GlassCard
                            style={{ padding: s(16) }}
                            borderColor={active ? `${sv.accent}35` : `${sv.accent}12`}
                            borderRadius={s(20)}
                            glowColor={active ? sv.accent : undefined}
                            intensity={active ? 20 : 14}
                          >
                            {active && (
                              <View style={[
                                StyleSheet.absoluteFill,
                                { backgroundColor: `${sv.accent}06`, borderRadius: s(20) },
                              ]} />
                            )}
                            {active && (
                              <View style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: s(4),
                                backgroundColor: sv.accent,
                                borderTopLeftRadius: s(20),
                                borderBottomLeftRadius: s(20),
                              }} />
                            )}

                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <View style={{
                                width: s(52),
                                height: s(52),
                                borderRadius: s(16),
                                backgroundColor: `${sv.accent}12`,
                                borderWidth: 1,
                                borderColor: `${sv.accent}22`,
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginRight: s(14),
                              }}>
                                <Ionicons name={sv.icon as any} size={s(24)} color={sv.accent} />
                              </View>

                              <View style={{ flex: 1, minWidth: 0 }}>
                                <Text
                                  style={{
                                    fontSize: s(isSmall ? 14 : 15),
                                    fontWeight: '700',
                                    color: THEME.text,
                                    letterSpacing: 0.2,
                                    marginBottom: s(4),
                                  }}
                                  numberOfLines={1}
                                  maxFontSizeMultiplier={1.3}
                                >
                                  {sv.name}
                                </Text>

                                <View style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: s(6),
                                }}>
                                  <View style={{
                                    width: s(22),
                                    height: s(22),
                                    borderRadius: s(7),
                                    backgroundColor: `${sv.accent}10`,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                  }}>
                                    <Ionicons name="time-outline" size={s(11)} color={sv.accent} />
                                  </View>
                                  <Text style={{
                                    fontSize: s(12),
                                    color: THEME.textSec,
                                    fontWeight: '500',
                                  }}>
                                    {sv.duration}
                                  </Text>
                                </View>
                              </View>

                              <View style={{
                                width: actionColWidth,
                                alignItems: 'flex-end',
                                justifyContent: 'center',
                                marginLeft: s(10),
                                alignSelf: 'center',
                              }}>
                                <Text
                                  style={{
                                    fontSize: s(isTiny ? 17 : 20),
                                    fontWeight: '800',
                                    color: THEME.gold,
                                    letterSpacing: 0.4,
                                  }}
                                  numberOfLines={1}
                                >
                                  ${sv.price}
                                </Text>

                                <View style={{
                                  width: s(28),
                                  height: s(28),
                                  borderRadius: s(14),
                                  backgroundColor: active ? `${sv.accent}20` : THEME.glass,
                                  borderWidth: 1.5,
                                  borderColor: active ? sv.accent : THEME.glassBorder,
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  marginTop: s(10),
                                }}>
                                  {active && (
                                    <Ionicons name="checkmark" size={s(15)} color={sv.accent} />
                                  )}
                                </View>
                              </View>
                            </View>
                          </GlassCard>
                        </AnimatedTouchable>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* ── STEP 2: Barberos ── */}
              {step === 2 && (
                <View>
                  <SectionLabel text="Paso 2 de 4 · Selecciona tu barbero" accentColor={THEME.accent3} />
                  <View style={{ paddingHorizontal: s(20), gap: s(12) }}>
                    {BARBERS.map((b) => {
                      const active = selectedBarber?.id === b.id;
                      return (
                        <AnimatedTouchable
                          key={b.id}
                          onPress={() => {
                            setSelectedBarber(b);
                            haptic();
                            voice.announceElement(b.name, `${b.specialty}. Calificación ${b.rating}`);
                          }}
                          activeOpacity={0.85}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          accessibilityLabel={`${b.name}, ${b.specialty}, ${b.rating} estrellas`}
                        >
                          <GlassCard
                            style={{ padding: s(16) }}
                            borderColor={active ? `${THEME.gold}35` : `${THEME.gold}10`}
                            borderRadius={s(20)}
                            glowColor={active ? THEME.gold : undefined}
                            intensity={active ? 20 : 14}
                          >
                            {active && (
                              <View style={[
                                StyleSheet.absoluteFill,
                                { backgroundColor: `${THEME.gold}05`, borderRadius: s(20) },
                              ]} />
                            )}
                            {active && (
                              <View style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: s(4),
                                backgroundColor: THEME.gold,
                                borderTopLeftRadius: s(20),
                                borderBottomLeftRadius: s(20),
                              }} />
                            )}

                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <View style={{
                                width: s(54),
                                height: s(54),
                                borderRadius: s(18),
                                backgroundColor: `${THEME.gold}10`,
                                borderWidth: 1.5,
                                borderColor: active ? `${THEME.gold}30` : `${THEME.gold}15`,
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginRight: s(14),
                              }}>
                                <Text style={{
                                  fontSize: s(22),
                                  fontWeight: '800',
                                  color: THEME.gold,
                                }}>
                                  {b.name.charAt(0)}
                                </Text>
                              </View>

                              <View style={{ flex: 1, minWidth: 0 }}>
                                <Text
                                  style={{
                                    fontSize: s(isSmall ? 14 : 15),
                                    fontWeight: '700',
                                    color: THEME.text,
                                    letterSpacing: 0.2,
                                    marginBottom: s(3),
                                  }}
                                  numberOfLines={1}
                                  maxFontSizeMultiplier={1.3}
                                >
                                  {b.name}
                                </Text>
                                <Text
                                  style={{
                                    fontSize: s(12),
                                    color: THEME.textSec,
                                    marginBottom: s(6),
                                  }}
                                  numberOfLines={1}
                                >
                                  {b.specialty}
                                </Text>
                                <View style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: s(5),
                                }}>
                                  <View style={{
                                    backgroundColor: `${THEME.accent2}10`,
                                    borderRadius: s(8),
                                    paddingHorizontal: s(8),
                                    paddingVertical: s(3),
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: s(4),
                                  }}>
                                    <Ionicons name="star" size={s(11)} color={THEME.accent2} />
                                    <Text style={{
                                      fontSize: s(12),
                                      fontWeight: '700',
                                      color: THEME.accent2,
                                    }}>
                                      {b.rating}
                                    </Text>
                                  </View>
                                </View>
                              </View>

                              <View style={{
                                width: s(34),
                                alignItems: 'flex-end',
                                justifyContent: 'center',
                                alignSelf: 'center',
                                marginLeft: s(10),
                              }}>
                                <View style={{
                                  width: s(28),
                                  height: s(28),
                                  borderRadius: s(14),
                                  backgroundColor: active ? `${THEME.gold}20` : THEME.glass,
                                  borderWidth: 1.5,
                                  borderColor: active ? THEME.gold : THEME.glassBorder,
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}>
                                  {active && (
                                    <Ionicons name="checkmark" size={s(15)} color={THEME.gold} />
                                  )}
                                </View>
                              </View>
                            </View>
                          </GlassCard>
                        </AnimatedTouchable>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* ── STEP 3: Fecha y hora ── */}
              {step === 3 && (
                <View>
                  <SectionLabel text="Paso 3 de 4 · Elige fecha y hora" accentColor={THEME.accent2} />

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                      paddingHorizontal: s(20),
                      gap: s(10),
                      paddingBottom: s(20),
                    }}
                  >
                    {DAYS.map(d => {
                      const active = selectedDay?.date === d.date;
                      return (
                        <AnimatedTouchable
                          key={d.date}
                          onPress={() => {
                            setSelectedDay(d);
                            setSelectedTime(null);
                            haptic();
                            voice.announceElement(`${d.day} ${d.date}`, `${d.slots.length} horarios disponibles`);
                          }}
                          activeOpacity={0.8}
                          accessibilityLabel={`${d.day} ${d.date}, ${d.slots.length} horarios disponibles`}
                        >
                          <GlassCard
                            style={{
                              width: isTablet ? s(76) : s(62),
                              paddingVertical: s(14),
                              alignItems: 'center',
                              gap: s(4),
                            }}
                            borderColor={active ? `${THEME.gold}35` : THEME.glassBorder}
                            borderRadius={s(16)}
                            glowColor={active ? THEME.gold : undefined}
                            intensity={active ? 22 : 12}
                          >
                            {active && (
                              <View style={[
                                StyleSheet.absoluteFill,
                                { backgroundColor: `${THEME.gold}08`, borderRadius: s(16) },
                              ]} />
                            )}
                            <Text style={{
                              fontSize: s(11),
                              fontWeight: '700',
                              color: active ? THEME.gold : THEME.textMuted,
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                            }}>
                              {d.day}
                            </Text>
                            <Text style={{
                              fontSize: s(22),
                              fontWeight: '800',
                              color: active ? THEME.gold : THEME.text,
                            }}>
                              {d.date}
                            </Text>
                            <View style={{
                              width: s(6),
                              height: s(6),
                              borderRadius: s(3),
                              backgroundColor: active ? THEME.gold : THEME.glassBorder,
                            }} />
                          </GlassCard>
                        </AnimatedTouchable>
                      );
                    })}
                  </ScrollView>

                  {selectedDay && (
                    <View style={{ paddingHorizontal: s(20) }}>
                      <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: s(8),
                        marginBottom: s(14),
                        flexWrap: 'wrap',
                      }}>
                        <View style={{
                          width: s(4),
                          height: s(16),
                          backgroundColor: THEME.accent2,
                          borderRadius: s(2),
                        }} />
                        <Text style={{
                          fontSize: s(14),
                          fontWeight: '700',
                          color: THEME.text,
                          letterSpacing: 0.2,
                        }}>
                          Horarios disponibles
                        </Text>
                        <View style={{
                          backgroundColor: `${THEME.gold}10`,
                          borderRadius: s(8),
                          paddingHorizontal: s(8),
                          paddingVertical: s(3),
                          borderWidth: 1,
                          borderColor: `${THEME.gold}18`,
                        }}>
                          <Text style={{
                            fontSize: s(11),
                            fontWeight: '700',
                            color: THEME.gold,
                          }}>
                            {selectedDay.slots.length}
                          </Text>
                        </View>
                      </View>

                      <View style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: s(10),
                      }}>
                        {selectedDay.slots.map(t => {
                          const active = selectedTime === t;
                          return (
                            <AnimatedTouchable
                              key={t}
                              onPress={() => {
                                setSelectedTime(t);
                                haptic();
                                voice.announceElement(`${t} horas`, active ? 'Ya seleccionado' : 'Seleccionado');
                              }}
                              activeOpacity={0.8}
                              accessibilityRole="button"
                              accessibilityState={{ selected: active }}
                              accessibilityLabel={`${t} horas`}
                            >
                              <GlassCard
                                style={{
                                  paddingVertical: s(12),
                                  paddingHorizontal: s(isTiny ? 14 : 18),
                                  alignItems: 'center',
                                  minWidth: s(isTiny ? 74 : 82),
                                }}
                                borderColor={active ? `${THEME.gold}35` : THEME.glassBorder}
                                borderRadius={s(14)}
                                glowColor={active ? THEME.gold : undefined}
                                intensity={active ? 20 : 12}
                              >
                                {active && (
                                  <View style={[
                                    StyleSheet.absoluteFill,
                                    { backgroundColor: `${THEME.gold}10`, borderRadius: s(14) },
                                  ]} />
                                )}
                                <Text style={{
                                  fontSize: s(14),
                                  fontWeight: active ? '700' : '600',
                                  color: active ? THEME.gold : THEME.textSec,
                                  letterSpacing: 0.3,
                                }}>
                                  {t}
                                </Text>
                              </GlassCard>
                            </AnimatedTouchable>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* ── STEP 4: Confirmar ── */}
              {step === 4 && selectedService && selectedBarber && selectedDay && selectedTime && (
                <View style={{ paddingHorizontal: s(20) }}>
                  <SectionLabel text="Paso 4 de 4 · Confirma tu cita" accentColor={THEME.success} />

                  <GlassCard
                    style={{ padding: s(20), marginBottom: s(16) }}
                    borderColor={`${THEME.gold}15`}
                    borderRadius={s(22)}
                    glowColor={THEME.gold}
                    intensity={18}
                  >
                    <LinearGradient
                      colors={[`${THEME.gold}06`, 'transparent']}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: s(70),
                        borderTopLeftRadius: s(22),
                        borderTopRightRadius: s(22),
                      }}
                    />

                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(10),
                      marginBottom: s(18),
                      paddingBottom: s(16),
                      borderBottomWidth: 1,
                      borderBottomColor: THEME.glassBorder,
                    }}>
                      <View style={{
                        width: s(44),
                        height: s(44),
                        borderRadius: s(14),
                        backgroundColor: `${THEME.gold}12`,
                        borderWidth: 1,
                        borderColor: `${THEME.gold}22`,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Ionicons name="calendar-outline" size={s(22)} color={THEME.gold} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{
                          fontSize: s(16),
                          fontWeight: '800',
                          color: THEME.text,
                          letterSpacing: 0.3,
                        }}>
                          Resumen de cita
                        </Text>
                        <Text style={{
                          fontSize: s(12),
                          color: THEME.textSec,
                          marginTop: s(2),
                        }}>
                          Revisa los detalles antes de confirmar
                        </Text>
                      </View>
                    </View>

                    {[
                      { label: 'Servicio', value: selectedService.name, icon: 'cut-outline', color: selectedService.accent },
                      { label: 'Barbero', value: selectedBarber.name, icon: 'person-outline', color: THEME.gold },
                      { label: 'Fecha', value: `${selectedDay.day} ${selectedDay.date}`, icon: 'calendar-outline', color: THEME.accent2 },
                      { label: 'Hora', value: selectedTime, icon: 'time-outline', color: THEME.accent5 },
                      { label: 'Duración', value: selectedService.duration, icon: 'hourglass-outline', color: THEME.accent3 },
                    ].map((row, i, arr) => (
                      <View
                        key={row.label}
                        style={{
                          flexDirection: isTiny ? 'column' : 'row',
                          justifyContent: 'space-between',
                          alignItems: isTiny ? 'flex-start' : 'center',
                          gap: isTiny ? s(8) : 0,
                          paddingVertical: s(12),
                          borderBottomWidth: i < arr.length - 1 ? 1 : 0,
                          borderBottomColor: THEME.glassBorder,
                        }}
                      >
                        <View style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: s(10),
                        }}>
                          <View style={{
                            width: s(30),
                            height: s(30),
                            borderRadius: s(9),
                            backgroundColor: `${row.color}10`,
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}>
                            <Ionicons name={row.icon as any} size={s(14)} color={row.color} />
                          </View>
                          <Text style={{
                            fontSize: s(13),
                            color: THEME.textSec,
                            fontWeight: '500',
                          }}>
                            {row.label}
                          </Text>
                        </View>
                        <Text style={{
                          fontSize: s(13),
                          fontWeight: '700',
                          color: THEME.text,
                        }}>
                          {row.value}
                        </Text>
                      </View>
                    ))}

                    <View style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: s(16),
                      marginTop: s(4),
                      borderTopWidth: 1,
                      borderTopColor: THEME.glassBorder,
                    }}>
                      <Text style={{
                        fontSize: s(16),
                        fontWeight: '800',
                        color: THEME.text,
                        letterSpacing: 0.3,
                      }}>
                        Total
                      </Text>
                      <Text style={{
                        fontSize: s(28),
                        fontWeight: '800',
                        color: THEME.gold,
                        letterSpacing: 0.5,
                      }}>
                        ${selectedService.price}
                      </Text>
                    </View>
                  </GlassCard>

                  <GlassCard
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: s(16),
                      gap: s(12),
                      marginBottom: s(16),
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
                      <Ionicons name="information-circle-outline" size={s(20)} color={THEME.gold} />
                    </View>
                    <Text style={{
                      flex: 1,
                      fontSize: s(12),
                      color: THEME.textSec,
                      lineHeight: s(18),
                    }} maxFontSizeMultiplier={1.3}>
                      Tu cita se creará como pendiente. El barbero confirmará una vez atendido el servicio.
                    </Text>
                  </GlassCard>
                </View>
              )}

            </Animated.View>
          </View>
        </ScrollView>

        {/* ── FOOTER FIJO ABSOLUTO ── */}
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
            gap: s(12),
            borderTopWidth: 1,
            borderTopColor: THEME.glassBorder,
            flexDirection: isTiny ? 'column-reverse' : 'row',
            backgroundColor: THEME.dark,
          }}
        >
          <View style={{
            flexDirection: isTiny ? 'column-reverse' : 'row',
            gap: s(12),
            ...maxContent,
            width: '100%',
          }}>
            {step > 1 && (
              <AnimatedTouchable
                style={isTiny ? { width: '100%' } : undefined}
                onPress={prev}
                activeOpacity={0.75}
                accessibilityLabel="Paso anterior"
              >
                <GlassCard
                  style={{
                    paddingVertical: s(16),
                    paddingHorizontal: s(20),
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: s(8),
                  }}
                  borderColor={THEME.glassBorder}
                  borderRadius={s(16)}
                  intensity={14}
                >
                  <Ionicons name="arrow-back" size={s(18)} color={THEME.textSec} />
                  <Text style={{
                    fontSize: s(14),
                    fontWeight: '600',
                    color: THEME.textSec,
                  }}>
                    Atrás
                  </Text>
                </GlassCard>
              </AnimatedTouchable>
            )}

            <AnimatedTouchable
              style={isTiny ? { width: '100%' } : { flex: 1 }}
              onPress={step < 4 ? next : confirm}
              activeOpacity={0.85}
              accessibilityLabel={step < 4 ? 'Siguiente paso' : 'Confirmar cita'}
            >
              <LinearGradient
                colors={step === 4 ? [THEME.success, '#38D47A'] : [THEME.goldLight, THEME.gold, THEME.goldDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: s(16),
                  paddingVertical: s(16),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: s(8),
                  ...Platform.select({
                    ios: {
                      shadowColor: step === 4 ? THEME.success : THEME.gold,
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.4,
                      shadowRadius: 18,
                    },
                    android: { elevation: 10 },
                  }),
                }}
              >
                {step === 4 && (
                  <Ionicons name="checkmark-circle" size={s(20)} color={THEME.dark} />
                )}
                <Text style={{
                  fontSize: s(15),
                  fontWeight: '800',
                  color: THEME.dark,
                  letterSpacing: 0.8,
                }}>
                  {step < 4 ? 'Siguiente' : 'CONFIRMAR CITA'}
                </Text>
                {step < 4 && (
                  <Ionicons name="arrow-forward" size={s(18)} color={THEME.dark} />
                )}
              </LinearGradient>
            </AnimatedTouchable>
          </View>
        </View>

      </View>
    </View>
  );
}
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
import * as Speech from 'expo-speech';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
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
};

const DAYS = [
  { day: 'Lun', date: 3, slots: ['09:00', '10:00', '14:00', '15:00'] },
  { day: 'Mar', date: 4, slots: ['10:00', '11:00', '12:00', '15:00'] },
  { day: 'Mié', date: 5, slots: ['09:00', '11:00', '14:00', '16:00'] },
  { day: 'Jue', date: 6, slots: ['10:00', '13:00', '14:00'] },
  { day: 'Vie', date: 7, slots: ['09:00', '10:00', '11:00', '15:00', '16:00'] },
  { day: 'Sáb', date: 8, slots: ['10:00', '11:00', '12:00'] },
];

// ─── HOOKS ───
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

const useFloatAnim = (duration = 9000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return anim;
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

// ─── BACKGROUND ───
const AmbientBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const a1 = useFloatAnim(11000);
  const a2 = useFloatAnim(14000);
  const a3 = useFloatAnim(17000);

  const tx1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-20, 20] });
  const ty1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-12, 14] });
  const tx2 = a2.interpolate({ inputRange: [0, 1], outputRange: [16, -16] });
  const ty2 = a2.interpolate({ inputRange: [0, 1], outputRange: [10, -14] });
  const tx3 = a3.interpolate({ inputRange: [0, 1], outputRange: [-14, 22] });
  const ty3 = a3.interpolate({ inputRange: [0, 1], outputRange: [12, -10] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View
        style={{
          position: 'absolute', top: -50, right: -70,
          width: w * 0.65, height: w * 0.65, borderRadius: w,
          opacity: 0.25,
          transform: [{ translateX: tx1 }, { translateY: ty1 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(212,165,116,0.22)', 'rgba(167,139,250,0.06)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', bottom: h * 0.18, left: -80,
          width: w * 0.6, height: w * 0.6, borderRadius: w,
          opacity: 0.22,
          transform: [{ translateX: tx2 }, { translateY: ty2 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(92,225,230,0.18)', 'rgba(107,143,212,0.06)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', top: h * 0.4, right: -60,
          width: w * 0.5, height: w * 0.5, borderRadius: w,
          opacity: 0.18,
          transform: [{ translateX: tx3 }, { translateY: ty3 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(232,197,71,0.16)', 'rgba(255,122,92,0.05)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

// ─── GLASS CARD ───
const GlassCard = ({
  children, style, intensity = 16, borderColor, borderRadius: br = 20, glowColor,
}: any) => {
  const isIOS = Platform.OS === 'ios';
  const containerStyle = [{
    borderRadius: br, overflow: 'hidden' as const, borderWidth: 1,
    borderColor: borderColor || THEME.glassBorder, backgroundColor: 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: glowColor || '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: glowColor ? 0.18 : 0.1,
        shadowRadius: 18,
      },
      android: { elevation: 5 },
    }),
  }, style];

  if (isIOS) {
    return (
      <View style={containerStyle}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: THEME.glass }]} />
        <LinearGradient
          colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.015)', 'transparent']}
          style={[StyleSheet.absoluteFill, { height: '40%' }]}
        />
        {children}
      </View>
    );
  }
  return (
    <View style={containerStyle}>
      <LinearGradient
        colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']}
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

// ─── SCREEN ───
export default function RescheduleScreen({ navigation, route }: any) {
  const appointment = route?.params?.appointment;
  const insets = useSafeAreaInsets();
  const { accessibleMode, targets } = useAccessible();
  const { width, height, isTablet, scale } = useResponsive();
  const s = (v: number) => scale(v);

  const [selectedDay, setSelectedDay] = useState<typeof DAYS[0] | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const headerAnim = useAnimatedEntry(0);
  const currentAnim = useAnimatedEntry(100);
  const daysAnim = useAnimatedEntry(200);
  const slotsAnim = useAnimatedEntry(300);
  const pulse = usePulse();

  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };
  const haptic = () => {
    if (accessibleMode) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  };

  useEffect(() => {
    speak('Reagendar cita. Selecciona nueva fecha y hora.');
  }, []);

  const confirm = () => {
    if (!selectedDay || !selectedTime) {
      Alert.alert('Selecciona fecha y hora');
      speak('Selecciona fecha y hora');
      return;
    }
    haptic();
    speak('Cita reagendada exitosamente');
    Alert.alert(
      '¡Reagendada!',
      `Tu cita ahora es el ${selectedDay.day} ${selectedDay.date} a las ${selectedTime}`,
      [{ text: 'OK', onPress: () => navigation.goBack() }],
    );
  };

  const canConfirm = selectedDay && selectedTime;

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />
      <AmbientBackground width={width} height={height} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      {/* ── HEADER ── */}
      <Animated.View style={{
        paddingTop: insets.top + s(14),
        paddingHorizontal: s(20),
        paddingBottom: s(10),
        opacity: headerAnim.fade,
        transform: [{ translateY: headerAnim.translateY }],
        ...maxContent,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(14) }}>
          <AnimatedTouchable onPress={() => navigation.goBack()} accessibilityLabel="Volver">
            <GlassCard
              style={{ width: s(44), height: s(44), justifyContent: 'center', alignItems: 'center' }}
              borderColor={`${THEME.gold}15`} borderRadius={s(14)} intensity={14}
            >
              <Ionicons name="arrow-back" size={s(20)} color={THEME.text} />
            </GlassCard>
          </AnimatedTouchable>

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{ fontSize: s(22), fontWeight: '800', color: THEME.text, letterSpacing: 0.3 }}
              numberOfLines={1} maxFontSizeMultiplier={1.2}
            >
              Reagendar
            </Text>
            <Text
              style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }}
              maxFontSizeMultiplier={1.2}
            >
              Selecciona nueva fecha y hora
            </Text>
          </View>

          {/* Calendar badge */}
          <GlassCard
            style={{
              paddingHorizontal: s(12), paddingVertical: s(8),
              flexDirection: 'row', alignItems: 'center', gap: s(6),
            }}
            borderColor={`${THEME.accent2}28`} borderRadius={s(12)} intensity={14}
          >
            <Ionicons name="calendar" size={s(14)} color={THEME.accent2} />
            <Text style={{
              color: THEME.accent2, fontSize: s(11), fontWeight: '800', letterSpacing: 0.3,
            }} maxFontSizeMultiplier={1.1}>
              FEB
            </Text>
          </GlassCard>
        </View>
      </Animated.View>

      {/* ── SCROLL ── */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: s(8), paddingBottom: insets.bottom + s(40) }}
      >
        <View style={{ paddingHorizontal: s(20), ...maxContent }}>

          {/* ═══ CITA ACTUAL ═══ */}
          {appointment && (
            <Animated.View style={{
              opacity: currentAnim.fade,
              transform: [{ translateY: currentAnim.translateY }],
            }}>
              <GlassCard
                style={{ padding: s(16), marginBottom: s(18) }}
                borderColor={`${THEME.accent4}20`} borderRadius={s(18)}
                glowColor={THEME.accent4} intensity={14}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
                  <View style={{
                    width: s(48), height: s(48), borderRadius: s(15),
                    backgroundColor: `${THEME.accent4}14`, borderWidth: 1.5, borderColor: `${THEME.accent4}30`,
                    alignItems: 'center', justifyContent: 'center',
                    ...Platform.select({
                      ios: { shadowColor: THEME.accent4, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10 },
                      android: { elevation: 4 },
                    }),
                  }}>
                    <Ionicons name="swap-horizontal" size={s(22)} color={THEME.accent4} />
                  </View>

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{
                      fontSize: s(10), color: THEME.textMuted, fontWeight: '700',
                      letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: s(4),
                    }} maxFontSizeMultiplier={1.2}>
                      Cita actual
                    </Text>
                    <Text style={{
                      fontWeight: '700', color: THEME.text, fontSize: s(14), letterSpacing: 0.2,
                    }} maxFontSizeMultiplier={1.2}>
                      {appointment.service}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: s(4) }}>
                      <Ionicons name="calendar-outline" size={s(12)} color={THEME.textSec} />
                      <Text style={{ color: THEME.textSec, fontSize: s(12) }} maxFontSizeMultiplier={1.2}>
                        {appointment.date} · {appointment.time}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: s(3) }}>
                      <Ionicons name="person-outline" size={s(12)} color={THEME.textSec} />
                      <Text style={{ color: THEME.textSec, fontSize: s(12) }} maxFontSizeMultiplier={1.2}>
                        con {appointment.barber}
                      </Text>
                    </View>
                  </View>
                </View>
              </GlassCard>
            </Animated.View>
          )}

          {/* ═══ NUEVA FECHA ═══ */}
          <Animated.View style={{
            opacity: daysAnim.fade,
            transform: [{ translateY: daysAnim.translateY }],
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(12) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.accent2, borderRadius: s(2) }} />
              <Ionicons name="calendar-outline" size={s(15)} color={THEME.accent2} />
              <Text style={{
                fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase',
              }} maxFontSizeMultiplier={1.2}>
                Nueva fecha
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: s(8), paddingBottom: s(4) }}
              style={{ marginBottom: s(20) }}
            >
              {DAYS.map((d) => {
                const active = selectedDay?.date === d.date;
                return (
                  <AnimatedTouchable
                    key={d.date}
                    onPress={() => {
                      setSelectedDay(d);
                      setSelectedTime(null);
                      haptic();
                      speak(`${d.day} ${d.date}`);
                    }}
                    accessibilityLabel={`${d.day} ${d.date}`}
                  >
                    {active ? (
                      <LinearGradient
                        colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        style={{
                          width: s(62), paddingVertical: s(14), borderRadius: s(16),
                          alignItems: 'center',
                          ...Platform.select({
                            ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12 },
                            android: { elevation: 8 },
                          }),
                        }}
                      >
                        <Text style={{
                          fontSize: s(11), fontWeight: '700', color: THEME.dark,
                          letterSpacing: 0.3, textTransform: 'uppercase',
                        }} maxFontSizeMultiplier={1.1}>
                          {d.day}
                        </Text>
                        <Text style={{
                          fontSize: s(20), fontWeight: '900', color: THEME.dark, marginTop: s(4),
                        }} maxFontSizeMultiplier={1.1}>
                          {d.date}
                        </Text>
                        <View style={{
                          width: s(6), height: s(6), borderRadius: s(3),
                          backgroundColor: THEME.dark, marginTop: s(6), opacity: 0.4,
                        }} />
                      </LinearGradient>
                    ) : (
                      <GlassCard
                        style={{
                          width: s(62), paddingVertical: s(14), alignItems: 'center',
                        }}
                        borderColor={`${THEME.gold}18`} borderRadius={s(16)} intensity={12}
                      >
                        <Text style={{
                          fontSize: s(11), fontWeight: '700', color: THEME.textMuted,
                          letterSpacing: 0.3, textTransform: 'uppercase',
                        }} maxFontSizeMultiplier={1.1}>
                          {d.day}
                        </Text>
                        <Text style={{
                          fontSize: s(20), fontWeight: '800', color: THEME.text, marginTop: s(4),
                        }} maxFontSizeMultiplier={1.1}>
                          {d.date}
                        </Text>
                        <Text style={{
                          fontSize: s(9), color: THEME.textMuted, marginTop: s(6),
                          fontWeight: '600',
                        }} maxFontSizeMultiplier={1.1}>
                          {d.slots.length} hrs
                        </Text>
                      </GlassCard>
                    )}
                  </AnimatedTouchable>
                );
              })}
            </ScrollView>
          </Animated.View>

          {/* ═══ HORARIOS ═══ */}
          {selectedDay && (
            <Animated.View style={{
              opacity: slotsAnim.fade,
              transform: [{ translateY: slotsAnim.translateY }],
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(12) }}>
                <View style={{ width: s(4), height: s(18), backgroundColor: THEME.accent3, borderRadius: s(2) }} />
                <Ionicons name="time-outline" size={s(15)} color={THEME.accent3} />
                <Text style={{
                  fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                  letterSpacing: 0.4, textTransform: 'uppercase',
                }} maxFontSizeMultiplier={1.2}>
                  Horarios disponibles
                </Text>

                <View style={{ marginLeft: 'auto' }}>
                  <GlassCard
                    style={{ paddingHorizontal: s(10), paddingVertical: s(5) }}
                    borderColor={`${THEME.accent3}25`} borderRadius={s(10)} intensity={10}
                  >
                    <Text style={{
                      color: THEME.accent3, fontSize: s(11), fontWeight: '800',
                    }} maxFontSizeMultiplier={1.1}>
                      {selectedDay.slots.length}
                    </Text>
                  </GlassCard>
                </View>
              </View>

              <GlassCard
                style={{ padding: s(12), marginBottom: s(20) }}
                borderColor={`${THEME.accent3}14`} borderRadius={s(18)} intensity={14}
              >
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: s(8) }}>
                  {selectedDay.slots.map((t) => {
                    const active = selectedTime === t;
                    return (
                      <AnimatedTouchable
                        key={t}
                        onPress={() => {
                          setSelectedTime(t);
                          haptic();
                          speak(`${t} seleccionado`);
                        }}
                        accessibilityLabel={`Hora ${t}`}
                      >
                        {active ? (
                          <LinearGradient
                            colors={[THEME.accent3, '#38D4D9']}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={{
                              paddingVertical: s(12), paddingHorizontal: s(22),
                              borderRadius: s(12), flexDirection: 'row',
                              alignItems: 'center', gap: s(6),
                              ...Platform.select({
                                ios: { shadowColor: THEME.accent3, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10 },
                                android: { elevation: 6 },
                              }),
                            }}
                          >
                            <Ionicons name="checkmark-circle" size={s(14)} color={THEME.dark} />
                            <Text style={{
                              fontWeight: '800', color: THEME.dark, fontSize: s(13), letterSpacing: 0.3,
                            }} maxFontSizeMultiplier={1.1}>
                              {t}
                            </Text>
                          </LinearGradient>
                        ) : (
                          <View style={{
                            paddingVertical: s(12), paddingHorizontal: s(22),
                            borderRadius: s(12), backgroundColor: THEME.glass,
                            borderWidth: 1, borderColor: THEME.glassBorder,
                          }}>
                            <Text style={{
                              fontWeight: '700', color: THEME.text, fontSize: s(13), letterSpacing: 0.3,
                            }} maxFontSizeMultiplier={1.1}>
                              {t}
                            </Text>
                          </View>
                        )}
                      </AnimatedTouchable>
                    );
                  })}
                </View>
              </GlassCard>
            </Animated.View>
          )}

          {/* ═══ RESUMEN DE SELECCIÓN ═══ */}
          {canConfirm && (
            <GlassCard
              style={{ padding: s(14), marginBottom: s(18) }}
              borderColor={`${THEME.success}20`} borderRadius={s(16)}
              glowColor={THEME.success} intensity={12}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
                <Animated.View style={{
                  transform: [{ scale: pulse }],
                  width: s(42), height: s(42), borderRadius: s(13),
                  backgroundColor: `${THEME.success}14`, borderWidth: 1, borderColor: `${THEME.success}30`,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Ionicons name="checkmark-done" size={s(20)} color={THEME.success} />
                </Animated.View>

                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: s(10), color: THEME.textMuted, fontWeight: '700',
                    letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: s(3),
                  }} maxFontSizeMultiplier={1.2}>
                    Nueva cita
                  </Text>
                  <Text style={{
                    fontWeight: '700', color: THEME.success, fontSize: s(14),
                  }} maxFontSizeMultiplier={1.2}>
                    {selectedDay!.day} {selectedDay!.date} · {selectedTime}
                  </Text>
                </View>
              </View>
            </GlassCard>
          )}

          {/* ═══ INFO ═══ */}
          <GlassCard
            style={{
              flexDirection: 'row', alignItems: 'center',
              padding: s(14), gap: s(12), marginBottom: s(22),
            }}
            borderColor={`${THEME.accent1}16`} borderRadius={s(16)} intensity={12}
          >
            <View style={{
              width: s(34), height: s(34), borderRadius: s(11),
              backgroundColor: `${THEME.accent1}14`,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Ionicons name="information-circle-outline" size={s(18)} color={THEME.accent1} />
            </View>
            <Text style={{
              flex: 1, color: THEME.textSec, fontSize: s(12), lineHeight: s(18),
            }} maxFontSizeMultiplier={1.3}>
              Reagendar es gratuito hasta 2 horas antes de la cita original.
            </Text>
          </GlassCard>

          {/* ═══ BOTÓN CONFIRMAR ═══ */}
          <AnimatedTouchable
            onPress={confirm}
            disabled={!canConfirm}
            activeOpacity={0.85}
            accessibilityLabel="Confirmar reagendamiento"
          >
            <LinearGradient
              colors={canConfirm
                ? [THEME.goldLight, THEME.gold, THEME.goldDark]
                : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']
              }
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{
                borderRadius: s(16), paddingVertical: s(16),
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                gap: s(10), minHeight: targets.buttonHeight,
                ...Platform.select({
                  ios: canConfirm ? {
                    shadowColor: THEME.gold, shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.4, shadowRadius: 14,
                  } : {},
                  android: canConfirm ? { elevation: 8 } : { elevation: 0 },
                }),
                borderWidth: canConfirm ? 0 : 1,
                borderColor: THEME.glassBorder,
              }}
            >
              <Ionicons
                name="checkmark-circle"
                size={s(18)}
                color={canConfirm ? THEME.dark : THEME.textMuted}
              />
              <Text style={{
                fontWeight: '800', fontSize: s(14),
                color: canConfirm ? THEME.dark : THEME.textMuted,
                letterSpacing: 0.6,
              }} maxFontSizeMultiplier={1.1}>
                CONFIRMAR REAGENDAMIENTO
              </Text>
            </LinearGradient>
          </AnimatedTouchable>

        </View>
      </ScrollView>
    </View>
  );
}
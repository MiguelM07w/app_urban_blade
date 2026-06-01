import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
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

const TAGS = [
  'Puntual',
  'Limpio',
  'Buena atención',
  'Buen precio',
  'Rápido',
  'Profesional',
  'Ambiente agradable',
];

const RATING_LABELS = ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'];
const RATING_COLORS = ['', THEME.error, THEME.accent4, THEME.warning, THEME.accent2, THEME.success];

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
        Animated.timing(pulse, { toValue: 1.12, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return pulse;
};

// ─── BACKGROUND ───
const AmbientBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const a1 = useFloatAnim(10000);
  const a2 = useFloatAnim(14000);
  const a3 = useFloatAnim(18000);

  const tx1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-20, 22] });
  const ty1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-14, 14] });
  const tx2 = a2.interpolate({ inputRange: [0, 1], outputRange: [18, -18] });
  const ty2 = a2.interpolate({ inputRange: [0, 1], outputRange: [10, -16] });
  const tx3 = a3.interpolate({ inputRange: [0, 1], outputRange: [-16, 20] });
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
          colors={['rgba(232,197,71,0.22)', 'rgba(212,165,116,0.08)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', bottom: h * 0.2, left: -80,
          width: w * 0.6, height: w * 0.6, borderRadius: w,
          opacity: 0.22,
          transform: [{ translateX: tx2 }, { translateY: ty2 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(167,139,250,0.18)', 'rgba(107,143,212,0.06)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', top: h * 0.35, right: -60,
          width: w * 0.5, height: w * 0.5, borderRadius: w,
          opacity: 0.18,
          transform: [{ translateX: tx3 }, { translateY: ty3 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(92,225,230,0.16)', 'rgba(74,232,139,0.05)', 'transparent']}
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

// ─── ANIMATED STAR ───
const AnimatedStar = ({
  index, rating, onPress, size,
}: {
  index: number; rating: number; onPress: () => void; size: number;
}) => {
  const starScale = useRef(new Animated.Value(1)).current;
  const filled = index <= rating;

  useEffect(() => {
    if (filled) {
      Animated.sequence([
        Animated.timing(starScale, { toValue: 1.35, duration: 150, useNativeDriver: true }),
        Animated.spring(starScale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      ]).start();
    }
  }, [filled]);

  return (
    <AnimatedTouchable onPress={onPress} accessibilityLabel={`${index} estrellas`} accessibilityRole="button">
      <Animated.View style={{
        transform: [{ scale: starScale }],
        padding: size * 0.15,
      }}>
        <View style={{
          width: size, height: size, borderRadius: size * 0.3,
          backgroundColor: filled ? `${THEME.accent2}18` : THEME.glass,
          borderWidth: 1.5,
          borderColor: filled ? `${THEME.accent2}40` : THEME.glassBorder,
          alignItems: 'center', justifyContent: 'center',
          ...Platform.select({
            ios: filled ? {
              shadowColor: THEME.accent2,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 10,
            } : {},
            android: filled ? { elevation: 6 } : {},
          }),
        }}>
          <Ionicons
            name={filled ? 'star' : 'star-outline'}
            size={size * 0.5}
            color={filled ? THEME.accent2 : THEME.textMuted}
          />
        </View>
      </Animated.View>
    </AnimatedTouchable>
  );
};

// ─── SCREEN ───
export default function LeaveReviewScreen({ navigation, route }: any) {
  const appointment = route?.params?.appointment;
  const insets = useSafeAreaInsets();
  const { accessibleMode, targets } = useAccessible();
  const { width, height, isTablet, scale } = useResponsive();
  const s = (v: number) => scale(v);

  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [commentFocused, setCommentFocused] = useState(false);

  const headerAnim = useAnimatedEntry(0);
  const serviceAnim = useAnimatedEntry(100);
  const starsAnim = useAnimatedEntry(200);
  const tagsAnim = useAnimatedEntry(300);
  const commentAnim = useAnimatedEntry(400);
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
    speak('Califica tu experiencia. Toca las estrellas y deja un comentario.');
  }, []);

  const toggleTag = (tag: string) => {
    setSelectedTags((p) =>
      p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag],
    );
    haptic();
  };

  const submit = () => {
    if (rating === 0) {
      Alert.alert('Calificación requerida', 'Selecciona al menos una estrella');
      speak('Selecciona una calificación con estrellas');
      return;
    }
    haptic();
    speak('Reseña enviada exitosamente. Gracias por tu opinión.');
    Alert.alert('¡Gracias!', 'Tu reseña ha sido enviada.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const canSubmit = rating > 0;
  const ratingColor = RATING_COLORS[rating] || THEME.textMuted;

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
              Reseña
            </Text>
            <Text
              style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }}
              maxFontSizeMultiplier={1.2}
            >
              Califica tu experiencia
            </Text>
          </View>

          {/* Star badge */}
          <GlassCard
            style={{
              paddingHorizontal: s(12), paddingVertical: s(8),
              flexDirection: 'row', alignItems: 'center', gap: s(6),
            }}
            borderColor={`${THEME.accent2}28`} borderRadius={s(12)} intensity={14}
          >
            <Ionicons name="star" size={s(14)} color={THEME.accent2} />
            <Text style={{
              color: THEME.accent2, fontSize: s(11), fontWeight: '800', letterSpacing: 0.3,
            }} maxFontSizeMultiplier={1.1}>
              {rating > 0 ? `${rating}/5` : '—'}
            </Text>
          </GlassCard>
        </View>
      </Animated.View>

      {/* ── SCROLL ── */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: s(8), paddingBottom: insets.bottom + s(40) }}
      >
        <View style={{ paddingHorizontal: s(20), ...maxContent }}>

          {/* ═══ SERVICIO ═══ */}
          {appointment && (
            <Animated.View style={{
              opacity: serviceAnim.fade,
              transform: [{ translateY: serviceAnim.translateY }],
            }}>
              <GlassCard
                style={{ padding: s(16), marginBottom: s(20) }}
                borderColor={`${THEME.accent5}20`} borderRadius={s(18)}
                glowColor={THEME.accent5} intensity={14}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
                  <View style={{
                    width: s(50), height: s(50), borderRadius: s(16),
                    backgroundColor: `${THEME.accent5}14`,
                    borderWidth: 1.5, borderColor: `${THEME.accent5}30`,
                    alignItems: 'center', justifyContent: 'center',
                    ...Platform.select({
                      ios: { shadowColor: THEME.accent5, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10 },
                      android: { elevation: 4 },
                    }),
                  }}>
                    <Ionicons
                      name={(appointment.icon || 'cut-outline') as any}
                      size={s(22)} color={THEME.accent5}
                    />
                  </View>

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{
                      fontWeight: '700', color: THEME.text, fontSize: s(15), letterSpacing: 0.2,
                    }} maxFontSizeMultiplier={1.2}>
                      {appointment.service}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: s(4) }}>
                      <Ionicons name="person-outline" size={s(12)} color={THEME.textSec} />
                      <Text style={{ color: THEME.textSec, fontSize: s(12) }} maxFontSizeMultiplier={1.2}>
                        con {appointment.barber}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: s(3) }}>
                      <Ionicons name="calendar-outline" size={s(12)} color={THEME.textMuted} />
                      <Text style={{ color: THEME.textMuted, fontSize: s(11) }} maxFontSizeMultiplier={1.2}>
                        {appointment.date} · {appointment.time}
                      </Text>
                    </View>
                  </View>
                </View>
              </GlassCard>
            </Animated.View>
          )}

          {/* ═══ ESTRELLAS ═══ */}
          <Animated.View style={{
            opacity: starsAnim.fade,
            transform: [{ translateY: starsAnim.translateY }],
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(14) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.accent2, borderRadius: s(2) }} />
              <Ionicons name="star-outline" size={s(15)} color={THEME.accent2} />
              <Text style={{
                fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase',
              }} maxFontSizeMultiplier={1.2}>
                ¿Cómo fue tu experiencia?
              </Text>
            </View>

            <GlassCard
              style={{ padding: s(18), marginBottom: s(6), alignItems: 'center' }}
              borderColor={rating > 0 ? `${ratingColor}22` : `${THEME.accent2}14`}
              borderRadius={s(20)}
              glowColor={rating > 0 ? ratingColor : undefined}
              intensity={14}
            >
              <View style={{
                flexDirection: 'row', justifyContent: 'center',
                gap: s(6), marginBottom: s(8),
              }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <AnimatedStar
                    key={i}
                    index={i}
                    rating={rating}
                    size={s(48)}
                    onPress={() => {
                      setRating(i);
                      haptic();
                      speak(`${i} estrellas, ${RATING_LABELS[i]}`);
                    }}
                  />
                ))}
              </View>

              {rating > 0 && (
                <View style={{
                  paddingHorizontal: s(16), paddingVertical: s(6),
                  borderRadius: s(10), backgroundColor: `${ratingColor}14`,
                  borderWidth: 1, borderColor: `${ratingColor}30`,
                  marginTop: s(4),
                }}>
                  <Text style={{
                    color: ratingColor, fontWeight: '800',
                    fontSize: s(13), letterSpacing: 0.3,
                  }} maxFontSizeMultiplier={1.2}>
                    {RATING_LABELS[rating]}
                  </Text>
                </View>
              )}
            </GlassCard>

            {/* Rating dots */}
            <View style={{
              flexDirection: 'row', justifyContent: 'center',
              gap: s(6), marginBottom: s(20),
            }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={{
                  width: s(6), height: s(6), borderRadius: s(3),
                  backgroundColor: i <= rating ? ratingColor : THEME.glassBorder,
                }} />
              ))}
            </View>
          </Animated.View>

          {/* ═══ TAGS ═══ */}
          <Animated.View style={{
            opacity: tagsAnim.fade,
            transform: [{ translateY: tagsAnim.translateY }],
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(12) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.accent3, borderRadius: s(2) }} />
              <Ionicons name="pricetags-outline" size={s(15)} color={THEME.accent3} />
              <Text style={{
                fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase',
              }} maxFontSizeMultiplier={1.2}>
                Tags rápidos
              </Text>

              {selectedTags.length > 0 && (
                <View style={{ marginLeft: 'auto' }}>
                  <GlassCard
                    style={{ paddingHorizontal: s(10), paddingVertical: s(5) }}
                    borderColor={`${THEME.accent3}25`} borderRadius={s(10)} intensity={10}
                  >
                    <Text style={{
                      color: THEME.accent3, fontSize: s(11), fontWeight: '800',
                    }} maxFontSizeMultiplier={1.1}>
                      {selectedTags.length}
                    </Text>
                  </GlassCard>
                </View>
              )}
            </View>

            <View style={{
              flexDirection: 'row', flexWrap: 'wrap',
              gap: s(8), marginBottom: s(22),
            }}>
              {TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <AnimatedTouchable
                    key={tag}
                    onPress={() => toggleTag(tag)}
                    activeOpacity={0.85}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: active }}
                  >
                    {active ? (
                      <LinearGradient
                        colors={[`${THEME.accent3}30`, `${THEME.accent3}18`]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        style={{
                          paddingHorizontal: s(16), paddingVertical: s(10),
                          borderRadius: s(14), flexDirection: 'row',
                          alignItems: 'center', gap: s(6),
                          borderWidth: 1.5, borderColor: `${THEME.accent3}50`,
                        }}
                      >
                        <Ionicons name="checkmark-circle" size={s(14)} color={THEME.accent3} />
                        <Text style={{
                          fontWeight: '700', color: THEME.accent3,
                          fontSize: s(13), letterSpacing: 0.2,
                        }} maxFontSizeMultiplier={1.2}>
                          {tag}
                        </Text>
                      </LinearGradient>
                    ) : (
                      <View style={{
                        paddingHorizontal: s(16), paddingVertical: s(10),
                        borderRadius: s(14), backgroundColor: THEME.glass,
                        borderWidth: 1, borderColor: THEME.glassBorder,
                      }}>
                        <Text style={{
                          fontWeight: '600', color: THEME.textSec,
                          fontSize: s(13), letterSpacing: 0.2,
                        }} maxFontSizeMultiplier={1.2}>
                          {tag}
                        </Text>
                      </View>
                    )}
                  </AnimatedTouchable>
                );
              })}
            </View>
          </Animated.View>

          {/* ═══ COMENTARIO ═══ */}
          <Animated.View style={{
            opacity: commentAnim.fade,
            transform: [{ translateY: commentAnim.translateY }],
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(12) }}>
              <View style={{ width: s(4), height: s(18), backgroundColor: THEME.accent1, borderRadius: s(2) }} />
              <Ionicons name="chatbubble-outline" size={s(15)} color={THEME.accent1} />
              <Text style={{
                fontSize: s(13), fontWeight: '700', color: THEME.textSec,
                letterSpacing: 0.4, textTransform: 'uppercase',
              }} maxFontSizeMultiplier={1.2}>
                Comentario
              </Text>

              {comment.length > 0 && (
                <View style={{ marginLeft: 'auto' }}>
                  <Text style={{
                    color: THEME.textMuted, fontSize: s(11), fontWeight: '600',
                  }} maxFontSizeMultiplier={1.1}>
                    {comment.length} caracteres
                  </Text>
                </View>
              )}
            </View>

            <GlassCard
              style={{
                marginBottom: s(22),
                ...(commentFocused ? {
                  borderColor: accessibleMode ? THEME.accent1 : `${THEME.accent1}40`,
                  borderWidth: accessibleMode ? 3 : 1.5,
                } : {}),
              }}
              borderColor={`${THEME.accent1}18`}
              borderRadius={s(18)}
              glowColor={commentFocused ? THEME.accent1 : undefined}
              intensity={14}
            >
              <TextInput
                style={{
                  paddingHorizontal: s(16),
                  paddingVertical: s(14),
                  color: THEME.text,
                  fontSize: s(14),
                  minHeight: s(120),
                  textAlignVertical: 'top',
                  lineHeight: s(22),
                }}
                placeholder="Cuéntanos tu experiencia..."
                placeholderTextColor={THEME.textMuted}
                value={comment}
                onChangeText={setComment}
                onFocus={() => {
                  setCommentFocused(true);
                  speak('Campo de comentario. Escribe tu experiencia.');
                }}
                onBlur={() => setCommentFocused(false)}
                multiline
                numberOfLines={4}
                maxFontSizeMultiplier={1.3}
                accessibilityLabel="Comentario"
              />
            </GlassCard>

            {/* ═══ RESUMEN ═══ */}
            {canSubmit && (
              <GlassCard
                style={{ padding: s(14), marginBottom: s(18) }}
                borderColor={`${THEME.success}18`} borderRadius={s(16)}
                glowColor={THEME.success} intensity={12}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
                  <Animated.View style={{
                    transform: [{ scale: pulse }],
                    width: s(42), height: s(42), borderRadius: s(13),
                    backgroundColor: `${THEME.success}14`,
                    borderWidth: 1, borderColor: `${THEME.success}30`,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Ionicons name="checkmark-done" size={s(20)} color={THEME.success} />
                  </Animated.View>

                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontSize: s(10), color: THEME.textMuted, fontWeight: '700',
                      letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: s(3),
                    }} maxFontSizeMultiplier={1.2}>
                      Resumen de reseña
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
                      <View style={{ flexDirection: 'row', gap: s(2) }}>
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Ionicons
                            key={i}
                            name={i <= rating ? 'star' : 'star-outline'}
                            size={s(12)}
                            color={i <= rating ? THEME.accent2 : THEME.textMuted}
                          />
                        ))}
                      </View>
                      <Text style={{
                        color: THEME.success, fontSize: s(12), fontWeight: '700',
                      }} maxFontSizeMultiplier={1.2}>
                        {RATING_LABELS[rating]}
                      </Text>
                      {selectedTags.length > 0 && (
                        <Text style={{ color: THEME.textMuted, fontSize: s(11) }} maxFontSizeMultiplier={1.1}>
                          · {selectedTags.length} tags
                        </Text>
                      )}
                    </View>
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
              borderColor={`${THEME.gold}14`} borderRadius={s(16)} intensity={12}
            >
              <View style={{
                width: s(34), height: s(34), borderRadius: s(11),
                backgroundColor: `${THEME.gold}12`,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Ionicons name="bulb-outline" size={s(17)} color={THEME.gold} />
              </View>
              <Text style={{
                flex: 1, color: THEME.textSec, fontSize: s(12), lineHeight: s(18),
              }} maxFontSizeMultiplier={1.3}>
                Tu opinión nos ayuda a mejorar. Las reseñas son visibles para otros clientes.
              </Text>
            </GlassCard>

            {/* ═══ BOTÓN ENVIAR ═══ */}
            <AnimatedTouchable
              onPress={submit}
              disabled={!canSubmit}
              activeOpacity={0.85}
              accessibilityLabel="Enviar reseña"
            >
              <LinearGradient
                colors={canSubmit
                  ? [THEME.goldLight, THEME.gold, THEME.goldDark]
                  : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']
                }
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: s(16), paddingVertical: s(16),
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                  gap: s(10), minHeight: targets.buttonHeight,
                  ...Platform.select({
                    ios: canSubmit ? {
                      shadowColor: THEME.gold, shadowOffset: { width: 0, height: 6 },
                      shadowOpacity: 0.4, shadowRadius: 14,
                    } : {},
                    android: canSubmit ? { elevation: 8 } : { elevation: 0 },
                  }),
                  borderWidth: canSubmit ? 0 : 1,
                  borderColor: THEME.glassBorder,
                }}
              >
                <Ionicons
                  name="send"
                  size={s(18)}
                  color={canSubmit ? THEME.dark : THEME.textMuted}
                />
                <Text style={{
                  fontWeight: '800', fontSize: s(14),
                  color: canSubmit ? THEME.dark : THEME.textMuted,
                  letterSpacing: 0.6,
                }} maxFontSizeMultiplier={1.1}>
                  ENVIAR RESEÑA
                </Text>
              </LinearGradient>
            </AnimatedTouchable>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}
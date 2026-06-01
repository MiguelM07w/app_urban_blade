import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Alert,
  ActivityIndicator, Platform, KeyboardAvoidingView, Keyboard,
  Animated, useWindowDimensions, StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import Voice from '@react-native-voice/voice';
import { useAuth, UserRole } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Path, Defs, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
// 🎨 THEME — EXACTAMENTE igual que WelcomeScreen
// ═══════════════════════════════════════════════════════════════
const THEME = {
  dark: '#06090F',
  darkAlt: '#0C1117',
  surface: '#111820',
  surfaceLight: '#1A2332',
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.08)',
  glassInput: 'rgba(255,255,255,0.04)',
  glassInputFocus: 'rgba(255,255,255,0.06)',
  glassInputBorder: 'rgba(255,255,255,0.07)',
  gold: '#D4A574',
  goldLight: '#E8C9A0',
  goldDark: '#B8895A',
  text: '#F5F0EB',
  textSecondary: 'rgba(245,240,235,0.60)',
  textMuted: 'rgba(245,240,235,0.30)',
  accent1: '#6B8FD4',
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
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 1000, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 900, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { fade, translateY };
};

const useContinuousWave = (duration = 8000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })
    ).start();
  }, []);
  return anim;
};

// ═══════════════════════════════════════════════════════════════
// 🌊 WAVE BACKGROUND — Mismo que WelcomeScreen
// ═══════════════════════════════════════════════════════════════
const WaveBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousWave(14000);
  const wave2 = useContinuousWave(18000);

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -20, -40, -20, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 15, 30, 15, 0],
  });

  const svgW = w + 100;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={{
        position: 'absolute', bottom: 0, left: -50,
        transform: [{ translateX: tx1 }], opacity: 0.5,
      }}>
        <Svg width={svgW} height={h * 0.3} viewBox={`0 0 ${svgW} ${h * 0.3}`}>
          <Defs>
            <SvgLinearGradient id="rw1" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.12} Q${svgW * 0.15},${h * 0.04} ${svgW * 0.3},${h * 0.12} T${svgW * 0.6},${h * 0.1} T${svgW},${h * 0.12} L${svgW},${h * 0.3} L0,${h * 0.3} Z`}
            fill="url(#rw1)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute', top: 0, left: -40,
        transform: [{ translateX: tx2 }], opacity: 0.35,
      }}>
        <Svg width={svgW} height={h * 0.2} viewBox={`0 0 ${svgW} ${h * 0.2}`}>
          <Defs>
            <SvgLinearGradient id="rw2" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.12} Q${svgW * 0.25},${h * 0.18} ${svgW * 0.5},${h * 0.1} T${svgW},${h * 0.15} L${svgW},0 L0,0 Z`}
            fill="url(#rw2)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute', top: h * 0.4, left: -50,
        transform: [{ translateX: tx1 }], opacity: 0.2,
      }}>
        <Svg width={svgW} height={80} viewBox={`0 0 ${svgW} 80`}>
          <Path
            d={`M0,40 Q${svgW * 0.12},15 ${svgW * 0.25},40 T${svgW * 0.5},40 T${svgW * 0.75},40 T${svgW},40`}
            stroke={THEME.gold} strokeWidth="1" strokeOpacity="0.08" fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 💫 GLOW ORB
// ═══════════════════════════════════════════════════════════════
const GlowOrb = ({ size, top, left, right, bottom, color = THEME.gold, delay: d = 0 }: any) => {
  const glow = useRef(new Animated.Value(0.05)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 0.15, duration: 4000 + d, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.05, duration: 4000 + d, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <Animated.View style={{
      position: 'absolute', width: size, height: size, borderRadius: size / 2,
      backgroundColor: color, opacity: glow, top, left, right, bottom,
    }} />
  );
};

// ═══════════════════════════════════════════════════════════════
// 🪟 GLASS CARD — Mismo que WelcomeScreen
// ═══════════════════════════════════════════════════════════════
const GlassCard = ({ children, style, intensity = 20, borderColor, borderRadius: br = 24, glowColor, ...rest }: any) => {
  const isIOS = Platform.OS === 'ios';
  const containerStyle = [{
    borderRadius: br, overflow: 'hidden' as const,
    borderWidth: 1, borderColor: borderColor || THEME.glassBorder,
    ...Platform.select({
      ios: {
        shadowColor: glowColor || '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: glowColor ? 0.2 : 0.15,
        shadowRadius: 24,
      },
      android: { elevation: 8 },
    }),
  }, style];

  if (isIOS) {
    return (
      <View style={containerStyle} {...rest}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: THEME.glass }]} />
        <LinearGradient
          colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.01)', 'transparent']}
          style={[StyleSheet.absoluteFill, { height: '40%' }]}
        />
        {children}
      </View>
    );
  }

  return (
    <View style={containerStyle} {...rest}>
      <LinearGradient
        colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)', 'rgba(255,255,255,0.01)']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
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
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        onPressIn={() => !disabled && Animated.spring(sc, { toValue: 0.96, friction: 5, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(sc, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start()}
        activeOpacity={0.85}
        style={style}
        {...rest}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📋 FIELD CONFIG
// ═══════════════════════════════════════════════════════════════
type FieldKey = 'name' | 'email' | 'phone' | 'password' | 'confirm';

const FIELD_META: {
  key: FieldKey; label: string; placeholder: string;
  icon: keyof typeof Ionicons.glyphMap; keyboard: string;
  canDictate: boolean; voiceGuide: string;
}[] = [
  { key: 'name', label: 'Nombre completo', placeholder: 'Ej. Carlos López', icon: 'person-outline', keyboard: 'default', canDictate: true, voiceGuide: 'Campo nombre completo. Toca el micrófono para dictar tu nombre, o escríbelo con el teclado.' },
  { key: 'email', label: 'Correo electrónico', placeholder: 'correo@ejemplo.com', icon: 'mail-outline', keyboard: 'email-address', canDictate: true, voiceGuide: 'Campo correo electrónico. Toca el micrófono para dictar tu correo, o escríbelo con el teclado.' },
  { key: 'phone', label: 'Teléfono (opcional)', placeholder: '+52 722 000 0000', icon: 'call-outline', keyboard: 'phone-pad', canDictate: true, voiceGuide: 'Campo teléfono. Toca el micrófono para dictar tu número, o escríbelo con el teclado.' },
  { key: 'password', label: 'Contraseña', placeholder: 'Mínimo 8 caracteres', icon: 'lock-closed-outline', keyboard: 'default', canDictate: false, voiceGuide: 'Campo contraseña. Escribe tu contraseña con el teclado. El dictado por voz no está disponible aquí por seguridad.' },
  { key: 'confirm', label: 'Confirmar contraseña', placeholder: 'Repite tu contraseña', icon: 'lock-closed-outline', keyboard: 'default', canDictate: false, voiceGuide: 'Campo confirmar contraseña. Repite tu contraseña con el teclado.' },
];

// ═══════════════════════════════════════════════════════════════
// 🏠 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function RegisterScreen({ navigation }: any) {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();

  const {
    accessibleMode, toggleAccessibleMode, hc,
    fontSize: fs, targets, focusStyle,
  } = useAccessible();

  /* ── State ── */
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [role, setRole] = useState<UserRole>('client');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});

  /* ── Voice state ── */
  const [isListening, setIsListening] = useState(false);
  const [activeDictField, setActiveDictField] = useState<FieldKey | null>(null);

  /* ── Refs ── */
  const scrollRef = useRef<ScrollView>(null);
  const fieldRefs = useRef<Record<string, TextInput | null>>({});
  const fieldLayoutY = useRef<Record<string, number>>({});
  const activeFieldRef = useRef<FieldKey | null>(null);
  const formRef = useRef(form);
  const accessibleRef = useRef(accessibleMode);

  useEffect(() => { formRef.current = form; }, [form]);
  useEffect(() => { accessibleRef.current = accessibleMode; }, [accessibleMode]);

  /* ── Entry animations ── */
  const headerAnim = useAnimatedEntry(100);
  const logoAnim = useAnimatedEntry(200);
  const roleAnim = useAnimatedEntry(350);
  const formAnim = useAnimatedEntry(500);
  const btnAnim = useAnimatedEntry(700);
  const footerAnim = useAnimatedEntry(850);

  /* ════════════════════════════════════════
     VOICE SETUP
     ════════════════════════════════════════ */
  useEffect(() => {
    Voice.onSpeechStart = () => setIsListening(true);
    Voice.onSpeechEnd = () => setIsListening(false);

    Voice.onSpeechPartialResults = (e: any) => {
      if (e.value?.length > 0 && activeFieldRef.current) {
        const field = activeFieldRef.current;
        setForm(p => ({ ...p, [field]: e.value[0] }));
      }
    };

    Voice.onSpeechResults = (e: any) => {
      if (e.value?.length > 0 && activeFieldRef.current) {
        const field = activeFieldRef.current;
        setForm(p => ({ ...p, [field]: e.value[0] }));
        setTimeout(() => {
          if (accessibleRef.current) {
            Speech.speak(`Se ingresó: ${e.value[0]}`, { language: 'es-MX', rate: 0.9 });
          }
        }, 300);
      }
      setIsListening(false);
    };

    Voice.onSpeechError = () => {
      setIsListening(false);
      if (accessibleRef.current) {
        Speech.speak('No se reconoció la voz. Intenta de nuevo.', { language: 'es-MX', rate: 0.9 });
      }
    };

    return () => {
      Voice.destroy().then(() => Voice.removeAllListeners()).catch(() => {});
    };
  }, []);

  const startDictation = useCallback(async (field: FieldKey) => {
    try {
      activeFieldRef.current = field;
      setActiveDictField(field);
      await Voice.start('es-MX');
    } catch {
      try { await Voice.start('es-ES'); } catch {
        if (accessibleRef.current) Speech.speak('No se pudo iniciar el dictado.', { language: 'es-MX' });
      }
    }
  }, []);

  const stopDictation = useCallback(async () => {
    try { await Voice.stop(); } catch {}
    activeFieldRef.current = null;
    setActiveDictField(null);
    setIsListening(false);
  }, []);

  /* ════════════════════════════════════════
     ANIMATED GLOWS (accesibilidad)
     ════════════════════════════════════════ */
  const glows = useRef<Record<string, Animated.Value>>({});
  FIELD_META.forEach(f => {
    if (!glows.current[f.key]) glows.current[f.key] = new Animated.Value(0);
  });

  useEffect(() => {
    FIELD_META.forEach(f => {
      Animated.timing(glows.current[f.key], {
        toValue: focusedField === f.key ? 1 : 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });
  }, [focusedField]);

  const makeGlowStyle = (key: string) =>
    accessibleMode
      ? {
          borderColor: glows.current[key].interpolate({
            inputRange: [0, 1],
            outputRange: [THEME.glassBorder, THEME.gold],
          }),
          shadowColor: THEME.gold,
          shadowOpacity: glows.current[key].interpolate({ inputRange: [0, 1], outputRange: [0, 0.6] }),
          shadowRadius: glows.current[key].interpolate({ inputRange: [0, 1], outputRange: [0, 8] }),
          elevation: glows.current[key].interpolate({ inputRange: [0, 1], outputRange: [0, 6] }),
          borderWidth: glows.current[key].interpolate({ inputRange: [0, 1], outputRange: [1.5, 3] }),
        }
      : {};

  /* ════════════════════════════════════════
     HAPTICS
     ════════════════════════════════════════ */
  const haptic = (type: 'light' | 'medium' | 'heavy' | 'error' | 'success') => {
    if (!accessibleMode) return;
    try {
      switch (type) {
        case 'light': Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); break;
        case 'medium': Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); break;
        case 'heavy': Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); break;
        case 'error': Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); break;
        case 'success': Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); break;
      }
    } catch {}
  };

  /* ════════════════════════════════════════
     SCROLL & FOCUS
     ════════════════════════════════════════ */
  const scrollToField = (key: string) => {
    setTimeout(() => {
      const y = fieldLayoutY.current[key];
      if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, y - 80), animated: true });
    }, 300);
  };

  const onFieldFocus = (key: FieldKey) => {
    setFocusedField(key);
    haptic('light');
    scrollToField(key);
    if (accessibleMode) {
      const meta = FIELD_META.find(f => f.key === key);
      if (meta) setTimeout(() => Speech.speak(meta.voiceGuide, { language: 'es-MX', rate: 0.9 }), 500);
    }
  };

  const onFieldBlur = (key: FieldKey) => {
    if (focusedField === key) setFocusedField(null);
    if (isListening && activeDictField === key) stopDictation();
  };

  /* ════════════════════════════════════════
     MIC
     ════════════════════════════════════════ */
  const handleMicPress = (field: FieldKey) => {
    haptic('medium');
    const meta = FIELD_META.find(f => f.key === field);

    if (!meta?.canDictate) {
      if (accessibleMode) Speech.speak('El dictado no está disponible para este campo por seguridad.', { language: 'es-MX', rate: 0.9 });
      return;
    }

    if (isListening && activeDictField === field) { stopDictation(); return; }
    if (isListening) stopDictation();

    if (accessibleMode) {
      Speech.speak('Escuchando. Dicta tu ' + meta.label.toLowerCase() + '.', {
        language: 'es-MX', rate: 0.9,
        onDone: () => startDictation(field),
      });
    } else {
      startDictation(field);
    }
  };

  /* ════════════════════════════════════════
     VALIDATION & REGISTER
     ════════════════════════════════════════ */
  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = 'El nombre es obligatorio';
    if (!form.email.trim()) e.email = 'El correo es obligatorio';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Ingresa un correo válido';
    if (!form.password) e.password = 'La contraseña es obligatoria';
    else if (form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    if (form.password !== form.confirm) e.confirm = 'Las contraseñas no coinciden';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    Keyboard.dismiss();
    haptic('heavy');
    if (!validate()) {
      haptic('error');
      if (accessibleMode) {
        const msgs = Object.values(errors).filter(Boolean);
        Speech.speak(`Error. ${msgs.join('. ')}`, { language: 'es-MX', rate: 0.9 });
      }
      return;
    }
    setLoading(true);
    try {
      await login(form.email, form.password, role);
      haptic('success');
      if (accessibleMode) Speech.speak('Cuenta creada exitosamente', { language: 'es-MX' });
    } catch {
      haptic('error');
      Alert.alert('Error', 'No se pudo crear la cuenta');
      if (accessibleMode) Speech.speak('Error al crear la cuenta.', { language: 'es-MX' });
    } finally {
      setLoading(false);
    }
  };

  /* ════════════════════════════════════════
     SIZING — Todo usa THEME directamente
     ════════════════════════════════════════ */
  const s = (base: number) => scale(accessibleMode ? base * 1.3 : base);
  const brandSize = fs.brand;
  const titleSize = fs.xl;
  const labelSize = fs.sm;
  const inputSize = fs.lg;
  const btnTextSize = fs.lg;
  const roleTextSize = s(14);
  const roleIconSize = s(20);
  const footerSize = s(13);
  const iconSize = s(18);
  const contentMaxWidth = isTablet ? 520 : undefined;
  const fieldOrder: FieldKey[] = ['name', 'email', 'phone', 'password', 'confirm'];

  /* ════════════════════════════════════════
     INPUT STYLE — Colores THEME directos
     ════════════════════════════════════════ */
  const getInputWrapStyle = (key: FieldKey) => {
    const isFocused = focusedField === key;
    const hasError = !!errors[key];

    const base: any = {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: THEME.glassInput,
      borderRadius: s(14),
      borderWidth: 1.5,
      borderColor: THEME.glassInputBorder,
      paddingHorizontal: s(16),
      overflow: 'hidden' as const,
      minHeight: targets.inputHeight,
    };

    if (accessibleMode) {
      return [base, makeGlowStyle(key), hasError && { borderColor: THEME.error }];
    }

    if (hasError) {
      return [base, {
        borderColor: `${THEME.error}80`,
        backgroundColor: `${THEME.error}08`,
        ...Platform.select({
          ios: { shadowColor: THEME.error, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 10 },
          android: { elevation: 2 },
        }),
      }];
    }

    if (isFocused) {
      return [base, {
        borderColor: `${THEME.gold}70`,
        backgroundColor: THEME.glassInputFocus,
        ...Platform.select({
          ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 16 },
          android: { elevation: 4 },
        }),
      }];
    }

    return [base];
  };

  /* ════════════════════════════════════════
     RENDER
     ════════════════════════════════════════ */
  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      {/* ══════ BACKGROUND — Mismo que WelcomeScreen ══════ */}
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#070A10', THEME.dark]}
        locations={[0, 0.2, 0.5, 0.8, 1]}
        style={StyleSheet.absoluteFill}
      />
      <WaveBackground width={width} height={height * 2} />
      <GlowOrb size={s(240)} top={-80} right={-70} color={THEME.gold} delay={0} />
      <GlowOrb size={s(180)} bottom={height * 0.25} left={-90} color={THEME.accent1} delay={2000} />
      <GlowOrb size={s(140)} bottom={-40} right={-40} color={THEME.gold} delay={3500} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{
              flexGrow: 1,
              paddingTop: insets.top + s(8),
              paddingBottom: insets.bottom + 200,
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            showsVerticalScrollIndicator={false}
            bounces={false}
            automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          >
            <View style={{
              alignSelf: 'center', width: '100%',
              maxWidth: contentMaxWidth,
              paddingHorizontal: isSmall ? s(8) : 0,
            }}>

              {/* ═══════════ HEADER ═══════════ */}
              <Animated.View style={{
                opacity: headerAnim.fade,
                transform: [{ translateY: headerAnim.translateY }],
                flexDirection: 'row', alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: s(20), paddingBottom: s(8), paddingTop: s(4),
              }}>
                <AnimatedTouchable
                  onPress={() => { haptic('light'); navigation.goBack(); }}
                  style={{
                    width: s(46), height: s(46), borderRadius: s(15),
                    alignItems: 'center', justifyContent: 'center',
                    backgroundColor: THEME.glass,
                    borderWidth: 1, borderColor: THEME.glassBorder,
                    ...Platform.select({
                      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10 },
                      android: { elevation: 4 },
                    }),
                  }}
                  hitSlop={targets.hitSlop}
                  accessibilityRole="button"
                  accessibilityLabel="Volver al login"
                  accessibilityHint="Doble toque para regresar"
                >
                  <Ionicons name="arrow-back" size={iconSize} color={THEME.text} />
                </AnimatedTouchable>

                <Text style={{
                  fontWeight: '700', color: THEME.text,
                  fontSize: titleSize, letterSpacing: 0.5,
                }}
                  accessibilityRole="header"
                  maxFontSizeMultiplier={1.3}
                  allowFontScaling
                >
                  Crear Cuenta
                </Text>
                <View style={{ width: s(46) }} />
              </Animated.View>

              {/* ═══════════ LOGO ═══════════ */}
              <Animated.View
                style={{
                  opacity: logoAnim.fade,
                  transform: [{ translateY: logoAnim.translateY }],
                  flexDirection: 'row', alignItems: 'center', gap: s(12),
                  paddingHorizontal: s(24),
                  marginTop: s(10), marginBottom: s(22),
                }}
                accessibilityRole="header"
                accessibilityLabel="Urban Blade"
              >
                <GlassCard
                  style={{
                    width: s(46), height: s(46),
                    justifyContent: 'center', alignItems: 'center',
                  }}
                  borderColor={`${THEME.gold}25`}
                  borderRadius={s(14)}
                  glowColor={THEME.gold}
                  intensity={18}
                >
                  <Ionicons name="cut" size={s(22)} color={THEME.gold} />
                </GlassCard>
                <Text style={{
                  fontWeight: '800', color: THEME.gold,
                  letterSpacing: 5, fontSize: brandSize,
                }}
                  maxFontSizeMultiplier={1.3}
                  allowFontScaling
                >
                  URBAN BLADE
                </Text>
              </Animated.View>

              {/* ═══════════ ROLE SELECTOR ═══════════ */}
              <Animated.View style={{
                opacity: roleAnim.fade,
                transform: [{ translateY: roleAnim.translateY }],
                paddingHorizontal: s(24),
                marginBottom: s(22),
              }}>
                {/* Label */}
                <View style={{
                  flexDirection: 'row', alignItems: 'center',
                  gap: s(8), marginBottom: s(12), paddingLeft: s(4),
                }}>
                  <Ionicons name="people-outline" size={s(11)} color={THEME.gold} />
                  <Text style={{
                    fontSize: s(11), fontWeight: '700',
                    color: THEME.textSecondary,
                    letterSpacing: 1, textTransform: 'uppercase',
                  }}>
                    Tipo de cuenta
                  </Text>
                </View>

                {/* Buttons */}
                <View
                  style={{ flexDirection: 'row', gap: s(14) }}
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Tipo de cuenta"
                >
                  {(['client', 'barber'] as UserRole[]).map(r => {
                    const isActive = role === r;
                    const label = r === 'client' ? 'Cliente' : 'Barbero';
                    const roleIcon = r === 'client' ? 'person-outline' : 'cut-outline';

                    return (
                      <AnimatedTouchable
                        key={r}
                        onPress={() => {
                          haptic('medium');
                          setRole(r);
                          if (accessibleMode) Speech.speak(`Tipo de cuenta: ${label}`, { language: 'es-MX' });
                        }}
                        style={{
                          flex: 1,
                          borderRadius: s(18),
                          overflow: 'hidden',
                          minHeight: Math.max(targets.roleHeight, s(60)),
                        }}
                        hitSlop={targets.hitSlop}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: isActive }}
                        accessibilityLabel={`Cuenta de ${label}`}
                        accessibilityHint={r === 'client' ? 'Para reservar citas' : 'Para gestionar tus servicios'}
                      >
                        {isActive ? (
                          <View style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: s(10),
                            paddingVertical: s(18),
                            paddingHorizontal: s(22),
                            backgroundColor: THEME.gold,
                            borderRadius: s(18),
                            borderWidth: 1.5,
                            borderColor: THEME.gold,
                            ...Platform.select({
                              ios: {
                                shadowColor: THEME.gold,
                                shadowOffset: { width: 0, height: 8 },
                                shadowOpacity: 0.45,
                                shadowRadius: 20,
                              },
                              android: { elevation: 12 },
                            }),
                            ...(accessibleMode ? {
                              borderWidth: focusStyle.borderWidth,
                              shadowColor: focusStyle.shadowColor,
                              shadowOpacity: focusStyle.shadowOpacity,
                              shadowRadius: focusStyle.shadowRadius,
                              elevation: focusStyle.elevation,
                            } : {}),
                          }}>
                            <LinearGradient
                              colors={[`${THEME.goldLight}40`, 'transparent']}
                              style={{
                                position: 'absolute', top: 0,
                                left: 0, right: 0, height: s(3),
                                borderTopLeftRadius: s(18),
                                borderTopRightRadius: s(18),
                              }}
                            />
                            <Ionicons name={roleIcon as any} size={roleIconSize} color={THEME.dark} />
                            <Text style={{
                              fontSize: roleTextSize, fontWeight: '800',
                              color: THEME.dark, letterSpacing: 0.6,
                            }} maxFontSizeMultiplier={1.3}>
                              {label}
                            </Text>
                          </View>
                        ) : (
                          <GlassCard
                            style={{
                              flex: 1,
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: s(10),
                              paddingVertical: s(18),
                              paddingHorizontal: s(22),
                            }}
                            borderColor={`${THEME.gold}30`}
                            borderRadius={s(18)}
                            intensity={18}
                          >
                            <Ionicons name={roleIcon as any} size={roleIconSize} color={THEME.gold} />
                            <Text style={{
                              fontSize: roleTextSize, fontWeight: '600',
                              color: THEME.gold, letterSpacing: 0.4,
                            }} maxFontSizeMultiplier={1.3}>
                              {label}
                            </Text>
                          </GlassCard>
                        )}
                      </AnimatedTouchable>
                    );
                  })}
                </View>
              </Animated.View>

              {/* ═══════════ FORM ═══════════ */}
              <Animated.View style={{
                opacity: formAnim.fade,
                transform: [{ translateY: formAnim.translateY }],
                paddingHorizontal: s(24),
              }}>
                <GlassCard
                  style={{ padding: s(24) }}
                  borderColor={`${THEME.gold}10`}
                  glowColor={THEME.gold}
                  borderRadius={s(26)}
                  intensity={22}
                >
                  {/* Top accent — same as WelcomeScreen contact form */}
                  <LinearGradient
                    colors={[`${THEME.gold}00`, `${THEME.gold}20`, `${THEME.gold}00`]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{
                      position: 'absolute', top: 0,
                      left: s(30), right: s(30), height: 2, borderRadius: 1,
                    }}
                  />

                  <View style={{ gap: s(16) }}>
                    {fieldOrder.map((key, index) => {
                      const meta = FIELD_META.find(f => f.key === key)!;
                      const isFocused = focusedField === key;
                      const hasError = !!errors[key];
                      const isPassword = key === 'password' || key === 'confirm';
                      const isListeningThis = isListening && activeDictField === key;

                      return (
                        <View
                          key={key}
                          style={{ gap: s(8) }}
                          onLayout={e => { fieldLayoutY.current[key] = e.nativeEvent.layout.y; }}
                        >
                          {/* Label */}
                          <Text
                            style={{
                              color: THEME.textSecondary,
                              fontWeight: '700',
                              fontSize: labelSize,
                              textTransform: 'uppercase',
                              letterSpacing: 1,
                            }}
                            nativeID={`lbl-${key}`}
                            maxFontSizeMultiplier={1.3}
                            allowFontScaling
                          >
                            <Ionicons name={meta.icon} size={s(10)} color={THEME.gold} />
                            {'  '}{meta.label}
                          </Text>

                          {/* Input */}
                          <Animated.View style={getInputWrapStyle(key)}>
                            <Ionicons
                              name={meta.icon}
                              size={iconSize}
                              color={
                                isFocused ? THEME.gold
                                : hasError ? THEME.error
                                : `${THEME.text}40`
                              }
                              style={{ marginRight: s(12), opacity: isFocused ? 1 : 0.6 }}
                            />

                            <TextInput
                              ref={r => { fieldRefs.current[key] = r; }}
                              style={{
                                flex: 1,
                                color: THEME.text,
                                fontSize: inputSize,
                                paddingVertical: s(14),
                                fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
                              }}
                              placeholder={meta.placeholder}
                              placeholderTextColor={THEME.textMuted}
                              value={(form as any)[key]}
                              onChangeText={v => {
                                setForm(p => ({ ...p, [key]: v }));
                                if (errors[key]) setErrors(p => ({ ...p, [key]: undefined }));
                              }}
                              onFocus={() => onFieldFocus(key)}
                              onBlur={() => onFieldBlur(key)}
                              keyboardType={meta.keyboard as any}
                              autoCapitalize={key === 'name' ? 'words' : 'none'}
                              autoCorrect={false}
                              secureTextEntry={isPassword && !showPwd}
                              returnKeyType={key === 'confirm' ? 'done' : 'next'}
                              blurOnSubmit={key === 'confirm'}
                              onSubmitEditing={() => {
                                if (key === 'confirm') handleRegister();
                                else {
                                  const next = index + 1;
                                  if (next < fieldOrder.length) fieldRefs.current[fieldOrder[next]]?.focus();
                                }
                              }}
                              accessibilityLabelledBy={`lbl-${key}`}
                              accessibilityLabel={meta.label}
                              accessibilityHint={meta.canDictate ? 'Escribe o toca el micrófono para dictar' : 'Escribe con el teclado'}
                              maxFontSizeMultiplier={1.4}
                              allowFontScaling
                            />

                            {/* Eye toggle */}
                            {key === 'password' && (
                              <TouchableOpacity
                                onPress={() => {
                                  haptic('light');
                                  setShowPwd(!showPwd);
                                  if (accessibleMode) Speech.speak(showPwd ? 'Contraseña oculta' : 'Contraseña visible', { language: 'es-MX' });
                                }}
                                style={{
                                  padding: s(8), borderRadius: s(10),
                                  backgroundColor: THEME.glassInput,
                                  marginLeft: s(4),
                                }}
                                hitSlop={targets.hitSlop}
                                accessibilityRole="button"
                                accessibilityLabel={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                              >
                                <Ionicons
                                  name={showPwd ? 'eye-off-outline' : 'eye-outline'}
                                  size={iconSize}
                                  color={`${THEME.text}50`}
                                />
                              </TouchableOpacity>
                            )}

                            {/* Mic */}
                            {meta.canDictate && (
                              <TouchableOpacity
                                style={{
                                  width: s(38), height: s(38), borderRadius: s(12),
                                  alignItems: 'center', justifyContent: 'center',
                                  marginLeft: s(6), borderWidth: 1,
                                  ...(isListeningThis ? {
                                    backgroundColor: `${THEME.gold}20`,
                                    borderColor: `${THEME.gold}50`,
                                    ...Platform.select({
                                      ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.35, shadowRadius: 14 },
                                      android: { elevation: 6 },
                                    }),
                                  } : {
                                    backgroundColor: THEME.glassInput,
                                    borderColor: THEME.glassBorder,
                                  }),
                                }}
                                onPress={() => handleMicPress(key)}
                                activeOpacity={0.7}
                                hitSlop={targets.hitSlop}
                                accessibilityRole="button"
                                accessibilityLabel={isListeningThis ? 'Detener dictado' : `Dictar ${meta.label.toLowerCase()} por voz`}
                              >
                                <Ionicons
                                  name={isListeningThis ? 'mic' : 'mic-outline'}
                                  size={s(16)}
                                  color={isListeningThis ? THEME.dark : `${THEME.text}50`}
                                />
                              </TouchableOpacity>
                            )}
                          </Animated.View>

                          {/* Voice indicator */}
                          {isListeningThis && (
                            <View style={{
                              flexDirection: 'row', alignItems: 'center',
                              gap: s(8), backgroundColor: `${THEME.gold}12`,
                              borderRadius: s(10), paddingHorizontal: s(12),
                              paddingVertical: s(8), marginTop: s(6),
                              borderWidth: 1, borderColor: `${THEME.gold}18`,
                            }}>
                              <Ionicons name="radio" size={s(13)} color={THEME.gold} />
                              <Text style={{
                                color: THEME.gold, fontWeight: '600',
                                fontSize: s(11), letterSpacing: 0.3,
                              }} maxFontSizeMultiplier={1.3}>
                                Escuchando... dicta tu {meta.label.toLowerCase()}
                              </Text>
                            </View>
                          )}

                          {/* Error */}
                          {hasError && (
                            <View style={{
                              flexDirection: 'row', alignItems: 'center',
                              gap: s(6), marginTop: s(6), paddingHorizontal: s(4),
                            }}>
                              <Ionicons name="alert-circle" size={s(13)} color={THEME.error} />
                              <Text
                                style={{
                                  color: THEME.error, fontSize: s(11),
                                  fontWeight: '500', letterSpacing: 0.2,
                                }}
                                accessibilityRole="alert"
                                accessibilityLiveRegion="polite"
                              >
                                {errors[key]}
                              </Text>
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </GlassCard>
              </Animated.View>

              {/* ═══════════ REGISTER BUTTON ═══════════ */}
              <Animated.View style={{
                opacity: btnAnim.fade,
                transform: [{ translateY: btnAnim.translateY }],
                paddingHorizontal: s(24), marginTop: s(20),
              }}>
                <AnimatedTouchable
                  onPress={handleRegister}
                  disabled={loading}
                  style={{
                    backgroundColor: THEME.gold,
                    borderRadius: s(16),
                    paddingVertical: s(17),
                    alignItems: 'center', justifyContent: 'center',
                    flexDirection: 'row', gap: s(10),
                    overflow: 'hidden',
                    minHeight: targets.buttonHeight,
                    ...(loading ? { opacity: 0.5 } : {}),
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.gold,
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: loading ? 0.1 : 0.45,
                        shadowRadius: 20,
                      },
                      android: { elevation: loading ? 2 : 12 },
                    }),
                  }}
                  hitSlop={targets.hitSlop}
                  accessibilityRole="button"
                  accessibilityLabel="Crear cuenta"
                  accessibilityHint="Doble toque para registrarte"
                  accessibilityState={{ disabled: loading, busy: loading }}
                >
                  <LinearGradient
                    colors={[`${THEME.goldLight}50`, `${THEME.goldLight}00`]}
                    style={{
                      position: 'absolute', top: 0,
                      left: 0, right: 0, height: s(2),
                      borderTopLeftRadius: s(16),
                      borderTopRightRadius: s(16),
                    }}
                  />
                  {loading ? (
                    <ActivityIndicator color={THEME.dark} size="small" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle-outline" size={s(18)} color={THEME.dark} />
                      <Text style={{
                        color: THEME.dark, fontWeight: '800',
                        fontSize: btnTextSize, letterSpacing: 1.5,
                      }} maxFontSizeMultiplier={1.2} allowFontScaling>
                        CREAR CUENTA
                      </Text>
                    </>
                  )}
                </AnimatedTouchable>
              </Animated.View>

              {/* ═══════════ DIVIDER ═══════════ */}
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                justifyContent: 'center', paddingHorizontal: s(50),
                marginTop: s(24), marginBottom: s(4),
              }}>
                <LinearGradient
                  colors={[`${THEME.gold}00`, `${THEME.gold}20`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ flex: 1, height: 1 }}
                />
                <View style={{
                  width: s(6), height: s(6), borderRadius: s(3),
                  backgroundColor: `${THEME.gold}20`,
                  marginHorizontal: s(12),
                  transform: [{ rotate: '45deg' }],
                }} />
                <LinearGradient
                  colors={[`${THEME.gold}20`, `${THEME.gold}00`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ flex: 1, height: 1 }}
                />
              </View>

              {/* ═══════════ FOOTER ═══════════ */}
              <Animated.View style={{
                opacity: footerAnim.fade,
                transform: [{ translateY: footerAnim.translateY }],
                flexDirection: 'row', justifyContent: 'center',
                alignItems: 'center', gap: s(4),
                paddingHorizontal: s(24),
                marginTop: s(20), marginBottom: s(44),
              }}>
                <Text style={{
                  color: THEME.textSecondary,
                  fontSize: footerSize, letterSpacing: 0.2,
                }} maxFontSizeMultiplier={1.3} allowFontScaling>
                  ¿Ya tienes cuenta?{' '}
                </Text>
                <TouchableOpacity
                  onPress={() => { haptic('light'); navigation.goBack(); }}
                  hitSlop={targets.hitSlop}
                  accessibilityRole="link"
                  accessibilityLabel="Iniciar sesión"
                  accessibilityHint="Doble toque para ir a inicio de sesión"
                >
                  <Text style={{
                    color: THEME.gold,
                    fontWeight: '700', fontSize: footerSize,
                    letterSpacing: 0.3,
                  }} maxFontSizeMultiplier={1.3} allowFontScaling>
                    Iniciar sesión
                  </Text>
                </TouchableOpacity>
              </Animated.View>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
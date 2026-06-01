import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator,
  Alert, Platform, KeyboardAvoidingView, Keyboard, Animated,
  useWindowDimensions, StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useAuth, UserRole } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Path, Defs, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
// 🎨 THEME — EXACTAMENTE igual que WelcomeScreen y RegisterScreen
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

const useSmoothLoop = (toValue: number, duration: number) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue, duration, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return anim;
};

// ═══════════════════════════════════════════════════════════════
// 🌊 WAVE BACKGROUND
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
            <SvgLinearGradient id="lw1" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.12} Q${svgW * 0.15},${h * 0.04} ${svgW * 0.3},${h * 0.12} T${svgW * 0.6},${h * 0.1} T${svgW},${h * 0.12} L${svgW},${h * 0.3} L0,${h * 0.3} Z`}
            fill="url(#lw1)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute', top: 0, left: -40,
        transform: [{ translateX: tx2 }], opacity: 0.35,
      }}>
        <Svg width={svgW} height={h * 0.2} viewBox={`0 0 ${svgW} ${h * 0.2}`}>
          <Defs>
            <SvgLinearGradient id="lw2" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.12} Q${svgW * 0.25},${h * 0.18} ${svgW * 0.5},${h * 0.1} T${svgW},${h * 0.15} L${svgW},0 L0,0 Z`}
            fill="url(#lw2)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute', top: h * 0.45, left: -50,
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
// 🪟 GLASS CARD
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
// 👤 ROLES
// ═══════════════════════════════════════════════════════════════
const ROLES: {
  key: UserRole; label: string;
  icon: keyof typeof Ionicons.glyphMap; hint: string;
}[] = [
  { key: 'client', label: 'Cliente', icon: 'person-outline', hint: 'Acceso como cliente para reservar citas' },
  { key: 'barber', label: 'Barbero', icon: 'cut-outline', hint: 'Acceso como barbero para gestionar citas' },
  { key: 'admin', label: 'Admin', icon: 'shield-outline', hint: 'Acceso administrativo para gestionar el negocio' },
];

// ═══════════════════════════════════════════════════════════════
// 🏠 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();

  const {
    accessibleMode, toggleAccessibleMode, hc,
    fontSize: fs, targets, focusStyle,
  } = useAccessible();

  /* ══════════════════ STATE ══════════════════ */
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('client');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [pwdFocused, setPwdFocused] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  /* ══════════════════ REFS ══════════════════ */
  const scrollRef = useRef<ScrollView>(null);
  const emailRef = useRef<TextInput>(null);
  const pwdRef = useRef<TextInput>(null);
  const emailLayoutY = useRef(0);
  const pwdLayoutY = useRef(0);

  /* ══════════════════ ENTRY ANIMATIONS ══════════════════ */
  const backAnim = useAnimatedEntry(50);
  const logoAnim = useAnimatedEntry(150);
  const toggleAnim = useAnimatedEntry(300);
  const roleAnim = useAnimatedEntry(400);
  const formAnim = useAnimatedEntry(550);
  const btnAnim = useAnimatedEntry(700);
  const footerAnim = useAnimatedEntry(850);
  const logoPulse = useSmoothLoop(1.04, 2500);
  const logoFloat = useSmoothLoop(-8, 3500);

  /* ══════════════════ HAPTICS ══════════════════ */
  const haptic = useCallback((type: 'light' | 'medium' | 'heavy' | 'error' | 'success') => {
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
  }, [accessibleMode]);

  /* ══════════════════ SCROLL ══════════════════ */
  const scrollToField = useCallback((y: number) => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 80), animated: true });
    }, 300);
  }, []);

  /* ══════════════════ VOICE GUIDE ══════════════════ */
  const speakFieldGuide = useCallback((field: 'email' | 'password') => {
    if (!accessibleMode) return;
    const messages: Record<typeof field, string> = {
      email: 'Campo correo electrónico. Toca el teclado y escribe tu dirección de correo. Por ejemplo: nombre arroba dominio punto com.',
      password: 'Campo contraseña. Escribe tu contraseña con el teclado. El dictado de voz no está disponible en este campo por seguridad.',
    };
    Speech.speak(messages[field], { language: 'es-MX', rate: 0.88, pitch: 1.0 });
  }, [accessibleMode]);

  const handleSpeakerPress = useCallback(() => {
    haptic('medium');
    speakFieldGuide('email');
    setTimeout(() => emailRef.current?.focus(), 1800);
  }, [haptic, speakFieldGuide]);

  /* ══════════════════ FOCUS HANDLERS ══════════════════ */
  const onEmailFocus = useCallback(() => {
    setEmailFocused(true);
    haptic('light');
    scrollToField(emailLayoutY.current);
    if (accessibleMode) {
      setTimeout(() => {
        Speech.speak('Campo correo electrónico seleccionado. Escribe tu correo o toca el ícono de bocina.', { language: 'es-MX', rate: 0.88 });
      }, 400);
    }
  }, [haptic, scrollToField, accessibleMode]);

  const onEmailBlur = useCallback(() => setEmailFocused(false), []);

  const onPwdFocus = useCallback(() => {
    setPwdFocused(true);
    haptic('light');
    scrollToField(pwdLayoutY.current);
    if (accessibleMode) {
      setTimeout(() => {
        Speech.speak('Campo contraseña seleccionado. Escribe tu contraseña con el teclado.', { language: 'es-MX', rate: 0.88 });
      }, 400);
    }
  }, [haptic, scrollToField, accessibleMode]);

  const onPwdBlur = useCallback(() => setPwdFocused(false), []);

  /* ══════════════════ ANIMATED GLOW ══════════════════ */
  const emailGlow = useRef(new Animated.Value(0)).current;
  const pwdGlow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(emailGlow, { toValue: emailFocused ? 1 : 0, duration: 250, useNativeDriver: false }).start();
  }, [emailFocused]);

  useEffect(() => {
    Animated.timing(pwdGlow, { toValue: pwdFocused ? 1 : 0, duration: 250, useNativeDriver: false }).start();
  }, [pwdFocused]);

  const makeGlowStyle = (glow: Animated.Value) =>
    accessibleMode ? {
      borderColor: glow.interpolate({ inputRange: [0, 1], outputRange: [THEME.glassBorder, THEME.gold] }),
      shadowColor: THEME.gold,
      shadowOpacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 0.6] }),
      shadowRadius: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 8] }),
      elevation: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 6] }),
      borderWidth: glow.interpolate({ inputRange: [0, 1], outputRange: [1.5, 3] }),
    } : {};

  /* ══════════════════ VALIDATION & LOGIN ══════════════════ */
  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'El correo es obligatorio';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Ingresa un correo válido';
    if (!password) e.password = 'La contraseña es obligatoria';
    else if (password.length < 6) e.password = 'Mínimo 6 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    Keyboard.dismiss();
    haptic('heavy');
    if (!validate()) {
      haptic('error');
      if (accessibleMode) {
        const msgs: string[] = [];
        if (errors.email) msgs.push(errors.email);
        if (errors.password) msgs.push(errors.password);
        Speech.speak(`Error. ${msgs.join('. ')}`, { language: 'es-MX', rate: 0.9 });
      }
      return;
    }
    setLoading(true);
    try {
      await login(email, password, role);
      haptic('success');
      if (accessibleMode) Speech.speak('Inicio de sesión exitoso.', { language: 'es-MX' });
    } catch {
      haptic('error');
      Alert.alert('Error', 'Credenciales incorrectas');
      if (accessibleMode) Speech.speak('Error. Credenciales incorrectas.', { language: 'es-MX' });
    } finally {
      setLoading(false);
    }
  };

  /* ══════════════════ SIZING ══════════════════ */
  const s = (base: number) => scale(accessibleMode ? base * 1.3 : base);
  const brandSize = fs.brand;
  const taglineSize = fs.sm;
  const labelSize = fs.sm;
  const inputSize = fs.lg;
  const btnTextSize = fs.lg;
  const roleTextSize = s(13);
  const roleIconSize = s(18);
  const footerSize = s(13);
  const iconSize = s(18);
  const logoIconSize = s(44);
  const contentMaxWidth = isTablet ? 520 : undefined;

  /* ══════════════════ INPUT STYLE HELPER ══════════════════ */
  const getInputWrapStyle = (focused: boolean, hasError: boolean, glow: Animated.Value) => {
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
      return [base, makeGlowStyle(glow), hasError && { borderColor: THEME.error }];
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
    if (focused) {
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

  /* ══════════════════════════════════════════
     RENDER
     ══════════════════════════════════════════ */
  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      {/* ══════ BACKGROUND ══════ */}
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
              paddingHorizontal: isSmall ? s(8) : s(24),
            }}>

              {/* ═══════════ BACK BUTTON ═══════════ */}
              <Animated.View style={{
                opacity: backAnim.fade,
                transform: [{ translateY: backAnim.translateY }],
              }}>
                <AnimatedTouchable
                  onPress={() => {
                    haptic('light');
                    if (navigation.canGoBack()) navigation.goBack();
                    else navigation.navigate('Home');
                    if (accessibleMode) Speech.speak('Regresando a inicio.', { language: 'es-MX' });
                  }}
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    alignSelf: 'flex-start', gap: s(6),
                    paddingVertical: s(8), paddingHorizontal: s(4),
                    marginBottom: s(8),
                  }}
                  hitSlop={targets.hitSlop}
                  accessibilityRole="button"
                  accessibilityLabel="Regresar a inicio"
                  accessibilityHint="Doble toque para volver a la pantalla de inicio"
                >
                  <Ionicons name="arrow-back" size={s(18)} color={THEME.textSecondary} />
                  <Text style={{
                    color: THEME.textSecondary,
                    fontSize: fs.sm, fontWeight: '500',
                  }}>Inicio</Text>
                </AnimatedTouchable>
              </Animated.View>

              {/* ═══════════ LOGO ═══════════ */}
              <Animated.View
                style={{
                  opacity: logoAnim.fade,
                  transform: [{ translateY: logoAnim.translateY }],
                  alignItems: 'center',
                  marginBottom: s(28),
                  marginTop: s(8),
                }}
                accessibilityRole="header"
                accessibilityLabel="Urban Blade"
              >
                {/* Animated Logo Icon */}
                <Animated.View style={{
                  transform: [
                    { translateY: logoFloat },
                    { scale: logoPulse },
                  ],
                  marginBottom: s(16),
                }}>
                  <GlassCard
                    style={{
                      width: s(90), height: s(90),
                      justifyContent: 'center', alignItems: 'center',
                    }}
                    borderColor={`${THEME.gold}25`}
                    borderRadius={s(45)}
                    glowColor={THEME.gold}
                    intensity={25}
                  >
                    <Ionicons name="cut" size={logoIconSize} color={THEME.gold} />
                  </GlassCard>
                </Animated.View>

                {/* Brand name */}
                <View style={{
                  flexDirection: 'row', alignItems: 'center',
                  gap: s(10), marginBottom: s(6),
                }}>
                  <View style={{ width: s(25), height: 1.5, backgroundColor: `${THEME.gold}45` }} />
                  <Text style={{
                    fontWeight: '900', color: THEME.text,
                    fontSize: brandSize, letterSpacing: s(6),
                  }} maxFontSizeMultiplier={1.3} allowFontScaling>
                    URBAN BLADE
                  </Text>
                  <View style={{ width: s(25), height: 1.5, backgroundColor: `${THEME.gold}45` }} />
                </View>

                {/* Accent bar */}
                <LinearGradient
                  colors={[`${THEME.gold}00`, THEME.gold, `${THEME.gold}00`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ width: s(60), height: 2.5, borderRadius: 2, marginBottom: s(12) }}
                />

                <Text style={{
                  fontSize: taglineSize, color: THEME.textSecondary,
                  letterSpacing: 0.4,
                }} maxFontSizeMultiplier={1.3} allowFontScaling>
                  Tu barbería de confianza
                </Text>
              </Animated.View>

              {/* ═══════════ ACCESSIBLE TOGGLE ═══════════ */}
              <Animated.View style={{
                opacity: toggleAnim.fade,
                transform: [{ translateY: toggleAnim.translateY }],
                marginBottom: s(22),
              }}>
                <GlassCard
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: s(16),
                  }}
                  borderColor={accessibleMode ? `${THEME.gold}25` : THEME.glassBorder}
                  borderRadius={s(18)}
                  intensity={18}
                >
                  <TouchableOpacity
                    onPress={() => {
                      haptic('medium');
                      toggleAccessibleMode();
                      const nextState = !accessibleMode;
                      if (nextState) {
                        setTimeout(() => {
                          Speech.speak('Modo accesible activado. Texto grande, alto contraste, vibración y guía por voz habilitados.', { language: 'es-MX', rate: 0.88 });
                        }, 200);
                      }
                    }}
                    activeOpacity={0.75}
                    style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: s(12) }}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: accessibleMode }}
                    accessibilityLabel="Modo accesible"
                    accessibilityHint={accessibleMode ? 'Desactivar modo accesible' : 'Activa texto grande, alto contraste, vibración y guía por voz'}
                  >
                    <View style={{
                      width: s(40), height: s(40), borderRadius: s(12),
                      backgroundColor: accessibleMode ? `${THEME.gold}15` : THEME.glassInput,
                      borderWidth: 1,
                      borderColor: accessibleMode ? `${THEME.gold}30` : THEME.glassBorder,
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Ionicons
                        name="accessibility-outline"
                        size={s(20)}
                        color={accessibleMode ? THEME.gold : THEME.textSecondary}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={{
                        color: THEME.text, fontWeight: '600',
                        fontSize: fs.md, letterSpacing: 0.3,
                      }} maxFontSizeMultiplier={1.3}>
                        Modo Accesible
                      </Text>
                      <Text style={{
                        color: THEME.textSecondary,
                        fontSize: fs.xs, marginTop: s(2),
                      }} maxFontSizeMultiplier={1.3}>
                        {accessibleMode
                          ? 'Voz · Bocina · Vibración · Contraste'
                          : 'Texto grande, contraste y guía por voz'}
                      </Text>
                    </View>

                    {/* Toggle track */}
                    <View style={{
                      width: s(48), height: s(28), borderRadius: s(14),
                      backgroundColor: accessibleMode ? THEME.gold : `${THEME.text}15`,
                      justifyContent: 'center',
                      paddingHorizontal: s(3),
                      ...Platform.select({
                        ios: accessibleMode ? {
                          shadowColor: THEME.gold,
                          shadowOffset: { width: 0, height: 0 },
                          shadowOpacity: 0.4,
                          shadowRadius: 8,
                        } : {},
                        android: accessibleMode ? { elevation: 4 } : {},
                      }),
                    }}>
                      <View style={{
                        width: s(22), height: s(22), borderRadius: s(11),
                        backgroundColor: accessibleMode ? THEME.dark : THEME.textMuted,
                        alignSelf: accessibleMode ? 'flex-end' : 'flex-start',
                      }} />
                    </View>
                  </TouchableOpacity>
                </GlassCard>
              </Animated.View>

              {/* ═══════════ ROLE SELECTOR ═══════════ */}
              <Animated.View style={{
                opacity: roleAnim.fade,
                transform: [{ translateY: roleAnim.translateY }],
                marginBottom: s(22),
              }}>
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
                    Tipo de acceso
                  </Text>
                </View>

                <View
                  style={{ flexDirection: 'row', gap: s(10) }}
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Tipo de acceso"
                >
                  {ROLES.map(r => {
                    const isActive = role === r.key;
                    return (
                      <AnimatedTouchable
                        key={r.key}
                        onPress={() => {
                          haptic('medium');
                          setRole(r.key);
                          if (accessibleMode) Speech.speak(`Rol seleccionado: ${r.label}`, { language: 'es-MX' });
                        }}
                        style={{
                          flex: 1, borderRadius: s(16), overflow: 'hidden',
                          minHeight: Math.max(targets.roleHeight, s(56)),
                        }}
                        hitSlop={targets.hitSlop}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: isActive }}
                        accessibilityLabel={r.label}
                        accessibilityHint={r.hint}
                      >
                        {isActive ? (
                          <View style={{
                            flex: 1, flexDirection: 'row',
                            alignItems: 'center', justifyContent: 'center',
                            gap: s(8), paddingVertical: s(16), paddingHorizontal: s(12),
                            backgroundColor: THEME.gold, borderRadius: s(16),
                            borderWidth: 1.5, borderColor: THEME.gold,
                            ...Platform.select({
                              ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 20 },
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
                                borderTopLeftRadius: s(16),
                                borderTopRightRadius: s(16),
                              }}
                            />
                            <Ionicons name={r.icon} size={roleIconSize} color={THEME.dark} />
                            <Text style={{
                              fontSize: roleTextSize, fontWeight: '800',
                              color: THEME.dark, letterSpacing: 0.5,
                            }} maxFontSizeMultiplier={1.3}>
                              {r.label}
                            </Text>
                          </View>
                        ) : (
                          <GlassCard
                            style={{
                              flex: 1, flexDirection: 'row',
                              alignItems: 'center', justifyContent: 'center',
                              gap: s(8), paddingVertical: s(16), paddingHorizontal: s(12),
                            }}
                            borderColor={`${THEME.gold}25`}
                            borderRadius={s(16)}
                            intensity={16}
                          >
                            <Ionicons name={r.icon} size={roleIconSize} color={THEME.gold} />
                            <Text style={{
                              fontSize: roleTextSize, fontWeight: '600',
                              color: THEME.gold, letterSpacing: 0.3,
                            }} maxFontSizeMultiplier={1.3}>
                              {r.label}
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
              }}>
                <GlassCard
                  style={{ padding: s(24) }}
                  borderColor={`${THEME.gold}10`}
                  glowColor={THEME.gold}
                  borderRadius={s(26)}
                  intensity={22}
                >
                  {/* Top accent */}
                  <LinearGradient
                    colors={[`${THEME.gold}00`, `${THEME.gold}20`, `${THEME.gold}00`]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{
                      position: 'absolute', top: 0,
                      left: s(30), right: s(30), height: 2, borderRadius: 1,
                    }}
                  />

                  <View style={{ gap: s(16) }}>
                    {/* ── EMAIL ── */}
                    <View
                      style={{ gap: s(8) }}
                      onLayout={e => { emailLayoutY.current = e.nativeEvent.layout.y; }}
                    >
                      <Text style={{
                        color: THEME.textSecondary, fontWeight: '700',
                        fontSize: labelSize, textTransform: 'uppercase', letterSpacing: 1,
                      }} nativeID="loginEmailLabel" maxFontSizeMultiplier={1.3} allowFontScaling>
                        <Ionicons name="mail-outline" size={s(10)} color={THEME.gold} />
                        {'  '}Correo electrónico
                      </Text>

                      <Animated.View style={getInputWrapStyle(emailFocused, !!errors.email, emailGlow)}>
                        <Ionicons
                          name="mail-outline"
                          size={iconSize}
                          color={emailFocused ? THEME.gold : errors.email ? THEME.error : `${THEME.text}40`}
                          style={{ marginRight: s(12), opacity: emailFocused ? 1 : 0.6 }}
                        />
                        <TextInput
                          ref={emailRef}
                          style={{
                            flex: 1, color: THEME.text, fontSize: inputSize,
                            paddingVertical: s(14),
                            fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
                          }}
                          placeholder="correo@ejemplo.com"
                          placeholderTextColor={THEME.textMuted}
                          value={email}
                          onChangeText={v => {
                            setEmail(v);
                            if (errors.email) setErrors(p => ({ ...p, email: undefined }));
                          }}
                          onFocus={onEmailFocus}
                          onBlur={onEmailBlur}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          returnKeyType="next"
                          blurOnSubmit={false}
                          onSubmitEditing={() => pwdRef.current?.focus()}
                          accessibilityLabelledBy="loginEmailLabel"
                          accessibilityLabel="Correo electrónico"
                          accessibilityHint="Escribe tu correo o toca el ícono de bocina"
                          maxFontSizeMultiplier={1.4}
                          allowFontScaling
                        />

                        {/* Speaker button */}
                        <TouchableOpacity
                          style={{
                            width: s(38), height: s(38), borderRadius: s(12),
                            alignItems: 'center', justifyContent: 'center',
                            marginLeft: s(6), borderWidth: 1,
                            ...(accessibleMode ? {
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
                          onPress={handleSpeakerPress}
                          activeOpacity={0.7}
                          hitSlop={targets.hitSlop}
                          accessibilityRole="button"
                          accessibilityLabel="Escuchar instrucciones para este campo"
                          accessibilityHint="Doble toque para escuchar cómo llenar el correo electrónico"
                        >
                          <Ionicons
                            name={accessibleMode ? 'volume-high' : 'volume-high-outline'}
                            size={s(16)}
                            color={accessibleMode ? THEME.dark : `${THEME.text}50`}
                          />
                        </TouchableOpacity>
                      </Animated.View>

                      {errors.email && (
                        <View style={{
                          flexDirection: 'row', alignItems: 'center',
                          gap: s(6), marginTop: s(6), paddingHorizontal: s(4),
                        }}>
                          <Ionicons name="alert-circle" size={s(13)} color={THEME.error} />
                          <Text style={{
                            color: THEME.error, fontSize: s(11),
                            fontWeight: '500', letterSpacing: 0.2,
                          }} accessibilityRole="alert" accessibilityLiveRegion="polite">
                            {errors.email}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* ── PASSWORD ── */}
                    <View
                      style={{ gap: s(8) }}
                      onLayout={e => { pwdLayoutY.current = e.nativeEvent.layout.y; }}
                    >
                      <Text style={{
                        color: THEME.textSecondary, fontWeight: '700',
                        fontSize: labelSize, textTransform: 'uppercase', letterSpacing: 1,
                      }} nativeID="loginPwdLabel" maxFontSizeMultiplier={1.3} allowFontScaling>
                        <Ionicons name="lock-closed-outline" size={s(10)} color={THEME.gold} />
                        {'  '}Contraseña
                      </Text>

                      <Animated.View style={getInputWrapStyle(pwdFocused, !!errors.password, pwdGlow)}>
                        <Ionicons
                          name="lock-closed-outline"
                          size={iconSize}
                          color={pwdFocused ? THEME.gold : errors.password ? THEME.error : `${THEME.text}40`}
                          style={{ marginRight: s(12), opacity: pwdFocused ? 1 : 0.6 }}
                        />
                        <TextInput
                          ref={pwdRef}
                          style={{
                            flex: 1, color: THEME.text, fontSize: inputSize,
                            paddingVertical: s(14),
                            fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
                          }}
                          placeholder="••••••••"
                          placeholderTextColor={THEME.textMuted}
                          value={password}
                          onChangeText={v => {
                            setPassword(v);
                            if (errors.password) setErrors(p => ({ ...p, password: undefined }));
                          }}
                          secureTextEntry={!showPwd}
                          returnKeyType="done"
                          onSubmitEditing={handleLogin}
                          onFocus={onPwdFocus}
                          onBlur={onPwdBlur}
                          accessibilityLabelledBy="loginPwdLabel"
                          accessibilityLabel="Contraseña"
                          accessibilityHint="Escribe tu contraseña con el teclado"
                          maxFontSizeMultiplier={1.4}
                          allowFontScaling
                        />

                        <TouchableOpacity
                          onPress={() => {
                            haptic('light');
                            setShowPwd(!showPwd);
                            if (accessibleMode) Speech.speak(showPwd ? 'Contraseña oculta' : 'Contraseña visible', { language: 'es-MX' });
                          }}
                          style={{
                            padding: s(8), borderRadius: s(10),
                            backgroundColor: THEME.glassInput, marginLeft: s(4),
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
                      </Animated.View>

                      {errors.password && (
                        <View style={{
                          flexDirection: 'row', alignItems: 'center',
                          gap: s(6), marginTop: s(6), paddingHorizontal: s(4),
                        }}>
                          <Ionicons name="alert-circle" size={s(13)} color={THEME.error} />
                          <Text style={{
                            color: THEME.error, fontSize: s(11),
                            fontWeight: '500', letterSpacing: 0.2,
                          }} accessibilityRole="alert" accessibilityLiveRegion="polite">
                            {errors.password}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* ── Forgot password ── */}
                    <TouchableOpacity
                      style={{ alignSelf: 'flex-end', paddingVertical: s(4) }}
                      hitSlop={targets.hitSlop}
                      accessibilityRole="link"
                      accessibilityLabel="¿Olvidaste tu contraseña?"
                    >
                      <Text style={{
                        color: THEME.gold, fontSize: labelSize,
                        fontWeight: '600', letterSpacing: 0.3,
                      }} maxFontSizeMultiplier={1.3}>
                        ¿Olvidaste tu contraseña?
                      </Text>
                    </TouchableOpacity>
                  </View>
                </GlassCard>
              </Animated.View>

              {/* ═══════════ LOGIN BUTTON ═══════════ */}
              <Animated.View style={{
                opacity: btnAnim.fade,
                transform: [{ translateY: btnAnim.translateY }],
                marginTop: s(20),
              }}>
                <AnimatedTouchable
                  onPress={handleLogin}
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
                  accessibilityLabel="Iniciar sesión"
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
                      <Ionicons name="log-in-outline" size={s(18)} color={THEME.dark} />
                      <Text style={{
                        color: THEME.dark, fontWeight: '800',
                        fontSize: btnTextSize, letterSpacing: 1.5,
                      }} maxFontSizeMultiplier={1.2} allowFontScaling>
                        INICIAR SESIÓN
                      </Text>
                    </>
                  )}
                </AnimatedTouchable>
              </Animated.View>

              {/* ═══════════ DIVIDER ═══════════ */}
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                justifyContent: 'center', paddingHorizontal: s(40),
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
                marginTop: s(20), marginBottom: s(44),
              }}>
                <Text style={{
                  color: THEME.textSecondary,
                  fontSize: footerSize, letterSpacing: 0.2,
                }} maxFontSizeMultiplier={1.3} allowFontScaling>
                  ¿No tienes cuenta?{' '}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    haptic('light');
                    navigation.navigate('Register');
                  }}
                  hitSlop={targets.hitSlop}
                  accessibilityRole="link"
                  accessibilityLabel="Regístrate"
                >
                  <Text style={{
                    color: THEME.gold, fontWeight: '700',
                    fontSize: footerSize, letterSpacing: 0.3,
                  }} maxFontSizeMultiplier={1.3} allowFontScaling>
                    Regístrate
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
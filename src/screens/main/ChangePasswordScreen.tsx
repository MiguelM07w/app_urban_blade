import React, { useMemo, useState, useRef, useEffect } from 'react';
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
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, {
  Path,
  Defs,
  Stop,
  LinearGradient as SvgLinearGradient,
} from 'react-native-svg';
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
  textSec: 'rgba(245,240,235,0.60)',
  textMuted: 'rgba(245,240,235,0.30)',
  accent1: '#6B8FD4',
  accent2: '#E8C547',
  accent3: '#5CE1E6',
  accent5: '#A78BFA',
  success: '#4AE88B',
  error: '#E85454',
  warning: '#FF9800',
};

// ─── HOOKS ───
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

const useContinuousAnim = (duration = 8000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })).start();
  }, []);
  return anim;
};

const useAnimatedEntry = (delay = 0) => {
  const fade = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 900, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 800, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { fade, translateY };
};

// ═══════════════════════════════════════════════════════════
//   FONDO CREATIVO: OLAS FLUIDAS MULTICAPA
// ═══════════════════════════════════════════════════════════
const DynamicWavesBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousAnim(9000);
  const wave2 = useContinuousAnim(13000);
  const wave3 = useContinuousAnim(17000);
  const wave4 = useContinuousAnim(21000);
  const wave5 = useContinuousAnim(25000);
  const verticalFlow = useContinuousAnim(15000);

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -40, -80, -40, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 60, 0],
  });
  const tx3 = wave3.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [0, -50, 30, 0],
  });
  const tx4 = wave4.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -70, 0],
  });
  const tx5 = wave5.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 90, 0],
  });

  const ty1 = verticalFlow.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -12, 0],
  });
  const ty2 = verticalFlow.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 8, 0],
  });

  const scale1 = wave2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.05, 1],
  });

  const rotate3 = wave3.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '3deg'],
  });

  const svgW = w + 200;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">

      {/* CAPA 5: Ola ambiente superior */}
      <Animated.View style={{
        position: 'absolute',
        top: -60,
        left: -100,
        transform: [{ translateX: tx5 }, { translateY: ty2 }],
        opacity: 0.5,
      }}>
        <Svg width={svgW} height={h * 0.55} viewBox={`0 0 ${svgW} ${h * 0.55}`}>
          <Defs>
            <SvgLinearGradient id="topAmbient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0.05" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,0 L0,${h * 0.32}
                C${svgW * 0.2},${h * 0.42} ${svgW * 0.35},${h * 0.22} ${svgW * 0.5},${h * 0.3}
                S${svgW * 0.8},${h * 0.4} ${svgW},${h * 0.28}
                L${svgW},0 Z`}
            fill="url(#topAmbient)"
          />
        </Svg>
      </Animated.View>

      {/* CAPA 4: Ola superior secundaria */}
      <Animated.View style={{
        position: 'absolute',
        top: h * 0.05,
        left: -150,
        transform: [{ translateX: tx4 }],
        opacity: 0.35,
      }}>
        <Svg width={svgW + 100} height={h * 0.4} viewBox={`0 0 ${svgW + 100} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="topSecondary" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.accent3} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.18}
                C${svgW * 0.15},${h * 0.08} ${svgW * 0.3},${h * 0.28} ${svgW * 0.5},${h * 0.18}
                S${svgW * 0.75},${h * 0.08} ${svgW + 100},${h * 0.2}
                L${svgW + 100},0 L0,0 Z`}
            fill="url(#topSecondary)"
          />
        </Svg>
      </Animated.View>

      {/* CAPA 3: Ola media central */}
      <Animated.View style={{
        position: 'absolute',
        top: h * 0.3,
        left: -120,
        transform: [
          { translateX: tx3 },
          { translateY: ty1 },
          { rotate: rotate3 },
        ],
        opacity: 0.3,
      }}>
        <Svg width={svgW} height={h * 0.5} viewBox={`0 0 ${svgW} ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="midWave" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.25}
                C${svgW * 0.2},${h * 0.15} ${svgW * 0.4},${h * 0.35} ${svgW * 0.6},${h * 0.25}
                S${svgW * 0.85},${h * 0.15} ${svgW},${h * 0.28}
                L${svgW},${h * 0.5} L0,${h * 0.5} Z`}
            fill="url(#midWave)"
          />
        </Svg>
      </Animated.View>

      {/* CAPA 2: Ola inferior fluida */}
      <Animated.View style={{
        position: 'absolute',
        bottom: h * 0.05,
        left: -100,
        transform: [{ translateX: tx2 }, { scale: scale1 }],
        opacity: 0.45,
      }}>
        <Svg width={svgW} height={h * 0.45} viewBox={`0 0 ${svgW} ${h * 0.45}`}>
          <Defs>
            <SvgLinearGradient id="bottomFlow" x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.4" stopColor={THEME.accent2} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.2}
                C${svgW * 0.18},${h * 0.05} ${svgW * 0.35},${h * 0.3} ${svgW * 0.5},${h * 0.15}
                S${svgW * 0.75},${h * 0.3} ${svgW},${h * 0.18}
                L${svgW},${h * 0.45} L0,${h * 0.45} Z`}
            fill="url(#bottomFlow)"
          />
        </Svg>
      </Animated.View>

      {/* CAPA 1: Ola inferior principal */}
      <Animated.View style={{
        position: 'absolute',
        bottom: -40,
        left: -80,
        transform: [{ translateX: tx1 }, { translateY: ty2 }],
        opacity: 0.6,
      }}>
        <Svg width={svgW} height={h * 0.4} viewBox={`0 0 ${svgW} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="bottomMain" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.goldDark} stopOpacity="0.07" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.15}
                C${svgW * 0.12},${h * 0.02} ${svgW * 0.28},${h * 0.25} ${svgW * 0.42},${h * 0.12}
                S${svgW * 0.65},${h * 0.28} ${svgW * 0.78},${h * 0.15}
                S${svgW * 0.95},${h * 0.05} ${svgW},${h * 0.12}
                L${svgW},${h * 0.4} L0,${h * 0.4} Z`}
            fill="url(#bottomMain)"
          />
        </Svg>
      </Animated.View>

      {/* Brillo lateral derecho */}
      <Animated.View style={{
        position: 'absolute',
        right: -100,
        top: h * 0.25,
        transform: [{ translateX: tx1 }],
        opacity: 0.4,
      }}>
        <Svg width={250} height={h * 0.5} viewBox={`0 0 250 ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="sideGlow" x1="1" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M250,0
                C200,${h * 0.1} 230,${h * 0.2} 180,${h * 0.3}
                C130,${h * 0.4} 200,${h * 0.45} 250,${h * 0.5}
                L250,0 Z`}
            fill="url(#sideGlow)"
          />
        </Svg>
      </Animated.View>

    </View>
  );
};

// ─── GLASS CARD ───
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

// ─── PANTALLA ───
export default function ChangePasswordScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode, targets } = useAccessible();
  const { isTablet, isSmall, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [currentFocused, setCurrentFocused] = useState(false);
  const [newFocused, setNewFocused] = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);

  const [footerHeight, setFooterHeight] = useState(0);
  const footerBottomPadding = Math.max(insets.bottom + s(16), s(28));

  const headerAnim = useAnimatedEntry(0);
  const contentAnim = useAnimatedEntry(150);

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };

  const getStrength = (p: string) => {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  const strength = getStrength(newPass);
  const strengthLabels = ['', 'Débil', 'Regular', 'Buena', 'Fuerte'];
  const strengthColors = ['', THEME.error, THEME.warning, THEME.accent2, THEME.success];
  const strengthIcons = ['', 'alert-circle', 'warning', 'shield-half', 'shield-checkmark'];

  const checks = [
    { label: 'Mínimo 8 caracteres', ok: newPass.length >= 8, icon: 'text-outline' },
    { label: 'Una mayúscula', ok: /[A-Z]/.test(newPass), icon: 'arrow-up-circle-outline' },
    { label: 'Un número', ok: /[0-9]/.test(newPass), icon: 'calculator-outline' },
    { label: 'Un carácter especial', ok: /[^A-Za-z0-9]/.test(newPass), icon: 'sparkles-outline' },
  ];

  const save = () => {
    if (!current || !newPass || !confirm) {
      Alert.alert('Error', 'Todos los campos son requeridos');
      speak('Completa todos los campos');
      return;
    }
    if (newPass !== confirm) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      speak('Las contraseñas no coinciden');
      return;
    }
    if (strength < 2) {
      Alert.alert('Contraseña débil', 'Usa al menos 8 caracteres con mayúsculas y números');
      return;
    }
    speak('Contraseña actualizada correctamente');
    Alert.alert('¡Listo!', 'Tu contraseña ha sido actualizada.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  // ─── COMPONENTE DE INPUT DE CONTRASEÑA ───
  const PasswordField = ({
    label,
    value,
    setValue,
    show,
    toggleShow,
    field,
    focused,
    setFocused,
    iconColor,
    accent,
  }: any) => (
    <View style={{ marginBottom: s(16) }}>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: s(8),
        marginBottom: s(8),
      }}>
        <View style={{
          width: s(4),
          height: s(14),
          backgroundColor: focused ? THEME.gold : accent,
          borderRadius: s(2),
        }} />
        <Text style={{
          fontSize: s(11),
          fontWeight: '700',
          color: focused ? THEME.gold : THEME.textSec,
          textTransform: 'uppercase',
          letterSpacing: 0.6,
        }}>
          {label}
        </Text>
      </View>

      <GlassCard
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: s(14),
          minHeight: s(54),
        }}
        borderColor={focused ? `${THEME.gold}40` : `${accent}15`}
        borderRadius={s(14)}
        glowColor={focused ? THEME.gold : undefined}
        intensity={14}
      >
        <View style={{
          width: s(32),
          height: s(32),
          borderRadius: s(10),
          backgroundColor: focused ? `${THEME.gold}15` : `${accent}12`,
          borderWidth: 1,
          borderColor: focused ? `${THEME.gold}25` : `${accent}20`,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: s(12),
        }}>
          <Ionicons
            name={iconColor}
            size={s(16)}
            color={focused ? THEME.gold : accent}
          />
        </View>

        <TextInput
          style={{
            flex: 1,
            color: THEME.text,
            fontSize: s(14),
            paddingVertical: s(14),
            fontWeight: '500',
            letterSpacing: show ? 0.3 : 2,
          }}
          value={value}
          onChangeText={setValue}
          secureTextEntry={!show}
          placeholder="••••••••"
          placeholderTextColor={THEME.textMuted}
          accessibilityLabel={label}
          maxFontSizeMultiplier={1.3}
          onFocus={() => {
            setFocused(true);
            speak(`Campo ${field}`);
          }}
          onBlur={() => setFocused(false)}
        />

        <TouchableOpacity
          style={{
            padding: s(6),
            marginLeft: s(4),
          }}
          onPress={toggleShow}
          accessibilityLabel={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          <View style={{
            width: s(30),
            height: s(30),
            borderRadius: s(9),
            backgroundColor: THEME.glass,
            borderWidth: 1,
            borderColor: THEME.glassBorder,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <Ionicons
              name={show ? 'eye-off-outline' : 'eye-outline'}
              size={s(15)}
              color={THEME.textSec}
            />
          </View>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <DynamicWavesBackground width={width} height={height} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={{ flex: 1 }}>
          {/* ── HEADER ── */}
          <Animated.View style={{
            paddingTop: insets.top + s(14),
            paddingHorizontal: s(20),
            paddingBottom: s(8),
            opacity: headerAnim.fade,
            transform: [{ translateY: headerAnim.translateY }],
            ...maxContent,
          }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: s(14),
            }}>
              <AnimatedTouchable
                onPress={() => navigation.goBack()}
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
                  Cambiar Contraseña
                </Text>
                <Text style={{
                  fontSize: s(12),
                  color: THEME.textSec,
                  marginTop: s(2),
                }}>
                  Mantén tu cuenta segura
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* ── SCROLL ── */}
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingBottom: footerHeight + s(20),
              paddingTop: s(8),
            }}
          >
            <View style={{ paddingHorizontal: s(20), ...maxContent }}>
              <Animated.View style={{
                opacity: contentAnim.fade,
                transform: [{ translateY: contentAnim.translateY }],
              }}>

                {/* ── ICONO HERO DE SEGURIDAD ── */}
                <GlassCard
                  style={{
                    padding: s(22),
                    alignItems: 'center',
                    marginBottom: s(24),
                  }}
                  borderColor={`${THEME.gold}18`}
                  borderRadius={s(22)}
                  glowColor={THEME.gold}
                  intensity={18}
                >
                  <LinearGradient
                    colors={[`${THEME.gold}10`, 'transparent']}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: s(100),
                    }}
                  />

                  <View style={{
                    width: s(80),
                    height: s(80),
                    borderRadius: s(25),
                    backgroundColor: `${THEME.gold}12`,
                    borderWidth: 2,
                    borderColor: `${THEME.gold}40`,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: s(14),
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.gold,
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.4,
                        shadowRadius: 18,
                      },
                      android: { elevation: 10 },
                    }),
                  }}>
                    <Ionicons name="lock-closed" size={s(36)} color={THEME.gold} />
                  </View>

                  <Text style={{
                    fontSize: s(15),
                    fontWeight: '700',
                    color: THEME.text,
                    textAlign: 'center',
                    letterSpacing: 0.3,
                  }}>
                    Protege tu cuenta
                  </Text>
                  <Text style={{
                    fontSize: s(12),
                    color: THEME.textSec,
                    textAlign: 'center',
                    marginTop: s(4),
                    lineHeight: s(17),
                    paddingHorizontal: s(10),
                  }}>
                    Usa una contraseña fuerte que combine letras, números y símbolos
                  </Text>
                </GlassCard>

                {/* ── SECCIÓN: CONTRASEÑA ACTUAL ── */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(8),
                  marginBottom: s(14),
                }}>
                  <View style={{
                    width: s(4),
                    height: s(18),
                    backgroundColor: THEME.accent1,
                    borderRadius: s(2),
                  }} />
                  <Text style={{
                    fontSize: s(14),
                    fontWeight: '700',
                    color: THEME.textSec,
                    letterSpacing: 0.3,
                  }}>
                    Verificación actual
                  </Text>
                </View>

                <PasswordField
                  label="Contraseña actual"
                  value={current}
                  setValue={setCurrent}
                  show={showCurrent}
                  toggleShow={() => setShowCurrent(!showCurrent)}
                  field="contraseña actual"
                  focused={currentFocused}
                  setFocused={setCurrentFocused}
                  iconColor="key-outline"
                  accent={THEME.accent1}
                />

                {/* ── SECCIÓN: NUEVA CONTRASEÑA ── */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: s(8),
                  marginBottom: s(14),
                  marginTop: s(8),
                }}>
                  <View style={{
                    width: s(4),
                    height: s(18),
                    backgroundColor: THEME.gold,
                    borderRadius: s(2),
                  }} />
                  <Text style={{
                    fontSize: s(14),
                    fontWeight: '700',
                    color: THEME.textSec,
                    letterSpacing: 0.3,
                  }}>
                    Nueva contraseña
                  </Text>
                </View>

                <PasswordField
                  label="Nueva contraseña"
                  value={newPass}
                  setValue={setNewPass}
                  show={showNew}
                  toggleShow={() => setShowNew(!showNew)}
                  field="nueva contraseña"
                  focused={newFocused}
                  setFocused={setNewFocused}
                  iconColor="lock-closed-outline"
                  accent={THEME.gold}
                />

                {/* ── INDICADOR DE FUERZA Y CHECKS ── */}
                {newPass.length > 0 && (
                  <GlassCard
                    style={{ padding: s(14), marginBottom: s(16) }}
                    borderColor={`${strengthColors[strength]}20`}
                    borderRadius={s(14)}
                    glowColor={strengthColors[strength]}
                    intensity={14}
                  >
                    {/* Header con label y icono */}
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: s(10),
                    }}>
                      <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: s(8),
                      }}>
                        <View style={{
                          width: s(28),
                          height: s(28),
                          borderRadius: s(9),
                          backgroundColor: `${strengthColors[strength]}15`,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                          <Ionicons
                            name={strengthIcons[strength] as any}
                            size={s(15)}
                            color={strengthColors[strength]}
                          />
                        </View>
                        <Text style={{
                          fontSize: s(11),
                          fontWeight: '700',
                          color: THEME.textSec,
                          textTransform: 'uppercase',
                          letterSpacing: 0.5,
                        }}>
                          Fuerza de contraseña
                        </Text>
                      </View>
                      <Text style={{
                        fontSize: s(13),
                        fontWeight: '800',
                        color: strengthColors[strength],
                        letterSpacing: 0.3,
                      }}>
                        {strengthLabels[strength]}
                      </Text>
                    </View>

                    {/* Barras de fuerza */}
                    <View style={{
                      flexDirection: 'row',
                      gap: s(6),
                      marginBottom: s(14),
                    }}>
                      {[1, 2, 3, 4].map(i => (
                        <View key={i} style={{ flex: 1 }}>
                          <View style={{
                            height: s(5),
                            borderRadius: s(3),
                            overflow: 'hidden',
                            backgroundColor: THEME.glassBorder,
                          }}>
                            {i <= strength && (
                              <LinearGradient
                                colors={[
                                  strengthColors[strength],
                                  `${strengthColors[strength]}CC`,
                                ]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={StyleSheet.absoluteFill}
                              />
                            )}
                          </View>
                        </View>
                      ))}
                    </View>

                    {/* Checks de requisitos */}
                    <View style={{ gap: s(8) }}>
                      {checks.map(c => (
                        <View
                          key={c.label}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: s(10),
                          }}
                        >
                          <View style={{
                            width: s(22),
                            height: s(22),
                            borderRadius: s(7),
                            backgroundColor: c.ok
                              ? `${THEME.success}15`
                              : THEME.glass,
                            borderWidth: 1,
                            borderColor: c.ok
                              ? `${THEME.success}30`
                              : THEME.glassBorder,
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}>
                            <Ionicons
                              name={c.ok ? 'checkmark' : 'close'}
                              size={s(12)}
                              color={c.ok ? THEME.success : THEME.textMuted}
                            />
                          </View>
                          <Text style={{
                            fontSize: s(12),
                            fontWeight: '600',
                            color: c.ok ? THEME.text : THEME.textMuted,
                            flex: 1,
                          }}>
                            {c.label}
                          </Text>
                          <Ionicons
                            name={c.icon as any}
                            size={s(13)}
                            color={c.ok ? THEME.success : THEME.textMuted}
                          />
                        </View>
                      ))}
                    </View>
                  </GlassCard>
                )}

                {/* ── CONFIRMAR ── */}
                <PasswordField
                  label="Confirmar nueva contraseña"
                  value={confirm}
                  setValue={setConfirm}
                  show={showConfirm}
                  toggleShow={() => setShowConfirm(!showConfirm)}
                  field="confirmar contraseña"
                  focused={confirmFocused}
                  setFocused={setConfirmFocused}
                  iconColor="shield-checkmark-outline"
                  accent={THEME.accent5}
                />

                {/* ── INDICADOR DE COINCIDENCIA ── */}
                {confirm.length > 0 && (
                  <GlassCard
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: s(12),
                      gap: s(10),
                      marginBottom: s(16),
                    }}
                    borderColor={
                      newPass === confirm
                        ? `${THEME.success}25`
                        : `${THEME.error}25`
                    }
                    borderRadius={s(12)}
                    glowColor={newPass === confirm ? THEME.success : THEME.error}
                    intensity={12}
                  >
                    <View style={{
                      width: s(28),
                      height: s(28),
                      borderRadius: s(9),
                      backgroundColor: newPass === confirm
                        ? `${THEME.success}15`
                        : `${THEME.error}15`,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                      <Ionicons
                        name={newPass === confirm ? 'checkmark-circle' : 'close-circle'}
                        size={s(16)}
                        color={newPass === confirm ? THEME.success : THEME.error}
                      />
                    </View>
                    <Text style={{
                      flex: 1,
                      fontSize: s(12),
                      fontWeight: '600',
                      color: newPass === confirm ? THEME.success : THEME.error,
                    }}>
                      {newPass === confirm
                        ? 'Las contraseñas coinciden'
                        : 'Las contraseñas no coinciden'}
                    </Text>
                  </GlassCard>
                )}

                {/* ── INFO HINT ── */}
                <GlassCard
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: s(14),
                    gap: s(12),
                    marginTop: s(8),
                  }}
                  borderColor={`${THEME.accent1}15`}
                  borderRadius={s(14)}
                  intensity={12}
                >
                  <View style={{
                    width: s(32),
                    height: s(32),
                    borderRadius: s(10),
                    backgroundColor: `${THEME.accent1}12`,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                    <Ionicons
                      name="information-circle-outline"
                      size={s(16)}
                      color={THEME.accent1}
                    />
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      fontSize: s(11),
                      color: THEME.textSec,
                      lineHeight: s(16),
                    }}
                    maxFontSizeMultiplier={1.3}
                  >
                    Tu nueva contraseña debe ser diferente a las últimas que has usado.
                  </Text>
                </GlassCard>

              </Animated.View>
            </View>
          </ScrollView>

          {/* ── FOOTER: BOTÓN ACTUALIZAR FIJO ── */}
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
              borderTopWidth: 1,
              borderTopColor: THEME.glassBorder,
              backgroundColor: THEME.dark,
            }}
          >
            <View style={{ ...maxContent, width: '100%' }}>
              <AnimatedTouchable
                onPress={save}
                activeOpacity={0.85}
                accessibilityLabel="Actualizar contraseña"
                style={{ minHeight: targets.buttonHeight }}
              >
                <LinearGradient
                  colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    borderRadius: s(16),
                    paddingVertical: s(16),
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: s(10),
                    ...Platform.select({
                      ios: {
                        shadowColor: THEME.gold,
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.4,
                        shadowRadius: 18,
                      },
                      android: { elevation: 10 },
                    }),
                  }}
                >
                  <Ionicons name="lock-closed" size={s(20)} color={THEME.dark} />
                  <Text style={{
                    fontSize: s(15),
                    fontWeight: '800',
                    color: THEME.dark,
                    letterSpacing: 0.8,
                  }}>
                    ACTUALIZAR CONTRASEÑA
                  </Text>
                </LinearGradient>
              </AnimatedTouchable>
            </View>
          </View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
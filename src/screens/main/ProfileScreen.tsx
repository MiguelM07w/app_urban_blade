import React, { useMemo, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StatusBar,
  Platform, StyleSheet, Animated, useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useAuth } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';
import { useLoyalty } from '../../context/LoyaltyContext';
import { useVoiceGuide } from '../../hooks/useVoiceGuide';
import Svg, {
  Path, Defs, Stop, Circle,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
} from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
// 🎨 THEME
// ═══════════════════════════════════════════════════════════════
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
// 🌊 MESH BACKGROUND
// ═══════════════════════════════════════════════════════════════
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
        position: 'absolute', bottom: 0, left: -60,
        transform: [{ translateX: tx1 }], opacity: 0.4,
      }}>
        <Svg width={svgW} height={h * 0.4} viewBox={`0 0 ${svgW} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="profMesh1" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.03" />
              <Stop offset="0.5" stopColor={THEME.accent1} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,${h * 0.15} C${svgW * 0.15},${h * 0.05} ${svgW * 0.3},${h * 0.2} ${svgW * 0.45},${h * 0.1} S${svgW * 0.7},${h * 0.22} ${svgW * 0.85},${h * 0.12} S${svgW},${h * 0.18} ${svgW},${h * 0.15} L${svgW},${h * 0.4} L0,${h * 0.4} Z`}
            fill="url(#profMesh1)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute', top: -40, right: -60,
        transform: [{ translateX: tx2 }], opacity: 0.2,
      }}>
        <Svg width={300} height={300} viewBox="0 0 300 300">
          <Defs>
            <RadialGradient id="profGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.07" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="150" cy="150" r="150" fill="url(#profGlow)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{
        position: 'absolute', top: '35%', left: -40,
        transform: [{ translateX: tx1 }], opacity: 0.18,
      }}>
        <Svg width={svgW} height={150} viewBox={`0 0 ${svgW} 150`}>
          <Defs>
            <SvgLinearGradient id="profLine" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,40 Q${svgW * 0.2},20 ${svgW * 0.4},40 T${svgW * 0.8},40 T${svgW},40`}
            stroke="url(#profLine)" strokeWidth="1" fill="none"
          />
          <Path
            d={`M0,80 Q${svgW * 0.25},60 ${svgW * 0.5},80 T${svgW},80`}
            stroke="url(#profLine)" strokeWidth="0.6" fill="none" opacity="0.5"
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
  const glow = useRef(new Animated.Value(0.04)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 0.10, duration: 5000 + d, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.04, duration: 5000 + d, useNativeDriver: true }),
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
const GlassCard = ({
  children, style, intensity = 18, borderColor,
  borderRadius: br = 22, glowColor, ...rest
}: any) => {
  const isIOS = Platform.OS === 'ios';
  const containerStyle = [{
    borderRadius: br, overflow: 'hidden' as const,
    borderWidth: 1, borderColor: borderColor || THEME.glassBorder,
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
const AnimatedTouchable = ({ onPress, style, children, disabled, activeOpacity = 0.85, ...rest }: any) => {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: sc }] }}>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        onPressIn={() =>
          !disabled &&
          Animated.spring(sc, { toValue: 0.96, friction: 5, useNativeDriver: true }).start()
        }
        onPressOut={() =>
          Animated.spring(sc, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start()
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
// 📋 MENU DATA
// ═══════════════════════════════════════════════════════════════
const MENU_SECTIONS = [
  {
    title: 'Cuenta', items: [
      { key: 'EditProfile', icon: 'person-outline', label: 'Editar datos personales', color: THEME.accent3 },
      { key: 'ChangePassword', icon: 'lock-closed-outline', label: 'Cambiar contraseña', color: THEME.accent5 },
      { key: 'NotificationSettings', icon: 'notifications-outline', label: 'Preferencias de notificación', color: THEME.accent4 },
    ],
  },
  {
    title: 'Preferencias', items: [
      { key: 'AccessibilitySettings', icon: 'accessibility-outline', label: 'Accesibilidad', color: THEME.success },
      { key: 'Favorites', icon: 'heart-outline', label: 'Barberos favoritos', color: THEME.error },
      { key: 'Loyalty', icon: 'trophy-outline', label: 'Mis puntos', color: THEME.accent2 },
    ],
  },
  {
    title: 'Actividad', items: [
      { key: 'History', icon: 'time-outline', label: 'Historial de servicios', color: THEME.accent1 },
      { key: 'Location', icon: 'location-outline', label: 'Cómo llegar', color: THEME.warning },
    ],
  },
  {
    title: 'Soporte', items: [
      { key: 'FAQ', icon: 'help-circle-outline', label: 'Preguntas frecuentes', color: THEME.accent5 },
      { key: 'About', icon: 'information-circle-outline', label: 'Sobre nosotros', color: THEME.textSec },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════
// 🏠 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function ProfileScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const { accessibleMode, targets } = useAccessible();
  const { points, tier } = useLoyalty();
  const { scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);

  const firstName = user?.name?.split(' ')[0] ?? 'Usuario';

  const voice = useVoiceGuide({
    screenName: 'Perfil',
    elements: [
      `Hola ${firstName}`,
      'Tu actividad: 28 citas, $2,240 gastados, nivel ' + tier,
      `Secciones del menú: ${MENU_SECTIONS.map(sec => sec.title).join(', ')}`,
      'Botón de cerrar sesión al final',
    ],
    delay: 1000,
  });

  // Animations
  const headerAnim = useAnimatedEntry(0);
  const statsAnim = useAnimatedEntry(200);
  const menuAnim = useAnimatedEntry(350);
  const avatarFloat = useSmoothLoop(-6, 3000);

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>

      {/* ── Fondo ── */}
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <MeshWaveBackground width={width} height={height} />
      <GlowOrb size={s(260)} top={-90} right={-80} color={THEME.gold} delay={0} />
      <GlowOrb size={s(180)} top={height * 0.45} left={-80} color={THEME.accent1} delay={2500} />
      <GlowOrb size={s(160)} bottom={height * 0.1} right={-50} color={THEME.accent5} delay={4000} />

      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: s(60), paddingTop: insets.top + s(8) }}
          showsVerticalScrollIndicator={false}
        >

          {/* ════ PROFILE CARD ════ */}
          <Animated.View style={{
            alignItems: 'center',
            paddingVertical: s(32),
            paddingHorizontal: s(24),
            opacity: headerAnim.fade,
            transform: [{ translateY: headerAnim.translateY }],
          }}>

            {/* Avatar flotante */}
            <Animated.View style={{
              transform: [{ translateY: avatarFloat }],
              marginBottom: s(20),
            }}>
              <GlassCard
                style={{
                  width: s(90),
                  height: s(90),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                borderColor={`${THEME.gold}30`}
                borderRadius={s(28)}
                glowColor={THEME.gold}
                intensity={20}
              >
                {/* Deco corner */}
                <LinearGradient
                  colors={[`${THEME.gold}12`, 'transparent']}
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: s(40), height: s(40),
                    borderTopLeftRadius: s(28),
                  }}
                />
                <Text style={{
                  fontSize: s(36),
                  fontWeight: '800',
                  color: THEME.gold,
                  letterSpacing: 0.5,
                }}>
                  {firstName.charAt(0).toUpperCase()}
                </Text>
              </GlassCard>

              {/* Indicador online */}
              <View style={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                width: s(16),
                height: s(16),
                borderRadius: s(8),
                backgroundColor: THEME.success,
                borderWidth: 2.5,
                borderColor: THEME.dark,
              }} />
            </Animated.View>

            {/* Nombre */}
            <Text style={{
              fontSize: s(24),
              fontWeight: '800',
              color: THEME.text,
              letterSpacing: 0.5,
              marginBottom: s(6),
            }} maxFontSizeMultiplier={1.3}>
              {user?.name || 'Usuario'}
            </Text>

            {/* Email */}
            <Text style={{
              fontSize: s(14),
              color: THEME.textSec,
              marginBottom: s(6),
            }}>
              {user?.email || 'correo@ejemplo.com'}
            </Text>

            {/* Desde */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: s(6),
            }}>
              <Ionicons name="calendar-outline" size={s(12)} color={THEME.textMuted} />
              <Text style={{
                fontSize: s(12),
                color: THEME.textMuted,
              }}>
                Cliente desde Ene 2024
              </Text>
            </View>
          </Animated.View>

          {/* ════ STATS ════ */}
          <Animated.View style={{
            flexDirection: 'row',
            paddingHorizontal: s(20),
            gap: s(10),
            marginBottom: s(28),
            opacity: statsAnim.fade,
            transform: [{ translateY: statsAnim.translateY }],
          }}>
            {[
              { num: '28', label: 'Citas', color: THEME.accent3, icon: 'calendar-outline' },
              { num: '$2.2k', label: 'Gastado', color: THEME.accent2, icon: 'wallet-outline' },
              { num: String(points), label: tier, color: THEME.gold, icon: 'trophy-outline' },
            ].map((stat, i) => (
              <View key={stat.label} style={{ flex: 1 }}>
                <GlassCard
                  style={{
                    alignItems: 'center',
                    paddingVertical: s(16),
                    paddingHorizontal: s(8),
                  }}
                  borderColor={`${stat.color}15`}
                  borderRadius={s(20)}
                  glowColor={stat.color}
                  intensity={14}
                >
                  {/* Deco corner */}
                  <View style={{
                    position: 'absolute', top: 0, right: 0,
                    width: s(28), height: s(28),
                    borderTopRightRadius: s(20),
                    borderBottomLeftRadius: s(18),
                    backgroundColor: `${stat.color}06`,
                  }} />

                  {/* Ícono */}
                  <View style={{
                    width: s(34),
                    height: s(34),
                    borderRadius: s(10),
                    backgroundColor: `${stat.color}12`,
                    borderWidth: 1,
                    borderColor: `${stat.color}20`,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginBottom: s(10),
                  }}>
                    <Ionicons name={stat.icon as any} size={s(16)} color={stat.color} />
                  </View>

                  <Text style={{
                    fontSize: s(22),
                    fontWeight: '800',
                    color: THEME.text,
                    letterSpacing: 0.3,
                    marginBottom: s(3),
                  }}>
                    {stat.num}
                  </Text>
                  <Text style={{
                    fontSize: s(10),
                    color: THEME.textSec,
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}>
                    {stat.label}
                  </Text>
                </GlassCard>
              </View>
            ))}
          </Animated.View>

          {/* ════ MENU SECTIONS ════ */}
          <Animated.View style={{
            opacity: menuAnim.fade,
            transform: [{ translateY: menuAnim.translateY }],
          }}>
            {MENU_SECTIONS.map((section, sectionIndex) => (
              <View key={section.title} style={{ marginBottom: s(8) }}>

                {/* Section header */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: s(24),
                  marginBottom: s(10),
                  marginTop: sectionIndex === 0 ? 0 : s(8),
                  gap: s(8),
                }}>
                  <View style={{
                    width: s(4),
                    height: s(16),
                    backgroundColor: THEME.gold,
                    borderRadius: s(2),
                    opacity: 0.5,
                  }} />
                  <Text style={{
                    fontSize: s(12),
                    fontWeight: '700',
                    color: THEME.textMuted,
                    textTransform: 'uppercase',
                    letterSpacing: 0.8,
                  }}>
                    {section.title}
                  </Text>
                </View>

                {/* Items */}
                <View style={{ paddingHorizontal: s(20), gap: s(8) }}>
                  {section.items.map((item) => (
                    <AnimatedTouchable
                      key={item.key}
                      onPress={() => {
                        voice.announceNavigation(item.label);
                        setTimeout(() => navigation.navigate(item.key), 300);
                      }}
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={item.label}
                      accessibilityHint={`Toca para ir a ${item.label}`}
                    >
                      <GlassCard
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          padding: s(16),
                          gap: s(14),
                        }}
                        borderColor={`${item.color}10`}
                        borderRadius={s(18)}
                        intensity={14}
                      >
                        {/* Ícono */}
                        <View style={{
                          width: s(44),
                          height: s(44),
                          borderRadius: s(14),
                          backgroundColor: `${item.color}12`,
                          borderWidth: 1,
                          borderColor: `${item.color}20`,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <Ionicons
                            name={item.icon as any}
                            size={s(20)}
                            color={item.color}
                          />
                        </View>

                        {/* Label */}
                        <Text style={{
                          flex: 1,
                          fontSize: s(14),
                          fontWeight: '600',
                          color: THEME.text,
                          letterSpacing: 0.2,
                        }} maxFontSizeMultiplier={1.3}>
                          {item.label}
                        </Text>

                        {/* Chevron */}
                        <View style={{
                          width: s(28),
                          height: s(28),
                          borderRadius: s(9),
                          backgroundColor: `${THEME.gold}06`,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                          <Ionicons
                            name="chevron-forward"
                            size={s(15)}
                            color={THEME.textMuted}
                          />
                        </View>
                      </GlassCard>
                    </AnimatedTouchable>
                  ))}
                </View>
              </View>
            ))}
          </Animated.View>

          {/* ════ LOGOUT ════ */}
          <View style={{
            paddingHorizontal: s(20),
            marginTop: s(24),
            marginBottom: s(12),
          }}>
            <AnimatedTouchable
              onPress={() => {
                voice.announceAction('Cerrando sesión. Hasta pronto.');
                setTimeout(() => logout(), 500);
              }}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              accessibilityHint="Toca para cerrar tu sesión actual"
            >
              <GlassCard
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: s(17),
                  paddingHorizontal: s(24),
                  gap: s(10),
                  minHeight: targets.buttonHeight,
                }}
                borderColor={`${THEME.error}20`}
                borderRadius={s(18)}
                glowColor={THEME.error}
                intensity={14}
              >
                {/* Fondo rojo sutil */}
                <View style={[
                  StyleSheet.absoluteFill,
                  {
                    backgroundColor: `${THEME.error}05`,
                    borderRadius: s(18),
                  },
                ]} />

                <View style={{
                  width: s(36),
                  height: s(36),
                  borderRadius: s(11),
                  backgroundColor: `${THEME.error}12`,
                  borderWidth: 1,
                  borderColor: `${THEME.error}20`,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Ionicons
                    name="log-out-outline"
                    size={s(18)}
                    color={THEME.error}
                  />
                </View>

                <Text style={{
                  fontSize: s(15),
                  fontWeight: '700',
                  color: THEME.error,
                  letterSpacing: 0.3,
                }}>
                  Cerrar Sesión
                </Text>
              </GlassCard>
            </AnimatedTouchable>
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
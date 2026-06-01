import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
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
  error: '#E85454',
};

const FAQ_DATA = [
  {
    category: 'Citas',
    icon: 'calendar-outline',
    color: '#5CE1E6',
    items: [
      {
        q: '¿Cómo cancelo mi cita?',
        a: 'Ve a Mis Citas, selecciona la cita que deseas cancelar y toca el botón Cancelar. La cancelación es gratuita hasta 2 horas antes.',
      },
      {
        q: '¿Puedo reagendar?',
        a: 'Sí, puedes reagendar hasta 2 horas antes de tu cita sin costo. Ve a tu cita y toca Reagendar.',
      },
      {
        q: '¿Cuánto tiempo antes debo llegar?',
        a: 'Te recomendamos llegar 5-10 minutos antes de tu cita para un servicio sin prisas.',
      },
      {
        q: '¿Atienden sin cita?',
        a: 'Sí, pero sujeto a disponibilidad. Te recomendamos agendar para garantizar tu lugar.',
      },
    ],
  },
  {
    category: 'Servicios',
    icon: 'cut-outline',
    color: '#A78BFA',
    items: [
      {
        q: '¿Qué incluye cada servicio?',
        a: 'Cada servicio incluye consulta previa con el barbero. Corte incluye lavado, fade incluye diseño personalizado, barba incluye toalla caliente.',
      },
      {
        q: '¿Hacen cortes para niños?',
        a: 'Sí, atendemos a partir de 5 años. Los niños reciben un 20% de descuento en servicios de corte.',
      },
      {
        q: '¿Puedo combinar servicios?',
        a: 'Sí, al agendar puedes seleccionar múltiples servicios o elegir nuestro combo Corte + Barba con descuento.',
      },
    ],
  },
  {
    category: 'Pagos',
    icon: 'wallet-outline',
    color: '#E8C547',
    items: [
      {
        q: '¿Aceptan tarjeta?',
        a: 'Sí, aceptamos efectivo, tarjetas de débito y crédito (Visa, Mastercard, AMEX), y transferencias.',
      },
      {
        q: '¿Cómo funcionan los puntos?',
        a: 'Acumulas 1 punto por cada $1 gastado. Puedes canjearlos por servicios gratuitos o descuentos.',
      },
      {
        q: '¿Puedo apartar productos?',
        a: 'Sí, puedes apartar productos desde la Tienda. El pago se realiza al recoger en tienda (no hay envío a domicilio).',
      },
    ],
  },
  {
    category: 'General',
    icon: 'information-circle-outline',
    color: '#FF7A5C',
    items: [
      {
        q: '¿Dónde están ubicados?',
        a: 'Av. Reforma 123, Col. Centro, CDMX. A 5 min del metro Hidalgo.',
      },
      {
        q: '¿Cuál es su horario?',
        a: 'Lunes a Viernes 9:00-20:00, Sábados 10:00-16:00, Domingos cerrado.',
      },
      {
        q: '¿Tienen estacionamiento?',
        a: 'No contamos con estacionamiento propio, pero hay varios estacionamientos públicos a 1 cuadra.',
      },
    ],
  },
];

// ─────────────────────────────────────────────
// Hooks UI
// ─────────────────────────────────────────────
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
  const translateY = useRef(new Animated.Value(26)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 700,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 700,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return { fade, translateY };
};

const useFloatAnim = (duration = 9000) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return anim;
};

// ─────────────────────────────────────────────
// Background
// ─────────────────────────────────────────────
const AmbientBackground = ({ width, height }: { width: number; height: number }) => {
  const a1 = useFloatAnim(10000);
  const a2 = useFloatAnim(13000);
  const a3 = useFloatAnim(16000);

  const tx1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-18, 18] });
  const ty1 = a1.interpolate({ inputRange: [0, 1], outputRange: [-10, 14] });

  const tx2 = a2.interpolate({ inputRange: [0, 1], outputRange: [16, -14] });
  const ty2 = a2.interpolate({ inputRange: [0, 1], outputRange: [8, -16] });

  const tx3 = a3.interpolate({ inputRange: [0, 1], outputRange: [-12, 22] });
  const ty3 = a3.interpolate({ inputRange: [0, 1], outputRange: [12, -8] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View
        style={{
          position: 'absolute',
          top: -40,
          right: -60,
          width: width * 0.65,
          height: width * 0.65,
          borderRadius: width,
          opacity: 0.28,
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
          position: 'absolute',
          bottom: height * 0.15,
          left: -90,
          width: width * 0.72,
          height: width * 0.72,
          borderRadius: width,
          opacity: 0.24,
          transform: [{ translateX: tx2 }, { translateY: ty2 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(92,225,230,0.18)', 'rgba(107,143,212,0.07)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          top: height * 0.35,
          right: -70,
          width: width * 0.5,
          height: width * 0.5,
          borderRadius: width,
          opacity: 0.2,
          transform: [{ translateX: tx3 }, { translateY: ty3 }],
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['rgba(255,122,92,0.16)', 'rgba(232,197,71,0.05)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

// ─────────────────────────────────────────────
// Shared UI
// ─────────────────────────────────────────────
const GlassCard = ({
  children,
  style,
  intensity = 16,
  borderColor,
  borderRadius: br = 20,
  glowColor,
}: any) => {
  const isIOS = Platform.OS === 'ios';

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
          shadowOpacity: glowColor ? 0.18 : 0.1,
          shadowRadius: 18,
        },
        android: { elevation: 5 },
      }),
    },
    style,
  ];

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
        colors={[
          'rgba(255,255,255,0.06)',
          'rgba(255,255,255,0.02)',
          'rgba(255,255,255,0.01)',
        ]}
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
  activeOpacity = 0.88,
  ...rest
}: any) => {
  const sc = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={{ transform: [{ scale: sc }], flex: style?.flex }}>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={activeOpacity}
        onPressIn={() =>
          !disabled &&
          Animated.spring(sc, {
            toValue: 0.98,
            friction: 5,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(sc, {
            toValue: 1,
            friction: 4,
            tension: 80,
            useNativeDriver: true,
          }).start()
        }
        style={style}
        {...rest}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────
export default function FAQScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { accessibleMode } = useAccessible();
  const [expanded, setExpanded] = useState<string | null>(null);

  const { width, height, isTablet, scale } = useResponsive();
  const s = (value: number) => scale(value);

  const headerAnim = useAnimatedEntry(0);
  const contentAnim = useAnimatedEntry(120);

  const maxContent = isTablet
    ? { maxWidth: 720, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const totalFaqs = useMemo(
    () => FAQ_DATA.reduce((acc, cat) => acc + cat.items.length, 0),
    [],
  );

  const speak = (msg: string) => {
    if (accessibleMode) {
      Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
    }
  };

  const toggle = (key: string, answer: string) => {
    const isExpanding = expanded !== key;
    setExpanded(isExpanding ? key : null);

    if (isExpanding) {
      speak(answer);
    }
  };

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

      {/* Header */}
      <Animated.View
        style={{
          paddingTop: insets.top + s(14),
          paddingHorizontal: s(20),
          paddingBottom: s(10),
          opacity: headerAnim.fade,
          transform: [{ translateY: headerAnim.translateY }],
          ...maxContent,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(14) }}>
          <AnimatedTouchable onPress={() => navigation.goBack()} accessibilityLabel="Volver">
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
                letterSpacing: 0.3,
              }}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
            >
              Preguntas Frecuentes
            </Text>
            <Text
              style={{
                fontSize: s(12),
                color: THEME.textSec,
                marginTop: s(2),
              }}
              maxFontSizeMultiplier={1.2}
            >
              Resuelve tus dudas antes de agendar
            </Text>
          </View>

          <GlassCard
            style={{
              paddingHorizontal: s(12),
              paddingVertical: s(8),
              alignItems: 'center',
            }}
            borderColor={`${THEME.accent3}24`}
            borderRadius={s(12)}
            intensity={14}
          >
            <Text
              style={{
                color: THEME.accent3,
                fontSize: s(11),
                fontWeight: '800',
                letterSpacing: 0.4,
              }}
              maxFontSizeMultiplier={1.1}
            >
              {totalFaqs} FAQ
            </Text>
          </GlassCard>
        </View>
      </Animated.View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: s(8),
          paddingBottom: insets.bottom + s(34),
        }}
      >
        <View style={{ paddingHorizontal: s(20), ...maxContent }}>
          <Animated.View
            style={{
              opacity: contentAnim.fade,
              transform: [{ translateY: contentAnim.translateY }],
            }}
          >
            {/* Intro card */}
            <GlassCard
              style={{
                padding: s(16),
                marginBottom: s(18),
              }}
              borderColor={`${THEME.gold}18`}
              borderRadius={s(18)}
              intensity={14}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
                <View
                  style={{
                    width: s(42),
                    height: s(42),
                    borderRadius: s(13),
                    backgroundColor: `${THEME.gold}14`,
                    borderWidth: 1,
                    borderColor: `${THEME.gold}28`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="help-buoy-outline" size={s(20)} color={THEME.gold} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: THEME.text,
                      fontSize: s(14),
                      fontWeight: '700',
                      marginBottom: s(3),
                    }}
                    maxFontSizeMultiplier={1.2}
                  >
                    Respuestas rápidas
                  </Text>
                  <Text
                    style={{
                      color: THEME.textSec,
                      fontSize: s(12),
                      lineHeight: s(18),
                    }}
                    maxFontSizeMultiplier={1.25}
                  >
                    Toca una pregunta para ver la respuesta. Si tienes modo accesible activo, también se leerá en voz alta.
                  </Text>
                </View>
              </View>
            </GlassCard>

            {FAQ_DATA.map((cat) => (
              <View key={cat.category} style={{ marginBottom: s(20) }}>
                {/* Category Title */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(8),
                    marginBottom: s(12),
                  }}
                >
                  <View
                    style={{
                      width: s(4),
                      height: s(18),
                      borderRadius: s(2),
                      backgroundColor: cat.color,
                    }}
                  />
                  <View
                    style={{
                      width: s(32),
                      height: s(32),
                      borderRadius: s(10),
                      backgroundColor: `${cat.color}18`,
                      borderWidth: 1,
                      borderColor: `${cat.color}28`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name={cat.icon as any} size={s(16)} color={cat.color} />
                  </View>
                  <Text
                    style={{
                      color: THEME.textSec,
                      fontSize: s(13),
                      fontWeight: '700',
                      letterSpacing: 0.4,
                      textTransform: 'uppercase',
                    }}
                    maxFontSizeMultiplier={1.2}
                  >
                    {cat.category}
                  </Text>

                  <View style={{ marginLeft: 'auto' }}>
                    <GlassCard
                      style={{
                        paddingHorizontal: s(10),
                        paddingVertical: s(6),
                      }}
                      borderColor={`${cat.color}25`}
                      borderRadius={s(10)}
                      intensity={10}
                    >
                      <Text
                        style={{
                          color: cat.color,
                          fontSize: s(11),
                          fontWeight: '800',
                        }}
                        maxFontSizeMultiplier={1.1}
                      >
                        {cat.items.length}
                      </Text>
                    </GlassCard>
                  </View>
                </View>

                {/* FAQ Group */}
                <GlassCard
                  style={{
                    padding: s(10),
                  }}
                  borderColor={`${cat.color}14`}
                  borderRadius={s(18)}
                  intensity={14}
                >
                  {cat.items.map((item, idx) => {
                    const key = `${cat.category}-${idx}`;
                    const isOpen = expanded === key;

                    return (
                      <AnimatedTouchable
                        key={key}
                        onPress={() => toggle(key, item.a)}
                        activeOpacity={0.9}
                        accessibilityRole="button"
                        accessibilityLabel={item.q}
                        accessibilityHint={isOpen ? 'Toca para cerrar' : 'Toca para ver respuesta'}
                        style={{ marginBottom: idx === cat.items.length - 1 ? 0 : s(8) }}
                      >
                        <View
                          style={{
                            borderRadius: s(14),
                            overflow: 'hidden',
                            backgroundColor: isOpen ? `${cat.color}10` : THEME.glass,
                            borderWidth: 1,
                            borderColor: isOpen ? `${cat.color}35` : THEME.glassBorder,
                          }}
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              padding: s(14),
                              gap: s(12),
                            }}
                          >
                            <View
                              style={{
                                width: s(34),
                                height: s(34),
                                borderRadius: s(11),
                                backgroundColor: isOpen
                                  ? `${cat.color}18`
                                  : 'rgba(255,255,255,0.04)',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Ionicons
                                name={isOpen ? 'help-circle' : 'help-circle-outline'}
                                size={s(16)}
                                color={isOpen ? cat.color : THEME.textMuted}
                              />
                            </View>

                            <Text
                              style={{
                                flex: 1,
                                color: THEME.text,
                                fontSize: s(13),
                                fontWeight: '700',
                                lineHeight: s(18),
                              }}
                              maxFontSizeMultiplier={1.25}
                            >
                              {item.q}
                            </Text>

                            <View
                              style={{
                                width: s(30),
                                height: s(30),
                                borderRadius: s(10),
                                backgroundColor: isOpen
                                  ? `${cat.color}18`
                                  : 'rgba(255,255,255,0.04)',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Ionicons
                                name={isOpen ? 'chevron-up' : 'chevron-down'}
                                size={s(16)}
                                color={isOpen ? cat.color : THEME.textMuted}
                              />
                            </View>
                          </View>

                          {isOpen && (
                            <View
                              style={{
                                paddingHorizontal: s(14),
                                paddingBottom: s(14),
                                paddingTop: s(2),
                              }}
                            >
                              <View
                                style={{
                                  height: 1,
                                  backgroundColor: `${cat.color}20`,
                                  marginLeft: s(46),
                                  marginBottom: s(12),
                                }}
                              />
                              <Text
                                style={{
                                  marginLeft: s(46),
                                  color: THEME.textSec,
                                  fontSize: s(12),
                                  lineHeight: s(19),
                                }}
                                maxFontSizeMultiplier={1.25}
                              >
                                {item.a}
                              </Text>
                            </View>
                          )}
                        </View>
                      </AnimatedTouchable>
                    );
                  })}
                </GlassCard>
              </View>
            ))}

            {/* Footer hint */}
            <GlassCard
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: s(14),
                gap: s(12),
              }}
              borderColor={`${THEME.accent1}16`}
              borderRadius={s(16)}
              intensity={12}
            >
              <View
                style={{
                  width: s(34),
                  height: s(34),
                  borderRadius: s(11),
                  backgroundColor: `${THEME.accent1}14`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={s(17)} color={THEME.accent1} />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: THEME.text,
                    fontSize: s(12),
                    fontWeight: '700',
                    marginBottom: s(3),
                  }}
                  maxFontSizeMultiplier={1.2}
                >
                  ¿No encontraste tu respuesta?
                </Text>
                <Text
                  style={{
                    color: THEME.textSec,
                    fontSize: s(11),
                    lineHeight: s(16),
                  }}
                  maxFontSizeMultiplier={1.25}
                >
                  Escríbenos por WhatsApp o llámanos y te ayudamos con tu cita, servicio o pago.
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={s(16)} color={THEME.textMuted} />
            </GlassCard>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}
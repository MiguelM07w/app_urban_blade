import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Platform,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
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
};

const ALL_BARBERS = [
  { id: '1', name: 'Miguel Ángel', specialty: 'Fades & Diseños', rating: 4.9, reviews: 128, icon: 'account-circle', experience: '8 años', education: 'Academia de Barbería Profesional CDMX', bio: 'Especialista en fades y diseños creativos. Más de 8 años transformando looks con precisión milimétrica.', certifications: ['Barbería Avanzada', 'Colorimetría', 'Diseño de Cejas'] },
  { id: '2', name: 'Carlos Ruiz', specialty: 'Barba & Afeitado', rating: 4.8, reviews: 96, icon: 'account-circle', experience: '6 años', education: 'Barber School Internacional', bio: 'Maestro del afeitado clásico con navaja. Cada servicio es una experiencia de relajación y estilo.', certifications: ['Afeitado Clásico', 'Tratamientos Faciales'] },
  { id: '3', name: 'Andrés López', specialty: 'Cortes Modernos', rating: 4.7, reviews: 74, icon: 'account-circle', experience: '5 años', education: 'Instituto de Estética y Barbería', bio: 'Siempre al día con las tendencias. Cortes modernos y juveniles con acabado premium.', certifications: ['Tendencias 2025', 'Texturizado'] },
  { id: '4', name: 'Luis Moreno', specialty: 'Estilos Clásicos', rating: 4.6, reviews: 52, icon: 'account-circle', experience: '10 años', education: 'Maestro Barbero - Tradición Europea', bio: 'Veterano del oficio. Especializado en estilos clásicos, pompadours y cortes ejecutivos.', certifications: ['Barbería Clásica Europea', 'Grooming Premium'] },
];

// ─── HOOKS RESPONSIVE & ANIMACIONES ───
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

// ─── FONDO ANIMADO ───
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
export default function BarbersScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const { isTablet, isSmall, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const headerAnim = useAnimatedEntry(0);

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

      <View style={{ flex: 1 }}>
        <FlatList
          data={ALL_BARBERS}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + s(14),
            paddingBottom: insets.bottom + s(40),
          }}
          ListHeaderComponent={
            <Animated.View style={{
              opacity: headerAnim.fade,
              transform: [{ translateY: headerAnim.translateY }],
              ...maxContent,
            }}>
              {/* ── HEADER ── */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: s(14),
                paddingHorizontal: s(20),
                marginBottom: s(20),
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
                    Barberos
                  </Text>
                  <Text
                    style={{
                      fontSize: s(13),
                      color: THEME.textSec,
                      marginTop: s(2),
                    }}
                    numberOfLines={1}
                  >
                    Nuestro equipo profesional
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
                    {ALL_BARBERS.length}
                  </Text>
                </GlassCard>
              </View>

              {/* ── SECTION LABEL ── */}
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
                  backgroundColor: THEME.gold,
                  borderRadius: s(2),
                }} />
                <Text style={{
                  fontSize: s(14),
                  fontWeight: '700',
                  color: THEME.textSec,
                  letterSpacing: 0.3,
                }}>
                  Disponibles · Toca para ver detalles
                </Text>
              </View>
            </Animated.View>
          }
          renderItem={({ item, index }) => {
            const ItemAnim = () => {
              const anim = useAnimatedEntry(100 + index * 80);
              return (
                <Animated.View style={{
                  opacity: anim.fade,
                  transform: [{ translateY: anim.translateY }],
                  paddingHorizontal: s(20),
                  marginBottom: s(12),
                  ...maxContent,
                }}>
                  <AnimatedTouchable
                    activeOpacity={0.85}
                    onPress={() => navigation.navigate('BarberDetail', { barber: item })}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name}, ${item.specialty}, ${item.rating} estrellas`}
                  >
                    <GlassCard
                      style={{ padding: s(16) }}
                      borderColor={`${THEME.gold}12`}
                      borderRadius={s(20)}
                      intensity={14}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {/* AVATAR */}
                        <View style={{
                          width: s(58),
                          height: s(58),
                          borderRadius: s(18),
                          backgroundColor: `${THEME.gold}10`,
                          borderWidth: 1.5,
                          borderColor: `${THEME.gold}25`,
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginRight: s(14),
                        }}>
                          <Text style={{
                            fontSize: s(22),
                            fontWeight: '800',
                            color: THEME.gold,
                          }}>
                            {item.name.charAt(0)}
                          </Text>
                        </View>

                        {/* INFO */}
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
                            {item.name}
                          </Text>

                          <Text
                            style={{
                              fontSize: s(12),
                              color: THEME.textSec,
                              marginBottom: s(8),
                            }}
                            numberOfLines={1}
                            maxFontSizeMultiplier={1.3}
                          >
                            {item.specialty}
                          </Text>

                          <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: s(6),
                            flexWrap: 'wrap',
                          }}>
                            {/* Rating badge */}
                            <View style={{
                              backgroundColor: `${THEME.accent2}10`,
                              borderRadius: s(8),
                              paddingHorizontal: s(8),
                              paddingVertical: s(3),
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: s(4),
                              borderWidth: 1,
                              borderColor: `${THEME.accent2}20`,
                            }}>
                              <Ionicons name="star" size={s(11)} color={THEME.accent2} />
                              <Text style={{
                                fontSize: s(11),
                                fontWeight: '700',
                                color: THEME.accent2,
                              }}>
                                {item.rating}
                              </Text>
                              <Text style={{
                                fontSize: s(10),
                                color: THEME.textMuted,
                                fontWeight: '500',
                              }}>
                                ({item.reviews})
                              </Text>
                            </View>

                            {/* Experience badge */}
                            <View style={{
                              backgroundColor: `${THEME.gold}10`,
                              borderRadius: s(8),
                              paddingHorizontal: s(8),
                              paddingVertical: s(3),
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: s(4),
                              borderWidth: 1,
                              borderColor: `${THEME.gold}20`,
                            }}>
                              <Ionicons name="time-outline" size={s(11)} color={THEME.gold} />
                              <Text style={{
                                fontSize: s(11),
                                fontWeight: '700',
                                color: THEME.gold,
                              }}>
                                {item.experience}
                              </Text>
                            </View>
                          </View>
                        </View>

                        {/* CHEVRON */}
                        <View style={{
                          width: s(32),
                          height: s(32),
                          borderRadius: s(10),
                          backgroundColor: THEME.glass,
                          borderWidth: 1,
                          borderColor: THEME.glassBorder,
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginLeft: s(10),
                        }}>
                          <Ionicons
                            name="chevron-forward"
                            size={s(16)}
                            color={THEME.gold}
                          />
                        </View>
                      </View>
                    </GlassCard>
                  </AnimatedTouchable>
                </Animated.View>
              );
            };
            return <ItemAnim />;
          }}
        />
      </View>
    </View>
  );
}
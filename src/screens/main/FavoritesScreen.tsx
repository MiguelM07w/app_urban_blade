import React, { useMemo, useRef, useEffect } from 'react';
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
import { useFavorites } from '../../context/FavoritesContext';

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
  error: '#E85454',
  heart: '#FF4D6D',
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

  const tx1 = wave1.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -40, -80, -40, 0] });
  const tx2 = wave2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 60, 0] });
  const tx3 = wave3.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, -50, 30, 0] });
  const tx4 = wave4.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -70, 0] });
  const tx5 = wave5.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 90, 0] });
  const ty1 = verticalFlow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -12, 0] });
  const ty2 = verticalFlow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 8, 0] });
  const scale1 = wave2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.05, 1] });
  const rotate3 = wave3.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '3deg'] });

  const svgW = w + 200;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={{ position: 'absolute', top: -60, left: -100, transform: [{ translateX: tx5 }, { translateY: ty2 }], opacity: 0.5 }}>
        <Svg width={svgW} height={h * 0.55} viewBox={`0 0 ${svgW} ${h * 0.55}`}>
          <Defs>
            <SvgLinearGradient id="topAmbient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0.05" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.03" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,0 L0,${h * 0.32} C${svgW * 0.2},${h * 0.42} ${svgW * 0.35},${h * 0.22} ${svgW * 0.5},${h * 0.3} S${svgW * 0.8},${h * 0.4} ${svgW},${h * 0.28} L${svgW},0 Z`} fill="url(#topAmbient)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: h * 0.05, left: -150, transform: [{ translateX: tx4 }], opacity: 0.35 }}>
        <Svg width={svgW + 100} height={h * 0.4} viewBox={`0 0 ${svgW + 100} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="topSecondary" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.accent3} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.18} C${svgW * 0.15},${h * 0.08} ${svgW * 0.3},${h * 0.28} ${svgW * 0.5},${h * 0.18} S${svgW * 0.75},${h * 0.08} ${svgW + 100},${h * 0.2} L${svgW + 100},0 L0,0 Z`} fill="url(#topSecondary)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: h * 0.3, left: -120, transform: [{ translateX: tx3 }, { translateY: ty1 }, { rotate: rotate3 }], opacity: 0.3 }}>
        <Svg width={svgW} height={h * 0.5} viewBox={`0 0 ${svgW} ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="midWave" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0.06" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.25} C${svgW * 0.2},${h * 0.15} ${svgW * 0.4},${h * 0.35} ${svgW * 0.6},${h * 0.25} S${svgW * 0.85},${h * 0.15} ${svgW},${h * 0.28} L${svgW},${h * 0.5} L0,${h * 0.5} Z`} fill="url(#midWave)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', bottom: h * 0.05, left: -100, transform: [{ translateX: tx2 }, { scale: scale1 }], opacity: 0.45 }}>
        <Svg width={svgW} height={h * 0.45} viewBox={`0 0 ${svgW} ${h * 0.45}`}>
          <Defs>
            <SvgLinearGradient id="bottomFlow" x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.4" stopColor={THEME.accent2} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0.04" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.2} C${svgW * 0.18},${h * 0.05} ${svgW * 0.35},${h * 0.3} ${svgW * 0.5},${h * 0.15} S${svgW * 0.75},${h * 0.3} ${svgW},${h * 0.18} L${svgW},${h * 0.45} L0,${h * 0.45} Z`} fill="url(#bottomFlow)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', bottom: -40, left: -80, transform: [{ translateX: tx1 }, { translateY: ty2 }], opacity: 0.6 }}>
        <Svg width={svgW} height={h * 0.4} viewBox={`0 0 ${svgW} ${h * 0.4}`}>
          <Defs>
            <SvgLinearGradient id="bottomMain" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.goldDark} stopOpacity="0.07" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,${h * 0.15} C${svgW * 0.12},${h * 0.02} ${svgW * 0.28},${h * 0.25} ${svgW * 0.42},${h * 0.12} S${svgW * 0.65},${h * 0.28} ${svgW * 0.78},${h * 0.15} S${svgW * 0.95},${h * 0.05} ${svgW},${h * 0.12} L${svgW},${h * 0.4} L0,${h * 0.4} Z`} fill="url(#bottomMain)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', right: -100, top: h * 0.25, transform: [{ translateX: tx1 }], opacity: 0.4 }}>
        <Svg width={250} height={h * 0.5} viewBox={`0 0 250 ${h * 0.5}`}>
          <Defs>
            <SvgLinearGradient id="sideGlow" x1="1" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M250,0 C200,${h * 0.1} 230,${h * 0.2} 180,${h * 0.3} C130,${h * 0.4} 200,${h * 0.45} 250,${h * 0.5} L250,0 Z`} fill="url(#sideGlow)" />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ─── GLASS CARD ───
const GlassCard = ({ children, style, intensity = 18, borderColor, borderRadius: br = 22, glowColor, ...rest }: any) => {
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
export default function FavoritesScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode } = useAccessible();
  const { favorites, toggleFavorite } = useFavorites();
  const { isTablet, isSmall, scale, width, height } = useResponsive();
  const s = (b: number) => scale(b);
  const maxContent = isTablet
    ? { maxWidth: 960, alignSelf: 'center' as const, width: '100%' as const }
    : {};

  const headerAnim = useAnimatedEntry(0);

  const speak = (msg: string) => {
    if (accessibleMode) Speech.speak(msg, { language: 'es-MX', rate: 0.9 });
  };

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

      <View style={{ flex: 1 }}>
        <FlatList
          data={favorites}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + s(14),
            paddingBottom: insets.bottom + s(40),
            flexGrow: 1,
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
                    allowFontScaling={false}
                  >
                    Mis Favoritos
                  </Text>
                  <Text
                    style={{
                      fontSize: s(13),
                      color: THEME.textSec,
                      marginTop: s(2),
                    }}
                    numberOfLines={1}
                    allowFontScaling={false}
                  >
                    Tus barberos preferidos
                  </Text>
                </View>

                <GlassCard
                  style={{
                    paddingHorizontal: s(14),
                    paddingVertical: s(8),
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: s(6),
                  }}
                  borderColor={`${THEME.heart}30`}
                  borderRadius={s(12)}
                  intensity={14}
                  glowColor={THEME.heart}
                >
                  <Ionicons name="heart" size={s(13)} color={THEME.heart} />
                  <Text
                    style={{
                      fontSize: s(13),
                      fontWeight: '800',
                      color: THEME.heart,
                    }}
                    allowFontScaling={false}
                  >
                    {favorites.length}
                  </Text>
                </GlassCard>
              </View>

              {/* ── SECTION LABEL (solo si hay favoritos) ── */}
              {favorites.length > 0 && (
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
                    backgroundColor: THEME.heart,
                    borderRadius: s(2),
                  }} />
                  <Text style={{
                    fontSize: s(13),
                    fontWeight: '700',
                    color: THEME.textSec,
                    letterSpacing: 0.4,
                    textTransform: 'uppercase',
                  }}
                    allowFontScaling={false}
                  >
                    {favorites.length === 1 ? 'Tu favorito' : `${favorites.length} favoritos`}
                  </Text>
                </View>
              )}
            </Animated.View>
          }
          ListEmptyComponent={
            <View style={{
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: s(40),
              paddingHorizontal: s(24),
              ...maxContent,
            }}>
              <GlassCard
                style={{
                  padding: s(28),
                  alignItems: 'center',
                  width: '100%',
                }}
                borderColor={`${THEME.heart}20`}
                borderRadius={s(22)}
                glowColor={THEME.heart}
                intensity={16}
              >
                <LinearGradient
                  colors={[`${THEME.heart}08`, 'transparent']}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: s(100),
                  }}
                />

                {/* Icono grande de corazón */}
                <View style={{
                  width: s(80),
                  height: s(80),
                  borderRadius: s(25),
                  backgroundColor: `${THEME.heart}12`,
                  borderWidth: 2,
                  borderColor: `${THEME.heart}30`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: s(18),
                  ...Platform.select({
                    ios: {
                      shadowColor: THEME.heart,
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.4,
                      shadowRadius: 16,
                    },
                    android: { elevation: 8 },
                  }),
                }}>
                  <Ionicons name="heart-outline" size={s(40)} color={THEME.heart} />
                </View>

                <Text
                  style={{
                    fontSize: s(16),
                    fontWeight: '800',
                    color: THEME.text,
                    letterSpacing: 0.3,
                    textAlign: 'center',
                    marginBottom: s(6),
                  }}
                  allowFontScaling={false}
                >
                  Sin favoritos aún
                </Text>

                <Text
                  style={{
                    color: THEME.textSec,
                    fontSize: s(13),
                    textAlign: 'center',
                    lineHeight: s(19),
                    marginBottom: s(20),
                    paddingHorizontal: s(8),
                  }}
                  allowFontScaling={false}
                >
                  Agrega barberos a tus favoritos para encontrarlos rápido y agendar citas con un toque.
                </Text>

                <AnimatedTouchable
                  onPress={() => navigation.navigate('Barbers')}
                  activeOpacity={0.85}
                  accessibilityLabel="Descubrir barberos"
                >
                  <LinearGradient
                    colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      borderRadius: s(14),
                      paddingVertical: s(14),
                      paddingHorizontal: s(28),
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(8),
                      ...Platform.select({
                        ios: {
                          shadowColor: THEME.gold,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.4,
                          shadowRadius: 14,
                        },
                        android: { elevation: 8 },
                      }),
                    }}
                  >
                    <Ionicons name="search-outline" size={s(18)} color={THEME.dark} />
                    <Text
                      style={{
                        color: THEME.dark,
                        fontWeight: '800',
                        fontSize: s(14),
                        letterSpacing: 0.5,
                      }}
                      allowFontScaling={false}
                    >
                      DESCUBRIR BARBEROS
                    </Text>
                  </LinearGradient>
                </AnimatedTouchable>
              </GlassCard>
            </View>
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
                  <GlassCard
                    style={{ padding: s(16) }}
                    borderColor={`${THEME.heart}15`}
                    borderRadius={s(20)}
                    intensity={14}
                    accessibilityLabel={`${item.name}, ${item.specialty}, ${item.rating} estrellas, ${item.totalAppointments} citas juntos`}
                  >
                    {/* Indicador lateral rojo de favorito */}
                    <View style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: s(3),
                      backgroundColor: THEME.heart,
                      borderTopLeftRadius: s(20),
                      borderBottomLeftRadius: s(20),
                    }} />

                    {/* ── PARTE SUPERIOR ── */}
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: s(14),
                    }}>
                      {/* AVATAR con inicial */}
                      <View style={{
                        width: s(58),
                        height: s(58),
                        borderRadius: s(18),
                        backgroundColor: `${THEME.gold}10`,
                        borderWidth: 1.5,
                        borderColor: `${THEME.gold}30`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Text
                          style={{
                            fontSize: s(22),
                            fontWeight: '800',
                            color: THEME.gold,
                          }}
                          allowFontScaling={false}
                        >
                          {item.name?.charAt(0) || '?'}
                        </Text>
                      </View>

                      {/* INFO */}
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          style={{
                            fontWeight: '700',
                            color: THEME.text,
                            fontSize: s(isSmall ? 14 : 15),
                            letterSpacing: 0.2,
                            marginBottom: s(3),
                          }}
                          numberOfLines={1}
                          allowFontScaling={false}
                        >
                          {item.name}
                        </Text>
                        <Text
                          style={{
                            color: THEME.textSec,
                            fontSize: s(12),
                            marginBottom: s(6),
                          }}
                          numberOfLines={1}
                          allowFontScaling={false}
                        >
                          {item.specialty}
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
                            borderWidth: 1,
                            borderColor: `${THEME.accent2}20`,
                          }}>
                            <Ionicons name="star" size={s(11)} color={THEME.accent2} />
                            <Text
                              style={{
                                fontSize: s(11),
                                fontWeight: '700',
                                color: THEME.accent2,
                              }}
                              allowFontScaling={false}
                            >
                              {item.rating}
                            </Text>
                            <Text
                              style={{
                                fontSize: s(10),
                                color: THEME.textMuted,
                                fontWeight: '500',
                              }}
                              allowFontScaling={false}
                            >
                              ({item.reviews})
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* BOTÓN HEART */}
                      <AnimatedTouchable
                        onPress={() => {
                          toggleFavorite(item);
                          speak(`${item.name} removido de favoritos`);
                        }}
                        accessibilityLabel={`Quitar ${item.name} de favoritos`}
                      >
                        <View style={{
                          width: s(38),
                          height: s(38),
                          borderRadius: s(12),
                          backgroundColor: `${THEME.heart}15`,
                          borderWidth: 1,
                          borderColor: `${THEME.heart}30`,
                          alignItems: 'center',
                          justifyContent: 'center',
                          ...Platform.select({
                            ios: {
                              shadowColor: THEME.heart,
                              shadowOffset: { width: 0, height: 4 },
                              shadowOpacity: 0.3,
                              shadowRadius: 8,
                            },
                            android: { elevation: 4 },
                          }),
                        }}>
                          <Ionicons name="heart" size={s(18)} color={THEME.heart} />
                        </View>
                      </AnimatedTouchable>
                    </View>

                    {/* ── STATS ── */}
                    <View style={{
                      flexDirection: 'row',
                      gap: s(8),
                      marginTop: s(14),
                      paddingTop: s(14),
                      borderTopWidth: 1,
                      borderTopColor: THEME.glassBorder,
                    }}>
                      <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: s(6),
                        backgroundColor: `${THEME.accent1}10`,
                        paddingHorizontal: s(10),
                        paddingVertical: s(6),
                        borderRadius: s(10),
                        borderWidth: 1,
                        borderColor: `${THEME.accent1}20`,
                      }}>
                        <Ionicons name="calendar" size={s(12)} color={THEME.accent1} />
                        <Text
                          style={{
                            fontSize: s(11),
                            color: THEME.accent1,
                            fontWeight: '700',
                          }}
                          allowFontScaling={false}
                        >
                          {item.totalAppointments} {item.totalAppointments === 1 ? 'cita juntos' : 'citas juntos'}
                        </Text>
                      </View>
                    </View>

                    {/* ── ACTIONS ── */}
                    <View style={{
                      flexDirection: 'row',
                      gap: s(10),
                      marginTop: s(12),
                    }}>
                      {/* Botón Agendar (primario dorado) */}
                      <AnimatedTouchable
                        onPress={() => {
                          speak('Agendar cita');
                          navigation.navigate('AppointmentFlow');
                        }}
                        accessibilityLabel={`Agendar cita con ${item.name}`}
                        style={{ flex: 1 }}
                      >
                        <LinearGradient
                          colors={[THEME.goldLight, THEME.gold, THEME.goldDark]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={{
                            borderRadius: s(12),
                            paddingVertical: s(11),
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: s(6),
                            ...Platform.select({
                              ios: {
                                shadowColor: THEME.gold,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.35,
                                shadowRadius: 10,
                              },
                              android: { elevation: 6 },
                            }),
                          }}
                        >
                          <Ionicons name="calendar-outline" size={s(15)} color={THEME.dark} />
                          <Text
                            style={{
                              color: THEME.dark,
                              fontWeight: '800',
                              fontSize: s(13),
                              letterSpacing: 0.4,
                            }}
                            allowFontScaling={false}
                          >
                            Agendar
                          </Text>
                        </LinearGradient>
                      </AnimatedTouchable>

                      {/* Botón Perfil (secundario glass) */}
                      <AnimatedTouchable
                        onPress={() => {
                          speak('Ver perfil');
                          navigation.navigate('BarberDetail', { barber: item });
                        }}
                        accessibilityLabel={`Ver perfil de ${item.name}`}
                        style={{ flex: 1 }}
                      >
                        <GlassCard
                          style={{
                            paddingVertical: s(11),
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: s(6),
                          }}
                          borderColor={`${THEME.gold}20`}
                          borderRadius={s(12)}
                          intensity={12}
                        >
                          <Ionicons name="person-outline" size={s(15)} color={THEME.gold} />
                          <Text
                            style={{
                              color: THEME.gold,
                              fontWeight: '700',
                              fontSize: s(13),
                              letterSpacing: 0.4,
                            }}
                            allowFontScaling={false}
                          >
                            Perfil
                          </Text>
                        </GlassCard>
                      </AnimatedTouchable>
                    </View>
                  </GlassCard>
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
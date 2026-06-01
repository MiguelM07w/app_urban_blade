import React, { useMemo, useEffect, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StatusBar, Platform,
  Alert, useWindowDimensions, StyleSheet, Animated, Image,
  ImageSourcePropType,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';
import { useCart } from '../../context/CartContext';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, {
  Path, Defs, Stop,
  LinearGradient as SvgLinearGradient,
} from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
// 📸 IMÁGENES DE PRODUCTOS
// ═══════════════════════════════════════════════════════════════
import hairWax from '../../../assets/images/products/hair-wax.png';
import beardBalm from '../../../assets/images/products/beard-balm.png';
import beardOil from '../../../assets/images/products/beard-oil.png';
import woodComb from '../../../assets/images/products/wood-comb.png';
import aftershave from '../../../assets/images/products/aftershave.png';
import careKit from '../../../assets/images/products/care-kit.png';

const PRODUCT_IMAGES: Record<string, ImageSourcePropType> = {
  p1: hairWax,
  p2: beardBalm,
  p3: beardOil,
  p4: woodComb,
  p5: aftershave,
  p6: careKit,
};

// ═══════════════════════════════════════════════════════════════
// 🎨 THEME
// ═══════════════════════════════════════════════════════════════
const THEME = {
  dark: '#06090F',
  darkAlt: '#0C1117',
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.08)',
  gold: '#D4A574',
  goldLight: '#E8C9A0',
  text: '#F5F0EB',
  textSec: 'rgba(245,240,235,0.60)',
  textMuted: 'rgba(245,240,235,0.30)',
  accent1: '#6B8FD4',
  accent2: '#E8C547',
  accent3: '#5CE1E6',
  accent4: '#FF7A5C',
  accent5: '#A78BFA',
  success: '#4AE88B',
  warning: '#FF9800',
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
  const translateY = useRef(new Animated.Value(25)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 800, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 700, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { fade, translateY };
};

const useContinuousAnim = (duration = 8000) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true })).start();
  }, []);
  return anim;
};

// ═══════════════════════════════════════════════════════════════
// 🌊 STORE WAVES BACKGROUND
// ═══════════════════════════════════════════════════════════════
const StoreWavesBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousAnim(14000);
  const wave2 = useContinuousAnim(19000);
  const wave3 = useContinuousAnim(23000);
  const wave4 = useContinuousAnim(17000);

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, -20, -38, -20, 8, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 25, 45, 25, 0],
  });
  const tx3 = wave3.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [0, -22, 12, 0],
  });
  const tx4 = wave4.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -15, -30, -15, 0],
  });

  const svgW = w + 140;
  const sH = h / 3;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Wave 1: Top gold */}
      <Animated.View style={{ position: 'absolute', top: sH * 0.05, left: -70, transform: [{ translateX: tx1 }] }}>
        <Svg width={svgW} height={200} viewBox={`0 0 ${svgW} 200`}>
          <Defs>
            <SvgLinearGradient id="sw1" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.07" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,110 C${svgW * 0.1},50 ${svgW * 0.2},145 ${svgW * 0.32},85 S${svgW * 0.48},155 ${svgW * 0.58},95 S${svgW * 0.74},135 ${svgW * 0.88},75 S${svgW},125 ${svgW},105 L${svgW},200 L0,200 Z`}
            fill="url(#sw1)"
          />
        </Svg>
      </Animated.View>

      {/* Wave 2: Mid accent blue */}
      <Animated.View style={{ position: 'absolute', top: sH * 0.45, left: -50, transform: [{ translateX: tx2 }] }}>
        <Svg width={svgW} height={180} viewBox={`0 0 ${svgW} 180`}>
          <Defs>
            <SvgLinearGradient id="sw2" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent1} stopOpacity="0.08" />
              <Stop offset="0.6" stopColor={THEME.accent1} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,95 C${svgW * 0.14},35 ${svgW * 0.28},125 ${svgW * 0.4},65 S${svgW * 0.58},135 ${svgW * 0.72},55 S${svgW * 0.92},115 ${svgW},75 L${svgW},180 L0,180 Z`}
            fill="url(#sw2)"
          />
        </Svg>
      </Animated.View>

      {/* Wave 3: Center gold flowing lines */}
      <Animated.View style={{ position: 'absolute', top: sH * 0.85, left: -60, transform: [{ translateX: tx3 }] }}>
        <Svg width={svgW} height={140} viewBox={`0 0 ${svgW} 140`}>
          <Defs>
            <SvgLinearGradient id="sw3" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.16" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.09" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.16" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,45 Q${svgW * 0.09},12 ${svgW * 0.2},45 T${svgW * 0.4},45 T${svgW * 0.6},45 T${svgW * 0.8},45 T${svgW},45`}
            stroke="url(#sw3)" strokeWidth="2" fill="none" />
          <Path d={`M0,75 Q${svgW * 0.11},42 ${svgW * 0.22},75 T${svgW * 0.44},75 T${svgW * 0.66},75 T${svgW * 0.88},75 T${svgW},75`}
            stroke="url(#sw3)" strokeWidth="1.2" fill="none" opacity="0.55" />
          <Path d={`M0,105 Q${svgW * 0.07},75 ${svgW * 0.17},105 T${svgW * 0.37},105 T${svgW * 0.57},105 T${svgW * 0.77},105 T${svgW},105`}
            stroke="url(#sw3)" strokeWidth="0.7" fill="none" opacity="0.3" />
        </Svg>
      </Animated.View>

      {/* Wave 4: Lower purple */}
      <Animated.View style={{ position: 'absolute', top: sH * 1.3, left: -50, transform: [{ translateX: tx4 }] }}>
        <Svg width={svgW} height={190} viewBox={`0 0 ${svgW} 190`}>
          <Defs>
            <SvgLinearGradient id="sw4" x1="0" y1="0" x2="1" y2="0.5">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent5} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.accent5} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,105 C${svgW * 0.12},38 ${svgW * 0.28},145 ${svgW * 0.42},75 S${svgW * 0.62},155 ${svgW * 0.78},65 S${svgW},135 ${svgW},95 L${svgW},190 L0,190 Z`}
            fill="url(#sw4)"
          />
        </Svg>
      </Animated.View>

      {/* Wave 5: Bottom gold */}
      <Animated.View style={{ position: 'absolute', top: sH * 1.8, left: -70, transform: [{ translateX: tx1 }] }}>
        <Svg width={svgW} height={210} viewBox={`0 0 ${svgW} 210`}>
          <Defs>
            <SvgLinearGradient id="sw5" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="0.3" stopColor={THEME.gold} stopOpacity="0.09" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.06" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,125 C${svgW * 0.12},48 ${svgW * 0.24},155 ${svgW * 0.38},85 S${svgW * 0.54},170 ${svgW * 0.68},95 S${svgW * 0.84},145 ${svgW * 0.94},65 S${svgW},130 ${svgW},105 L${svgW},210 L0,210 Z`}
            fill="url(#sw5)"
          />
        </Svg>
      </Animated.View>

      {/* Wave 6: Far bottom lines */}
      <Animated.View style={{ position: 'absolute', top: sH * 2.25, left: -50, transform: [{ translateX: tx2 }] }}>
        <Svg width={svgW} height={100} viewBox={`0 0 ${svgW} 100`}>
          <Defs>
            <SvgLinearGradient id="sw6" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.accent3} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent3} stopOpacity="0.12" />
              <Stop offset="0.7" stopColor={THEME.accent3} stopOpacity="0.08" />
              <Stop offset="1" stopColor={THEME.accent3} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,35 Q${svgW * 0.1},8 ${svgW * 0.22},35 T${svgW * 0.44},35 T${svgW * 0.66},35 T${svgW * 0.88},35 T${svgW},35`}
            stroke="url(#sw6)" strokeWidth="1.5" fill="none" />
          <Path d={`M0,62 Q${svgW * 0.12},35 ${svgW * 0.24},62 T${svgW * 0.48},62 T${svgW * 0.72},62 T${svgW},62`}
            stroke="url(#sw6)" strokeWidth="0.8" fill="none" opacity="0.45" />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🪟 GLASS CARD
// ═══════════════════════════════════════════════════════════════
const GlassCard = ({ children, style, intensity = 18, borderColor, borderRadius: br = 22, glowColor, ...rest }: any) => {
  const isIOS = Platform.OS === 'ios';
  const containerStyle = [{
    borderRadius: br, overflow: 'hidden' as const,
    borderWidth: 1, borderColor: borderColor || THEME.glassBorder,
    ...Platform.select({
      ios: { shadowColor: glowColor || '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: glowColor ? 0.18 : 0.12, shadowRadius: 20 },
      android: { elevation: 6 },
    }),
  }, style];

  if (isIOS) {
    return (
      <View style={containerStyle} {...rest}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: THEME.glass }]} />
        <LinearGradient colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.01)', 'transparent']}
          style={[StyleSheet.absoluteFill, { height: '35%' }]} />
        {children}
      </View>
    );
  }

  return (
    <View style={containerStyle} {...rest}>
      <LinearGradient colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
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
    <Animated.View style={{ transform: [{ scale: sc }] }}>
      <TouchableOpacity onPress={onPress} disabled={disabled}
        onPressIn={() => !disabled && Animated.spring(sc, { toValue: 0.96, friction: 5, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(sc, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start()}
        activeOpacity={0.85} style={style} {...rest}>
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📊 DATA
// ═══════════════════════════════════════════════════════════════
const PRODUCTS = [
  { id: 'p1', name: 'Cera para Cabello', price: 180, icon: 'color-wand-outline', accent: '#E8C547', category: 'Cabello', desc: 'Fijación fuerte con acabado mate. 120ml.', tag: null },
  { id: 'p2', name: 'Bálsamo para Barba', price: 150, icon: 'man-outline', accent: '#5CE1E6', category: 'Barba', desc: 'Hidratación profunda con aceites naturales. 60ml.', tag: null },
  { id: 'p3', name: 'Aceite de Barba', price: 200, icon: 'water-outline', accent: '#FF7A5C', category: 'Barba', desc: 'Aceite premium con vitamina E. 30ml.', tag: null },
  { id: 'p4', name: 'Peine de Madera', price: 90, icon: 'brush-outline', accent: '#A78BFA', category: 'Accesorios', desc: 'Peine artesanal de madera de sándalo.', tag: null },
  { id: 'p5', name: 'Aftershave Balm', price: 160, icon: 'sparkles-outline', accent: '#4CAF50', category: 'Cuidado', desc: 'Bálsamo calmante post afeitado con aloe vera.', tag: null },
  { id: 'p6', name: 'Kit de Cuidado', price: 450, icon: 'gift-outline', accent: '#FF9800', category: 'Kits', desc: 'Kit completo: cera + bálsamo + peine. Ahorra $70.', tag: 'Oferta' },
];

// ═══════════════════════════════════════════════════════════════
// 🏪 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function StoreScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode } = useAccessible();
  const { addItem, count } = useCart();
  const { isTablet, isSmall, isTiny, scale, width, height } = useResponsive();

  const s = (b: number) => scale(b);
  const headerAnim = useAnimatedEntry(100);

  const handleAdd = (product: typeof PRODUCTS[0]) => {
    addItem({ id: product.id, name: product.name, price: product.price, icon: product.icon });
    if (accessibleMode) {
      try {
        const Speech = require('expo-speech');
        Speech.speak(`${product.name} agregado al carrito`, { language: 'es-MX' });
      } catch {}
    }
    Alert.alert('Agregado', `${product.name} se agregó al carrito`);
  };

  const renderProduct = ({ item, index }: { item: typeof PRODUCTS[0]; index: number }) => {
    return (
      <View style={{ paddingHorizontal: s(20), marginBottom: s(14) }}>
        <GlassCard
          style={{ overflow: 'hidden' }}
          borderColor={`${item.accent}12`}
          borderRadius={s(22)}
          glowColor={item.accent}
          intensity={16}
        >
          {/* ── Product image + overlay ── */}
          <View style={{ width: '100%', height: s(160), overflow: 'hidden' }}>
            <Image
              source={PRODUCT_IMAGES[item.id]}
              style={{ width: '100%', height: s(160) }}
              resizeMode="cover"
            />

            {/* Gradient overlay */}
            <LinearGradient
              colors={['transparent', `${THEME.dark}50`, `${THEME.dark}E5`]}
              locations={[0.1, 0.5, 1]}
              style={StyleSheet.absoluteFill}
            />

            {/* Tag on image */}
            {item.tag ? (
              <View style={{
                position: 'absolute', top: s(12), right: s(12),
                backgroundColor: `${item.accent}35`, borderRadius: s(8),
                paddingHorizontal: s(12), paddingVertical: s(5),
                borderWidth: 1, borderColor: `${item.accent}50`,
              }}>
                <Text style={{
                  color: '#fff', fontSize: s(10), fontWeight: '800',
                  letterSpacing: 0.8, textTransform: 'uppercase',
                }}>{item.tag}</Text>
              </View>
            ) : null}

            {/* Category badge on image */}
            <View style={{
              position: 'absolute', top: s(12), left: s(12),
              backgroundColor: `${THEME.dark}80`, borderRadius: s(8),
              paddingHorizontal: s(10), paddingVertical: s(4),
              borderWidth: 1, borderColor: THEME.glassBorder,
            }}>
              <Text style={{
                color: THEME.textSec, fontSize: s(10), fontWeight: '600',
                letterSpacing: 0.5, textTransform: 'uppercase',
              }}>{item.category}</Text>
            </View>

            {/* Icon overlay bottom-left */}
            <View style={{
              position: 'absolute', bottom: s(12), left: s(12),
              width: s(42), height: s(42), borderRadius: s(13),
              backgroundColor: `${item.accent}30`, borderWidth: 1, borderColor: `${item.accent}45`,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Ionicons name={item.icon as any} size={s(20)} color="#fff" />
            </View>
          </View>

          {/* ── Product info ── */}
          <View style={{ padding: s(18) }}>
            {/* Name + description */}
            <Text style={{
              fontSize: s(17), fontWeight: '700', color: THEME.text,
              letterSpacing: 0.3, marginBottom: s(6),
            }} maxFontSizeMultiplier={1.3}>{item.name}</Text>

            <Text style={{
              fontSize: s(13), color: THEME.textSec, lineHeight: s(19),
              marginBottom: s(16),
            }} maxFontSizeMultiplier={1.3}>{item.desc}</Text>

            {/* Price + Add button */}
            <View style={{
              flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
              paddingTop: s(14), borderTopWidth: 1, borderTopColor: THEME.glassBorder,
            }}>
              <View>
                <Text style={{
                  fontSize: s(24), fontWeight: '800', color: THEME.gold, letterSpacing: 0.5,
                }}>{`$${item.price}`}</Text>
                <Text style={{
                  fontSize: s(10), color: THEME.textMuted, marginTop: s(2), letterSpacing: 0.3,
                }}>{'Para recoger en tienda'}</Text>
              </View>

              <AnimatedTouchable
                onPress={() => handleAdd(item)}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: s(6),
                  backgroundColor: THEME.gold, borderRadius: s(13),
                  paddingHorizontal: s(18), paddingVertical: s(12),
                  ...Platform.select({
                    ios: {
                      shadowColor: THEME.gold,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.35,
                      shadowRadius: 12,
                    },
                    android: { elevation: 6 },
                  }),
                }}
                accessibilityRole="button"
                accessibilityLabel={`Agregar ${item.name} al carrito, precio ${item.price} pesos`}
              >
                <Ionicons name="add-circle-outline" size={s(16)} color={THEME.dark} />
                <Text style={{
                  color: THEME.dark, fontWeight: '700', fontSize: s(13), letterSpacing: 0.4,
                }}>{'Agregar'}</Text>
              </AnimatedTouchable>
            </View>
          </View>
        </GlassCard>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      {/* ══════ BACKGROUND ══════ */}
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <StoreWavesBackground width={width} height={height * 3} />

      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <FlatList
          data={PRODUCTS}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + s(8),
            paddingBottom: insets.bottom + s(40),
          }}
          ListHeaderComponent={
            <Animated.View style={{
              opacity: headerAnim.fade,
              transform: [{ translateY: headerAnim.translateY }],
            }}>
              {/* ═══════ HEADER ═══════ */}
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: s(20), paddingBottom: s(20),
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
                  <AnimatedTouchable
                    onPress={() => navigation.goBack()}
                    accessibilityLabel="Volver"
                    accessibilityRole="button"
                    style={{ borderRadius: s(15), overflow: 'hidden' }}
                  >
                    <GlassCard
                      style={{ width: s(46), height: s(46), justifyContent: 'center', alignItems: 'center' }}
                      borderColor={`${THEME.gold}15`}
                      borderRadius={s(15)}
                      intensity={14}
                    >
                      <Ionicons name="arrow-back" size={s(20)} color={THEME.text} />
                    </GlassCard>
                  </AnimatedTouchable>

                  <View>
                    <Text style={{
                      fontSize: s(22), fontWeight: '800', color: THEME.text, letterSpacing: 0.5,
                    }}>{'Tienda'}</Text>
                    <Text style={{
                      fontSize: s(12), color: THEME.textSec, marginTop: s(2), letterSpacing: 0.2,
                    }}>{`${PRODUCTS.length} productos disponibles`}</Text>
                  </View>
                </View>

                {/* Cart button */}
                <AnimatedTouchable
                  onPress={() => navigation.navigate('Cart')}
                  accessibilityLabel={`Carrito, ${count} productos`}
                  accessibilityRole="button"
                  style={{ borderRadius: s(15), overflow: 'hidden' }}
                >
                  <GlassCard
                    style={{ width: s(46), height: s(46), justifyContent: 'center', alignItems: 'center' }}
                    borderColor={`${THEME.gold}15`}
                    borderRadius={s(15)}
                    glowColor={count > 0 ? THEME.accent4 : undefined}
                    intensity={14}
                  >
                    <Ionicons name="bag-outline" size={s(20)} color={THEME.text} />
                    {count > 0 ? (
                      <View style={{
                        position: 'absolute', top: s(4), right: s(4),
                        minWidth: s(20), height: s(20), borderRadius: s(10),
                        backgroundColor: THEME.accent4, justifyContent: 'center', alignItems: 'center',
                        borderWidth: 2, borderColor: THEME.dark,
                        paddingHorizontal: s(4),
                      }}>
                        <Text style={{ fontSize: s(10), fontWeight: '800', color: THEME.dark }}>
                          {String(count)}
                        </Text>
                      </View>
                    ) : null}
                  </GlassCard>
                </AnimatedTouchable>
              </View>

              {/* ═══════ PROMO BANNER ═══════ */}
              <View style={{ paddingHorizontal: s(20), marginBottom: s(22) }}>
                <GlassCard
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    padding: s(16), gap: s(14),
                  }}
                  borderColor={`${THEME.warning}15`}
                  borderRadius={s(18)}
                  glowColor={THEME.warning}
                  intensity={14}
                >
                  <View style={{
                    width: s(44), height: s(44), borderRadius: s(14),
                    backgroundColor: `${THEME.warning}15`, borderWidth: 1, borderColor: `${THEME.warning}25`,
                    justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Ionicons name="gift-outline" size={s(22)} color={THEME.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontSize: s(14), fontWeight: '700', color: THEME.text, letterSpacing: 0.3,
                    }}>{'Envío gratis en compras +$300'}</Text>
                    <Text style={{
                      fontSize: s(12), color: THEME.textSec, marginTop: s(2),
                    }}>{'Recoge en tienda o a domicilio'}</Text>
                  </View>
                  <View style={{
                    width: s(30), height: s(30), borderRadius: s(10),
                    backgroundColor: `${THEME.warning}10`, justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Ionicons name="chevron-forward" size={s(14)} color={THEME.warning} />
                  </View>
                </GlassCard>
              </View>

              {/* ═══════ SECTION TITLE ═══════ */}
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: s(8),
                paddingHorizontal: s(20), marginBottom: s(16),
              }}>
                <View style={{ width: s(4), height: s(20), backgroundColor: THEME.gold, borderRadius: s(2) }} />
                <Text style={{ fontSize: s(18), fontWeight: '800', color: THEME.text, letterSpacing: 0.5 }}>
                  {'Productos'}
                </Text>
                <Ionicons name="sparkles" size={s(16)} color={THEME.gold} />
              </View>
            </Animated.View>
          }
          renderItem={renderProduct}
        />
      </SafeAreaView>
    </View>
  );
}
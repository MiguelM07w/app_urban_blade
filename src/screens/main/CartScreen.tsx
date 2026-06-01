import React, { useMemo, useEffect, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StatusBar, Platform,
  Alert, useWindowDimensions, StyleSheet, Animated,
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
  accent3: '#5CE1E6',
  accent4: '#FF7A5C',
  accent5: '#A78BFA',
  success: '#4AE88B',
  error: '#E85454',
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

const useSmoothLoop = (toValue: number, duration: number) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(anim, { toValue, duration, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true }),
    ])).start();
  }, []);
  return anim;
};

// ═══════════════════════════════════════════════════════════════
// 🌊 CART WAVES BACKGROUND
// ═══════════════════════════════════════════════════════════════
const CartWavesBackground = ({ width: w, height: h }: { width: number; height: number }) => {
  const wave1 = useContinuousAnim(15000);
  const wave2 = useContinuousAnim(20000);
  const wave3 = useContinuousAnim(25000);
  const wave4 = useContinuousAnim(18000);

  const tx1 = wave1.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, -16, -32, -16, 6, 0],
  });
  const tx2 = wave2.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 20, 38, 20, 0],
  });
  const tx3 = wave3.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [0, -24, 10, 0],
  });
  const tx4 = wave4.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -14, -28, -14, 0],
  });

  const svgW = w + 140;
  const sH = h / 3;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Wave 1: Top gold */}
      <Animated.View style={{ position: 'absolute', top: sH * 0.05, left: -70, transform: [{ translateX: tx1 }] }}>
        <Svg width={svgW} height={190} viewBox={`0 0 ${svgW} 190`}>
          <Defs>
            <SvgLinearGradient id="cw1" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.07" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,105 C${svgW * 0.1},45 ${svgW * 0.2},140 ${svgW * 0.32},80 S${svgW * 0.48},150 ${svgW * 0.58},90 S${svgW * 0.74},130 ${svgW * 0.88},70 S${svgW},120 ${svgW},100 L${svgW},190 L0,190 Z`}
            fill="url(#cw1)"
          />
        </Svg>
      </Animated.View>

      {/* Wave 2: Mid accent */}
      <Animated.View style={{ position: 'absolute', top: sH * 0.5, left: -50, transform: [{ translateX: tx2 }] }}>
        <Svg width={svgW} height={170} viewBox={`0 0 ${svgW} 170`}>
          <Defs>
            <SvgLinearGradient id="cw2" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent1} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.accent1} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,90 C${svgW * 0.14},30 ${svgW * 0.28},120 ${svgW * 0.4},60 S${svgW * 0.58},130 ${svgW * 0.72},50 S${svgW * 0.92},110 ${svgW},70 L${svgW},170 L0,170 Z`}
            fill="url(#cw2)"
          />
        </Svg>
      </Animated.View>

      {/* Wave 3: Gold flowing lines */}
      <Animated.View style={{ position: 'absolute', top: sH * 0.9, left: -60, transform: [{ translateX: tx3 }] }}>
        <Svg width={svgW} height={130} viewBox={`0 0 ${svgW} 130`}>
          <Defs>
            <SvgLinearGradient id="cw3" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.16" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.09" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.16" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,40 Q${svgW * 0.09},10 ${svgW * 0.2},40 T${svgW * 0.4},40 T${svgW * 0.6},40 T${svgW * 0.8},40 T${svgW},40`}
            stroke="url(#cw3)" strokeWidth="1.8" fill="none" />
          <Path d={`M0,68 Q${svgW * 0.11},38 ${svgW * 0.22},68 T${svgW * 0.44},68 T${svgW * 0.66},68 T${svgW * 0.88},68 T${svgW},68`}
            stroke="url(#cw3)" strokeWidth="1" fill="none" opacity="0.5" />
          <Path d={`M0,96 Q${svgW * 0.07},68 ${svgW * 0.17},96 T${svgW * 0.37},96 T${svgW * 0.57},96 T${svgW * 0.77},96 T${svgW},96`}
            stroke="url(#cw3)" strokeWidth="0.6" fill="none" opacity="0.3" />
        </Svg>
      </Animated.View>

      {/* Wave 4: Bottom purple */}
      <Animated.View style={{ position: 'absolute', top: sH * 1.4, left: -50, transform: [{ translateX: tx4 }] }}>
        <Svg width={svgW} height={200} viewBox={`0 0 ${svgW} 200`}>
          <Defs>
            <SvgLinearGradient id="cw4" x1="0" y1="0" x2="1" y2="0.5">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent5} stopOpacity="0.07" />
              <Stop offset="0.7" stopColor={THEME.accent5} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,100 C${svgW * 0.12},35 ${svgW * 0.28},140 ${svgW * 0.42},70 S${svgW * 0.62},150 ${svgW * 0.78},60 S${svgW},130 ${svgW},90 L${svgW},200 L0,200 Z`}
            fill="url(#cw4)"
          />
        </Svg>
      </Animated.View>

      {/* Wave 5: Far bottom gold */}
      <Animated.View style={{ position: 'absolute', top: sH * 1.9, left: -70, transform: [{ translateX: tx1 }] }}>
        <Svg width={svgW} height={180} viewBox={`0 0 ${svgW} 180`}>
          <Defs>
            <SvgLinearGradient id="cw5" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="0.3" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d={`M0,100 C${svgW * 0.1},40 ${svgW * 0.22},135 ${svgW * 0.35},75 S${svgW * 0.5},145 ${svgW * 0.65},85 S${svgW * 0.82},125 ${svgW * 0.92},60 S${svgW},110 ${svgW},90 L${svgW},180 L0,180 Z`}
            fill="url(#cw5)"
          />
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
// 🛒 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function CartScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode } = useAccessible();
  const { items, removeItem, updateQuantity, clearCart, total, count } = useCart();
  const { scale, width, height } = useResponsive();

  const s = (b: number) => scale(b);
  const headerAnim = useAnimatedEntry(100);
  const emptyAnim = useAnimatedEntry(300);
  const emptyFloat = useSmoothLoop(-10, 3000);

  const handleCheckout = () => {
    Alert.alert(
      'Confirmar pedido',
      `Tu pedido de ${count} producto(s) por $${total} será preparado para recoger en tienda.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            clearCart();
            Alert.alert('¡Pedido confirmado!', 'Te avisaremos cuando esté listo para recoger.');
          },
        },
      ],
    );
  };

  // ═══════ EMPTY STATE ═══════
  const renderEmpty = () => (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <Animated.View style={{
        opacity: headerAnim.fade,
        transform: [{ translateY: headerAnim.translateY }],
        flexDirection: 'row', alignItems: 'center', gap: s(12),
        paddingHorizontal: s(20), paddingTop: insets.top + s(8), paddingBottom: s(16),
      }}>
        <AnimatedTouchable onPress={() => navigation.goBack()} accessibilityLabel="Volver" accessibilityRole="button"
          style={{ borderRadius: s(15), overflow: 'hidden' }}>
          <GlassCard style={{ width: s(46), height: s(46), justifyContent: 'center', alignItems: 'center' }}
            borderColor={`${THEME.gold}15`} borderRadius={s(15)} intensity={14}>
            <Ionicons name="arrow-back" size={s(20)} color={THEME.text} />
          </GlassCard>
        </AnimatedTouchable>
        <Text style={{ fontSize: s(22), fontWeight: '800', color: THEME.text, letterSpacing: 0.5 }}>
          {'Carrito'}
        </Text>
      </Animated.View>

      {/* Empty illustration */}
      <Animated.View style={{
        opacity: emptyAnim.fade,
        transform: [{ translateY: emptyAnim.translateY }],
        alignItems: 'center', paddingTop: s(80), gap: s(16),
      }}>
        <Animated.View style={{ transform: [{ translateY: emptyFloat }] }}>
          <GlassCard style={{
            width: s(120), height: s(120), justifyContent: 'center', alignItems: 'center',
          }} borderColor={`${THEME.gold}15`} borderRadius={s(40)} glowColor={THEME.gold} intensity={20}>
            <Ionicons name="bag-outline" size={s(56)} color={`${THEME.gold}40`} />
          </GlassCard>
        </Animated.View>

        <Text style={{ fontSize: s(18), fontWeight: '700', color: THEME.text, letterSpacing: 0.3, marginTop: s(8) }}>
          {'Tu carrito está vacío'}
        </Text>
        <Text style={{ fontSize: s(13), color: THEME.textSec, textAlign: 'center', maxWidth: '70%', lineHeight: s(20) }}>
          {'Explora nuestra tienda y agrega productos increíbles'}
        </Text>

        <AnimatedTouchable
          onPress={() => navigation.navigate('Store')}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: s(8),
            backgroundColor: THEME.gold, borderRadius: s(14),
            paddingHorizontal: s(28), paddingVertical: s(14), marginTop: s(12),
            ...Platform.select({
              ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16 },
              android: { elevation: 8 },
            }),
          }}
          accessibilityRole="button"
          accessibilityLabel="Ir a la tienda"
        >
          <Ionicons name="storefront-outline" size={s(18)} color={THEME.dark} />
          <Text style={{ color: THEME.dark, fontWeight: '700', fontSize: s(15), letterSpacing: 0.4 }}>
            {'Ir a la Tienda'}
          </Text>
        </AnimatedTouchable>
      </Animated.View>
    </View>
  );

  // ═══════ CART WITH ITEMS ═══════
  const renderCartItem = ({ item, index }: any) => (
    <View style={{ paddingHorizontal: s(20), marginBottom: s(12) }}>
      <GlassCard
        style={{ flexDirection: 'row', alignItems: 'center', padding: s(16), gap: s(14) }}
        borderColor={`${THEME.gold}10`}
        borderRadius={s(18)}
        intensity={14}
      >
        {/* Icon */}
        <View style={{
          width: s(50), height: s(50), borderRadius: s(16),
          backgroundColor: `${THEME.gold}10`, borderWidth: 1, borderColor: `${THEME.gold}18`,
          justifyContent: 'center', alignItems: 'center',
        }}>
          <Ionicons name={(item.icon as any) || 'cube-outline'} size={s(24)} color={THEME.gold} />
        </View>

        {/* Info */}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: s(15), fontWeight: '700', color: THEME.text, letterSpacing: 0.2 }}
            maxFontSizeMultiplier={1.3}>{item.name}</Text>
          <Text style={{ fontSize: s(14), color: THEME.gold, fontWeight: '600', marginTop: s(3) }}>
            {`$${item.price}`}
          </Text>
        </View>

        {/* Quantity controls */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
          <AnimatedTouchable
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
            accessibilityLabel="Reducir cantidad"
            style={{
              width: s(34), height: s(34), borderRadius: s(11),
              backgroundColor: `${THEME.text}08`, borderWidth: 1, borderColor: THEME.glassBorder,
              justifyContent: 'center', alignItems: 'center',
            }}
          >
            <Ionicons name="remove" size={s(16)} color={THEME.text} />
          </AnimatedTouchable>

          <Text style={{
            fontSize: s(16), fontWeight: '800', color: THEME.text,
            minWidth: s(24), textAlign: 'center',
          }}>{String(item.quantity)}</Text>

          <AnimatedTouchable
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
            accessibilityLabel="Aumentar cantidad"
            style={{
              width: s(34), height: s(34), borderRadius: s(11),
              backgroundColor: `${THEME.gold}12`, borderWidth: 1, borderColor: `${THEME.gold}20`,
              justifyContent: 'center', alignItems: 'center',
            }}
          >
            <Ionicons name="add" size={s(16)} color={THEME.gold} />
          </AnimatedTouchable>
        </View>
      </GlassCard>
    </View>
  );

  const renderHeader = () => (
    <Animated.View style={{
      opacity: headerAnim.fade,
      transform: [{ translateY: headerAnim.translateY }],
    }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: s(20), paddingBottom: s(16),
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
          <AnimatedTouchable onPress={() => navigation.goBack()} accessibilityLabel="Volver"
            accessibilityRole="button" style={{ borderRadius: s(15), overflow: 'hidden' }}>
            <GlassCard style={{ width: s(46), height: s(46), justifyContent: 'center', alignItems: 'center' }}
              borderColor={`${THEME.gold}15`} borderRadius={s(15)} intensity={14}>
              <Ionicons name="arrow-back" size={s(20)} color={THEME.text} />
            </GlassCard>
          </AnimatedTouchable>

          <View>
            <Text style={{ fontSize: s(22), fontWeight: '800', color: THEME.text, letterSpacing: 0.5 }}>
              {'Carrito'}
            </Text>
            <Text style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }}>
              {`${count} producto${count !== 1 ? 's' : ''}`}
            </Text>
          </View>
        </View>

        {/* Clear button */}
        <AnimatedTouchable
          onPress={() => clearCart()}
          accessibilityLabel="Vaciar carrito"
          accessibilityRole="button"
          style={{ borderRadius: s(12), overflow: 'hidden' }}
        >
          <GlassCard style={{
            flexDirection: 'row', alignItems: 'center', gap: s(6),
            paddingHorizontal: s(14), paddingVertical: s(10),
          }} borderColor={`${THEME.error}15`} borderRadius={s(12)} intensity={12}>
            <Ionicons name="trash-outline" size={s(14)} color={THEME.error} />
            <Text style={{ color: THEME.error, fontSize: s(12), fontWeight: '600' }}>{'Vaciar'}</Text>
          </GlassCard>
        </AnimatedTouchable>
      </View>

      {/* Summary card */}
      <View style={{ paddingHorizontal: s(20), marginBottom: s(18) }}>
        <GlassCard style={{
          flexDirection: 'row', alignItems: 'center', padding: s(14), gap: s(12),
        }} borderColor={`${THEME.success}12`} borderRadius={s(16)} intensity={14}>
          <View style={{
            width: s(38), height: s(38), borderRadius: s(12),
            backgroundColor: `${THEME.success}12`, borderWidth: 1, borderColor: `${THEME.success}20`,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Ionicons name="cart-outline" size={s(18)} color={THEME.success} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: s(13), fontWeight: '600', color: THEME.text }}>
              {`${count} producto${count !== 1 ? 's' : ''} en tu carrito`}
            </Text>
            <Text style={{ fontSize: s(11), color: THEME.textSec, marginTop: s(2) }}>
              {'Desliza para ver todos'}
            </Text>
          </View>
          <Text style={{ fontSize: s(18), fontWeight: '800', color: THEME.gold }}>
            {`$${total}`}
          </Text>
        </GlassCard>
      </View>

      {/* Section title */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: s(8),
        paddingHorizontal: s(20), marginBottom: s(14),
      }}>
        <View style={{ width: s(4), height: s(18), backgroundColor: THEME.gold, borderRadius: s(2) }} />
        <Text style={{ fontSize: s(16), fontWeight: '800', color: THEME.text, letterSpacing: 0.4 }}>
          {'Tus productos'}
        </Text>
      </View>
    </Animated.View>
  );

  // ═══════ FOOTER ═══════
  const renderFooter = () => (
    <GlassCard
      style={{
        paddingHorizontal: s(24), paddingTop: s(20),
        paddingBottom: insets.bottom + s(20),
      }}
      borderColor={`${THEME.gold}10`}
      borderRadius={0}
      intensity={22}
    >
      {/* Top accent */}
      <LinearGradient
        colors={[`${THEME.gold}00`, `${THEME.gold}18`, `${THEME.gold}00`]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={{ position: 'absolute', top: 0, left: s(30), right: s(30), height: 2, borderRadius: 1 }}
      />

      {/* Total row */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: s(16) }}>
        <View>
          <Text style={{ fontSize: s(13), color: THEME.textSec, letterSpacing: 0.3 }}>{'Total del pedido'}</Text>
          <Text style={{ fontSize: s(12), color: THEME.textMuted, marginTop: s(2) }}>
            {`${count} producto${count !== 1 ? 's' : ''}`}
          </Text>
        </View>
        <Text style={{ fontSize: s(28), fontWeight: '900', color: THEME.gold, letterSpacing: 0.5 }}>
          {`$${total}`}
        </Text>
      </View>

      {/* Pickup info */}
      <GlassCard style={{
        flexDirection: 'row', alignItems: 'center', gap: s(10),
        padding: s(14), marginBottom: s(18),
      }} borderColor={`${THEME.gold}12`} borderRadius={s(14)} intensity={12}>
        <View style={{
          width: s(36), height: s(36), borderRadius: s(12),
          backgroundColor: `${THEME.gold}10`, borderWidth: 1, borderColor: `${THEME.gold}18`,
          justifyContent: 'center', alignItems: 'center',
        }}>
          <Ionicons name="storefront-outline" size={s(18)} color={THEME.gold} />
        </View>
        <Text style={{
          fontSize: s(12), color: THEME.textSec, flex: 1, lineHeight: s(18),
        }} maxFontSizeMultiplier={1.3}>
          {'Recoger en tienda. Te notificaremos cuando tu pedido esté listo.'}
        </Text>
      </GlassCard>

      {/* Checkout button */}
      <AnimatedTouchable
        onPress={handleCheckout}
        style={{
          backgroundColor: THEME.gold, borderRadius: s(16),
          paddingVertical: s(17), alignItems: 'center', justifyContent: 'center',
          flexDirection: 'row', gap: s(10), overflow: 'hidden',
          ...Platform.select({
            ios: { shadowColor: THEME.gold, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 20 },
            android: { elevation: 12 },
          }),
        }}
        accessibilityRole="button"
        accessibilityLabel={`Confirmar pedido por ${total} pesos`}
      >
        {/* Top glow */}
        <LinearGradient
          colors={[`${THEME.goldLight}50`, `${THEME.goldLight}00`]}
          style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: s(2),
            borderTopLeftRadius: s(16), borderTopRightRadius: s(16),
          }}
        />
        <Ionicons name="checkmark-circle-outline" size={s(18)} color={THEME.dark} />
        <Text style={{
          color: THEME.dark, fontWeight: '800', fontSize: s(15), letterSpacing: 1.2,
        }}>{'CONFIRMAR PEDIDO'}</Text>
      </AnimatedTouchable>
    </GlassCard>
  );

  // ═══════ RENDER ═══════
  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <CartWavesBackground width={width} height={height * 3} />

      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        {items.length === 0 ? (
          renderEmpty()
        ) : (
          <>
            <FlatList
              data={items}
              keyExtractor={i => i.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingTop: insets.top + s(8),
                paddingBottom: s(20),
              }}
              ListHeaderComponent={renderHeader}
              renderItem={renderCartItem}
            />
            {renderFooter()}
          </>
        )}
      </SafeAreaView>
    </View>
  );
}
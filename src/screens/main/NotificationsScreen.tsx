import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StatusBar, Platform,
  useWindowDimensions, StyleSheet, Animated,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';
import { useVoiceGuide } from '../../hooks/useVoiceGuide';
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
  accent5: '#A78BFA',
  success: '#4AE88B',
  warning: '#FF9800',
  error: '#E85454',
  accent2: '#E8C547',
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
// 🌊 NOTIFICATIONS WAVES BACKGROUND
// ═══════════════════════════════════════════════════════════════
const NotifWavesBackground = ({ width: w, height: h }: { width: number; height: number }) => {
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
      <Animated.View style={{ position: 'absolute', top: sH * 0.05, left: -70, transform: [{ translateX: tx1 }] }}>
        <Svg width={svgW} height={190} viewBox={`0 0 ${svgW} 190`}>
          <Defs>
            <SvgLinearGradient id="nw1" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.07" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.10" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,105 C${svgW * 0.1},45 ${svgW * 0.2},140 ${svgW * 0.32},80 S${svgW * 0.48},150 ${svgW * 0.58},90 S${svgW * 0.74},130 ${svgW * 0.88},70 S${svgW},120 ${svgW},100 L${svgW},190 L0,190 Z`} fill="url(#nw1)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: sH * 0.5, left: -50, transform: [{ translateX: tx2 }] }}>
        <Svg width={svgW} height={170} viewBox={`0 0 ${svgW} 170`}>
          <Defs>
            <SvgLinearGradient id="nw2" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.accent1} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent1} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.accent1} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.accent1} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,90 C${svgW * 0.14},30 ${svgW * 0.28},120 ${svgW * 0.4},60 S${svgW * 0.58},130 ${svgW * 0.72},50 S${svgW * 0.92},110 ${svgW},70 L${svgW},170 L0,170 Z`} fill="url(#nw2)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: sH * 0.9, left: -60, transform: [{ translateX: tx3 }] }}>
        <Svg width={svgW} height={130} viewBox={`0 0 ${svgW} 130`}>
          <Defs>
            <SvgLinearGradient id="nw3" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0" />
              <Stop offset="0.2" stopColor={THEME.gold} stopOpacity="0.16" />
              <Stop offset="0.5" stopColor={THEME.gold} stopOpacity="0.09" />
              <Stop offset="0.8" stopColor={THEME.gold} stopOpacity="0.16" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,40 Q${svgW * 0.09},10 ${svgW * 0.2},40 T${svgW * 0.4},40 T${svgW * 0.6},40 T${svgW * 0.8},40 T${svgW},40`} stroke="url(#nw3)" strokeWidth="1.8" fill="none" />
          <Path d={`M0,68 Q${svgW * 0.11},38 ${svgW * 0.22},68 T${svgW * 0.44},68 T${svgW * 0.66},68 T${svgW * 0.88},68 T${svgW},68`} stroke="url(#nw3)" strokeWidth="1" fill="none" opacity="0.5" />
          <Path d={`M0,96 Q${svgW * 0.07},68 ${svgW * 0.17},96 T${svgW * 0.37},96 T${svgW * 0.57},96 T${svgW * 0.77},96 T${svgW},96`} stroke="url(#nw3)" strokeWidth="0.6" fill="none" opacity="0.3" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: sH * 1.4, left: -50, transform: [{ translateX: tx4 }] }}>
        <Svg width={svgW} height={200} viewBox={`0 0 ${svgW} 200`}>
          <Defs>
            <SvgLinearGradient id="nw4" x1="0" y1="0" x2="1" y2="0.5">
              <Stop offset="0" stopColor={THEME.accent5} stopOpacity="0" />
              <Stop offset="0.3" stopColor={THEME.accent5} stopOpacity="0.07" />
              <Stop offset="0.7" stopColor={THEME.accent5} stopOpacity="0.04" />
              <Stop offset="1" stopColor={THEME.accent5} stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,100 C${svgW * 0.12},35 ${svgW * 0.28},140 ${svgW * 0.42},70 S${svgW * 0.62},150 ${svgW * 0.78},60 S${svgW},130 ${svgW},90 L${svgW},200 L0,200 Z`} fill="url(#nw4)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', top: sH * 1.9, left: -70, transform: [{ translateX: tx1 }] }}>
        <Svg width={svgW} height={180} viewBox={`0 0 ${svgW} 180`}>
          <Defs>
            <SvgLinearGradient id="nw5" x1="0" y1="0" x2="0.5" y2="1">
              <Stop offset="0" stopColor={THEME.gold} stopOpacity="0.02" />
              <Stop offset="0.3" stopColor={THEME.gold} stopOpacity="0.08" />
              <Stop offset="0.7" stopColor={THEME.gold} stopOpacity="0.05" />
              <Stop offset="1" stopColor={THEME.gold} stopOpacity="0.02" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M0,100 C${svgW * 0.1},40 ${svgW * 0.22},135 ${svgW * 0.35},75 S${svgW * 0.5},145 ${svgW * 0.65},85 S${svgW * 0.82},125 ${svgW * 0.92},60 S${svgW},110 ${svgW},90 L${svgW},180 L0,180 Z`} fill="url(#nw5)" />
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
        <LinearGradient colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.01)', 'transparent']} style={[StyleSheet.absoluteFill, { height: '35%' }]} />
        {children}
      </View>
    );
  }
  return (
    <View style={containerStyle} {...rest}>
      <LinearGradient colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.01)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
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
const NOTIFICATIONS_DATA = [
  { id: '1', title: 'Cita confirmada', body: 'Tu cita con Miguel Ángel hoy a las 15:00 ha sido confirmada.', time: 'Hace 5 min', icon: 'checkmark-circle', color: '#4AE88B', read: false },
  { id: '2', title: 'Promo de la semana', body: 'Fade & Blend con 20% de descuento. ¡Reserva ahora!', time: 'Hace 1 hora', icon: 'pricetag', color: '#E8C547', read: false },
  { id: '3', title: 'Cita pendiente', body: 'Tu cita con Carlos Ruiz el miércoles está pendiente de confirmación.', time: 'Ayer', icon: 'time', color: '#FF9800', read: true },
  { id: '4', title: 'Bienvenido a Urban Blade', body: 'Gracias por registrarte. Explora nuestros servicios y barberos.', time: 'Hace 3 días', icon: 'hand-right', color: '#A78BFA', read: true },
];

// ═══════════════════════════════════════════════════════════════
// 🔔 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function NotificationsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const { scale, width, height } = useResponsive();
  const [notifications, setNotifications] = useState(NOTIFICATIONS_DATA);

  const s = (b: number) => scale(b);
  const headerAnim = useAnimatedEntry(100);
  const emptyAnim = useAnimatedEntry(300);
  const emptyFloat = useSmoothLoop(-10, 3000);

  const unreadCount = notifications.filter(n => !n.read).length;

  const voice = useVoiceGuide({
    screenName: 'Notificaciones',
    elements: [
      `${unreadCount} notificaciones nuevas`,
      `Tienes ${notifications.length} notificaciones en total`,
      'Toca una notificación para marcarla como leída',
    ],
    delay: 800,
  });

  const markRead = (id: string, title: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    voice.announceAction(`${title} marcada como leída`);
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    voice.announceAction('Todas las notificaciones marcadas como leídas');
  };

  // ═══════ EMPTY STATE ═══════
  const renderEmpty = () => (
    <Animated.View style={{
      opacity: emptyAnim.fade,
      transform: [{ translateY: emptyAnim.translateY }],
      alignItems: 'center', paddingTop: s(80), gap: s(16),
    }}>
      <Animated.View style={{ transform: [{ translateY: emptyFloat }] }}>
        <GlassCard style={{
          width: s(120), height: s(120), justifyContent: 'center', alignItems: 'center',
        }} borderColor={`${THEME.gold}15`} borderRadius={s(40)} glowColor={THEME.gold} intensity={20}>
          <Ionicons name="notifications-off-outline" size={s(56)} color={`${THEME.gold}40`} />
        </GlassCard>
      </Animated.View>

      <Text style={{ fontSize: s(18), fontWeight: '700', color: THEME.text, letterSpacing: 0.3, marginTop: s(8) }}>
        {'Sin notificaciones'}
      </Text>
      <Text style={{ fontSize: s(13), color: THEME.textSec, textAlign: 'center', maxWidth: '70%', lineHeight: s(20) }}>
        {'Aquí aparecerán tus alertas de citas, promos y más'}
      </Text>
    </Animated.View>
  );

  // ═══════ NOTIFICATION ITEM ═══════
  const renderNotification = ({ item, index }: { item: typeof NOTIFICATIONS_DATA[0]; index: number }) => (
    <View style={{ paddingHorizontal: s(20), marginBottom: s(12) }}>
      <AnimatedTouchable
        onPress={() => markRead(item.id, item.title)}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}. ${item.body}. ${item.time}${item.read ? '' : '. No leída'}`}
        accessibilityHint="Toca para marcar como leída"
      >
        <GlassCard
          style={{ flexDirection: 'row', padding: s(16), gap: s(14), position: 'relative' }}
          borderColor={!item.read ? `${item.color}20` : THEME.glassBorder}
          borderRadius={s(20)}
          glowColor={!item.read ? item.color : undefined}
          intensity={!item.read ? 18 : 14}
        >
          {/* Left accent bar for unread */}
          {!item.read ? (
            <View style={{
              position: 'absolute', left: 0, top: s(14), bottom: s(14),
              width: s(3), backgroundColor: item.color, borderRadius: s(2),
            }} />
          ) : null}

          {/* Icon */}
          <View style={{
            width: s(48), height: s(48), borderRadius: s(16),
            backgroundColor: `${item.color}15`, borderWidth: 1, borderColor: `${item.color}22`,
            justifyContent: 'center', alignItems: 'center',
            marginLeft: !item.read ? s(6) : 0,
          }}>
            <Ionicons name={item.icon as any} size={s(22)} color={item.color} />
          </View>

          {/* Content */}
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(4) }}>
              <Text style={{
                fontSize: s(15), fontWeight: !item.read ? '800' : '600',
                color: THEME.text, letterSpacing: 0.2, flex: 1,
              }} maxFontSizeMultiplier={1.3}>{item.title}</Text>

              {/* Unread dot */}
              {!item.read ? (
                <View style={{
                  width: s(10), height: s(10), borderRadius: s(5),
                  backgroundColor: item.color,
                  ...Platform.select({
                    ios: { shadowColor: item.color, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 6 },
                    android: { elevation: 3 },
                  }),
                }} />
              ) : null}
            </View>

            <Text style={{
              fontSize: s(13), color: THEME.textSec, lineHeight: s(19), marginBottom: s(8),
              opacity: item.read ? 0.7 : 1,
            }} maxFontSizeMultiplier={1.3}>{item.body}</Text>

            {/* Time + status */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(6) }}>
              <View style={{
                width: s(20), height: s(20), borderRadius: s(6),
                backgroundColor: `${THEME.gold}06`, justifyContent: 'center', alignItems: 'center',
              }}>
                <Ionicons name="time-outline" size={s(11)} color={THEME.textMuted} />
              </View>
              <Text style={{ fontSize: s(11), color: THEME.textMuted, fontWeight: '500' }}>{item.time}</Text>

              {!item.read ? (
                <View style={{
                  marginLeft: 'auto',
                  backgroundColor: `${item.color}12`, borderRadius: s(8),
                  paddingHorizontal: s(8), paddingVertical: s(3),
                  borderWidth: 1, borderColor: `${item.color}18`,
                }}>
                  <Text style={{ fontSize: s(9), fontWeight: '700', color: item.color, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {'Nueva'}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </GlassCard>
      </AnimatedTouchable>
    </View>
  );

  // ═══════ HEADER ═══════
  const renderHeader = () => (
    <Animated.View style={{
      opacity: headerAnim.fade,
      transform: [{ translateY: headerAnim.translateY }],
    }}>
      {/* Nav bar */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: s(20), paddingBottom: s(16),
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12) }}>
          <AnimatedTouchable
            onPress={() => {
              voice.announceNavigation('Pantalla anterior');
              setTimeout(() => navigation.goBack(), 300);
            }}
            accessibilityLabel="Volver"
            accessibilityRole="button"
            style={{ borderRadius: s(15), overflow: 'hidden' }}
          >
            <GlassCard style={{ width: s(46), height: s(46), justifyContent: 'center', alignItems: 'center' }}
              borderColor={`${THEME.gold}15`} borderRadius={s(15)} intensity={14}>
              <Ionicons name="arrow-back" size={s(20)} color={THEME.text} />
            </GlassCard>
          </AnimatedTouchable>

          <View>
            <Text style={{ fontSize: s(22), fontWeight: '800', color: THEME.text, letterSpacing: 0.5 }}>
              {'Notificaciones'}
            </Text>
            <Text style={{ fontSize: s(12), color: THEME.textSec, marginTop: s(2) }}>
              {`${unreadCount} nueva${unreadCount !== 1 ? 's' : ''}`}
            </Text>
          </View>
        </View>

        {/* Mark all read button */}
        {unreadCount > 0 ? (
          <AnimatedTouchable
            onPress={markAllRead}
            accessibilityLabel="Marcar todas como leídas"
            accessibilityRole="button"
            style={{ borderRadius: s(12), overflow: 'hidden' }}
          >
            <GlassCard style={{
              flexDirection: 'row', alignItems: 'center', gap: s(6),
              paddingHorizontal: s(14), paddingVertical: s(10),
            }} borderColor={`${THEME.gold}15`} borderRadius={s(12)} intensity={12}>
              <Ionicons name="checkmark-done-outline" size={s(14)} color={THEME.gold} />
              <Text style={{ color: THEME.gold, fontSize: s(11), fontWeight: '600' }}>{'Leer todo'}</Text>
            </GlassCard>
          </AnimatedTouchable>
        ) : null}
      </View>

      {/* Unread summary */}
      {unreadCount > 0 ? (
        <View style={{ paddingHorizontal: s(20), marginBottom: s(18) }}>
          <GlassCard style={{
            flexDirection: 'row', alignItems: 'center', padding: s(14), gap: s(12),
          }} borderColor={`${THEME.gold}12`} borderRadius={s(16)} intensity={14}>
            <View style={{
              width: s(38), height: s(38), borderRadius: s(12),
              backgroundColor: `${THEME.gold}12`, borderWidth: 1, borderColor: `${THEME.gold}20`,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Ionicons name="notifications" size={s(18)} color={THEME.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: s(13), fontWeight: '600', color: THEME.text }}>
                {`${unreadCount} notificación${unreadCount !== 1 ? 'es' : ''} sin leer`}
              </Text>
              <Text style={{ fontSize: s(11), color: THEME.textSec, marginTop: s(2) }}>
                {'Toca para marcar como leída'}
              </Text>
            </View>
            <View style={{
              width: s(28), height: s(28), borderRadius: s(9),
              backgroundColor: `${THEME.gold}15`, justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ fontSize: s(13), fontWeight: '800', color: THEME.gold }}>{String(unreadCount)}</Text>
            </View>
          </GlassCard>
        </View>
      ) : null}

      {/* Section title */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: s(8),
        paddingHorizontal: s(20), marginBottom: s(14),
      }}>
        <View style={{ width: s(4), height: s(18), backgroundColor: THEME.gold, borderRadius: s(2) }} />
        <Text style={{ fontSize: s(16), fontWeight: '800', color: THEME.text, letterSpacing: 0.4 }}>
          {'Recientes'}
        </Text>
      </View>
    </Animated.View>
  );

  // ═══════ RENDER ═══════
  return (
    <View style={{ flex: 1, backgroundColor: THEME.dark }}>
      <LinearGradient
        colors={[THEME.dark, '#080C14', THEME.darkAlt, '#0A0E16', THEME.dark]}
        locations={[0, 0.15, 0.4, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <NotifWavesBackground width={width} height={height * 3} />

      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />

      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <FlatList
          data={notifications}
          keyExtractor={i => i.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + s(8),
            paddingBottom: insets.bottom + s(40),
          }}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          renderItem={renderNotification}
        />
      </SafeAreaView>
    </View>
  );
}
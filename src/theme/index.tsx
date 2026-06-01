export const Colors = {
  // ═══════════════════════════════════════════════════════════
  // 🎨 PRIMARY PALETTE — Unificado con WelcomeScreen design
  // ═══════════════════════════════════════════════════════════
  primary: '#D4A574',         // Dorado cálido Urban Blade (antes #C9A84C)
  primaryDark: '#B8895A',     // Dorado oscuro (antes #A07830)
  primaryLight: '#E8C9A0',    // Dorado claro (antes #E8C97A)

  // ═══════════════════════════════════════════════════════════
  // 🌑 BACKGROUNDS — Más profundos, alineados con glassmorphism
  // ═══════════════════════════════════════════════════════════
  background: '#06090F',      // Fondo principal deep dark (antes #0F0F0F)
  surface: '#111820',         // Superficie tarjeta glass (antes #1A1A1A)
  surfaceAlt: '#1A2332',      // Superficie alternativa (antes #242424)
  border: '#1E2A3A',          // Bordes sutiles azulados (antes #2E2E2E)

  // ═══════════════════════════════════════════════════════════
  // ✏️ TEXT — Tonos cálidos cremosos
  // ═══════════════════════════════════════════════════════════
  textPrimary: '#F5F0EB',     // Texto principal crema cálido (antes #F5F0E8)
  textSecondary: '#9A8E82',   // Texto secundario (antes #A09080)
  textMuted: '#5C5249',       // Texto apagado (antes #6B5E50)

  // ═══════════════════════════════════════════════════════════
  // 🚦 SEMANTIC
  // ═══════════════════════════════════════════════════════════
  success: '#4AE88B',
  error: '#E85454',
  warning: '#E8C94A',
  info: '#6B8FD4',

  // ═══════════════════════════════════════════════════════════
  // ⬛⬜ BASE
  // ═══════════════════════════════════════════════════════════
  white: '#FFFFFF',
  black: '#000000',

  // ═══════════════════════════════════════════════════════════
  // ♿ ACCESSIBILITY — High contrast mode
  // ═══════════════════════════════════════════════════════════
  hcBackground: '#000000',
  hcText: '#FFFFFF',
  hcPrimary: '#FFD700',

  // ═══════════════════════════════════════════════════════════
  // 🪟 GLASS TOKENS — Para componentes glassmorphism
  // ═══════════════════════════════════════════════════════════
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.08)',
  glassLight: 'rgba(255,255,255,0.03)',
  glassInput: 'rgba(255,255,255,0.04)',
  glassInputFocus: 'rgba(255,255,255,0.06)',

  // ═══════════════════════════════════════════════════════════
  // 🎨 ACCENT — Para elementos decorativos
  // ═══════════════════════════════════════════════════════════
  accent1: '#6B8FD4',         // Azul frío para contraste
  accent2: '#D46B8F',         // Rosa para acentos

  // ═══════════════════════════════════════════════════════════
  // ✨ GOLD VARIANTS — Para opacidades frecuentes
  // ═══════════════════════════════════════════════════════════
  goldGlow: 'rgba(212,165,116,0.15)',
  goldGlowStrong: 'rgba(212,165,116,0.30)',
};

export const Typography = {
  fontSizeBase: 14,
  fontSizeSmall: 12,
  fontSizeMedium: 16,
  fontSizeLarge: 20,
  fontSizeXL: 24,
  fontSizeXXL: 32,

  lineHeightBase: 1.5,

  fontWeightRegular: '400' as const,
  fontWeightMedium: '500' as const,
  fontWeightSemiBold: '600' as const,
  fontWeightBold: '700' as const,
  fontWeightExtraBold: '800' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 30,
  full: 9999,
};
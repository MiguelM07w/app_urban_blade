import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

/* ══════════════════════════════════════════════
   TIPOS
   ══════════════════════════════════════════════ */

interface FontSizeScale {
  brand: number;   // Logo / título principal
  xl:    number;   // Títulos grandes
  lg:    number;   // Inputs, botones
  md:    number;   // Texto normal, subtítulos
  sm:    number;   // Labels, hints
  xs:    number;   // Captions, footnotes
}

interface FocusStyleObject {
  borderColor:    string;
  borderWidth:    number;
  shadowColor:    string;
  shadowOpacity:  number;
  shadowRadius:   number;
  elevation:      number;
}

interface AccessibilityContextType {
  /* ── Toggles individuales ── */
  accessibleMode:       boolean;
  setAccessibleMode:    (v: boolean) => void;
  toggleAccessibleMode: () => void;           // ← FIX: función que faltaba

  voiceGuide:           boolean;
  setVoiceGuide:        (v: boolean) => void;

  hapticFeedback:       boolean;
  setHapticFeedback:    (v: boolean) => void;

  largeTargets:         boolean;
  setLargeTargets:      (v: boolean) => void;

  /* ── Escala de fuente ── */
  rawFontSize:  number;                        // 0.8 – 1.6, para sliders
  setFontSize:  (v: number) => void;
  fontSize:     FontSizeScale;                 // ← FIX: objeto con escalas tipadas

  /* ── Colores de alto contraste ── */
  hc: {
    background:    string;
    surface:       string;
    surfaceAlt:    string;
    border:        string;
    textPrimary:   string;
    textSecondary: string;
    textMuted:     string;
    primary:       string;
    primaryDark:   string;
    error:         string;
    success:       string;
    warning:       string;
    black:         string;
    white:         string;
  };

  /* ── Touch targets ── */
  targets: {
    hitSlop:      { top: number; bottom: number; left: number; right: number };
    buttonHeight: number;
    inputHeight:  number;
    roleHeight:   number;
  };

  /* ── Estilo de foco ── */
  focusStyle: FocusStyleObject;                // ← FIX: objeto directo, no función
  focusStyleFn: (focused: boolean) => object;  // ← mantenemos la función por compatibilidad
}

/* ══════════════════════════════════════════════
   PALETAS
   ══════════════════════════════════════════════ */

const DEFAULT_COLORS = {
  background:    '#0d0d0d',
  surface:       '#1a1a1a',
  surfaceAlt:    '#252525',
  border:        '#2a2a2a',
  textPrimary:   '#f0ece4',
  textSecondary: '#a8a29e',
  textMuted:     '#6b6560',
  primary:       '#e8c547',
  primaryDark:   '#c9a830',
  error:         '#E53935',
  success:       '#4CAF50',
  warning:       '#FF9800',
  black:         '#0d0d0d',
  white:         '#f0ece4',
};

const HIGH_CONTRAST_COLORS = {
  background:    '#000000',
  surface:       '#111111',
  surfaceAlt:    '#1a1a1a',
  border:        '#444444',
  textPrimary:   '#FFFFFF',
  textSecondary: '#DDDDDD',
  textMuted:     '#AAAAAA',
  primary:       '#FFD700',
  primaryDark:   '#E6C200',
  error:         '#FF4444',
  success:       '#00E676',
  warning:       '#FFAB00',
  black:         '#000000',
  white:         '#FFFFFF',
};

/* ══════════════════════════════════════════════
   TOUCH TARGETS
   ══════════════════════════════════════════════ */

const DEFAULT_TARGETS = {
  hitSlop:      { top: 8, bottom: 8, left: 8, right: 8 },
  buttonHeight: 48,
  inputHeight:  48,
  roleHeight:   44,
};

const ACCESSIBLE_TARGETS = {
  hitSlop:      { top: 20, bottom: 20, left: 20, right: 20 },
  buttonHeight: 64,
  inputHeight:  60,
  roleHeight:   56,
};

/* ══════════════════════════════════════════════
   ESCALAS DE FUENTE
   ══════════════════════════════════════════════ */

/**
 * Genera el objeto FontSizeScale a partir de un multiplicador.
 * accessibleMode añade un 30% extra encima del multiplicador base.
 */
function buildFontScale(rawMultiplier: number, accessible: boolean): FontSizeScale {
  const m = rawMultiplier * (accessible ? 1.3 : 1.0);
  return {
    brand: Math.round(28 * m),
    xl:    Math.round(20 * m),
    lg:    Math.round(16 * m),
    md:    Math.round(14 * m),
    sm:    Math.round(12 * m),
    xs:    Math.round(10 * m),
  };
}

/* ══════════════════════════════════════════════
   DEFAULTS DEL CONTEXTO
   ══════════════════════════════════════════════ */

const DEFAULT_FOCUS_STYLE: FocusStyleObject = {
  borderColor:   HIGH_CONTRAST_COLORS.primary,
  borderWidth:   3,
  shadowColor:   HIGH_CONTRAST_COLORS.primary,
  shadowOpacity: 0.6,
  shadowRadius:  8,
  elevation:     6,
};

const AccessibilityContext = createContext<AccessibilityContextType>({
  accessibleMode:       false,
  setAccessibleMode:    () => {},
  toggleAccessibleMode: () => {},
  voiceGuide:           false,
  setVoiceGuide:        () => {},
  hapticFeedback:       false,
  setHapticFeedback:    () => {},
  largeTargets:         false,
  setLargeTargets:      () => {},
  rawFontSize:          1.0,
  setFontSize:          () => {},
  fontSize:             buildFontScale(1.0, false),
  hc:                   DEFAULT_COLORS,
  targets:              DEFAULT_TARGETS,
  focusStyle:           DEFAULT_FOCUS_STYLE,
  focusStyleFn:         () => ({}),
});

/* ══════════════════════════════════════════════
   HOOK
   ══════════════════════════════════════════════ */

export const useAccessible = () => useContext(AccessibilityContext);

/* ══════════════════════════════════════════════
   PROVIDER
   ══════════════════════════════════════════════ */

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [accessibleMode, setAccessibleMode] = useState(false);
  const [voiceGuide,     setVoiceGuide]     = useState(false);
  const [hapticFeedback, setHapticFeedback] = useState(false);
  const [largeTargets,   setLargeTargets]   = useState(false);
  const [rawFontSize,    setFontSize]        = useState(1.0);

  /* ── FIX: toggleAccessibleMode como función estable ── */
  const toggleAccessibleMode = useCallback(() => {
    setAccessibleMode(prev => !prev);
  }, []);

  /* ── Colores según modo ── */
  const hc = useMemo(
    () => (accessibleMode ? HIGH_CONTRAST_COLORS : DEFAULT_COLORS),
    [accessibleMode]
  );

  /* ── Touch targets según modo ── */
  const targets = useMemo(
    () => (largeTargets || accessibleMode ? ACCESSIBLE_TARGETS : DEFAULT_TARGETS),
    [largeTargets, accessibleMode]
  );

  /* ── FIX: fontSize como objeto tipado ── */
  const fontSize = useMemo(
    () => buildFontScale(rawFontSize, accessibleMode),
    [rawFontSize, accessibleMode]
  );

  /* ── FIX: focusStyle como objeto (para usar directo en style={}) ── */
  const focusStyle = useMemo((): FocusStyleObject => {
    if (!accessibleMode) {
      return {
        borderColor:   hc.border,
        borderWidth:   1,
        shadowColor:   'transparent',
        shadowOpacity: 0,
        shadowRadius:  0,
        elevation:     0,
      };
    }
    return {
      borderColor:   hc.primary,
      borderWidth:   3,
      shadowColor:   hc.primary,
      shadowOpacity: 0.6,
      shadowRadius:  8,
      elevation:     6,
    };
  }, [accessibleMode, hc]);

  /* ── focusStyleFn: por compatibilidad con código existente ── */
  const focusStyleFn = useCallback(
    (focused: boolean) => (accessibleMode && focused ? focusStyle : {}),
    [accessibleMode, focusStyle]
  );

  return (
    <AccessibilityContext.Provider
      value={{
        accessibleMode,
        setAccessibleMode,
        toggleAccessibleMode,   // ← FIX: exportado
        voiceGuide,
        setVoiceGuide,
        hapticFeedback,
        setHapticFeedback,
        largeTargets,
        setLargeTargets,
        rawFontSize,
        setFontSize,
        fontSize,               // ← FIX: objeto con escalas
        hc,
        targets,
        focusStyle,             // ← FIX: objeto directo
        focusStyleFn,           // ← compatibilidad
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}
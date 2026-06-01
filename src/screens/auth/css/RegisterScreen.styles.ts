import { StyleSheet, Platform } from 'react-native';

export function createRegisterStyles(colors: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; primaryDark: string; error: string; black: string; white: string;
}) {
  const T = {
    dark: '#06090F',
    darkAlt: '#0C1117',
    glass: 'rgba(255,255,255,0.05)',
    glassBorder: 'rgba(255,255,255,0.08)',
    glassInput: 'rgba(255,255,255,0.04)',
    glassInputFocus: 'rgba(255,255,255,0.06)',
    gold: colors.primary,
    goldGlow70: `${colors.primary}70`,
    goldGlow50: `${colors.primary}50`,
    goldGlow25: `${colors.primary}25`,
    goldGlow20: `${colors.primary}20`,
    goldGlow18: `${colors.primary}18`,
    goldGlow12: `${colors.primary}12`,
    goldGlow10: `${colors.primary}10`,
    text: colors.textPrimary,
    text50: `${colors.textPrimary}50`,
    text40: `${colors.textPrimary}40`,
    textSec: colors.textSecondary,
    textMuted: colors.textMuted,
    error: colors.error,
    error80: `${colors.error}80`,
    error08: `${colors.error}08`,
    black: colors.black,
    surface: colors.surface,
    surfaceAlt: colors.surfaceAlt,
    border: colors.border,
  };

  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.dark },
    scroll: { flexGrow: 1 },

    /* ── Header ── */
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: 8,
      paddingTop: 4,
    },
    backBtn: {
      width: 46,
      height: 46,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: T.glass,
      borderWidth: 1,
      borderColor: T.glassBorder,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 10,
        },
        android: { elevation: 4 },
      }),
    },
    title: {
      fontWeight: '700',
      color: T.text,
      fontSize: 18,
      letterSpacing: 0.5,
    },

    /* ── Logo ── */
    logoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    brand: {
      fontWeight: '800',
      color: T.gold,
      letterSpacing: 5,
      fontSize: 20,
    },

    /* ── Role ── */
    roleRow: {
      flexDirection: 'row',
      gap: 12,
    },
    roleBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingVertical: 16,
      borderRadius: 16,
      backgroundColor: T.glass,
      borderWidth: 1.5,
      borderColor: T.glassBorder,
      overflow: 'hidden',
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 14,
        },
        android: { elevation: 4 },
      }),
    },
    roleBtnActive: {
      backgroundColor: T.gold,
      borderColor: T.gold,
      ...Platform.select({
        ios: {
          shadowColor: T.gold,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 18,
        },
        android: { elevation: 10 },
      }),
    },
    roleText: {
      color: T.textSec,
      fontWeight: '600',
      fontSize: 15,
      letterSpacing: 0.4,
    },
    roleTextActive: {
      color: T.black,
      fontWeight: '800',
      letterSpacing: 0.6,
    },

    /* ── Form ── */
    form: {
      gap: 16,
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      color: T.textSec,
      fontWeight: '700',
      fontSize: 11,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    inputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: T.glassInput,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: 'rgba(255,255,255,0.07)',
      paddingHorizontal: 16,
      overflow: 'hidden',
    },
    inputWrapFocused: {
      borderColor: T.goldGlow70,
      backgroundColor: T.glassInputFocus,
      ...Platform.select({
        ios: {
          shadowColor: T.gold,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.2,
          shadowRadius: 16,
        },
        android: { elevation: 4 },
      }),
    },
    inputWrapError: {
      borderColor: T.error80,
      backgroundColor: T.error08,
      ...Platform.select({
        ios: {
          shadowColor: T.error,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.12,
          shadowRadius: 10,
        },
        android: { elevation: 2 },
      }),
    },
    inputIcon: {
      marginRight: 12,
      opacity: 0.6,
    },
    input: {
      flex: 1,
      color: T.text,
      paddingVertical: 14,
      fontSize: 15,
      fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    },
    eyeBtn: {
      padding: 8,
      borderRadius: 10,
      backgroundColor: T.glassInput,
      marginLeft: 4,
    },

    /* ── Mic ── */
    micBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 6,
      borderWidth: 1,
    },
    micBtnIdle: {
      backgroundColor: T.glassInput,
      borderColor: T.glassBorder,
    },
    micBtnListening: {
      backgroundColor: T.goldGlow20,
      borderColor: T.goldGlow50,
      ...Platform.select({
        ios: {
          shadowColor: T.gold,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.35,
          shadowRadius: 14,
        },
        android: { elevation: 6 },
      }),
    },
    voiceIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: T.goldGlow12,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginTop: 6,
      borderWidth: 1,
      borderColor: T.goldGlow18,
    },
    voiceIndicatorText: {
      color: T.gold,
      fontWeight: '600',
      fontSize: 12,
      letterSpacing: 0.3,
    },

    /* ── Error ── */
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 6,
      paddingHorizontal: 4,
    },
    errorText: {
      color: T.error,
      fontSize: 12,
      fontWeight: '500',
      letterSpacing: 0.2,
    },

    /* ── Button ── */
    btn: {
      backgroundColor: T.gold,
      borderRadius: 16,
      paddingVertical: 17,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 10,
      overflow: 'hidden',
      ...Platform.select({
        ios: {
          shadowColor: T.gold,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.45,
          shadowRadius: 20,
        },
        android: { elevation: 12 },
      }),
    },
    btnDisabled: {
      opacity: 0.5,
      ...Platform.select({
        ios: { shadowOpacity: 0.1 },
        android: { elevation: 2 },
      }),
    },
    btnText: {
      color: T.black,
      fontWeight: '800',
      fontSize: 15,
      letterSpacing: 1.5,
    },

    /* ── Footer ── */
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 4,
    },
    footerText: {
      color: T.textSec,
      fontSize: 14,
      letterSpacing: 0.2,
    },
    link: {
      color: T.gold,
      fontWeight: '700',
      fontSize: 14,
      letterSpacing: 0.3,
    },

    /* ── Role section label ── */
    roleSectionLabel: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
      textTransform: 'uppercase',
      marginBottom: 10,
      paddingLeft: 4,
    },
  });
}
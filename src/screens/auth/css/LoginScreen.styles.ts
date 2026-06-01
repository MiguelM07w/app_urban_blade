import { StyleSheet } from 'react-native';

export function createLoginStyles(colors: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; primaryDark: string; error: string; black: string; white: string;
}) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1, justifyContent: 'center' },

    logoSection: { alignItems: 'center', marginBottom: 32 },
    logoIconWrap: {
      width: 90, height: 90, borderRadius: 28,
      backgroundColor: colors.primary + '18',
      alignItems: 'center', justifyContent: 'center',
      borderWidth: 2, borderColor: colors.primary + '35', marginBottom: 16,
    },
    brand: { fontWeight: '800', color: colors.primary, letterSpacing: 6, textAlign: 'center' },
    tagline: { color: colors.textSecondary, marginTop: 6, letterSpacing: 1, textAlign: 'center' },

    /* ── Accessible toggle ── */
    accessibleToggleWrap: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1,
      borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 24,
    },
    accessibleToggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
    accessibleToggleIcon: {
      width: 38, height: 38, borderRadius: 12,
      backgroundColor: colors.primary + '18', alignItems: 'center', justifyContent: 'center',
    },
    accessibleToggleLabel: { fontWeight: '600', color: colors.textPrimary },
    accessibleToggleSub: { color: colors.textSecondary, marginTop: 2 },
    toggleTrack: { width: 50, height: 28, borderRadius: 14, padding: 2, justifyContent: 'center' },
    toggleThumb: { width: 24, height: 24, borderRadius: 12 },

    /* ── Roles ── */
    roleContainer: { flexDirection: 'row', gap: 10, marginBottom: 24 },
    roleBtn: {
      flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: 6, borderRadius: 12, backgroundColor: colors.surface,
      borderWidth: 1, borderColor: colors.border,
    },
    roleBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    roleText: { color: colors.textSecondary, fontWeight: '500' },
    roleTextActive: { color: colors.black, fontWeight: '700' },

    /* ── Form ── */
    form: { gap: 16 },
    inputGroup: { gap: 6 },
    label: {
      color: colors.textSecondary, fontWeight: '600',
      textTransform: 'uppercase', letterSpacing: 0.5,
    },
    inputWrap: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.surface, borderWidth: 1,
      borderColor: colors.border, borderRadius: 12, paddingHorizontal: 16,
    },
    inputWrapFocused: { borderColor: colors.primary, backgroundColor: colors.surfaceAlt },
    inputWrapError: { borderColor: colors.error, backgroundColor: colors.surfaceAlt },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, color: colors.textPrimary, paddingVertical: 10 },
    eyeBtn: { padding: 6 },

    /* ── Mic button (NUEVO) ── */
    micBtn: {
      width: 36, height: 36, borderRadius: 18,
      alignItems: 'center', justifyContent: 'center',
      marginLeft: 4,
    },
    micBtnIdle: {
      backgroundColor: colors.surfaceAlt,
    },
    micBtnListening: {
      backgroundColor: colors.primary,
    },
    micBtnDisabled: {
      backgroundColor: colors.surfaceAlt,
      opacity: 0.4,
    },

    /* ── Voice indicator (NUEVO) ── */
    voiceIndicator: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      backgroundColor: colors.primary + '18',
      borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
      marginTop: 4,
    },
    voiceIndicatorText: {
      color: colors.primary, fontWeight: '600',
    },

    forgotBtn: { alignSelf: 'flex-end', padding: 6 },
    forgotText: { color: colors.primary, fontWeight: '500' },

    loginBtn: {
      backgroundColor: colors.primary, borderRadius: 12,
      alignItems: 'center', justifyContent: 'center', marginTop: 6,
    },
    loginBtnDisabled: { opacity: 0.6 },
    loginBtnText: { color: colors.black, fontWeight: '800', letterSpacing: 2 },

    footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 32 },
    footerText: { color: colors.textSecondary },
    footerLink: { color: colors.primary, fontWeight: '700' },

    errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    errorText: { color: colors.error },
  });
}

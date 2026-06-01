import { StyleSheet } from 'react-native';

export function createBarberProfileStyles(colors: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; black: string; white: string; error: string;
}) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 100 },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      paddingVertical: 20,
    },
    backBtn: {
      width: 40, height: 40, borderRadius: 12,
      backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: colors.border,
    },
    headerTitle: { fontWeight: '700', color: colors.textPrimary },

    /* ── Avatar section ── */
    avatarSection: {
      alignItems: 'center',
      paddingVertical: 20,
    },
    avatarLarge: {
      width: 100, height: 100, borderRadius: 30,
      backgroundColor: colors.primary + '18',
      alignItems: 'center', justifyContent: 'center',
      borderWidth: 2, borderColor: colors.primary + '35',
      marginBottom: 12,
    },
    avatarName: { fontWeight: '700', color: colors.textPrimary },
    avatarRole: { color: colors.primary, fontWeight: '600', marginTop: 4 },
    editPhotoBtn: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      marginTop: 12, paddingVertical: 8, paddingHorizontal: 16,
      borderRadius: 10, backgroundColor: colors.surfaceAlt,
    },
    editPhotoText: { color: colors.textSecondary, fontWeight: '500' },

    /* ── Form ── */
    sectionTitle: {
      fontWeight: '700', color: colors.textPrimary,
      marginBottom: 16, marginTop: 20,
    },
    inputGroup: { gap: 6, marginBottom: 16 },
    label: {
      color: colors.textSecondary, fontWeight: '600', fontSize: 12,
      textTransform: 'uppercase', letterSpacing: 0.5,
    },
    input: {
      backgroundColor: colors.surfaceAlt, borderRadius: 12,
      borderWidth: 1, borderColor: colors.border,
      paddingHorizontal: 16, paddingVertical: 12,
      color: colors.textPrimary, fontSize: 15, minHeight: 48,
    },
    textarea: {
      minHeight: 80, textAlignVertical: 'top',
    },
    inputRow: { flexDirection: 'row', gap: 12 },
    inputHalf: { flex: 1 },

    saveBtn: {
      backgroundColor: colors.primary, borderRadius: 12,
      paddingVertical: 16, alignItems: 'center', justifyContent: 'center',
      flexDirection: 'row', gap: 8, marginTop: 8,
    },
    saveBtnText: { color: colors.black, fontWeight: '700', fontSize: 15 },
  });
}

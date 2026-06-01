import { StyleSheet } from 'react-native';

export function createAdminAptStyles(colors: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; black: string; white: string; error: string; success: string; warning: string;
}) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, paddingBottom: 40 },

    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingVertical: 16,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    menuBtn: {
      width: 40, height: 40, borderRadius: 12,
      backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: colors.border,
    },
    title: { fontWeight: '700', color: colors.textPrimary },
    subtitle: { color: colors.textSecondary, marginTop: 2 },
    addBtn: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
    },
    addBtnText: { color: colors.black, fontWeight: '700', fontSize: 13 },

    /* ── Filters ── */
    filters: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    chip: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999,
      backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontWeight: '600', color: colors.textSecondary },
    chipTextActive: { color: colors.black },

    /* ── Card ── */
    aptCard: {
      backgroundColor: colors.surface, borderRadius: 14,
      borderWidth: 1, borderColor: colors.border,
      marginBottom: 10, overflow: 'hidden',
    },
    aptAccent: { height: 3 },
    aptBody: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    aptIcon: {
      width: 42, height: 42, borderRadius: 14,
      backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
    },
    aptService: { fontWeight: '700', color: colors.textPrimary },
    aptDetails: { color: colors.textSecondary, marginTop: 2 },
    aptDate: { color: colors.textMuted, marginTop: 2 },
    aptRight: { alignItems: 'flex-end', gap: 6, marginLeft: 'auto' },
    badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, gap: 4 },
    badgeText: { fontWeight: '600' },
    actions: { flexDirection: 'row', gap: 6 },
    actionBtn: {
      width: 30, height: 30, borderRadius: 10,
      backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
    },
  });
}

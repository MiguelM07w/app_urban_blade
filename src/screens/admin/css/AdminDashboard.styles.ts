import { StyleSheet } from 'react-native';

export function createAdminDashStyles(colors: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; black: string; white: string; success: string; warning: string; error: string;
}) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, paddingBottom: 40 },

    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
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

    /* ── Period tabs ── */
    periodTabs: { flexDirection: 'row', gap: 8, marginBottom: 20 },
    periodTab: {
      flex: 1, paddingVertical: 10, borderRadius: 12,
      backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
      alignItems: 'center',
    },
    periodTabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    periodTabText: { fontWeight: '600', color: colors.textSecondary },
    periodTabTextActive: { color: colors.black },

    /* ── Stats grid ── */
    statsGrid: {
      flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24,
    },
    statCard: {
      backgroundColor: colors.surface, borderRadius: 16,
      borderWidth: 1, borderColor: colors.border, padding: 18,
      flexGrow: 1, minWidth: 140,
    },
    statIcon: {
      width: 40, height: 40, borderRadius: 12,
      alignItems: 'center', justifyContent: 'center', marginBottom: 10,
    },
    statNumber: { fontWeight: '800', color: colors.textPrimary },
    statLabel: { color: colors.textSecondary, marginTop: 2 },

    /* ── Charts ── */
    chartCard: {
      backgroundColor: colors.surface, borderRadius: 16,
      borderWidth: 1, borderColor: colors.border,
      padding: 20, marginBottom: 20,
    },
    chartTitle: { fontWeight: '700', color: colors.textPrimary, marginBottom: 16 },
    chartWrap: { alignItems: 'center', overflow: 'hidden', borderRadius: 8 },
  });
}

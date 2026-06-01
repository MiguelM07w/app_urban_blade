import { StyleSheet } from 'react-native';

export function createBarberHomeStyles(c: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; black: string; white: string; success: string; warning: string; error: string;
}) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 8 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: c.primary + '18', alignItems: 'center', justifyContent: 'center' },
    title: { fontWeight: '700', color: c.textPrimary },
    subtitle: { color: c.textSecondary, marginTop: 2 },

    periodTabs: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 12, gap: 8 },
    periodTab: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: 'center' },
    periodTabActive: { backgroundColor: c.primary, borderColor: c.primary },
    periodTabText: { fontWeight: '600', color: c.textSecondary },
    periodTabTextActive: { color: c.black },

    statsRow: { flexDirection: 'row', paddingHorizontal: 24, paddingBottom: 16, gap: 10 },
    statCard: { flex: 1, backgroundColor: c.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: c.border, alignItems: 'center' },
    statNumber: { fontWeight: '800', color: c.textPrimary },
    statLabel: { color: c.textSecondary, marginTop: 2 },
    statDot: { width: 8, height: 8, borderRadius: 4, position: 'absolute', top: 14, right: 14 },

    listSection: { paddingHorizontal: 24, marginBottom: 20 },
    listTitle: { fontWeight: '700', color: c.textPrimary, marginBottom: 12 },

    aptCard: { backgroundColor: c.surface, borderRadius: 14, borderWidth: 1, borderColor: c.border, marginBottom: 12, overflow: 'hidden' },
    aptAccent: { height: 3 },
    aptBody: { padding: 14 },
    aptTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    aptIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    aptService: { fontWeight: '700', color: c.textPrimary },
    aptClient: { color: c.textSecondary, marginTop: 2 },
    aptTime: { color: c.textMuted, marginTop: 2 },
    aptBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, gap: 4, marginLeft: 'auto' },
    aptBadgeText: { fontWeight: '600' },

    actionRow: { flexDirection: 'row', gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: c.border },
    actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 10 },
    actionBtnText: { fontWeight: '600', fontSize: 12 },

    emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
    emptyText: { color: c.textMuted },
  });
}

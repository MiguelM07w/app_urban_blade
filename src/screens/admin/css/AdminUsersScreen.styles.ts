import { StyleSheet } from 'react-native';

export function createAdminUsersStyles(colors: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; black: string; white: string; error: string; success: string;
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
    addBtn: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 10,
      borderRadius: 12,
    },
    addBtnText: { color: colors.black, fontWeight: '700', fontSize: 13 },

    /* ── Search ── */
    searchWrap: {
      flexDirection: 'row', alignItems: 'center', gap: 10,
      backgroundColor: colors.surface, borderRadius: 12,
      borderWidth: 1, borderColor: colors.border,
      paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16,
    },
    searchInput: { flex: 1, color: colors.textPrimary, fontSize: 14 },

    /* ── User card ── */
    userCard: {
      flexDirection: 'row', alignItems: 'center', gap: 12,
      backgroundColor: colors.surface, borderRadius: 14,
      borderWidth: 1, borderColor: colors.border,
      padding: 14, marginBottom: 10,
    },
    userAvatar: {
      width: 44, height: 44, borderRadius: 14,
      alignItems: 'center', justifyContent: 'center',
    },
    userName: { fontWeight: '700', color: colors.textPrimary },
    userEmail: { color: colors.textSecondary, marginTop: 2 },
    userRoleBadge: {
      paddingHorizontal: 8, paddingVertical: 3,
      borderRadius: 12, marginTop: 4, alignSelf: 'flex-start',
    },
    userRoleText: { fontWeight: '600' },
    userActions: { flexDirection: 'row', gap: 6, marginLeft: 'auto' },
    actionBtn: {
      width: 32, height: 32, borderRadius: 10,
      backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
    },
  });
}

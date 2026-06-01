import { StyleSheet } from 'react-native';

export function createHomeStyles(c: {
  background: string; surface: string; surfaceAlt: string; border: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  primary: string; primaryDark: string; error: string; black: string; white: string;
  success: string; warning: string;
}) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },
    scrollContent: {},

    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 24, paddingBottom: 8,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center' },
    avatar: {
      width: 44, height: 44, borderRadius: 22,
      backgroundColor: c.primary + '20', alignItems: 'center', justifyContent: 'center',
      borderWidth: 2, borderColor: c.primary + '40',
    },
    avatarText: { fontSize: 18, fontWeight: '700' as const, color: c.primary },
    greeting: { fontSize: 20, fontWeight: '700' as const, color: c.textPrimary },
    subGreeting: { fontSize: 13, color: c.textSecondary, marginTop: 2 },
    notifBtn: {
      width: 42, height: 42, borderRadius: 21,
      backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: c.border, position: 'relative',
    },
    notifBadge: {
      position: 'absolute', top: 9, right: 9, width: 9, height: 9, borderRadius: 5,
      backgroundColor: c.error, borderWidth: 1.5, borderColor: c.surface,
    },

    searchWrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
    searchBar: {
      flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface,
      borderRadius: 20, paddingHorizontal: 14, paddingVertical: 12,
      borderWidth: 1, borderColor: c.border, gap: 10,
    },
    searchPlaceholder: { flex: 1, fontSize: 14, color: c.textSecondary },
    searchFilter: {
      width: 32, height: 32, borderRadius: 10,
      backgroundColor: c.primary + '18', alignItems: 'center', justifyContent: 'center',
    },

    heroOuter: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 },
    heroBanner: {
      backgroundColor: c.surface, borderRadius: 20, padding: 24,
      overflow: 'hidden', borderWidth: 1, borderColor: c.border,
      minHeight: 180, justifyContent: 'center',
    },
    heroContent: { zIndex: 2 },
    heroTag: {
      flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
      backgroundColor: c.primary + '18', paddingHorizontal: 10, paddingVertical: 4,
      borderRadius: 20, gap: 4, marginBottom: 10,
    },
    heroTagText: { fontSize: 11, fontWeight: '600' as const, color: c.primary },
    heroTitle: { fontSize: 24, fontWeight: '800' as const, color: c.textPrimary, lineHeight: 30 },
    heroTitleAccent: { color: c.primary },
    heroSubtitle: { fontSize: 13, color: c.textSecondary, marginTop: 6, lineHeight: 19 },
    heroBtn: {
      flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
      backgroundColor: c.primary, paddingHorizontal: 18, paddingVertical: 10,
      borderRadius: 12, marginTop: 14, gap: 6,
    },
    heroBtnText: { color: c.black, fontWeight: '700' as const, fontSize: 13 },
    heroDeco: { position: 'absolute', borderRadius: 999, backgroundColor: c.primary },
    heroDeco1: { width: 140, height: 140, top: -40, right: -30, opacity: 0.05 },
    heroDeco2: { width: 80, height: 80, bottom: -20, right: 40, opacity: 0.04 },
    heroDeco3: { width: 50, height: 50, top: 20, right: 60, opacity: 0.03 },
    heroIconWrap: { position: 'absolute', right: 16, top: '50%', marginTop: -32, zIndex: 1 },

    section: { paddingHorizontal: 24, marginBottom: 24 },
    sectionHeader: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16,
    },
    sectionTitle: { fontSize: 17, fontWeight: '700' as const, color: c.textPrimary, marginBottom: 8 },
    seeAll: { fontSize: 13, color: c.primary, fontWeight: '600' as const, marginBottom: 8 },

    quickGrid: { flexDirection: 'row', justifyContent: 'space-between' },
    quickBtn: { alignItems: 'center', width: 72 },
    quickIcon: {
      width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8,
    },
    quickLabel: { fontSize: 11, fontWeight: '500' as const, color: c.textSecondary, textAlign: 'center' as const },

    aptCard: { flexDirection: 'row', marginBottom: 8 },
    timeline: { alignItems: 'center', width: 20, marginRight: 12 },
    timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 18 },
    timelineLine: { flex: 1, width: 2, backgroundColor: c.border, marginTop: 6, marginBottom: -6 },
    aptBody: {
      flex: 1, backgroundColor: c.surface, borderRadius: 12, padding: 14,
      borderWidth: 1, borderColor: c.border,
    },
    aptTopRow: { flexDirection: 'row', alignItems: 'center' },
    aptAvatarCircle: {
      width: 42, height: 42, borderRadius: 14, backgroundColor: c.surfaceAlt,
      alignItems: 'center', justifyContent: 'center',
    },
    aptService: { fontSize: 14, fontWeight: '700' as const, color: c.textPrimary },
    aptBarber: { fontSize: 12, color: c.textSecondary, marginTop: 2 },
    aptBadge: {
      flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, gap: 4,
    },
    aptBadgeText: { fontSize: 11, fontWeight: '600' as const },
    aptBottomRow: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.border,
    },
    aptMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    aptDate: { fontSize: 12, color: c.textSecondary, marginLeft: 4 },

    barberCard: {
      width: 140, backgroundColor: c.surface, borderRadius: 12, padding: 14, marginRight: 12,
      borderWidth: 1, borderColor: c.border, alignItems: 'center',
    },
    barberAvatarWrap: {
      width: 60, height: 60, borderRadius: 20, backgroundColor: c.surfaceAlt,
      alignItems: 'center', justifyContent: 'center', marginBottom: 10,
    },
    barberName: { fontSize: 13, fontWeight: '700' as const, color: c.textPrimary, textAlign: 'center' as const },
    barberSpecialty: { fontSize: 11, color: c.textSecondary, textAlign: 'center' as const, marginTop: 2 },
    barberRating: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 3 },
    barberRatingText: { fontSize: 12, fontWeight: '700' as const, color: c.textPrimary },
    barberReviews: { fontSize: 11, color: c.textSecondary },

    serviceCard: {
      width: 145, backgroundColor: c.surface, borderRadius: 12, padding: 14, marginRight: 12,
      borderWidth: 1, borderColor: c.border,
    },
    serviceTag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, marginBottom: 10 },
    serviceTagText: { fontSize: 10, fontWeight: '700' as const, textTransform: 'uppercase' as const, letterSpacing: 0.5 },
    serviceIcon: {
      width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
      marginBottom: 10, alignSelf: 'center',
    },
    serviceName: { fontSize: 13, fontWeight: '700' as const, color: c.textPrimary, textAlign: 'center' as const, marginBottom: 4 },
    serviceMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginBottom: 10 },
    serviceDuration: { fontSize: 11, color: c.textSecondary },
    servicePriceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    servicePrice: { fontSize: 16, fontWeight: '800' as const, color: c.primary },
    serviceArrow: { width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  });
}

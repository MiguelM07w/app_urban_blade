// AppointmentsScreen.styles.ts
import { StyleSheet, Platform, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const isTablet = width >= 768;
const isSmall = width < 360;

interface Colors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  error: string;
  black: string;
  white: string;
  success: string;
  warning: string;
}

export const createAppointmentsStyles = (c: Colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },
    // Header
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    headerIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: c.primary + '15',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: c.primary + '30',
    },
    title: { fontWeight: '800', color: c.textPrimary, letterSpacing: 0.5 },
    subtitle: { color: c.textSecondary, marginTop: 2 },
    addBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.primary,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 14,
      gap: 6,
      shadowColor: c.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    addBtnText: { color: c.black, fontWeight: '700', fontSize: 14 },

    // Stats
    statsRow: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 12,
      marginBottom: 24,
    },
    statCard: {
      flex: 1,
      backgroundColor: c.surface,
      borderRadius: 20,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.border + '40',
      position: 'relative',
    },
    statDot: {
      position: 'absolute',
      top: 12,
      right: 12,
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    statValue: { fontSize: 22, fontWeight: '800', color: c.textPrimary, marginBottom: 4 },
    statLabel: { fontSize: 11, color: c.textMuted, fontWeight: '600' },

    // Filters
    filterContainer: {
      paddingBottom: 20,
    },
    filterScroll: {
      paddingHorizontal: 20,
      gap: 10,
    },
    filterBtn: {
      height: 48, // Altura fija para evitar deformación
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      paddingHorizontal: 16,
      borderRadius: 24, // Forma de píldora
      borderWidth: 1,
      borderColor: c.border + '60',
      gap: 8,
      minWidth: 100, // Evita que se colapsen
    },
    filterBtnActive: {
      backgroundColor: c.primary,
      borderColor: c.primary,
    },
    filterIcon: {
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: c.textSecondary,
    },
    filterLabelActive: {
      color: c.black,
    },
    filterBadge: {
      backgroundColor: c.surfaceAlt,
      paddingHorizontal: 8,
      height: 22,
      minWidth: 22,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterBadgeActive: {
      backgroundColor: c.black + '15',
    },
    filterBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      color: c.textPrimary,
    },
    filterBadgeTextActive: {
      color: c.black,
    },

    // List
    listContent: { paddingHorizontal: 20, paddingBottom: 100 },
    card: {
      backgroundColor: c.surface,
      borderRadius: 24,
      marginBottom: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: c.border + '40',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 3,
    },
    cardStatusStrip: { height: 4, width: '100%' },
    cardBody: { padding: 18 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    cardIconBox: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: c.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: c.border + '20',
    },
    cardInfo: { flex: 1, marginLeft: 14 },
    cardService: { fontSize: 16, fontWeight: '800', color: c.textPrimary, marginBottom: 4 },
    cardBarber: { fontSize: 13, color: c.textSecondary, fontWeight: '500' },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      gap: 6,
    },
    statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
    cardMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: c.border + '20',
    },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    metaText: { fontSize: 12, color: c.textMuted, fontWeight: '500' },
    cardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 16,
    },
    notesText: { fontSize: 12, color: c.textMuted, fontStyle: 'italic', flex: 1 },
    cardActions: { flexDirection: 'row', gap: 10 },
    actionBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: c.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: c.border + '40',
    },
    actionBtnDelete: { backgroundColor: c.error + '10', borderColor: c.error + '20' },

    // Modal & Picker
    pickerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    pickerBox: {
      backgroundColor: c.surface,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      maxHeight: '80%',
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    pickerHandle: {
      width: 40,
      height: 5,
      backgroundColor: c.border,
      borderRadius: 3,
      alignSelf: 'center',
      marginTop: 12,
      marginBottom: 8,
    },
    pickerHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 24,
      borderBottomWidth: 1,
      borderBottomColor: c.border + '20',
    },
    pickerTitle: { fontSize: 18, fontWeight: '800', color: c.textPrimary },
    modalCloseBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    pickerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 18,
      marginHorizontal: 16,
      marginVertical: 4,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    pickerItemActive: { backgroundColor: c.primary + '10', borderColor: c.primary + '30' },
    pickerItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    pickerItemIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    pickerItemIconActive: { backgroundColor: c.primary + '20' },
    pickerItemName: { fontSize: 15, fontWeight: '700', color: c.textPrimary },
    pickerItemNameActive: { color: c.primary },
    pickerItemSub: { fontSize: 12, color: c.textMuted, marginTop: 2 },
    pickerItemPrice: { fontSize: 14, fontWeight: '800', color: c.textSecondary },
    pickerItemPriceActive: { color: c.primary },

    // Form
    modalContent: { padding: 24, gap: 20 },
    label: { fontWeight: '700', color: c.textSecondary, marginBottom: 8, marginLeft: 4 },
    selector: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: c.surfaceAlt,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.border + '40',
    },
    selectorLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    selectorIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: c.primary + '15', alignItems: 'center', justifyContent: 'center' },
    selectorValue: { fontSize: 15, fontWeight: '600', color: c.textPrimary },
    selectorPlaceholder: { fontSize: 15, color: c.textMuted },
    inputRow: { flexDirection: 'row', gap: 12 },
    inputHalf: { flex: 1 },
    input: {
      backgroundColor: c.surfaceAlt,
      borderRadius: 16,
      padding: 16,
      color: c.textPrimary,
      borderWidth: 1,
      borderColor: c.border + '40',
    },
    saveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.primary,
      margin: 24,
      paddingVertical: 18,
      borderRadius: 18,
      gap: 10,
      shadowColor: c.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.4,
      shadowRadius: 15,
      elevation: 10,
    },
    saveBtnText: { color: c.black, fontWeight: '900', letterSpacing: 1 },

    // DateTime Picker
    dtOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 },
    dtBox: { backgroundColor: c.surface, borderRadius: 24, overflow: 'hidden' },
    dtHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: c.border },
    dtTitle: { color: c.textPrimary, fontWeight: '700' },
    dtAction: { color: c.textSecondary, fontWeight: '600' },
    dtActionConfirm: { color: c.primary },
    dtPickerWrap: { padding: 10, alignItems: 'center' },
  });

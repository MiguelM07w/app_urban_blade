// WelcomeScreen.styles.ts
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
}

export const createWelcomeStyles = (c: Colors) =>
  StyleSheet.create({
    safe: { 
      flex: 1, 
      backgroundColor: c.background 
    },
    scroll: { 
      paddingBottom: 40 
    },
    // Hero
    hero: {
      alignItems: 'center',
      paddingVertical: isTablet ? 60 : 40,
      paddingHorizontal: isTablet ? 40 : 24,
      backgroundColor: c.surface,
      borderRadius: 32,
      marginHorizontal: isTablet ? 40 : 20,
      marginTop: 12,
      overflow: 'hidden',
      position: 'relative',
      shadowColor: c.primary,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.15,
      shadowRadius: 24,
      elevation: 14,
      borderWidth: 1,
      borderColor: c.border + '20',
    },
    heroDeco: {
      position: 'absolute',
      borderRadius: 999,
      backgroundColor: c.primary,
    },
    heroLogoWrap: {
      width: isTablet ? 110 : 90,
      height: isTablet ? 110 : 90,
      borderRadius: 55,
      backgroundColor: c.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
      borderWidth: 2,
      borderColor: c.primary + '40',
      shadowColor: c.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 15,
      elevation: 12,
    },
    heroBrand: {
      fontWeight: '900',
      color: c.textPrimary,
      letterSpacing: 4,
      textTransform: 'uppercase',
      marginBottom: 12,
      textAlign: 'center',
    },
    heroTagline: {
      color: c.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 32,
      paddingHorizontal: 15,
      opacity: 0.9,
    },
    heroCtaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 12,
      width: '100%',
    },
    heroBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 14,
      paddingHorizontal: isTablet ? 32 : 20,
      borderRadius: 16,
      minWidth: isSmall ? '100%' : 140,
      justifyContent: 'center',
    },
    heroBtnPrimary: {
      backgroundColor: c.primary,
      shadowColor: c.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 8,
    },
    heroBtnSecondary: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: c.primary,
    },
    heroBtnText: {
      fontWeight: '800',
      fontSize: 15,
    },
    heroBtnTextPrimary: {
      color: c.black,
    },
    heroBtnTextSecondary: {
      color: c.primary,
    },
    // Divider
    divider: {
      height: 1.5,
      backgroundColor: c.border + '20',
      marginVertical: 32,
      marginHorizontal: 30,
      borderRadius: 1,
    },
    // Sección común
    section: {
      paddingHorizontal: 20,
      marginBottom: 32,
    },
    sectionTablet: {
      paddingHorizontal: 60,
    },
    sectionTitle: {
      fontWeight: '900',
      color: c.textPrimary,
      marginBottom: 10,
      letterSpacing: 0.5,
      textAlign: isTablet ? 'center' : 'left',
    },
    sectionSubtitle: {
      color: c.textSecondary,
      lineHeight: 22,
      marginBottom: 28,
      textAlign: isTablet ? 'center' : 'left',
      opacity: 0.8,
    },
    // About
    aboutGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      justifyContent: 'center',
    },
    aboutCard: {
      width: isTablet ? '22%' : '47%',
      minWidth: isSmall ? '100%' : 150,
      backgroundColor: c.surface,
      borderRadius: 24,
      padding: 20,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.border + '40',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 4,
      flexGrow: 1,
    },
    aboutCardIcon: {
      width: 54,
      height: 54,
      borderRadius: 18,
      backgroundColor: c.primary + '15',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    aboutCardTitle: {
      fontWeight: '700',
      color: c.textPrimary,
      marginBottom: 8,
      textAlign: 'center',
    },
    aboutCardText: {
      color: c.textMuted,
      textAlign: 'center',
      lineHeight: 18,
      fontSize: 13,
    },
    // Contact
    contactWrap: {
      gap: 20,
      backgroundColor: c.surface,
      padding: 24,
      borderRadius: 28,
      borderWidth: 1,
      borderColor: c.border + '30',
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      fontWeight: '700',
      color: c.textSecondary,
      marginLeft: 4,
      fontSize: 14,
    },
    input: {
      backgroundColor: c.surfaceAlt,
      borderWidth: 1,
      borderColor: c.border + '60',
      borderRadius: 16,
      paddingHorizontal: 18,
      paddingVertical: 14,
      color: c.textPrimary,
      fontSize: 15,
    },
    textarea: {
      minHeight: 120,
      textAlignVertical: 'top',
    },
    submitBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      backgroundColor: c.primary,
      paddingVertical: 16,
      borderRadius: 16,
      marginTop: 10,
      shadowColor: c.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
    },
    submitBtnText: {
      color: c.black,
      fontWeight: '800',
      fontSize: 16,
    },
    // Footer
    footer: {
      backgroundColor: c.surface,
      marginHorizontal: isTablet ? 40 : 20,
      borderRadius: 32,
      padding: isTablet ? 40 : 24,
      marginTop: 20,
      borderWidth: 1,
      borderColor: c.border + '20',
    },
    footerGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 24,
      justifyContent: 'space-between',
    },
    footerCol: {
      width: isTablet ? '22%' : isSmall ? '100%' : '45%',
      gap: 10,
    },
    footerColTitle: {
      fontWeight: '800',
      color: c.textPrimary,
      marginBottom: 8,
      fontSize: 16,
    },
    footerLink: {
      color: c.textMuted,
      marginBottom: 6,
      fontSize: 14,
    },
    footerBottom: {
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 32,
      paddingTop: 24,
      borderTopWidth: 1,
      borderColor: c.border + '30',
      gap: 16,
    },
    footerCopy: {
      color: c.textMuted,
      fontSize: 12,
      textAlign: isSmall ? 'center' : 'left',
    },
    footerSocials: {
      flexDirection: 'row',
      gap: 20,
      justifyContent: 'center',
      paddingHorizontal: 10,
    },
    socialBtn: {
      width: 40,
      height: 40,
      borderRadius: 14,
      backgroundColor: c.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: c.border + '40',
    },
  });

import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';

const { width } = Dimensions.get('window');

const STATS = [
  { icon: 'cash-outline',  label: 'Ingresos Semana', value: '$4,200', color: '#4CAF50', bg: '#4CAF5018' },
  { icon: 'calendar',      label: 'Citas Semana',    value: '128',    color: '#5CE1E6', bg: '#5CE1E618' },
  { icon: 'people',        label: 'Barberos Activos', value: '4',     color: '#A78BFA', bg: '#A78BFA18' },
  { icon: 'alert-circle-outline', label: 'Alertas',  value: '3',      color: '#FF7A5C', bg: '#FF7A5C18' },
];

const ACTIVITY = [
  { id: '1', text: 'Juan completó Fade & Blend', detail: '$120 · Hace 5 min', icon: 'checkmark-circle', color: '#4CAF50' },
  { id: '2', text: 'Nueva cita de Pedro López', detail: 'Corte Clásico · Hace 15 min', icon: 'calendar', color: '#5CE1E6' },
  { id: '3', text: 'Carlos canceló su cita', detail: 'Barba Premium · Hace 1 hora', icon: 'close-circle', color: '#E53935' },
  { id: '4', text: 'Nueva reseña 5★ para Miguel', detail: 'Cliente: Andrés Díaz · Hace 2h', icon: 'star', color: '#E8C547' },
  { id: '5', text: 'Stock bajo: Bálsamo para Barba', detail: 'Quedan 3 unidades · Hace 3h', icon: 'warning', color: '#FF9800' },
];

export default function AdminDashboard({ navigation }: any) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode } = useAccessible();

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: hc.primary + '18', alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    subtitle: { color: hc.textSecondary, marginTop: 2, fontSize: 12 },
    alertBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    alertBadge: { position: 'absolute', top: -2, right: -2, width: 16, height: 16, borderRadius: 8, backgroundColor: '#E53935', alignItems: 'center', justifyContent: 'center' },
    alertBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
    statCard: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 16, flexGrow: 1, minWidth: 140 },
    statIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    statValue: { fontSize: 22, fontWeight: '800', color: hc.textPrimary },
    statLabel: { color: hc.textSecondary, marginTop: 2, fontSize: 11 },

    chartCard: { backgroundColor: hc.surface, borderRadius: 16, borderWidth: 1, borderColor: hc.border, padding: 20, marginBottom: 20 },
    chartTitle: { fontWeight: '700', color: hc.textPrimary, fontSize: 15, marginBottom: 16 },

    sectionTitle: { fontWeight: '700', color: hc.textPrimary, fontSize: 16, marginBottom: 12 },
    activityCard: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: hc.surface, borderRadius: 12, borderWidth: 1, borderColor: hc.border, padding: 12, marginBottom: 8 },
    activityIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    activityText: { fontWeight: '600', color: hc.textPrimary, fontSize: 13 },
    activityDetail: { color: hc.textMuted, fontSize: 11, marginTop: 2 },
  }), [hc]);

  const LINE = {
    labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    datasets: [{ data: [580, 920, 780, 1100, 1250, 670] }],
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatar}><Ionicons name="shield-checkmark" size={20} color={hc.primary} /></View>
            <View>
              <Text style={styles.title} maxFontSizeMultiplier={1.3}>Panel Admin</Text>
              <Text style={styles.subtitle}>{user?.name || 'Administrador'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.alertBtn} onPress={() => navigation.navigate('AdminNotifs')} accessibilityLabel="Alertas, 3 pendientes">
            <Ionicons name="notifications-outline" size={20} color={hc.textPrimary} />
            <View style={styles.alertBadge}><Text style={styles.alertBadgeText}>3</Text></View>
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          {STATS.map((st, i) => (
            <View key={i} style={styles.statCard} accessibilityLabel={`${st.label}: ${st.value}`}>
              <View style={[styles.statIcon, { backgroundColor: st.bg }]}><Ionicons name={st.icon as any} size={18} color={st.color} /></View>
              <Text style={styles.statValue}>{st.value}</Text>
              <Text style={styles.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Ingresos de la Semana</Text>
          <LineChart data={LINE} width={width - 88} height={180}
            chartConfig={{ backgroundGradientFrom: hc.surface, backgroundGradientTo: hc.surface,
              color: (o = 1) => `rgba(76,175,80,${o})`, labelColor: () => hc.textMuted,
              propsForDots: { r: '4', strokeWidth: '2', stroke: '#4CAF50' },
              propsForBackgroundLines: { stroke: hc.border, strokeDasharray: '4' },
            }} bezier style={{ borderRadius: 12 }} />
        </View>

        <Text style={styles.sectionTitle}>Actividad Reciente</Text>
        {ACTIVITY.map(a => (
          <View key={a.id} style={styles.activityCard}>
            <View style={[styles.activityIcon, { backgroundColor: a.color + '18' }]}>
              <Ionicons name={a.icon as any} size={18} color={a.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.activityText} maxFontSizeMultiplier={1.3}>{a.text}</Text>
              <Text style={styles.activityDetail}>{a.detail}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

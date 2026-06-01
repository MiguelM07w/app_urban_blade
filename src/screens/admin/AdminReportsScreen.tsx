import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Platform, Dimensions, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useAccessible } from '../../context/AccessibilityContext';

const { width } = Dimensions.get('window');

type Period = 'semana' | 'mes' | 'anio';

export default function AdminReportsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [period, setPeriod] = useState<Period>('mes');
  const chartW = width - 88;

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 16 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    periodTabs: { flexDirection: 'row', gap: 8, marginBottom: 20 },
    periodTab: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: hc.surface, borderWidth: 1, borderColor: hc.border, alignItems: 'center' },
    periodTabActive: { backgroundColor: hc.primary, borderColor: hc.primary },
    periodTabText: { fontWeight: '600', color: hc.textSecondary, fontSize: 13 },
    periodTabTextActive: { color: hc.black },
    summaryCard: { backgroundColor: hc.surface, borderRadius: 16, borderWidth: 1, borderColor: hc.border, padding: 20, marginBottom: 20 },
    summaryTitle: { color: hc.textSecondary, fontSize: 13, marginBottom: 4 },
    summaryValue: { fontSize: 32, fontWeight: '800', color: hc.primary },
    summaryComparison: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
    summaryComparisonText: { fontSize: 13, fontWeight: '600' },
    chartCard: { backgroundColor: hc.surface, borderRadius: 16, borderWidth: 1, borderColor: hc.border, padding: 20, marginBottom: 20 },
    chartTitle: { fontWeight: '700', color: hc.textPrimary, fontSize: 15, marginBottom: 16 },
    barberRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: hc.border },
    barberBar: { height: 8, borderRadius: 4, marginTop: 4 },
    barberName: { fontWeight: '600', color: hc.textPrimary, fontSize: 13 },
    barberAmount: { color: hc.textMuted, marginLeft: 'auto', fontWeight: '600', fontSize: 13 },
    topRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: hc.border },
    topIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    topName: { fontWeight: '600', color: hc.textPrimary, fontSize: 13 },
    topStat: { marginLeft: 'auto', color: hc.primary, fontWeight: '700', fontSize: 13 },
    exportBtn: { flexDirection: 'row', backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1.5, borderColor: hc.primary, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 },
    exportBtnText: { color: hc.primary, fontWeight: '700', fontSize: 15 },
  }), [hc]);

  const chartCfg = (color: string) => ({
    backgroundGradientFrom: hc.surface, backgroundGradientTo: hc.surface,
    color: (o = 1) => { const r = parseInt(color.slice(1,3),16), g = parseInt(color.slice(3,5),16), b = parseInt(color.slice(5,7),16); return `rgba(${r},${g},${b},${o})`; },
    labelColor: () => hc.textMuted, decimalPlaces: 0,
    propsForDots: { r: '4', strokeWidth: '2', stroke: color },
    propsForBackgroundLines: { stroke: hc.border, strokeDasharray: '4' },
  });

  const revenue = period === 'semana' ? '$4,200' : period === 'mes' ? '$12,450' : '$148,200';
  const comparison = period === 'semana' ? '+8%' : period === 'mes' ? '+15%' : '+22%';

  const LINE_DATA = {
    labels: period === 'semana' ? ['L','M','M','J','V','S'] : period === 'mes' ? ['S1','S2','S3','S4'] : ['E','F','M','A','M','J','J','A','S','O','N','D'],
    datasets: [{ data: period === 'semana' ? [580,920,780,1100,1250,670] : period === 'mes' ? [2800,3200,3100,3350] : [9800,10200,11500,10800,12450,11200,13000,12100,12800,13500,14200,12450] }],
  };

  const BAR_DATA = {
    labels: ['Corte','Fade','Barba','Afeitado'],
    datasets: [{ data: period === 'semana' ? [18,12,8,7] : period === 'mes' ? [65,48,32,28] : [720,540,380,310] }],
  };

  const BARBERS_REPORT = [
    { name: 'Miguel Ángel', amount: period === 'mes' ? '$5,200' : '$62,400', pct: 42, color: '#4CAF50' },
    { name: 'Carlos Ruiz',  amount: period === 'mes' ? '$3,800' : '$45,600', pct: 30, color: '#5CE1E6' },
    { name: 'Luis Moreno',  amount: period === 'mes' ? '$2,400' : '$28,800', pct: 19, color: '#A78BFA' },
    { name: 'Andrés López', amount: period === 'mes' ? '$1,050' : '$11,400', pct: 9, color: '#FF7A5C' },
  ];

  const TOP_PRODUCTS = [
    { name: 'Cera para Cabello', icon: 'color-wand-outline', stat: '$1,800 vendidos', accent: '#E8C547' },
    { name: 'Kit de Cuidado',    icon: 'gift-outline',       stat: '12 unidades',     accent: '#FF9800' },
    { name: 'Bálsamo para Barba',icon: 'man-outline',        stat: '$900 vendidos',   accent: '#5CE1E6' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.title}>Reportes</Text>
        </View>

        <View style={styles.periodTabs}>
          {([['semana','Semana'],['mes','Mes'],['anio','Año']] as [Period,string][]).map(([k,l]) => (
            <TouchableOpacity key={k} style={[styles.periodTab, period === k && styles.periodTabActive]} onPress={() => setPeriod(k)} activeOpacity={0.75}>
              <Text style={[styles.periodTabText, period === k && styles.periodTabTextActive]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Ingresos {period === 'semana' ? 'de la semana' : period === 'mes' ? 'del mes' : 'del año'}</Text>
          <Text style={styles.summaryValue}>{revenue}</Text>
          <View style={styles.summaryComparison}>
            <Ionicons name="trending-up" size={16} color="#4CAF50" />
            <Text style={[styles.summaryComparisonText, { color: '#4CAF50' }]}>{comparison} vs período anterior</Text>
          </View>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Tendencia de Ingresos</Text>
          <LineChart data={LINE_DATA} width={chartW} height={200} chartConfig={chartCfg('#4CAF50')} bezier style={{ borderRadius: 12 }} />
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Citas por Servicio</Text>
          <BarChart data={BAR_DATA} width={chartW} height={180} chartConfig={chartCfg('#A78BFA')} style={{ borderRadius: 12 }} />
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Ingresos por Barbero</Text>
          {BARBERS_REPORT.map(b => (
            <View key={b.name} style={styles.barberRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.barberName}>{b.name}</Text>
                <View style={[styles.barberBar, { width: `${b.pct}%`, backgroundColor: b.color }]} />
              </View>
              <Text style={styles.barberAmount}>{b.amount}</Text>
            </View>
          ))}
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Top Productos Vendidos</Text>
          {TOP_PRODUCTS.map((p, i) => (
            <View key={i} style={styles.topRow}>
              <View style={[styles.topIcon, { backgroundColor: p.accent + '18' }]}><Ionicons name={p.icon as any} size={16} color={p.accent} /></View>
              <Text style={styles.topName}>{p.name}</Text>
              <Text style={styles.topStat}>{p.stat}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.exportBtn} onPress={() => {}} activeOpacity={0.8}>
          <Ionicons name="download-outline" size={18} color={hc.primary} />
          <Text style={styles.exportBtnText}>EXPORTAR REPORTE</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

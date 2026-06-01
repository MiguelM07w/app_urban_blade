import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const HISTORY = [
  { id: '1', client: 'Juan Pérez',   service: 'Corte Clásico',  date: '27 Ene 2025', time: '10:00', amount: 80 },
  { id: '2', client: 'Carlos Ruiz',  service: 'Fade & Blend',   date: '27 Ene 2025', time: '12:30', amount: 120 },
  { id: '3', client: 'Luis Torres',  service: 'Barba Premium',  date: '27 Ene 2025', time: '15:00', amount: 60 },
  { id: '4', client: 'Pedro López',  service: 'Corte Clásico',  date: '26 Ene 2025', time: '11:00', amount: 80 },
  { id: '5', client: 'Andrés Díaz',  service: 'Afeitado Ritual',date: '26 Ene 2025', time: '14:00', amount: 90 },
  { id: '6', client: 'Mario García', service: 'Corte + Barba',  date: '25 Ene 2025', time: '16:00', amount: 130 },
];

const SERVICE_ICONS: Record<string, string> = {
  'Corte Clásico': 'cut-outline', 'Barba Premium': 'man-outline',
  'Fade & Blend': 'color-wand-outline', 'Afeitado Ritual': 'sparkles-outline',
  'Corte + Barba': 'cut-outline',
};

function groupByDate(items: typeof HISTORY) {
  const groups: Record<string, typeof HISTORY> = {};
  items.forEach(i => { (groups[i.date] = groups[i.date] || []).push(i); });
  return Object.entries(groups);
}

export default function BarberHistoryScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, accessibleMode } = useAccessible();

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16, gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700' as const, color: hc.textPrimary },
    dateGroup: { marginBottom: 20 },
    dateLabel: { fontSize: 14, fontWeight: '700' as const, color: hc.textSecondary, marginBottom: 8, paddingHorizontal: 24 },
    card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 14, marginHorizontal: 24, marginBottom: 8 },
    cardIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surfaceAlt, alignItems: 'center' as const, justifyContent: 'center' as const },
    cardService: { fontWeight: '600' as const, color: hc.textPrimary },
    cardClient: { color: hc.textSecondary, marginTop: 2 },
    cardTime: { color: hc.textMuted, marginTop: 2 },
    amount: { marginLeft: 'auto', fontWeight: '700' as const, color: hc.primary },
    totalBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.primary + '40', padding: 16, marginHorizontal: 24, marginBottom: 20 },
    totalLabel: { color: hc.textSecondary, fontWeight: '600' as const },
    totalAmount: { fontSize: 22, fontWeight: '800' as const, color: hc.primary },
  }), [hc]);

  const grouped = groupByDate(HISTORY);
  const totalAll = HISTORY.reduce((sum, h) => sum + h.amount, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={grouped}
        keyExtractor={([date]) => date}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver">
                <Ionicons name="arrow-back" size={20} color={hc.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.title}>Historial</Text>
            </View>
            <View style={styles.totalBar}>
              <Text style={styles.totalLabel}>Total acumulado</Text>
              <Text style={styles.totalAmount}>${totalAll}</Text>
            </View>
          </>
        }
        renderItem={({ item: [date, items] }) => {
          const dayTotal = items.reduce((s, i) => s + i.amount, 0);
          return (
            <View style={styles.dateGroup}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginBottom: 8 }}>
                <Text style={styles.dateLabel}>{date}</Text>
                <Text style={{ color: hc.primary, fontWeight: '600', fontSize: 13 }}>${dayTotal}</Text>
              </View>
              {items.map(item => (
                <View key={item.id} style={styles.card}>
                  <View style={styles.cardIcon}>
                    <Ionicons name={(SERVICE_ICONS[item.service] ?? 'cut-outline') as any} size={18} color={hc.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardService}>{item.service}</Text>
                    <Text style={styles.cardClient}>Cliente: {item.client}</Text>
                    <Text style={styles.cardTime}>{item.time}</Text>
                  </View>
                  <Text style={styles.amount}>${item.amount}</Text>
                </View>
              ))}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL = [
  { id: '1', name: 'Fade & Blend -20% OFF', type: 'percentage', value: 20, target: 'Fade & Blend', start: '20 Ene', end: '3 Feb 2025', uses: 12, maxUses: null, status: 'active' },
  { id: '2', name: 'Kit de Cuidado -15% OFF', type: 'percentage', value: 15, target: 'Kit de Cuidado', start: '1 Feb', end: '28 Feb 2025', uses: 5, maxUses: 50, status: 'scheduled' },
  { id: '3', name: '$20 en Barba Premium', type: 'fixed', value: 20, target: 'Barba Premium', start: '10 Ene', end: '10 Feb 2025', uses: 8, maxUses: null, status: 'active' },
  { id: '4', name: 'Corte Gratis por Referido', type: 'fixed', value: 80, target: 'Corte Clásico', start: '1 Dic', end: '31 Dic 2024', uses: 25, maxUses: 30, status: 'expired' },
];

const STATUS_META: Record<string, { label: string; color: string }> = {
  active: { label: 'Activa', color: '#4CAF50' },
  scheduled: { label: 'Programada', color: '#FF9800' },
  expired: { label: 'Expirada', color: '#E53935' },
};

export default function AdminPromotionsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [promos, setPromos] = useState(INITIAL);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: hc.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
    addBtnText: { color: hc.black, fontWeight: '700', fontSize: 12 },
    card: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, marginHorizontal: 24, marginBottom: 10, padding: 14 },
    cardName: { fontWeight: '700', color: hc.textPrimary, fontSize: 14, marginBottom: 4 },
    cardTarget: { color: hc.textSecondary, fontSize: 12 },
    cardRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
    cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    metaText: { fontSize: 11, color: hc.textMuted },
    badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
    badgeText: { fontSize: 11, fontWeight: '600' },
    cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: hc.border },
    actions: { flexDirection: 'row', gap: 6 },
    actionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  }), [hc]);

  const remove = (id: string) => setPromos(p => p.filter(x => x.id !== id));

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={promos} keyExtractor={i => i.id} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
              <Text style={styles.title}>Promociones</Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AdminPromoForm', { onSave: (p: any) => setPromos(prev => [...prev, p]) })}>
              <Ionicons name="add" size={16} color={hc.black} /><Text style={styles.addBtnText}>Nueva</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const meta = STATUS_META[item.status];
          return (
            <View style={styles.card}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={styles.cardName} maxFontSizeMultiplier={1.3}>{item.name}</Text>
                <View style={[styles.badge, { backgroundColor: meta.color + '1A' }]}><Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text></View>
              </View>
              <Text style={styles.cardTarget}>Aplica a: {item.target}</Text>
              <View style={styles.cardRow}>
                <View style={styles.cardMeta}><Ionicons name="pricetag-outline" size={12} color={hc.textMuted} /><Text style={styles.metaText}>{item.type === 'percentage' ? `${item.value}% OFF` : `$${item.value} OFF`}</Text></View>
                <View style={styles.cardMeta}><Ionicons name="calendar-outline" size={12} color={hc.textMuted} /><Text style={styles.metaText}>{item.start} - {item.end}</Text></View>
              </View>
              <View style={styles.cardBottom}>
                <Text style={styles.metaText}>Usos: {item.uses}{item.maxUses ? ` / ${item.maxUses}` : ' / Ilimitado'}</Text>
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AdminPromoForm', { promo: item, onSave: (p: any) => setPromos(prev => prev.map(x => x.id === p.id ? p : x)) })}>
                    <Ionicons name="pencil-outline" size={15} color={hc.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert('Eliminar', '¿Eliminar esta promo?', [{ text: 'No' }, { text: 'Sí', onPress: () => remove(item.id) }])}>
                    <Ionicons name="trash-outline" size={15} color={hc.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

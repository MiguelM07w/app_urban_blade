import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL = [
  { id: '1', name: 'Barbería Avanzada CDMX',     issuer: 'Academia MX',           barbers: ['Miguel Ángel', 'Luis Moreno'], date: '2023' },
  { id: '2', name: 'Colorimetría Profesional',    issuer: 'Color Academy',         barbers: ['Miguel Ángel'], date: '2024' },
  { id: '3', name: 'Afeitado Clásico Europeo',    issuer: 'Barber School Intl.',   barbers: ['Carlos Ruiz'], date: '2023' },
  { id: '4', name: 'Diseño de Cejas',             issuer: 'Estética Profesional',  barbers: ['Miguel Ángel', 'Andrés López'], date: '2024' },
  { id: '5', name: 'Tendencias 2025',             issuer: 'Barber Summit MX',     barbers: ['Andrés López', 'Luis Moreno', 'Miguel Ángel'], date: '2025' },
];

export default function AdminCertificationsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [certs, setCerts] = useState(INITIAL);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: hc.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
    addBtnText: { color: hc.black, fontWeight: '700', fontSize: 12 },
    card: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, marginHorizontal: 24, marginBottom: 10, padding: 14 },
    cardName: { fontWeight: '700', color: hc.textPrimary, fontSize: 14 },
    cardIssuer: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
    barbers: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
    barberBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: hc.primary + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
    barberBadgeText: { fontSize: 11, fontWeight: '600', color: hc.primary },
    cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: hc.border },
    dateText: { fontSize: 12, color: hc.textMuted },
    actions: { flexDirection: 'row', gap: 6 },
    actionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  }), [hc]);

  const remove = (id: string) => setCerts(p => p.filter(c => c.id !== id));

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={certs} keyExtractor={i => i.id} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
              <Text style={styles.title}>Certificaciones</Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AdminCertForm', { onSave: (c: any) => setCerts(p => [...p, c]) })}>
              <Ionicons name="add" size={16} color={hc.black} /><Text style={styles.addBtnText}>Nueva</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardName} maxFontSizeMultiplier={1.3}>{item.name}</Text>
            <Text style={styles.cardIssuer}>Otorgada por: {item.issuer}</Text>
            <View style={styles.barbers}>
              {item.barbers.map(b => (
                <View key={b} style={styles.barberBadge}>
                  <Ionicons name="person-outline" size={11} color={hc.primary} />
                  <Text style={styles.barberBadgeText}>{b}</Text>
                </View>
              ))}
            </View>
            <View style={styles.cardBottom}>
              <Text style={styles.dateText}>{item.date}</Text>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AdminCertForm', { cert: item, onSave: (c: any) => setCerts(p => p.map(x => x.id === c.id ? c : x)) })}>
                  <Ionicons name="pencil-outline" size={15} color={hc.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert('Eliminar', '¿Eliminar certificación?', [{ text: 'No' }, { text: 'Sí', style: 'destructive', onPress: () => remove(item.id) }])}>
                  <Ionicons name="trash-outline" size={15} color={hc.error} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

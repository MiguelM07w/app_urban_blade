import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StatusBar, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const CLIENTS = [
  { id: '1', name: 'Juan Pérez',    phone: '55 1111 2222', email: 'juan@mail.com',   totalApts: 28, totalSpent: 2240, favBarber: 'Miguel Ángel', lastVisit: 'Hoy',        visits: 28 },
  { id: '2', name: 'Carlos Ruiz',   phone: '55 2222 3333', email: 'carlos@mail.com',  totalApts: 15, totalSpent: 1080, favBarber: 'Carlos Ruiz',  lastVisit: 'Hace 5 días', visits: 15 },
  { id: '3', name: 'Luis Torres',   phone: '55 3333 4444', email: 'luis@mail.com',    totalApts: 12, totalSpent: 960,  favBarber: 'Miguel Ángel', lastVisit: 'Hace 1 sem',  visits: 12 },
  { id: '4', name: 'Pedro López',   phone: '55 4444 5555', email: 'pedro@mail.com',   totalApts: 8,  totalSpent: 640,  favBarber: 'Luis Moreno',  lastVisit: 'Hace 2 sem',  visits: 8 },
  { id: '5', name: 'Andrés Díaz',   phone: '55 5555 6666', email: 'andres@mail.com',  totalApts: 22, totalSpent: 1760, favBarber: 'Miguel Ángel', lastVisit: 'Ayer',        visits: 22 },
  { id: '6', name: 'Mario García',  phone: '55 6666 7777', email: 'mario@mail.com',   totalApts: 5,  totalSpent: 350,  favBarber: 'Andrés López', lastVisit: 'Hace 1 mes',  visits: 5 },
];

export default function AdminClientsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [search, setSearch] = useState('');

  const filtered = CLIENTS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 12, gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    subtitle: { marginLeft: 'auto', color: hc.textMuted, fontSize: 12 },
    searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: hc.surface, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 14, marginHorizontal: 24, marginBottom: 16, gap: 8 },
    searchInput: { flex: 1, paddingVertical: 12, color: hc.textPrimary, fontSize: 14 },
    card: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, marginHorizontal: 24, marginBottom: 10, padding: 14 },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: hc.primary + '15', alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 16, fontWeight: '700', color: hc.primary },
    cardName: { fontWeight: '700', color: hc.textPrimary, fontSize: 14 },
    cardBarber: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
    cardStats: { flexDirection: 'row', gap: 16, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: hc.border },
    stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    statText: { fontSize: 12, color: hc.textSecondary },
    actions: { flexDirection: 'row', gap: 6, marginLeft: 'auto', alignSelf: 'center' },
    actionBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  }), [hc]);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={filtered} keyExtractor={i => i.id} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
              <Text style={styles.title}>Clientes</Text>
              <Text style={styles.subtitle}>{filtered.length} registros</Text>
            </View>
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={18} color={hc.textMuted} />
              <TextInput style={styles.searchInput} placeholder="Buscar cliente..." placeholderTextColor={hc.textMuted} value={search} onChangeText={setSearch} accessibilityLabel="Buscar cliente" />
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{item.name.charAt(0)}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName} maxFontSizeMultiplier={1.3}>{item.name}</Text>
                <Text style={styles.cardBarber}>Barbero: {item.favBarber} · Última: {item.lastVisit}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.actionBtn} accessibilityLabel={`Llamar a ${item.name}`}><Ionicons name="call-outline" size={16} color={hc.primary} /></TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} accessibilityLabel={`Email a ${item.name}`}><Ionicons name="mail-outline" size={16} color={hc.primary} /></TouchableOpacity>
              </View>
            </View>
            <View style={styles.cardStats}>
              <View style={styles.stat}><Ionicons name="calendar-outline" size={13} color={hc.textMuted} /><Text style={styles.statText}>{item.totalApts} citas</Text></View>
              <View style={styles.stat}><Ionicons name="cash-outline" size={13} color={hc.textMuted} /><Text style={styles.statText}>${item.totalSpent} gastados</Text></View>
              <View style={styles.stat}><Ionicons name="call-outline" size={13} color={hc.textMuted} /><Text style={styles.statText}>{item.phone}</Text></View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

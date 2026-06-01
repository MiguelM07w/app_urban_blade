import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL = [
  { id: '1', name: 'Miguel Ángel', specialty: 'Fades & Diseños',  phone: '55 1234 5678', email: 'miguel@urban.com', status: 'active', rating: 4.9, monthlyApts: 45 },
  { id: '2', name: 'Carlos Ruiz',  specialty: 'Barba & Afeitado', phone: '55 2345 6789', email: 'carlos@urban.com', status: 'active', rating: 4.8, monthlyApts: 32 },
  { id: '3', name: 'Luis Moreno',  specialty: 'Cortes Modernos',  phone: '55 3456 7890', email: 'luis@urban.com',   status: 'active', rating: 4.6, monthlyApts: 28 },
  { id: '4', name: 'Andrés López', specialty: 'Estilos Clásicos', phone: '55 4567 8901', email: 'andres@urban.com', status: 'inactive', rating: 4.7, monthlyApts: 0 },
];

export default function AdminBarbersScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [barbers, setBarbers] = useState(INITIAL);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: hc.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
    addBtnText: { color: hc.black, fontWeight: '700', fontSize: 12 },
    card: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, marginHorizontal: 24, marginBottom: 10, padding: 14 },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 48, height: 48, borderRadius: 14, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    cardName: { fontWeight: '700', color: hc.textPrimary, fontSize: 15 },
    cardSpec: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
    statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
    statusText: { fontSize: 11, fontWeight: '600' },
    cardStats: { flexDirection: 'row', gap: 16, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: hc.border },
    statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    statText: { fontSize: 12, color: hc.textSecondary },
    actions: { flexDirection: 'row', gap: 6, marginLeft: 'auto', alignSelf: 'center' },
    actionBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  }), [hc]);

  const remove = (id: string, name: string) => {
    Alert.alert('Eliminar', `¿Eliminar a ${name}?`, [
      { text: 'No', style: 'cancel' },
      { text: 'Sí, eliminar', style: 'destructive', onPress: () => setBarbers(p => p.filter(b => b.id !== id)) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={barbers}
        keyExtractor={i => i.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver">
                <Ionicons name="arrow-back" size={20} color={hc.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.title}>Barberos</Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AdminBarberForm', { onSave: (b: any) => setBarbers(p => [...p, b]) })} activeOpacity={0.8}>
              <Ionicons name="add" size={16} color={hc.black} /><Text style={styles.addBtnText}>Nuevo</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}><MaterialCommunityIcons name="account-circle" size={28} color={hc.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName} maxFontSizeMultiplier={1.3}>{item.name}</Text>
                <Text style={styles.cardSpec}>{item.specialty}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                  <View style={[styles.statusDot, { backgroundColor: item.status === 'active' ? '#4CAF50' : '#E53935' }]} />
                  <Text style={[styles.statusText, { color: item.status === 'active' ? '#4CAF50' : '#E53935' }]}>
                    {item.status === 'active' ? 'Activo' : 'Inactivo'}
                  </Text>
                </View>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AdminBarberForm', { barber: item, onSave: (b: any) => setBarbers(p => p.map(x => x.id === b.id ? b : x)) })} accessibilityLabel={`Editar ${item.name}`}>
                  <Ionicons name="pencil-outline" size={16} color={hc.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => remove(item.id, item.name)} accessibilityLabel={`Eliminar ${item.name}`}>
                  <Ionicons name="trash-outline" size={16} color={hc.error} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.cardStats}>
              <View style={styles.statItem}><Ionicons name="star" size={13} color="#E8C547" /><Text style={styles.statText}>{item.rating}</Text></View>
              <View style={styles.statItem}><Ionicons name="calendar-outline" size={13} color={hc.textMuted} /><Text style={styles.statText}>{item.monthlyApts}/mes</Text></View>
              <View style={styles.statItem}><Ionicons name="call-outline" size={13} color={hc.textMuted} /><Text style={styles.statText}>{item.phone}</Text></View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

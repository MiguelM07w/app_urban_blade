import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL = [
  { id: '1', name: 'Corte Clásico',   price: 80,  duration: '30 min', category: 'Popular', status: 'active',   icon: 'cut-outline',        accent: '#E8C547' },
  { id: '2', name: 'Barba Premium',   price: 60,  duration: '20 min', category: '',         status: 'active',   icon: 'man-outline',        accent: '#5CE1E6' },
  { id: '3', name: 'Fade & Blend',    price: 120, duration: '45 min', category: 'Nuevo',    status: 'active',   icon: 'color-wand-outline', accent: '#FF7A5C' },
  { id: '4', name: 'Afeitado Ritual', price: 90,  duration: '40 min', category: '',         status: 'active',   icon: 'sparkles-outline',   accent: '#A78BFA' },
  { id: '5', name: 'Cejas & Perfilado', price: 30, duration: '10 min', category: '',        status: 'inactive', icon: 'eye-outline',        accent: '#4CAF50' },
];

export default function AdminServicesScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [services, setServices] = useState(INITIAL);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: hc.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
    addBtnText: { color: hc.black, fontWeight: '700', fontSize: 12 },
    card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, marginHorizontal: 24, marginBottom: 10, padding: 14 },
    cardIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    cardName: { fontWeight: '700', color: hc.textPrimary, fontSize: 14 },
    cardSub: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
    tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, alignSelf: 'flex-start', marginTop: 4 },
    tagText: { fontSize: 10, fontWeight: '700' },
    price: { fontWeight: '800', color: hc.primary, fontSize: 16, marginLeft: 'auto' },
    actions: { flexDirection: 'row', gap: 4 },
    actionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    inactiveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#E53935', position: 'absolute', top: -2, right: -2 },
  }), [hc]);

  const remove = (id: string, name: string) => {
    Alert.alert('Eliminar', `¿Eliminar servicio "${name}"?`, [
      { text: 'No', style: 'cancel' },
      { text: 'Sí', style: 'destructive', onPress: () => setServices(p => p.filter(s => s.id !== id)) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={services} keyExtractor={i => i.id} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
              <Text style={styles.title}>Servicios</Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AdminServiceForm', { onSave: (s: any) => setServices(p => [...p, s]) })}>
              <Ionicons name="add" size={16} color={hc.black} /><Text style={styles.addBtnText}>Nuevo</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, item.status === 'inactive' && { opacity: 0.6 }]}>
            <View style={[styles.cardIcon, { backgroundColor: item.accent + '18' }]}>
              <Ionicons name={item.icon as any} size={20} color={item.accent} />
              {item.status === 'inactive' && <View style={styles.inactiveDot} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardName} maxFontSizeMultiplier={1.3}>{item.name}</Text>
              <Text style={styles.cardSub}>{item.duration} · {item.status === 'active' ? 'Activo' : 'Inactivo'}</Text>
              {item.category ? <View style={[styles.tag, { backgroundColor: item.accent + '25' }]}><Text style={[styles.tagText, { color: item.accent }]}>{item.category}</Text></View> : null}
            </View>
            <Text style={styles.price}>${item.price}</Text>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AdminServiceForm', { service: item, onSave: (s: any) => setServices(p => p.map(x => x.id === s.id ? s : x)) })} accessibilityLabel={`Editar ${item.name}`}>
                <Ionicons name="pencil-outline" size={15} color={hc.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => remove(item.id, item.name)} accessibilityLabel={`Eliminar ${item.name}`}>
                <Ionicons name="trash-outline" size={15} color={hc.error} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

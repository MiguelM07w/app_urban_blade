import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL = [
  { id: 'p1', name: 'Cera para Cabello',   price: 180, category: 'Cabello',    stock: 24, status: 'active',   icon: 'color-wand-outline', accent: '#E8C547' },
  { id: 'p2', name: 'Bálsamo para Barba',  price: 150, category: 'Barba',      stock: 3,  status: 'active',   icon: 'man-outline',        accent: '#5CE1E6', lowStock: true },
  { id: 'p3', name: 'Aceite de Barba',     price: 200, category: 'Barba',      stock: 18, status: 'active',   icon: 'water-outline',      accent: '#FF7A5C' },
  { id: 'p4', name: 'Peine de Madera',     price: 90,  category: 'Accesorios', stock: 45, status: 'active',   icon: 'brush-outline',      accent: '#A78BFA' },
  { id: 'p5', name: 'Aftershave Balm',     price: 160, category: 'Cuidado',    stock: 0,  status: 'inactive', icon: 'sparkles-outline',   accent: '#4CAF50' },
  { id: 'p6', name: 'Kit de Cuidado',      price: 450, category: 'Kits',       stock: 12, status: 'active',   icon: 'gift-outline',       accent: '#FF9800', tag: 'Oferta' },
];

export default function AdminProductsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [products, setProducts] = useState(INITIAL);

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
    cardIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    cardName: { fontWeight: '700', color: hc.textPrimary, fontSize: 14 },
    cardCat: { color: hc.textSecondary, fontSize: 11, marginTop: 2 },
    tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, alignSelf: 'flex-start', marginTop: 4 },
    cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: hc.border },
    price: { fontWeight: '800', color: hc.primary, fontSize: 16 },
    stockRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    stockText: { fontSize: 12, color: hc.textSecondary },
    lowStockBadge: { backgroundColor: '#FF980018', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 4 },
    lowStockText: { fontSize: 11, fontWeight: '600', color: '#FF9800' },
    actions: { flexDirection: 'row', gap: 4 },
    actionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  }), [hc]);

  const remove = (id: string, name: string) => {
    Alert.alert('Eliminar', `¿Eliminar "${name}"?`, [
      { text: 'No', style: 'cancel' },
      { text: 'Sí', style: 'destructive', onPress: () => setProducts(p => p.filter(x => x.id !== id)) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={products} keyExtractor={i => i.id} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
              <Text style={styles.title}>Productos</Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AdminProductForm', { onSave: (p: any) => setProducts(prev => [...prev, p]) })}>
              <Ionicons name="add" size={16} color={hc.black} /><Text style={styles.addBtnText}>Nuevo</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={[styles.cardIcon, { backgroundColor: item.accent + '18' }]}><Ionicons name={item.icon as any} size={20} color={item.accent} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName} maxFontSizeMultiplier={1.3}>{item.name}</Text>
                <Text style={styles.cardCat}>{item.category} · {item.status === 'active' ? 'Activo' : 'Inactivo'}</Text>
                {item.tag && <View style={[styles.tag, { backgroundColor: item.accent + '25' }]}><Text style={{ color: item.accent, fontSize: 10, fontWeight: '700' }}>{item.tag}</Text></View>}
              </View>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AdminProductForm', { product: item, onSave: (p: any) => setProducts(prev => prev.map(x => x.id === p.id ? p : x)) })}>
                  <Ionicons name="pencil-outline" size={15} color={hc.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => remove(item.id, item.name)}>
                  <Ionicons name="trash-outline" size={15} color={hc.error} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.cardBottom}>
              <Text style={styles.price}>${item.price}</Text>
              {item.lowStock ? (
                <View style={styles.lowStockBadge}><Ionicons name="warning-outline" size={12} color="#FF9800" /><Text style={styles.lowStockText}>Stock bajo: {item.stock}</Text></View>
              ) : (
                <View style={styles.stockRow}><Ionicons name="cube-outline" size={14} color={hc.textMuted} /><Text style={styles.stockText}>Stock: {item.stock}</Text></View>
              )}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

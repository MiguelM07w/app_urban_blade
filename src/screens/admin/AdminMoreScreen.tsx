import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';

const MENU = [
  { key: 'AdminBarbers',       icon: 'people-outline',             label: 'Barberos / Empleados',   desc: 'Gestionar equipo de trabajo',     color: '#A78BFA' },
  { key: 'AdminServices',      icon: 'cut-outline',                label: 'Servicios',              desc: 'CRUD de servicios',              color: '#5CE1E6' },
  { key: 'AdminProducts',      icon: 'bag-outline',                label: 'Productos de Tienda',    desc: 'Inventario y precios',           color: '#FF7A5C' },
  { key: 'AdminClients',       icon: 'person-outline',             label: 'Clientes',               desc: 'Base de datos de clientes',      color: '#E8C547' },
  { key: 'AdminReports',       icon: 'bar-chart-outline',          label: 'Reportes Financieros',   desc: 'Ingresos y estadísticas',        color: '#4CAF50' },
  { key: 'AdminPromotions',    icon: 'pricetag-outline',           label: 'Promociones',            desc: 'Descuentos y ofertas',           color: '#FF9800' },
  { key: 'AdminReviews',       icon: 'star-outline',               label: 'Reseñas',                desc: 'Moderar calificaciones',         color: '#E8C547' },
  { key: 'AdminCertifications',icon: 'school-outline',             label: 'Certificaciones',        desc: 'Credenciales del equipo',        color: '#2196F3' },
  { key: 'AdminSchedule',      icon: 'calendar-number-outline',    label: 'Horarios Globales',      desc: 'Horarios y bloqueos',            color: '#9C27B0' },
  { key: 'AdminNotifs',        icon: 'paper-plane-outline',        label: 'Enviar Notificación',    desc: 'Notificaciones push a clientes', color: '#FF5722' },
  { key: 'AdminSettings',      icon: 'settings-outline',           label: 'Configuración',          desc: 'Datos del negocio',              color: '#607D8B' },
];

export default function AdminMoreScreen({ navigation }: any) {
  const { logout } = useAuth();
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    logoutBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 14, marginHorizontal: 24, marginBottom: 8 },
    cardIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    cardLabel: { fontWeight: '700', color: hc.textPrimary, fontSize: 14 },
    cardDesc: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
  }), [hc]);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={MENU}
        keyExtractor={i => i.key}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Gestión</Text>
            <TouchableOpacity style={styles.logoutBtn} onPress={logout} accessibilityLabel="Cerrar sesión">
              <Ionicons name="log-out-outline" size={20} color={hc.error} />
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate(item.key)} activeOpacity={0.8}
            accessibilityRole="button" accessibilityLabel={item.label} accessibilityHint={item.desc}>
            <View style={[styles.cardIcon, { backgroundColor: item.color + '18' }]}>
              <Ionicons name={item.icon as any} size={20} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardLabel} maxFontSizeMultiplier={1.3}>{item.label}</Text>
              <Text style={styles.cardDesc} maxFontSizeMultiplier={1.3}>{item.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={hc.textMuted} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

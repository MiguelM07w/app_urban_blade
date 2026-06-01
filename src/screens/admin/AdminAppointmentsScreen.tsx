import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, Alert, ScrollView, Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';
import { createAdminAptStyles } from './css/AdminAppointmentsScreen.styles';

function useResponsive() {
  const { width } = require('react-native').useWindowDimensions();
  const isTablet = width >= 768;
  const scale = (s: number) => isTablet ? s * 1.15 : s;
  return { isTablet, scale };
}

const APPOINTMENTS = [
  { id: '1', client: 'Juan Pérez',    barber: 'Miguel Ángel', service: 'Corte Clásico',   date: '2025-01-27', time: '10:00', status: 'confirmed' },
  { id: '2', client: 'Carlos Ruiz',   barber: 'Luis Moreno',  service: 'Fade & Blend',    date: '2025-01-27', time: '12:30', status: 'pending' },
  { id: '3', client: 'Andrés Díaz',   barber: 'Miguel Ángel', service: 'Barba Premium',   date: '2025-01-27', time: '15:00', status: 'confirmed' },
  { id: '4', client: 'Pedro López',   barber: 'Carlos Ruiz',  service: 'Afeitado Ritual',  date: '2025-01-28', time: '11:00', status: 'pending' },
  { id: '5', client: 'Mario García',  barber: 'Luis Moreno',  service: 'Corte Clásico',   date: '2025-01-20', time: '10:00', status: 'cancelled' },
];

const STATUS_MAP: Record<string, { label: string; color: string; icon: string }> = {
  confirmed: { label: 'Confirmada', color: '#4CAF50', icon: 'checkmark-circle' },
  pending:   { label: 'Pendiente',  color: '#FF9800', icon: 'time-outline' },
  cancelled: { label: 'Cancelada',  color: '#E53935', icon: 'close-circle' },
};

const FILTER_OPTIONS = [
  { key: 'Todas',      icon: 'apps-outline' },
  { key: 'Pendiente',  icon: 'time-outline' },
  { key: 'Confirmada', icon: 'checkmark-circle-outline' },
  { key: 'Cancelada',  icon: 'close-circle-outline' },
];

const SERVICE_ICONS: Record<string, string> = {
  'Corte Clásico': 'cut-outline', 'Barba Premium': 'man-outline',
  'Fade & Blend': 'color-wand-outline', 'Afeitado Ritual': 'sparkles-outline',
};

export default function AdminAppointmentsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { isTablet, scale } = useResponsive();
  const { hc } = useAccessible();

  const styles = useMemo(() => createAdminAptStyles({
    background: hc.background, surface: hc.surface, surfaceAlt: hc.surfaceAlt,
    border: hc.border, textPrimary: hc.textPrimary, textSecondary: hc.textSecondary,
    textMuted: hc.textMuted, primary: hc.primary, black: hc.black, white: hc.white,
    error: hc.error, success: hc.success, warning: hc.warning,
  }), [hc]);

  const s = (b: number) => scale(b);
  const [filter, setFilter] = useState('Todas');

  const filtered = filter === 'Todas' ? APPOINTMENTS : APPOINTMENTS.filter(a => STATUS_MAP[a.status].label === filter);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }]}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.openDrawer?.()} accessibilityLabel="Menú">
                  <Ionicons name="menu-outline" size={22} color={hc.textPrimary} />
                </TouchableOpacity>
                <View>
                  <Text style={[styles.title, { fontSize: s(18) }]}>Citas</Text>
                  <Text style={[styles.subtitle, { fontSize: s(12) }]}>{APPOINTMENTS.length} citas totales</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.addBtn} activeOpacity={0.8}>
                <Ionicons name="add" size={16} color={hc.black} />
                <Text style={styles.addBtnText}>Nueva</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
              {FILTER_OPTIONS.map(f => {
                const isActive = filter === f.key;
                return (
                  <TouchableOpacity key={f.key}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() => setFilter(f.key)} activeOpacity={0.75}
                  >
                    <Ionicons name={f.icon as any} size={14} color={isActive ? hc.black : hc.textMuted} />
                    <Text style={[styles.chipText, { fontSize: s(13) }, isActive && styles.chipTextActive]}>{f.key}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        }
        renderItem={({ item }) => {
          const meta = STATUS_MAP[item.status];
          return (
            <View style={styles.aptCard}>
              <View style={[styles.aptAccent, { backgroundColor: meta.color }]} />
              <View style={styles.aptBody}>
                <View style={styles.aptIcon}>
                  <Ionicons name={(SERVICE_ICONS[item.service] ?? 'cut-outline') as any} size={20} color={hc.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.aptService, { fontSize: s(14) }]}>{item.service}</Text>
                  <Text style={[styles.aptDetails, { fontSize: s(12) }]}>Cliente: {item.client} · Barbero: {item.barber}</Text>
                  <Text style={[styles.aptDate, { fontSize: s(11) }]}>{item.date} · {item.time}</Text>
                </View>
                <View style={styles.aptRight}>
                  <View style={[styles.badge, { backgroundColor: meta.color + '1A' }]}>
                    <Ionicons name={meta.icon as any} size={12} color={meta.color} />
                    <Text style={[styles.badgeText, { fontSize: s(11), color: meta.color }]}>{meta.label}</Text>
                  </View>
                  <View style={styles.actions}>
                    <TouchableOpacity style={styles.actionBtn} accessibilityLabel="Editar">
                      <Ionicons name="pencil-outline" size={14} color={hc.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => Alert.alert('Eliminar', '¿Eliminar esta cita?', [{ text: 'No' }, { text: 'Sí', style: 'destructive' }])}
                      accessibilityLabel="Eliminar"
                    >
                      <Ionicons name="trash-outline" size={14} color={hc.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

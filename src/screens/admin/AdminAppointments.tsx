import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const STATUS_MAP: Record<string, { label: string; color: string; icon: string }> = {
  confirmed: { label: 'Confirmada', color: '#4CAF50', icon: 'checkmark-circle' },
  pending:   { label: 'Pendiente',  color: '#FF9800', icon: 'time-outline' },
  completed: { label: 'Completada', color: '#2196F3', icon: 'checkmark-done-circle' },
  cancelled: { label: 'Cancelada',  color: '#E53935', icon: 'close-circle' },
};

const INITIAL = [
  { id: '1', client: 'Juan Pérez',   service: 'Corte Clásico',   barber: 'Miguel Ángel', date: 'Hoy',     time: '10:00', status: 'confirmed' },
  { id: '2', client: 'Carlos Ruiz',  service: 'Fade & Blend',    barber: 'Miguel Ángel', date: 'Hoy',     time: '12:30', status: 'pending' },
  { id: '3', client: 'Luis Torres',  service: 'Barba Premium',   barber: 'Carlos Ruiz',  date: 'Hoy',     time: '15:00', status: 'pending' },
  { id: '4', client: 'Pedro López',  service: 'Corte Clásico',   barber: 'Luis Moreno',  date: 'Mañana',  time: '11:00', status: 'pending' },
  { id: '5', client: 'Andrés Díaz',  service: 'Afeitado Ritual', barber: 'Miguel Ángel', date: 'Jueves',  time: '14:00', status: 'confirmed' },
  { id: '6', client: 'Mario García', service: 'Fade & Blend',    barber: 'Andrés López', date: 'Viernes', time: '16:00', status: 'completed' },
];

const FILTERS = ['Todas', 'Hoy', 'Pendientes', 'Por barbero'];

const BARBERS = ['Todos', 'Miguel Ángel', 'Carlos Ruiz', 'Luis Moreno', 'Andrés López'];

export default function AdminAppointments() {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [appointments, setAppointments] = useState(INITIAL);
  const [filter, setFilter] = useState('Todas');
  const [barberFilter, setBarberFilter] = useState('Todos');

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { paddingHorizontal: 24, paddingBottom: 12 },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    subtitle: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
    filters: { flexDirection: 'row', paddingHorizontal: 24, paddingBottom: 12, gap: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: hc.surface, borderWidth: 1, borderColor: hc.border },
    chipActive: { backgroundColor: hc.primary, borderColor: hc.primary },
    chipText: { fontWeight: '600', color: hc.textSecondary, fontSize: 13 },
    chipTextActive: { color: hc.black },
    barberFilters: { flexDirection: 'row', paddingHorizontal: 24, paddingBottom: 16, gap: 8 },
    barberChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: hc.surfaceAlt, borderWidth: 1, borderColor: hc.border },
    barberChipActive: { backgroundColor: hc.primary + '25', borderColor: hc.primary },
    barberChipText: { fontSize: 12, color: hc.textMuted },
    barberChipTextActive: { color: hc.primary, fontWeight: '600' },
    card: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, marginHorizontal: 24, marginBottom: 10, overflow: 'hidden' },
    accentBar: { height: 3 },
    cardBody: { padding: 14 },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    cardIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    cardService: { fontWeight: '700', color: hc.textPrimary, fontSize: 14 },
    cardClient: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
    cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
    cardMetaText: { color: hc.textMuted, fontSize: 11 },
    badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, gap: 4, marginLeft: 'auto' },
    badgeText: { fontWeight: '600', fontSize: 11 },
    actionRow: { flexDirection: 'row', gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: hc.border },
    actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: 8 },
    actionBtnText: { fontWeight: '600', fontSize: 11 },
    empty: { alignItems: 'center', paddingTop: 60 },
    emptyText: { color: hc.textMuted, marginTop: 8 },
  }), [hc]);

  const filtered = appointments.filter(a => {
    if (filter === 'Hoy') return a.date === 'Hoy';
    if (filter === 'Pendientes') return a.status === 'pending';
    return true;
  }).filter(a => barberFilter === 'Todos' || a.barber === barberFilter);

  const changeStatus = (id: string, status: string, client: string) => {
    Alert.alert('Cambiar estado', `¿Marcar cita de ${client} como ${STATUS_MAP[status].label}?`, [
      { text: 'No', style: 'cancel' },
      { text: 'Sí', onPress: () => setAppointments(p => p.map(a => a.id === id ? { ...a, status } : a)) },
    ]);
  };

  const reassign = (id: string, client: string) => {
    const others = BARBERS.filter(b => b !== 'Todos');
    Alert.alert('Reasignar', `Selecciona barbero para ${client}`,
      [...others.map(b => ({ text: b, onPress: () => setAppointments(p => p.map(a => a.id === id ? { ...a, barber: b } : a)) })),
       { text: 'Cancelar', style: 'cancel' }]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 100 }}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <Text style={styles.title}>Citas Globales</Text>
              <Text style={styles.subtitle}>{filtered.length} citas</Text>
            </View>
            <View style={styles.filters}>
              {FILTERS.map(f => (
                <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipActive]}
                  onPress={() => setFilter(f)} activeOpacity={0.75}>
                  <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {filter === 'Por barbero' && (
              <View style={styles.barberFilters}>
                {BARBERS.map(b => (
                  <TouchableOpacity key={b} style={[styles.barberChip, barberFilter === b && styles.barberChipActive]}
                    onPress={() => setBarberFilter(b)} activeOpacity={0.75}>
                    <Text style={[styles.barberChipText, barberFilter === b && styles.barberChipTextActive]}>{b}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={40} color={hc.textMuted} />
            <Text style={styles.emptyText}>Sin citas con este filtro</Text>
          </View>
        }
        renderItem={({ item }) => {
          const meta = STATUS_MAP[item.status];
          return (
            <View style={styles.card} accessibilityLabel={`${item.service}, ${item.client}, ${item.barber}, ${meta.label}`}>
              <View style={[styles.accentBar, { backgroundColor: meta.color }]} />
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <View style={styles.cardIcon}><Ionicons name="cut-outline" size={18} color={hc.primary} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardService} maxFontSizeMultiplier={1.3}>{item.service}</Text>
                    <Text style={styles.cardClient}>{item.client}</Text>
                    <View style={styles.cardMeta}>
                      <Text style={styles.cardMetaText}>{item.date} · {item.time}</Text>
                      <Text style={styles.cardMetaText}>→ {item.barber}</Text>
                    </View>
                  </View>
                  <View style={[styles.badge, { backgroundColor: meta.color + '1A' }]}>
                    <Ionicons name={meta.icon as any} size={12} color={meta.color} />
                    <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
                  </View>
                </View>
                <View style={styles.actionRow}>
                  {item.status === 'pending' && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#4CAF5018' }]}
                      onPress={() => changeStatus(item.id, 'confirmed', item.client)}>
                      <Ionicons name="checkmark-circle-outline" size={14} color="#4CAF50" />
                      <Text style={[styles.actionBtnText, { color: '#4CAF50' }]}>Confirmar</Text>
                    </TouchableOpacity>
                  )}
                  {item.status === 'confirmed' && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#2196F318' }]}
                      onPress={() => changeStatus(item.id, 'completed', item.client)}>
                      <Ionicons name="checkmark-done-outline" size={14} color="#2196F3" />
                      <Text style={[styles.actionBtnText, { color: '#2196F3' }]}>Completar</Text>
                    </TouchableOpacity>
                  )}
                  {(item.status === 'pending' || item.status === 'confirmed') && (
                    <>
                      <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#E5393518' }]}
                        onPress={() => changeStatus(item.id, 'cancelled', item.client)}>
                        <Ionicons name="close-circle-outline" size={14} color="#E53935" />
                        <Text style={[styles.actionBtnText, { color: '#E53935' }]}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#A78BFA18' }]}
                        onPress={() => reassign(item.id, item.client)}>
                        <Ionicons name="swap-horizontal-outline" size={14} color="#A78BFA" />
                        <Text style={[styles.actionBtnText, { color: '#A78BFA' }]}>Reasignar</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

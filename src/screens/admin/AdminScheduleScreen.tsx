import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL_BLOCKS = [
  { id: '1', date: '25 Dic 2025', reason: 'Navidad', type: 'holiday' },
  { id: '2', date: '1 Ene 2026',  reason: 'Año Nuevo', type: 'holiday' },
  { id: '3', date: '15 Feb 2025', reason: 'Mantenimiento local', type: 'maintenance' },
];

export default function AdminScheduleScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, targets } = useAccessible();
  const [blocks, setBlocks] = useState(INITIAL_BLOCKS);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 16 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: hc.textPrimary, marginTop: 24, marginBottom: 12 },
    hoursCard: { backgroundColor: hc.surface, borderRadius: 16, borderWidth: 1, borderColor: hc.border, padding: 20, marginBottom: 8 },
    hoursTitle: { fontWeight: '700', color: hc.textPrimary, fontSize: 15, marginBottom: 12 },
    hoursRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: hc.border },
    hoursDay: { fontWeight: '600', color: hc.textPrimary, fontSize: 14 },
    hoursTime: { color: hc.textSecondary, fontSize: 14 },
    hoursClosed: { color: hc.error, fontSize: 14, fontStyle: 'italic' },
    blockCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 14, marginBottom: 8 },
    blockIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    blockDate: { fontWeight: '700', color: hc.textPrimary, fontSize: 14 },
    blockReason: { color: hc.textSecondary, fontSize: 12, marginTop: 2 },
    addBlockBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, borderWidth: 1.5, borderColor: hc.primary, borderStyle: 'dashed', marginTop: 8 },
    addBlockText: { color: hc.primary, fontWeight: '600', fontSize: 14 },
    saveBtn: { flexDirection: 'row', backgroundColor: hc.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24 },
    saveBtnText: { color: hc.black, fontWeight: '700', fontSize: 15 },
    removeBtn: { marginLeft: 'auto', width: 32, height: 32, borderRadius: 8, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  }), [hc]);

  const removeBlock = (id: string) => {
    Alert.alert('Eliminar', '¿Eliminar este bloqueo?', [
      { text: 'No', style: 'cancel' },
      { text: 'Sí', style: 'destructive', onPress: () => setBlocks(p => p.filter(b => b.id !== id)) },
    ]);
  };

  const addBlock = () => {
    const newBlock = { id: Date.now().toString(), date: 'Nueva fecha', reason: 'Nuevo bloqueo', type: 'other' };
    setBlocks(p => [...p, newBlock]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.title}>Horarios Globales</Text>
        </View>

        <Text style={styles.sectionTitle}>Horario del Negocio</Text>
        <View style={styles.hoursCard}>
          <Text style={styles.hoursTitle}>Horario Estándar</Text>
          {[
            ['Lunes - Viernes', '09:00 - 20:00'],
            ['Sábado', '10:00 - 16:00'],
            ['Domingo', 'Cerrado'],
          ].map(([day, time]) => (
            <View key={day} style={styles.hoursRow}>
              <Text style={styles.hoursDay}>{day}</Text>
              <Text style={time === 'Cerrado' ? styles.hoursClosed : styles.hoursTime}>{time}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Bloqueos Globales</Text>
        <Text style={{ color: hc.textSecondary, fontSize: 13, marginBottom: 12 }}>
          Estos bloqueos afectan a todos los barberos y al sistema de citas del cliente.
        </Text>

        {blocks.map(b => (
          <View key={b.id} style={styles.blockCard}>
            <View style={[styles.blockIcon, { backgroundColor: (b.type === 'holiday' ? '#E53935' : '#FF9800') + '18' }]}>
              <Ionicons name={b.type === 'holiday' ? 'sunny-outline' : 'construct-outline'} size={20}
                color={b.type === 'holiday' ? '#E53935' : '#FF9800'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.blockDate}>{b.date}</Text>
              <Text style={styles.blockReason}>{b.reason}</Text>
            </View>
            <TouchableOpacity style={styles.removeBtn} onPress={() => removeBlock(b.id)} accessibilityLabel={`Eliminar bloqueo ${b.reason}`}>
              <Ionicons name="trash-outline" size={16} color={hc.error} />
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity style={styles.addBlockBtn} onPress={addBlock} activeOpacity={0.75}>
          <Ionicons name="add-circle-outline" size={18} color={hc.primary} />
          <Text style={styles.addBlockText}>Agregar bloqueo global</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.saveBtn, { minHeight: targets.buttonHeight }]}
          onPress={() => Alert.alert('Guardado', 'Horarios globales actualizados')} activeOpacity={0.85}>
          <Ionicons name="checkmark-circle-outline" size={18} color={hc.black} />
          <Text style={styles.saveBtnText}>GUARDAR HORARIOS</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

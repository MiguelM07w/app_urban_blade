import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL = {
  name: 'Urban Blade Barbería', phone: '+52 55 1234 5678', email: 'info@urbanblade.com',
  address: 'Av. Reforma 123, Col. Centro, CDMX',
  weekdayHours: '09:00 - 20:00', saturdayHours: '10:00 - 16:00', sundayHours: 'Cerrado',
  cancellationPolicy: 'Cancelación gratuita hasta 2 horas antes de la cita',
  instagram: '@urbanblade_mx', facebook: 'Urban Blade Barbería',
};

export default function AdminSettingsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, targets } = useAccessible();
  const [form, setForm] = useState(INITIAL);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 20 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    sectionTitle: { fontSize: 15, fontWeight: '700', color: hc.textPrimary, marginTop: 24, marginBottom: 12 },
    label: { fontSize: 12, fontWeight: '600', color: hc.textSecondary, marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: hc.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 16, paddingVertical: 14, color: hc.textPrimary, fontSize: 14, minHeight: 48 },
    inputWithIcon: { flexDirection: 'row', alignItems: 'center', backgroundColor: hc.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 14, gap: 10, minHeight: 48 },
    inputInner: { flex: 1, paddingVertical: 14, color: hc.textPrimary, fontSize: 14 },
    hoursCard: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 16, gap: 10 },
    hoursRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    hoursDay: { fontWeight: '600', color: hc.textPrimary, fontSize: 14, width: 80 },
    saveBtn: { flexDirection: 'row', backgroundColor: hc.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32 },
    saveBtnText: { color: hc.black, fontWeight: '700', fontSize: 15 },
  }), [hc]);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.title}>Configuración</Text>
        </View>

        <Text style={styles.sectionTitle}>Datos del Negocio</Text>
        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={form.name} onChangeText={v => set('name', v)} />
        <Text style={styles.label}>Teléfono</Text>
        <View style={styles.inputWithIcon}>
          <Ionicons name="call-outline" size={16} color={hc.textMuted} />
          <TextInput style={styles.inputInner} value={form.phone} onChangeText={v => set('phone', v)} keyboardType="phone-pad" />
        </View>
        <Text style={styles.label}>Email</Text>
        <View style={styles.inputWithIcon}>
          <Ionicons name="mail-outline" size={16} color={hc.textMuted} />
          <TextInput style={styles.inputInner} value={form.email} onChangeText={v => set('email', v)} keyboardType="email-address" autoCapitalize="none" />
        </View>
        <Text style={styles.label}>Dirección</Text>
        <View style={styles.inputWithIcon}>
          <Ionicons name="location-outline" size={16} color={hc.textMuted} />
          <TextInput style={styles.inputInner} value={form.address} onChangeText={v => set('address', v)} />
        </View>

        <Text style={styles.sectionTitle}>Horarios</Text>
        <View style={styles.hoursCard}>
          <View style={styles.hoursRow}>
            <Text style={styles.hoursDay}>Lun - Vie</Text>
            <TextInput style={[styles.input, { flex: 1, minHeight: 40 }]} value={form.weekdayHours} onChangeText={v => set('weekdayHours', v)} />
          </View>
          <View style={styles.hoursRow}>
            <Text style={styles.hoursDay}>Sábado</Text>
            <TextInput style={[styles.input, { flex: 1, minHeight: 40 }]} value={form.saturdayHours} onChangeText={v => set('saturdayHours', v)} />
          </View>
          <View style={styles.hoursRow}>
            <Text style={styles.hoursDay}>Domingo</Text>
            <TextInput style={[styles.input, { flex: 1, minHeight: 40 }]} value={form.sundayHours} onChangeText={v => set('sundayHours', v)} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Política de Cancelación</Text>
        <TextInput style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]} value={form.cancellationPolicy} onChangeText={v => set('cancellationPolicy', v)} multiline numberOfLines={3} />

        <Text style={styles.sectionTitle}>Redes Sociales</Text>
        <Text style={styles.label}>Instagram</Text>
        <View style={styles.inputWithIcon}>
          <Ionicons name="logo-instagram" size={16} color={hc.textMuted} />
          <TextInput style={styles.inputInner} value={form.instagram} onChangeText={v => set('instagram', v)} autoCapitalize="none" />
        </View>
        <Text style={styles.label}>Facebook</Text>
        <View style={styles.inputWithIcon}>
          <Ionicons name="logo-facebook" size={16} color={hc.textMuted} />
          <TextInput style={styles.inputInner} value={form.facebook} onChangeText={v => set('facebook', v)} />
        </View>

        <TouchableOpacity style={[styles.saveBtn, { minHeight: targets.buttonHeight }]} onPress={() => Alert.alert('Guardado', 'Configuración actualizada')} activeOpacity={0.85}>
          <Ionicons name="checkmark-circle-outline" size={18} color={hc.black} />
          <Text style={styles.saveBtnText}>GUARDAR CONFIGURACIÓN</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

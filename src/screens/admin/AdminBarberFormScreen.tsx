import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Platform, Switch, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const EMPTY = { name: '', specialty: '', phone: '', email: '', bio: '', experience: '', status: true };

export default function AdminBarberFormScreen({ navigation, route }: any) {
  const editing = route?.params?.barber || null;
  const onSave = route?.params?.onSave;
  const insets = useSafeAreaInsets();
  const { hc, targets } = useAccessible();
  const [form, setForm] = useState(editing ? { ...editing, status: editing.status === 'active' } : EMPTY);

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 20 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    label: { fontSize: 12, fontWeight: '600', color: hc.textSecondary, marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: hc.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 16, paddingVertical: 14, color: hc.textPrimary, fontSize: 14, minHeight: 48 },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: hc.surface, borderRadius: 12, borderWidth: 1, borderColor: hc.border, padding: 14, marginTop: 12 },
    switchLabel: { fontWeight: '600', color: hc.textPrimary },
    saveBtn: { flexDirection: 'row', backgroundColor: hc.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24 },
    saveBtnText: { color: hc.black, fontWeight: '700', fontSize: 15 },
  }), [hc]);

  const save = () => {
    if (!form.name || !form.specialty) { Alert.alert('Error', 'Nombre y especialidad son requeridos'); return; }
    onSave?.({ ...form, id: editing?.id || Date.now().toString(), status: form.status ? 'active' : 'inactive', rating: editing?.rating || 0, monthlyApts: editing?.monthlyApts || 0 });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.title}>{editing ? 'Editar Barbero' : 'Nuevo Barbero'}</Text>
        </View>

        <Text style={styles.label}>Nombre *</Text>
        <TextInput style={styles.input} placeholder="Nombre completo" placeholderTextColor={hc.textMuted} value={form.name} onChangeText={v => set('name', v)} accessibilityLabel="Nombre del barbero" maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Especialidad *</Text>
        <TextInput style={styles.input} placeholder="Ej: Fades & Diseños" placeholderTextColor={hc.textMuted} value={form.specialty} onChangeText={v => set('specialty', v)} accessibilityLabel="Especialidad" maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Teléfono</Text>
        <TextInput style={styles.input} placeholder="55 1234 5678" placeholderTextColor={hc.textMuted} value={form.phone} onChangeText={v => set('phone', v)} keyboardType="phone-pad" accessibilityLabel="Teléfono" />

        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="correo@ejemplo.com" placeholderTextColor={hc.textMuted} value={form.email} onChangeText={v => set('email', v)} keyboardType="email-address" autoCapitalize="none" accessibilityLabel="Email" />

        <Text style={styles.label}>Experiencia</Text>
        <TextInput style={styles.input} placeholder="Ej: 5 años" placeholderTextColor={hc.textMuted} value={form.experience} onChangeText={v => set('experience', v)} accessibilityLabel="Experiencia" />

        <Text style={styles.label}>Biografía</Text>
        <TextInput style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]} placeholder="Descripción profesional..." placeholderTextColor={hc.textMuted} value={form.bio} onChangeText={v => set('bio', v)} multiline numberOfLines={3} accessibilityLabel="Biografía" maxFontSizeMultiplier={1.3} />

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Activo</Text>
          <Switch value={form.status} onValueChange={v => set('status', v)} trackColor={{ false: hc.border, true: hc.primary + '60' }} thumbColor={form.status ? hc.primary : hc.textMuted} />
        </View>

        <TouchableOpacity style={[styles.saveBtn, { minHeight: targets.buttonHeight }]} onPress={save} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel={editing ? 'Guardar cambios' : 'Crear barbero'}>
          <Ionicons name="checkmark-circle-outline" size={18} color={hc.black} />
          <Text style={styles.saveBtnText}>{editing ? 'GUARDAR CAMBIOS' : 'CREAR BARBERO'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const TYPES = [{ key: 'percentage', label: 'Porcentaje (%)' }, { key: 'fixed', label: 'Monto fijo ($)' }];
const EMPTY = { name: '', type: 'percentage', value: '', target: '', start: '', end: '', maxUses: '', status: 'active' };

export default function AdminPromoFormScreen({ navigation, route }: any) {
  const editing = route?.params?.promo || null;
  const onSave = route?.params?.onSave;
  const insets = useSafeAreaInsets();
  const { hc, targets } = useAccessible();
  const [form, setForm] = useState(editing || EMPTY);

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 20 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    label: { fontSize: 12, fontWeight: '600', color: hc.textSecondary, marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: hc.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 16, paddingVertical: 14, color: hc.textPrimary, fontSize: 14, minHeight: 48 },
    chips: { flexDirection: 'row', gap: 10 },
    chip: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: hc.surface, borderWidth: 1, borderColor: hc.border, alignItems: 'center' },
    chipActive: { backgroundColor: hc.primary + '20', borderColor: hc.primary },
    chipText: { fontWeight: '600', color: hc.textSecondary, fontSize: 13 },
    chipTextActive: { color: hc.primary },
    row: { flexDirection: 'row', gap: 12 },
    half: { flex: 1 },
    saveBtn: { flexDirection: 'row', backgroundColor: hc.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24 },
    saveBtnText: { color: hc.black, fontWeight: '700', fontSize: 15 },
  }), [hc]);

  const save = () => {
    if (!form.name || !form.value || !form.target) { Alert.alert('Error', 'Nombre, valor y objetivo son requeridos'); return; }
    onSave?.({ ...form, id: editing?.id || 'pr' + Date.now(), value: Number(form.value), uses: editing?.uses || 0, maxUses: form.maxUses ? Number(form.maxUses) : null });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.title}>{editing ? 'Editar Promoción' : 'Nueva Promoción'}</Text>
        </View>

        <Text style={styles.label}>Nombre de la promo *</Text>
        <TextInput style={styles.input} placeholder="Ej: Fade & Blend -20% OFF" placeholderTextColor={hc.textMuted} value={form.name} onChangeText={v => set('name', v)} maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Tipo de descuento</Text>
        <View style={styles.chips}>
          {TYPES.map(t => (
            <TouchableOpacity key={t.key} style={[styles.chip, form.type === t.key && styles.chipActive]} onPress={() => set('type', t.key)}>
              <Text style={[styles.chipText, form.type === t.key && styles.chipTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Valor *</Text>
            <TextInput style={styles.input} placeholder={form.type === 'percentage' ? '20' : '50'} placeholderTextColor={hc.textMuted} value={form.value} onChangeText={v => set('value', v)} keyboardType="numeric" />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Usos máximos</Text>
            <TextInput style={styles.input} placeholder="Ilimitado" placeholderTextColor={hc.textMuted} value={form.maxUses} onChangeText={v => set('maxUses', v)} keyboardType="numeric" />
          </View>
        </View>

        <Text style={styles.label}>Aplica a (servicio/producto) *</Text>
        <TextInput style={styles.input} placeholder="Ej: Fade & Blend" placeholderTextColor={hc.textMuted} value={form.target} onChangeText={v => set('target', v)} maxFontSizeMultiplier={1.3} />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Fecha inicio</Text>
            <TextInput style={styles.input} placeholder="20 Ene" placeholderTextColor={hc.textMuted} value={form.start} onChangeText={v => set('start', v)} />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Fecha fin</Text>
            <TextInput style={styles.input} placeholder="3 Feb 2025" placeholderTextColor={hc.textMuted} value={form.end} onChangeText={v => set('end', v)} />
          </View>
        </View>

        <TouchableOpacity style={[styles.saveBtn, { minHeight: targets.buttonHeight }]} onPress={save} activeOpacity={0.85}>
          <Ionicons name="checkmark-circle-outline" size={18} color={hc.black} />
          <Text style={styles.saveBtnText}>{editing ? 'GUARDAR CAMBIOS' : 'CREAR PROMOCIÓN'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Platform, Switch, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const ACCENTS = ['#E8C547','#5CE1E6','#FF7A5C','#A78BFA','#4CAF50','#FF9800','#2196F3'];
const EMPTY = { name: '', price: '', duration: '', category: '', description: '', status: true, accent: '#E8C547' };

export default function AdminServiceFormScreen({ navigation, route }: any) {
  const editing = route?.params?.service || null;
  const onSave = route?.params?.onSave;
  const insets = useSafeAreaInsets();
  const { hc, targets } = useAccessible();
  const [form, setForm] = useState(editing ? { ...editing, price: String(editing.price), status: editing.status === 'active' } : EMPTY);

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 20 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    label: { fontSize: 12, fontWeight: '600', color: hc.textSecondary, marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: hc.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 16, paddingVertical: 14, color: hc.textPrimary, fontSize: 14, minHeight: 48 },
    colorRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
    colorDot: { width: 36, height: 36, borderRadius: 18, borderWidth: 3, borderColor: 'transparent' },
    colorDotActive: { borderColor: hc.textPrimary },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: hc.surface, borderRadius: 12, borderWidth: 1, borderColor: hc.border, padding: 14, marginTop: 12 },
    saveBtn: { flexDirection: 'row', backgroundColor: hc.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24 },
    saveBtnText: { color: hc.black, fontWeight: '700', fontSize: 15 },
  }), [hc]);

  const save = () => {
    if (!form.name || !form.price) { Alert.alert('Error', 'Nombre y precio son requeridos'); return; }
    onSave?.({ ...form, id: editing?.id || Date.now().toString(), price: Number(form.price), status: form.status ? 'active' : 'inactive', icon: editing?.icon || 'cut-outline' });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.title}>{editing ? 'Editar Servicio' : 'Nuevo Servicio'}</Text>
        </View>

        <Text style={styles.label}>Nombre *</Text>
        <TextInput style={styles.input} placeholder="Ej: Corte Clásico" placeholderTextColor={hc.textMuted} value={form.name} onChangeText={v => set('name', v)} accessibilityLabel="Nombre del servicio" maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Precio *</Text>
        <TextInput style={styles.input} placeholder="80" placeholderTextColor={hc.textMuted} value={form.price} onChangeText={v => set('price', v)} keyboardType="numeric" accessibilityLabel="Precio" />

        <Text style={styles.label}>Duración</Text>
        <TextInput style={styles.input} placeholder="30 min" placeholderTextColor={hc.textMuted} value={form.duration} onChangeText={v => set('duration', v)} accessibilityLabel="Duración" />

        <Text style={styles.label}>Categoría</Text>
        <TextInput style={styles.input} placeholder="Popular, Nuevo, Combo..." placeholderTextColor={hc.textMuted} value={form.category} onChangeText={v => set('category', v)} accessibilityLabel="Categoría" />

        <Text style={styles.label}>Descripción</Text>
        <TextInput style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]} placeholder="Descripción del servicio..." placeholderTextColor={hc.textMuted} value={form.description} onChangeText={v => set('description', v)} multiline numberOfLines={3} accessibilityLabel="Descripción" maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Color</Text>
        <View style={styles.colorRow}>
          {ACCENTS.map(c => (
            <TouchableOpacity key={c} style={[styles.colorDot, { backgroundColor: c }, form.accent === c && styles.colorDotActive]}
              onPress={() => set('accent', c)} accessibilityLabel={`Color ${c}`} />
          ))}
        </View>

        <View style={styles.switchRow}>
          <Text style={{ fontWeight: '600', color: hc.textPrimary }}>Activo</Text>
          <Switch value={form.status} onValueChange={v => set('status', v)} trackColor={{ false: hc.border, true: hc.primary + '60' }} thumbColor={form.status ? hc.primary : hc.textMuted} />
        </View>

        <TouchableOpacity style={[styles.saveBtn, { minHeight: targets.buttonHeight }]} onPress={save} activeOpacity={0.85}>
          <Ionicons name="checkmark-circle-outline" size={18} color={hc.black} />
          <Text style={styles.saveBtnText}>{editing ? 'GUARDAR CAMBIOS' : 'CREAR SERVICIO'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

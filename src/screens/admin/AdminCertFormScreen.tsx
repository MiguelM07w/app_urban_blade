import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const ALL_BARBERS = ['Miguel Ángel', 'Carlos Ruiz', 'Luis Moreno', 'Andrés López'];
const EMPTY = { name: '', issuer: '', date: '', barbers: [] as string[] };

export default function AdminCertFormScreen({ navigation, route }: any) {
  const editing = route?.params?.cert || null;
  const onSave = route?.params?.onSave;
  const insets = useSafeAreaInsets();
  const { hc, targets } = useAccessible();
  const [form, setForm] = useState(editing || EMPTY);

  const toggleBarber = (name: string) => {
    setForm(p => ({
      ...p,
      barbers: p.barbers.includes(name) ? p.barbers.filter(b => b !== name) : [...p.barbers, name],
    }));
  };

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 20 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    label: { fontSize: 12, fontWeight: '600', color: hc.textSecondary, marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: hc.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 16, paddingVertical: 14, color: hc.textPrimary, fontSize: 14, minHeight: 48 },
    barberOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: hc.surface, borderRadius: 12, borderWidth: 1, borderColor: hc.border, padding: 14, marginBottom: 8 },
    barberOptionActive: { borderColor: hc.primary, backgroundColor: hc.primary + '10' },
    barberName: { fontWeight: '600', color: hc.textPrimary, fontSize: 14 },
    checkCircle: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: hc.border, alignItems: 'center', justifyContent: 'center' },
    checkCircleActive: { backgroundColor: hc.primary, borderColor: hc.primary },
    saveBtn: { flexDirection: 'row', backgroundColor: hc.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24 },
    saveBtnText: { color: hc.black, fontWeight: '700', fontSize: 15 },
  }), [hc]);

  const save = () => {
    if (!form.name || !form.issuer) { Alert.alert('Error', 'Nombre e institución son requeridos'); return; }
    onSave?.({ ...form, id: editing?.id || 'c' + Date.now() });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.title}>{editing ? 'Editar Certificación' : 'Nueva Certificación'}</Text>
        </View>

        <Text style={styles.label}>Nombre *</Text>
        <TextInput style={styles.input} placeholder="Ej: Barbería Avanzada" placeholderTextColor={hc.textMuted} value={form.name} onChangeText={v => setForm(p => ({ ...p, name: v }))} maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Institución que otorga *</Text>
        <TextInput style={styles.input} placeholder="Ej: Academia MX" placeholderTextColor={hc.textMuted} value={form.issuer} onChangeText={v => setForm(p => ({ ...p, issuer: v }))} maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Año / Fecha</Text>
        <TextInput style={styles.input} placeholder="2024" placeholderTextColor={hc.textMuted} value={form.date} onChangeText={v => setForm(p => ({ ...p, date: v }))} />

        <Text style={styles.label}>Asignar a barberos</Text>
        {ALL_BARBERS.map(b => {
          const isActive = form.barbers.includes(b);
          return (
            <TouchableOpacity key={b} style={[styles.barberOption, isActive && styles.barberOptionActive]}
              onPress={() => toggleBarber(b)} activeOpacity={0.75}
              accessibilityRole="checkbox" accessibilityState={{ checked: isActive }} accessibilityLabel={b}>
              <Text style={styles.barberName}>{b}</Text>
              <View style={[styles.checkCircle, isActive && styles.checkCircleActive]}>
                {isActive && <Ionicons name="checkmark" size={16} color={hc.black} />}
              </View>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity style={[styles.saveBtn, { minHeight: targets.buttonHeight }]} onPress={save} activeOpacity={0.85}>
          <Ionicons name="checkmark-circle-outline" size={18} color={hc.black} />
          <Text style={styles.saveBtnText}>{editing ? 'GUARDAR CAMBIOS' : 'CREAR CERTIFICACIÓN'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

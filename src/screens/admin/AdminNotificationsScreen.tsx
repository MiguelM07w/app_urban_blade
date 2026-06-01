import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const RECIPIENTS = ['Todos los clientes', 'Clientes frecuentes', 'Clientes inactivos', 'Barberos'];
const TEMPLATES = [
  { title: 'Promoción nueva', body: '¡Nueva promo disponible! Visítanos y aprovecha el descuento.' },
  { title: 'Cambio de horario', body: 'Nuestro horario ha cambiado. Consulta los nuevos horarios en la app.' },
  { title: 'Recordatorio', body: '¿Ya agendaste tu cita de esta semana? ¡Te esperamos!' },
  { title: 'Felicitación', body: '¡Feliz cumpleaños! Disfruta de un 15% de descuento en tu próximo servicio.' },
];

export default function AdminNotificationsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc, targets } = useAccessible();
  const [recipient, setRecipient] = useState(RECIPIENTS[0]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    scroll: { paddingHorizontal: 24, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 20 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    titleText: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    label: { fontSize: 12, fontWeight: '600', color: hc.textSecondary, marginBottom: 6, marginTop: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: hc.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: hc.border, paddingHorizontal: 16, paddingVertical: 14, color: hc.textPrimary, fontSize: 14, minHeight: 48 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: hc.surface, borderWidth: 1, borderColor: hc.border },
    chipActive: { backgroundColor: hc.primary, borderColor: hc.primary },
    chipText: { fontWeight: '600', color: hc.textSecondary, fontSize: 13 },
    chipTextActive: { color: hc.black },
    templateCard: { backgroundColor: hc.surface, borderRadius: 12, borderWidth: 1, borderColor: hc.border, padding: 12, marginBottom: 8 },
    templateTitle: { fontWeight: '600', color: hc.textPrimary, fontSize: 13 },
    templateBody: { color: hc.textSecondary, fontSize: 12, marginTop: 4 },
    buttonRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
    sendBtn: { flex: 1, flexDirection: 'row', backgroundColor: hc.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8 },
    sendBtnText: { color: hc.black, fontWeight: '700', fontSize: 14 },
    scheduleBtn: { flex: 1, flexDirection: 'row', backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1.5, borderColor: hc.primary, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8 },
    scheduleBtnText: { color: hc.primary, fontWeight: '700', fontSize: 14 },
  }), [hc]);

  const send = () => {
    if (!title.trim() || !body.trim()) { Alert.alert('Error', 'Título y mensaje son requeridos'); return; }
    Alert.alert('Enviada', `Notificación enviada a: ${recipient}`, [{ text: 'OK', onPress: () => { setTitle(''); setBody(''); } }]);
  };

  const applyTemplate = (t: typeof TEMPLATES[0]) => { setTitle(t.title); setBody(t.body); };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
          <Text style={styles.titleText}>Enviar Notificación</Text>
        </View>

        <Text style={styles.label}>Destinatarios</Text>
        <View style={styles.chips}>
          {RECIPIENTS.map(r => (
            <TouchableOpacity key={r} style={[styles.chip, recipient === r && styles.chipActive]} onPress={() => setRecipient(r)} activeOpacity={0.75}>
              <Text style={[styles.chipText, recipient === r && styles.chipTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Título</Text>
        <TextInput style={styles.input} placeholder="Título de la notificación" placeholderTextColor={hc.textMuted} value={title} onChangeText={setTitle} accessibilityLabel="Título de la notificación" maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Mensaje</Text>
        <TextInput style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]} placeholder="Escribe el mensaje..." placeholderTextColor={hc.textMuted} value={body} onChangeText={setBody} multiline numberOfLines={4} accessibilityLabel="Mensaje de la notificación" maxFontSizeMultiplier={1.3} />

        <Text style={styles.label}>Plantillas rápidas</Text>
        {TEMPLATES.map((t, i) => (
          <TouchableOpacity key={i} style={styles.templateCard} onPress={() => applyTemplate(t)} activeOpacity={0.75}>
            <Text style={styles.templateTitle}>{t.title}</Text>
            <Text style={styles.templateBody}>{t.body}</Text>
          </TouchableOpacity>
        ))}

        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.sendBtn, { minHeight: targets.buttonHeight }]} onPress={send} activeOpacity={0.85}>
            <Ionicons name="paper-plane" size={16} color={hc.black} />
            <Text style={styles.sendBtnText}>ENVIAR AHORA</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.scheduleBtn, { minHeight: targets.buttonHeight }]} onPress={() => Alert.alert('Programada', 'Notificación programada')} activeOpacity={0.85}>
            <Ionicons name="calendar-outline" size={16} color={hc.primary} />
            <Text style={styles.scheduleBtnText}>PROGRAMAR</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

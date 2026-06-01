import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const NOTIFS = [
  { id: '1', type: 'new',     title: 'Nueva cita asignada',       body: 'Juan Pérez reservó Corte Clásico para mañana a las 10:00.', time: 'Hace 5 min',   icon: 'calendar', color: '#4CAF50', read: false },
  { id: '2', type: 'cancel',  title: 'Cita cancelada',            body: 'Pedro López canceló su cita de hoy a las 15:00.',           time: 'Hace 1 hora',  icon: 'close-circle', color: '#E53935', read: false },
  { id: '3', type: 'reminder',title: 'Recordatorio',              body: 'Cita en 30 minutos con Carlos Ruiz - Fade & Blend.',        time: 'Hace 2 horas', icon: 'alarm', color: '#FF9800', read: true },
  { id: '4', type: 'review',  title: 'Nueva reseña',              body: 'Andrés López te calificó con 5 estrellas.',                 time: 'Ayer',         icon: 'star', color: '#E8C547', read: true },
  { id: '5', type: 'schedule',title: 'Cambio de horario',         body: 'Tu horario del sábado fue actualizado a 10:00 - 16:00.',    time: 'Hace 2 días',  icon: 'time', color: '#A78BFA', read: true },
];

export default function BarberNotificationsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [notifs, setNotifs] = useState(NOTIFS);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16, gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700' as const, color: hc.textPrimary },
    badge: { marginLeft: 'auto', fontSize: 12, color: hc.textMuted },
    card: { flexDirection: 'row', gap: 12, backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 14, marginHorizontal: 24, marginBottom: 10 },
    cardUnread: { borderColor: hc.primary + '40' },
    iconWrap: { width: 42, height: 42, borderRadius: 14, alignItems: 'center' as const, justifyContent: 'center' as const },
    cardTitle: { fontSize: 14, fontWeight: '700' as const, color: hc.textPrimary },
    cardBody: { fontSize: 13, color: hc.textSecondary, marginTop: 4, lineHeight: 18 },
    cardTime: { fontSize: 11, color: hc.textMuted, marginTop: 4 },
    dot: { width: 8, height: 8, borderRadius: 4, position: 'absolute', top: 14, right: 14 },
  }), [hc]);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={notifs}
        keyExtractor={i => i.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver">
              <Ionicons name="arrow-back" size={20} color={hc.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Notificaciones</Text>
            <Text style={styles.badge}>{notifs.filter(n => !n.read).length} nuevas</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, !item.read && styles.cardUnread]}
            onPress={() => setNotifs(p => p.map(n => n.id === item.id ? { ...n, read: true } : n))}
            activeOpacity={0.8}
            accessibilityLabel={`${item.title}. ${item.body}. ${item.time}`}
          >
            <View style={[styles.iconWrap, { backgroundColor: item.color + '18' }]}>
              <Ionicons name={item.icon as any} size={22} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle} maxFontSizeMultiplier={1.3}>{item.title}</Text>
              <Text style={styles.cardBody} maxFontSizeMultiplier={1.3}>{item.body}</Text>
              <Text style={styles.cardTime}>{item.time}</Text>
            </View>
            {!item.read && <View style={[styles.dot, { backgroundColor: hc.primary }]} />}
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

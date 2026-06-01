import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const INITIAL = [
  { id: '1', client: 'Juan Pérez',   barber: 'Miguel Ángel', rating: 5, text: 'Excelente fade, muy limpio y profesional.', date: 'Hace 2h',  service: 'Fade & Blend', visible: true },
  { id: '2', client: 'Carlos Ruiz',  barber: 'Carlos Ruiz',  rating: 5, text: 'El mejor barbero de la zona. Puntual y detallista.', date: 'Hace 1 día', service: 'Corte Clásico', visible: true },
  { id: '3', client: 'Luis Torres',  barber: 'Carlos Ruiz',  rating: 4, text: 'Muy buen servicio, solo un poco de espera.', date: 'Hace 3 días', service: 'Barba Premium', visible: true },
  { id: '4', client: 'Pedro López',  barber: 'Miguel Ángel', rating: 5, text: 'Increíble experiencia con el afeitado ritual.', date: 'Hace 5 días', service: 'Afeitado Ritual', visible: true },
  { id: '5', client: 'Test User',    barber: 'Miguel Ángel', rating: 1, text: 'SPAM contenido ofensivo...', date: 'Hace 1 sem', service: 'Corte Clásico', visible: false },
];

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return <View style={{ flexDirection: 'row', gap: 2 }}>{[1,2,3,4,5].map(s => <Ionicons key={s} name={s <= rating ? 'star' : 'star-outline'} size={size} color="#E8C547" />)}</View>;
}

export default function AdminReviewsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const [reviews, setReviews] = useState(INITIAL);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 12, gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700', color: hc.textPrimary },
    summary: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 'auto' },
    summaryText: { color: hc.textMuted, fontSize: 12 },
    avgCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 16, marginHorizontal: 24, marginBottom: 16 },
    avgNum: { fontSize: 36, fontWeight: '800', color: hc.primary },
    avgLabel: { color: hc.textSecondary, fontSize: 12 },
    card: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, marginHorizontal: 24, marginBottom: 10, padding: 14 },
    cardHidden: { opacity: 0.5, borderStyle: 'dashed' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    clientName: { fontWeight: '700', color: hc.textPrimary, fontSize: 13 },
    reviewDate: { color: hc.textMuted, fontSize: 11 },
    barberText: { color: hc.primary, fontSize: 11, fontWeight: '600', marginBottom: 6 },
    reviewText: { color: hc.textSecondary, lineHeight: 18, marginBottom: 8, fontSize: 13 },
    cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    serviceTag: { fontSize: 11, color: hc.textMuted, backgroundColor: hc.surfaceAlt, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
    actions: { flexDirection: 'row', gap: 6 },
    actionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: hc.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  }), [hc]);

  const visibleCount = reviews.filter(r => r.visible).length;
  const avg = (reviews.filter(r => r.visible).reduce((s, r) => s + r.rating, 0) / visibleCount).toFixed(1);

  const toggleVisibility = (id: string) => {
    setReviews(p => p.map(r => r.id === id ? { ...r, visible: !r.visible } : r));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={reviews} keyExtractor={i => i.id} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver"><Ionicons name="arrow-back" size={20} color={hc.textPrimary} /></TouchableOpacity>
              <Text style={styles.title}>Reseñas</Text>
              <View style={styles.summary}><Text style={styles.summaryText}>{reviews.length} total</Text></View>
            </View>
            <View style={styles.avgCard}>
              <Text style={styles.avgNum}>{avg}</Text>
              <View>
                <Stars rating={Math.round(parseFloat(avg))} size={18} />
                <Text style={styles.avgLabel}>{visibleCount} reseñas visibles</Text>
              </View>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, !item.visible && styles.cardHidden]}>
            <View style={styles.cardHeader}>
              <Text style={styles.clientName}>{item.client}</Text>
              <Text style={styles.reviewDate}>{item.date}</Text>
            </View>
            <Text style={styles.barberText}>→ {item.barber}</Text>
            <Stars rating={item.rating} />
            <Text style={styles.reviewText} maxFontSizeMultiplier={1.3}>{item.text}</Text>
            <View style={styles.cardBottom}>
              <Text style={styles.serviceTag}>{item.service}</Text>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => toggleVisibility(item.id)}
                  accessibilityLabel={item.visible ? 'Ocultar reseña' : 'Mostrar reseña'}>
                  <Ionicons name={item.visible ? 'eye-outline' : 'eye-off-outline'} size={16} color={item.visible ? hc.primary : hc.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert('Eliminar', '¿Eliminar reseña?', [{ text: 'No' }, { text: 'Sí', style: 'destructive', onPress: () => setReviews(p => p.filter(r => r.id !== item.id)) }])}>
                  <Ionicons name="trash-outline" size={16} color={hc.error} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

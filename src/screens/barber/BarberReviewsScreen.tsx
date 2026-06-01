import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StatusBar, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';

const REVIEWS = [
  { id: '1', client: 'Juan Pérez',   rating: 5, text: 'Excelente fade, muy limpio y profesional. Siempre vuelvo.', date: '27 Ene 2025', service: 'Fade & Blend' },
  { id: '2', client: 'Carlos Ruiz',  rating: 5, text: 'El mejor barbero de la zona. Puntual y con gran atención al detalle.', date: '25 Ene 2025', service: 'Corte Clásico' },
  { id: '3', client: 'Luis Torres',  rating: 4, text: 'Muy buen servicio, solo un poco de espera pero el resultado vale la pena.', date: '22 Ene 2025', service: 'Barba Premium' },
  { id: '4', client: 'Pedro López',  rating: 5, text: 'Increíble experiencia con el afeitado ritual. Muy relajante.', date: '20 Ene 2025', service: 'Afeitado Ritual' },
  { id: '5', client: 'Andrés Díaz',  rating: 4, text: 'Buen corte, ambiente agradable. Recomendado.', date: '18 Ene 2025', service: 'Corte Clásico' },
  { id: '6', client: 'Mario García', rating: 5, text: 'Siempre salgo contento. Las mejores manos para fades.', date: '15 Ene 2025', service: 'Fade & Blend' },
];

function RatingStars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1,2,3,4,5].map(s => (
        <Ionicons key={s} name={s <= rating ? 'star' : 'star-outline'} size={size} color="#E8C547" />
      ))}
    </View>
  );
}

export default function BarberReviewsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { hc } = useAccessible();
  const avg = (REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length).toFixed(1);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: hc.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16, gap: 12 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: hc.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: hc.border },
    title: { fontSize: 20, fontWeight: '700' as const, color: hc.textPrimary },
    summary: { alignItems: 'center', paddingVertical: 20, paddingHorizontal: 24 },
    avgNum: { fontSize: 48, fontWeight: '800' as const, color: hc.primary },
    avgLabel: { color: hc.textSecondary, marginTop: 4 },
    distRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 24, marginBottom: 4 },
    distLabel: { width: 20, textAlign: 'right', color: hc.textMuted, fontSize: 12 },
    distBar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: hc.surfaceAlt, overflow: 'hidden' },
    distBarFill: { height: '100%', borderRadius: 3, backgroundColor: '#E8C547' },
    distCount: { width: 24, color: hc.textMuted, fontSize: 12 },
    divider: { height: 1, backgroundColor: hc.border, marginVertical: 16, marginHorizontal: 24 },
    card: { backgroundColor: hc.surface, borderRadius: 14, borderWidth: 1, borderColor: hc.border, padding: 16, marginHorizontal: 24, marginBottom: 10 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    clientName: { fontWeight: '700' as const, color: hc.textPrimary },
    reviewDate: { color: hc.textMuted, fontSize: 11 },
    reviewText: { color: hc.textSecondary, lineHeight: 20, marginBottom: 8 },
    reviewService: { fontSize: 11, color: hc.primary, fontWeight: '600' as const },
  }), [hc]);

  const distribution = [5,4,3,2,1].map(r => ({
    stars: r,
    count: REVIEWS.filter(rv => rv.rating === r).length,
  }));
  const maxCount = Math.max(...distribution.map(d => d.count));

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={Platform.OS === 'android'} />
      <FlatList
        data={REVIEWS}
        keyExtractor={i => i.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Volver">
                <Ionicons name="arrow-back" size={20} color={hc.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.title}>Reseñas</Text>
            </View>

            <View style={styles.summary}>
              <Text style={styles.avgNum}>{avg}</Text>
              <RatingStars rating={Math.round(parseFloat(avg))} size={20} />
              <Text style={styles.avgLabel}>{REVIEWS.length} reseñas</Text>
            </View>

            {distribution.map(d => (
              <View key={d.stars} style={styles.distRow}>
                <Text style={styles.distLabel}>{d.stars}</Text>
                <View style={styles.distBar}>
                  <View style={[styles.distBarFill, { width: `${maxCount > 0 ? (d.count / maxCount) * 100 : 0}%` }]} />
                </View>
                <Text style={styles.distCount}>{d.count}</Text>
              </View>
            ))}

            <View style={styles.divider} />
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card} accessibilityLabel={`${item.client}, ${item.rating} estrellas. ${item.text}`}>
            <View style={styles.cardHeader}>
              <Text style={styles.clientName}>{item.client}</Text>
              <Text style={styles.reviewDate}>{item.date}</Text>
            </View>
            <RatingStars rating={item.rating} />
            <Text style={styles.reviewText} maxFontSizeMultiplier={1.3}>{item.text}</Text>
            <Text style={styles.reviewService}>{item.service}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

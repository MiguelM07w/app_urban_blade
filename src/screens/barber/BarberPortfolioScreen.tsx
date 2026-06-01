import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Platform,
  Alert,
  StyleSheet,
  Image,
  Modal,
  TextInput,
  ScrollView,
  useWindowDimensions,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import * as ImagePicker from 'expo-image-picker';
import { useAccessible } from '../../context/AccessibilityContext';

const GAP = 12;
const PADDING = 16;

const CATEGORIES = ['Todos', 'Fade', 'Diseño', 'Barba', 'Clásico'];

const CATEGORY_CONFIG: Record<string, { icon: string; accent: string }> = {
  Fade: { icon: 'color-wand-outline', accent: '#FF7A5C' },
  Diseño: { icon: 'brush-outline', accent: '#8B5CF6' },
  Barba: { icon: 'person-outline', accent: '#06B6D4' },
  Clásico: { icon: 'cut-outline', accent: '#EAB308' },
};

const INITIAL_WORKS = [
  {
    id: '1',
    title: 'Fade Moderno',
    category: 'Fade',
    date: '27 Ene',
    image: null,
  },
  {
    id: '2',
    title: 'Diseño Tribal',
    category: 'Diseño',
    date: '25 Ene',
    image: null,
  },
  {
    id: '3',
    title: 'Barba Completa',
    category: 'Barba',
    date: '22 Ene',
    image: null,
  },
  {
    id: '4',
    title: 'Corte Clásico',
    category: 'Clásico',
    date: '20 Ene',
    image: null,
  },
  {
    id: '5',
    title: 'Pompadour',
    category: 'Diseño',
    date: '18 Ene',
    image: null,
  },
  {
    id: '6',
    title: 'Degradado Suave',
    category: 'Fade',
    date: '15 Ene',
    image: null,
  },
];

const getTodayDate = () => {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const d = new Date();
  return `${d.getDate()} ${months[d.getMonth()]}`;
};

export default function BarberPortfolioScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { hc, accessibleMode } = useAccessible();

  const [works, setWorks] = useState(INITIAL_WORKS);
  const [filter, setFilter] = useState('Todos');

  const [modalVisible, setModalVisible] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Fade');
  const [formImage, setFormImage] = useState<string | null>(null);

  const numColumns = width >= 900 ? 3 : width >= 360 ? 2 : 1;
  const cardWidth = (width - PADDING * 2 - GAP * (numColumns - 1)) / numColumns;

  const filtered = filter === 'Todos' ? works : works.filter((w) => w.category === filter);

  const haptic = (type: 'light' | 'success') => {
    if (!accessibleMode) return;
    Haptics.impactAsync(
      type === 'light'
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium
    ).catch(() => {});
  };

  const resetForm = () => {
    setFormTitle('');
    setFormCategory('Fade');
    setFormImage(null);
  };

  const openAddModal = () => {
    haptic('success');
    setModalVisible(true);
  };

  const closeAddModal = () => {
    setModalVisible(false);
    resetForm();
  };

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permiso requerido',
          'Necesitas permitir acceso a la galería para subir una imagen.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 4],
      });

      if (!result.canceled) {
        setFormImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  const saveWork = () => {
    if (!formTitle.trim()) {
      Alert.alert('Falta información', 'Escribe un título para el trabajo.');
      return;
    }

    const newWork = {
      id: Date.now().toString(),
      title: formTitle.trim(),
      category: formCategory,
      date: getTodayDate(),
      image: formImage,
    };

    setWorks((prev) => [newWork, ...prev]);
    setFilter('Todos');
    setModalVisible(false);
    resetForm();

    haptic('success');

    if (accessibleMode) {
      Speech.speak('Nuevo trabajo agregado al portafolio', {
        language: 'es-MX',
      });
    }

    Alert.alert('Listo', 'El trabajo se agregó correctamente.');
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          backgroundColor: hc.background, // fondo simple
        },

        header: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        },
        headerLeft: {
          flexDirection: 'row',
          alignItems: 'center',
        },
        backBtn: {
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: hc.surface,
          borderWidth: 1,
          borderColor: hc.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        title: {
          fontSize: 22,
          fontWeight: '700',
          color: hc.textPrimary,
          marginLeft: 10,
        },

        addBtn: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: hc.primary,
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 10,
        },
        addBtnText: {
          color: hc.black,
          fontWeight: '700',
          marginLeft: 6,
        },

        chipsContainer: {
          paddingBottom: 12,
        },
        chip: {
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 20,
          backgroundColor: hc.surface,
          borderWidth: 1,
          borderColor: hc.border,
          marginRight: 8,
        },
        chipActive: {
          backgroundColor: hc.primary,
          borderColor: hc.primary,
        },
        chipText: {
          color: hc.textSecondary,
          fontWeight: '600',
        },
        chipTextActive: {
          color: hc.black,
        },

        row: {
          justifyContent: 'space-between',
        },

        card: {
          backgroundColor: hc.surface,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: hc.border,
          overflow: 'hidden',
          marginBottom: GAP,
        },
        imageBox: {
          height: 130,
          alignItems: 'center',
          justifyContent: 'center',
        },
        cardImage: {
          width: '100%',
          height: '100%',
          resizeMode: 'cover',
        },
        cardBody: {
          padding: 12,
        },
        cardTitle: {
          fontSize: 14,
          fontWeight: '700',
          color: hc.textPrimary,
        },
        cardDate: {
          fontSize: 12,
          color: hc.textMuted,
          marginTop: 4,
        },
        badge: {
          alignSelf: 'flex-start',
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 10,
          marginTop: 8,
        },
        badgeText: {
          fontSize: 11,
          fontWeight: '700',
        },

        emptyText: {
          textAlign: 'center',
          color: hc.textMuted,
          marginTop: 30,
        },

        modalOverlay: {
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.35)',
          justifyContent: 'center',
          padding: 16,
        },
        modalCard: {
          width: '100%',
          maxWidth: 520,
          alignSelf: 'center',
          backgroundColor: hc.surface,
          borderRadius: 18,
          padding: 16,
          borderWidth: 1,
          borderColor: hc.border,
        },
        modalHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        },
        modalTitle: {
          fontSize: 18,
          fontWeight: '700',
          color: hc.textPrimary,
        },
        closeBtn: {
          width: 36,
          height: 36,
          borderRadius: 10,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: hc.background,
        },

        imagePicker: {
          height: 160,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: hc.border,
          backgroundColor: hc.background,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 12,
          overflow: 'hidden',
        },
        imagePickerText: {
          marginTop: 8,
          color: hc.textSecondary,
          fontWeight: '600',
        },
        previewImage: {
          width: '100%',
          height: '100%',
          resizeMode: 'cover',
        },

        input: {
          borderWidth: 1,
          borderColor: hc.border,
          borderRadius: 12,
          backgroundColor: hc.background,
          color: hc.textPrimary,
          paddingHorizontal: 12,
          paddingVertical: 12,
          marginBottom: 12,
        },
        label: {
          fontSize: 14,
          fontWeight: '600',
          color: hc.textPrimary,
          marginBottom: 8,
        },

        formChip: {
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 20,
          backgroundColor: hc.background,
          borderWidth: 1,
          borderColor: hc.border,
          marginRight: 8,
        },
        formChipActive: {
          backgroundColor: hc.primary,
          borderColor: hc.primary,
        },
        formChipText: {
          color: hc.textSecondary,
          fontWeight: '600',
        },
        formChipTextActive: {
          color: hc.black,
        },

        saveBtn: {
          backgroundColor: hc.primary,
          borderRadius: 12,
          paddingVertical: 14,
          alignItems: 'center',
          marginTop: 18,
        },
        saveBtnText: {
          color: hc.black,
          fontWeight: '700',
          fontSize: 15,
        },
      }),
    [hc]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" />

      <FlatList
        key={`cols-${numColumns}`}
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        contentContainerStyle={{
          paddingHorizontal: PADDING,
          paddingTop: 8,
          paddingBottom: insets.bottom + 24,
        }}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => navigation.goBack()}
                  accessibilityLabel="Volver"
                  activeOpacity={0.8}
                >
                  <Ionicons name="arrow-back" size={20} color={hc.textPrimary} />
                </TouchableOpacity>

                <Text style={styles.title}>Mi Portafolio</Text>
              </View>

              <TouchableOpacity
                style={styles.addBtn}
                onPress={openAddModal}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={18} color={hc.black} />
                <Text style={styles.addBtnText}>Subir</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsContainer}
            >
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, filter === c && styles.chipActive]}
                  onPress={() => {
                    haptic('light');
                    setFilter(c);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, filter === c && styles.chipTextActive]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay trabajos en esta categoría</Text>
        }
        renderItem={({ item }) => {
          const meta = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG['Clásico'];

          return (
            <TouchableOpacity
              style={[styles.card, { width: cardWidth }]}
              activeOpacity={0.85}
              accessibilityLabel={`${item.title}, ${item.category}`}
            >
              <View
                style={[
                  styles.imageBox,
                  !item.image && { backgroundColor: `${meta.accent}20` },
                ]}
              >
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.cardImage} />
                ) : (
                  <Ionicons name={meta.icon as any} size={38} color={meta.accent} />
                )}
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>

                <Text style={styles.cardDate}>{item.date}</Text>

                <View style={[styles.badge, { backgroundColor: `${meta.accent}20` }]}>
                  <Text style={[styles.badgeText, { color: meta.accent }]}>
                    {item.category}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeAddModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalCard, { paddingBottom: Math.max(16, insets.bottom) }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo trabajo</Text>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={closeAddModal}
                activeOpacity={0.8}
              >
                <Ionicons name="close" size={20} color={hc.textPrimary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.imagePicker}
              onPress={pickImage}
              activeOpacity={0.8}
            >
              {formImage ? (
                <Image source={{ uri: formImage }} style={styles.previewImage} />
              ) : (
                <>
                  <Ionicons name="image-outline" size={34} color={hc.textSecondary} />
                  <Text style={styles.imagePickerText}>Seleccionar imagen (opcional)</Text>
                </>
              )}
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Título del trabajo"
              placeholderTextColor={hc.textMuted}
              value={formTitle}
              onChangeText={setFormTitle}
            />

            <Text style={styles.label}>Categoría</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {CATEGORIES.filter((c) => c !== 'Todos').map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.formChip,
                    formCategory === c && styles.formChipActive,
                  ]}
                  onPress={() => setFormCategory(c)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.formChipText,
                      formCategory === c && styles.formChipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={saveWork}
              activeOpacity={0.85}
            >
              <Text style={styles.saveBtnText}>Guardar trabajo</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
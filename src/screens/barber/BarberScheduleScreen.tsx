import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StatusBar,
  Platform,
  Alert,
  StyleSheet,
  ScrollView,
  Modal,
  TextInput,
  useWindowDimensions,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAccessible } from '../../context/AccessibilityContext';

const STORAGE_KEY = '@barber_schedule_data';

const DAYS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

const HOURS: string[] = [];
for (let h = 0; h < 24; h++) {
  for (let m = 0; m < 60; m += 30) {
    HOURS.push(
      `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
    );
  }
}

interface DaySchedule {
  active: boolean;
  start: string;
  end: string;
}

interface BlockItem {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  reason: string;
}

const DEFAULT_SCHEDULE: Record<string, DaySchedule> = {
  Lunes: { active: true, start: '09:00', end: '19:00' },
  Martes: { active: true, start: '09:00', end: '19:00' },
  Miércoles: { active: true, start: '09:00', end: '19:00' },
  Jueves: { active: true, start: '09:00', end: '19:00' },
  Viernes: { active: true, start: '09:00', end: '20:00' },
  Sábado: { active: true, start: '10:00', end: '16:00' },
  Domingo: { active: false, start: '00:00', end: '00:00' },
};

const DEFAULT_BLOCKS: BlockItem[] = [
  {
    id: '1',
    day: 'Miércoles',
    startTime: '13:00',
    endTime: '14:00',
    reason: 'Comida',
  },
  {
    id: '2',
    day: 'Viernes',
    startTime: '18:00',
    endTime: '18:30',
    reason: 'Descanso',
  },
];

export default function BarberScheduleScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { hc, accessibleMode } = useAccessible();

  const isTablet = width >= 768;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [schedule, setSchedule] = useState<Record<string, DaySchedule>>(DEFAULT_SCHEDULE);
  const [blocks, setBlocks] = useState<BlockItem[]>(DEFAULT_BLOCKS);

  // Time picker state
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [editingDay, setEditingDay] = useState('');
  const [editingField, setEditingField] = useState<'start' | 'end'>('start');

  // Block modal state
  const [blockModalVisible, setBlockModalVisible] = useState(false);
  const [blockDay, setBlockDay] = useState('Lunes');
  const [blockStart, setBlockStart] = useState('12:00');
  const [blockEnd, setBlockEnd] = useState('13:00');
  const [blockReason, setBlockReason] = useState('');

  const haptic = (type: 'light' | 'success') => {
    if (!accessibleMode) return;
    Haptics.impactAsync(
      type === 'light'
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium
    ).catch(() => {});
  };

  // Load saved data
  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved && mounted) {
          const parsed = JSON.parse(saved);
          if (parsed.schedule) setSchedule(parsed.schedule);
          if (parsed.blocks) setBlocks(parsed.blocks);
        }
      } catch {}
      if (mounted) setLoading(false);
    };
    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  // Save data
  const handleSave = async () => {
    setSaving(true);
    haptic('success');
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schedule, blocks })
      );
      Alert.alert('Guardado', 'Tu horario ha sido actualizado.');
      if (accessibleMode) {
        Speech.speak('Horario guardado correctamente', { language: 'es-MX' });
      }
    } catch {
      Alert.alert('Error', 'No se pudo guardar el horario.');
    }
    setSaving(false);
  };

  // Toggle day
  const toggleDay = (day: string, value: boolean) => {
    haptic('light');
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], active: value },
    }));
    if (accessibleMode) {
      Speech.speak(`${day} ${value ? 'activado' : 'desactivado'}`, {
        language: 'es-MX',
      });
    }
  };

  // Open time picker
  const openTimePicker = (day: string, field: 'start' | 'end') => {
    haptic('light');
    setEditingDay(day);
    setEditingField(field);
    setTimePickerVisible(true);
  };

  // Select time
  const selectTime = (time: string) => {
    setSchedule((prev) => ({
      ...prev,
      [editingDay]: { ...prev[editingDay], [editingField]: time },
    }));
    setTimePickerVisible(false);
    haptic('light');
  };

  // Add block
  const openBlockModal = () => {
    haptic('light');
    setBlockDay('Lunes');
    setBlockStart('12:00');
    setBlockEnd('13:00');
    setBlockReason('');
    setBlockModalVisible(true);
  };

  const saveBlock = () => {
    if (!blockReason.trim()) {
      Alert.alert('Falta información', 'Escribe una razón para el bloqueo.');
      return;
    }
    if (blockStart >= blockEnd) {
      Alert.alert('Horario inválido', 'La hora de inicio debe ser antes que la hora de fin.');
      return;
    }
    haptic('success');
    const newBlock: BlockItem = {
      id: Date.now().toString(),
      day: blockDay,
      startTime: blockStart,
      endTime: blockEnd,
      reason: blockReason.trim(),
    };
    setBlocks((prev) => [...prev, newBlock]);
    setBlockModalVisible(false);
    if (accessibleMode) {
      Speech.speak('Bloqueo agregado', { language: 'es-MX' });
    }
  };

  // Delete block
  const deleteBlock = (id: string) => {
    haptic('light');
    Alert.alert('Eliminar bloqueo', '¿Seguro que quieres eliminar este bloqueo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          setBlocks((prev) => prev.filter((b) => b.id !== id));
          if (accessibleMode) {
            Speech.speak('Bloqueo eliminado', { language: 'es-MX' });
          }
        },
      },
    ]);
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          backgroundColor: hc.background,
        },
        scroll: {
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 40,
        },
        container: {
          width: '100%',
          maxWidth: 700,
          alignSelf: 'center',
        },

        header: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 16,
        },
        backBtn: {
          width: 42,
          height: 42,
          borderRadius: 12,
          backgroundColor: hc.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: hc.border,
          marginRight: 12,
        },
        title: {
          fontSize: isTablet ? 24 : 20,
          fontWeight: '700',
          color: hc.textPrimary,
        },

        sectionTitle: {
          fontSize: isTablet ? 18 : 16,
          fontWeight: '700',
          color: hc.textPrimary,
          marginTop: 20,
          marginBottom: 12,
        },

        dayRow: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: hc.surface,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: hc.border,
          padding: 14,
          marginBottom: 8,
        },
        dayName: {
          fontWeight: '700',
          color: hc.textPrimary,
          width: isTablet ? 110 : 85,
          fontSize: 14,
        },
        timeBtns: {
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        },
        timeBtn: {
          backgroundColor: hc.background,
          borderWidth: 1,
          borderColor: hc.border,
          borderRadius: 8,
          paddingHorizontal: 10,
          paddingVertical: 6,
          marginHorizontal: 2,
        },
        timeBtnText: {
          color: hc.textPrimary,
          fontWeight: '600',
          fontSize: 13,
        },
        timeSeparator: {
          color: hc.textMuted,
          marginHorizontal: 4,
        },
        dayInactiveText: {
          flex: 1,
          color: hc.textMuted,
          fontStyle: 'italic',
          textAlign: 'center',
        },

        blockCard: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: hc.surface,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: hc.border,
          padding: 12,
          marginBottom: 8,
        },
        blockInfo: {
          flex: 1,
          marginLeft: 10,
        },
        blockTime: {
          fontWeight: '600',
          color: hc.textPrimary,
          fontSize: 14,
        },
        blockReason: {
          color: hc.textSecondary,
          fontSize: 13,
          marginTop: 2,
        },
        blockDeleteBtn: {
          width: 34,
          height: 34,
          borderRadius: 10,
          backgroundColor: hc.background,
          alignItems: 'center',
          justifyContent: 'center',
        },

        addBlockBtn: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 14,
          borderRadius: 12,
          borderWidth: 1.5,
          borderColor: hc.primary,
          borderStyle: 'dashed',
          marginTop: 8,
        },
        addBlockText: {
          color: hc.primary,
          fontWeight: '600',
          marginLeft: 8,
        },

        saveBtn: {
          flexDirection: 'row',
          backgroundColor: hc.primary,
          borderRadius: 14,
          paddingVertical: 16,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 24,
          minHeight: 54,
        },
        saveBtnText: {
          color: hc.black,
          fontWeight: '700',
          fontSize: 15,
          marginLeft: 8,
        },

        noBlocksText: {
          color: hc.textMuted,
          textAlign: 'center',
          paddingVertical: 12,
        },

        // Modal
        modalOverlay: {
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.35)',
          justifyContent: 'center',
          padding: 16,
        },
        modalCard: {
          width: '100%',
          maxWidth: 500,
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
          marginBottom: 14,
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
          backgroundColor: hc.background,
          alignItems: 'center',
          justifyContent: 'center',
        },

        label: {
          color: hc.textSecondary,
          fontWeight: '600',
          fontSize: 13,
          marginBottom: 8,
          marginTop: 10,
        },
        input: {
          borderWidth: 1,
          borderColor: hc.border,
          borderRadius: 12,
          backgroundColor: hc.background,
          color: hc.textPrimary,
          paddingHorizontal: 12,
          paddingVertical: 12,
          fontSize: 15,
        },

        chipRow: {
          flexDirection: 'row',
          flexWrap: 'wrap',
        },
        dayChip: {
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 20,
          backgroundColor: hc.background,
          borderWidth: 1,
          borderColor: hc.border,
          marginRight: 6,
          marginBottom: 6,
        },
        dayChipActive: {
          backgroundColor: hc.primary,
          borderColor: hc.primary,
        },
        dayChipText: {
          color: hc.textSecondary,
          fontWeight: '600',
          fontSize: 13,
        },
        dayChipTextActive: {
          color: hc.black,
        },

        timeRow: {
          flexDirection: 'row',
          alignItems: 'center',
        },
        timePickerBtn: {
          flex: 1,
          borderWidth: 1,
          borderColor: hc.border,
          borderRadius: 12,
          backgroundColor: hc.background,
          paddingVertical: 12,
          alignItems: 'center',
        },
        timePickerBtnText: {
          color: hc.textPrimary,
          fontWeight: '600',
          fontSize: 16,
        },
        timePickerSeparator: {
          color: hc.textMuted,
          marginHorizontal: 10,
          fontWeight: '700',
        },

        modalSaveBtn: {
          backgroundColor: hc.primary,
          borderRadius: 12,
          paddingVertical: 14,
          alignItems: 'center',
          marginTop: 18,
        },
        modalSaveBtnText: {
          color: hc.black,
          fontWeight: '700',
          fontSize: 15,
        },

        // Time picker modal
        timeGrid: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          maxHeight: 300,
        },
        timeOption: {
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 10,
          backgroundColor: hc.background,
          borderWidth: 1,
          borderColor: hc.border,
          margin: 3,
          minWidth: 65,
          alignItems: 'center',
        },
        timeOptionActive: {
          backgroundColor: hc.primary,
          borderColor: hc.primary,
        },
        timeOptionText: {
          color: hc.textPrimary,
          fontWeight: '600',
          fontSize: 13,
        },
        timeOptionTextActive: {
          color: hc.black,
        },

        loadingBox: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        loadingText: {
          marginTop: 10,
          color: hc.textSecondary,
        },
      }),
    [hc, insets.bottom, isTablet]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={hc.primary} />
          <Text style={styles.loadingText}>Cargando horario...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              accessibilityLabel="Volver"
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={20} color={hc.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Mi Horario</Text>
          </View>

          {/* Weekly schedule */}
          <Text style={styles.sectionTitle}>Disponibilidad Semanal</Text>

          {DAYS.map((day) => {
            const d = schedule[day];
            return (
              <View key={day} style={styles.dayRow}>
                <Text style={styles.dayName}>{day}</Text>

                {d.active ? (
                  <View style={styles.timeBtns}>
                    <TouchableOpacity
                      style={styles.timeBtn}
                      onPress={() => openTimePicker(day, 'start')}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.timeBtnText}>{d.start}</Text>
                    </TouchableOpacity>

                    <Text style={styles.timeSeparator}>—</Text>

                    <TouchableOpacity
                      style={styles.timeBtn}
                      onPress={() => openTimePicker(day, 'end')}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.timeBtnText}>{d.end}</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text style={styles.dayInactiveText}>Descanso</Text>
                )}

                <Switch
                  value={d.active}
                  onValueChange={(v) => toggleDay(day, v)}
                  trackColor={{ false: hc.border, true: hc.primary + '60' }}
                  thumbColor={d.active ? hc.primary : hc.textMuted}
                />
              </View>
            );
          })}

          {/* Blocks */}
          <Text style={styles.sectionTitle}>Bloqueos Activos</Text>

          {blocks.length === 0 ? (
            <Text style={styles.noBlocksText}>No hay bloqueos configurados</Text>
          ) : (
            blocks.map((b) => (
              <View key={b.id} style={styles.blockCard}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={hc.primary}
                />
                <View style={styles.blockInfo}>
                  <Text style={styles.blockTime}>
                    {b.day} · {b.startTime} - {b.endTime}
                  </Text>
                  <Text style={styles.blockReason}>{b.reason}</Text>
                </View>
                <TouchableOpacity
                  style={styles.blockDeleteBtn}
                  onPress={() => deleteBlock(b.id)}
                  activeOpacity={0.8}
                  accessibilityLabel={`Eliminar bloqueo ${b.reason}`}
                >
                  <Ionicons name="trash-outline" size={16} color={hc.error} />
                </TouchableOpacity>
              </View>
            ))
          )}

          <TouchableOpacity
            style={styles.addBlockBtn}
            onPress={openBlockModal}
            activeOpacity={0.75}
          >
            <Ionicons name="add-circle-outline" size={18} color={hc.primary} />
            <Text style={styles.addBlockText}>Agregar bloqueo</Text>
          </TouchableOpacity>

          {/* Save */}
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            activeOpacity={0.85}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={hc.black} />
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={hc.black}
                />
                <Text style={styles.saveBtnText}>GUARDAR HORARIO</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Time picker modal */}
      <Modal
        visible={timePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTimePickerVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setTimePickerVisible(false)}
        >
          <View
            style={styles.modalCard}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingField === 'start' ? 'Hora de inicio' : 'Hora de cierre'}
                {' — '}
                {editingDay}
              </Text>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setTimePickerVisible(false)}
              >
                <Ionicons name="close" size={20} color={hc.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={{ maxHeight: 320 }}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.timeGrid}>
                {HOURS.map((time) => {
                  const current = schedule[editingDay]?.[editingField];
                  const isActive = current === time;
                  return (
                    <TouchableOpacity
                      key={time}
                      style={[
                        styles.timeOption,
                        isActive && styles.timeOptionActive,
                      ]}
                      onPress={() => selectTime(time)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          isActive && styles.timeOptionTextActive,
                        ]}
                      >
                        {time}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Add block modal */}
      <Modal
        visible={blockModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setBlockModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Bloqueo</Text>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setBlockModalVisible(false)}
              >
                <Ionicons name="close" size={20} color={hc.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Day selector */}
            <Text style={styles.label}>Día</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              <View style={styles.chipRow}>
                {DAYS.map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayChip,
                      blockDay === day && styles.dayChipActive,
                    ]}
                    onPress={() => setBlockDay(day)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.dayChipText,
                        blockDay === day && styles.dayChipTextActive,
                      ]}
                    >
                      {day.substring(0, 3)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Time range */}
            <Text style={styles.label}>Horario</Text>
            <View style={styles.timeRow}>
              <TouchableOpacity
                style={styles.timePickerBtn}
                onPress={() => {
                  Alert.alert(
                    'Hora de inicio',
                    'Selecciona la hora',
                    HOURS.filter((_, i) => i % 2 === 0).map((h) => ({
                      text: h,
                      onPress: () => setBlockStart(h),
                    }))
                  );
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.timePickerBtnText}>{blockStart}</Text>
              </TouchableOpacity>

              <Text style={styles.timePickerSeparator}>—</Text>

              <TouchableOpacity
                style={styles.timePickerBtn}
                onPress={() => {
                  Alert.alert(
                    'Hora de fin',
                    'Selecciona la hora',
                    HOURS.filter((_, i) => i % 2 === 0).map((h) => ({
                      text: h,
                      onPress: () => setBlockEnd(h),
                    }))
                  );
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.timePickerBtnText}>{blockEnd}</Text>
              </TouchableOpacity>
            </View>

            {/* Reason */}
            <Text style={styles.label}>Razón</Text>
            <TextInput
              style={styles.input}
              value={blockReason}
              onChangeText={setBlockReason}
              placeholder="Ej: Comida, Descanso, Personal..."
              placeholderTextColor={hc.textMuted}
            />

            {/* Save block */}
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={saveBlock}
              activeOpacity={0.85}
            >
              <Text style={styles.modalSaveBtnText}>Agregar Bloqueo</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
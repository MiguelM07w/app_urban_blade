import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Image,
  StyleSheet,
  useWindowDimensions,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';
import { useAccessible } from '../../context/AccessibilityContext';

function useResponsive() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const scale = (size: number) => (isTablet ? size * 1.1 : size);
  return { width, isTablet, scale };
}

export default function BarberProfileScreen({ navigation }: any) {
  const auth = useAuth() as any;
  const user = auth?.user;
  const updateUser = auth?.updateUser;

  const insets = useSafeAreaInsets();
  const { isTablet, scale } = useResponsive();
  const { hc, accessibleMode } = useAccessible();

  const storageKey = `@barber_profile_${user?.id || user?.email || 'default'}`;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [bio, setBio] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  const haptic = (type: 'light' | 'medium' | 'success') => {
    if (!accessibleMode) return;
    try {
      if (type === 'light') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      if (type === 'medium') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {}
  };

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        const saved = await AsyncStorage.getItem(storageKey);
        const parsed = saved ? JSON.parse(saved) : null;

        if (!mounted) return;

        setName(parsed?.name ?? user?.name ?? '');
        setEmail(parsed?.email ?? user?.email ?? '');
        setPhone(parsed?.phone ?? '');
        setSpecialty(parsed?.specialty ?? '');
        setEducation(parsed?.education ?? '');
        setExperience(parsed?.experience ?? '');
        setBio(parsed?.bio ?? '');
        setPhoto(parsed?.photo ?? null);
      } catch (error) {
        if (!mounted) return;
        setName(user?.name ?? '');
        setEmail(user?.email ?? '');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [storageKey, user?.name, user?.email]);

  const pickImage = async () => {
    haptic('light');

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permiso requerido',
          'Necesitas permitir el acceso a la galería para cambiar tu foto.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [1, 1],
      });

      if (!result.canceled) {
        setPhoto(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  const removePhoto = () => {
    haptic('light');
    setPhoto(null);
  };

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Falta información', 'El nombre es obligatorio.');
      return false;
    }

    if (!email.trim()) {
      Alert.alert('Falta información', 'El correo es obligatorio.');
      return false;
    }

    const emailValid = /\S+@\S+\.\S+/.test(email.trim());
    if (!emailValid) {
      Alert.alert('Correo inválido', 'Ingresa un correo válido.');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setSaving(true);
      haptic('success');

      const profileData = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        specialty: specialty.trim(),
        education: education.trim(),
        experience: experience.trim(),
        bio: bio.trim(),
        photo,
      };

      await AsyncStorage.setItem(storageKey, JSON.stringify(profileData));

      if (typeof updateUser === 'function') {
        try {
          await Promise.resolve(
            updateUser({
              ...user,
              name: name.trim(),
              email: email.trim(),
            })
          );
        } catch {}
      }

      Alert.alert('Perfil actualizado', 'Tu información ha sido guardada correctamente.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar tu perfil.');
    } finally {
      setSaving(false);
    }
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          backgroundColor: hc.background,
        },
        keyboard: {
          flex: 1,
        },
        scroll: {
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
        },
        container: {
          width: '100%',
          maxWidth: 700,
          alignSelf: 'center',
        },

        header: {
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 20,
        },
        backBtn: {
          width: 42,
          height: 42,
          borderRadius: 12,
          backgroundColor: hc.surface,
          borderWidth: 1,
          borderColor: hc.border,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        },
        headerTitle: {
          fontSize: scale(22),
          fontWeight: '700',
          color: hc.textPrimary,
        },

        avatarCard: {
          backgroundColor: hc.surface,
          borderWidth: 1,
          borderColor: hc.border,
          borderRadius: 18,
          padding: 18,
          alignItems: 'center',
          marginBottom: 18,
        },
        avatarCircle: {
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: hc.surfaceAlt || hc.background,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          marginBottom: 12,
          borderWidth: 1,
          borderColor: hc.border,
        },
        avatarImage: {
          width: '100%',
          height: '100%',
          resizeMode: 'cover',
        },
        avatarName: {
          fontSize: scale(18),
          fontWeight: '700',
          color: hc.textPrimary,
        },
        avatarRole: {
          fontSize: scale(13),
          color: hc.textSecondary,
          marginTop: 4,
          textAlign: 'center',
        },
        photoActions: {
          flexDirection: 'row',
          marginTop: 14,
          flexWrap: 'wrap',
          justifyContent: 'center',
        },
        photoBtn: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: hc.background,
          borderWidth: 1,
          borderColor: hc.border,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 12,
          marginHorizontal: 4,
          marginTop: 6,
        },
        photoBtnText: {
          marginLeft: 6,
          color: hc.textPrimary,
          fontWeight: '600',
        },

        section: {
          backgroundColor: hc.surface,
          borderWidth: 1,
          borderColor: hc.border,
          borderRadius: 18,
          padding: 16,
          marginBottom: 18,
        },
        sectionTitle: {
          fontSize: scale(16),
          fontWeight: '700',
          color: hc.textPrimary,
          marginBottom: 14,
        },

        row: {
          flexDirection: isTablet ? 'row' : 'column',
          alignItems: 'flex-start',
        },
        field: {
          width: '100%',
          marginBottom: 14,
        },
        halfLeft: {
          flex: 1,
          width: '100%',
          marginRight: isTablet ? 10 : 0,
          marginBottom: isTablet ? 0 : 14,
        },
        halfRight: {
          flex: 1,
          width: '100%',
          marginLeft: isTablet ? 10 : 0,
        },

        label: {
          color: hc.textSecondary,
          fontSize: scale(13),
          fontWeight: '600',
          marginBottom: 8,
        },
        input: {
          width: '100%',
          minHeight: 48,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: hc.border,
          backgroundColor: hc.background,
          color: hc.textPrimary,
          paddingHorizontal: 12,
          paddingVertical: 12,
          fontSize: scale(15),
        },
        textarea: {
          minHeight: 100,
          textAlignVertical: 'top',
        },

        saveBtn: {
          backgroundColor: hc.primary,
          minHeight: 52,
          borderRadius: 14,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          marginTop: 4,
        },
        saveBtnText: {
          color: hc.black,
          fontWeight: '700',
          fontSize: scale(15),
          marginLeft: 8,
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
    [hc, insets.bottom, isTablet, scale]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={hc.primary} />
          <Text style={styles.loadingText}>Cargando perfil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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

              <Text style={styles.headerTitle}>Mi Perfil</Text>
            </View>

            {/* Avatar */}
            <View style={styles.avatarCard}>
              <View style={styles.avatarCircle}>
                {photo ? (
                  <Image source={{ uri: photo }} style={styles.avatarImage} />
                ) : (
                  <Ionicons name="person" size={44} color={hc.primary} />
                )}
              </View>

              <Text style={styles.avatarName}>{name || 'Barbero'}</Text>
              <Text style={styles.avatarRole}>
                {specialty?.trim() ? specialty : 'Barbero Profesional'}
              </Text>

              <View style={styles.photoActions}>
                <TouchableOpacity
                  style={styles.photoBtn}
                  onPress={pickImage}
                  activeOpacity={0.85}
                  accessibilityLabel="Cambiar foto"
                >
                  <Ionicons name="camera-outline" size={16} color={hc.textPrimary} />
                  <Text style={styles.photoBtnText}>Cambiar foto</Text>
                </TouchableOpacity>

                {photo ? (
                  <TouchableOpacity
                    style={styles.photoBtn}
                    onPress={removePhoto}
                    activeOpacity={0.85}
                    accessibilityLabel="Quitar foto"
                  >
                    <Ionicons name="trash-outline" size={16} color={hc.error} />
                    <Text style={[styles.photoBtnText, { color: hc.error }]}>Quitar</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            {/* Información personal */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Información Personal</Text>

              <View style={styles.field}>
                <Text style={styles.label}>Nombre completo</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Tu nombre"
                  placeholderTextColor={hc.textMuted}
                />
              </View>

              <View style={styles.row}>
                <View style={styles.halfLeft}>
                  <Text style={styles.label}>Correo</Text>
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="correo@ejemplo.com"
                    placeholderTextColor={hc.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.halfRight}>
                  <Text style={styles.label}>Teléfono</Text>
                  <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="55-0000-0000"
                    placeholderTextColor={hc.textMuted}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>
            </View>

            {/* Información profesional */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Información Profesional</Text>

              <View style={styles.field}>
                <Text style={styles.label}>Especialidad</Text>
                <TextInput
                  style={styles.input}
                  value={specialty}
                  onChangeText={setSpecialty}
                  placeholder="Ej: Fades, Diseños, Barba"
                  placeholderTextColor={hc.textMuted}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Educación / Certificaciones</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  value={education}
                  onChangeText={setEducation}
                  placeholder="Academia de barbería, certificaciones..."
                  placeholderTextColor={hc.textMuted}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.row}>
                <View style={styles.halfLeft}>
                  <Text style={styles.label}>Años de experiencia</Text>
                  <TextInput
                    style={styles.input}
                    value={experience}
                    onChangeText={setExperience}
                    placeholder="5"
                    placeholderTextColor={hc.textMuted}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.halfRight}>
                  <Text style={styles.label}>Biografía corta</Text>
                  <TextInput
                    style={styles.input}
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Describe tu estilo en pocas palabras"
                    placeholderTextColor={hc.textMuted}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Biografía completa</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Cuéntanos sobre ti, tu estilo y experiencia..."
                  placeholderTextColor={hc.textMuted}
                  multiline
                  numberOfLines={5}
                />
              </View>
            </View>

            {/* Guardar */}
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Guardar perfil"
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
                  <Text style={styles.saveBtnText}>GUARDAR PERFIL</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
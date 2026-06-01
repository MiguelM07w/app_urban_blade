import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, FlatList, Alert, Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAccessible } from '../../context/AccessibilityContext';
import { createAdminUsersStyles } from './css/AdminUsersScreen.styles';

function useResponsive() {
  const { width } = require('react-native').useWindowDimensions();
  const isTablet = width >= 768;
  const scale = (s: number) => isTablet ? s * 1.15 : s;
  return { isTablet, scale };
}

const USERS = [
  { id: '1', name: 'Juan Pérez',     email: 'juan@mail.com',     role: 'client' },
  { id: '2', name: 'Miguel Ángel',   email: 'miguel@mail.com',   role: 'barber' },
  { id: '3', name: 'Carlos Ruiz',    email: 'carlos@mail.com',   role: 'barber' },
  { id: '4', name: 'Luis Moreno',    email: 'luis@mail.com',     role: 'client' },
  { id: '5', name: 'Admin UrbanBlade', email: 'admin@mail.com', role: 'admin' },
];

const ROLE_META: Record<string, { label: string; color: string; icon: string }> = {
  client: { label: 'Cliente', color: '#5CE1E6', icon: 'person-outline' },
  barber: { label: 'Barbero', color: '#A78BFA', icon: 'cut-outline' },
  admin:  { label: 'Admin',   color: '#FFD700', icon: 'shield-outline' },
};

export default function AdminUsersScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { isTablet, scale } = useResponsive();
  const { hc } = useAccessible();

  const styles = useMemo(() => createAdminUsersStyles({
    background: hc.background, surface: hc.surface, surfaceAlt: hc.surfaceAlt,
    border: hc.border, textPrimary: hc.textPrimary, textSecondary: hc.textSecondary,
    textMuted: hc.textMuted, primary: hc.primary, black: hc.black, white: hc.white,
    error: hc.error, success: hc.success,
  }), [hc]);

  const s = (b: number) => scale(b);
  const [search, setSearch] = useState('');

  const filtered = search
    ? USERS.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    : USERS;

  const deleteUser = (id: string, name: string) => {
    Alert.alert('Eliminar usuario', `¿Eliminar a ${name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => {} },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }]}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.openDrawer?.()} accessibilityLabel="Menú">
                  <Ionicons name="menu-outline" size={22} color={hc.textPrimary} />
                </TouchableOpacity>
                <View>
                  <Text style={[styles.title, { fontSize: s(18) }]}>Usuarios</Text>
                  <Text style={[styles.subtitle, { fontSize: s(12) }]}>{USERS.length} registrados</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.addBtn} activeOpacity={0.8}>
                <Ionicons name="add" size={16} color={hc.black} />
                <Text style={styles.addBtnText}>Nuevo</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={18} color={hc.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar usuario..."
                placeholderTextColor={hc.textMuted}
                value={search}
                onChangeText={setSearch}
                accessibilityLabel="Buscar usuario"
              />
            </View>
          </>
        }
        renderItem={({ item }) => {
          const meta = ROLE_META[item.role];
          return (
            <View style={styles.userCard}>
              <View style={[styles.userAvatar, { backgroundColor: meta.color + '18' }]}>
                <Ionicons name={meta.icon as any} size={20} color={meta.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { fontSize: s(14) }]}>{item.name}</Text>
                <Text style={[styles.userEmail, { fontSize: s(12) }]}>{item.email}</Text>
                <View style={[styles.userRoleBadge, { backgroundColor: meta.color + '1A' }]}>
                  <Text style={[styles.userRoleText, { fontSize: s(11), color: meta.color }]}>{meta.label}</Text>
                </View>
              </View>
              <View style={styles.userActions}>
                <TouchableOpacity style={styles.actionBtn} accessibilityLabel={`Editar ${item.name}`}>
                  <Ionicons name="pencil-outline" size={15} color={hc.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => deleteUser(item.id, item.name)} accessibilityLabel={`Eliminar ${item.name}`}>
                  <Ionicons name="trash-outline" size={15} color={hc.error} />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

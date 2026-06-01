import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme';

import AdminDashboard from './AdminDashboard';
import AdminAppointments from './AdminAppointments';
import AdminMoreScreen from './AdminMoreScreen';
import AdminBarbersScreen from './AdminBarbersScreen';
import AdminBarberFormScreen from './AdminBarberFormScreen';
import AdminServicesScreen from './AdminServicesScreen';
import AdminServiceFormScreen from './AdminServiceFormScreen';
import AdminProductsScreen from './AdminProductsScreen';
import AdminProductFormScreen from './AdminProductFormScreen';
import AdminClientsScreen from './AdminClientsScreen';
import AdminReportsScreen from './AdminReportsScreen';
import AdminSettingsScreen from './AdminSettingsScreen';
import AdminPromotionsScreen from './AdminPromotionsScreen';
import AdminPromoFormScreen from './AdminPromoFormScreen';
import AdminReviewsScreen from './AdminReviewsScreen';
import AdminCertificationsScreen from './AdminCertificationsScreen';
import AdminCertFormScreen from './AdminCertFormScreen';
import AdminScheduleScreen from './AdminScheduleScreen';
import AdminNotificationsScreen from './AdminNotificationsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AdminTabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border, borderTopWidth: 1, height: 62, paddingBottom: 8 },
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textSecondary,
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      tabBarIcon: ({ color, size, focused }) => {
        const map: Record<string, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
          AdminDashboard: ['grid', 'grid-outline'],
          AdminAppointments: ['calendar', 'calendar-outline'],
          AdminMore: ['ellipsis-horizontal', 'ellipsis-horizontal-outline'],
        };
        const [a, i] = map[route.name] ?? ['ellipse', 'ellipse-outline'];
        return <Ionicons name={focused ? a : i} size={size} color={color} />;
      },
    })}>
      <Tab.Screen name="AdminDashboard" component={AdminDashboard} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="AdminAppointments" component={AdminAppointments} options={{ title: 'Citas' }} />
      <Tab.Screen name="AdminMore" component={AdminMoreScreen} options={{ title: 'Más' }} />
    </Tab.Navigator>
  );
}

export default function AdminLayout() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminTabsMain" component={AdminTabs} />
      <Stack.Screen name="AdminBarbers" component={AdminBarbersScreen} />
      <Stack.Screen name="AdminBarberForm" component={AdminBarberFormScreen} />
      <Stack.Screen name="AdminServices" component={AdminServicesScreen} />
      <Stack.Screen name="AdminServiceForm" component={AdminServiceFormScreen} />
      <Stack.Screen name="AdminProducts" component={AdminProductsScreen} />
      <Stack.Screen name="AdminProductForm" component={AdminProductFormScreen} />
      <Stack.Screen name="AdminClients" component={AdminClientsScreen} />
      <Stack.Screen name="AdminReports" component={AdminReportsScreen} />
      <Stack.Screen name="AdminSettings" component={AdminSettingsScreen} />
      <Stack.Screen name="AdminPromotions" component={AdminPromotionsScreen} />
      <Stack.Screen name="AdminPromoForm" component={AdminPromoFormScreen} />
      <Stack.Screen name="AdminReviews" component={AdminReviewsScreen} />
      <Stack.Screen name="AdminCertifications" component={AdminCertificationsScreen} />
      <Stack.Screen name="AdminCertForm" component={AdminCertFormScreen} />
      <Stack.Screen name="AdminSchedule" component={AdminScheduleScreen} />
      <Stack.Screen name="AdminNotifs" component={AdminNotificationsScreen} />
    </Stack.Navigator>
  );
}

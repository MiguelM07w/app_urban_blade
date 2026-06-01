import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../theme';

/* Auth */
import WelcomeScreen from '../screens/welcome/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

/* Client */
import HomeScreen from '../screens/main/HomeScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import AppointmentsScreen from '../screens/crud/AppointmentsScreen';
import NotificationsScreen from '../screens/main/NotificationsScreen';
import ServicesScreen from '../screens/main/ServicesScreen';
import StoreScreen from '../screens/main/StoreScreen';
import CartScreen from '../screens/main/CartScreen';
import BarbersScreen from '../screens/main/BarbersScreen';
import BarberDetailScreen from '../screens/main/BarberDetailScreen';
import AppointmentFlowScreen from '../screens/main/AppointmentFlowScreen';
import HistoryScreen from '../screens/main/HistoryScreen';
import LoyaltyScreen from '../screens/main/LoyaltyScreen';
import FavoritesScreen from '../screens/main/FavoritesScreen';
import LeaveReviewScreen from '../screens/main/LeaveReviewScreen';
import LocationScreen from '../screens/main/LocationScreen';
import AccessibilitySettingsScreen from '../screens/main/AccessibilitySettingsScreen';
import FAQScreen from '../screens/main/FAQScreen';
import AboutScreen from '../screens/main/AboutScreen';
import NotificationSettingsScreen from '../screens/main/NotificationSettingsScreen';
import RescheduleScreen from '../screens/main/RescheduleScreen';
import EditProfileScreen from '../screens/main/EditProfileScreen';
import ChangePasswordScreen from '../screens/main/ChangePasswordScreen';

/* Barber */
import BarberHomeScreen from '../screens/barber/BarberHomeScreen';
import BarberStatsScreen from '../screens/barber/BarberStatsScreen';
import BarberMoreScreen from '../screens/barber/BarberMoreScreen';
import BarberHistoryScreen from '../screens/barber/BarberHistoryScreen';
import BarberScheduleScreen from '../screens/barber/BarberScheduleScreen';
import BarberNotificationsScreen from '../screens/barber/BarberNotificationsScreen';
import BarberReviewsScreen from '../screens/barber/BarberReviewsScreen';
import BarberPortfolioScreen from '../screens/barber/BarberPortfolioScreen';
import BarberProfileScreen from '../screens/barber/BarberProfileScreen';

/* Admin */
import AdminLayout from '../screens/admin/AdminLayout';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function ClientTabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border, borderTopWidth: 1, height: 62, paddingBottom: 8 },
      tabBarActiveTintColor: Colors.primary, tabBarInactiveTintColor: Colors.textSecondary,
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      tabBarIcon: ({ color, size, focused }) => {
        const icons: Record<string, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
          Home: ['home', 'home-outline'], Appointments: ['calendar', 'calendar-outline'], Profile: ['person', 'person-outline'],
        };
        const [a, i] = icons[route.name] ?? ['ellipse', 'ellipse-outline'];
        return <Ionicons name={focused ? a : i} size={size} color={color} />;
      },
    })}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Inicio' }} />
      <Tab.Screen name="Appointments" component={AppointmentsScreen} options={{ title: 'Mis Citas' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}

function BarberTabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border, borderTopWidth: 1, height: 62, paddingBottom: 8 },
      tabBarActiveTintColor: Colors.primary, tabBarInactiveTintColor: Colors.textSecondary,
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      tabBarIcon: ({ color, size, focused }) => {
        const icons: Record<string, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
          BarberHome: ['calendar', 'calendar-outline'], BarberStats: ['stats-chart', 'stats-chart-outline'], BarberMore: ['grid', 'grid-outline'],
        };
        const [a, i] = icons[route.name] ?? ['ellipse', 'ellipse-outline'];
        return <Ionicons name={focused ? a : i} size={size} color={color} />;
      },
    })}>
      <Tab.Screen name="BarberHome" component={BarberHomeScreen} options={{ title: 'Citas' }} />
      <Tab.Screen name="BarberStats" component={BarberStatsScreen} options={{ title: 'Estadísticas' }} />
      <Tab.Screen name="BarberMore" component={BarberMoreScreen} options={{ title: 'Más' }} />
    </Tab.Navigator>
  );
}

function ClientStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ClientTabs" component={ClientTabs} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Services" component={ServicesScreen} />
      <Stack.Screen name="Store" component={StoreScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Barbers" component={BarbersScreen} />
      <Stack.Screen name="BarberDetail" component={BarberDetailScreen} />
      <Stack.Screen name="AppointmentFlow" component={AppointmentFlowScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Loyalty" component={LoyaltyScreen} />
      <Stack.Screen name="Favorites" component={FavoritesScreen} />
      <Stack.Screen name="LeaveReview" component={LeaveReviewScreen} />
      <Stack.Screen name="Location" component={LocationScreen} />
      <Stack.Screen name="AccessibilitySettings" component={AccessibilitySettingsScreen} />
      <Stack.Screen name="FAQ" component={FAQScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
      <Stack.Screen name="Reschedule" component={RescheduleScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
    </Stack.Navigator>
  );
}

function BarberStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BarberTabsMain" component={BarberTabs} />
      <Stack.Screen name="BarberHistory" component={BarberHistoryScreen} />
      <Stack.Screen name="BarberSchedule" component={BarberScheduleScreen} />
      <Stack.Screen name="BarberNotificationsB" component={BarberNotificationsScreen} />
      <Stack.Screen name="BarberReviews" component={BarberReviewsScreen} />
      <Stack.Screen name="BarberPortfolio" component={BarberPortfolioScreen} />
      <Stack.Screen name="BarberProfile" component={BarberProfileScreen} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const { isAuthenticated, user } = useAuth();
  const MainScreen = () => {
    switch (user?.role) {
      case 'barber': return <BarberStack />;
      case 'admin': return <AdminLayout />;
      default: return <ClientStack />;
    }
  };
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? <Stack.Screen name="Main" component={MainScreen} /> : <Stack.Screen name="Auth" component={AuthStack} />}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

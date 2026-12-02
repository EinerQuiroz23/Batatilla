import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OfflineBadge } from '../components/OfflineBadge';
import { ScreenHeader } from '../components/ScreenHeader';
import { ROLES } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { AdminDashboardScreen } from '../screens/admin/AdminDashboardScreen';
import { AdminInventoryScreen } from '../screens/admin/AdminInventoryScreen';
import { AdminRoutesScreen } from '../screens/admin/AdminRoutesScreen';
import { AdminUsersScreen } from '../screens/admin/AdminUsersScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ProducerProductionScreen } from '../screens/producer/ProducerProductionScreen';
import { VendorHomeScreen } from '../screens/vendor/VendorHomeScreen';
import { VendorMapScreen } from '../screens/vendor/VendorMapScreen';
import { VendorSaleScreen } from '../screens/vendor/VendorSaleScreen';
import { VendorExpenseScreen } from '../screens/vendor/VendorExpenseScreen';
import { VendorSummaryScreen } from '../screens/vendor/VendorSummaryScreen';
import { COLORS } from '../theme/colors';

function BottomTabs({ tabs, activeTab, onChange }) {
  if (tabs.length <= 1) return null;

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabItem, isActive && styles.tabItemActive]}
            onPress={() => onChange(tab.key)}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function RootNavigator() {
  const { user, ready } = useAuth();
  const [adminTab, setAdminTab] = useState('dashboard');
  const [vendorTab, setVendorTab] = useState('home');
  const [refreshTick, setRefreshTick] = useState(0);

  const bumpRefresh = () => setRefreshTick((v) => v + 1);

  if (!ready) {
    return (
      <SafeAreaView style={styles.loading}>
        <Text style={styles.loadingText}>Cargando AGUA BATATILLA...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <LoginScreen />
      </SafeAreaView>
    );
  }

  if (user.role === ROLES.ADMIN) {
    const adminTabs = [
      { key: 'dashboard', label: 'Inicio' },
      { key: 'routes', label: 'Rutas' },
      { key: 'inventory', label: 'Inventario' },
      { key: 'users', label: 'Usuarios' }
    ];

    const titles = {
      dashboard: 'Panel General',
      routes: 'Rutas de Acandí',
      inventory: 'Stock y Reportes',
      users: 'Control de Usuarios'
    };

    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <OfflineBadge />
        <ScreenHeader title={titles[adminTab]} />
        <View style={styles.content}>
          {adminTab === 'dashboard' && <AdminDashboardScreen refreshTrigger={refreshTick} />}
          {adminTab === 'routes' && <AdminRoutesScreen onDataChanged={bumpRefresh} />}
          {adminTab === 'inventory' && <AdminInventoryScreen refreshTrigger={refreshTick} />}
          {adminTab === 'users' && <AdminUsersScreen />}
        </View>
        <BottomTabs tabs={adminTabs} activeTab={adminTab} onChange={setAdminTab} />
      </SafeAreaView>
    );
  }

  if (user.role === ROLES.VENDOR) {
    const vendorTabs = [
      { key: 'home', label: 'Mi Carga' },
      { key: 'map', label: 'Mapa' },
      { key: 'sale', label: 'Vender' },
      { key: 'expense', label: 'Contratiempo' },
      { key: 'summary', label: 'Liquidación' }
    ];

    const titles = {
      home: 'Ruta del Día',
      map: 'Mapa de Acandí',
      sale: 'Registrar Venta',
      expense: 'Reportar Contratiempo',
      summary: 'Liquidación y Cierre'
    };

    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <OfflineBadge />
        <ScreenHeader title={titles[vendorTab]} />
        <View style={styles.content}>
          {vendorTab === 'home' && (
            <VendorHomeScreen
              onRouteUpdated={bumpRefresh}
              onGoToMap={() => setVendorTab('map')}
              onGoToSale={() => setVendorTab('sale')}
            />
          )}
          {vendorTab === 'map' && <VendorMapScreen refreshTrigger={refreshTick} />}
          {vendorTab === 'sale' && (
            <VendorSaleScreen refreshTrigger={refreshTick} onSaleRecorded={bumpRefresh} />
          )}
          {vendorTab === 'expense' && (
            <VendorExpenseScreen refreshTrigger={refreshTick} onExpenseRecorded={bumpRefresh} />
          )}
          {vendorTab === 'summary' && (
            <VendorSummaryScreen refreshTrigger={refreshTick} onRouteUpdated={bumpRefresh} />
          )}
        </View>
        <BottomTabs tabs={vendorTabs} activeTab={vendorTab} onChange={setVendorTab} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <OfflineBadge />
      <ScreenHeader title="Reporte de Producción" />
      <View style={styles.content}>
        <ProducerProductionScreen />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.white
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 6
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabItemActive: {
    backgroundColor: COLORS.primarySoft
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '700'
  }
});

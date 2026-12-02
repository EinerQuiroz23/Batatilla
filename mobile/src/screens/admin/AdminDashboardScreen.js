import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatCard } from '../../components/StatCard';
import { ROUTE_STATUS_LABELS } from '../../config/constants';
import { getAdminDashboardLocal } from '../../services/dashboard.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { formatCOP, formatShortTime } from '../../utils/format';

export function AdminDashboardScreen({ refreshTrigger }) {
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(() => {
    setData(getAdminDashboardLocal());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  function onRefresh() {
    setRefreshing(true);
    loadData();
    setRefreshing(false);
  }

  if (!data) return null;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.sectionTitle}>Resumen de hoy ({data.date})</Text>

      <View style={styles.grid}>
        <StatCard
          label="Ventas del día"
          value={formatCOP(data.metrics.totalRevenue)}
          hint={`${data.metrics.salesCount} entregas registradas`}
          highlight
        />
        <StatCard
          label="Contratiempos / Gastos"
          value={formatCOP(data.metrics.totalExpenses || 0)}
          hint={`${data.metrics.expensesCount || 0} reportes de ruta`}
        />
      </View>

      <View style={[styles.grid, { marginTop: 10 }]}>
        <StatCard
          label="Caja neta esperada"
          value={formatCOP(data.metrics.netCash || 0)}
          hint="Ventas menos contratiempos"
          highlight
        />
        <StatCard
          label="Rutas activas"
          value={String(data.metrics.activeRoutes)}
          hint={`${data.routes.length} rutas asignadas hoy`}
        />
      </View>

      <View style={[styles.grid, { marginTop: 10 }]}>
        <StatCard
          label="Producción hoy"
          value={`${data.metrics.totalPeqProduced + data.metrics.totalGraProduced}`}
          hint={`${data.metrics.totalPeqProduced} peq · ${data.metrics.totalGraProduced} gra`}
        />
        <StatCard
          label="Unidades vendidas"
          value={`${data.metrics.totalPeqSold + data.metrics.totalGraSold + data.metrics.totalBaldeSold}`}
          hint={`Baldes: ${data.metrics.totalBaldeSold}`}
        />
      </View>

      <Text style={styles.sectionTitle}>Stock disponible en planta</Text>
      <View style={styles.card}>
        {data.products.map((prod) => (
          <View key={prod.code} style={styles.rowItem}>
            <View>
              <Text style={styles.itemTitle}>{prod.name}</Text>
              <Text style={styles.itemSub}>{formatCOP(prod.unit_price)} c/u</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{prod.stock_available} unidades</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Rutas del día</Text>
      <View style={styles.card}>
        {data.routes.length === 0 ? (
          <Text style={styles.empty}>No hay rutas asignadas hoy.</Text>
        ) : (
          data.routes.map((route) => (
            <View key={route.id} style={styles.rowItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{route.sector_name}</Text>
                <Text style={styles.itemSub}>
                  {route.vendor_name} · {ROUTE_STATUS_LABELS[route.status]}
                </Text>
              </View>
              <Text style={styles.stockMini}>
                Rest: {route.remaining_paca_peq}/{route.remaining_paca_gra}/{route.remaining_balde}
              </Text>
            </View>
          ))
        )}
      </View>

      <Text style={styles.sectionTitle}>Últimas ventas</Text>
      <View style={styles.card}>
        {data.sales.length === 0 ? (
          <Text style={styles.empty}>Aún no se registran ventas hoy.</Text>
        ) : (
          data.sales.slice(0, 6).map((sale) => (
            <View key={sale.id} style={styles.rowItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{sale.place_name}</Text>
                <Text style={styles.itemSub}>
                  {sale.vendor_name} · {formatShortTime(sale.sold_at)}
                </Text>
              </View>
              <Text style={styles.priceText}>{formatCOP(sale.total_amount)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  content: {
    padding: SPACING.md,
    paddingBottom: 32
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 14,
    marginBottom: 8
  },
  grid: {
    flexDirection: 'row',
    gap: 10
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary
  },
  itemSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  pill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary
  },
  stockMini: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray700
  },
  priceText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary
  },
  empty: {
    fontSize: 13,
    color: COLORS.textSecondary,
    paddingVertical: 12,
    textAlign: 'center'
  }
});

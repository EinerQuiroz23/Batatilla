import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getAdminDashboardLocal } from '../../services/dashboard.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { formatCOP, formatShortTime } from '../../utils/format';

export function AdminInventoryScreen({ refreshTrigger }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(getAdminDashboardLocal());
  }, [refreshTrigger]);

  if (!data) return null;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Inventario en tiempo real</Text>
      <View style={styles.card}>
        {data.products.map((p) => (
          <View key={p.code} style={styles.row}>
            <View>
              <Text style={styles.title}>{p.name}</Text>
              <Text style={styles.sub}>Precio venta: {formatCOP(p.unit_price)}</Text>
            </View>
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>{p.stock_available}</Text>
              <Text style={styles.stockLabel}>en planta</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Producción reportada hoy</Text>
      <View style={styles.card}>
        {data.productions.length === 0 ? (
          <Text style={styles.empty}>Sin reportes de producción hoy.</Text>
        ) : (
          data.productions.map((item) => (
            <View key={item.id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.producer_name || 'Planta'}</Text>
                <Text style={styles.sub}>
                  {formatShortTime(item.recorded_at)}
                  {item.shift_note ? ` · ${item.shift_note}` : ''}
                </Text>
              </View>
              <Text style={styles.qtyText}>
                +{item.paca_peq} peq / +{item.paca_gra} gra
              </Text>
            </View>
          ))
        )}
      </View>

      <Text style={styles.sectionTitle}>Detalle de ventas del día</Text>
      <View style={styles.card}>
        {data.sales.length === 0 ? (
          <Text style={styles.empty}>Sin ventas registradas hoy.</Text>
        ) : (
          data.sales.map((sale) => (
            <View key={sale.id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{sale.place_name}</Text>
                <Text style={styles.sub}>
                  {sale.vendor_name} · Peq:{sale.paca_peq} Gra:{sale.paca_gra} Bal:{sale.balde}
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
    marginTop: 10,
    marginBottom: 8
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    marginBottom: 10
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary
  },
  sub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  stockBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    alignItems: 'center'
  },
  stockText: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary
  },
  stockLabel: {
    fontSize: 10,
    color: COLORS.primary
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary
  },
  priceText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  empty: {
    fontSize: 13,
    color: COLORS.textSecondary,
    paddingVertical: 14,
    textAlign: 'center'
  }
});

import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StatCard } from '../../components/StatCard';
import { ROUTE_STATUS } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useNetwork } from '../../context/NetworkContext';
import { finishVendorRouteLocal, getTodayRoutes } from '../../services/route.service';
import { getVendorSalesToday } from '../../services/sale.service';
import { getVendorExpensesToday } from '../../services/expense.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { formatCOP, formatShortTime } from '../../utils/format';

export function VendorSummaryScreen({ refreshTrigger, onRouteUpdated }) {
  const { user } = useAuth();
  const { refreshQueueCount } = useNetwork();
  const [route, setRoute] = useState(null);
  const [sales, setSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [message, setMessage] = useState('');

  const loadData = useCallback(() => {
    const myRoute = getTodayRoutes(user.id)[0] || null;
    setRoute(myRoute);
    if (myRoute) {
      setSales(getVendorSalesToday(user.id, myRoute.id));
      setExpenses(getVendorExpensesToday(user.id, myRoute.id));
    }
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  function handleFinishRoute() {
    if (!route) return;
    const updated = finishVendorRouteLocal(route.id);
    setRoute(updated);
    refreshQueueCount();
    if (onRouteUpdated) onRouteUpdated();
    setMessage('Ruta cerrada. Lo sobrante regresó al inventario de planta.');
  }

  if (!route) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>No tienes una ruta activa hoy.</Text>
      </View>
    );
  }

  const soldPeq = route.initial_paca_peq - route.remaining_paca_peq;
  const soldGra = route.initial_paca_gra - route.remaining_paca_gra;
  const soldBalde = route.initial_balde - route.remaining_balde;
  const totalMoney = sales.reduce((acc, s) => acc + s.total_amount, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const initialCash = route.initial_cash || 50000;
  const totalInHand = initialCash + totalMoney - totalExpenses;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {/* Liquidación completa de dinero */}
      <View style={styles.settlementCard}>
        <Text style={styles.settlementTitle}>Liquidación del Dinero en Efectivo</Text>

        <View style={styles.settleRow}>
          <Text style={styles.settleLabel}>Base para devueltas (recibida al salir):</Text>
          <Text style={styles.settleVal}>+{formatCOP(initialCash)}</Text>
        </View>
        <View style={styles.settleRow}>
          <Text style={styles.settleLabel}>Total vendido en la calle:</Text>
          <Text style={styles.settleVal}>+{formatCOP(totalMoney)}</Text>
        </View>
        <View style={styles.settleRow}>
          <Text style={styles.settleLabel}>Menos contratiempos / gastos reportados:</Text>
          <Text style={[styles.settleVal, { color: COLORS.danger }]}>-{formatCOP(totalExpenses)}</Text>
        </View>
        <View style={[styles.settleRow, styles.settleTotalRow]}>
          <Text style={styles.settleTotalLabel}>TOTAL A ENTREGAR EN CAJA:</Text>
          <Text style={styles.settleTotalVal}>{formatCOP(totalInHand)}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        <StatCard
          label="Total recaudado"
          value={formatCOP(totalMoney)}
          hint={`${sales.length} ventas hoy`}
          highlight
        />
        <StatCard
          label="Contratiempos"
          value={formatCOP(totalExpenses)}
          hint={`${expenses.length} gastos reportados`}
        />
      </View>

      <Text style={styles.sectionTitle}>Vendido vs. Lo que quedó</Text>
      <View style={styles.card}>
        <View style={styles.tableRow}>
          <Text style={styles.prodName}>Pacas Pequeñas</Text>
          <Text style={styles.soldText}>Vendidas: {soldPeq}</Text>
          <Text style={styles.remText}>Quedaron: {route.remaining_paca_peq}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={styles.prodName}>Pacas Grandes</Text>
          <Text style={styles.soldText}>Vendidas: {soldGra}</Text>
          <Text style={styles.remText}>Quedaron: {route.remaining_paca_gra}</Text>
        </View>
        <View style={[styles.tableRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.prodName}>Baldes</Text>
          <Text style={styles.soldText}>Vendidos: {soldBalde}</Text>
          <Text style={styles.remText}>Quedaron: {route.remaining_balde}</Text>
        </View>
      </View>

      {message ? <Text style={styles.feedback}>{message}</Text> : null}

      {route.status === ROUTE_STATUS.IN_PROGRESS ? (
        <PrimaryButton
          title="Finalizar Ruta del Día"
          variant="secondary"
          onPress={handleFinishRoute}
          style={{ marginBottom: 16 }}
        />
      ) : null}

      <Text style={styles.sectionTitle}>Historial de lugares vendidos</Text>
      <View style={styles.card}>
        {sales.length === 0 ? (
          <Text style={styles.emptyText}>Todavía no has registrado ventas en esta ruta.</Text>
        ) : (
          sales.map((s) => (
            <View key={s.id} style={styles.saleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.salePlace}>{s.place_name}</Text>
                <Text style={styles.saleMeta}>
                  {formatShortTime(s.sold_at)} · Peq:{s.paca_peq} Gra:{s.paca_gra} Bal:{s.balde}
                </Text>
              </View>
              <Text style={styles.saleTotal}>{formatCOP(s.total_amount)}</Text>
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
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    paddingVertical: 14,
    textAlign: 'center'
  },
  grid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14
  },
  settlementCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    padding: SPACING.md,
    marginBottom: 14
  },
  settlementTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 10
  },
  settleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4
  },
  settleLabel: {
    fontSize: 12.5,
    color: COLORS.textSecondary
  },
  settleVal: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  settleTotalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    marginTop: 8,
    paddingTop: 8
  },
  settleTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary
  },
  settleTotalVal: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    marginBottom: 14
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  prodName: {
    flex: 1.3,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  soldText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary
  },
  remText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'right'
  },
  feedback: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 10
  },
  saleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  salePlace: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary
  },
  saleMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  saleTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary
  }
});

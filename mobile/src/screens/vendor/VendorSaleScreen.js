import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StockCounterRow } from '../../components/StockCounterRow';
import { ROUTE_STATUS, SUGGESTED_ACANDI_PLACES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useNetwork } from '../../context/NetworkContext';
import { getInventoryLocal } from '../../services/inventory.service';
import { getTodayRoutes } from '../../services/route.service';
import { registerSaleLocal } from '../../services/sale.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { formatCOP } from '../../utils/format';

export function VendorSaleScreen({ refreshTrigger, onSaleRecorded }) {
  const { user } = useAuth();
  const { refreshQueueCount } = useNetwork();
  const [route, setRoute] = useState(null);
  const [products, setProducts] = useState([]);
  const [placeName, setPlaceName] = useState('');
  const [pacaPeq, setPacaPeq] = useState(0);
  const [pacaGra, setPacaGra] = useState(0);
  const [balde, setBalde] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);

  const loadData = useCallback(() => {
    const myRoutes = getTodayRoutes(user.id);
    setRoute(myRoutes[0] || null);
    setProducts(getInventoryLocal());
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  const priceOf = (code, fallback) =>
    products.find((p) => p.code === code)?.unit_price || fallback;

  const estimatedTotal =
    pacaPeq * priceOf('paca_peq', 5000) +
    pacaGra * priceOf('paca_gra', 9000) +
    balde * priceOf('balde', 12000);

  function handleSaveSale() {
    setFeedback('');
    setIsError(false);
    try {
      const { updatedRoute, sale } = registerSaleLocal({
        routeId: route.id,
        user,
        placeName,
        pacaPeq,
        pacaGra,
        balde
      });

      setRoute(updatedRoute);
      setPlaceName('');
      setPacaPeq(0);
      setPacaGra(0);
      setBalde(0);
      refreshQueueCount();
      if (onSaleRecorded) onSaleRecorded();
      setFeedback(`Venta guardada en "${sale.place_name}" (${formatCOP(sale.total_amount)}).`);
    } catch (err) {
      setIsError(true);
      setFeedback(err.message);
    }
  }

  if (!route || route.status !== ROUTE_STATUS.IN_PROGRESS) {
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.card}>
          <Text style={styles.title}>Inicia tu ruta primero</Text>
          <Text style={styles.helper}>
            Ve a la pestaña "Mi Carga", ingresa los productos con los que sales e inicia la ruta.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>Lugar de la venta</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Barrio Centro, Planeta de..., Tienda El Sol"
          placeholderTextColor={COLORS.gray500}
          value={placeName}
          onChangeText={setPlaceName}
        />

        <View style={styles.chipsWrap}>
          {SUGGESTED_ACANDI_PLACES.map((place) => (
            <TouchableOpacity
              key={place}
              style={styles.placeChip}
              onPress={() => setPlaceName(place)}
            >
              <Text style={styles.placeChipText}>{place}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Productos vendidos</Text>
      <StockCounterRow
        label="Pacas Pequeñas"
        sublabel={`Te quedan: ${route.remaining_paca_peq} · ${formatCOP(priceOf('paca_peq', 5000))}`}
        value={pacaPeq}
        max={route.remaining_paca_peq}
        onChange={setPacaPeq}
      />
      <StockCounterRow
        label="Pacas Grandes"
        sublabel={`Te quedan: ${route.remaining_paca_gra} · ${formatCOP(priceOf('paca_gra', 9000))}`}
        value={pacaGra}
        max={route.remaining_paca_gra}
        onChange={setPacaGra}
      />
      <StockCounterRow
        label="Baldes de Agua"
        sublabel={`Te quedan: ${route.remaining_balde} · ${formatCOP(priceOf('balde', 12000))}`}
        value={balde}
        max={route.remaining_balde}
        onChange={setBalde}
      />

      <View style={styles.totalBar}>
        <Text style={styles.totalLabel}>Total a cobrar</Text>
        <Text style={styles.totalValue}>{formatCOP(estimatedTotal)}</Text>
      </View>

      {feedback ? (
        <Text style={[styles.feedback, isError && styles.feedbackError]}>{feedback}</Text>
      ) : null}

      <PrimaryButton title="Confirmar Venta" onPress={handleSaveSale} />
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
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    justifyContent: 'center'
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
    marginBottom: SPACING.md
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8
  },
  helper: {
    fontSize: 13,
    color: COLORS.textSecondary
  },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 10
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6
  },
  placeChip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full
  },
  placeChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8
  },
  totalBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: 4,
    marginBottom: 12
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary
  },
  feedback: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 10
  },
  feedbackError: {
    color: COLORS.danger
  }
});

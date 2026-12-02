import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StatCard } from '../../components/StatCard';
import { StockCounterRow } from '../../components/StockCounterRow';
import { useAuth } from '../../context/AuthContext';
import { useNetwork } from '../../context/NetworkContext';
import { getInventoryLocal } from '../../services/inventory.service';
import {
  getTodayProductions,
  reportProductionLocal
} from '../../services/production.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { formatShortTime } from '../../utils/format';

export function ProducerProductionScreen() {
  const { user } = useAuth();
  const { refreshQueueCount } = useNetwork();
  const [pacaPeq, setPacaPeq] = useState(10);
  const [pacaGra, setPacaGra] = useState(5);
  const [shiftNote, setShiftNote] = useState('');
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(() => {
    setProducts(getInventoryLocal());
    setHistory(getTodayProductions(user.id));
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleReport() {
    setFeedback('');
    try {
      reportProductionLocal({ user, pacaPeq, pacaGra, shiftNote });
      setPacaPeq(0);
      setPacaGra(0);
      setShiftNote('');
      refreshQueueCount();
      loadData();
      setFeedback('Producción sumada al stock disponible.');
    } catch (err) {
      setFeedback(err.message);
    }
  }

  const stockPeq = products.find((p) => p.code === 'paca_peq')?.stock_available ?? 0;
  const stockGra = products.find((p) => p.code === 'paca_gra')?.stock_available ?? 0;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Stock actual en planta</Text>
      <View style={styles.grid}>
        <StatCard label="Pacas Pequeñas" value={String(stockPeq)} hint="Disponibles" highlight />
        <StatCard label="Pacas Grandes" value={String(stockGra)} hint="Disponibles" highlight />
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 18 }]}>Reportar corte o producción</Text>
      <StockCounterRow
        label="Pacas Pequeñas fabricadas"
        sublabel="Aumenta el inventario disponible"
        value={pacaPeq}
        onChange={setPacaPeq}
      />
      <StockCounterRow
        label="Pacas Grandes fabricadas"
        sublabel="Aumenta el inventario disponible"
        value={pacaGra}
        onChange={setPacaGra}
      />

      <TextInput
        style={styles.input}
        placeholder="Nota del turno (opcional, ej: Corte mañana)"
        placeholderTextColor={COLORS.gray500}
        value={shiftNote}
        onChangeText={setShiftNote}
      />

      {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

      <PrimaryButton title="Guardar Producción" onPress={handleReport} />

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Mis reportes de hoy</Text>
      <View style={styles.card}>
        {history.length === 0 ? (
          <Text style={styles.empty}>Aún no has reportado producción hoy.</Text>
        ) : (
          history.map((item) => (
            <View key={item.id} style={styles.row}>
              <View>
                <Text style={styles.rowTitle}>
                  +{item.paca_peq} pequeñas · +{item.paca_gra} grandes
                </Text>
                <Text style={styles.rowSub}>
                  {formatShortTime(item.recorded_at)}
                  {item.shift_note ? ` · ${item.shift_note}` : ''}
                </Text>
              </View>
              <Text style={styles.badge}>Guardado</Text>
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
    marginBottom: 8
  },
  grid: {
    flexDirection: 'row',
    gap: 10
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 12
  },
  feedback: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 10
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  rowSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full
  },
  empty: {
    fontSize: 13,
    color: COLORS.textSecondary,
    paddingVertical: 14,
    textAlign: 'center'
  }
});

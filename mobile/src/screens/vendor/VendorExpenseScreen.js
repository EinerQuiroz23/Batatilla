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
import { ROUTE_STATUS } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useNetwork } from '../../context/NetworkContext';
import {
  getVendorExpensesToday,
  registerExpenseLocal
} from '../../services/expense.service';
import { getTodayRoutes } from '../../services/route.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { formatCOP, formatShortTime } from '../../utils/format';

const QUICK_CATEGORIES = [
  { key: 'mecanica', label: '🛠️ Pinchazo / Mecánica' },
  { key: 'gasolina', label: '⛽ Gasolina' },
  { key: 'repuesto', label: '⚙️ Repuesto / Manguera' },
  { key: 'otro', label: '⚠️ Otro contratiempo' }
];

export function VendorExpenseScreen({ refreshTrigger, onExpenseRecorded }) {
  const { user } = useAuth();
  const { refreshQueueCount } = useNetwork();
  const [route, setRoute] = useState(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('mecanica');
  const [expenses, setExpenses] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);

  const loadData = useCallback(() => {
    const myRoutes = getTodayRoutes(user.id);
    const myRoute = myRoutes[0] || null;
    setRoute(myRoute);
    if (myRoute) {
      setExpenses(getVendorExpensesToday(user.id, myRoute.id));
    }
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  function handleSaveExpense() {
    setFeedback('');
    setIsError(false);
    try {
      const saved = registerExpenseLocal({
        routeId: route.id,
        user,
        description,
        category,
        amount: Number(amount)
      });

      setDescription('');
      setAmount('');
      refreshQueueCount();
      loadData();
      if (onExpenseRecorded) onExpenseRecorded();
      setFeedback(`Gasto de ${formatCOP(saved.amount)} registrado. Se descuenta de tu liquidación.`);
    } catch (err) {
      setIsError(true);
      setFeedback(err.message);
    }
  }

  const totalSpent = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);

  if (!route) {
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.card}>
          <Text style={styles.title}>Sin ruta activa</Text>
          <Text style={styles.helper}>
            Debes tener una ruta asignada para reportar contratiempos o gastos del vehículo.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {/* Resumen del dinero de contratiempos */}
      <View style={styles.summaryBar}>
        <View>
          <Text style={styles.summaryLabel}>Total gastado en contratiempos hoy</Text>
          <Text style={styles.summaryHelper}>{expenses.length} reportes registrados</Text>
        </View>
        <Text style={styles.summaryValue}>{formatCOP(totalSpent)}</Text>
      </View>

      {/* Formulario de reporte */}
      <View style={styles.card}>
        <Text style={styles.title}>Reportar contratiempo o gasto</Text>
        <Text style={styles.helper}>
          Si se te pinchó la moto o motocarro, compraste gasolina o pagaste un arreglo, regístralo aquí para descontarlo del producido.
        </Text>

        <Text style={styles.inputLabel}>1. Tipo de contratiempo</Text>
        <View style={styles.catWrap}>
          {QUICK_CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.catChip, active && styles.catChipActive]}
                onPress={() => {
                  setCategory(cat.key);
                  if (!description) {
                    setDescription(cat.label.replace(/^.+?\s/, ''));
                  }
                }}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.inputLabel}>2. ¿Qué ocurrió? (Descripción)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Se pinchó la llanta trasera en Barrio Centro / 1 galón gasolina"
          placeholderTextColor={COLORS.gray500}
          value={description}
          onChangeText={setDescription}
        />

        <Text style={styles.inputLabel}>3. ¿Cuánto dinero se gastó? ($ COP)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: 15000"
          placeholderTextColor={COLORS.gray500}
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        {feedback ? (
          <Text style={[styles.feedback, isError && styles.feedbackError]}>{feedback}</Text>
        ) : null}

        <PrimaryButton title="Reportar Contratiempo" onPress={handleSaveExpense} />
      </View>

      {/* Historial de gastos del día */}
      <Text style={styles.sectionTitle}>Historial de contratiempos de hoy</Text>
      <View style={styles.card}>
        {expenses.length === 0 ? (
          <Text style={styles.emptyText}>No has reportado ningún contratiempo hoy. ¡Excelente jornada!</Text>
        ) : (
          expenses.map((e) => (
            <View key={e.id} style={styles.expenseRow}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.expenseDesc}>{e.description}</Text>
                <Text style={styles.expenseTime}>{formatShortTime(e.reported_at)} · Categoría: {e.category}</Text>
              </View>
              <Text style={styles.expenseAmount}>-{formatCOP(e.amount)}</Text>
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
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    justifyContent: 'center'
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B'
  },
  summaryHelper: {
    fontSize: 11,
    color: '#B91C1C',
    marginTop: 2
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#DC2626'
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
    marginBottom: 4
  },
  helper: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 12
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.gray700,
    marginBottom: 6,
    marginTop: 4
  },
  catWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12
  },
  catChip: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.full
  },
  catChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary
  },
  catText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray700
  },
  catTextActive: {
    color: COLORS.primary
  },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 12
  },
  feedback: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 10
  },
  feedbackError: {
    color: COLORS.danger
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 12
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  expenseDesc: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary
  },
  expenseTime: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  expenseAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.danger
  }
});

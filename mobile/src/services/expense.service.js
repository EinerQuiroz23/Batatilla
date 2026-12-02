import { getRouteByIdLocal } from '../repositories/route.repository';
import { getExpensesLocal, insertExpenseLocal } from '../repositories/expense.repository';
import { enqueueSyncOperation } from '../repositories/sync.repository';
import { createLocalId, getTodayISO } from '../utils/format';

export function getVendorExpensesToday(vendorId, routeId = null) {
  return getExpensesLocal({ date: getTodayISO(), vendorId, routeId });
}

export function registerExpenseLocal({
  routeId,
  user,
  description,
  category = 'mecanica',
  amount
}) {
  const cleanDesc = String(description || '').trim();
  if (!cleanDesc) {
    throw new Error('Describe el contratiempo (ej: Pinchazo, Gasolina, Repuesto).');
  }

  const numAmount = Math.max(0, Number(amount) || 0);
  if (numAmount <= 0) {
    throw new Error('Ingresa un valor gastado mayor a $0.');
  }

  const route = getRouteByIdLocal(routeId);
  if (!route) {
    throw new Error('Debes tener una ruta asignada para reportar contratiempos.');
  }

  const now = new Date().toISOString();
  const expense = {
    id: createLocalId('exp'),
    route_id: route.id,
    vendor_id: user.id,
    description: cleanDesc,
    category,
    amount: numAmount,
    reported_at: now,
    synced: 0
  };

  insertExpenseLocal(expense);

  enqueueSyncOperation({
    entityType: 'expense',
    entityId: expense.id,
    action: 'create',
    payload: expense
  });

  return expense;
}

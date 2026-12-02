import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';

export function getExpensesLocal({ date, routeId, vendorId } = {}) {
  if (isWebFallback()) {
    return (readWebState().route_expenses || [])
      .filter((e) => {
        const matchDate = !date || e.reported_at.slice(0, 10) === date;
        const matchRoute = !routeId || e.route_id === routeId;
        const matchVendor = !vendorId || e.vendor_id === vendorId;
        return matchDate && matchRoute && matchVendor;
      })
      .sort((a, b) => b.reported_at.localeCompare(a.reported_at));
  }

  const db = getNativeDb();
  const cond = [];
  const params = [];
  if (date) {
    cond.push('substr(reported_at, 1, 10) = ?');
    params.push(date);
  }
  if (routeId) {
    cond.push('route_id = ?');
    params.push(routeId);
  }
  if (vendorId) {
    cond.push('vendor_id = ?');
    params.push(vendorId);
  }
  const where = cond.length > 0 ? `WHERE ${cond.join(' AND ')}` : '';
  return db.getAllSync(`SELECT * FROM route_expenses ${where} ORDER BY reported_at DESC`, params);
}

export function insertExpenseLocal(expense) {
  if (isWebFallback()) {
    const state = readWebState();
    if (!state.route_expenses) state.route_expenses = [];
    state.route_expenses.unshift(expense);
    writeWebState(state);
    return expense;
  }

  getNativeDb().runSync(
    `INSERT OR REPLACE INTO route_expenses (
      id, route_id, vendor_id, description, category, amount, reported_at, synced
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      expense.id,
      expense.route_id,
      expense.vendor_id,
      expense.description,
      expense.category || 'otro',
      expense.amount,
      expense.reported_at,
      expense.synced ? 1 : 0
    ]
  );
  return expense;
}

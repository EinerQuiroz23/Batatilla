import crypto from 'node:crypto';
import { findExpenseById, findExpenses, insertExpense } from '../repository/expense.repository.js';
import { findRouteById } from '../repository/route.repository.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors.js';

export function listExpenses({ date, routeId, user }) {
  if (user.role === 'vendedor') {
    return findExpenses({ date, routeId, vendorId: user.id });
  }
  return findExpenses({ date, routeId });
}

export function registerExpense({ id, routeId, description, category = 'mecanica', amount, reportedAt }, user) {
  if (id) {
    const existing = findExpenseById(id);
    if (existing) return existing;
  }

  const route = findRouteById(routeId);
  if (!route) {
    throw new NotFoundError('Ruta no encontrada para registrar el contratiempo.');
  }

  if (user.role === 'vendedor' && route.vendor_id !== user.id) {
    throw new ForbiddenError('Solo puedes reportar contratiempos en tu ruta asignada.');
  }

  const cleanDesc = String(description || '').trim();
  if (!cleanDesc) {
    throw new BadRequestError('Describe el contratiempo o gasto ocurrido (ej: pinchazo, gasolina).');
  }

  const numAmount = Math.max(0, Number(amount) || 0);
  if (numAmount <= 0) {
    throw new BadRequestError('El valor del gasto debe ser mayor a 0.');
  }

  const now = new Date().toISOString();
  return insertExpense({
    id: id || `exp-${crypto.randomUUID().slice(0, 8)}`,
    routeId,
    vendorId: route.vendor_id,
    description: cleanDesc,
    category: category || 'otro',
    amount: numAmount,
    reportedAt: reportedAt || now,
    now
  });
}

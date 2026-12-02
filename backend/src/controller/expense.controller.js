import { listExpenses, registerExpense } from '../service/expense.service.js';
import { sendSuccess } from '../utils/response.js';

export function getExpenses(req, res, next) {
  try {
    const expenses = listExpenses({
      date: req.query.date,
      routeId: req.query.routeId,
      user: req.user
    });
    return sendSuccess(res, expenses, 'Contratiempos y gastos reportados.');
  } catch (error) {
    return next(error);
  }
}

export function postExpense(req, res, next) {
  try {
    const created = registerExpense(req.body, req.user);
    return sendSuccess(res, created, 'Contratiempo reportado y descontado.', 201);
  } catch (error) {
    return next(error);
  }
}

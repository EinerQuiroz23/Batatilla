import { getAllProductsLocal } from '../repositories/product.repository';
import { getProductionsByDateLocal } from '../repositories/production.repository';
import { getRoutesByDateLocal } from '../repositories/route.repository';
import { getSalesLocal } from '../repositories/sale.repository';
import { getExpensesLocal } from '../repositories/expense.repository';
import { getTodayISO } from '../utils/format';

export function getAdminDashboardLocal(date = getTodayISO()) {
  const products = getAllProductsLocal();
  const routes = getRoutesByDateLocal(date);
  const sales = getSalesLocal({ date });
  const expenses = getExpensesLocal({ date });
  const productions = getProductionsByDateLocal(date);

  const totalRevenue = sales.reduce((sum, s) => sum + (s.total_amount || 0), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const netCash = totalRevenue - totalExpenses;

  const totalPeqSold = sales.reduce((sum, s) => sum + (s.paca_peq || 0), 0);
  const totalGraSold = sales.reduce((sum, s) => sum + (s.paca_gra || 0), 0);
  const totalBaldeSold = sales.reduce((sum, s) => sum + (s.balde || 0), 0);

  const totalPeqProduced = productions.reduce((sum, p) => sum + (p.paca_peq || 0), 0);
  const totalGraProduced = productions.reduce((sum, p) => sum + (p.paca_gra || 0), 0);

  return {
    date,
    products,
    routes,
    sales,
    expenses,
    productions,
    metrics: {
      totalRevenue,
      totalExpenses,
      netCash,
      salesCount: sales.length,
      expensesCount: expenses.length,
      totalPeqSold,
      totalGraSold,
      totalBaldeSold,
      totalPeqProduced,
      totalGraProduced,
      activeRoutes: routes.filter((r) => r.status === 'en_ruta').length
    }
  };
}

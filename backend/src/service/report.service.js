import { findAllProducts } from '../repository/product.repository.js';
import { findAllProductions } from '../repository/production.repository.js';
import { findRoutes } from '../repository/route.repository.js';
import { findSales } from '../repository/sale.repository.js';
import { findExpenses } from '../repository/expense.repository.js';

export function getDashboardReport(date = new Date().toISOString().slice(0, 10)) {
  const products = findAllProducts();
  const routes = findRoutes({ routeDate: date });
  const sales = findSales({ date });
  const productions = findAllProductions({ date });
  const expenses = findExpenses({ date });

  const salesSummary = sales.reduce(
    (acc, item) => {
      acc.totalRevenue += item.total_amount;
      acc.pacaPeqSold += item.paca_peq;
      acc.pacaGraSold += item.paca_gra;
      acc.baldeSold += item.balde;
      acc.transactions += 1;
      return acc;
    },
    { totalRevenue: 0, pacaPeqSold: 0, pacaGraSold: 0, baldeSold: 0, transactions: 0 }
  );

  const expensesSummary = expenses.reduce(
    (acc, item) => {
      acc.totalExpenses += item.amount;
      acc.expensesCount += 1;
      return acc;
    },
    { totalExpenses: 0, expensesCount: 0 }
  );

  const productionSummary = productions.reduce(
    (acc, item) => {
      acc.pacaPeqProduced += item.paca_peq;
      acc.pacaGraProduced += item.paca_gra;
      acc.batches += 1;
      return acc;
    },
    { pacaPeqProduced: 0, pacaGraProduced: 0, batches: 0 }
  );

  return {
    date,
    inventory: products,
    salesSummary,
    expensesSummary,
    productionSummary,
    routesCount: {
      total: routes.length,
      asignadas: routes.filter((r) => r.status === 'asignada').length,
      enRuta: routes.filter((r) => r.status === 'en_ruta').length,
      finalizadas: routes.filter((r) => r.status === 'finalizada').length
    },
    recentSales: sales.slice(0, 10),
    recentExpenses: expenses.slice(0, 10),
    routes
  };
}

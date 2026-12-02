import { Router } from 'express';
import authRoutes from './auth.routes.js';
import inventoryRoutes from './inventory.routes.js';
import productionRoutes from './production.routes.js';
import reportRoutes from './report.routes.js';
import routeRoutes from './route.routes.js';
import saleRoutes from './sale.routes.js';
import sectorRoutes from './sector.routes.js';
import syncRoutes from './sync.routes.js';
import userRoutes from './user.routes.js';

import expenseRoutes from './expense.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'AGUA BATATILLA API',
    location: 'Acandí, Chocó, Colombia',
    timestamp: new Date().toISOString()
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/sectors', sectorRoutes);
router.use('/routes', routeRoutes);
router.use('/productions', productionRoutes);
router.use('/sales', saleRoutes);
router.use('/expenses', expenseRoutes);
router.use('/reports', reportRoutes);
router.use('/sync', syncRoutes);

export default router;

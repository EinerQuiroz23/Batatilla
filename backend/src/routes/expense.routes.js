import { Router } from 'express';
import { getExpenses, postExpense } from '../controller/expense.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';
import { requireFields } from '../middleware/validate.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', authorizeRoles('admin', 'vendedor'), getExpenses);
router.post(
  '/',
  authorizeRoles('admin', 'vendedor'),
  requireFields(['routeId', 'description', 'amount']),
  postExpense
);

export default router;

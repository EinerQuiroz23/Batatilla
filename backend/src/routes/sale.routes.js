import { Router } from 'express';
import { getSales, postSale } from '../controller/sale.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';
import { requireFields } from '../middleware/validate.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', authorizeRoles('admin', 'vendedor'), getSales);
router.post('/', authorizeRoles('admin', 'vendedor'), requireFields(['routeId', 'placeName']), postSale);

export default router;

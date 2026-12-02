import { Router } from 'express';
import { getInventory, patchProduct } from '../controller/inventory.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', getInventory);
router.patch('/:code', authorizeRoles('admin'), patchProduct);

export default router;

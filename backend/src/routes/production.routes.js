import { Router } from 'express';
import { getProductions, postProduction } from '../controller/production.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', authorizeRoles('admin', 'productor'), getProductions);
router.post('/', authorizeRoles('admin', 'productor'), postProduction);

export default router;

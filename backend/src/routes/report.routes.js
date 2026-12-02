import { Router } from 'express';
import { getDashboard } from '../controller/report.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));
router.get('/dashboard', getDashboard);

export default router;

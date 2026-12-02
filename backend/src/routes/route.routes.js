import { Router } from 'express';
import {
  listRoutes,
  postFinishRoute,
  postRoute,
  postStartRoute
} from '../controller/route.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';
import { requireFields } from '../middleware/validate.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', authorizeRoles('admin', 'vendedor'), listRoutes);
router.post('/', authorizeRoles('admin'), requireFields(['vendorId', 'sectorId']), postRoute);
router.post('/:id/start', authorizeRoles('admin', 'vendedor'), postStartRoute);
router.post('/:id/finish', authorizeRoles('admin', 'vendedor'), postFinishRoute);

export default router;

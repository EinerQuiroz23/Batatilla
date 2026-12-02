import { Router } from 'express';
import { getSectors } from '../controller/sector.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', getSectors);

export default router;

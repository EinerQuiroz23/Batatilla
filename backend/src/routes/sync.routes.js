import { Router } from 'express';
import { getSyncPull, postSyncPush } from '../controller/sync.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.post('/push', postSyncPush);
router.get('/pull', getSyncPull);

export default router;

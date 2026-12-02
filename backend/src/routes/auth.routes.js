import { Router } from 'express';
import { login, me } from '../controller/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireFields } from '../middleware/validate.middleware.js';

const router = Router();

router.post('/login', requireFields(['username', 'password']), login);
router.get('/me', authenticate, me);

export default router;

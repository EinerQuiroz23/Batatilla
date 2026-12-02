import { Router } from 'express';
import { getUsers, patchUser, postUser } from '../controller/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';
import { requireFields } from '../middleware/validate.middleware.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));
router.get('/', getUsers);
router.post('/', requireFields(['username', 'fullName', 'password', 'role']), postUser);
router.patch('/:id', patchUser);

export default router;

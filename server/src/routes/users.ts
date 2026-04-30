import { Router } from 'express';
import { getMe, updateMe } from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/me', getMe);
router.put('/me', updateMe);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import { createSettlement, getSettlements } from '../controllers/settlementController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
router.use(authenticate);

router.post('/groups/:id/settle',
  [body('fromUserId').notEmpty(), body('toUserId').notEmpty(), body('amount').isNumeric()],
  validate, createSettlement
);
router.get('/groups/:id/settlements', getSettlements);

export default router;

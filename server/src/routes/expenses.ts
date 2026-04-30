import { Router } from 'express';
import { body } from 'express-validator';
import {
  createExpense, getExpenses, updateExpense, deleteExpense,
  getBalances, getSimplifiedBalances, getAnalytics
} from '../controllers/expenseController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

// Routes mounted at /api/groups
const router = Router();
router.use(authenticate);

router.post('/:groupId/expenses',
  [body('amount').isNumeric(), body('description').notEmpty(), body('paidBy').notEmpty()],
  validate, createExpense
);
router.get('/:groupId/expenses', getExpenses);
router.get('/:id/balances', getBalances);
router.get('/:id/balances/simplified', getSimplifiedBalances);
router.get('/:id/analytics', getAnalytics);

export default router;

// Routes mounted at /api/expenses  (edit/delete a single expense by id)
export const expenseItemRouter = Router();
expenseItemRouter.use(authenticate);
expenseItemRouter.put('/:id', updateExpense);
expenseItemRouter.delete('/:id', deleteExpense);

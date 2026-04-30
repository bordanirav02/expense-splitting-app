import { Router } from 'express';
import { body } from 'express-validator';
import {
  createGroup, getGroups, getGroup, updateGroup, deleteGroup, inviteMember, removeMember
} from '../controllers/groupController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
router.use(authenticate);

router.post('/', [body('name').notEmpty()], validate, createGroup);
router.get('/', getGroups);
router.get('/:id', getGroup);
router.put('/:id', updateGroup);
router.delete('/:id', deleteGroup);
router.post('/:id/invite', [body('email').isEmail()], validate, inviteMember);
router.delete('/:id/members/:userId', removeMember);

export default router;

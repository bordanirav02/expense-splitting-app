import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../lib/prisma';
import { calculateBalances } from '../utils/balanceCalculator';

export const createGroup = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, description } = req.body;
    const userId = req.user!.id;
    const group = await prisma.group.create({
      data: {
        name, description, createdBy: userId,
        members: { create: [{ userId, role: 'admin' }] },
      },
      include: { members: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } } } },
    });
    res.status(201).json({ success: true, data: group });
  } catch (err) { next(err); }
};

export const getGroups = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const groups = await prisma.group.findMany({
      where: { members: { some: { userId } } },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } } },
        _count: { select: { members: true } },
        expenses: { include: { splits: true } },
      },
    });

    const result = groups.map((g) => {
      const balances = calculateBalances(g.expenses.map(e => ({
        paidBy: e.paidBy,
        splits: e.splits.map(s => ({ userId: s.userId, amountOwed: Number(s.amountOwed), isSettled: s.isSettled })),
      })));
      const myBalance = balances.reduce((sum, b) => {
        if (b.toUserId === userId) return sum + b.amount;
        if (b.fromUserId === userId) return sum - b.amount;
        return sum;
      }, 0);
      return {
        id: g.id, name: g.name, description: g.description, createdAt: g.createdAt,
        memberCount: g._count.members, myBalance: Number(myBalance.toFixed(2)),
        members: g.members.map(m => m.user),
      };
    });
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const getGroup = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const group = await prisma.group.findUnique({
      where: { id },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } } },
        creator: { select: { id: true, name: true, email: true } },
      },
    });
    if (!group) { res.status(404).json({ success: false, message: 'Group not found' }); return; }
    const isMember = group.members.some(m => m.userId === userId);
    if (!isMember) { res.status(403).json({ success: false, message: 'Not a member' }); return; }
    res.json({ success: true, data: group });
  } catch (err) { next(err); }
};

export const updateGroup = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const member = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: id, userId } } });
    if (!member || member.role !== 'admin') { res.status(403).json({ success: false, message: 'Admin only' }); return; }
    const { name, description } = req.body;
    const group = await prisma.group.update({ where: { id }, data: { ...(name && { name }), ...(description !== undefined && { description }) } });
    res.json({ success: true, data: group });
  } catch (err) { next(err); }
};

export const deleteGroup = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const member = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: id, userId } } });
    if (!member || member.role !== 'admin') { res.status(403).json({ success: false, message: 'Admin only' }); return; }
    const expenses = await prisma.expense.findMany({ where: { groupId: id }, include: { splits: true } });
    const balances = calculateBalances(expenses.map(e => ({
      paidBy: e.paidBy,
      splits: e.splits.map(s => ({ userId: s.userId, amountOwed: Number(s.amountOwed), isSettled: s.isSettled })),
    })));
    if (balances.length > 0) { res.status(400).json({ success: false, message: 'Settle all balances before deleting' }); return; }
    await prisma.group.delete({ where: { id } });
    res.json({ success: true, message: 'Group deleted' });
  } catch (err) { next(err); }
};

export const inviteMember = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    const existing = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: id, userId: user.id } } });
    if (existing) { res.status(400).json({ success: false, message: 'Already a member' }); return; }
    await prisma.groupMember.create({ data: { groupId: id, userId: user.id, role: 'member' } });
    res.json({ success: true, message: 'Member added', data: { id: user.id, name: user.name, email: user.email } });
  } catch (err) { next(err); }
};

export const removeMember = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id, userId: targetId } = req.params;
    const requesterId = req.user!.id;
    const requester = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: id, userId: requesterId } } });
    if (!requester || requester.role !== 'admin') { res.status(403).json({ success: false, message: 'Admin only' }); return; }
    // Check balance
    const expenses = await prisma.expense.findMany({ where: { groupId: id }, include: { splits: { where: { userId: targetId } } } });
    const hasBalance = expenses.some(e => e.splits.some(s => !s.isSettled && Number(s.amountOwed) > 0));
    if (hasBalance) { res.status(400).json({ success: false, message: 'Settle balance before removing' }); return; }
    await prisma.groupMember.delete({ where: { groupId_userId: { groupId: id, userId: targetId } } });
    res.json({ success: true, message: 'Member removed' });
  } catch (err) { next(err); }
};

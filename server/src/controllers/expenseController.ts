import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../lib/prisma';
import { calculateEqualSplit, calculateCustomSplit, calculatePercentSplit } from '../utils/splitCalculator';
import { calculateBalances, simplifyDebts } from '../utils/balanceCalculator';

export const createExpense = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId } = req.params;
    const { amount, description, category, splitType, paidBy, splits, date } = req.body;
    const totalAmount = Number(amount);

    let splitResults;
    if (splitType === 'equal') {
      const members = await prisma.groupMember.findMany({ where: { groupId }, select: { userId: true } });
      splitResults = calculateEqualSplit(totalAmount, members.map(m => m.userId));
    } else if (splitType === 'custom') {
      splitResults = calculateCustomSplit(splits, totalAmount);
    } else if (splitType === 'percent') {
      splitResults = calculatePercentSplit(splits, totalAmount);
    } else {
      res.status(400).json({ success: false, message: 'Invalid splitType' }); return;
    }

    const expense = await prisma.expense.create({
      data: {
        groupId, paidBy, amount: totalAmount, description,
        category: category || 'other',
        splitType: splitType || 'equal',
        date: date ? new Date(date) : new Date(),
        splits: { create: splitResults.map(s => ({ userId: s.userId, amountOwed: s.amountOwed })) },
      },
      include: { splits: true, payer: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    });
    res.status(201).json({ success: true, data: expense });
  } catch (err: any) {
    if (err.message?.includes('must equal') || err.message?.includes('must sum')) {
      res.status(400).json({ success: false, message: err.message }); return;
    }
    next(err);
  }
};

export const getExpenses = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId } = req.params;
    const { page = '1', limit = '20', category, startDate, endDate } = req.query as any;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where: any = { groupId };
    if (category) where.category = category;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }
    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { date: 'desc' },
        include: {
          payer: { select: { id: true, name: true, email: true, avatarUrl: true } },
          splits: { include: { user: { select: { id: true, name: true, email: true } } } },
        },
      }),
      prisma.expense.count({ where }),
    ]);
    res.json({ success: true, data: expenses, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) { next(err); }
};

export const updateExpense = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { amount, description, category, splitType, paidBy, splits, date } = req.body;
    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense) { res.status(404).json({ success: false, message: 'Expense not found' }); return; }
    const totalAmount = amount ? Number(amount) : Number(expense.amount);
    const newSplitType = splitType || expense.splitType;

    await prisma.expenseSplit.deleteMany({ where: { expenseId: id } });

    let splitResults;
    if (newSplitType === 'equal') {
      const members = await prisma.groupMember.findMany({ where: { groupId: expense.groupId }, select: { userId: true } });
      splitResults = calculateEqualSplit(totalAmount, members.map(m => m.userId));
    } else if (newSplitType === 'custom') {
      splitResults = calculateCustomSplit(splits, totalAmount);
    } else {
      splitResults = calculatePercentSplit(splits, totalAmount);
    }

    const updated = await prisma.expense.update({
      where: { id },
      data: {
        ...(amount && { amount: totalAmount }),
        ...(description && { description }),
        ...(category && { category }),
        ...(splitType && { splitType }),
        ...(paidBy && { paidBy }),
        ...(date && { date: new Date(date) }),
        splits: { create: splitResults.map(s => ({ userId: s.userId, amountOwed: s.amountOwed })) },
      },
      include: { splits: true, payer: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    });
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

export const deleteExpense = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.expense.delete({ where: { id } });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) { next(err); }
};

export const getBalances = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const expenses = await prisma.expense.findMany({
      where: { groupId: id },
      include: { splits: true },
    });
    const balances = calculateBalances(expenses.map(e => ({
      paidBy: e.paidBy,
      splits: e.splits.map(s => ({ userId: s.userId, amountOwed: Number(s.amountOwed), isSettled: s.isSettled })),
    })));

    // Enrich with user info
    const userIds = [...new Set(balances.flatMap(b => [b.fromUserId, b.toUserId]))];
    const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true, avatarUrl: true } });
    const userMap = Object.fromEntries(users.map(u => [u.id, u]));

    const enriched = balances.map(b => ({
      ...b,
      fromUser: userMap[b.fromUserId],
      toUser: userMap[b.toUserId],
    }));
    res.json({ success: true, data: enriched });
  } catch (err) { next(err); }
};

export const getSimplifiedBalances = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const expenses = await prisma.expense.findMany({
      where: { groupId: id },
      include: { splits: true },
    });
    const balances = calculateBalances(expenses.map(e => ({
      paidBy: e.paidBy,
      splits: e.splits.map(s => ({ userId: s.userId, amountOwed: Number(s.amountOwed), isSettled: s.isSettled })),
    })));
    const simplified = simplifyDebts(balances);

    const userIds = [...new Set(simplified.flatMap(b => [b.fromUserId, b.toUserId]))];
    const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true, avatarUrl: true } });
    const userMap = Object.fromEntries(users.map(u => [u.id, u]));

    const enriched = simplified.map(b => ({
      ...b,
      fromUser: userMap[b.fromUserId],
      toUser: userMap[b.toUserId],
    }));
    res.json({ success: true, data: enriched });
  } catch (err) { next(err); }
};

export const getAnalytics = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const expenses = await prisma.expense.findMany({
      where: { groupId: id },
      include: { splits: { include: { user: { select: { id: true, name: true } } } }, payer: { select: { id: true, name: true } } },
    });

    const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    const categoryMap: Record<string, { count: number; total: number }> = {};
    for (const e of expenses) {
      if (!categoryMap[e.category]) categoryMap[e.category] = { count: 0, total: 0 };
      categoryMap[e.category].count++;
      categoryMap[e.category].total += Number(e.amount);
    }
    const byCategory = Object.entries(categoryMap).map(([category, data]) => ({ category, ...data }));

    const memberMap: Record<string, { name: string; paid: number; owes: number }> = {};
    for (const e of expenses) {
      if (!memberMap[e.paidBy]) memberMap[e.paidBy] = { name: e.payer.name, paid: 0, owes: 0 };
      memberMap[e.paidBy].paid += Number(e.amount);
      for (const s of e.splits) {
        if (!memberMap[s.userId]) memberMap[s.userId] = { name: s.user.name, paid: 0, owes: 0 };
        memberMap[s.userId].owes += Number(s.amountOwed);
      }
    }
    const byMember = Object.entries(memberMap).map(([userId, data]) => ({ userId, ...data }));

    const monthlyMap: Record<string, number> = {};
    for (const e of expenses) {
      const key = `${e.date.getFullYear()}-${String(e.date.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + Number(e.amount);
    }
    const monthlySpending = Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, total]) => ({ month, total }));

    res.json({ success: true, data: { totalSpent, byCategory, byMember, monthlySpending } });
  } catch (err) { next(err); }
};

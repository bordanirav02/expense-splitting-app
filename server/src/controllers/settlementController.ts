import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

export const createSettlement = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id: groupId } = req.params;
    const { fromUserId, toUserId, amount } = req.body;
    const settlement = await prisma.settlement.create({
      data: { groupId, fromUserId, toUserId, amount: Number(amount) },
      include: {
        fromUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
        toUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
    });
    res.status(201).json({ success: true, data: settlement });
  } catch (err) { next(err); }
};

export const getSettlements = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id: groupId } = req.params;
    const settlements = await prisma.settlement.findMany({
      where: { groupId },
      include: {
        fromUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
        toUser: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
      orderBy: { settledAt: 'desc' },
    });
    res.json({ success: true, data: settlements });
  } catch (err) { next(err); }
};

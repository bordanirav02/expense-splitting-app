export interface Balance {
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export interface NetBalance {
  userId: string;
  amount: number; // positive = owed money, negative = owes money
}

export function calculateBalances(
  expenses: Array<{
    paidBy: string;
    splits: Array<{ userId: string; amountOwed: number; isSettled: boolean }>;
  }>
): Balance[] {
  const netMap: Record<string, Record<string, number>> = {};

  for (const expense of expenses) {
    for (const split of expense.splits) {
      if (split.isSettled) continue;
      if (split.userId === expense.paidBy) continue;

      const amount = Number(split.amountOwed);
      if (!netMap[split.userId]) netMap[split.userId] = {};
      if (!netMap[split.userId][expense.paidBy]) netMap[split.userId][expense.paidBy] = 0;
      netMap[split.userId][expense.paidBy] += amount;
    }
  }

  const balances: Balance[] = [];
  for (const [fromUserId, toMap] of Object.entries(netMap)) {
    for (const [toUserId, amount] of Object.entries(toMap)) {
      if (amount > 0.001) {
        balances.push({ fromUserId, toUserId, amount: Number(amount.toFixed(2)) });
      }
    }
  }
  return balances;
}

export function simplifyDebts(balances: Balance[]): Balance[] {
  const netMap: Record<string, number> = {};

  for (const b of balances) {
    netMap[b.fromUserId] = (netMap[b.fromUserId] || 0) - b.amount;
    netMap[b.toUserId] = (netMap[b.toUserId] || 0) + b.amount;
  }

  const creditors: { userId: string; amount: number }[] = [];
  const debtors: { userId: string; amount: number }[] = [];

  for (const [userId, amount] of Object.entries(netMap)) {
    if (amount > 0.001) creditors.push({ userId, amount });
    else if (amount < -0.001) debtors.push({ userId, amount: -amount });
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const simplified: Balance[] = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const credit = creditors[ci];
    const debt = debtors[di];
    const amount = Math.min(credit.amount, debt.amount);

    simplified.push({
      fromUserId: debt.userId,
      toUserId: credit.userId,
      amount: Number(amount.toFixed(2)),
    });

    credit.amount -= amount;
    debt.amount -= amount;

    if (credit.amount < 0.001) ci++;
    if (debt.amount < 0.001) di++;
  }

  return simplified;
}

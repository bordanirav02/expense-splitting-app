export interface SplitResult {
  userId: string;
  amountOwed: number;
}

export function calculateEqualSplit(amount: number, userIds: string[]): SplitResult[] {
  const perPerson = Number((amount / userIds.length).toFixed(2));
  const results = userIds.map((userId) => ({ userId, amountOwed: perPerson }));
  // Handle rounding: adjust last person
  const total = results.reduce((sum, r) => sum + r.amountOwed, 0);
  const diff = Number((amount - total).toFixed(2));
  if (diff !== 0) results[results.length - 1].amountOwed = Number((results[results.length - 1].amountOwed + diff).toFixed(2));
  return results;
}

export function calculateCustomSplit(splits: { userId: string; amount: number }[], totalAmount: number): SplitResult[] {
  const sum = splits.reduce((acc, s) => acc + s.amount, 0);
  if (Math.abs(sum - totalAmount) > 0.01) {
    throw new Error(`Split amounts (${sum}) must equal total amount (${totalAmount})`);
  }
  return splits.map((s) => ({ userId: s.userId, amountOwed: s.amount }));
}

export function calculatePercentSplit(splits: { userId: string; percent: number }[], totalAmount: number): SplitResult[] {
  const totalPercent = splits.reduce((acc, s) => acc + s.percent, 0);
  if (Math.abs(totalPercent - 100) > 0.01) {
    throw new Error(`Percentages must sum to 100, got ${totalPercent}`);
  }
  return splits.map((s) => ({
    userId: s.userId,
    amountOwed: Number(((s.percent / 100) * totalAmount).toFixed(2)),
  }));
}

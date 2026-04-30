import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const password1 = await bcrypt.hash('password123', 10);
  const password2 = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      password: password1,
      name: 'Alice Johnson',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      password: password2,
      name: 'Bob Smith',
    },
  });

  console.log('Created users:', user1.email, user2.email);

  const group = await prisma.group.create({
    data: {
      name: 'Roommates',
      description: 'Shared apartment expenses',
      createdBy: user1.id,
      members: {
        create: [
          { userId: user1.id, role: 'admin' },
          { userId: user2.id, role: 'member' },
        ],
      },
    },
  });

  console.log('Created group:', group.name);

  const expensesData = [
    { description: 'Monthly Rent', amount: 1500, category: 'rent', paidBy: user1.id },
    { description: 'Electricity Bill', amount: 80, category: 'utilities', paidBy: user2.id },
    { description: 'Groceries', amount: 120, category: 'food', paidBy: user1.id },
    { description: 'Netflix', amount: 15, category: 'entertainment', paidBy: user2.id },
    { description: 'Internet', amount: 60, category: 'utilities', paidBy: user1.id },
  ];

  for (const expData of expensesData) {
    const splitAmount = Number(expData.amount) / 2;
    await prisma.expense.create({
      data: {
        groupId: group.id,
        paidBy: expData.paidBy,
        amount: expData.amount,
        description: expData.description,
        category: expData.category,
        splitType: 'equal',
        splits: {
          create: [
            { userId: user1.id, amountOwed: splitAmount },
            { userId: user2.id, amountOwed: splitAmount },
          ],
        },
      },
    });
  }

  console.log('Created 5 sample expenses');
  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

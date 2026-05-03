import type { Account, Transaction, Budget } from './types';

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function thisMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

function lastMonth(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
}

export const SAMPLE_ACCOUNTS: Account[] = [
  { id: 'acc1', name: 'Chase Checking', type: 'checking', balance: 3240.5, institution: 'Chase' },
  { id: 'acc2', name: 'Marcus Savings', type: 'savings', balance: 12800.0, institution: 'Goldman Sachs' },
  { id: 'acc3', name: 'Chase Sapphire', type: 'credit', balance: -1450.3, institution: 'Chase' },
  { id: 'acc4', name: 'Vanguard Brokerage', type: 'investment', balance: 28500.0, institution: 'Vanguard' },
  { id: 'acc5', name: 'Auto Loan', type: 'loan', balance: -8200.0, institution: 'Capital One' },
];

export const SAMPLE_TRANSACTIONS: Transaction[] = [
  // This month — income
  { id: 't1', accountId: 'acc1', amount: 4500, category: 'Income', description: 'Monthly Salary', date: daysAgo(1), type: 'income' },
  { id: 't2', accountId: 'acc1', amount: 350, category: 'Income', description: 'Freelance Project', date: daysAgo(5), type: 'income' },

  // This month — housing
  { id: 't3', accountId: 'acc1', amount: 1450, category: 'Housing', description: 'Rent', date: daysAgo(2), type: 'expense' },
  { id: 't4', accountId: 'acc1', amount: 45, category: 'Utilities', description: 'Internet', date: daysAgo(3), type: 'expense' },
  { id: 't5', accountId: 'acc1', amount: 110, category: 'Utilities', description: 'Electric Bill', date: daysAgo(7), type: 'expense' },

  // This month — food
  { id: 't6', accountId: 'acc3', amount: 78.5, category: 'Food & Dining', description: 'Whole Foods', date: daysAgo(1), type: 'expense' },
  { id: 't7', accountId: 'acc3', amount: 32.4, category: 'Food & Dining', description: 'Chipotle', date: daysAgo(3), type: 'expense' },
  { id: 't8', accountId: 'acc3', amount: 56.2, category: 'Food & Dining', description: 'Trader Joe\'s', date: daysAgo(6), type: 'expense' },
  { id: 't9', accountId: 'acc3', amount: 87.0, category: 'Food & Dining', description: 'Dinner with friends', date: daysAgo(8), type: 'expense' },

  // This month — transportation
  { id: 't10', accountId: 'acc3', amount: 62.0, category: 'Transportation', description: 'Gas Station', date: daysAgo(4), type: 'expense' },
  { id: 't11', accountId: 'acc3', amount: 28.5, category: 'Transportation', description: 'Uber', date: daysAgo(9), type: 'expense' },

  // This month — entertainment
  { id: 't12', accountId: 'acc3', amount: 15.99, category: 'Subscriptions', description: 'Netflix', date: daysAgo(5), type: 'expense' },
  { id: 't13', accountId: 'acc3', amount: 9.99, category: 'Subscriptions', description: 'Spotify', date: daysAgo(5), type: 'expense' },
  { id: 't14', accountId: 'acc1', amount: 55.0, category: 'Entertainment', description: 'Concert Tickets', date: daysAgo(10), type: 'expense' },

  // This month — shopping
  { id: 't15', accountId: 'acc3', amount: 142.3, category: 'Shopping', description: 'Amazon', date: daysAgo(2), type: 'expense' },
  { id: 't16', accountId: 'acc3', amount: 89.0, category: 'Shopping', description: 'Target', date: daysAgo(11), type: 'expense' },

  // This month — healthcare
  { id: 't17', accountId: 'acc1', amount: 30.0, category: 'Healthcare', description: 'Copay — Doctor', date: daysAgo(7), type: 'expense' },

  // This month — personal care
  { id: 't18', accountId: 'acc3', amount: 45.0, category: 'Personal Care', description: 'Haircut', date: daysAgo(12), type: 'expense' },

  // This month — savings transfer
  { id: 't19', accountId: 'acc2', amount: 300, category: 'Savings', description: 'Monthly savings transfer', date: daysAgo(2), type: 'income' },

  // Last month — income
  { id: 't20', accountId: 'acc1', amount: 4500, category: 'Income', description: 'Monthly Salary', date: `${lastMonth()}-01`, type: 'income' },

  // Last month — expenses
  { id: 't21', accountId: 'acc1', amount: 1450, category: 'Housing', description: 'Rent', date: `${lastMonth()}-02`, type: 'expense' },
  { id: 't22', accountId: 'acc3', amount: 95.4, category: 'Food & Dining', description: 'Whole Foods', date: `${lastMonth()}-05`, type: 'expense' },
  { id: 't23', accountId: 'acc3', amount: 44.2, category: 'Food & Dining', description: 'Restaurants', date: `${lastMonth()}-08`, type: 'expense' },
  { id: 't24', accountId: 'acc3', amount: 58.0, category: 'Transportation', description: 'Gas Station', date: `${lastMonth()}-10`, type: 'expense' },
  { id: 't25', accountId: 'acc1', amount: 110, category: 'Utilities', description: 'Electric Bill', date: `${lastMonth()}-12`, type: 'expense' },
  { id: 't26', accountId: 'acc3', amount: 15.99, category: 'Subscriptions', description: 'Netflix', date: `${lastMonth()}-15`, type: 'expense' },
  { id: 't27', accountId: 'acc3', amount: 9.99, category: 'Subscriptions', description: 'Spotify', date: `${lastMonth()}-15`, type: 'expense' },
  { id: 't28', accountId: 'acc3', amount: 210.0, category: 'Shopping', description: 'Amazon — work equipment', date: `${lastMonth()}-18`, type: 'expense' },
  { id: 't29', accountId: 'acc1', amount: 60.0, category: 'Healthcare', description: 'Pharmacy', date: `${lastMonth()}-20`, type: 'expense' },
  { id: 't30', accountId: 'acc2', amount: 300, category: 'Savings', description: 'Monthly savings transfer', date: `${lastMonth()}-01`, type: 'income' },
];

export const SAMPLE_BUDGETS: Budget[] = [
  { id: 'b1', category: 'Housing', monthlyLimit: 1500, month: thisMonth() },
  { id: 'b2', category: 'Food & Dining', monthlyLimit: 400, month: thisMonth() },
  { id: 'b3', category: 'Transportation', monthlyLimit: 200, month: thisMonth() },
  { id: 'b4', category: 'Utilities', monthlyLimit: 200, month: thisMonth() },
  { id: 'b5', category: 'Entertainment', monthlyLimit: 150, month: thisMonth() },
  { id: 'b6', category: 'Shopping', monthlyLimit: 250, month: thisMonth() },
  { id: 'b7', category: 'Healthcare', monthlyLimit: 100, month: thisMonth() },
  { id: 'b8', category: 'Subscriptions', monthlyLimit: 50, month: thisMonth() },
];

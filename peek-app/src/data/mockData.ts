import type { Account, Transaction, Bill, Subscription, MonthlySpend } from '../types';

export const accounts: Account[] = [
  {
    id: 'acc1',
    name: 'Current Account',
    type: 'current',
    bank: 'Barclays',
    balance: 2847.53,
    available: 2847.53,
    lastUpdated: '2026-05-04T09:15:00',
    color: '#1C5FAD',
    accountNumber: '****4521',
  },
  {
    id: 'acc2',
    name: 'Savings Pot',
    type: 'savings',
    bank: 'Monzo',
    balance: 5200.0,
    available: 5200.0,
    lastUpdated: '2026-05-04T09:15:00',
    color: '#FF5E3A',
    accountNumber: '****8834',
  },
  {
    id: 'acc3',
    name: 'Credit Card',
    type: 'credit',
    bank: 'NatWest',
    balance: -342.17,
    available: 1657.83,
    lastUpdated: '2026-05-04T08:00:00',
    color: '#8B5CF6',
    accountNumber: '****2209',
  },
  {
    id: 'acc4',
    name: 'Stocks & Shares ISA',
    type: 'investment',
    bank: 'Lloyds',
    balance: 12500.0,
    lastUpdated: '2026-05-03T18:30:00',
    color: '#059669',
    accountNumber: '****6677',
  },
];

export const transactions: Transaction[] = [
  // May 2026
  { id: 't1', accountId: 'acc1', merchant: 'Tesco', amount: -47.23, date: '2026-05-04', category: 'groceries', type: 'debit' },
  { id: 't2', accountId: 'acc1', merchant: 'Salary — ACME Ltd', amount: 2800.0, date: '2026-05-01', category: 'income', type: 'credit' },
  { id: 't3', accountId: 'acc3', merchant: 'Netflix', amount: -17.99, date: '2026-05-01', category: 'subscriptions', type: 'debit' },
  { id: 't4', accountId: 'acc1', merchant: 'TfL', amount: -12.4, date: '2026-05-03', category: 'transport', type: 'debit' },
  { id: 't5', accountId: 'acc3', merchant: 'ASOS', amount: -89.99, date: '2026-05-02', category: 'shopping', type: 'debit' },
  { id: 't6', accountId: 'acc1', merchant: 'Costa Coffee', amount: -4.85, date: '2026-05-04', category: 'dining', type: 'debit' },
  { id: 't7', accountId: 'acc1', merchant: 'British Gas', amount: -72.0, date: '2026-05-02', category: 'utilities', type: 'debit' },
  { id: 't8', accountId: 'acc1', merchant: "Sainsbury's", amount: -38.54, date: '2026-05-03', category: 'groceries', type: 'debit' },
  { id: 't9', accountId: 'acc3', merchant: 'Spotify', amount: -11.99, date: '2026-05-01', category: 'subscriptions', type: 'debit' },
  { id: 't10', accountId: 'acc1', merchant: "McDonald's", amount: -9.75, date: '2026-05-02', category: 'dining', type: 'debit' },
  { id: 't11', accountId: 'acc1', merchant: 'Boots', amount: -23.4, date: '2026-05-01', category: 'health', type: 'debit' },
  { id: 't12', accountId: 'acc3', merchant: 'Amazon', amount: -34.99, date: '2026-05-01', category: 'shopping', type: 'debit' },

  // April 2026
  { id: 't13', accountId: 'acc1', merchant: 'Salary — ACME Ltd', amount: 2800.0, date: '2026-04-01', category: 'income', type: 'credit' },
  { id: 't14', accountId: 'acc1', merchant: 'Tesco', amount: -52.11, date: '2026-04-27', category: 'groceries', type: 'debit' },
  { id: 't15', accountId: 'acc1', merchant: 'National Rail', amount: -67.5, date: '2026-04-15', category: 'transport', type: 'debit' },
  { id: 't16', accountId: 'acc3', merchant: 'Zara', amount: -119.0, date: '2026-04-20', category: 'shopping', type: 'debit' },
  { id: 't17', accountId: 'acc1', merchant: 'EDF Energy', amount: -68.0, date: '2026-04-03', category: 'utilities', type: 'debit' },
  { id: 't18', accountId: 'acc1', merchant: 'Wagamama', amount: -42.8, date: '2026-04-18', category: 'dining', type: 'debit' },
  { id: 't19', accountId: 'acc3', merchant: 'Disney+', amount: -13.99, date: '2026-04-01', category: 'subscriptions', type: 'debit' },
  { id: 't20', accountId: 'acc1', merchant: 'Freelance Income', amount: 450.0, date: '2026-04-22', category: 'income', type: 'credit' },

  // March 2026
  { id: 't21', accountId: 'acc1', merchant: 'Salary — ACME Ltd', amount: 2800.0, date: '2026-03-01', category: 'income', type: 'credit' },
  { id: 't22', accountId: 'acc1', merchant: 'Tesco', amount: -61.33, date: '2026-03-25', category: 'groceries', type: 'debit' },
  { id: 't23', accountId: 'acc1', merchant: 'Ryanair', amount: -189.0, date: '2026-03-10', category: 'travel', type: 'debit' },
  { id: 't24', accountId: 'acc3', merchant: 'Apple iCloud', amount: -14.99, date: '2026-03-01', category: 'subscriptions', type: 'debit' },
  { id: 't25', accountId: 'acc1', merchant: 'TfL', amount: -48.8, date: '2026-03-15', category: 'transport', type: 'debit' },
  { id: 't26', accountId: 'acc1', merchant: 'Lloyds Pharmacy', amount: -18.25, date: '2026-03-22', category: 'health', type: 'debit' },
  { id: 't27', accountId: 'acc1', merchant: 'BT Broadband', amount: -42.99, date: '2026-03-05', category: 'utilities', type: 'debit' },
  { id: 't28', accountId: 'acc3', merchant: 'IKEA', amount: -156.0, date: '2026-03-14', category: 'shopping', type: 'debit' },

  // February 2026
  { id: 't29', accountId: 'acc1', merchant: 'Salary — ACME Ltd', amount: 2800.0, date: '2026-02-01', category: 'income', type: 'credit' },
  { id: 't30', accountId: 'acc1', merchant: 'Tesco', amount: -44.67, date: '2026-02-20', category: 'groceries', type: 'debit' },
  { id: 't31', accountId: 'acc3', merchant: 'Deliveroo', amount: -28.5, date: '2026-02-14', category: 'dining', type: 'debit' },
  { id: 't32', accountId: 'acc1', merchant: 'Gym Membership', amount: -39.99, date: '2026-02-01', category: 'health', type: 'debit' },

  // January 2026
  { id: 't33', accountId: 'acc1', merchant: 'Salary — ACME Ltd', amount: 2800.0, date: '2026-01-01', category: 'income', type: 'credit' },
  { id: 't34', accountId: 'acc1', merchant: 'Tesco', amount: -55.2, date: '2026-01-18', category: 'groceries', type: 'debit' },
  { id: 't35', accountId: 'acc3', merchant: 'Sports Direct', amount: -89.0, date: '2026-01-05', category: 'shopping', type: 'debit' },
  { id: 't36', accountId: 'acc1', merchant: 'TfL', amount: -38.6, date: '2026-01-20', category: 'transport', type: 'debit' },

  // December 2025
  { id: 't37', accountId: 'acc1', merchant: 'Salary — ACME Ltd', amount: 2800.0, date: '2025-12-01', category: 'income', type: 'credit' },
  { id: 't38', accountId: 'acc3', merchant: 'John Lewis', amount: -340.0, date: '2025-12-20', category: 'shopping', type: 'debit' },
  { id: 't39', accountId: 'acc1', merchant: 'Tesco', amount: -78.9, date: '2025-12-22', category: 'groceries', type: 'debit' },
  { id: 't40', accountId: 'acc1', merchant: 'Christmas Bonus', amount: 500.0, date: '2025-12-15', category: 'income', type: 'credit' },
];

export const bills: Bill[] = [
  { id: 'b1', name: 'Electricity', amount: 72.0, dueDate: '2026-05-15', category: 'utilities', status: 'pending', provider: 'British Gas', canSwitch: true, potentialSaving: 18.0 },
  { id: 'b2', name: 'Broadband', amount: 42.99, dueDate: '2026-05-05', category: 'utilities', status: 'pending', provider: 'BT', canSwitch: true, potentialSaving: 12.0 },
  { id: 'b3', name: 'Mobile', amount: 25.0, dueDate: '2026-05-10', category: 'utilities', status: 'pending', provider: 'EE', canSwitch: false },
  { id: 'b4', name: 'Council Tax', amount: 145.0, dueDate: '2026-05-01', category: 'tax', status: 'paid', provider: 'Local Council', canSwitch: false },
  { id: 'b5', name: 'Car Insurance', amount: 68.5, dueDate: '2026-05-20', category: 'insurance', status: 'pending', provider: 'Admiral', canSwitch: true, potentialSaving: 24.0 },
  { id: 'b6', name: 'Home Insurance', amount: 32.0, dueDate: '2026-04-30', category: 'insurance', status: 'overdue', provider: 'Aviva', canSwitch: true, potentialSaving: 8.0 },
];

export const subscriptions: Subscription[] = [
  { id: 's1', name: 'Netflix', amount: 17.99, billingCycle: 'monthly', nextBilling: '2026-06-01', category: 'entertainment', active: true },
  { id: 's2', name: 'Spotify', amount: 11.99, billingCycle: 'monthly', nextBilling: '2026-06-01', category: 'music', active: true },
  { id: 's3', name: 'Disney+', amount: 13.99, billingCycle: 'monthly', nextBilling: '2026-06-01', category: 'entertainment', active: true },
  { id: 's4', name: 'Apple iCloud', amount: 2.99, billingCycle: 'monthly', nextBilling: '2026-06-01', category: 'storage', active: true },
  { id: 's5', name: 'Amazon Prime', amount: 8.99, billingCycle: 'monthly', nextBilling: '2026-06-01', category: 'shopping', active: true },
  { id: 's6', name: 'Gym Membership', amount: 39.99, billingCycle: 'monthly', nextBilling: '2026-06-01', category: 'health', active: true },
];

export const monthlySpend: MonthlySpend[] = [
  { month: 'Dec', income: 3300, spending: 1560 },
  { month: 'Jan', income: 2800, spending: 1020 },
  { month: 'Feb', income: 2800, spending: 900 },
  { month: 'Mar', income: 2800, spending: 1380 },
  { month: 'Apr', income: 3250, spending: 1160 },
  { month: 'May', income: 2800, spending: 363 },
];

export type AccountType = 'checking' | 'savings' | 'credit' | 'investment' | 'loan';

export type ExpenseCategory =
  | 'Housing'
  | 'Food & Dining'
  | 'Transportation'
  | 'Utilities'
  | 'Entertainment'
  | 'Healthcare'
  | 'Shopping'
  | 'Education'
  | 'Personal Care'
  | 'Subscriptions'
  | 'Other';

export type TransactionCategory = ExpenseCategory | 'Income' | 'Transfer' | 'Savings';

export type TransactionType = 'income' | 'expense';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  institution: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  amount: number;
  category: TransactionCategory;
  description: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
}

export interface Budget {
  id: string;
  category: ExpenseCategory;
  monthlyLimit: number;
  month: string; // YYYY-MM
}

export interface AppData {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Housing',
  'Food & Dining',
  'Transportation',
  'Utilities',
  'Entertainment',
  'Healthcare',
  'Shopping',
  'Education',
  'Personal Care',
  'Subscriptions',
  'Other',
];

export const ALL_CATEGORIES: TransactionCategory[] = [
  'Income',
  'Transfer',
  'Savings',
  ...EXPENSE_CATEGORIES,
];

export const CATEGORY_ICONS: Record<TransactionCategory, string> = {
  Income: '💵',
  Transfer: '🔄',
  Savings: '🏦',
  Housing: '🏠',
  'Food & Dining': '🍔',
  Transportation: '🚗',
  Utilities: '⚡',
  Entertainment: '🎬',
  Healthcare: '🏥',
  Shopping: '🛍️',
  Education: '📚',
  'Personal Care': '💆',
  Subscriptions: '📱',
  Other: '📦',
};

export const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  Income: '#22c55e',
  Transfer: '#6366f1',
  Savings: '#0ea5e9',
  Housing: '#f59e0b',
  'Food & Dining': '#ef4444',
  Transportation: '#8b5cf6',
  Utilities: '#06b6d4',
  Entertainment: '#ec4899',
  Healthcare: '#10b981',
  Shopping: '#f97316',
  Education: '#3b82f6',
  'Personal Care': '#a78bfa',
  Subscriptions: '#64748b',
  Other: '#94a3b8',
};

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  checking: 'Checking',
  savings: 'Savings',
  credit: 'Credit Card',
  investment: 'Investment',
  loan: 'Loan',
};

export const ACCOUNT_TYPE_ICONS: Record<AccountType, string> = {
  checking: '🏦',
  savings: '💰',
  credit: '💳',
  investment: '📈',
  loan: '🏷️',
};

export function isAsset(type: AccountType): boolean {
  return type === 'checking' || type === 'savings' || type === 'investment';
}

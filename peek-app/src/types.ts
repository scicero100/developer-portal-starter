export interface Account {
  id: string;
  name: string;
  type: 'current' | 'savings' | 'credit' | 'investment';
  bank: string;
  balance: number;
  available?: number;
  lastUpdated: string;
  color: string;
  accountNumber: string;
}

export type TransactionCategory =
  | 'groceries'
  | 'transport'
  | 'entertainment'
  | 'dining'
  | 'utilities'
  | 'shopping'
  | 'income'
  | 'health'
  | 'travel'
  | 'subscriptions'
  | 'other';

export interface Transaction {
  id: string;
  accountId: string;
  merchant: string;
  amount: number;
  date: string;
  category: TransactionCategory;
  type: 'debit' | 'credit';
  description?: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  status: 'paid' | 'pending' | 'overdue';
  provider: string;
  canSwitch?: boolean;
  potentialSaving?: number;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: 'monthly' | 'annual';
  nextBilling: string;
  category: string;
  active: boolean;
}

export interface MonthlySpend {
  month: string;
  income: number;
  spending: number;
}

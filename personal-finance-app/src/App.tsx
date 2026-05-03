import { useState, useEffect } from 'react';
import type { Account, Transaction, Budget } from './types';
import { SAMPLE_ACCOUNTS, SAMPLE_TRANSACTIONS, SAMPLE_BUDGETS } from './sampleData';
import Dashboard from './components/Dashboard';
import Accounts from './components/Accounts';
import Transactions from './components/Transactions';
import Budgets from './components/Budgets';
import Insights from './components/Insights';

type Tab = 'dashboard' | 'accounts' | 'transactions' | 'budgets' | 'insights';

function useLocalStorage<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

const NAV_ITEMS: { id: Tab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'accounts', label: 'Accounts', icon: '🏦' },
  { id: 'transactions', label: 'Transactions', icon: '💸' },
  { id: 'budgets', label: 'Budgets', icon: '🎯' },
  { id: 'insights', label: 'Insights', icon: '💡' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [accounts, setAccounts] = useLocalStorage<Account[]>('pf_accounts', SAMPLE_ACCOUNTS);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('pf_transactions', SAMPLE_TRANSACTIONS);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('pf_budgets', SAMPLE_BUDGETS);

  function addAccount(acc: Account) {
    setAccounts([...accounts, acc]);
  }

  function deleteAccount(id: string) {
    setAccounts(accounts.filter((a) => a.id !== id));
    setTransactions(transactions.filter((t) => t.accountId !== id));
  }

  function updateAccount(updated: Account) {
    setAccounts(accounts.map((a) => (a.id === updated.id ? updated : a)));
  }

  function addTransaction(tx: Transaction) {
    setTransactions([tx, ...transactions]);
    // Update account balance
    setAccounts(
      accounts.map((acc) => {
        if (acc.id !== tx.accountId) return acc;
        const delta = tx.type === 'income' ? tx.amount : -tx.amount;
        return { ...acc, balance: acc.balance + delta };
      })
    );
  }

  function deleteTransaction(id: string) {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;
    setTransactions(transactions.filter((t) => t.id !== id));
    // Reverse the balance effect
    setAccounts(
      accounts.map((acc) => {
        if (acc.id !== tx.accountId) return acc;
        const delta = tx.type === 'income' ? -tx.amount : tx.amount;
        return { ...acc, balance: acc.balance + delta };
      })
    );
  }

  function addBudget(b: Budget) {
    setBudgets([...budgets, b]);
  }

  function deleteBudget(id: string) {
    setBudgets(budgets.filter((b) => b.id !== id));
  }

  function updateBudget(updated: Budget) {
    setBudgets(budgets.map((b) => (b.id === updated.id ? updated : b)));
  }

  const props = { accounts, transactions, budgets };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>FinanceOS</h1>
          <p>Personal Finance Manager</p>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item${tab === item.id ? ' active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              if (confirm('Reset all data to sample data?')) {
                setAccounts(SAMPLE_ACCOUNTS);
                setTransactions(SAMPLE_TRANSACTIONS);
                setBudgets(SAMPLE_BUDGETS);
              }
            }}
          >
            Reset Demo Data
          </button>
        </div>
      </aside>

      <main className="main-content">
        {tab === 'dashboard' && (
          <Dashboard {...props} onNavigate={setTab} />
        )}
        {tab === 'accounts' && (
          <Accounts
            {...props}
            onAdd={addAccount}
            onDelete={deleteAccount}
            onUpdate={updateAccount}
          />
        )}
        {tab === 'transactions' && (
          <Transactions
            {...props}
            onAdd={addTransaction}
            onDelete={deleteTransaction}
          />
        )}
        {tab === 'budgets' && (
          <Budgets
            {...props}
            onAdd={addBudget}
            onDelete={deleteBudget}
            onUpdate={updateBudget}
          />
        )}
        {tab === 'insights' && <Insights {...props} />}
      </main>
    </div>
  );
}

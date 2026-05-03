import { useState, useMemo } from 'react';
import type { Account, Transaction, TransactionCategory, TransactionType, Budget } from '../types';
import { ALL_CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '../types';

interface Props {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  onAdd: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

function emptyForm(defaultAccount: string) {
  return {
    accountId: defaultAccount,
    amount: '',
    category: 'Food & Dining' as TransactionCategory,
    description: '',
    date: new Date().toISOString().slice(0, 10),
    type: 'expense' as TransactionType,
  };
}

export default function Transactions({ accounts, transactions, onAdd, onDelete }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(() => emptyForm(accounts[0]?.id ?? ''));

  const [filterAccount, setFilterAccount] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterSearch, setFilterSearch] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    onAdd({
      id: `tx_${Date.now()}`,
      accountId: form.accountId,
      amount: Math.abs(parseFloat(form.amount)),
      category: form.category,
      description: form.description.trim(),
      date: form.date,
      type: form.type,
    });
    setForm(emptyForm(form.accountId));
    setShowAdd(false);
  }

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => !filterAccount || t.accountId === filterAccount)
      .filter((t) => !filterCategory || t.category === filterCategory)
      .filter((t) => !filterType || t.type === filterType)
      .filter(
        (t) =>
          !filterSearch ||
          t.description.toLowerCase().includes(filterSearch.toLowerCase()) ||
          t.category.toLowerCase().includes(filterSearch.toLowerCase())
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, filterAccount, filterCategory, filterType, filterSearch]);

  const paginated = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = paginated.length < filtered.length;

  function getAccountName(id: string) {
    return accounts.find((a) => a.id === id)?.name ?? 'Unknown';
  }

  function formatDate(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  const totalIncome = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Transactions</div>
          <div className="page-subtitle">{filtered.length} of {transactions.length} transactions</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? '✕ Cancel' : '+ Add Transaction'}
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="add-form-card" style={{ marginBottom: 24 }}>
          <div className="section-title">New Transaction</div>
          <form onSubmit={handleAdd}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Type *</label>
                <select
                  className="form-input"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as TransactionType })}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Account *</label>
                <select
                  className="form-input"
                  value={form.accountId}
                  onChange={(e) => setForm({ ...form, accountId: e.target.value })}
                  required
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Amount *</label>
                <input
                  className="form-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input
                  className="form-input"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  className="form-input"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as TransactionCategory })}
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <input
                  className="form-input"
                  placeholder="e.g. Grocery run, Salary"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary">Add Transaction</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Summary row */}
      {(filterAccount || filterCategory || filterType || filterSearch) && (
        <div className="grid-3" style={{ marginBottom: 16 }}>
          <div className="card">
            <div className="card-title">Filtered Income</div>
            <div className="card-value positive">{fmt(totalIncome)}</div>
          </div>
          <div className="card">
            <div className="card-title">Filtered Expenses</div>
            <div className="card-value negative">{fmt(totalExpenses)}</div>
          </div>
          <div className="card">
            <div className="card-title">Net</div>
            <div className={`card-value ${totalIncome - totalExpenses >= 0 ? 'positive' : 'negative'}`}>
              {fmt(totalIncome - totalExpenses)}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filter-bar">
        <input
          className="form-input"
          placeholder="🔍 Search..."
          value={filterSearch}
          onChange={(e) => { setFilterSearch(e.target.value); setPage(1); }}
          style={{ width: 180 }}
        />
        <select
          className="form-input"
          value={filterAccount}
          onChange={(e) => { setFilterAccount(e.target.value); setPage(1); }}
        >
          <option value="">All Accounts</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select
          className="form-input"
          value={filterCategory}
          onChange={(e) => { setFilterCategory(e.target.value); setPage(1); }}
        >
          <option value="">All Categories</option>
          {ALL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          className="form-input"
          value={filterType}
          onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
        >
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        {(filterAccount || filterCategory || filterType || filterSearch) && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => { setFilterAccount(''); setFilterCategory(''); setFilterType(''); setFilterSearch(''); setPage(1); }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Transaction list */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💸</div>
          <div className="empty-state-title">No transactions found</div>
          <p>Try adjusting your filters or add a new transaction.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: '8px 0' }}>
          <div className="transaction-list">
            {paginated.map((tx) => (
              <div key={tx.id} className="transaction-item">
                <div
                  className="transaction-icon"
                  style={{ background: `${CATEGORY_COLORS[tx.category]}22` }}
                >
                  {CATEGORY_ICONS[tx.category]}
                </div>
                <div className="transaction-details">
                  <div className="transaction-description">{tx.description}</div>
                  <div className="transaction-meta">
                    <span
                      className="badge"
                      style={{
                        background: `${CATEGORY_COLORS[tx.category]}18`,
                        color: CATEGORY_COLORS[tx.category],
                        marginRight: 6,
                      }}
                    >
                      {tx.category}
                    </span>
                    {getAccountName(tx.accountId)} · {formatDate(tx.date)}
                  </div>
                </div>
                <div className={`transaction-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                </div>
                <button
                  className="delete-btn"
                  title="Delete transaction"
                  onClick={() => {
                    if (confirm(`Delete "${tx.description}" (${fmt(tx.amount)})?`)) {
                      onDelete(tx.id);
                    }
                  }}
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
          {hasMore && (
            <div style={{ textAlign: 'center', padding: '16px' }}>
              <button className="btn btn-secondary" onClick={() => setPage(page + 1)}>
                Load more ({filtered.length - paginated.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

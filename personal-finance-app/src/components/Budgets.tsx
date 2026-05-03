import { useState } from 'react';
import type { Account, Transaction, Budget, ExpenseCategory } from '../types';
import { EXPENSE_CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '../types';

interface Props {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  onAdd: (b: Budget) => void;
  onDelete: (id: string) => void;
  onUpdate: (b: Budget) => void;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function monthLabel(m: string) {
  const [year, month] = m.split('-');
  return new Date(parseInt(year), parseInt(month) - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export default function Budgets({ transactions, budgets, onAdd, onDelete, onUpdate }: Props) {
  const [month, setMonth] = useState(currentMonth());
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ category: 'Food & Dining' as ExpenseCategory, limit: '' });
  const [editId, setEditId] = useState<string | null>(null);
  const [editLimit, setEditLimit] = useState('');

  const monthBudgets = budgets.filter((b) => b.month === month);
  const budgetedCategories = new Set(monthBudgets.map((b) => b.category));

  const monthExpenses: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense' && t.date.startsWith(month))
    .forEach((t) => {
      monthExpenses[t.category] = (monthExpenses[t.category] || 0) + t.amount;
    });

  const totalBudgeted = monthBudgets.reduce((s, b) => s + b.monthlyLimit, 0);
  const totalSpent = monthBudgets.reduce((s, b) => s + (monthExpenses[b.category] || 0), 0);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    onAdd({
      id: `bud_${Date.now()}`,
      category: addForm.category,
      monthlyLimit: parseFloat(addForm.limit),
      month,
    });
    setAddForm({ category: 'Food & Dining', limit: '' });
    setShowAdd(false);
  }

  function handleUpdate(e: React.FormEvent, b: Budget) {
    e.preventDefault();
    onUpdate({ ...b, monthlyLimit: parseFloat(editLimit) });
    setEditId(null);
  }

  function prevMonth() {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    setMonth(d.toISOString().slice(0, 7));
  }

  function nextMonth() {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m, 1);
    setMonth(d.toISOString().slice(0, 7));
  }

  const availableCategories = EXPENSE_CATEGORIES.filter((c) => !budgetedCategories.has(c));

  const overBudget = monthBudgets.filter((b) => (monthExpenses[b.category] || 0) > b.monthlyLimit);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Budgets</div>
          <div className="page-subtitle">{monthLabel(month)}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="btn btn-secondary btn-sm" onClick={prevMonth}>← Prev</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setMonth(currentMonth())}>This Month</button>
          <button className="btn btn-secondary btn-sm" onClick={nextMonth}>Next →</button>
          {availableCategories.length > 0 && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(!showAdd)}>
              {showAdd ? '✕ Cancel' : '+ Add Budget'}
            </button>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-title">Total Budgeted</div>
          <div className="card-value neutral">{fmt(totalBudgeted)}</div>
        </div>
        <div className="card">
          <div className="card-title">Total Spent</div>
          <div className={`card-value ${totalSpent > totalBudgeted ? 'negative' : 'positive'}`}>{fmt(totalSpent)}</div>
        </div>
        <div className="card">
          <div className="card-title">Remaining</div>
          <div className={`card-value ${totalBudgeted - totalSpent >= 0 ? 'positive' : 'negative'}`}>
            {fmt(totalBudgeted - totalSpent)}
          </div>
        </div>
      </div>

      {/* Over budget alerts */}
      {overBudget.length > 0 && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <strong style={{ color: 'var(--danger)', fontSize: 14 }}>Over budget: </strong>
            <span style={{ fontSize: 14, color: '#991b1b' }}>
              {overBudget.map((b) => `${CATEGORY_ICONS[b.category]} ${b.category}`).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Add form */}
      {showAdd && availableCategories.length > 0 && (
        <div className="add-form-card" style={{ marginBottom: 24 }}>
          <div className="section-title">New Budget for {monthLabel(month)}</div>
          <form onSubmit={handleAdd}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  className="form-input"
                  value={addForm.category}
                  onChange={(e) => setAddForm({ ...addForm, category: e.target.value as ExpenseCategory })}
                >
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Limit *</label>
                <input
                  className="form-input"
                  type="number"
                  step="1"
                  min="1"
                  placeholder="e.g. 400"
                  value={addForm.limit}
                  onChange={(e) => setAddForm({ ...addForm, limit: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary">Set Budget</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Budget list */}
      {monthBudgets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎯</div>
          <div className="empty-state-title">No budgets for this month</div>
          <p>Add budget limits to track your spending goals.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {monthBudgets
            .sort((a, b) => {
              const spentA = monthExpenses[a.category] || 0;
              const spentB = monthExpenses[b.category] || 0;
              return spentB / b.monthlyLimit - spentA / a.monthlyLimit;
            })
            .map((b) => {
              const spent = monthExpenses[b.category] || 0;
              const pct = Math.min(100, (spent / b.monthlyLimit) * 100);
              const rawPct = (spent / b.monthlyLimit) * 100;
              const status = rawPct >= 100 ? 'danger' : rawPct >= 80 ? 'warning' : 'good';
              const remaining = b.monthlyLimit - spent;

              return (
                <div key={b.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        className="category-icon"
                        style={{ background: `${CATEGORY_COLORS[b.category]}22` }}
                      >
                        {CATEGORY_ICONS[b.category]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{b.category}</div>
                        <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>
                          {remaining >= 0
                            ? `${fmt(remaining)} remaining`
                            : `${fmt(Math.abs(remaining))} over budget`}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {editId === b.id ? (
                        <form onSubmit={(e) => handleUpdate(e, b)} style={{ display: 'flex', gap: 6 }}>
                          <input
                            className="form-input"
                            type="number"
                            step="1"
                            min="1"
                            value={editLimit}
                            onChange={(e) => setEditLimit(e.target.value)}
                            style={{ width: 90 }}
                            autoFocus
                            required
                          />
                          <button type="submit" className="btn btn-primary btn-sm">Save</button>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditId(null)}>✕</button>
                        </form>
                      ) : (
                        <>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 700, fontSize: 16 }}>{fmt(spent)}</div>
                            <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>of {fmt(b.monthlyLimit)}</div>
                          </div>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => { setEditId(b.id); setEditLimit(String(b.monthlyLimit)); }}
                          >
                            Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => onDelete(b.id)}
                            title="Remove budget"
                          >
                            🗑
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="progress-bar-track">
                    <div className={`progress-bar-fill ${status}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>{Math.round(rawPct)}% used</span>
                    {rawPct >= 80 && rawPct < 100 && (
                      <span style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 500 }}>⚠️ Almost over</span>
                    )}
                    {rawPct >= 100 && (
                      <span style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 500 }}>🚨 Over budget!</span>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}

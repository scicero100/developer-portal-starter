import { useState } from 'react';
import type { Account, AccountType, Transaction, Budget } from '../types';
import { ACCOUNT_TYPE_LABELS, ACCOUNT_TYPE_ICONS, isAsset } from '../types';

interface Props {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  onAdd: (a: Account) => void;
  onDelete: (id: string) => void;
  onUpdate: (a: Account) => void;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

const ACCOUNT_TYPES: AccountType[] = ['checking', 'savings', 'credit', 'investment', 'loan'];
const ACCOUNT_TYPE_COLORS: Record<AccountType, string> = {
  checking: '#6366f1',
  savings: '#22c55e',
  credit: '#ef4444',
  investment: '#f59e0b',
  loan: '#64748b',
};

function emptyForm() {
  return { name: '', type: 'checking' as AccountType, balance: '', institution: '' };
}

export default function Accounts({ accounts, transactions, onAdd, onDelete, onUpdate }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyForm());

  const totalAssets = accounts.filter((a) => isAsset(a.type)).reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = accounts.filter((a) => !isAsset(a.type)).reduce((s, a) => s + Math.abs(a.balance), 0);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    onAdd({
      id: `acc_${Date.now()}`,
      name: form.name.trim(),
      type: form.type,
      balance: parseFloat(form.balance) || 0,
      institution: form.institution.trim(),
    });
    setForm(emptyForm());
    setShowAdd(false);
  }

  function startEdit(acc: Account) {
    setEditId(acc.id);
    setEditForm({ name: acc.name, type: acc.type, balance: String(acc.balance), institution: acc.institution });
  }

  function handleUpdate(e: React.FormEvent, id: string) {
    e.preventDefault();
    onUpdate({
      id,
      name: editForm.name.trim(),
      type: editForm.type,
      balance: parseFloat(editForm.balance) || 0,
      institution: editForm.institution.trim(),
    });
    setEditId(null);
  }

  function txCount(id: string) {
    return transactions.filter((t) => t.accountId === id).length;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Accounts</div>
          <div className="page-subtitle">{accounts.length} account{accounts.length !== 1 ? 's' : ''}</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? '✕ Cancel' : '+ Add Account'}
        </button>
      </div>

      {/* Summary */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-title">Total Assets</div>
          <div className="card-value positive">{fmt(totalAssets)}</div>
        </div>
        <div className="card">
          <div className="card-title">Total Liabilities</div>
          <div className="card-value negative">{fmt(totalLiabilities)}</div>
        </div>
        <div className="card">
          <div className="card-title">Net Worth</div>
          <div className={`card-value ${totalAssets - totalLiabilities >= 0 ? 'neutral' : 'negative'}`}>
            {fmt(totalAssets - totalLiabilities)}
          </div>
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="add-form-card" style={{ marginBottom: 24 }}>
          <div className="section-title">New Account</div>
          <form onSubmit={handleAdd}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Account Name *</label>
                <input
                  className="form-input"
                  placeholder="e.g. Chase Checking"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Institution</label>
                <input
                  className="form-input"
                  placeholder="e.g. Chase, Vanguard"
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Account Type *</label>
                <select
                  className="form-input"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as AccountType })}
                >
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Current Balance *</label>
                <input
                  className="form-input"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={form.balance}
                  onChange={(e) => setForm({ ...form, balance: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary">Add Account</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Account list */}
      {accounts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏦</div>
          <div className="empty-state-title">No accounts yet</div>
          <p>Add your first account to get started.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {accounts.map((acc) =>
            editId === acc.id ? (
              <div key={acc.id} className="add-form-card">
                <div className="section-title">Edit Account</div>
                <form onSubmit={(e) => handleUpdate(e, acc.id)}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Account Name</label>
                      <input
                        className="form-input"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Institution</label>
                      <input
                        className="form-input"
                        value={editForm.institution}
                        onChange={(e) => setEditForm({ ...editForm, institution: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Type</label>
                      <select
                        className="form-input"
                        value={editForm.type}
                        onChange={(e) => setEditForm({ ...editForm, type: e.target.value as AccountType })}
                      >
                        {ACCOUNT_TYPES.map((t) => (
                          <option key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Balance</label>
                      <input
                        className="form-input"
                        type="number"
                        step="0.01"
                        value={editForm.balance}
                        onChange={(e) => setEditForm({ ...editForm, balance: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-primary">Save</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditId(null)}>Cancel</button>
                  </div>
                </form>
              </div>
            ) : (
              <div key={acc.id} className="account-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
                  <div
                    className="transaction-icon"
                    style={{
                      background: `${ACCOUNT_TYPE_COLORS[acc.type]}18`,
                      fontSize: 22,
                      width: 48,
                      height: 48,
                    }}
                  >
                    {ACCOUNT_TYPE_ICONS[acc.type]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{acc.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 2 }}>
                      <span
                        className="badge"
                        style={{
                          background: `${ACCOUNT_TYPE_COLORS[acc.type]}18`,
                          color: ACCOUNT_TYPE_COLORS[acc.type],
                          marginRight: 8,
                        }}
                      >
                        {ACCOUNT_TYPE_LABELS[acc.type]}
                      </span>
                      {acc.institution && <span>{acc.institution} · </span>}
                      {txCount(acc.id)} transaction{txCount(acc.id) !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 700,
                      color: acc.balance < 0 ? 'var(--danger)' : 'var(--gray-900)',
                    }}
                  >
                    {fmt(acc.balance)}
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => startEdit(acc)}>
                    Edit
                  </button>
                  <button
                    className="delete-btn"
                    title="Delete account"
                    onClick={() => {
                      if (confirm(`Delete "${acc.name}"? This will also remove ${txCount(acc.id)} linked transactions.`)) {
                        onDelete(acc.id);
                      }
                    }}
                  >
                    🗑
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

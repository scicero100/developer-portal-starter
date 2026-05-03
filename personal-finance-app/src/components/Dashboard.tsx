import type { Account, Transaction, Budget } from '../types';
import { CATEGORY_ICONS, CATEGORY_COLORS, isAsset, ACCOUNT_TYPE_ICONS, ACCOUNT_TYPE_LABELS } from '../types';

type Tab = 'dashboard' | 'accounts' | 'transactions' | 'budgets' | 'insights';

interface Props {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  onNavigate: (tab: Tab) => void;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function getMonthTransactions(transactions: Transaction[], month: string) {
  return transactions.filter((t) => t.date.startsWith(month));
}

export default function Dashboard({ accounts, transactions, budgets, onNavigate }: Props) {
  const month = currentMonth();
  const monthTxs = getMonthTransactions(transactions, month);

  const totalAssets = accounts
    .filter((a) => isAsset(a.type))
    .reduce((s, a) => s + a.balance, 0);

  const totalLiabilities = accounts
    .filter((a) => !isAsset(a.type))
    .reduce((s, a) => s + Math.abs(a.balance), 0);

  const netWorth = totalAssets - totalLiabilities;

  const monthlyIncome = monthTxs
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);

  const monthlyExpenses = monthTxs
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  const cashflow = monthlyIncome - monthlyExpenses;

  const recentTxs = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  // Spending by category this month
  const spendingByCategory: Record<string, number> = {};
  monthTxs
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount;
    });

  const topCategories = Object.entries(spendingByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  // Budget progress for current month
  const monthBudgets = budgets.filter((b) => b.month === month);

  function getAccountName(id: string) {
    return accounts.find((a) => a.id === id)?.name ?? 'Unknown';
  }

  function formatDate(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Net worth hero */}
      <div className="net-worth-card">
        <div className="label">Net Worth</div>
        <div className="value">{fmt(netWorth)}</div>
        <div className="sub-values">
          <div className="sub-item">
            <div className="sub-label">Total Assets</div>
            <div className="sub-value">{fmt(totalAssets)}</div>
          </div>
          <div className="sub-item">
            <div className="sub-label">Total Liabilities</div>
            <div className="sub-value">{fmt(totalLiabilities)}</div>
          </div>
          <div className="sub-item">
            <div className="sub-label">Monthly Cashflow</div>
            <div className="sub-value" style={{ color: cashflow >= 0 ? '#86efac' : '#fca5a5' }}>
              {cashflow >= 0 ? '+' : ''}{fmt(cashflow)}
            </div>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid-3">
        <div className="card">
          <div className="card-title">Income This Month</div>
          <div className="card-value positive">{fmt(monthlyIncome)}</div>
        </div>
        <div className="card">
          <div className="card-title">Expenses This Month</div>
          <div className="card-value negative">{fmt(monthlyExpenses)}</div>
        </div>
        <div className="card">
          <div className="card-title">Savings Rate</div>
          <div className="card-value neutral">
            {monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : 0}%
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Accounts overview */}
        <div className="card">
          <div className="section-title">Accounts</div>
          {accounts.length === 0 ? (
            <p style={{ color: 'var(--gray-500)', fontSize: 14 }}>No accounts yet.</p>
          ) : (
            <div>
              {accounts.map((acc) => (
                <div key={acc.id} className="account-row">
                  <span className="account-row-icon">{ACCOUNT_TYPE_ICONS[acc.type]}</span>
                  <div className="account-row-info">
                    <div className="account-row-name">{acc.name}</div>
                    <div className="account-row-type">{ACCOUNT_TYPE_LABELS[acc.type]} · {acc.institution}</div>
                  </div>
                  <div
                    className="account-row-balance"
                    style={{ color: acc.balance < 0 ? 'var(--danger)' : 'var(--gray-900)' }}
                  >
                    {fmt(acc.balance)}
                  </div>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => onNavigate('accounts')}>
                Manage Accounts →
              </button>
            </div>
          )}
        </div>

        {/* Top spending categories */}
        <div className="card">
          <div className="section-title">Top Spending This Month</div>
          {topCategories.length === 0 ? (
            <p style={{ color: 'var(--gray-500)', fontSize: 14 }}>No expenses recorded yet.</p>
          ) : (
            <>
              {topCategories.map(([cat, amt]) => (
                <div key={cat} className="category-row">
                  <div
                    className="category-icon"
                    style={{ background: `${CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS]}22` }}
                  >
                    {CATEGORY_ICONS[cat as keyof typeof CATEGORY_ICONS]}
                  </div>
                  <div className="category-info">
                    <div className="category-name">{cat}</div>
                    <div
                      className="category-bar-track"
                      style={{ marginTop: 4, height: 4, background: 'var(--gray-200)', borderRadius: 2, overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, (amt / monthlyExpenses) * 100)}%`,
                          background: CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS],
                          borderRadius: 2,
                        }}
                      />
                    </div>
                  </div>
                  <div className="category-amount">{fmt(amt)}</div>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => onNavigate('insights')}>
                Full Insights →
              </button>
            </>
          )}
        </div>
      </div>

      {/* Budget progress */}
      {monthBudgets.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>Budget Progress</div>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('budgets')}>
              Manage →
            </button>
          </div>
          <div className="grid-2" style={{ marginBottom: 0 }}>
            {monthBudgets.map((b) => {
              const spent = monthTxs
                .filter((t) => t.type === 'expense' && t.category === b.category)
                .reduce((s, t) => s + t.amount, 0);
              const pct = Math.min(100, (spent / b.monthlyLimit) * 100);
              const status = pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : 'good';
              return (
                <div key={b.id} className="progress-bar-container">
                  <div className="progress-bar-header">
                    <span className="progress-bar-label">
                      {CATEGORY_ICONS[b.category]} {b.category}
                    </span>
                    <span className="progress-bar-values">
                      {fmt(spent)} / {fmt(b.monthlyLimit)}
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div className={`progress-bar-fill ${status}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent transactions */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>Recent Transactions</div>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('transactions')}>
            View All →
          </button>
        </div>
        {recentTxs.length === 0 ? (
          <p style={{ color: 'var(--gray-500)', fontSize: 14 }}>No transactions yet.</p>
        ) : (
          <div className="transaction-list">
            {recentTxs.map((tx) => (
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
                    {getAccountName(tx.accountId)} · {formatDate(tx.date)}
                  </div>
                </div>
                <div className={`transaction-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

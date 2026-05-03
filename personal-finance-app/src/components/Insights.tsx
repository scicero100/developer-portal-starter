import type { Account, Transaction, Budget } from '../types';
import { CATEGORY_ICONS, CATEGORY_COLORS, isAsset } from '../types';

interface Props {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function lastMonth() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
}

interface Tip {
  type: 'success' | 'warning' | 'danger' | 'tip';
  icon: string;
  title: string;
  body: string;
}

export default function Insights({ accounts, transactions, budgets }: Props) {
  const month = currentMonth();
  const prev = lastMonth();

  const monthTxs = transactions.filter((t) => t.date.startsWith(month));
  const prevTxs = transactions.filter((t) => t.date.startsWith(prev));

  const monthIncome = monthTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const monthExpenses = monthTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const prevExpenses = prevTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const totalAssets = accounts.filter((a) => isAsset(a.type)).reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = accounts.filter((a) => !isAsset(a.type)).reduce((s, a) => s + Math.abs(a.balance), 0);
  const netWorth = totalAssets - totalLiabilities;

  const savingsAccounts = accounts.filter((a) => a.type === 'savings');
  const totalSavings = savingsAccounts.reduce((s, a) => s + a.balance, 0);

  const monthlyExpenseAvg = monthExpenses > 0 ? monthExpenses : prevExpenses;
  const emergencyMonths = monthlyExpenseAvg > 0 ? totalSavings / monthlyExpenseAvg : 0;

  const savingsRate = monthIncome > 0 ? ((monthIncome - monthExpenses) / monthIncome) * 100 : 0;

  // Spending by category this month
  const spendingByCategory: Record<string, number> = {};
  monthTxs
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount;
    });

  const topCategories = Object.entries(spendingByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);

  // Over-budget categories
  const monthBudgets = budgets.filter((b) => b.month === month);
  const overBudgetItems = monthBudgets.filter(
    (b) => (spendingByCategory[b.category] || 0) > b.monthlyLimit
  );

  // Month-over-month comparison by category
  const prevSpending: Record<string, number> = {};
  prevTxs
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      prevSpending[t.category] = (prevSpending[t.category] || 0) + t.amount;
    });

  // Health score calculation (0–100)
  let score = 50;
  if (savingsRate >= 20) score += 15;
  else if (savingsRate >= 10) score += 8;
  else if (savingsRate < 0) score -= 15;

  if (emergencyMonths >= 6) score += 20;
  else if (emergencyMonths >= 3) score += 10;
  else if (emergencyMonths < 1) score -= 15;

  if (netWorth > 0) score += 10;
  else score -= 10;

  if (overBudgetItems.length === 0 && monthBudgets.length > 0) score += 10;
  else score -= overBudgetItems.length * 3;

  if (totalLiabilities > totalAssets * 0.5) score -= 10;

  score = Math.max(0, Math.min(100, score));

  const scoreColor = score >= 75 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';
  const scoreLabel = score >= 75 ? 'Excellent' : score >= 60 ? 'Good' : score >= 45 ? 'Fair' : 'Needs Attention';

  // Generate tips
  const tips: Tip[] = [];

  if (savingsRate >= 20) {
    tips.push({
      type: 'success',
      icon: '🌟',
      title: `Great savings rate: ${Math.round(savingsRate)}%`,
      body: 'You\'re saving over 20% of your income — well above the recommended 15–20%. Consider maximizing your retirement contributions or opening an investment account.',
    });
  } else if (savingsRate < 0) {
    tips.push({
      type: 'danger',
      icon: '🚨',
      title: 'Spending more than you earn',
      body: `You're spending ${fmt(monthExpenses - monthIncome)} more than your income this month. Review your largest expense categories and look for immediate cuts.`,
    });
  } else if (savingsRate < 10) {
    tips.push({
      type: 'warning',
      icon: '⚠️',
      title: `Low savings rate: ${Math.round(savingsRate)}%`,
      body: 'Aim to save at least 20% of your income. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.',
    });
  }

  if (emergencyMonths < 3) {
    tips.push({
      type: 'danger',
      icon: '🏥',
      title: `Emergency fund: ${emergencyMonths.toFixed(1)} months`,
      body: `You have less than 3 months of expenses saved (${fmt(totalSavings)}). Build your emergency fund to 3–6 months of expenses (${fmt(monthlyExpenseAvg * 3)}–${fmt(monthlyExpenseAvg * 6)}).`,
    });
  } else if (emergencyMonths >= 6) {
    tips.push({
      type: 'success',
      icon: '🛡️',
      title: `Solid emergency fund: ${emergencyMonths.toFixed(1)} months`,
      body: `You have ${fmt(totalSavings)} saved, covering ${emergencyMonths.toFixed(1)} months of expenses. Consider investing any excess beyond 6 months for better returns.`,
    });
  }

  if (overBudgetItems.length > 0) {
    const cats = overBudgetItems.map((b) => b.category).join(', ');
    tips.push({
      type: 'warning',
      icon: '📊',
      title: `Over budget in ${overBudgetItems.length} categor${overBudgetItems.length > 1 ? 'ies' : 'y'}`,
      body: `You've exceeded your budget for: ${cats}. Review these spending areas and consider adjusting your budget or cutting back next month.`,
    });
  }

  const foodSpend = spendingByCategory['Food & Dining'] || 0;
  const foodPct = monthIncome > 0 ? (foodSpend / monthIncome) * 100 : 0;
  if (foodPct > 15) {
    tips.push({
      type: 'tip',
      icon: '🍔',
      title: `Food spending is ${Math.round(foodPct)}% of income`,
      body: `You're spending ${fmt(foodSpend)} on food this month. Consider meal prepping, cooking at home more often, or setting a stricter dining-out budget.`,
    });
  }

  if (totalLiabilities > 0) {
    const debtToIncome = monthIncome > 0 ? (totalLiabilities / (monthIncome * 12)) * 100 : 100;
    if (debtToIncome > 35) {
      tips.push({
        type: 'warning',
        icon: '💳',
        title: 'High debt-to-income ratio',
        body: `Your total debt (${fmt(totalLiabilities)}) is ${Math.round(debtToIncome)}% of annual income. Focus on paying down high-interest debt first (avalanche method) to save the most on interest.`,
      });
    }
  }

  if (prevExpenses > 0 && monthExpenses > prevExpenses * 1.2) {
    const increase = monthExpenses - prevExpenses;
    tips.push({
      type: 'warning',
      icon: '📈',
      title: `Spending up ${Math.round(((monthExpenses - prevExpenses) / prevExpenses) * 100)}% from last month`,
      body: `Your expenses rose by ${fmt(increase)} compared to last month. Review your recent transactions to identify any unusual or one-time expenses.`,
    });
  } else if (prevExpenses > 0 && monthExpenses < prevExpenses * 0.9) {
    tips.push({
      type: 'success',
      icon: '📉',
      title: `Spending down ${Math.round(((prevExpenses - monthExpenses) / prevExpenses) * 100)}% from last month`,
      body: `Great job! You cut spending by ${fmt(prevExpenses - monthExpenses)} compared to last month. Keep it up!`,
    });
  }

  if (monthBudgets.length === 0 && transactions.length > 0) {
    tips.push({
      type: 'tip',
      icon: '🎯',
      title: 'Set monthly budgets',
      body: 'You don\'t have any budgets set for this month. Adding spending limits by category is one of the most effective ways to control your finances.',
    });
  }

  tips.push({
    type: 'tip',
    icon: '📈',
    title: 'Automate your savings',
    body: 'Set up automatic transfers to your savings account on payday. Paying yourself first makes it easier to hit your savings goals without relying on willpower.',
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Insights</div>
          <div className="page-subtitle">Financial health & personalized tips</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Health score */}
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="section-title" style={{ textAlign: 'left' }}>Financial Health Score</div>
          <div className="health-score">
            <div className="health-score-number" style={{ color: scoreColor }}>{score}</div>
            <div className="health-score-label" style={{ color: scoreColor }}>{scoreLabel}</div>
            <div style={{ marginTop: 16, fontSize: 13, color: 'var(--gray-500)' }}>
              Based on savings rate, emergency fund, net worth, and budget adherence
            </div>
          </div>
          {/* Score bar */}
          <div className="progress-bar-track" style={{ height: 10 }}>
            <div
              className="progress-bar-fill"
              style={{
                width: `${score}%`,
                background: scoreColor,
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 11, color: 'var(--gray-500)' }}>
            <span>0 — Poor</span>
            <span>50 — Fair</span>
            <span>100 — Excellent</span>
          </div>
        </div>

        {/* Key metrics */}
        <div className="card">
          <div className="section-title">Key Metrics</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <MetricRow
              label="Savings Rate (this month)"
              value={`${Math.round(savingsRate)}%`}
              color={savingsRate >= 20 ? 'var(--success)' : savingsRate >= 10 ? 'var(--warning)' : 'var(--danger)'}
              sub="Goal: 20%+"
            />
            <MetricRow
              label="Emergency Fund"
              value={`${emergencyMonths.toFixed(1)} months`}
              color={emergencyMonths >= 6 ? 'var(--success)' : emergencyMonths >= 3 ? 'var(--warning)' : 'var(--danger)'}
              sub={`${fmt(totalSavings)} saved · Goal: 3–6 months`}
            />
            <MetricRow
              label="Net Worth"
              value={fmt(netWorth)}
              color={netWorth >= 0 ? 'var(--success)' : 'var(--danger)'}
              sub={`Assets ${fmt(totalAssets)} · Debt ${fmt(totalLiabilities)}`}
            />
            <MetricRow
              label="Monthly Cashflow"
              value={fmt(monthIncome - monthExpenses)}
              color={monthIncome - monthExpenses >= 0 ? 'var(--success)' : 'var(--danger)'}
              sub={`Income ${fmt(monthIncome)} · Expenses ${fmt(monthExpenses)}`}
            />
          </div>
        </div>
      </div>

      {/* Spending breakdown */}
      {topCategories.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="section-title">Spending Breakdown — This Month</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {topCategories.map(([cat, amt]) => {
              const pct = monthExpenses > 0 ? (amt / monthExpenses) * 100 : 0;
              const prevAmt = prevSpending[cat] || 0;
              const change = prevAmt > 0 ? ((amt - prevAmt) / prevAmt) * 100 : null;
              return (
                <div key={cat} className="category-row">
                  <div
                    className="category-icon"
                    style={{ background: `${CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS]}22` }}
                  >
                    {CATEGORY_ICONS[cat as keyof typeof CATEGORY_ICONS]}
                  </div>
                  <div className="category-info" style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="category-name">{cat}</span>
                      <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>{Math.round(pct)}%</span>
                    </div>
                    <div className="progress-bar-track" style={{ height: 6 }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS],
                          borderRadius: 3,
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: 90 }}>
                    <div className="category-amount">{fmt(amt)}</div>
                    {change !== null && (
                      <div
                        style={{
                          fontSize: 11,
                          color: change > 10 ? 'var(--danger)' : change < -10 ? 'var(--success)' : 'var(--gray-500)',
                        }}
                      >
                        {change > 0 ? '↑' : '↓'} {Math.abs(Math.round(change))}% vs last mo.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Personalized tips */}
      <div>
        <div className="section-title">Personalized Recommendations</div>
        {tips.map((tip, i) => (
          <div key={i} className={`insight-card ${tip.type}`}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 22, flexShrink: 0 }}>{tip.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{tip.title}</div>
                <div style={{ fontSize: 14, color: 'var(--gray-700)', lineHeight: 1.6 }}>{tip.body}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
  color,
  sub,
}: {
  label: string;
  value: string;
  color: string;
  sub: string;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--gray-100)' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--gray-700)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{sub}</div>
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

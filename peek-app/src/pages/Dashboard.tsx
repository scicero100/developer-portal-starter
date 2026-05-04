import { Lightbulb, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Header from '../components/Header';
import AccountCard from '../components/AccountCard';
import TransactionRow from '../components/TransactionRow';
import { accounts, transactions, monthlySpend } from '../data/mockData';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);

const totalBalance = accounts
  .filter((a) => a.type !== 'credit')
  .reduce((s, a) => s + a.balance, 0);

const creditDebt = accounts
  .filter((a) => a.type === 'credit')
  .reduce((s, a) => s + Math.abs(a.balance), 0);

const mayTxs = transactions.filter((t) => t.date.startsWith('2026-05'));
const monthlyIncome = mayTxs.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
const monthlySpending = mayTxs.filter((t) => t.type === 'debit').reduce((s, t) => s + Math.abs(t.amount), 0);

const recentTxs = [...transactions]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 6);

const tips = [
  'You\'ve spent 23% more on dining this month than last month.',
  'Your British Gas bill rose £4 vs last year — you could save £18/mo by switching.',
  'You have 6 active subscriptions costing £95.94/mo.',
];

export default function Dashboard() {
  return (
    <div>
      <Header
        title="Good morning!"
        subtitle={`Monday, 4 May 2026 — here's your financial snapshot`}
      />

      {/* Balance hero */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 mb-6 text-white">
        <p className="text-slate-400 text-sm font-medium">Total net worth</p>
        <p className="text-4xl font-bold mt-1">{fmt(totalBalance - creditDebt)}</p>
        <div className="flex gap-6 mt-4">
          <div>
            <p className="text-slate-400 text-xs">Assets</p>
            <p className="text-emerald-400 font-semibold">{fmt(totalBalance)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs">Credit debt</p>
            <p className="text-red-400 font-semibold">{fmt(creditDebt)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs">May income</p>
            <p className="text-emerald-400 font-semibold">{fmt(monthlyIncome)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs">May spending</p>
            <p className="text-slate-200 font-semibold">{fmt(monthlySpending)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Accounts */}
        <div className="col-span-12 xl:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Accounts</h2>
            <button className="text-emerald-600 text-sm font-medium hover:text-emerald-700">+ Link account</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {accounts.map((acc) => (
              <AccountCard key={acc.id} account={acc} />
            ))}
          </div>
        </div>

        {/* Spending chart */}
        <div className="col-span-12 xl:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Income vs Spending</h2>
            <span className="text-slate-400 text-xs">Last 6 months</span>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySpend} barGap={4} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `£${v}`} />
                <Tooltip
                  formatter={(v: number) => fmt(v)}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="spending" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Spending" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent transactions */}
        <div className="col-span-12 xl:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Recent Transactions</h2>
            <a href="/transactions" className="text-emerald-600 text-sm font-medium hover:text-emerald-700">View all</a>
          </div>
          <div className="bg-white rounded-2xl px-5 py-2 shadow-sm border border-slate-100">
            {recentTxs.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
          </div>
        </div>

        {/* Peek tips */}
        <div className="col-span-12 xl:col-span-5">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="font-semibold text-slate-900">Peek Insights</h2>
            <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">{tips.length} new</span>
          </div>
          <div className="space-y-3">
            {tips.map((tip, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex gap-3">
                <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Lightbulb size={15} className="text-amber-600" />
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{tip}</p>
              </div>
            ))}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-3">
              <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                <TrendingUp size={15} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-emerald-800 text-sm font-medium">You're on track!</p>
                <p className="text-emerald-600 text-sm">You've spent £363 of your £1,200 budget this month.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import Header from '../components/Header';
import { transactions, monthlySpend } from '../data/mockData';
import type { TransactionCategory } from '../types';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);

const categoryColors: Record<TransactionCategory, string> = {
  groceries:     '#10b981',
  transport:     '#3b82f6',
  dining:        '#f97316',
  utilities:     '#eab308',
  shopping:      '#ec4899',
  income:        '#6ee7b7',
  health:        '#ef4444',
  travel:        '#06b6d4',
  subscriptions: '#8b5cf6',
  entertainment: '#a855f7',
  other:         '#94a3b8',
};

const spendTxs = transactions.filter((t) => t.type === 'debit');

const byCat = spendTxs.reduce<Record<string, number>>((acc, t) => {
  acc[t.category] = (acc[t.category] ?? 0) + Math.abs(t.amount);
  return acc;
}, {});

const totalSpend = Object.values(byCat).reduce((s, v) => s + v, 0);

const pieData = Object.entries(byCat)
  .map(([cat, amount]) => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1),
    value: Math.round(amount * 100) / 100,
    cat: cat as TransactionCategory,
    pct: Math.round((amount / totalSpend) * 100),
  }))
  .sort((a, b) => b.value - a.value);

const topMerchants = spendTxs
  .reduce<Record<string, number>>((acc, t) => {
    acc[t.merchant] = (acc[t.merchant] ?? 0) + Math.abs(t.amount);
    return acc;
  }, {});

const topMerchantsArr = Object.entries(topMerchants)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5);

const maxMerchant = topMerchantsArr[0]?.[1] ?? 1;

export default function Insights() {
  return (
    <div>
      <Header title="Insights" subtitle="Understand your spending patterns" />

      <div className="grid grid-cols-12 gap-6">
        {/* Spending by category donut */}
        <div className="col-span-12 lg:col-span-5">
          <h2 className="font-semibold text-slate-900 mb-4">Spending by Category</h2>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.cat} fill={categoryColors[entry.cat] ?? '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>

            <div className="mt-2 space-y-2">
              {pieData.map((d) => (
                <div key={d.cat} className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: categoryColors[d.cat] ?? '#94a3b8' }} />
                  <span className="text-slate-600 text-sm flex-1">{d.name}</span>
                  <span className="text-slate-400 text-xs">{d.pct}%</span>
                  <span className="text-slate-900 text-sm font-medium">{fmt(d.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly trend */}
        <div className="col-span-12 lg:col-span-7">
          <h2 className="font-semibold text-slate-900 mb-4">6-Month Trend</h2>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlySpend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `£${v}`} />
                <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} name="Income" />
                <Line type="monotone" dataKey="spending" stroke="#64748b" strokeWidth={2.5} dot={{ r: 4 }} name="Spending" strokeDasharray="5 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top merchants */}
          <h2 className="font-semibold text-slate-900 mb-4 mt-6">Top Merchants</h2>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
            {topMerchantsArr.map(([name, amount]) => (
              <div key={name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-slate-700 text-sm font-medium">{name}</span>
                  <span className="text-slate-900 text-sm font-semibold">{fmt(amount)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${(amount / maxMerchant) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

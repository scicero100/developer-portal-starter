import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import Header from '../components/Header';
import TransactionRow from '../components/TransactionRow';
import { transactions } from '../data/mockData';
import type { TransactionCategory } from '../types';

const categories: { value: TransactionCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'dining', label: 'Dining' },
  { value: 'transport', label: 'Transport' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'subscriptions', label: 'Subscriptions' },
  { value: 'health', label: 'Health' },
  { value: 'travel', label: 'Travel' },
];

export default function Transactions() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<TransactionCategory | 'all'>('all');

  const filtered = useMemo(() => {
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((tx) => {
        const matchesSearch = tx.merchant.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = activeCategory === 'all' || tx.category === activeCategory;
        return matchesSearch && matchesCategory;
      });
  }, [search, activeCategory]);

  const totalDebit = filtered.filter((t) => t.type === 'debit').reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalCredit = filtered.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const fmt = (n: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);

  return (
    <div>
      <Header title="Transactions" subtitle={`${filtered.length} transactions shown`} />

      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Total in</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{fmt(totalCredit)}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Total out</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{fmt(totalDebit)}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Net</p>
          <p className={`text-2xl font-bold mt-1 ${totalCredit - totalDebit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {fmt(totalCredit - totalDebit)}
          </p>
        </div>
      </div>

      {/* Search & filters */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 hover:border-slate-300 transition-colors">
          <SlidersHorizontal size={15} />
          Filter
        </button>
      </div>

      {/* Category chips */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {categories.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setActiveCategory(value)}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeCategory === value
                ? 'bg-emerald-500 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Transaction list */}
      <div className="bg-white rounded-2xl px-5 py-2 shadow-sm border border-slate-100">
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-slate-400 text-sm">No transactions found.</p>
        ) : (
          filtered.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
        )}
      </div>
    </div>
  );
}

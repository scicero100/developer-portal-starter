import type { Transaction } from '../types';
import { ShoppingCart, Train, Utensils, Zap, ShoppingBag, Banknote, Heart, Plane, Tv, HelpCircle } from 'lucide-react';

const categoryConfig = {
  groceries:     { icon: ShoppingCart, color: 'bg-green-100 text-green-700' },
  transport:     { icon: Train,        color: 'bg-blue-100 text-blue-700' },
  dining:        { icon: Utensils,     color: 'bg-orange-100 text-orange-700' },
  utilities:     { icon: Zap,          color: 'bg-yellow-100 text-yellow-700' },
  shopping:      { icon: ShoppingBag,  color: 'bg-pink-100 text-pink-700' },
  income:        { icon: Banknote,     color: 'bg-emerald-100 text-emerald-700' },
  health:        { icon: Heart,        color: 'bg-red-100 text-red-700' },
  travel:        { icon: Plane,        color: 'bg-sky-100 text-sky-700' },
  subscriptions: { icon: Tv,           color: 'bg-purple-100 text-purple-700' },
  entertainment: { icon: Tv,           color: 'bg-purple-100 text-purple-700' },
  other:         { icon: HelpCircle,   color: 'bg-slate-100 text-slate-600' },
};

interface TransactionRowProps {
  tx: Transaction;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function TransactionRow({ tx }: TransactionRowProps) {
  const cfg = categoryConfig[tx.category] ?? categoryConfig.other;
  const Icon = cfg.icon;
  const isCredit = tx.type === 'credit';

  return (
    <div className="flex items-center gap-4 py-3 border-b border-slate-100 last:border-0">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-900 font-medium text-sm truncate">{tx.merchant}</p>
        <p className="text-slate-400 text-xs capitalize">{tx.category} · {fmtDate(tx.date)}</p>
      </div>
      <p className={`font-semibold text-sm flex-shrink-0 ${isCredit ? 'text-emerald-600' : 'text-slate-900'}`}>
        {isCredit ? '+' : ''}
        {new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(tx.amount)}
      </p>
    </div>
  );
}

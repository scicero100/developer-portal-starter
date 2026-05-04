import type { Account } from '../types';
import { TrendingUp, CreditCard, PiggyBank, Briefcase } from 'lucide-react';

const typeIcons = {
  current: CreditCard,
  savings: PiggyBank,
  credit: CreditCard,
  investment: TrendingUp,
};

const typeLabels = {
  current: 'Current',
  savings: 'Savings',
  credit: 'Credit Card',
  investment: 'Investment',
};

interface AccountCardProps {
  account: Account;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);
}

export default function AccountCard({ account }: AccountCardProps) {
  const Icon = typeIcons[account.type] ?? Briefcase;
  const isNegative = account.balance < 0;

  return (
    <div
      className="rounded-2xl p-5 text-white flex flex-col justify-between min-h-[148px] shadow-md"
      style={{ background: `linear-gradient(135deg, ${account.color}ee, ${account.color}99)` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/70 text-xs font-medium uppercase tracking-wide">{typeLabels[account.type]}</p>
          <p className="text-white font-semibold mt-0.5">{account.bank}</p>
        </div>
        <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
          <Icon size={18} className="text-white" />
        </div>
      </div>

      <div>
        <p className={`text-2xl font-bold ${isNegative ? 'text-red-200' : 'text-white'}`}>
          {fmt(account.balance)}
        </p>
        <div className="flex items-center justify-between mt-1">
          <p className="text-white/60 text-xs">{account.accountNumber}</p>
          {account.available !== undefined && account.type === 'credit' && (
            <p className="text-white/70 text-xs">{fmt(account.available)} available</p>
          )}
        </div>
      </div>
    </div>
  );
}

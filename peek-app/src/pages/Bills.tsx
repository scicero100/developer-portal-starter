import { AlertCircle, CheckCircle2, Clock, RefreshCw, Zap } from 'lucide-react';
import Header from '../components/Header';
import { bills, subscriptions } from '../data/mockData';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);

function statusBadge(status: string) {
  if (status === 'paid') return <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 text-xs font-medium px-2.5 py-1 rounded-full"><CheckCircle2 size={12} /> Paid</span>;
  if (status === 'overdue') return <span className="flex items-center gap-1 text-red-600 bg-red-50 text-xs font-medium px-2.5 py-1 rounded-full"><AlertCircle size={12} /> Overdue</span>;
  return <span className="flex items-center gap-1 text-amber-600 bg-amber-50 text-xs font-medium px-2.5 py-1 rounded-full"><Clock size={12} /> Due soon</span>;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

const subTotal = subscriptions.filter((s) => s.active).reduce((n, s) => n + s.amount, 0);
const billTotal = bills.filter((b) => b.status !== 'paid').reduce((n, b) => n + b.amount, 0);
const potentialSavings = bills.reduce((n, b) => n + (b.potentialSaving ?? 0), 0);

export default function Bills() {
  return (
    <div>
      <Header title="Bills & Subscriptions" subtitle="Track your regular payments and find better deals" />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Bills due</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{fmt(billTotal)}</p>
          <p className="text-slate-400 text-xs mt-1">this month</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Subscriptions</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{fmt(subTotal)}</p>
          <p className="text-slate-400 text-xs mt-1">per month · {subscriptions.filter((s) => s.active).length} active</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-emerald-700 text-xs font-medium uppercase tracking-wide">Potential savings</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{fmt(potentialSavings)}</p>
          <p className="text-emerald-600 text-xs mt-1">by switching providers</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Bills */}
        <div className="col-span-12 lg:col-span-7">
          <h2 className="font-semibold text-slate-900 mb-4">Upcoming Bills</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {bills.map((bill, i) => (
              <div
                key={bill.id}
                className={`flex items-center gap-4 px-5 py-4 ${i !== bills.length - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Zap size={16} className="text-slate-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-900 text-sm">{bill.name}</p>
                    {statusBadge(bill.status)}
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5">{bill.provider} · Due {fmtDate(bill.dueDate)}</p>
                  {bill.canSwitch && bill.potentialSaving && (
                    <p className="text-emerald-600 text-xs mt-1 font-medium">
                      Save {fmt(bill.potentialSaving)}/mo by switching
                    </p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-slate-900">{fmt(bill.amount)}</p>
                  {bill.canSwitch && (
                    <button className="flex items-center gap-1 text-emerald-600 text-xs font-medium mt-1 hover:text-emerald-700">
                      <RefreshCw size={11} /> Switch
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Subscriptions */}
        <div className="col-span-12 lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Subscriptions</h2>
            <span className="text-slate-400 text-sm">{fmt(subTotal)}/mo</span>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {subscriptions.map((sub, i) => (
              <div
                key={sub.id}
                className={`flex items-center gap-4 px-5 py-4 ${i !== subscriptions.length - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <div className="w-9 h-9 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">{sub.name[0]}</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 text-sm">{sub.name}</p>
                  <p className="text-slate-400 text-xs capitalize">{sub.category} · renews {fmtDate(sub.nextBilling)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900 text-sm">{fmt(sub.amount)}</p>
                  <p className="text-slate-400 text-xs">/mo</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

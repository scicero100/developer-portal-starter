import { Bell, RefreshCw, User } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-2 text-slate-500 hover:text-slate-900 text-sm font-medium transition-colors">
          <RefreshCw size={15} />
          Sync
        </button>
        <button className="relative p-2 rounded-full hover:bg-slate-100 transition-colors">
          <Bell size={18} className="text-slate-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <button className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center">
          <User size={16} className="text-white" />
        </button>
      </div>
    </header>
  );
}

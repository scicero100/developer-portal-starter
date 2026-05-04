import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  BarChart3,
  Eye,
  Settings,
  HelpCircle,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/bills', icon: Receipt, label: 'Bills & Subs' },
  { to: '/insights', icon: BarChart3, label: 'Insights' },
];

const bottomItems = [
  { to: '/settings', icon: Settings, label: 'Settings' },
  { to: '/help', icon: HelpCircle, label: 'Help' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-slate-900 flex flex-col z-20">
      <div className="px-6 py-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
          <Eye size={18} className="text-white" />
        </div>
        <div>
          <span className="text-white font-bold text-lg leading-none">Peek</span>
          <p className="text-slate-400 text-xs mt-0.5">Money Manager</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-slate-800 space-y-1">
        {bottomItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
        <div className="mt-4 mx-3 p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
          <p className="text-emerald-400 text-xs font-semibold">Peek Pro</p>
          <p className="text-slate-400 text-xs mt-1">Unlock custom budgets & alerts</p>
          <button className="mt-2 w-full bg-emerald-500 text-white text-xs font-semibold py-1.5 rounded-md hover:bg-emerald-600 transition-colors">
            Upgrade — £4.99/mo
          </button>
        </div>
      </div>
    </aside>
  );
}

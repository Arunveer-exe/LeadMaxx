import { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  Calculator,
  FileSpreadsheet,
  GitBranch,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Megaphone,
  MessageSquareText,
  Shield,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RoleName } from '../types/auth';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: RoleName[];
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'CRO Overview', icon: LayoutDashboard, roles: ['CRO'] },
  { to: '/leads', label: 'Unified Leads', icon: Users, roles: ['CRO', 'MARKETING_OPS', 'SALES_REP'] },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone, roles: ['CRO', 'MARKETING_OPS'] },
  { to: '/imports', label: 'Data Import/Export', icon: FileSpreadsheet, roles: ['CRO', 'MARKETING_OPS'] },
  { to: '/attribution', label: 'Attribution', icon: GitBranch, roles: ['CRO'] },
  { to: '/insights', label: 'Insights Feed', icon: Lightbulb, roles: ['CRO'] },
  { to: '/prompt-dashboard', label: 'AI Prompt Studio', icon: MessageSquareText, roles: ['CRO'] },
  { to: '/scoring', label: 'Lead Scoring', icon: Target, roles: ['CRO', 'MARKETING_OPS'] },
  { to: '/planner', label: 'Investment Planner', icon: Calculator, roles: ['CRO'] },
  { to: '/sales', label: 'Sales Scoreboard', icon: Trophy, roles: ['CRO', 'SALES_REP'] },
  { to: '/agents', label: 'Agent Control', icon: Bot, roles: ['CRO'] },
  { to: '/users', label: 'User Management', icon: Shield, roles: ['CRO'] },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const visibleItems = NAV_ITEMS.filter((item) => hasRole(...item.roles));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-100">
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 font-bold text-white">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white">LeadMaxx</div>
            <div className="text-[11px] text-slate-400">Nexora Technologies</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="text-xs font-medium text-white truncate">{user?.fullName}</div>
          <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {user?.roles.map((role) => (
              <span
                key={role}
                className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-300"
              >
                {role.replace('_', ' ')}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="text-xs font-medium text-slate-500">
            Agentic Lead Operating System • Reporting Currency: <span className="font-semibold text-slate-800">INR (₹)</span>
          </div>
          <div className="text-xs text-slate-500">
            Signed in as <span className="font-semibold text-slate-800">{user?.title ?? user?.roles[0]}</span>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

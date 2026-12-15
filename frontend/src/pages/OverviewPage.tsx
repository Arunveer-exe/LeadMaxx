import { useQuery } from '@tanstack/react-query';
import { Activity, Database, ShieldCheck } from 'lucide-react';
import { fetchHealth } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function OverviewPage() {
  const { user } = useAuth();
  const { data: health, isLoading } = useQuery({
    queryKey: ['system-health'],
    queryFn: fetchHealth,
    retry: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          CRO Revenue Command Center
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Welcome, {user?.fullName}. Authentication & RBAC are live; marketing ingestion and live KPIs connect in Milestones 3–4.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>API Service</span>
            <Activity className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {isLoading ? 'Checking...' : `${health?.service ?? 'leadmaxx-backend'} v${health?.version ?? '0.1.0'}`}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Currency: {health?.currency ?? 'INR'} • Uptime: {health?.uptimeSeconds ?? 0}s
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>PostgreSQL</span>
            <Database className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {isLoading ? 'Checking...' : health?.database.connected ? 'Connected' : 'Disconnected'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {health?.database.message ?? '-'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Active RBAC Session</span>
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {user?.roles.join(', ')}
          </div>
          <div className="mt-1 text-xs text-slate-500">{user?.email}</div>
        </div>
      </div>
    </div>
  );
}

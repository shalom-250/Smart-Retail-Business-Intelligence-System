'use client';

import { useMemo, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import { useStore } from '@/lib/store';

type LogLevel = 'INFO' | 'WARN' | 'SECURITY' | 'ERROR';

interface PlatformLogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: 'srbis-web' | 'srbis-api' | 'postgres-rls' | 'srbis-ai';
  event: string;
  tenantSlug: string;
  message: string;
}

const STATIC_PLATFORM_LOGS: PlatformLogEntry[] = [
  {
    id: 'log-1',
    timestamp: '2026-12-15 16:02:14',
    level: 'SECURITY',
    service: 'postgres-rls',
    event: 'RLS_TENANT_POLICY_CHECK',
    tenantSlug: 'kigali-fresh',
    message: 'Verified SET LOCAL app.current_tenant_id isolation on BranchStock & Sale.',
  },
  {
    id: 'log-2',
    timestamp: '2026-12-15 15:58:02',
    level: 'INFO',
    service: 'srbis-api',
    event: 'AUTH_JWT_ROTATION',
    tenantSlug: 'kigali-fresh',
    message: 'Refresh token rotated for authenticated session (no secrets logged per NFR-108).',
  },
  {
    id: 'log-3',
    timestamp: '2026-12-15 15:44:19',
    level: 'WARN',
    service: 'srbis-ai',
    event: 'ISOLATION_FOREST_ALERT',
    tenantSlug: 'kigali-fresh',
    message: 'Flagged late-evening discount variance (+38%) on REM-02 for human review.',
  },
  {
    id: 'log-4',
    timestamp: '2026-12-15 15:31:08',
    level: 'SECURITY',
    service: 'srbis-web',
    event: 'RBAC_ROUTE_GUARD',
    tenantSlug: 'huye-family',
    message: 'Enforced 403 route restriction for unauthorized role navigation attempt.',
  },
  {
    id: 'log-5',
    timestamp: '2026-12-15 14:55:41',
    level: 'ERROR',
    service: 'srbis-api',
    event: 'AI_SERVICE_TIMEOUT_FALLBACK',
    tenantSlug: 'rubavu-mart',
    message: 'AI forecast request timed out; POS & inventory continued unaffected (NFR-033).',
  },
];

export default function PlatformLogsPage() {
  const { movements } = useStore();
  const [levelFilter, setLevelFilter] = useState<'ALL' | LogLevel>('ALL');
  const [query, setQuery] = useState('');

  const allLogs = useMemo(() => {
    const movementLogs: PlatformLogEntry[] = movements.map((m) => ({
      id: `audit-${m.id}`,
      timestamp: m.timestamp,
      level: 'INFO',
      service: 'srbis-api',
      event: m.type === 'SALE' ? 'POS_SALE_COMMITTED' : 'INVENTORY_MOVEMENT',
      tenantSlug: 'kigali-fresh',
      message: `${m.productName} (${m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}) · Ref: ${m.reference} · By: ${m.performedBy}`,
    }));

    return [...movementLogs, ...STATIC_PLATFORM_LOGS].filter((log) => {
      const matchesLevel = levelFilter === 'ALL' || log.level === levelFilter;
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        log.event.toLowerCase().includes(q) ||
        log.service.toLowerCase().includes(q) ||
        log.message.toLowerCase().includes(q) ||
        log.tenantSlug.toLowerCase().includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [movements, levelFilter, query]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(allLogs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'srbis-platform-logs.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <FileText className="h-4 w-4" />
            <span>Observability & Immutable Audit Logs (FR-102, NFR-104, NFR-108)</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            System & Audit Logs ({allLogs.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" /> Export Logs (JSON)
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search event, service, tenant slug, or message..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'INFO', 'WARN', 'SECURITY', 'ERROR'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                levelFilter === lvl
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-3 pr-4">Timestamp</th>
              <th className="py-3 pr-4">Level</th>
              <th className="py-3 pr-4">Service</th>
              <th className="py-3 pr-4">Event</th>
              <th className="py-3 pr-4">Tenant</th>
              <th className="py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/70">
                <td className="py-3 pr-4 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      log.level === 'ERROR'
                        ? 'bg-rose-50 text-rose-700'
                        : log.level === 'SECURITY'
                          ? 'bg-violet-50 text-violet-700'
                          : log.level === 'WARN'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {log.level}
                  </span>
                </td>
                <td className="py-3 pr-4 font-mono text-[11px] text-sky-700">{log.service}</td>
                <td className="py-3 pr-4 font-mono font-semibold text-slate-800">{log.event}</td>
                <td className="py-3 pr-4 font-mono text-slate-500">{log.tenantSlug}</td>
                <td className="py-3 text-slate-600">{log.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

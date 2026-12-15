'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Database,
  FileText,
  FlaskConical,
  Lock,
  Server,
  ShieldCheck,
  Sliders,
  Terminal,
} from 'lucide-react';

interface TenantRecord {
  id: string;
  name: string;
  slug: string;
  branchesCount: number;
  plan: string;
  status: 'ACTIVE' | 'SUSPENDED';
  registeredAt: string;
}

const INITIAL_TENANTS: TenantRecord[] = [
  {
    id: 'tnt-1',
    name: 'Kigali Fresh Supermarket',
    slug: 'kigali-fresh',
    branchesCount: 4,
    plan: 'Enterprise Multi-Branch',
    status: 'ACTIVE',
    registeredAt: '2026-09-14',
  },
  {
    id: 'tnt-2',
    name: 'Huye Family Supermarket',
    slug: 'huye-family',
    branchesCount: 2,
    plan: 'Growth',
    status: 'ACTIVE',
    registeredAt: '2026-10-03',
  },
  {
    id: 'tnt-3',
    name: 'Rubavu Lake Mart',
    slug: 'rubavu-mart',
    branchesCount: 1,
    plan: 'Starter',
    status: 'SUSPENDED',
    registeredAt: '2026-11-19',
  },
];

const SERVICES = [
  { name: 'Next.js Web App', status: 'Healthy', latency: '24ms' },
  { name: 'NestJS Backend API', status: 'Healthy', latency: '38ms' },
  { name: 'PostgreSQL + RLS', status: 'Healthy', latency: '11ms' },
  { name: 'Redis + BullMQ', status: 'Healthy', latency: '4ms' },
  { name: 'Python FastAPI AI', status: 'Healthy', latency: '62ms' },
];

export default function PlatformConsolePage() {
  const [tenants, setTenants] = useState<TenantRecord[]>(INITIAL_TENANTS);

  const toggleStatus = (id: string) => {
    setTenants((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' } : t,
      ),
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            <span>SRBIS SaaS Platform Administration</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">Platform Console</h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600">
          <Lock className="h-4 w-4 text-slate-500" />
          <span>
            Tenant business data (POS, sales, stock, profit) is isolated per BR-012.
          </span>
        </div>
      </div>

      {/* System Health */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SERVICES.map((svc) => (
          <div key={svc.name} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <Server className="h-4 w-4 text-emerald-600" />
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> {svc.status}
              </span>
            </div>
            <div className="mt-3 text-xs font-bold text-slate-900">{svc.name}</div>
            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
              <Activity className="h-3 w-3" /> Latency: {svc.latency}
            </div>
          </div>
        ))}
      </section>

      {/* QA, Logs, Database, Governance & Command Center Quick Access */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Link
          href="/platform/governance"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Sliders className="h-4 w-4" />
          </div>
          <div className="mt-3">
            <div className="text-xs font-bold text-slate-900">Governance & Flags</div>
            <div className="text-[11px] text-slate-500">Kill-switches, Queues, Support</div>
          </div>
        </Link>

        <Link
          href="/platform/database"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-500"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Database className="h-4 w-4" />
          </div>
          <div className="mt-3">
            <div className="text-xs font-bold text-slate-900">Database & Tables</div>
            <div className="text-[11px] text-slate-500">18 Prisma Models & RLS check</div>
          </div>
        </Link>

        <Link
          href="/platform/health"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-500"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Terminal className="h-4 w-4" />
          </div>
          <div className="mt-3">
            <div className="text-xs font-bold text-slate-900">Live Probes & CLI</div>
            <div className="text-[11px] text-slate-500">Test API, DB, Redis & AI</div>
          </div>
        </Link>

        <Link
          href="/platform/tests"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <FlaskConical className="h-4 w-4" />
          </div>
          <div className="mt-3">
            <div className="text-xs font-bold text-slate-900">Test Cases & QA</div>
            <div className="text-[11px] text-slate-500">17 SRS test cases</div>
          </div>
        </Link>

        <Link
          href="/platform/logs"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-amber-500"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <FileText className="h-4 w-4" />
          </div>
          <div className="mt-3">
            <div className="text-xs font-bold text-slate-900">System & Audit Logs</div>
            <div className="text-[11px] text-slate-500">RLS, Auth, POS & AI logs</div>
          </div>
        </Link>
      </section>

      {/* Tenant Registry */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Registered Supermarket Tenants</h2>
            <p className="text-xs text-slate-500">
              Manage tenant onboarding and active/suspended status (FR-011, BR-006)
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-3 pr-4">Tenant Business</th>
                <th className="py-3 pr-4">Slug</th>
                <th className="py-3 pr-4">Branches</th>
                <th className="py-3 pr-4">Plan</th>
                <th className="py-3 pr-4">Registered</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenants.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-semibold text-slate-900">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      {t.name}
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-500">{t.slug}</td>
                  <td className="py-3 pr-4 text-slate-700">{t.branchesCount}</td>
                  <td className="py-3 pr-4 text-slate-600">{t.plan}</td>
                  <td className="py-3 pr-4 text-slate-500">{t.registeredAt}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        t.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(t.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {t.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

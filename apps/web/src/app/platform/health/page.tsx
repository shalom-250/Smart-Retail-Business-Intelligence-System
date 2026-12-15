'use client';

import { useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Play,
  RefreshCw,
  Server,
  Terminal,
  XCircle,
} from 'lucide-react';

interface ServiceProbe {
  id: string;
  name: string;
  endpoint: string;
  probeUrl: string | null;
  status: 'ONLINE' | 'OFFLINE' | 'CHECKING' | 'MANAGED_BY_API';
  latencyMs: number | null;
  detail: string;
}

interface CliCommandItem {
  id: string;
  category: 'ALL_STACK' | 'FRONTEND' | 'BACKEND_DB' | 'AI_SERVICE';
  label: string;
  command: string;
  description: string;
}

const INITIAL_SERVICES: ServiceProbe[] = [
  {
    id: 'web',
    name: 'Next.js Web App',
    endpoint: 'http://localhost:3000',
    probeUrl: '/',
    status: 'ONLINE',
    latencyMs: 12,
    detail: 'Frontend UI & RBAC Portals (Port 3000)',
  },
  {
    id: 'api',
    name: 'NestJS Backend API',
    endpoint: 'http://localhost:4000/api/v1/health',
    probeUrl: 'http://localhost:4000/api/v1/health',
    status: 'OFFLINE',
    latencyMs: null,
    detail: 'REST API, JWT Auth, Swagger (/api/docs)',
  },
  {
    id: 'ai',
    name: 'Python FastAPI AI',
    endpoint: 'http://localhost:8000/health',
    probeUrl: 'http://localhost:8000/health',
    status: 'OFFLINE',
    latencyMs: null,
    detail: 'Scikit-learn Isolation Forest, FP-Growth & Forecasting',
  },
  {
    id: 'pg',
    name: 'PostgreSQL + RLS',
    endpoint: 'localhost:5432/srbis',
    probeUrl: null,
    status: 'MANAGED_BY_API',
    latencyMs: null,
    detail: 'Primary Relational DB with tenant_id Row-Level Security',
  },
  {
    id: 'redis',
    name: 'Redis + BullMQ',
    endpoint: 'localhost:6379',
    probeUrl: null,
    status: 'MANAGED_BY_API',
    latencyMs: null,
    detail: 'Cache & Background AI/Notification Queues',
  },
];

const CLI_COMMANDS: CliCommandItem[] = [
  {
    id: 'cmd-docker-up',
    category: 'ALL_STACK',
    label: 'Start Full Stack (Docker Compose)',
    command: 'docker compose up --build',
    description: 'Starts PostgreSQL, Redis, MinIO, Python AI, NestJS API, and Next.js Web.',
  },
  {
    id: 'cmd-docker-ps',
    category: 'ALL_STACK',
    label: 'Check All Container Status',
    command: 'docker compose ps',
    description: 'Lists running containers, healthchecks, and mapped ports.',
  },
  {
    id: 'cmd-web-dev',
    category: 'FRONTEND',
    label: 'Start Next.js Web Dev Server',
    command: 'cd apps/web; .\\node_modules\\.bin\\next.cmd dev -p 3000',
    description: 'Runs the SRBIS role-based frontend on http://localhost:3000.',
  },
  {
    id: 'cmd-web-tsc',
    category: 'FRONTEND',
    label: 'Typecheck Frontend (TypeScript)',
    command: 'cd apps/web; ..\\..\\node_modules\\.bin\\tsc.cmd --noEmit',
    description: 'Verifies zero TypeScript errors across all pages and components.',
  },
  {
    id: 'cmd-prisma-gen',
    category: 'BACKEND_DB',
    label: 'Generate Prisma Client & Migrate DB',
    command: 'pnpm --filter @srbis/api prisma:generate; pnpm --filter @srbis/api prisma:migrate',
    description: 'Generates Prisma ORM types and applies PostgreSQL schema migrations.',
  },
  {
    id: 'cmd-api-dev',
    category: 'BACKEND_DB',
    label: 'Start NestJS Backend API',
    command: 'pnpm --filter @srbis/api dev',
    description: 'Starts NestJS API on :4000 with Swagger docs at /api/docs.',
  },
  {
    id: 'cmd-pg-rls',
    category: 'BACKEND_DB',
    label: 'Inspect PostgreSQL + RLS Policies',
    command: 'docker exec -it srbis-postgres psql -U srbis -d srbis -c "\\dt"',
    description: 'Connects to PostgreSQL container and lists all tenant-isolated tables.',
  },
  {
    id: 'cmd-redis-ping',
    category: 'BACKEND_DB',
    label: 'Ping Redis Cache & Queue',
    command: 'docker exec -it srbis-redis redis-cli ping',
    description: 'Verifies Redis responds with PONG for BullMQ background jobs.',
  },
  {
    id: 'cmd-ai-dev',
    category: 'AI_SERVICE',
    label: 'Start Python FastAPI AI Service',
    command: 'cd apps/ai-service; uvicorn app.main:app --reload --port 8000',
    description: 'Starts FastAPI AI endpoints on http://localhost:8000/docs.',
  },
  {
    id: 'cmd-ai-test',
    category: 'AI_SERVICE',
    label: 'Run Python AI Unit Tests (Pytest)',
    command: 'pytest apps/ai-service/tests',
    description: 'Executes Pytest suite against FastAPI health and ML endpoints.',
  },
];

export default function PlatformHealthPage() {
  const [services, setServices] = useState<ServiceProbe[]>(INITIAL_SERVICES);
  const [probing, setProbing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cmdFilter, setCmdFilter] = useState<'ALL' | CliCommandItem['category']>('ALL');
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'SRBIS Technical Console v1.0 — Type "help", "probe", or click any command below to copy/inspect.',
  ]);

  const probeEndpoint = async (svc: ServiceProbe): Promise<ServiceProbe> => {
    if (!svc.probeUrl) return svc;
    const start = performance.now();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1800);
      const res = await fetch(svc.probeUrl, { signal: controller.signal });
      clearTimeout(timer);
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      if (res.ok) {
        return { ...svc, status: 'ONLINE', latencyMs };
      }
      return { ...svc, status: 'OFFLINE', latencyMs: null };
    } catch {
      return { ...svc, status: 'OFFLINE', latencyMs: null };
    }
  };

  const handleProbeAll = async () => {
    setProbing(true);
    const results = await Promise.all(services.map(probeEndpoint));
    const apiOnline = results.find((s) => s.id === 'api')?.status === 'ONLINE';
    const finalResults = results.map((s) => {
      if (s.id === 'pg' || s.id === 'redis') {
        return { ...s, status: apiOnline ? ('ONLINE' as const) : ('MANAGED_BY_API' as const) };
      }
      return s;
    });
    setServices(finalResults);
    setProbing(false);
    setTerminalHistory((prev) => [
      `[probe] ${finalResults.map((s) => `${s.id}=${s.status}${s.latencyMs ? `(${s.latencyMs}ms)` : ''}`).join(' | ')}`,
      ...prev,
    ]);
  };

  const copyCommand = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard fallback
    }
    setTerminalHistory((prev) => [`$ ${cmd}   [copied to clipboard]`, ...prev]);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = terminalInput.trim();
    if (!raw) return;
    const lower = raw.toLowerCase();
    if (lower === 'clear') {
      setTerminalHistory([]);
    } else if (lower === 'probe') {
      handleProbeAll();
    } else if (lower === 'help') {
      setTerminalHistory((prev) => [
        'Available commands: probe | clear | docker | prisma | pytest | api | web',
        `$ ${raw}`,
        ...prev,
      ]);
    } else {
      const match = CLI_COMMANDS.find(
        (c) =>
          c.command.toLowerCase().includes(lower) || c.label.toLowerCase().includes(lower),
      );
      setTerminalHistory((prev) => [
        match
          ? `→ Run in PowerShell: ${match.command}  (${match.description})`
          : `→ Run in PowerShell at D:\\Smart-Retail-Business-Intelligence-System: ${raw}`,
        `$ ${raw}`,
        ...prev,
      ]);
    }
    setTerminalInput('');
  };

  const visibleCommands = CLI_COMMANDS.filter(
    (c) => cmdFilter === 'ALL' || c.category === cmdFilter,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <Activity className="h-4 w-4" />
            <span>SRBIS Technical Monitor & Command Center (FR-106)</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            System Health, Live Probes & CLI Runbook
          </h1>
          <p className="text-xs text-slate-500">
            Probe running services in real time and copy exact commands to start or test Database, API, Frontend, and AI.
          </p>
        </div>

        <button
          type="button"
          onClick={handleProbeAll}
          disabled={probing}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${probing ? 'animate-spin' : ''}`} />
          {probing ? 'Probing Services...' : 'Probe All Services Now'}
        </button>
      </div>

      {/* Live Service Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {services.map((svc) => (
          <div key={svc.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              {svc.id === 'pg' || svc.id === 'redis' ? (
                <Database className="h-4 w-4 text-sky-600" />
              ) : (
                <Server className="h-4 w-4 text-emerald-600" />
              )}
              {svc.status === 'ONLINE' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> Healthy
                </span>
              ) : svc.status === 'OFFLINE' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                  <XCircle className="h-3 w-3" /> Not Running
                </span>
              ) : (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                  Via API/Docker
                </span>
              )}
            </div>
            <div className="mt-3 text-xs font-bold text-slate-900">{svc.name}</div>
            <div className="mt-0.5 font-mono text-[10px] text-slate-500">{svc.endpoint}</div>
            <div className="mt-1 text-[11px] text-slate-500">
              {svc.latencyMs !== null ? `Latency: ${svc.latencyMs}ms` : svc.detail}
            </div>
          </div>
        ))}
      </section>

      {/* Interactive Command Prompt Console */}
      <section className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-xs text-slate-200 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 font-mono font-bold text-emerald-400">
            <Terminal className="h-4 w-4" />
            <span>SRBIS Diagnostic Command Prompt</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            D:\Smart-Retail-Business-Intelligence-System
          </span>
        </div>

        <div className="mt-3 max-h-40 space-y-1 overflow-y-auto font-mono text-[11px] text-emerald-300">
          {terminalHistory.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>

        <form onSubmit={handleTerminalSubmit} className="mt-3 flex gap-2 border-t border-slate-800 pt-3">
          <span className="font-mono text-emerald-400">PS&gt;</span>
          <input
            type="text"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            placeholder='Type "probe", "help", "docker", "prisma", "pytest", or "clear"...'
            className="flex-1 bg-transparent font-mono text-xs text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
          >
            <Play className="h-3 w-3" /> Run
          </button>
        </form>
      </section>

      {/* Copyable PowerShell / Docker Runbook */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              PowerShell & Docker Commands (Full System Control)
            </h2>
            <p className="text-xs text-slate-500">
              Copy and paste any command into your terminal to start or test each layer.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'ALL_STACK', label: 'Docker Full Stack' },
              { id: 'FRONTEND', label: 'Frontend' },
              { id: 'BACKEND_DB', label: 'API & Database' },
              { id: 'AI_SERVICE', label: 'Python AI' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCmdFilter(f.id as typeof cmdFilter)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  cmdFilter === f.id
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {visibleCommands.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="mt-0.5 text-[11px] text-slate-500">{item.description}</p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-slate-900 px-3 py-2 font-mono text-[11px] text-emerald-300">
                <span className="truncate">{item.command}</span>
                <button
                  type="button"
                  onClick={() => copyCommand(item.id, item.command)}
                  className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] font-semibold text-white hover:bg-slate-700"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

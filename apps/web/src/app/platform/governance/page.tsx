'use client';

import { useState } from 'react';
import { KeyRound, Layers, Shield, Sliders, ToggleLeft, ToggleRight } from 'lucide-react';

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

const INITIAL_FLAGS: FeatureFlag[] = [
  {
    id: 'flag-ai-anomaly',
    name: 'AI Sales & Inventory Anomaly Detection',
    description: 'Enables Isolation Forest background scoring via Python FastAPI service.',
    enabled: true,
  },
  {
    id: 'flag-ai-forecast',
    name: 'AI Demand Forecasting & Basket Rules',
    description: 'Enables LightGBM/Prophet forecasting and FP-Growth product associations.',
    enabled: true,
  },
  {
    id: 'flag-pos-camera',
    name: 'POS Camera Barcode & QR Scanning',
    description: 'Allows cashiers to use browser camera scanning in addition to USB HID scanners.',
    enabled: true,
  },
  {
    id: 'flag-self-signup',
    name: 'New Tenant Self-Registration',
    description: 'Allows new supermarket businesses to register via /api/v1/auth/register-business.',
    enabled: true,
  },
  {
    id: 'flag-maintenance',
    name: 'Global Maintenance Mode',
    description: 'Pauses non-admin traffic during scheduled database upgrades (NFR-039).',
    enabled: false,
  },
];

const QUEUES = [
  { name: 'ai-anomaly-scan', active: 1, waiting: 3, failed: 0 },
  { name: 'demand-forecast-batch', active: 0, waiting: 2, failed: 0 },
  { name: 'low-stock-notifications', active: 2, waiting: 0, failed: 0 },
];

export default function PlatformGovernancePage() {
  const [flags, setFlags] = useState<FeatureFlag[]>(INITIAL_FLAGS);
  const [rateLimitPerMin, setRateLimitPerMin] = useState(20);
  const [jwtTtlMinutes, setJwtTtlMinutes] = useState(15);
  const [ticketId, setTicketId] = useState('');
  const [reason, setReason] = useState('');
  const [supportLog, setSupportLog] = useState<string | null>(null);

  const toggleFlag = (id: string) => {
    setFlags((prev) => prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  const handleSupportRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketId.trim() || !reason.trim()) return;
    setSupportLog(
      `Audited support session logged for Ticket ${ticketId.trim()} — "${reason.trim()}" (Expires in 30m, BR-012).`,
    );
    setTicketId('');
    setReason('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <Sliders className="h-4 w-4" />
          <span>Platform-Wide Control Plane</span>
        </div>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Governance, Feature Flags & Security Controls
        </h1>
        <p className="text-xs text-slate-500">
          Manage global feature flags, rate limits, BullMQ queues, and audited support access (SRS 2.3.1).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Feature Flags */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">Global Feature Flags & Kill-Switches</h2>
          <div className="mt-4 space-y-3">
            {flags.map((flag) => (
              <div
                key={flag.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">{flag.name}</div>
                  <div className="text-[11px] text-slate-500">{flag.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFlag(flag.id)}
                  className="shrink-0 text-emerald-600"
                  aria-label={`Toggle ${flag.name}`}
                >
                  {flag.enabled ? (
                    <ToggleRight className="h-7 w-7 text-emerald-600" />
                  ) : (
                    <ToggleLeft className="h-7 w-7 text-slate-400" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Security & Queue Controls */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-sky-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Global Security & Rate-Limiting (NFR-014, NFR-021)
              </h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Login Rate Limit (req/min/IP)
                </label>
                <input
                  type="number"
                  min={5}
                  value={rateLimitPerMin}
                  onChange={(e) => setRateLimitPerMin(Number(e.target.value) || 20)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  JWT Access Token TTL (minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  value={jwtTtlMinutes}
                  onChange={(e) => setJwtTtlMinutes(Number(e.target.value) || 15)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Redis + BullMQ Job Queues (NFR-046, NFR-107)
              </h2>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              {QUEUES.map((q) => (
                <div
                  key={q.name}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
                >
                  <span className="font-mono font-semibold text-slate-800">{q.name}</span>
                  <span className="text-slate-500">
                    Active: <strong>{q.active}</strong> · Waiting: <strong>{q.waiting}</strong> ·
                    Failed: <strong className="text-emerald-600">{q.failed}</strong>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Audited Support Access Request (SRS 2.3.1, BR-012)
              </h2>
            </div>
            <form onSubmit={handleSupportRequest} className="mt-3 space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={ticketId}
                  onChange={(e) => setTicketId(e.target.value)}
                  placeholder="Support Ticket # (e.g. SUP-402)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explicit reason for tenant support"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Log Audited Support Request
              </button>
              {supportLog && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  {supportLog}
                </div>
              )}
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

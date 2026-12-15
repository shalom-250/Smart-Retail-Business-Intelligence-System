'use client';

import { useState } from 'react';
import { ArrowRight, Lock, Mail, Store } from 'lucide-react';
import { useRole } from '@/components/auth/RoleProvider';
import { ALL_ROLES, UserRole } from '@/lib/rbac';

export default function LoginPage() {
  const { loginAsRole, loginWithCredentials } = useRole();
  const [email, setEmail] = useState('cashier.remera@kigalifresh.rw');
  const [password, setPassword] = useState('Srbis@2026!');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await loginWithCredentials(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f7fa] p-6">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-12">
        {/* Left: Sign-In Form */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900">SRBIS</div>
                <div className="text-xs text-slate-500">Smart Retail Business Intelligence</div>
              </div>
            </div>

            <h1 className="mt-8 text-xl font-bold text-slate-900">Sign in to your workspace</h1>
            <p className="mt-1 text-xs text-slate-500">
              Each employee role opens its own dedicated supermarket platform.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700">Email Address</label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="mt-8 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
            Rwanda Retail Digitalization · Default Currency: <strong>RWF</strong>
          </div>
        </div>

        {/* Right: Direct Role Portals */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">
            Select Your Role Portal (Quick Sign-In)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Click any role to sign in and launch only the pages authorized for that role.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {ALL_ROLES.map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => loginAsRole(r.role as UserRole)}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{r.label}</span>
                    <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 shadow-sm">
                      {r.defaultRoute}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-slate-600">
                    {r.personaName} · {r.demoEmail}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-500">
                    {r.responsibilitiesSummary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

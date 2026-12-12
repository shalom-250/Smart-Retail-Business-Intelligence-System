'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Boxes,
  BrainCircuit,
  Building2,
  Download,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  ShoppingCart,
  Store,
} from 'lucide-react';
import { DEMO_BRANCHES, DEMO_TENANT } from '@/lib/mock-data';
import { useState } from 'react';

const navItems = [
  { href: '/', label: 'Owner Dashboard', icon: LayoutDashboard },
  { href: '/pos', label: 'POS Terminal', icon: ShoppingCart },
  { href: '/inventory', label: 'Inventory', icon: Boxes },
  { href: '/ai', label: 'AI Intelligence', icon: BrainCircuit },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [selectedBranch, setSelectedBranch] = useState('ALL');

  return (
    <div className="flex min-h-screen bg-[#f5f7fa]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900">SRBIS</div>
            <div className="text-[11px] font-medium text-slate-500">Smart Retail BI</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </div>
          <nav className="mt-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Organization
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4 text-slate-400" />
              <span>{DEMO_BRANCHES.length} Active Branches</span>
            </div>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              Settings
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              <HelpCircle className="h-4 w-4 text-slate-400" />
              Help / Support
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-emerald-50/80 p-3.5">
            <div className="text-xs font-semibold text-emerald-900">{DEMO_TENANT.name}</div>
            <div className="mt-0.5 text-[11px] text-emerald-700">
              Demo Dataset Active (NFR-091)
            </div>
          </div>
          <button
            type="button"
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 py-3.5 backdrop-blur">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{DEMO_TENANT.owner}</h2>
            <p className="text-xs text-slate-500">
              {DEMO_TENANT.name} · {DEMO_TENANT.role}
            </p>
          </div>

          {/* Mobile quick nav */}
          <div className="flex items-center gap-1 lg:hidden">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <select
              aria-label="Select branch"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Branches (4)</option>
              {DEMO_BRANCHES.map((b) => (
                <option key={b.id} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>

            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search SKU, branch..."
                className="w-40 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>

            <button
              type="button"
              className="hidden items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              JP
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

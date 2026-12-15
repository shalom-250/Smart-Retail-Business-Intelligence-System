'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  ArrowLeftRight,
  Bell,
  Boxes,
  BrainCircuit,
  Building2,
  ClipboardCheck,
  Database,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Receipt,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  ShoppingCart,
  Sliders,
  Store,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useRole } from '@/components/auth/RoleProvider';
import { DEMO_TENANT } from '@/lib/mock-data';
import { NavItemConfig } from '@/lib/rbac';

const ICON_MAP: Record<NavItemConfig['iconName'], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  BrainCircuit,
  ShieldCheck,
  Users,
  ClipboardCheck,
  Truck,
  Package,
  Building2,
  Receipt,
  ArrowLeftRight,
  Activity,
  FlaskConical,
  FileText,
  Database,
  Sliders,
  Wallet,
  RotateCcw,
  ScanLine,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { activeRole, roleDef, isAuthenticated, isHydrated, logout } = useRole();

  const isLoginPage = pathname === '/login';

  useEffect(() => {
    if (isHydrated && !isAuthenticated && !isLoginPage) {
      router.replace('/login');
    }
  }, [isHydrated, isAuthenticated, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fa] text-xs font-medium text-slate-500">
        Loading your workspace...
      </div>
    );
  }

  const isRouteAllowed = roleDef.allowedRoutes.includes(pathname);
  const initials = roleDef.personaName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');

  return (
    <div className="flex min-h-screen bg-[#f5f7fa]">
      {/* Strictly Role-Scoped Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900">SRBIS</div>
            <div className="text-[11px] font-medium text-slate-500">
              {activeRole === 'PLATFORM_SUPER_ADMIN' ? 'Platform SaaS' : DEMO_TENANT.name}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {roleDef.shortTitle} Portal
          </div>
          <nav className="mt-2 space-y-1">
            {roleDef.navItems.map((item) => {
              const Icon = ICON_MAP[item.iconName];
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

          <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Signed-In Role
            </div>
            <div className="mt-1 text-xs font-semibold text-slate-800">{roleDef.label}</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              {roleDef.responsibilitiesSummary}
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          {roleDef.assignedBranch && (
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-emerald-50/80 px-3 py-2 text-[11px] font-medium text-emerald-800">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="truncate">{roleDef.assignedBranch}</span>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Logout / Switch Account
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 py-3.5 backdrop-blur">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{roleDef.personaName}</h2>
            <p className="text-xs text-slate-500">
              {roleDef.label}
              {roleDef.assignedBranch ? ` · ${roleDef.assignedBranch}` : ' · SRBIS SaaS Platform'}
            </p>
          </div>

          {/* Mobile quick nav */}
          <div className="flex items-center gap-1 lg:hidden">
            {roleDef.navItems.map((item) => {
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
            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Switch Account
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              {initials}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">
          {isRouteAllowed ? (
            children
          ) : (
            <div className="mx-auto mt-16 max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-lg font-bold text-slate-900">Access Restricted (403)</h1>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                You are signed in as <strong>{roleDef.label}</strong>, which is not authorized to
                access <code className="rounded bg-slate-100 px-1.5 py-0.5">{pathname}</code>.
              </p>
              <Link
                href={roleDef.defaultRoute}
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Go to My {roleDef.shortTitle} Platform
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

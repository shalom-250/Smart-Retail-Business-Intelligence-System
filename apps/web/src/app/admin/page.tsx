'use client';

import Link from 'next/link';
import { Building2, Package, Truck, Users } from 'lucide-react';
import { DEMO_BRANCHES } from '@/lib/mock-data';
import { useStore } from '@/lib/store';

export default function AdminOverviewPage() {
  const { products } = useStore();

  const cards = [
    {
      title: 'Products & Barcodes',
      count: `${products.length} Products`,
      description: 'Register products, generate EAN-13 barcodes or QR codes, and manage RWF pricing.',
      href: '/admin/products',
      icon: Package,
    },
    {
      title: 'Employees & Roles',
      count: '4 Active Staff',
      description: 'Create employee accounts, assign RBAC roles, and configure branch access.',
      href: '/admin/employees',
      icon: Users,
    },
    {
      title: 'Suppliers Directory',
      count: '3 Suppliers',
      description: 'Maintain supplier business profiles, contacts, and product categories.',
      href: '/admin/suppliers',
      icon: Truck,
    },
    {
      title: 'Branches & Settings',
      count: `${DEMO_BRANCHES.length} Branches`,
      description: 'Register supermarket branches, update branch locations, and manage status.',
      href: '/admin/branches',
      icon: Building2,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Business Administration Overview</h1>
        <p className="text-xs text-slate-500">
          Select a module from the sidebar or below to manage your supermarket configuration.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-500"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {c.count}
                </span>
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{c.title}</h2>
              <p className="mt-1 text-xs text-slate-500">{c.description}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}

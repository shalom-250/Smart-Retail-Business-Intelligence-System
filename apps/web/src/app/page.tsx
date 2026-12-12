'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Clock,
  Filter,
  Search,
  ShoppingBag,
} from 'lucide-react';
import {
  DEMO_ANOMALIES,
  DEMO_BRANCHES,
  DEMO_PRODUCTS,
  SALES_TRENDS_MONTHLY,
  formatRwf,
} from '@/lib/mock-data';

function MiniSparkline({ points, color }: { points: number[]; color: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const coords = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * 68;
      const y = 24 - ((v - min) / range) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width="72" height="28" viewBox="0 0 72 28" className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export default function OwnerDashboardPage() {
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number>(5);
  const [productQuery, setProductQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const totalRevenue = DEMO_BRANCHES.reduce((acc, b) => acc + b.revenueRwf, 0);
  const totalOrders = DEMO_BRANCHES.reduce((acc, b) => acc + b.ordersCount, 0);
  const lowStockCount = DEMO_PRODUCTS.filter((p) => p.stock <= p.reorderLevel).length;

  const filteredProducts = useMemo(() => {
    return DEMO_PRODUCTS.filter((p) => {
      const matchesQuery =
        p.name.toLowerCase().includes(productQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(productQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      return matchesQuery && matchesCategory;
    }).sort((a, b) => b.monthlyRevenueRwf - a.monthlyRevenueRwf);
  }, [productQuery, categoryFilter]);

  const activePoint = SALES_TRENDS_MONTHLY[hoveredMonthIdx];

  const buildPolyline = (key: 'current' | 'previous') =>
    SALES_TRENDS_MONTHLY.map((d, i) => {
      const x = 36 + (i / (SALES_TRENDS_MONTHLY.length - 1)) * 520;
      const y = 170 - (d[key] / 100) * 145;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* KPI Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Total Orders</div>
                <div className="mt-0.5 text-2xl font-bold text-slate-900">
                  {totalOrders.toLocaleString()}
                </div>
              </div>
            </div>
            <MiniSparkline points={[22, 34, 28, 42, 39, 54, 60]} color="#10b981" />
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400">vs last month</span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
              <ArrowUpRight className="h-3.5 w-3.5" /> 12%
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Pending Approvals</div>
                <div className="mt-0.5 text-2xl font-bold text-slate-900">14</div>
              </div>
            </div>
            <MiniSparkline points={[28, 25, 31, 20, 18, 15, 14]} color="#f59e0b" />
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400">POs & Stock Adjustments</span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
              <ArrowDownRight className="h-3.5 w-3.5" /> 22%
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Banknote className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Total Revenue</div>
                <div className="mt-0.5 text-xl font-bold text-slate-900">
                  {formatRwf(totalRevenue)}
                </div>
              </div>
            </div>
            <MiniSparkline points={[30, 35, 33, 44, 48, 52, 65]} color="#8b5cf6" />
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400">All 4 branches</span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-violet-700">
              <ArrowUpRight className="h-3.5 w-3.5" /> 16%
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Low Stock Alerts</div>
                <div className="mt-0.5 text-2xl font-bold text-slate-900">{lowStockCount}</div>
              </div>
            </div>
            <MiniSparkline points={[12, 10, 14, 9, 8, 6, 4]} color="#f43f5e" />
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400">Below reorder level</span>
            <Link href="/inventory" className="font-semibold text-rose-600 hover:underline">
              Review Stock →
            </Link>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 cols */}
        <div className="space-y-6 lg:col-span-2">
          {/* Sales Trends Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Sales Trends</h3>
                <div className="mt-1 flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Current Year
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Previous Year
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                {activePoint.month} Growth: Current {activePoint.current}% · Previous{' '}
                {activePoint.previous}%
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <svg viewBox="0 0 580 205" className="h-56 w-full min-w-[460px]">
                {[0, 25, 50, 75, 100].map((pct) => {
                  const y = 170 - (pct / 100) * 145;
                  return (
                    <g key={pct}>
                      <line x1="36" x2="560" y1={y} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                      <text x="4" y={y + 4} fontSize="10" fill="#94a3b8">
                        {pct}%
                      </text>
                    </g>
                  );
                })}

                <polyline
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="2.5"
                  points={buildPolyline('previous')}
                />
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  points={buildPolyline('current')}
                />

                {SALES_TRENDS_MONTHLY.map((d, i) => {
                  const x = 36 + (i / (SALES_TRENDS_MONTHLY.length - 1)) * 520;
                  const yCurr = 170 - (d.current / 100) * 145;
                  const isHovered = i === hoveredMonthIdx;
                  return (
                    <g
                      key={d.month}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredMonthIdx(i)}
                    >
                      {isHovered && (
                        <line
                          x1={x}
                          x2={x}
                          y1="20"
                          y2="170"
                          stroke="#cbd5e1"
                          strokeDasharray="4 4"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={yCurr}
                        r={isHovered ? 5 : 3}
                        fill="#059669"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text x={x - 10} y="192" fontSize="10" fill="#64748b">
                        {d.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Top Selling Products */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-900">Top Selling Products</h3>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Search product..."
                    className="w-36 bg-transparent text-xs outline-none"
                  />
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
                  <Filter className="h-3.5 w-3.5 text-slate-400" />
                  <select
                    aria-label="Filter product category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-transparent text-xs text-slate-700 outline-none"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Grains & Staples">Grains & Staples</option>
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Household">Household</option>
                    <option value="Personal Care">Personal Care</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                    <th className="py-3 pr-4">Product Name</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Current Stock</th>
                    <th className="py-3 pr-4">Last Low Date</th>
                    <th className="py-3 text-right">Monthly Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.slice(0, 5).map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-medium text-slate-900">{product.name}</td>
                      <td className="py-3 pr-4 text-xs text-slate-500">{product.category}</td>
                      <td className="py-3 pr-4 text-xs">
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold ${
                            product.stock === 0
                              ? 'bg-rose-50 text-rose-700'
                              : product.stock <= product.reorderLevel
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {product.stock} {product.unit}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-500">{product.lastLowDate}</td>
                      <td className="py-3 text-right font-semibold text-slate-900">
                        {formatRwf(product.monthlyRevenueRwf)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Col: Revenue by Branch + AI Alerts */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Revenue by Branch</h3>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Monthly (RWF)
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {DEMO_BRANCHES.map((branch, idx) => {
                const pct = Math.min(100, Math.round((branch.revenueRwf / branch.targetRwf) * 100));
                const barColors = [
                  'bg-sky-500',
                  'bg-emerald-500',
                  'bg-orange-500',
                  'bg-violet-500',
                ];
                return (
                  <div key={branch.id}>
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-800">{branch.name}</span>
                        <span className="ml-1.5 text-slate-400">({branch.code})</span>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {formatRwf(branch.revenueRwf)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                      <span>{branch.location}</span>
                      <span>
                        {pct}% of target ({branch.growthPct > 0 ? '+' : ''}
                        {branch.growthPct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">AI & Operational Alerts</h3>
              <Link href="/ai" className="text-xs font-semibold text-emerald-600 hover:underline">
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {DEMO_ANOMALIES.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        alert.severity === 'HIGH'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {alert.type} · {alert.severity}
                    </span>
                    <span className="text-[11px] text-slate-400">{alert.branchName}</span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-slate-900">{alert.title}</div>
                  <p className="mt-1 text-[11px] text-slate-500">{alert.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

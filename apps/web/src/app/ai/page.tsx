'use client';

import { useState } from 'react';
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  Info,
  ShoppingBasket,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AnomalyAlert,
  DEMO_ANOMALIES,
  DEMO_BASKET_RULES,
  DEMO_FORECAST_MODELS,
  DEMO_FORECAST_SERIES,
} from '@/lib/mock-data';

export default function AiIntelligencePage() {
  const [alerts, setAlerts] = useState<AnomalyAlert[]>(DEMO_ANOMALIES);
  const [alertFilter, setAlertFilter] = useState<'ALL' | 'SALES' | 'INVENTORY'>('ALL');
  const [explainModel, setExplainModel] = useState<string | null>(null);

  const visibleAlerts = alerts.filter((a) => alertFilter === 'ALL' || a.type === alertFilter);

  const updateAlertStatus = (id: string, nextStatus: AnomalyAlert['status']) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)));
  };

  const buildForecastLine = (key: 'lightgbm' | 'xgboost' | 'prophet' | 'baseline') => {
    return DEMO_FORECAST_SERIES.map((pt, i) => {
      const x = 40 + (i / (DEMO_FORECAST_SERIES.length - 1)) * 420;
      const y = 165 - ((pt[key] - 600) / 700) * 140;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header & Human-Oversight Notice */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-600">
            <BrainCircuit className="h-4 w-4" />
            <span>AI-Driven Supply Forecasting & Anomaly Detection</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">AI Intelligence Dashboard</h1>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs text-sky-800">
          <Info className="h-4 w-4 shrink-0 text-sky-600" />
          <span>
            Decision-support insights (Demo Dataset · NFR-091). Human review required before action
            (BR-101).
          </span>
        </div>
      </div>

      {/* Top Row: Accuracy Bar Chart + Multi-Model Forecast */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Forecast Accuracy (%) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">Forecast Accuracy (%) vs. Baseline</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Evaluated on held-out validation split (NFR-083)
          </p>

          <div className="mt-5 space-y-3.5">
            {DEMO_FORECAST_MODELS.map((m) => (
              <div key={m.model} className="flex items-center gap-3 text-xs">
                <div className="w-36 shrink-0 text-right font-medium text-slate-600">{m.model}</div>
                <div className="flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-3 rounded-full ${
                      m.model === 'Moving Avg Baseline' ? 'bg-slate-400' : 'bg-sky-500'
                    }`}
                    style={{ width: `${m.accuracyPct}%` }}
                  />
                </div>
                <div className="w-10 font-bold text-slate-800">{m.accuracyPct}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Demand Forecast Multi-Line */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Demand Forecast (Next 6 Weeks — Top Models)
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Estimated weekly unit demand · Inyange Fresh Milk (1L)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-sky-600" /> LightGBM
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-indigo-900" /> XGBoost
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Prophet
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-400" /> Baseline
              </span>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <svg viewBox="0 0 490 195" className="h-52 w-full min-w-[380px]">
              {[600, 800, 1000, 1200].map((val) => {
                const y = 165 - ((val - 600) / 700) * 140;
                return (
                  <g key={val}>
                    <line x1="40" x2="465" y1={y} y2={y} stroke="#f1f5f9" />
                    <text x="4" y={y + 4} fontSize="10" fill="#94a3b8">
                      {val}
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#94a3b8"
                strokeDasharray="4 4"
                strokeWidth="2"
                points={buildForecastLine('baseline')}
              />
              <polyline
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2"
                points={buildForecastLine('prophet')}
              />
              <polyline
                fill="none"
                stroke="#312e81"
                strokeWidth="2"
                points={buildForecastLine('xgboost')}
              />
              <polyline
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.5"
                points={buildForecastLine('lightgbm')}
              />

              {DEMO_FORECAST_SERIES.map((pt, i) => {
                const x = 40 + (i / (DEMO_FORECAST_SERIES.length - 1)) * 420;
                const y = 165 - ((pt.lightgbm - 600) / 700) * 140;
                return (
                  <g key={pt.week}>
                    <circle cx={x} cy={y} r="3.5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
                    <text x={x - 12} y="185" fontSize="10" fill="#64748b">
                      {pt.week}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Middle Row: Error Matrix + Market Basket Rules */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Error and Accuracy Matrix */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900">Error & Accuracy Matrix</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-sky-50/70 text-slate-600">
                  <th className="px-3 py-2.5 font-semibold">Model</th>
                  <th className="px-3 py-2.5 font-semibold">MAE</th>
                  <th className="px-3 py-2.5 font-semibold">RMSE</th>
                  <th className="px-3 py-2.5 font-semibold">R² Score</th>
                  <th className="px-3 py-2.5 font-semibold">Accuracy (%)</th>
                  <th className="px-3 py-2.5 font-semibold">Rank</th>
                  <th className="px-3 py-2.5 font-semibold">Explainable AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_FORECAST_MODELS.map((m) => (
                  <tr key={m.model} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{m.model}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.mae.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.rmse.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.r2Score.toFixed(2)}</td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{m.accuracyPct}%</td>
                    <td className="px-3 py-2.5 text-slate-600">#{m.rank}</td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setExplainModel(m.model)}
                        className="font-semibold text-emerald-600 underline hover:text-emerald-700"
                      >
                        inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Purchasing Patterns (Market Basket) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2">
            <ShoppingBasket className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Purchasing Patterns (FP-Growth Associations)
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Products frequently purchased together across branches (FR-088)
          </p>

          <div className="mt-4 space-y-3">
            {DEMO_BASKET_RULES.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
              >
                <div className="font-semibold text-slate-900">
                  {rule.antecedent} <span className="text-emerald-600">→</span> {rule.consequent}
                </div>
                <div className="mt-1.5 flex gap-4 text-[11px] text-slate-500">
                  <span>Support: {rule.supportPct}%</span>
                  <span>Confidence: {rule.confidencePct}%</span>
                  <span className="font-semibold text-sky-700">Lift: {rule.lift}x</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Row: Anomaly Detection Alerts */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-500" />
            <h2 className="text-sm font-bold text-slate-900">
              Sales & Inventory Anomaly Alerts (FR-086, FR-087, FR-091)
            </h2>
          </div>

          <div className="flex gap-2">
            {(['ALL', 'SALES', 'INVENTORY'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setAlertFilter(tab)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  alertFilter === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {visibleAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
            >
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`rounded-full px-2 py-0.5 font-bold ${
                      alert.severity === 'HIGH'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {alert.type} · {alert.severity}
                  </span>
                  <span className="text-slate-400">{alert.detectedAt}</span>
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900">{alert.title}</div>
                <div className="mt-1 text-[11px] font-medium text-sky-700">{alert.branchName}</div>
                <p className="mt-2 text-xs text-slate-500">{alert.explanation}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {alert.status}
                </span>
                {alert.status !== 'ACKNOWLEDGED' && (
                  <button
                    type="button"
                    onClick={() => updateAlertStatus(alert.id, 'ACKNOWLEDGED')}
                    className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Explainable AI Modal */}
      {explainModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-sky-600">
                <Sparkles className="h-4 w-4" />
                <h3 className="text-sm font-bold text-slate-900">
                  Explainable AI · {explainModel}
                </h3>
              </div>
              <button type="button" onClick={() => setExplainModel(null)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs text-slate-600">
              <p>
                Top contributing factors for the 6-week demand forecast (FR-092, NFR-086):
              </p>
              {[
                { feature: 'Day-of-Week Seasonality (Fri–Sun)', weight: 38 },
                { feature: '14-Day Rolling Sales Velocity', weight: 31 },
                { feature: 'End-of-Month Payday Cycle', weight: 19 },
                { feature: 'Active Branch Promotion Flag', weight: 12 },
              ].map((f) => (
                <div key={f.feature}>
                  <div className="flex justify-between font-medium text-slate-800">
                    <span>{f.feature}</span>
                    <span>{f.weight}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-sky-500" style={{ width: `${f.weight}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

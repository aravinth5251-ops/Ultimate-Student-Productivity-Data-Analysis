import React from "react";
import { AlertTriangle, Columns3, Copy, Database, Hash, Tag } from "lucide-react";
import type { OverviewPayload } from "../types";
import { DataInputPanel } from "./DataInputPanel";
import { DataTable } from "./DataTable";

interface Props {
  overview: OverviewPayload;
  refreshTrigger: number;
  onDataUpdated: (data: OverviewPayload, msg: string) => void;
  onError: (msg: string) => void;
}

export const OverviewTab: React.FC<Props> = ({ overview, refreshTrigger, onDataUpdated, onError }) => {
  const sc = overview.summary_cards;

  const kpiCards = sc
    ? [
        { label: "Total Records", val: sc.total_records.toLocaleString(), icon: Database, tone: "bg-blue-50 text-blue-600" },
        { label: "Total Columns", val: sc.total_columns, icon: Columns3, tone: "bg-purple-50 text-purple-600" },
        { label: "Numerical Columns", val: sc.numerical_columns, icon: Hash, tone: "bg-indigo-50 text-indigo-600" },
        { label: "Categorical Columns", val: sc.categorical_columns, icon: Tag, tone: "bg-sky-50 text-sky-600" },
        {
          label: "Missing Values",
          val: sc.missing_values.toLocaleString(),
          icon: AlertTriangle,
          tone: sc.missing_values > 0 ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600",
        },
        {
          label: "Duplicate Records",
          val: sc.duplicate_records.toLocaleString(),
          icon: Copy,
          tone: sc.duplicate_records > 0 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Dynamic Data Input Panel */}
      <DataInputPanel overview={overview} onDataUpdated={onDataUpdated} onError={onError} />

      {overview.has_dataset && sc && (
        <>
          {/* 6 Dynamic Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {kpiCards.map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-500">{k.label}</span>
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${k.tone}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 font-mono">{k.val}</div>
                </div>
              );
            })}
          </div>

          {/* Paginated Searchable Full Dataset Preview */}
          <DataTable
            datasetMode="current"
            title={`Full Dataset Explorer — ${overview.filename}`}
            refreshTrigger={refreshTrigger}
          />

          {/* Dataset Info & Column Data Types */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
                <h3 className="text-sm font-bold text-slate-800">Dataset Information &amp; Column Data Types</h3>
              </div>
              <div className="overflow-x-auto max-h-80">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2">Column</th>
                      <th className="px-3 py-2">Role</th>
                      <th className="px-3 py-2">Dtype</th>
                      <th className="px-3 py-2">Missing</th>
                      <th className="px-3 py-2">Unique</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview.dtypes?.map((d) => (
                      <tr key={d.column} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-mono font-semibold text-slate-800">{d.column}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              d.role === "Numerical"
                                ? "bg-blue-100 text-blue-700"
                                : d.role === "Categorical"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {d.role}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-600">{d.dtype}</td>
                        <td className="px-3 py-2 font-mono">
                          {d.missing} ({d.missing_pct}%)
                        </td>
                        <td className="px-3 py-2 font-mono">{d.unique.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Categorical Summary */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
                <h3 className="text-sm font-bold text-slate-800">Categorical Column Summary</h3>
              </div>
              <div className="p-4 max-h-80 overflow-y-auto space-y-3">
                {overview.categorical_summary?.length === 0 ? (
                  <p className="text-xs text-slate-500">No categorical columns in the current active selection.</p>
                ) : (
                  overview.categorical_summary?.map((cat) => (
                    <div key={cat.column} className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs font-bold text-slate-800">{cat.column}</span>
                        <span className="text-[11px] text-slate-500">
                          {cat.unique} unique &bull; Mode: <strong>{cat.top}</strong>
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.distribution.map((item) => (
                          <span
                            key={item.label}
                            className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] text-slate-700"
                          >
                            {item.label}: <strong className="font-mono">{item.count.toLocaleString()}</strong> ({item.pct}%)
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Numerical Summary Table */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800">Numerical Summary</h3>
            </div>
            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2">Column</th>
                    <th className="px-3 py-2">Count</th>
                    <th className="px-3 py-2">Mean</th>
                    <th className="px-3 py-2">Std Dev</th>
                    <th className="px-3 py-2">Min</th>
                    <th className="px-3 py-2">Q1</th>
                    <th className="px-3 py-2">Median</th>
                    <th className="px-3 py-2">Q3</th>
                    <th className="px-3 py-2">Max</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.numerical_summary?.map((s) => (
                    <tr key={s.column} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono font-semibold text-slate-800">{s.column}</td>
                      <td className="px-3 py-2 font-mono">{s.count.toLocaleString()}</td>
                      <td className="px-3 py-2 font-mono">{s.mean.toFixed(2)}</td>
                      <td className="px-3 py-2 font-mono">{s.std.toFixed(2)}</td>
                      <td className="px-3 py-2 font-mono">{s.min.toFixed(2)}</td>
                      <td className="px-3 py-2 font-mono">{s.q1.toFixed(2)}</td>
                      <td className="px-3 py-2 font-mono">{s.median.toFixed(2)}</td>
                      <td className="px-3 py-2 font-mono">{s.q3.toFixed(2)}</td>
                      <td className="px-3 py-2 font-mono">{s.max.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

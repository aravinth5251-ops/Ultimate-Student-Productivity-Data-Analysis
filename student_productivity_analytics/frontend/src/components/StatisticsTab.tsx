import React, { useEffect, useState } from "react";
import { api } from "../api";
import type { OverviewPayload, StatisticsPayload } from "../types";

interface Props {
  overview: OverviewPayload;
  refreshTrigger: number;
  onError: (msg: string) => void;
}

export const StatisticsTab: React.FC<Props> = ({ overview, refreshTrigger, onError }) => {
  const [statsData, setStatsData] = useState<StatisticsPayload | null>(null);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!overview.has_dataset) return;
    api
      .getStatistics()
      .then(setStatsData)
      .catch((err) => onError(err.message || "Failed to compute statistics."));
  }, [overview.has_dataset, refreshTrigger]);

  if (!statsData) return <div className="p-8 text-center text-sm text-slate-500">Calculating descriptive statistics...</div>;

  const filteredStats = statsData.statistics.filter((s) =>
    s.column.toLowerCase().includes(filter.trim().toLowerCase())
  );

  function corrCellClass(val: number | null) {
    if (val === null) return "bg-slate-50 text-slate-400";
    if (val >= 0.5) return "bg-blue-600 text-white font-bold";
    if (val >= 0.2) return "bg-blue-100 text-blue-900 font-semibold";
    if (val <= -0.4) return "bg-purple-600 text-white font-bold";
    if (val <= -0.15) return "bg-purple-100 text-purple-900 font-semibold";
    return "bg-white text-slate-700";
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Descriptive Statistics (Numerical Columns)</h3>
            <p className="text-xs text-slate-500">Mean, Median, Mode, Min, Max, Range, Variance, Std Dev, Quartiles, and Count</p>
          </div>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter numerical column..."
            className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white"
          />
        </div>
        <div className="overflow-x-auto max-h-[440px]">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5">Column</th>
                <th className="px-3 py-2.5">Count</th>
                <th className="px-3 py-2.5">Mean</th>
                <th className="px-3 py-2.5">Median (Q2)</th>
                <th className="px-3 py-2.5">Mode</th>
                <th className="px-3 py-2.5">Min</th>
                <th className="px-3 py-2.5">Max</th>
                <th className="px-3 py-2.5">Range</th>
                <th className="px-3 py-2.5">Variance</th>
                <th className="px-3 py-2.5">Std Dev</th>
                <th className="px-3 py-2.5">Q1 (25%)</th>
                <th className="px-3 py-2.5">Q3 (75%)</th>
                <th className="px-3 py-2.5">IQR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStats.map((s) => (
                <tr key={s.column} className="hover:bg-blue-50/30">
                  <td className="px-3 py-2 font-mono font-semibold text-slate-900">{s.column}</td>
                  <td className="px-3 py-2 font-mono">{s.count.toLocaleString()}</td>
                  <td className="px-3 py-2 font-mono">{s.mean}</td>
                  <td className="px-3 py-2 font-mono">{s.median}</td>
                  <td className="px-3 py-2 font-mono">{s.mode ?? "-"}</td>
                  <td className="px-3 py-2 font-mono">{s.min}</td>
                  <td className="px-3 py-2 font-mono">{s.max}</td>
                  <td className="px-3 py-2 font-mono">{s.range}</td>
                  <td className="px-3 py-2 font-mono">{s.variance}</td>
                  <td className="px-3 py-2 font-mono">{s.std}</td>
                  <td className="px-3 py-2 font-mono">{s.q1}</td>
                  <td className="px-3 py-2 font-mono">{s.q3}</td>
                  <td className="px-3 py-2 font-mono">{s.iqr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Correlation Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <h3 className="text-sm font-bold text-slate-800">Pearson Correlation Matrix</h3>
          <p className="text-xs text-slate-500">Blue highlights positive correlations; purple highlights negative correlations.</p>
        </div>
        <div className="overflow-x-auto max-h-[500px]">
          <table className="w-full text-[11px] text-center border-collapse">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 text-left bg-slate-100 sticky left-0 z-20">Column</th>
                {statsData.correlation_columns.map((c) => (
                  <th key={c} className="px-2 py-2 font-mono whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {statsData.correlation_matrix.map((row) => (
                <tr key={row.column}>
                  <td className="px-3 py-2 text-left font-mono font-semibold bg-slate-50 sticky left-0 border-r border-slate-200 whitespace-nowrap">
                    {row.column}
                  </td>
                  {statsData.correlation_columns.map((col) => {
                    const val = row.values[col];
                    return (
                      <td key={col} className={`px-2 py-2 font-mono border border-slate-100 ${corrCellClass(val)}`}>
                        {val === null ? "-" : val.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

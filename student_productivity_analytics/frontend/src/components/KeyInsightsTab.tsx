import React, { useEffect, useState } from "react";
import { Lightbulb, TrendingDown, TrendingUp } from "lucide-react";
import { api } from "../api";
import type { InsightsPayload, OverviewPayload } from "../types";

interface Props {
  overview: OverviewPayload;
  refreshTrigger: number;
  onError: (msg: string) => void;
}

export const KeyInsightsTab: React.FC<Props> = ({ overview, refreshTrigger, onError }) => {
  const [insights, setInsights] = useState<InsightsPayload | null>(null);

  useEffect(() => {
    if (!overview.has_dataset) return;
    api
      .getInsights()
      .then(setInsights)
      .catch((err) => onError(err.message || "Failed to generate insights."));
  }, [overview.has_dataset, refreshTrigger]);

  if (!insights) return <div className="p-8 text-center text-sm text-slate-500">Generating real data insights...</div>;

  return (
    <div className="space-y-6">
      {/* Extremes & Key Metric Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.extremes.map((ex) => (
          <div key={ex.label} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="text-xs font-semibold text-blue-600 uppercase tracking-wide">{ex.label}</div>
            <div className="text-xl font-extrabold text-slate-900 font-mono mt-1">{ex.value}</div>
            <div className="text-xs text-slate-500 mt-1">{ex.detail}</div>
          </div>
        ))}
      </div>

      {/* Column-Verified Averages */}
      {insights.metric_highlights.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-3">Detected Student Metrics (Auto-Matched Columns)</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {insights.metric_highlights.map((m) => (
              <div key={m.column} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500">{m.title}</div>
                <div className="text-xl font-extrabold text-slate-900 font-mono mt-1">
                  {m.average} <span className="text-xs font-normal text-slate-500">{m.unit}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Median: {m.median} &bull; Range [{m.min}, {m.max}]
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Correlations & Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-3">Strongest Numerical Correlations</h3>
          <div className="space-y-2.5">
            {insights.top_correlations.map((c) => {
              const isPos = c.r >= 0;
              return (
                <div
                  key={`${c.col_a}-${c.col_b}`}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50/70"
                >
                  <div className="flex items-center gap-2 text-xs">
                    {isPos ? (
                      <TrendingUp className="w-4 h-4 text-blue-600 shrink-0" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-purple-600 shrink-0" />
                    )}
                    <span className="font-mono font-semibold text-slate-800">
                      {c.col_a} &harr; {c.col_b}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
                      isPos ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"
                    }`}
                  >
                    r = {c.r >= 0 ? "+" : ""}
                    {c.r.toFixed(4)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-800">Automated Patterns &amp; Observations</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 list-disc pl-5">
              {insights.patterns.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Data Quality &amp; Categorical Snapshot</h3>
            <div className="text-xs text-slate-600 space-y-2">
              <div>
                <strong>Missing Values:</strong> {insights.missing_summary.total_missing} total missing values across{" "}
                {insights.missing_summary.affected_columns.length} affected column(s).
              </div>
              <div>
                <strong>Outlier Summary (IQR):</strong>{" "}
                {insights.outlier_summary.affected_columns.length === 0
                  ? "No IQR outliers detected."
                  : insights.outlier_summary.affected_columns
                      .slice(0, 5)
                      .map((o) => `${o.column} (${o.outlier_count})`)
                      .join(", ")}
              </div>
              {insights.categorical_distributions.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {insights.categorical_distributions.map((cat) => (
                    <span key={cat.column} className="px-2 py-1 rounded bg-slate-100 border border-slate-200 text-[11px]">
                      <strong>{cat.column}</strong>: top = {cat.top_category} ({cat.top_pct}%)
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

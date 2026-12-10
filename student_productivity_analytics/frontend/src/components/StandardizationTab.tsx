import React, { useEffect, useState } from "react";
import { Download, Play, ShieldCheck } from "lucide-react";
import { api } from "../api";
import type { OverviewPayload } from "../types";
import { DataTable } from "./DataTable";

interface Props {
  overview: OverviewPayload;
  onDataUpdated: (data: OverviewPayload, msg: string) => void;
  onError: (msg: string) => void;
}

export const StandardizationTab: React.FC<Props> = ({ overview, onDataUpdated, onError }) => {
  const numCols = overview.roles?.numerical_columns || [];
  const idCols = overview.roles?.id_columns || [];
  const [selected, setSelected] = useState<string[]>(numCols);
  const [method, setMethod] = useState<"standard" | "minmax" | "robust">("standard");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    setSelected(numCols);
  }, [overview.filename, numCols.length]);

  function toggle(c: string) {
    setSelected((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  async function handleApply() {
    if (selected.length === 0) {
      onError("Select at least one numerical column to standardize.");
      return;
    }
    setBusy(true);
    try {
      const res = await api.standardize(method, selected);
      setResult(res);
      onDataUpdated(res.overview, `Applied ${method} scaler to ${res.columns_scaled.length} numerical column(s).`);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Numerical Feature Scaling</h3>
            <p className="text-xs text-slate-500">
              Apply StandardScaler (Z-score), MinMaxScaler ([0, 1]), or RobustScaler (IQR-based) using Scikit-learn.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => api.downloadCsv("standardized", "student_productivity_standardized.csv").catch((e) => onError(e.message))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              <Download className="w-3.5 h-3.5" /> Download Standardized CSV
            </button>
            <button
              disabled={busy}
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" /> {busy ? "Scaling..." : "Apply Standardization"}
            </button>
          </div>
        </div>

        {idCols.length > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-purple-50 border border-purple-200 text-xs text-purple-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
            <span>
              Identifier column(s) automatically excluded from scaling: <strong className="font-mono">{idCols.join(", ")}</strong>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Scaling Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="standard">StandardScaler (Z-score: mean=0, std=1)</option>
              <option value="minmax">MinMaxScaler (Normalization: [0, 1])</option>
              <option value="robust">RobustScaler (Median &amp; IQR scaling)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-600">Select Numerical Columns ({selected.length}/{numCols.length})</label>
              <div className="space-x-2">
                <button type="button" onClick={() => setSelected(numCols)} className="text-[11px] text-blue-600 font-semibold">All</button>
                <button type="button" onClick={() => setSelected([])} className="text-[11px] text-slate-500 font-semibold">None</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 border border-slate-200 rounded-lg bg-slate-50">
              {numCols.map((c) => {
                const active = selected.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggle(c)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors ${
                      active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-300"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {result && (
        <>
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800">Before vs. After Standardization Statistics ({result.method})</h3>
            </div>
            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2">Column</th>
                    <th className="px-3 py-2">Before Mean</th>
                    <th className="px-3 py-2">Before Std</th>
                    <th className="px-3 py-2">Before Range</th>
                    <th className="px-3 py-2 text-blue-700">After Mean</th>
                    <th className="px-3 py-2 text-blue-700">After Std</th>
                    <th className="px-3 py-2 text-blue-700">After Range</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.comparison.map((r: any) => (
                    <tr key={r.column}>
                      <td className="px-3 py-2 font-mono font-semibold">{r.column}</td>
                      <td className="px-3 py-2 font-mono">{r.before_mean}</td>
                      <td className="px-3 py-2 font-mono">{r.before_std}</td>
                      <td className="px-3 py-2 font-mono">[{r.before_min}, {r.before_max}]</td>
                      <td className="px-3 py-2 font-mono font-semibold text-blue-700">{r.after_mean}</td>
                      <td className="px-3 py-2 font-mono font-semibold text-blue-700">{r.after_std}</td>
                      <td className="px-3 py-2 font-mono font-semibold text-blue-700">[{r.after_min}, {r.after_max}]</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataTable title="Original Sample (First 5 Rows)" staticRows={result.before_sample} />
            <DataTable title="Standardized Sample (First 5 Rows)" staticRows={result.after_sample} />
          </div>
        </>
      )}
    </div>
  );
};

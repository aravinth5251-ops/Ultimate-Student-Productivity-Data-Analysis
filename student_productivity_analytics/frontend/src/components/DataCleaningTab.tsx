import React, { useEffect, useState } from "react";
import { CheckCircle2, Eraser, ShieldAlert, Trash2, Wrench } from "lucide-react";
import { api } from "../api";
import type { CleaningAuditPayload, OverviewPayload } from "../types";
import { DataTable } from "./DataTable";

interface Props {
  overview: OverviewPayload;
  refreshTrigger: number;
  onDataUpdated: (data: OverviewPayload, msg: string) => void;
  onError: (msg: string) => void;
}

export const DataCleaningTab: React.FC<Props> = ({ overview, refreshTrigger, onDataUpdated, onError }) => {
  const [audit, setAudit] = useState<CleaningAuditPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [missingStrategy, setMissingStrategy] = useState("fill_mean");
  const [customVal, setCustomVal] = useState("");
  const [missingCols, setMissingCols] = useState<string[]>([]);
  const [dtypeCol, setDtypeCol] = useState("");
  const [targetDtype, setTargetDtype] = useState("float64");
  const [lastResult, setLastResult] = useState<string>("");

  async function loadAudit() {
    try {
      const a = await api.getCleaningAudit();
      setAudit(a);
      if (!dtypeCol && a.dtype_comparison.length > 0) {
        setDtypeCol(a.dtype_comparison[0].column);
      }
    } catch (err: any) {
      onError(err.message || "Failed to load cleaning audit.");
    }
  }

  useEffect(() => {
    if (overview.has_dataset) loadAudit();
  }, [overview.has_dataset, refreshTrigger]);

  async function handleRemoveDuplicates() {
    setBusy(true);
    try {
      const res = await api.removeDuplicates();
      setAudit(res.audit);
      const msg = `Duplicates checked: ${res.duplicates_found} found, ${res.records_removed} removed (${res.before_shape[0]} → ${res.after_shape[0]} rows).`;
      setLastResult(msg);
      onDataUpdated(res.overview, msg);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleMissingApply() {
    setBusy(true);
    try {
      const cols = missingCols.length > 0 ? missingCols : undefined;
      const res = await api.handleMissing(missingStrategy, cols, customVal);
      setAudit(res.audit);
      const msg = `Missing value action '${res.strategy}': ${res.missing_before} → ${res.missing_after} missing values (${res.before_shape[0]} → ${res.after_shape[0]} rows).`;
      setLastResult(msg);
      onDataUpdated(res.overview, msg);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDtypeApply() {
    if (!dtypeCol) return;
    setBusy(true);
    try {
      const res = await api.changeDtype(dtypeCol, targetDtype);
      setAudit(res.audit);
      const msg = `Converted '${res.column}' dtype: ${res.before_dtype} → ${res.after_dtype}.`;
      setLastResult(msg);
      const ov = await api.getOverview();
      onDataUpdated(ov, msg);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleOutliers(action: "retain" | "remove") {
    setBusy(true);
    try {
      const res = await api.handleOutliers(action);
      setAudit(res.audit);
      const msg =
        action === "remove"
          ? `Removed ${res.rows_removed} IQR outlier rows (${res.before_shape[0]} → ${res.after_shape[0]} rows).`
          : `Retained all ${res.after_shape[0]} rows after IQR outlier verification.`;
      setLastResult(msg);
      onDataUpdated(res.overview, msg);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!audit) return <div className="p-8 text-center text-sm text-slate-500">Loading cleaning audit...</div>;

  return (
    <div className="space-y-6">
      {lastResult && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span><strong>Before &amp; After Result:</strong> {lastResult}</span>
        </div>
      )}

      {/* A. Structural Integrity */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-3">A. Structural Integrity &amp; Dimensions Comparison</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Original Dimensions</div>
            <div className="text-lg font-extrabold font-mono text-slate-900">
              {audit.original_shape[0].toLocaleString()} &times; {audit.original_shape[1]}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
            <div className="text-[11px] font-semibold text-blue-700 uppercase">Current Cleaned Dimensions</div>
            <div className="text-lg font-extrabold font-mono text-blue-900">
              {audit.current_shape[0].toLocaleString()} &times; {audit.current_shape[1]}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Exact Duplicates</div>
            <div className="text-lg font-extrabold font-mono text-slate-900">{audit.duplicate_count}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Missing Values</div>
            <div className="text-lg font-extrabold font-mono text-slate-900">{audit.total_missing}</div>
          </div>
        </div>

        <div className="text-xs text-slate-600">
          <strong>Inconsistent Values Check:</strong>{" "}
          {audit.inconsistencies.length === 0 ? (
            <span className="text-emerald-700 font-semibold">No whitespace padding, text-numeric mismatches, or negative anomalies detected.</span>
          ) : (
            <ul className="list-disc pl-5 mt-1 text-amber-800">
              {audit.inconsistencies.map((inc) => <li key={inc}>{inc}</li>)}
            </ul>
          )}
        </div>
      </div>

      {/* B. Duplicate Handling & C. Missing Values */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-2">B. Duplicate Record Handling</h3>
            <p className="text-xs text-slate-600 mb-4">
              Exact duplicate rows currently identified in dataset: <strong className="font-mono">{audit.duplicate_count}</strong>.
            </p>
          </div>
          <button
            disabled={busy}
            onClick={handleRemoveDuplicates}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" /> Remove Duplicates
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-3">C. Missing Value Handling</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Imputation / Handling Method</label>
              <select
                value={missingStrategy}
                onChange={(e) => setMissingStrategy(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
              >
                <option value="drop_rows">1. Remove missing rows</option>
                <option value="fill_mean">2. Fill numerical columns with Mean</option>
                <option value="fill_median">3. Fill numerical columns with Median</option>
                <option value="fill_mode">4. Fill categorical columns with Mode</option>
                <option value="fill_custom">5. Fill with a Custom Value</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target Columns (Optional = All)</label>
              <select
                multiple
                value={missingCols}
                onChange={(e) => setMissingCols(Array.from(e.target.selectedOptions, (o) => o.value))}
                className="w-full text-xs border border-slate-300 rounded-lg px-2 py-1 h-16 bg-white"
              >
                {audit.missing_breakdown.map((m) => (
                  <option key={m.column} value={m.column}>
                    {m.column} ({m.missing_count} missing)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {missingStrategy === "fill_custom" && (
            <div className="mb-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Custom Fill Value</label>
              <input
                type="text"
                value={customVal}
                onChange={(e) => setCustomVal(e.target.value)}
                placeholder="e.g., 0 or Unknown"
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-1.5"
              />
            </div>
          )}

          <button
            disabled={busy}
            onClick={handleMissingApply}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold disabled:opacity-50"
          >
            <Eraser className="w-4 h-4" /> Apply Missing Value Handling
          </button>
        </div>
      </div>

      {/* Missing Value Table & D. Data Type Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70">
            <h3 className="text-sm font-bold text-slate-800">Missing Values per Column</h3>
          </div>
          <div className="overflow-x-auto max-h-72">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2">Column</th>
                  <th className="px-3 py-2">Dtype</th>
                  <th className="px-3 py-2">Missing Count</th>
                  <th className="px-3 py-2">Missing %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {audit.missing_breakdown.map((m) => (
                  <tr key={m.column}>
                    <td className="px-3 py-2 font-mono">{m.column}</td>
                    <td className="px-3 py-2 font-mono text-slate-500">{m.dtype}</td>
                    <td className="px-3 py-2 font-mono">{m.missing_count}</td>
                    <td className="px-3 py-2 font-mono">{m.missing_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-3">D. Data Type Verification &amp; Conversion</h3>
          <div className="flex flex-wrap items-end gap-2 mb-4">
            <div className="flex-1 min-w-[140px]">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Column</label>
              <select
                value={dtypeCol}
                onChange={(e) => setDtypeCol(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
              >
                {audit.dtype_comparison.map((d) => (
                  <option key={d.column} value={d.column}>{d.column} ({d.current_dtype})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target Type</label>
              <select
                value={targetDtype}
                onChange={(e) => setTargetDtype(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
              >
                <option value="int64">int64</option>
                <option value="float64">float64</option>
                <option value="string">string</option>
              </select>
            </div>
            <button
              disabled={busy}
              onClick={handleDtypeApply}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <Wrench className="w-3.5 h-3.5" /> Convert
            </button>
          </div>
          <div className="overflow-x-auto max-h-48 border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 sticky top-0">
                <tr><th className="px-3 py-1.5">Column</th><th className="px-3 py-1.5">Original Dtype</th><th className="px-3 py-1.5">Current Dtype</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {audit.dtype_comparison.map((d) => (
                  <tr key={d.column}>
                    <td className="px-3 py-1.5 font-mono">{d.column}</td>
                    <td className="px-3 py-1.5 font-mono text-slate-500">{d.original_dtype}</td>
                    <td className="px-3 py-1.5 font-mono font-semibold text-blue-700">{d.current_dtype}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* E. Outlier Detection (IQR) */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-bold text-slate-800">E. Outlier Detection (1.5 &times; IQR Method)</h3>
          </div>
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={() => handleOutliers("retain")}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Retain Outliers
            </button>
            <button
              disabled={busy}
              onClick={() => handleOutliers("remove")}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Remove Outliers
            </button>
          </div>
        </div>
        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2">Column</th>
                <th className="px-3 py-2">Q1</th>
                <th className="px-3 py-2">Q3</th>
                <th className="px-3 py-2">IQR</th>
                <th className="px-3 py-2">Lower Bound</th>
                <th className="px-3 py-2">Upper Bound</th>
                <th className="px-3 py-2">Outlier Count</th>
                <th className="px-3 py-2">Outlier %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {audit.outlier_breakdown.map((o) => (
                <tr key={o.column} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono font-semibold">{o.column}</td>
                  <td className="px-3 py-2 font-mono">{o.q1}</td>
                  <td className="px-3 py-2 font-mono">{o.q3}</td>
                  <td className="px-3 py-2 font-mono">{o.iqr}</td>
                  <td className="px-3 py-2 font-mono">{o.lower_bound}</td>
                  <td className="px-3 py-2 font-mono">{o.upper_bound}</td>
                  <td className="px-3 py-2 font-mono font-bold text-amber-700">{o.outlier_count}</td>
                  <td className="px-3 py-2 font-mono">{o.outlier_pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Cleaned Dataset Preview */}
      <DataTable
        datasetMode="current"
        title="Current Cleaned Dataset Preview"
        refreshTrigger={refreshTrigger}
      />
    </div>
  );
};

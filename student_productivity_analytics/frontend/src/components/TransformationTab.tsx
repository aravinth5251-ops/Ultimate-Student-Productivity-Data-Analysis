import React, { useEffect, useState } from "react";
import { Download, Sparkles } from "lucide-react";
import { api } from "../api";
import type { OverviewPayload } from "../types";
import { DataTable } from "./DataTable";

interface Props {
  overview: OverviewPayload;
  onDataUpdated: (data: OverviewPayload, msg: string) => void;
  onError: (msg: string) => void;
}

export const TransformationTab: React.FC<Props> = ({ overview, onDataUpdated, onError }) => {
  const allCols = overview.all_columns || [];
  const numCols = overview.roles?.numerical_columns || [];
  const idCols = overview.roles?.id_columns || [];

  const [operation, setOperation] = useState<string>("log");
  const [selectedCols, setSelectedCols] = useState<string[]>(numCols.slice(0, 1));
  const [bins, setBins] = useState(3);
  const [newColName, setNewColName] = useState("");
  const [colA, setColA] = useState(numCols[0] || "");
  const [colB, setColB] = useState(numCols[1] || numCols[0] || "");
  const [mathOp, setMathOp] = useState("add");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (numCols.length > 0 && !numCols.includes(colA)) setColA(numCols[0]);
    if (numCols.length > 1 && !numCols.includes(colB)) setColB(numCols[1]);
    if (selectedCols.length === 0 && numCols.length > 0) setSelectedCols([numCols[0]]);
  }, [overview.filename, allCols.length]);

  function toggleCol(c: string) {
    setSelectedCols((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  async function handleApply() {
    setBusy(true);
    try {
      const payload: Record<string, any> = {
        operation,
        columns: selectedCols,
        bins,
        new_column_name: newColName,
        col_a: colA,
        col_b: colB,
        math_op: mathOp,
      };
      const res = await api.transform(payload);
      setResult(res);
      setNewColName("");
      onDataUpdated(res.overview, res.detail);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const candidateCols = operation === "rename" || operation === "remove" ? allCols.filter((c) => !idCols.includes(c)) : numCols;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Data Transformation &amp; Column Operations</h3>
            <p className="text-xs text-slate-500">
              Log, Square Root, Min-Max, Z-Score, Binning, Feature Creation, Column Renaming, or Column Removal.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => api.downloadCsv("transformed", "student_productivity_transformed.csv").catch((e) => onError(e.message))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              <Download className="w-3.5 h-3.5" /> Download Transformed CSV
            </button>
            <button
              disabled={busy}
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" /> {busy ? "Applying..." : "Apply Transformation"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Transformation Type</label>
            <select
              value={operation}
              onChange={(e) => setOperation(e.target.value)}
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="log">Log Transformation (log1p)</option>
              <option value="sqrt">Square Root Transformation</option>
              <option value="minmax">Min-Max Transformation ([0, 1])</option>
              <option value="zscore">Z-Score Transformation</option>
              <option value="binning">Binning &amp; Discretization (Quantiles)</option>
              <option value="feature_creation">Feature Creation (A op B)</option>
              <option value="rename">Column Renaming</option>
              <option value="remove">Column Removal</option>
            </select>
          </div>

          {operation === "feature_creation" ? (
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Column A</label>
                <select value={colA} onChange={(e) => setColA(e.target.value)} className="w-full text-xs border border-slate-300 rounded-lg px-2 py-2 bg-white">
                  {numCols.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Operation</label>
                <select value={mathOp} onChange={(e) => setMathOp(e.target.value)} className="w-full text-xs border border-slate-300 rounded-lg px-2 py-2 bg-white">
                  <option value="add">+ Add</option>
                  <option value="subtract">- Subtract</option>
                  <option value="multiply">* Multiply</option>
                  <option value="ratio">/ Ratio (safe)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Column B</label>
                <select value={colB} onChange={(e) => setColB(e.target.value)} className="w-full text-xs border border-slate-300 rounded-lg px-2 py-2 bg-white">
                  {numCols.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">New Column Name</label>
                <input
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="e.g. total_study_hours"
                  className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2"
                />
              </div>
            </div>
          ) : (
            <div className="md:col-span-2 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Select Column(s) {operation === "binning" || operation === "rename" ? "(First selected used)" : ""}
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 border border-slate-200 rounded-lg bg-slate-50">
                  {candidateCols.map((c) => {
                    const active = selectedCols.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleCol(c)}
                        className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                          active ? "bg-purple-600 text-white border-purple-600" : "bg-white text-slate-700 border-slate-300"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(operation === "binning" || operation === "rename") && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {operation === "binning" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Number of Bins (2–10)</label>
                      <input
                        type="number"
                        min={2}
                        max={10}
                        value={bins}
                        onChange={(e) => setBins(Number(e.target.value))}
                        className="w-full text-xs border border-slate-300 rounded-lg px-3 py-1.5"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {operation === "rename" ? "New Column Name" : "Output Column Name (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      placeholder={operation === "rename" ? "Enter new name" : "Auto-generated if blank"}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-1.5"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-xs text-slate-700">
            <strong>Applied:</strong> {result.detail} &bull; Shape:{" "}
            <span className="font-mono">
              {result.before_shape[0]}&times;{result.before_shape[1]} &rarr; {result.after_shape[0]}&times;{result.after_shape[1]}
            </span>
            {result.skew_comparison && (
              <div className="mt-2 flex flex-wrap gap-2">
                {result.skew_comparison.map((sk: any) => (
                  <span key={sk.column} className="px-2.5 py-1 rounded bg-purple-50 border border-purple-200 font-mono">
                    {sk.column} skew: {sk.before_skew} &rarr; <strong>{sk.after_skew}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
          <DataTable title="Transformed Dataset Output Preview" staticRows={result.preview} staticColumns={result.all_columns} />
        </div>
      )}
    </div>
  );
};

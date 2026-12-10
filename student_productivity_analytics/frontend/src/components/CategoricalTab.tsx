import React, { useEffect, useState } from "react";
import { Download, Layers, ShieldCheck } from "lucide-react";
import { api } from "../api";
import type { OverviewPayload } from "../types";
import { DataTable } from "./DataTable";

interface Props {
  overview: OverviewPayload;
  onDataUpdated: (data: OverviewPayload, msg: string) => void;
  onError: (msg: string) => void;
}

export const CategoricalTab: React.FC<Props> = ({ overview, onDataUpdated, onError }) => {
  const catCols = overview.roles?.categorical_columns || [];
  const idCols = overview.roles?.id_columns || [];
  const [selected, setSelected] = useState<string[]>(catCols);
  const [method, setMethod] = useState<"label" | "onehot" | "ordinal" | "frequency">("onehot");
  const [customOrder, setCustomOrder] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    setSelected(catCols);
  }, [overview.filename, catCols.length]);

  function toggle(c: string) {
    setSelected((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  async function handleEncode() {
    if (selected.length === 0) {
      onError("Select at least one categorical column to encode.");
      return;
    }
    setBusy(true);
    try {
      let ordinalMap: Record<string, string[]> | undefined;
      if (method === "ordinal" && customOrder.trim() && selected.length === 1) {
        ordinalMap = {
          [selected[0]]: customOrder.split(",").map((s) => s.trim()).filter(Boolean),
        };
      }
      const res = await api.encodeCategorical(method, selected, ordinalMap);
      setResult(res);
      onDataUpdated(
        res.overview,
        `Applied ${res.method} encoding to ${res.columns_encoded.join(", ")} (${res.before_shape[1]} → ${res.after_shape[1]} columns).`
      );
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
            <h3 className="text-sm font-bold text-slate-800">Categorical Feature Encoding</h3>
            <p className="text-xs text-slate-500">
              Automatically identifies categorical columns and applies Label, One-Hot, Ordinal, or Frequency encoding.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => api.downloadCsv("encoded", "student_productivity_encoded.csv").catch((e) => onError(e.message))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              <Download className="w-3.5 h-3.5" /> Download Encoded CSV
            </button>
            <button
              disabled={busy || catCols.length === 0}
              onClick={handleEncode}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              <Layers className="w-3.5 h-3.5" /> {busy ? "Encoding..." : "Apply Encoding"}
            </button>
          </div>
        </div>

        {idCols.length > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-purple-50 border border-purple-200 text-xs text-purple-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
            <span>
              Identifier columns are protected from encoding: <strong className="font-mono">{idCols.join(", ")}</strong>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Encoding Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="onehot">One-Hot Encoding (Binary Columns)</option>
              <option value="ordinal">Ordinal Encoding (Ordered Integers)</option>
              <option value="label">Label Encoding (Integer Codes)</option>
              <option value="frequency">Frequency Encoding (Proportion Map)</option>
            </select>

            {method === "ordinal" && selected.length === 1 && (
              <div className="mt-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Optional Custom Order (comma-separated for {selected[0]})
                </label>
                <input
                  type="text"
                  value={customOrder}
                  onChange={(e) => setCustomOrder(e.target.value)}
                  placeholder="e.g., Poor, Average, Good"
                  className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Identified Categorical Columns ({catCols.length})
            </label>
            {catCols.length === 0 ? (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500">
                All active categorical columns have already been encoded into numeric columns. Reset dataset to re-encode from original categories.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 p-2.5 border border-slate-200 rounded-lg bg-slate-50">
                {catCols.map((c) => {
                  const active = selected.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggle(c)}
                      className={`px-3 py-1 rounded-md text-xs font-mono border ${
                        active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-300"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {result && (
        <>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-800">Encoding Mapping &amp; Column Count Summary</h3>
              <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold font-mono">
                Columns: {result.before_shape[1]} &rarr; {result.after_shape[1]}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <strong className="block mb-1.5 text-slate-700">Original Categories</strong>
                <pre className="text-[11px] font-mono text-slate-600 whitespace-pre-wrap">
                  {JSON.stringify(result.original_categories, null, 2)}
                </pre>
              </div>
              <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-200">
                <strong className="block mb-1.5 text-blue-900">Encoded Mapping / Generated Columns</strong>
                <pre className="text-[11px] font-mono text-blue-800 whitespace-pre-wrap">
                  {JSON.stringify(result.mappings, null, 2)}
                </pre>
              </div>
            </div>
          </div>

          <DataTable
            title="Encoded Dataset Preview (First 10 Rows)"
            staticRows={result.preview}
            staticColumns={result.resulting_columns}
          />
        </>
      )}
    </div>
  );
};

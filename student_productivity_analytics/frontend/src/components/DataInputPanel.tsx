import React, { useRef, useState } from "react";
import { CheckSquare, Database, FileSpreadsheet, RotateCcw, Square, UploadCloud } from "lucide-react";
import { api } from "../api";
import type { OverviewPayload } from "../types";
import { DataTable } from "./DataTable";

interface Props {
  overview: OverviewPayload;
  onDataUpdated: (data: OverviewPayload, msg: string) => void;
  onError: (msg: string) => void;
}

export const DataInputPanel: React.FC<Props> = ({ overview, onDataUpdated, onError }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [previewMode, setPreviewMode] = useState<"first10" | "last5">("first10");
  const [selectedCols, setSelectedCols] = useState<string[]>(overview.selected_columns || []);

  React.useEffect(() => {
    if (overview.selected_columns) setSelectedCols(overview.selected_columns);
  }, [overview.selected_columns]);

  async function handleFile(file: File) {
    setBusy(true);
    try {
      const res = await api.uploadCsv(file);
      onDataUpdated(res, `Uploaded '${res.filename}' (${res.summary_cards?.total_records.toLocaleString()} rows × ${res.summary_cards?.total_columns} cols).`);
    } catch (err: any) {
      onError(err.message || "Failed to upload CSV.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLoadSample() {
    setBusy(true);
    try {
      const res = await api.loadSample();
      onDataUpdated(res, `Loaded sample dataset '${res.filename}' (${res.summary_cards?.total_records.toLocaleString()} rows).`);
    } catch (err: any) {
      onError(err.message || "Failed to load sample dataset.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    setBusy(true);
    try {
      const res = await api.resetDataset();
      onDataUpdated(res, "Dataset reset to original uploaded state.");
    } catch (err: any) {
      onError(err.message || "Reset failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleApplyColumnSelection() {
    if (selectedCols.length === 0) {
      onError("Select at least one column for processing.");
      return;
    }
    setBusy(true);
    try {
      const res = await api.selectColumns(selectedCols);
      onDataUpdated(res, `Updated active processing scope to ${selectedCols.length} selected column(s).`);
    } catch (err: any) {
      onError(err.message || "Failed to update columns.");
    } finally {
      setBusy(false);
    }
  }

  function toggleCol(col: string) {
    setSelectedCols((prev) => (prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]));
  }

  return (
    <div className="space-y-5">
      {/* Drag & Drop Upload Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 transition-all bg-white shadow-sm ${
          dragging ? "border-blue-600 bg-blue-50/70" : "border-slate-300 hover:border-blue-400"
        }`}
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Upload Student CSV Dataset
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Drag and drop a <code>.csv</code> file here, browse from your device, or test immediately using the 5,000-row sample dataset.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = "";
              }}
            />
            <button
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {busy ? "Processing..." : "Browse CSV"}
            </button>
            <button
              disabled={busy}
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-sm disabled:opacity-50"
            >
              <Database className="w-4 h-4" />
              Load Sample Dataset (5,000 rows)
            </button>
            {overview.has_dataset && (
              <button
                disabled={busy}
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Dataset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Column Selection & First 10 / Last 5 Preview when dataset loaded */}
      {overview.has_dataset && overview.all_columns && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Column Selector */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">Select Columns for Processing</h3>
                <span className="text-xs font-semibold text-blue-600">
                  {selectedCols.length}/{overview.all_columns.length} active
                </span>
              </div>
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => setSelectedCols(overview.all_columns || [])}
                  className="text-[11px] px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Select All
                </button>
                <button
                  onClick={() => setSelectedCols([])}
                  className="text-[11px] px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Clear
                </button>
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {overview.dtypes?.map((d) => {
                  const checked = selectedCols.includes(d.column);
                  return (
                    <button
                      key={d.column}
                      type="button"
                      onClick={() => toggleCol(d.column)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                        checked
                          ? "bg-blue-50/70 border-blue-200 text-slate-800"
                          : "bg-slate-50 border-slate-200 text-slate-500"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-mono truncate">
                        {checked ? (
                          <CheckSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <span className="truncate">{d.column}</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 font-medium">
                        {d.dtype}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              disabled={busy}
              onClick={handleApplyColumnSelection}
              className="mt-4 w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              Apply Column Selection
            </button>
          </div>

          {/* First 10 / Last 5 Records Quick Preview */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                <button
                  onClick={() => setPreviewMode("first10")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    previewMode === "first10" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  First 10 Records
                </button>
                <button
                  onClick={() => setPreviewMode("last5")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    previewMode === "last5" ? "bg-purple-600 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Last 5 Records
                </button>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Active: <strong>{overview.active_shape?.[0].toLocaleString()}</strong> rows &times;{" "}
                <strong>{overview.active_shape?.[1]}</strong> cols
              </span>
            </div>

            <DataTable
              title={previewMode === "first10" ? "First 10 Records of Active Dataset" : "Last 5 Records of Active Dataset"}
              staticRows={previewMode === "first10" ? overview.first_10 : overview.last_5}
              staticColumns={overview.selected_columns}
            />
          </div>
        </div>
      )}
    </div>
  );
};

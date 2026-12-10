import React, { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Download,
  Eraser,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Scale,
  Sigma,
  Sparkles,
  X,
  AlertCircle,
} from "lucide-react";
import { api } from "./api";
import type { OverviewPayload, TabKey } from "./types";
import { OverviewTab } from "./components/OverviewTab";
import { DataCleaningTab } from "./components/DataCleaningTab";
import { StatisticsTab } from "./components/StatisticsTab";
import { StandardizationTab } from "./components/StandardizationTab";
import { TransformationTab } from "./components/TransformationTab";
import { CategoricalTab } from "./components/CategoricalTab";
import { VisualizationsTab } from "./components/VisualizationsTab";
import { KeyInsightsTab } from "./components/KeyInsightsTab";

const TABS: { key: TabKey; label: string; icon: React.ComponentType<any> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "cleaning", label: "Data Cleaning", icon: Eraser },
  { key: "statistics", label: "Statistics", icon: Sigma },
  { key: "standardization", label: "Standardization", icon: Scale },
  { key: "transformation", label: "Transformation", icon: Sparkles },
  { key: "categorical", label: "Categorical", icon: Layers },
  { key: "visualizations", label: "Visualizations", icon: BarChart3 },
  { key: "insights", label: "Key Insights", icon: Lightbulb },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [overview, setOverview] = useState<OverviewPayload>({ has_dataset: false });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);

  useEffect(() => {
    api
      .getOverview()
      .then((res) => setOverview(res))
      .catch(() => {});
  }, []);

  function handleDataUpdated(data: OverviewPayload, msg: string) {
    setOverview(data);
    setRefreshTrigger((n) => n + 1);
    setToast({ type: "success", text: msg });
  }

  function handleError(msg: string) {
    setToast({ type: "error", text: msg });
  }

  async function triggerDownload(
    stage: "original" | "cleaned" | "standardized" | "transformed" | "encoded" | "final" | "report",
    fname: string
  ) {
    setDownloadMenuOpen(false);
    try {
      await api.downloadCsv(stage, fname);
      setToast({ type: "success", text: `Downloaded ${fname}` });
    } catch (err: any) {
      handleError(err.message || "Download failed");
    }
  }

  const downloads: {
    stage: "original" | "cleaned" | "standardized" | "transformed" | "encoded" | "final" | "report";
    label: string;
    file: string;
  }[] = [
    { stage: "original", label: "Download Original Dataset", file: "student_productivity_original.csv" },
    { stage: "cleaned", label: "Download Cleaned Dataset", file: "student_productivity_cleaned.csv" },
    { stage: "standardized", label: "Download Standardized Dataset", file: "student_productivity_standardized.csv" },
    { stage: "transformed", label: "Download Transformed Dataset", file: "student_productivity_transformed.csv" },
    { stage: "encoded", label: "Download Encoded Dataset", file: "student_productivity_encoded.csv" },
    { stage: "final", label: "Download Final Processed Dataset", file: "student_productivity_final_processed.csv" },
    { stage: "report", label: "Download Analytics Report (CSV)", file: "student_productivity_analytics_report.csv" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      {/* Persistent Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shadow-sm">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-none">
                  Student Productivity Analytics
                </h1>
                <span className="text-[11px] text-slate-500 font-medium">
                  {overview.has_dataset
                    ? `${overview.filename} • ${overview.active_shape?.[0].toLocaleString()} × ${overview.active_shape?.[1]}`
                    : "Dynamic CSV Processing Platform"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 relative">
              {overview.has_dataset && (
                <div className="relative">
                  <button
                    onClick={() => setDownloadMenuOpen((o) => !o)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-xs font-semibold shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSVs
                  </button>
                  {downloadMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-50">
                      {downloads.map((d) => (
                        <button
                          key={d.stage}
                          onClick={() => triggerDownload(d.stage, d.file)}
                          className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 font-medium"
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Persistent 8-Tab Navigation Bar */}
          <nav className="flex items-center gap-1 overflow-x-auto pb-2.5 pt-0.5" aria-label="Primary Tabs">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.key;
              const disabled = !overview.has_dataset && t.key !== "overview";
              return (
                <button
                  key={t.key}
                  disabled={disabled}
                  onClick={() => setActiveTab(t.key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : disabled
                      ? "text-slate-400 cursor-not-allowed"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {toast && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl border text-xs flex items-center justify-between gap-3 shadow-sm ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}
          >
            <span className="inline-flex items-center gap-2 font-medium">
              {toast.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              {toast.text}
            </span>
            <button onClick={() => setToast(null)} className="text-slate-500 hover:text-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === "overview" && (
          <OverviewTab
            overview={overview}
            refreshTrigger={refreshTrigger}
            onDataUpdated={handleDataUpdated}
            onError={handleError}
          />
        )}
        {activeTab === "cleaning" && overview.has_dataset && (
          <DataCleaningTab
            overview={overview}
            refreshTrigger={refreshTrigger}
            onDataUpdated={handleDataUpdated}
            onError={handleError}
          />
        )}
        {activeTab === "statistics" && overview.has_dataset && (
          <StatisticsTab overview={overview} refreshTrigger={refreshTrigger} onError={handleError} />
        )}
        {activeTab === "standardization" && overview.has_dataset && (
          <StandardizationTab overview={overview} onDataUpdated={handleDataUpdated} onError={handleError} />
        )}
        {activeTab === "transformation" && overview.has_dataset && (
          <TransformationTab overview={overview} onDataUpdated={handleDataUpdated} onError={handleError} />
        )}
        {activeTab === "categorical" && overview.has_dataset && (
          <CategoricalTab overview={overview} onDataUpdated={handleDataUpdated} onError={handleError} />
        )}
        {activeTab === "visualizations" && overview.has_dataset && (
          <VisualizationsTab overview={overview} refreshTrigger={refreshTrigger} onError={handleError} />
        )}
        {activeTab === "insights" && overview.has_dataset && (
          <KeyInsightsTab overview={overview} refreshTrigger={refreshTrigger} onError={handleError} />
        )}

        {/* Quick Export Footer Bar & Operation Audit History */}
        {overview.has_dataset && (
          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-800">Download Processed CSV Exports</h3>
              <div className="flex flex-wrap gap-2">
                {downloads.map((d) => (
                  <button
                    key={d.stage}
                    onClick={() => triggerDownload(d.stage, d.file)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {d.label.replace("Download ", "")}
                  </button>
                ))}
              </div>
            </div>

            {overview.history && overview.history.length > 0 && (
              <div className="pt-3 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-700 mb-2">Pipeline Operation History</div>
                <div className="flex flex-wrap gap-2">
                  {overview.history.map((h, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] text-slate-700">
                      <strong className="text-blue-700">[{h.timestamp}] {h.step}:</strong> {h.detail} ({h.after_shape[0]}&times;{h.after_shape[1]})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

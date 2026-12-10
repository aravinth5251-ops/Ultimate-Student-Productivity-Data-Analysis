import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../api";
import type { OverviewPayload } from "../types";

interface Props {
  overview: OverviewPayload;
  refreshTrigger: number;
  onError: (msg: string) => void;
}

const COLORS = ["#2563eb", "#7c3aed", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#6366f1"];

export const VisualizationsTab: React.FC<Props> = ({ overview, refreshTrigger, onError }) => {
  const allCols = overview.selected_columns || overview.all_columns || [];
  const numCols = overview.roles?.numerical_columns || [];
  const catCols = overview.roles?.categorical_columns || [];

  const [chartType, setChartType] = useState<string>("bar");
  const [xCol, setXCol] = useState<string>(catCols[0] || numCols[0] || allCols[0] || "");
  const [yCol, setYCol] = useState<string>(numCols[numCols.length - 1] || "");
  const [bins, setBins] = useState<number>(12);
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!allCols.includes(xCol)) setXCol(catCols[0] || numCols[0] || allCols[0] || "");
    if (!numCols.includes(yCol) && numCols.length > 0) setYCol(numCols[numCols.length - 1]);
  }, [overview.filename, allCols.length]);

  useEffect(() => {
    if (!overview.has_dataset) return;
    setLoading(true);
    api
      .visualize(chartType, xCol, yCol, bins)
      .then(setChartData)
      .catch((err) => onError(err.message || "Visualization failed."))
      .finally(() => setLoading(false));
  }, [chartType, xCol, yCol, bins, refreshTrigger, overview.has_dataset]);

  function corrColor(val: number | null) {
    if (val === null) return "bg-slate-50 text-slate-400";
    if (val >= 0.5) return "bg-blue-600 text-white";
    if (val >= 0.2) return "bg-blue-100 text-blue-900";
    if (val <= -0.4) return "bg-purple-600 text-white";
    if (val <= -0.15) return "bg-purple-100 text-purple-900";
    return "bg-white text-slate-700";
  }

  return (
    <div className="space-y-6">
      {/* Chart Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Chart Type</label>
            <select
              value={chartType}
              onChange={(e) => {
                const next = e.target.value;
                setChartType(next);
                if ((next === "histogram" || next === "scatter") && !numCols.includes(xCol) && numCols.length > 0) {
                  setXCol(numCols[0]);
                }
              }}
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white font-semibold"
            >
              <option value="bar">Bar Chart</option>
              <option value="line">Line Chart</option>
              <option value="pie">Pie Chart</option>
              <option value="histogram">Histogram</option>
              <option value="scatter">Scatter Plot</option>
              <option value="boxplot">Box Plot (Quartiles &amp; Spread)</option>
              <option value="heatmap">Correlation Heatmap</option>
            </select>
          </div>

          {chartType !== "heatmap" && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">X-Axis / Primary Column</label>
              <select
                value={xCol}
                onChange={(e) => setXCol(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white"
              >
                {(chartType === "histogram" || chartType === "scatter" ? numCols : allCols).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {["bar", "line", "scatter", "boxplot"].includes(chartType) && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Y-Axis Numerical Column</label>
              <select
                value={yCol}
                onChange={(e) => setYCol(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white"
              >
                {numCols.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {(chartType === "histogram" || chartType === "line") && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Bins / Intervals: {bins}</label>
              <input
                type="range"
                min={6}
                max={25}
                value={bins}
                onChange={(e) => setBins(Number(e.target.value))}
                className="w-full accent-blue-600 mt-2"
              />
            </div>
          )}
        </div>
      </div>

      {/* Rendered Recharts Container */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        {loading || !chartData ? (
          <div className="h-80 flex items-center justify-center text-xs text-slate-500">Generating dynamic chart...</div>
        ) : chartData.chart_type === "bar" ? (
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">
              Bar Chart: {chartData.x_col} vs. {chartData.metric}
            </h3>
            <div className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name={chartData.metric} fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : chartData.chart_type === "line" ? (
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">
              Line Trend: {chartData.x_col} vs. Average {chartData.y_col}
            </h3>
            <div className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="value" name={`Mean ${chartData.y_col}`} stroke="#7c3aed" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : chartData.chart_type === "pie" ? (
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">Pie Chart: Distribution of {chartData.x_col}</h3>
            <div className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData.data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={130} label>
                    {chartData.data.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : chartData.chart_type === "histogram" ? (
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">Histogram: Frequency Distribution of {chartData.x_col}</h3>
            <div className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="bin" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={55} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Student Count" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : chartData.chart_type === "scatter" ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-800">
                Scatter Plot: {chartData.x_col} vs. {chartData.y_col} (Sampled up to 600 points)
              </h3>
              <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold font-mono">
                Pearson r = {chartData.pearson_r}
              </span>
            </div>
            <div className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" dataKey="x" name={chartData.x_col} tick={{ fontSize: 11 }} />
                  <YAxis type="number" dataKey="y" name={chartData.y_col} tick={{ fontSize: 11 }} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter name={`${chartData.x_col} vs ${chartData.y_col}`} data={chartData.data} fill="#2563eb" fillOpacity={0.55} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : chartData.chart_type === "boxplot" ? (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800">
              Box Plot Summary: {chartData.y_col} {chartData.x_col !== "Overall" ? `by ${chartData.x_col}` : ""}
            </h3>
            <div className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="group" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="q1" name="Q1 (25th %)" fill="#93c5fd" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="median" name="Median (50th %)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="q3" name="Q3 (75th %)" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                  <Line type="monotone" dataKey="max" name="Upper Whisker" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="min" name="Lower Whisker" stroke="#f59e0b" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-3 py-2">Group</th>
                    <th className="px-3 py-2">Count</th>
                    <th className="px-3 py-2">Lower Whisker</th>
                    <th className="px-3 py-2">Q1</th>
                    <th className="px-3 py-2">Median</th>
                    <th className="px-3 py-2">Q3</th>
                    <th className="px-3 py-2">Upper Whisker</th>
                    <th className="px-3 py-2">IQR Outliers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {chartData.data.map((g: any) => (
                    <tr key={g.group}>
                      <td className="px-3 py-2 font-semibold">{g.group}</td>
                      <td className="px-3 py-2 font-mono">{g.count}</td>
                      <td className="px-3 py-2 font-mono">{g.min}</td>
                      <td className="px-3 py-2 font-mono">{g.q1}</td>
                      <td className="px-3 py-2 font-mono font-bold text-blue-700">{g.median}</td>
                      <td className="px-3 py-2 font-mono">{g.q3}</td>
                      <td className="px-3 py-2 font-mono">{g.max}</td>
                      <td className="px-3 py-2 font-mono text-amber-700">{g.outliers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3">Correlation Heatmap</h3>
            <div className="overflow-x-auto max-h-[480px]">
              <table className="w-full text-[11px] text-center border-collapse">
                <thead className="bg-slate-100 text-slate-700 sticky top-0">
                  <tr>
                    <th className="px-2 py-2 text-left bg-slate-100 sticky left-0">Feature</th>
                    {chartData.columns.map((c: string) => (
                      <th key={c} className="px-2 py-2 font-mono whitespace-nowrap">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chartData.matrix.map((row: any) => (
                    <tr key={row.column}>
                      <td className="px-2 py-1.5 text-left font-mono font-semibold bg-slate-50 sticky left-0 border border-slate-200 whitespace-nowrap">
                        {row.column}
                      </td>
                      {chartData.columns.map((c: string) => {
                        const val = row.values[c];
                        return (
                          <td key={c} className={`px-2 py-1.5 font-mono border border-slate-100 ${corrColor(val)}`}>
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
        )}
      </div>
    </div>
  );
};

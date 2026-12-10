import type {
  CleaningAuditPayload,
  InsightsPayload,
  OverviewPayload,
  RowRecord,
  StatisticsPayload,
} from "./types";

const SESSION_ID = (() => {
  const key = "sp_analytics_session_id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `sess_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
})();

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("X-Session-Id", SESSION_ID);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  getOverview: () => request<OverviewPayload>("/api/overview"),

  uploadCsv: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return request<OverviewPayload>("/api/dataset/upload", { method: "POST", body: fd });
  },

  loadSample: () => request<OverviewPayload>("/api/dataset/sample", { method: "POST" }),

  resetDataset: () => request<OverviewPayload>("/api/dataset/reset", { method: "POST" }),

  selectColumns: (columns: string[]) =>
    request<OverviewPayload>("/api/dataset/select-columns", {
      method: "POST",
      body: JSON.stringify({ columns }),
    }),

  getRows: (dataset: "original" | "current", page: number, pageSize: number, search: string) =>
    request<{
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
      columns: string[];
      rows: RowRecord[];
    }>(
      `/api/dataset/rows?dataset=${dataset}&page=${page}&page_size=${pageSize}&search=${encodeURIComponent(
        search
      )}`
    ),

  getCleaningAudit: () => request<CleaningAuditPayload>("/api/clean/audit"),

  removeDuplicates: () => request<any>("/api/clean/duplicates", { method: "POST" }),

  handleMissing: (strategy: string, columns?: string[], custom_value?: string) =>
    request<any>("/api/clean/missing", {
      method: "POST",
      body: JSON.stringify({ strategy, columns, custom_value }),
    }),

  changeDtype: (column: string, target_dtype: string) =>
    request<any>("/api/clean/dtype", {
      method: "POST",
      body: JSON.stringify({ column, target_dtype }),
    }),

  handleOutliers: (action: "retain" | "remove", columns?: string[]) =>
    request<any>("/api/clean/outliers", {
      method: "POST",
      body: JSON.stringify({ action, columns }),
    }),

  getStatistics: () => request<StatisticsPayload>("/api/statistics"),

  standardize: (method: "standard" | "minmax" | "robust", columns: string[]) =>
    request<any>("/api/standardize", {
      method: "POST",
      body: JSON.stringify({ method, columns }),
    }),

  transform: (payload: Record<string, any>) =>
    request<any>("/api/transform", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  encodeCategorical: (
    method: "label" | "onehot" | "ordinal" | "frequency",
    columns: string[],
    ordinal_orders?: Record<string, string[]>
  ) =>
    request<any>("/api/encode", {
      method: "POST",
      body: JSON.stringify({ method, columns, ordinal_orders }),
    }),

  visualize: (chart_type: string, x_col?: string, y_col?: string, bins = 12) =>
    request<any>("/api/visualize", {
      method: "POST",
      body: JSON.stringify({ chart_type, x_col, y_col, bins }),
    }),

  getInsights: () => request<InsightsPayload>("/api/insights"),

  downloadCsv: async (
    stage: "original" | "cleaned" | "standardized" | "transformed" | "encoded" | "final" | "report",
    fallbackName: string
  ) => {
    const res = await fetch(`/api/download/${stage}`, {
      headers: { "X-Session-Id": SESSION_ID },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Download failed");
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fallbackName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};

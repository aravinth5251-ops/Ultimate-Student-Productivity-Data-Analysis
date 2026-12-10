export type TabKey =
  | "overview"
  | "cleaning"
  | "statistics"
  | "standardization"
  | "transformation"
  | "categorical"
  | "visualizations"
  | "insights";

export type RowRecord = Record<string, string | number | boolean | null>;

export interface ColumnDtypeInfo {
  column: string;
  dtype: string;
  orig_dtype: string;
  role: "Identifier" | "Numerical" | "Categorical";
  non_null: number;
  missing: number;
  missing_pct: number;
  unique: number;
  selected: boolean;
}

export interface StatItem {
  column: string;
  count: number;
  mean: number;
  median: number;
  mode: number | null;
  min: number;
  max: number;
  range: number;
  variance: number;
  std: number;
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
}

export interface CategoricalSummaryItem {
  column: string;
  unique: number;
  top: string | null;
  top_count: number;
  distribution: { label: string; count: number; pct: number }[];
}

export interface HistoryItem {
  timestamp: string;
  step: string;
  detail: string;
  before_shape: [number, number];
  after_shape: [number, number];
}

export interface OverviewPayload {
  has_dataset: boolean;
  filename?: string;
  summary_cards?: {
    total_records: number;
    total_columns: number;
    numerical_columns: number;
    categorical_columns: number;
    missing_values: number;
    duplicate_records: number;
  };
  original_shape?: [number, number];
  current_shape?: [number, number];
  active_shape?: [number, number];
  all_columns?: string[];
  selected_columns?: string[];
  roles?: {
    id_columns: string[];
    numerical_columns: string[];
    categorical_columns: string[];
  };
  dtypes?: ColumnDtypeInfo[];
  first_10?: RowRecord[];
  last_5?: RowRecord[];
  numerical_summary?: StatItem[];
  categorical_summary?: CategoricalSummaryItem[];
  stage_availability?: {
    original: boolean;
    cleaned: boolean;
    standardized: boolean;
    transformed: boolean;
    encoded: boolean;
  };
  history?: HistoryItem[];
}

export interface CleaningAuditPayload {
  original_shape: [number, number];
  current_shape: [number, number];
  duplicate_count: number;
  total_missing: number;
  inconsistencies: string[];
  missing_breakdown: {
    column: string;
    dtype: string;
    missing_count: number;
    missing_pct: number;
  }[];
  outlier_breakdown: {
    column: string;
    q1: number;
    q3: number;
    iqr: number;
    lower_bound: number;
    upper_bound: number;
    outlier_count: number;
    outlier_pct: number;
  }[];
  dtype_comparison: {
    column: string;
    original_dtype: string;
    current_dtype: string;
  }[];
}

export interface StatisticsPayload {
  statistics: StatItem[];
  correlation_columns: string[];
  correlation_matrix: {
    column: string;
    values: Record<string, number | null>;
  }[];
}

export interface InsightsPayload {
  extremes: { label: string; value: string; detail: string }[];
  metric_highlights: {
    column: string;
    title: string;
    average: number;
    median: number;
    min: number;
    max: number;
    unit: string;
  }[];
  top_correlations: {
    col_a: string;
    col_b: string;
    r: number;
    abs_r: number;
    direction: string;
  }[];
  missing_summary: {
    total_missing: number;
    affected_columns: { column: string; missing_count: number; missing_pct: number }[];
  };
  outlier_summary: {
    affected_columns: { column: string; outlier_count: number; outlier_pct: number }[];
  };
  categorical_distributions: {
    column: string;
    unique_count: number;
    top_category: string;
    top_pct: number;
  }[];
  patterns: string[];
}

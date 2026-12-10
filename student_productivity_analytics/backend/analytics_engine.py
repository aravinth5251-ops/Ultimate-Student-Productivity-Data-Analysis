"""Dynamic CSV analytics engine supporting cleaning, statistics, scaling, transformation, encoding, visualization & insights."""

from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
import io

import numpy as np
import pandas as pd
from sklearn.preprocessing import (
    LabelEncoder,
    MinMaxScaler,
    OrdinalEncoder,
    RobustScaler,
    StandardScaler,
)


WORKSPACE_SAMPLE_CSV = Path(__file__).resolve().parents[2] / "ultimate_student_productivity_dataset_5000.csv"
RANDOM_SEED = 42


def _clean_json_val(v: Any) -> Any:
    """Convert numpy/pandas scalars and NaN/Inf cleanly for JSON serialization."""
    if v is None:
        return None
    if isinstance(v, (np.integer,)):
        return int(v)
    if isinstance(v, (np.floating, float)):
        if np.isnan(v) or np.isinf(v):
            return None
        return round(float(v), 4)
    if isinstance(v, (np.bool_, bool)):
        return bool(v)
    if pd.isna(v):
        return None
    return v


def df_to_records(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Serialize DataFrame rows safely to JSON-compatible dicts."""
    return [{col: _clean_json_val(val) for col, val in row.items()} for row in df.to_dict(orient="records")]


def detect_identifier_columns(df: pd.DataFrame) -> List[str]:
    """Heuristically identify ID columns (e.g., student_id, id, *_id) that must not be scaled/encoded."""
    id_cols = []
    for col in df.columns:
        low = col.lower().strip()
        if low == "id" or low.endswith("_id") or low.startswith("id_"):
            id_cols.append(col)
        elif pd.api.types.is_integer_dtype(df[col]) and len(df) > 10 and df[col].is_unique and df[col].is_monotonic_increasing:
            id_cols.append(col)
    return list(dict.fromkeys(id_cols))


def split_column_roles(df: pd.DataFrame) -> Dict[str, List[str]]:
    """Classify columns into identifiers, numerical features, and categorical columns."""
    id_cols = detect_identifier_columns(df)
    num_cols = []
    cat_cols = []
    for col in df.columns:
        if col in id_cols:
            continue
        if pd.api.types.is_numeric_dtype(df[col]) and not pd.api.types.is_bool_dtype(df[col]):
            num_cols.append(col)
        else:
            cat_cols.append(col)
    return {"id_columns": id_cols, "numerical_columns": num_cols, "categorical_columns": cat_cols}


@dataclass
class DatasetSession:
    """Holds original and stage-by-stage processed DataFrames for one user session."""
    filename: str
    original_df: pd.DataFrame
    current_df: pd.DataFrame
    selected_columns: List[str]
    cleaned_df: Optional[pd.DataFrame] = None
    standardized_df: Optional[pd.DataFrame] = None
    transformed_df: Optional[pd.DataFrame] = None
    encoded_df: Optional[pd.DataFrame] = None
    history: List[Dict[str, Any]] = field(default_factory=list)

    def log_step(self, step: str, detail: str, before_shape: Tuple[int, int], after_shape: Tuple[int, int]):
        self.history.append({
            "timestamp": datetime.now().strftime("%H:%M:%S"),
            "step": step,
            "detail": detail,
            "before_shape": [int(before_shape[0]), int(before_shape[1])],
            "after_shape": [int(after_shape[0]), int(after_shape[1])],
        })

    def get_active_df(self) -> pd.DataFrame:
        cols = [c for c in self.selected_columns if c in self.current_df.columns]
        return self.current_df[cols] if cols else self.current_df


def build_overview_payload(session: DatasetSession) -> Dict[str, Any]:
    """Build Section 4 & 5 overview metadata, previews, dtypes, and summaries."""
    df = session.get_active_df()
    orig = session.original_df
    roles = split_column_roles(df)

    missing_total = int(df.isnull().sum().sum())
    duplicate_total = int(df.duplicated().sum())

    dtypes_info = []
    for col in session.current_df.columns:
        s = session.current_df[col]
        role = (
            "Identifier"
            if col in roles["id_columns"]
            else "Numerical"
            if col in roles["numerical_columns"]
            else "Categorical"
        )
        dtypes_info.append({
            "column": col,
            "dtype": str(s.dtype),
            "orig_dtype": str(orig[col].dtype) if col in orig.columns else "Engineered",
            "role": role,
            "non_null": int(s.notnull().sum()),
            "missing": int(s.isnull().sum()),
            "missing_pct": round(float(s.isnull().sum() / max(len(s), 1) * 100), 2),
            "unique": int(s.nunique(dropna=True)),
            "selected": col in session.selected_columns,
        })

    cat_summary = []
    for col in roles["categorical_columns"]:
        vc = df[col].fillna("Missing").astype(str).value_counts().head(8)
        cat_summary.append({
            "column": col,
            "unique": int(df[col].nunique(dropna=True)),
            "top": str(vc.index[0]) if len(vc) > 0 else None,
            "top_count": int(vc.iloc[0]) if len(vc) > 0 else 0,
            "distribution": [
                {"label": str(k), "count": int(v), "pct": round(float(v / max(len(df), 1) * 100), 2)}
                for k, v in vc.items()
            ],
        })

    num_summary = compute_statistics(df)["statistics"]

    return {
        "filename": session.filename,
        "summary_cards": {
            "total_records": int(len(df)),
            "total_columns": int(df.shape[1]),
            "numerical_columns": len(roles["numerical_columns"]),
            "categorical_columns": len(roles["categorical_columns"]),
            "missing_values": missing_total,
            "duplicate_records": duplicate_total,
        },
        "original_shape": [int(orig.shape[0]), int(orig.shape[1])],
        "current_shape": [int(session.current_df.shape[0]), int(session.current_df.shape[1])],
        "active_shape": [int(df.shape[0]), int(df.shape[1])],
        "all_columns": list(session.current_df.columns),
        "selected_columns": [c for c in session.selected_columns if c in session.current_df.columns],
        "roles": roles,
        "dtypes": dtypes_info,
        "first_10": df_to_records(df.head(10)),
        "last_5": df_to_records(df.tail(5)),
        "numerical_summary": num_summary,
        "categorical_summary": cat_summary,
        "stage_availability": {
            "original": True,
            "cleaned": session.cleaned_df is not None,
            "standardized": session.standardized_df is not None,
            "transformed": session.transformed_df is not None,
            "encoded": session.encoded_df is not None,
        },
        "history": session.history,
    }


def compute_cleaning_audit(session: DatasetSession) -> Dict[str, Any]:
    """Compute Section 6 structural, duplicate, missing, dtype, and IQR outlier audit."""
    df = session.get_active_df()
    orig = session.original_df
    roles = split_column_roles(df)

    # Structural & inconsistency checks
    inconsistencies = []
    for col in df.columns:
        s = df[col]
        if pd.api.types.is_object_dtype(s) or pd.api.types.is_string_dtype(s):
            non_null = s.dropna().astype(str)
            ws_cnt = int((non_null.str.strip() != non_null).sum())
            if ws_cnt > 0:
                inconsistencies.append(f"{col}: {ws_cnt} values with leading/trailing whitespace")
            # Detect numeric strings masquerading as object
            parsed = pd.to_numeric(non_null.str.strip(), errors="coerce")
            if len(non_null) > 0 and parsed.notnull().mean() > 0.85:
                inconsistencies.append(f"{col}: stored as text ({s.dtype}) but {parsed.notnull().mean()*100:.0f}% parseable as numeric")
        elif pd.api.types.is_numeric_dtype(s) and col not in roles["id_columns"]:
            neg_cnt = int((s.dropna() < 0).sum())
            if neg_cnt > 0:
                inconsistencies.append(f"{col}: {neg_cnt} negative values detected")

    missing_rows = []
    for col in df.columns:
        cnt = int(df[col].isnull().sum())
        missing_rows.append({
            "column": col,
            "dtype": str(df[col].dtype),
            "missing_count": cnt,
            "missing_pct": round(float(cnt / max(len(df), 1) * 100), 2),
        })

    outlier_rows = []
    for col in roles["numerical_columns"]:
        s = df[col].dropna()
        if len(s) < 4:
            continue
        q1, q3 = float(s.quantile(0.25)), float(s.quantile(0.75))
        iqr = q3 - q1
        lb = q1 - 1.5 * iqr
        ub = q3 + 1.5 * iqr
        cnt = int(((s < lb) | (s > ub)).sum())
        outlier_rows.append({
            "column": col,
            "q1": round(q1, 4),
            "q3": round(q3, 4),
            "iqr": round(iqr, 4),
            "lower_bound": round(lb, 4),
            "upper_bound": round(ub, 4),
            "outlier_count": cnt,
            "outlier_pct": round(float(cnt / max(len(s), 1) * 100), 2),
        })

    return {
        "original_shape": [int(orig.shape[0]), int(orig.shape[1])],
        "current_shape": [int(df.shape[0]), int(df.shape[1])],
        "duplicate_count": int(df.duplicated().sum()),
        "total_missing": int(df.isnull().sum().sum()),
        "inconsistencies": inconsistencies,
        "missing_breakdown": missing_rows,
        "outlier_breakdown": outlier_rows,
        "dtype_comparison": [
            {
                "column": col,
                "original_dtype": str(orig[col].dtype) if col in orig.columns else "Engineered",
                "current_dtype": str(df[col].dtype),
            }
            for col in df.columns
        ],
    }


def compute_statistics(df: pd.DataFrame) -> Dict[str, Any]:
    """Compute Section 7 descriptive statistics & correlation matrix for numerical columns."""
    roles = split_column_roles(df)
    num_cols = roles["numerical_columns"]
    stats_list = []

    for col in num_cols:
        s = df[col].dropna()
        if len(s) == 0:
            continue
        q1 = float(s.quantile(0.25))
        q2 = float(s.quantile(0.50))
        q3 = float(s.quantile(0.75))
        mn = float(s.min())
        mx = float(s.max())
        mode_ser = s.mode()
        mode_val = float(mode_ser.iloc[0]) if len(mode_ser) > 0 else None
        stats_list.append({
            "column": col,
            "count": int(s.count()),
            "mean": round(float(s.mean()), 4),
            "median": round(q2, 4),
            "mode": round(mode_val, 4) if mode_val is not None else None,
            "min": round(mn, 4),
            "max": round(mx, 4),
            "range": round(mx - mn, 4),
            "variance": round(float(s.var(ddof=1)), 4) if len(s) > 1 else 0.0,
            "std": round(float(s.std(ddof=1)), 4) if len(s) > 1 else 0.0,
            "q1": round(q1, 4),
            "q2": round(q2, 4),
            "q3": round(q3, 4),
            "iqr": round(q3 - q1, 4),
        })

    corr_matrix = []
    if len(num_cols) >= 2:
        c_df = df[num_cols].corr().round(4)
        for r_col in num_cols:
            row_vals = {c_col: _clean_json_val(c_df.loc[r_col, c_col]) for c_col in num_cols}
            corr_matrix.append({"column": r_col, "values": row_vals})

    return {"statistics": stats_list, "correlation_columns": num_cols, "correlation_matrix": corr_matrix}


def apply_remove_duplicates(session: DatasetSession) -> Dict[str, Any]:
    before_shape = session.current_df.shape
    dups_before = int(session.current_df.duplicated().sum())
    session.current_df = session.current_df.drop_duplicates().reset_index(drop=True)
    after_shape = session.current_df.shape
    removed = int(before_shape[0] - after_shape[0])
    session.cleaned_df = session.current_df.copy()
    session.log_step("Remove Duplicates", f"Removed {removed} duplicate row(s)", before_shape, after_shape)
    return {
        "duplicates_found": dups_before,
        "records_removed": removed,
        "before_shape": list(before_shape),
        "after_shape": list(after_shape),
        "preview": df_to_records(session.current_df.head(10)),
    }


def apply_missing_handling(
    session: DatasetSession,
    strategy: str,
    columns: Optional[List[str]] = None,
    custom_value: Optional[str] = None,
) -> Dict[str, Any]:
    df = session.current_df.copy()
    before_shape = df.shape
    missing_before = int(df.isnull().sum().sum())
    roles = split_column_roles(df)
    target_cols = [c for c in (columns or df.columns) if c in df.columns]

    if strategy == "drop_rows":
        df = df.dropna(subset=target_cols).reset_index(drop=True)
    elif strategy == "fill_mean":
        for c in target_cols:
            if c in roles["numerical_columns"] and df[c].isnull().any():
                df[c] = df[c].fillna(df[c].mean())
    elif strategy == "fill_median":
        for c in target_cols:
            if c in roles["numerical_columns"] and df[c].isnull().any():
                df[c] = df[c].fillna(df[c].median())
    elif strategy == "fill_mode":
        for c in target_cols:
            if df[c].isnull().any():
                mode_s = df[c].mode(dropna=True)
                if len(mode_s) > 0:
                    df[c] = df[c].fillna(mode_s.iloc[0])
    elif strategy == "fill_custom":
        if custom_value is None or custom_value == "":
            raise ValueError("Provide a custom fill value.")
        for c in target_cols:
            if df[c].isnull().any():
                if pd.api.types.is_numeric_dtype(df[c]):
                    df[c] = df[c].fillna(float(custom_value))
                else:
                    df[c] = df[c].fillna(str(custom_value))
    else:
        raise ValueError(f"Unsupported missing handling strategy: {strategy}")

    session.current_df = df
    session.cleaned_df = df.copy()
    after_shape = df.shape
    missing_after = int(df.isnull().sum().sum())
    session.log_step("Missing Values", f"{strategy}: missing {missing_before} -> {missing_after}", before_shape, after_shape)
    return {
        "strategy": strategy,
        "missing_before": missing_before,
        "missing_after": missing_after,
        "before_shape": list(before_shape),
        "after_shape": list(after_shape),
        "preview": df_to_records(df.head(10)),
    }


def apply_dtype_change(session: DatasetSession, column: str, target_dtype: str) -> Dict[str, Any]:
    df = session.current_df.copy()
    if column not in df.columns:
        raise ValueError(f"Column '{column}' not found.")
    before_dtype = str(df[column].dtype)
    before_shape = df.shape

    if target_dtype == "int64":
        num_s = pd.to_numeric(df[column], errors="coerce")
        if num_s.isnull().any():
            raise ValueError(f"Cannot convert '{column}' cleanly to int64: non-numeric or missing values present.")
        df[column] = num_s.round().astype("int64")
    elif target_dtype == "float64":
        num_s = pd.to_numeric(df[column], errors="coerce")
        if num_s.isnull().sum() > df[column].isnull().sum():
            raise ValueError(f"Cannot convert '{column}' cleanly to float64: non-numeric text present.")
        df[column] = num_s.astype("float64")
    elif target_dtype == "string":
        df[column] = df[column].astype(str).str.strip()
    else:
        raise ValueError(f"Unsupported dtype '{target_dtype}'. Choose int64, float64, or string.")

    session.current_df = df
    session.cleaned_df = df.copy()
    session.log_step("Dtype Update", f"{column}: {before_dtype} -> {df[column].dtype}", before_shape, df.shape)
    return {
        "column": column,
        "before_dtype": before_dtype,
        "after_dtype": str(df[column].dtype),
        "preview": df_to_records(df.head(10)),
    }


def apply_outlier_handling(session: DatasetSession, action: str, columns: Optional[List[str]] = None) -> Dict[str, Any]:
    df = session.current_df.copy()
    before_shape = df.shape
    roles = split_column_roles(df)
    target_cols = [c for c in (columns or roles["numerical_columns"]) if c in roles["numerical_columns"]]

    if action == "retain":
        session.cleaned_df = df.copy()
        session.log_step("Outlier Check", f"Retained all rows after IQR audit on {len(target_cols)} columns", before_shape, df.shape)
        return {
            "action": "retain",
            "rows_removed": 0,
            "before_shape": list(before_shape),
            "after_shape": list(df.shape),
            "preview": df_to_records(df.head(10)),
        }

    if action != "remove":
        raise ValueError("Outlier action must be 'retain' or 'remove'.")

    keep_mask = pd.Series(True, index=df.index)
    for col in target_cols:
        s = df[col]
        q1, q3 = s.quantile(0.25), s.quantile(0.75)
        iqr = q3 - q1
        lb, ub = q1 - 1.5 * iqr, q3 + 1.5 * iqr
        keep_mask &= s.isnull() | ((s >= lb) & (s <= ub))

    df = df[keep_mask].reset_index(drop=True)
    removed = int(before_shape[0] - len(df))
    session.current_df = df
    session.cleaned_df = df.copy()
    session.log_step("Remove Outliers (IQR)", f"Removed {removed} outlier row(s) across {len(target_cols)} columns", before_shape, df.shape)
    return {
        "action": "remove",
        "rows_removed": removed,
        "before_shape": list(before_shape),
        "after_shape": list(df.shape),
        "preview": df_to_records(df.head(10)),
    }


def apply_standardization(session: DatasetSession, method: str, columns: List[str]) -> Dict[str, Any]:
    """Scale selected numerical columns (excluding identifier columns) using Scikit-learn scalers."""
    df = session.current_df.copy()
    roles = split_column_roles(df)
    valid_cols = [c for c in columns if c in roles["numerical_columns"] and c not in roles["id_columns"]]
    if not valid_cols:
        raise ValueError("Select at least one non-identifier numerical column to standardize.")

    scalers = {
        "standard": StandardScaler(),
        "minmax": MinMaxScaler(),
        "robust": RobustScaler(),
    }
    if method not in scalers:
        raise ValueError("Method must be 'standard', 'minmax', or 'robust'.")

    before_stats = {
        c: {
            "mean": round(float(df[c].mean()), 4),
            "std": round(float(df[c].std(ddof=1)), 4) if len(df) > 1 else 0.0,
            "min": round(float(df[c].min()), 4),
            "max": round(float(df[c].max()), 4),
        }
        for c in valid_cols
    }
    before_sample = df_to_records(df[valid_cols].head(5))

    scaler = scalers[method]
    # Fill any missing values temporarily with column median so Sklearn scaler never crashes
    work = df[valid_cols].copy()
    for c in valid_cols:
        if work[c].isnull().any():
            work[c] = work[c].fillna(work[c].median())

    scaled_vals = scaler.fit_transform(work)
    df[valid_cols] = np.round(scaled_vals, 4)

    after_stats = {
        c: {
            "mean": round(float(df[c].mean()), 4),
            "std": round(float(df[c].std(ddof=1)), 4) if len(df) > 1 else 0.0,
            "min": round(float(df[c].min()), 4),
            "max": round(float(df[c].max()), 4),
        }
        for c in valid_cols
    }

    session.current_df = df
    session.standardized_df = df.copy()
    session.log_step("Standardization", f"Applied {method} scaler to {len(valid_cols)} numerical columns", df.shape, df.shape)

    return {
        "method": method,
        "columns_scaled": valid_cols,
        "excluded_id_columns": roles["id_columns"],
        "comparison": [
            {
                "column": c,
                "before_mean": before_stats[c]["mean"],
                "before_std": before_stats[c]["std"],
                "before_min": before_stats[c]["min"],
                "before_max": before_stats[c]["max"],
                "after_mean": after_stats[c]["mean"],
                "after_std": after_stats[c]["std"],
                "after_min": after_stats[c]["min"],
                "after_max": after_stats[c]["max"],
            }
            for c in valid_cols
        ],
        "before_sample": before_sample,
        "after_sample": df_to_records(df[valid_cols].head(5)),
        "preview": df_to_records(df.head(10)),
    }


def apply_transformation(session: DatasetSession, payload: Dict[str, Any]) -> Dict[str, Any]:
    """Apply Section 9 transformation operations cleanly and safely."""
    df = session.current_df.copy()
    before_shape = df.shape
    op = payload.get("operation")
    cols = [c for c in (payload.get("columns") or []) if c in df.columns]
    roles = split_column_roles(df)

    if op in {"log", "sqrt", "minmax", "zscore"}:
        num_targets = [c for c in cols if c in roles["numerical_columns"]]
        if not num_targets:
            raise ValueError("Select at least one numerical column for this transformation.")
        before_skew = {c: _clean_json_val(df[c].skew()) for c in num_targets}

        for c in num_targets:
            s = df[c].astype(float).fillna(df[c].median())
            if op == "log":
                shift = 0.0 if s.min() >= 0 else abs(float(s.min())) + 1.0
                df[c] = np.round(np.log1p(s + shift), 4)
            elif op == "sqrt":
                shift = 0.0 if s.min() >= 0 else abs(float(s.min()))
                df[c] = np.round(np.sqrt(s + shift), 4)
            elif op == "minmax":
                span = float(s.max() - s.min())
                df[c] = np.round((s - s.min()) / (span if span > 0 else 1.0), 4)
            elif op == "zscore":
                std = float(s.std(ddof=1))
                df[c] = np.round((s - s.mean()) / (std if std > 0 else 1.0), 4)

        after_skew = {c: _clean_json_val(df[c].skew()) for c in num_targets}
        detail = f"Applied {op} transformation to {', '.join(num_targets)}"
        extra = {
            "skew_comparison": [
                {"column": c, "before_skew": before_skew[c], "after_skew": after_skew[c]}
                for c in num_targets
            ]
        }

    elif op == "binning":
        if not cols:
            raise ValueError("Select a numerical column to bin.")
        col = cols[0]
        if col not in roles["numerical_columns"]:
            raise ValueError(f"Column '{col}' must be numerical for binning.")
        bins = int(payload.get("bins", 3))
        bins = max(2, min(bins, 10))
        new_col = (payload.get("new_column_name") or f"{col}_binned").strip()
        df[new_col] = pd.qcut(df[col], q=bins, duplicates="drop").astype(str)
        if new_col not in session.selected_columns:
            session.selected_columns.append(new_col)
        detail = f"Created binned column '{new_col}' ({bins} quantile bins) from '{col}'"
        extra = {"created_column": new_col}

    elif op == "feature_creation":
        col_a = payload.get("col_a")
        col_b = payload.get("col_b")
        arith = payload.get("math_op", "add")
        new_col = (payload.get("new_column_name") or "").strip()
        if not col_a or not col_b or col_a not in df.columns or col_b not in df.columns:
            raise ValueError("Select two valid numerical columns.")
        if not new_col:
            raise ValueError("Provide a name for the newly created feature.")
        if new_col in df.columns:
            raise ValueError(f"Column '{new_col}' already exists.")
        a = pd.to_numeric(df[col_a], errors="coerce").fillna(0.0)
        b = pd.to_numeric(df[col_b], errors="coerce").fillna(0.0)
        if arith == "add":
            df[new_col] = np.round(a + b, 4)
        elif arith == "subtract":
            df[new_col] = np.round(a - b, 4)
        elif arith == "multiply":
            df[new_col] = np.round(a * b, 4)
        elif arith == "ratio":
            safe_b = np.where(b != 0, b, 1e-6)
            df[new_col] = np.round(a / safe_b, 4)
        else:
            raise ValueError("Invalid math_op. Use add, subtract, multiply, or ratio.")
        session.selected_columns.append(new_col)
        detail = f"Created feature '{new_col}' = {col_a} ({arith}) {col_b}"
        extra = {"created_column": new_col}

    elif op == "rename":
        if not cols:
            raise ValueError("Select a column to rename.")
        old_name = cols[0]
        new_name = (payload.get("new_column_name") or "").strip()
        if not new_name or new_name in df.columns:
            raise ValueError("Provide a unique non-empty new column name.")
        df = df.rename(columns={old_name: new_name})
        session.selected_columns = [new_name if c == old_name else c for c in session.selected_columns]
        detail = f"Renamed '{old_name}' to '{new_name}'"
        extra = {"renamed": {old_name: new_name}}

    elif op == "remove":
        removable = [c for c in cols if c not in roles["id_columns"]]
        if not removable:
            raise ValueError("Select at least one non-identifier column to remove.")
        df = df.drop(columns=removable)
        session.selected_columns = [c for c in session.selected_columns if c not in removable]
        detail = f"Removed column(s): {', '.join(removable)}"
        extra = {"removed_columns": removable}

    else:
        raise ValueError(f"Unsupported transformation operation: {op}")

    session.current_df = df
    session.transformed_df = df.copy()
    session.log_step("Transformation", detail, before_shape, df.shape)
    return {
        "operation": op,
        "detail": detail,
        "before_shape": list(before_shape),
        "after_shape": list(df.shape),
        "all_columns": list(df.columns),
        "preview": df_to_records(df.head(10)),
        **extra,
    }


def apply_categorical_encoding(
    session: DatasetSession,
    method: str,
    columns: List[str],
    ordinal_orders: Optional[Dict[str, List[str]]] = None,
) -> Dict[str, Any]:
    """Encode selected categorical columns (never ID columns) using Label, One-Hot, Ordinal, or Frequency."""
    df = session.current_df.copy()
    before_shape = df.shape
    roles = split_column_roles(df)
    target_cols = [c for c in columns if c in df.columns and c not in roles["id_columns"]]
    if not target_cols:
        raise ValueError("Select at least one categorical column (identifier columns cannot be encoded).")

    original_categories = {
        c: [str(v) for v in df[c].dropna().unique().tolist()[:15]]
        for c in target_cols
    }
    mappings = {}

    if method == "label":
        for c in target_cols:
            le = LabelEncoder()
            vals = df[c].fillna("Missing").astype(str)
            df[c] = le.fit_transform(vals)
            mappings[c] = {str(cls): int(code) for cls, code in zip(le.classes_, le.transform(le.classes_))}

    elif method == "onehot":
        for c in target_cols:
            df[c] = df[c].fillna("Missing").astype(str)
        dummies = pd.get_dummies(df[target_cols], prefix=target_cols, dtype=int)
        df = pd.concat([df.drop(columns=target_cols), dummies], axis=1)
        new_dummy_cols = list(dummies.columns)
        # Update selected columns cleanly
        updated_sel = [c for c in session.selected_columns if c not in target_cols] + new_dummy_cols
        session.selected_columns = list(dict.fromkeys(updated_sel))
        mappings["one_hot_columns"] = new_dummy_cols

    elif method == "ordinal":
        for c in target_cols:
            vals = df[c].fillna("Missing").astype(str)
            unique_vals = sorted(vals.unique().tolist())
            custom_order = (ordinal_orders or {}).get(c)
            if custom_order:
                # Append any unseen categories cleanly at the end
                ordered = [x for x in custom_order if x in unique_vals] + [x for x in unique_vals if x not in custom_order]
            else:
                # Smart default semantic orderings for known student productivity columns
                known = {
                    "academic_level": ["High School", "Undergraduate", "Postgraduate"],
                    "internet_quality": ["Poor", "Average", "Good"],
                }
                if c in known and all(u in known[c] for u in unique_vals):
                    ordered = [x for x in known[c] if x in unique_vals]
                else:
                    ordered = unique_vals
            enc = OrdinalEncoder(categories=[ordered], dtype=int)
            df[c] = enc.fit_transform(vals.to_frame()).ravel()
            mappings[c] = {cat: idx for idx, cat in enumerate(ordered)}

    elif method == "frequency":
        for c in target_cols:
            vals = df[c].fillna("Missing").astype(str)
            freq_map = vals.value_counts(normalize=True).round(4).to_dict()
            df[c] = vals.map(freq_map).astype(float)
            mappings[c] = {str(k): float(v) for k, v in freq_map.items()}
    else:
        raise ValueError("Encoding method must be 'label', 'onehot', 'ordinal', or 'frequency'.")

    session.current_df = df
    session.encoded_df = df.copy()
    session.log_step("Categorical Encoding", f"Applied {method} encoding to {', '.join(target_cols)}", before_shape, df.shape)
    return {
        "method": method,
        "columns_encoded": target_cols,
        "original_categories": original_categories,
        "mappings": mappings,
        "before_shape": list(before_shape),
        "after_shape": list(df.shape),
        "resulting_columns": list(df.columns),
        "preview": df_to_records(df.head(10)),
    }


def build_visualization_data(
    session: DatasetSession,
    chart_type: str,
    x_col: Optional[str] = None,
    y_col: Optional[str] = None,
    bins: int = 12,
) -> Dict[str, Any]:
    """Compute Recharts-ready payloads dynamically from the active dataset."""
    df = session.get_active_df()
    roles = split_column_roles(df)

    if chart_type == "heatmap":
        stats_res = compute_statistics(df)
        return {
            "chart_type": "heatmap",
            "columns": stats_res["correlation_columns"],
            "matrix": stats_res["correlation_matrix"],
        }

    if not x_col or x_col not in df.columns:
        x_col = (roles["categorical_columns"] or roles["numerical_columns"] or list(df.columns))[0]

    if chart_type == "pie":
        vc = df[x_col].fillna("Missing").astype(str).value_counts().head(10)
        total = max(int(vc.sum()), 1)
        data = [
            {"name": str(k), "value": int(v), "pct": round(float(v / total * 100), 2)}
            for k, v in vc.items()
        ]
        return {"chart_type": "pie", "x_col": x_col, "data": data}

    if chart_type == "histogram":
        s = pd.to_numeric(df[x_col], errors="coerce").dropna()
        if len(s) == 0:
            raise ValueError(f"Column '{x_col}' must be numerical for a histogram.")
        counts, edges = np.histogram(s, bins=max(5, min(int(bins), 30)))
        data = [
            {
                "bin": f"{edges[i]:.1f}–{edges[i+1]:.1f}",
                "count": int(counts[i]),
                "midpoint": round(float((edges[i] + edges[i + 1]) / 2), 2),
            }
            for i in range(len(counts))
        ]
        return {"chart_type": "histogram", "x_col": x_col, "data": data}

    if chart_type == "bar":
        if y_col and y_col in roles["numerical_columns"] and x_col != y_col:
            # Group by categorical or binned numerical X vs Mean(Y)
            if x_col in roles["numerical_columns"] and df[x_col].nunique() > 12:
                grp_key = pd.qcut(df[x_col], q=min(6, df[x_col].nunique()), duplicates="drop").astype(str)
            else:
                grp_key = df[x_col].fillna("Missing").astype(str)
            grp = df.groupby(grp_key, observed=False)[y_col].agg(["mean", "count"]).reset_index()
            grp.columns = ["label", "value", "count"]
            grp = grp.head(15)
            data = [
                {"name": str(r["label"]), "value": round(float(r["value"]), 2), "count": int(r["count"])}
                for _, r in grp.iterrows()
            ]
            return {"chart_type": "bar", "x_col": x_col, "y_col": y_col, "metric": f"Mean {y_col}", "data": data}
        else:
            vc = df[x_col].fillna("Missing").astype(str).value_counts().head(12)
            data = [{"name": str(k), "value": int(v), "count": int(v)} for k, v in vc.items()]
            return {"chart_type": "bar", "x_col": x_col, "y_col": "Count", "metric": "Count", "data": data}

    if chart_type == "line":
        if not y_col or y_col not in roles["numerical_columns"]:
            y_col = roles["numerical_columns"][-1] if roles["numerical_columns"] else x_col
        if x_col in roles["numerical_columns"] and df[x_col].nunique() > 12:
            binned = pd.cut(df[x_col], bins=min(10, max(4, int(bins) // 2)), include_lowest=True)
            grp = df.groupby(binned, observed=False)[y_col].agg(["mean", "count"]).reset_index()
            data = [
                {"name": f"{iv.left:.1f}–{iv.right:.1f}", "value": round(float(m), 2), "count": int(c)}
                for iv, m, c in zip(grp[x_col], grp["mean"], grp["count"])
                if pd.notna(m)
            ]
        else:
            grp = df.groupby(df[x_col].astype(str), observed=False)[y_col].agg(["mean", "count"]).reset_index()
            data = [
                {"name": str(r[x_col]), "value": round(float(r["mean"]), 2), "count": int(r["count"])}
                for _, r in grp.iterrows()
                if pd.notna(r["mean"])
            ]
        return {"chart_type": "line", "x_col": x_col, "y_col": y_col, "data": data}

    if chart_type == "scatter":
        if x_col not in roles["numerical_columns"]:
            x_col = roles["numerical_columns"][0]
        if not y_col or y_col not in roles["numerical_columns"]:
            y_col = roles["numerical_columns"][-1]
        sub = df[[x_col, y_col]].dropna()
        r_val = float(sub[x_col].corr(sub[y_col])) if len(sub) > 2 else 0.0
        if len(sub) > 600:
            sub = sub.sample(n=600, random_state=RANDOM_SEED)
        data = [
            {"x": round(float(rx), 3), "y": round(float(ry), 3)}
            for rx, ry in zip(sub[x_col], sub[y_col])
        ]
        return {"chart_type": "scatter", "x_col": x_col, "y_col": y_col, "pearson_r": _clean_json_val(r_val), "data": data}

    if chart_type == "boxplot":
        target_y = y_col if (y_col and y_col in roles["numerical_columns"]) else (
            x_col if x_col in roles["numerical_columns"] else roles["numerical_columns"][0]
        )
        group_x = x_col if (x_col in roles["categorical_columns"] or df[x_col].nunique() <= 8) and x_col != target_y else None

        groups = []
        if group_x:
            for g_val, sub_df in df.groupby(df[group_x].fillna("Missing").astype(str)):
                s = sub_df[target_y].dropna()
                if len(s) == 0:
                    continue
                q1, med, q3 = float(s.quantile(0.25)), float(s.quantile(0.50)), float(s.quantile(0.75))
                iqr = q3 - q1
                w_low = float(s[s >= q1 - 1.5 * iqr].min()) if len(s) else float(s.min())
                w_high = float(s[s <= q3 + 1.5 * iqr].max()) if len(s) else float(s.max())
                groups.append({
                    "group": str(g_val),
                    "min": round(w_low, 2),
                    "q1": round(q1, 2),
                    "median": round(med, 2),
                    "q3": round(q3, 2),
                    "max": round(w_high, 2),
                    "outliers": int(((s < q1 - 1.5 * iqr) | (s > q3 + 1.5 * iqr)).sum()),
                    "count": int(len(s)),
                })
        else:
            s = df[target_y].dropna()
            q1, med, q3 = float(s.quantile(0.25)), float(s.quantile(0.50)), float(s.quantile(0.75))
            iqr = q3 - q1
            w_low = float(s[s >= q1 - 1.5 * iqr].min())
            w_high = float(s[s <= q3 + 1.5 * iqr].max())
            groups.append({
                "group": target_y,
                "min": round(w_low, 2),
                "q1": round(q1, 2),
                "median": round(med, 2),
                "q3": round(q3, 2),
                "max": round(w_high, 2),
                "outliers": int(((s < q1 - 1.5 * iqr) | (s > q3 + 1.5 * iqr)).sum()),
                "count": int(len(s)),
            })
        return {"chart_type": "boxplot", "x_col": group_x or "Overall", "y_col": target_y, "data": groups}

    raise ValueError(f"Unsupported chart_type '{chart_type}'.")


def compute_dynamic_insights(session: DatasetSession) -> Dict[str, Any]:
    """Generate Section 12 insights strictly from existing columns in the active dataset."""
    df = session.get_active_df()
    roles = split_column_roles(df)
    num_cols = roles["numerical_columns"]

    # Highest & lowest numerical metrics
    extremes = []
    if num_cols:
        means = {c: float(df[c].mean()) for c in num_cols if df[c].notnull().any()}
        if means:
            highest_col = max(means, key=means.get)
            lowest_col = min(means, key=means.get)
            extremes.append({
                "label": "Highest Average Numerical Feature",
                "value": f"{highest_col} ({means[highest_col]:.2f})",
                "detail": f"Max observed: {df[highest_col].max():.2f}, Min: {df[highest_col].min():.2f}",
            })
            extremes.append({
                "label": "Lowest Average Numerical Feature",
                "value": f"{lowest_col} ({means[lowest_col]:.2f})",
                "detail": f"Max observed: {df[lowest_col].max():.2f}, Min: {df[lowest_col].min():.2f}",
            })

    # Conditional column-specific averages (skip gracefully if column doesn't exist!)
    tracked_candidates = [
        (["study_hours"], "Average Study Hours", "hrs/day"),
        (["self_study_hours"], "Average Self-Study Hours", "hrs/day"),
        (["gaming_hours"], "Average Gaming Hours", "hrs/day"),
        (["social_media_hours", "social_media_hour"], "Average Social Media Usage", "hrs/day"),
        (["sleep_hours"], "Average Sleep Duration", "hrs/night"),
        (["focus_index"], "Average Focus Index", "pts"),
        (["productivity_score"], "Average Productivity Score", "pts"),
        (["exam_score"], "Average Exam Score", "pts"),
    ]
    metric_highlights = []
    for aliases, title, unit in tracked_candidates:
        found = next((a for a in aliases if a in df.columns and pd.api.types.is_numeric_dtype(df[a])), None)
        if found:
            s = df[found].dropna()
            if len(s) > 0:
                metric_highlights.append({
                    "column": found,
                    "title": title,
                    "average": round(float(s.mean()), 2),
                    "median": round(float(s.median()), 2),
                    "min": round(float(s.min()), 2),
                    "max": round(float(s.max()), 2),
                    "unit": unit,
                })

    # Top numerical correlations
    top_correlations = []
    if len(num_cols) >= 2:
        cmat = df[num_cols].corr()
        pairs = []
        for i in range(len(num_cols)):
            for j in range(i + 1, len(num_cols)):
                r_val = cmat.iloc[i, j]
                if pd.notna(r_val):
                    pairs.append({
                        "col_a": num_cols[i],
                        "col_b": num_cols[j],
                        "r": round(float(r_val), 4),
                        "abs_r": abs(float(r_val)),
                        "direction": "Positive" if r_val >= 0 else "Negative",
                    })
        pairs.sort(key=lambda x: x["abs_r"], reverse=True)
        top_correlations = pairs[:8]

    # Missing & outlier summaries
    audit = compute_cleaning_audit(session)
    total_missing = audit["total_missing"]
    cols_with_missing = [m for m in audit["missing_breakdown"] if m["missing_count"] > 0]
    cols_with_outliers = sorted(
        [o for o in audit["outlier_breakdown"] if o["outlier_count"] > 0],
        key=lambda x: x["outlier_count"],
        reverse=True,
    )

    # Categorical summary
    cat_distributions = []
    for c in roles["categorical_columns"]:
        vc = df[c].fillna("Missing").astype(str).value_counts()
        if len(vc) > 0:
            top_lbl, top_cnt = str(vc.index[0]), int(vc.iloc[0])
            cat_distributions.append({
                "column": c,
                "unique_count": int(len(vc)),
                "top_category": top_lbl,
                "top_pct": round(float(top_cnt / max(len(df), 1) * 100), 2),
            })

    # Natural-language observations strictly grounded in computed findings
    patterns = []
    if top_correlations:
        top1 = top_correlations[0]
        patterns.append(
            f"Strongest linear correlation in the active dataset: {top1['col_a']} and {top1['col_b']} (r = {top1['r']:+.4f}, {top1['direction']})."
        )
    if len(top_correlations) > 1:
        neg = next((p for p in top_correlations if p["r"] < 0), None)
        if neg:
            patterns.append(
                f"Notable negative correlation observed between {neg['col_a']} and {neg['col_b']} (r = {neg['r']:+.4f})."
            )
    patterns.append(
        f"Data completeness check: {total_missing} missing value(s) across {len(cols_with_missing)} column(s) and {audit['duplicate_count']} duplicate row(s)."
    )
    if cols_with_outliers:
        top_o = cols_with_outliers[0]
        patterns.append(
            f"IQR outlier scan flagged {len(cols_with_outliers)} numerical column(s); highest count is in {top_o['column']} ({top_o['outlier_count']} rows, {top_o['outlier_pct']}%)."
        )
    else:
        patterns.append("IQR outlier scan detected 0 outliers across all active numerical columns.")

    return {
        "extremes": extremes,
        "metric_highlights": metric_highlights,
        "top_correlations": top_correlations,
        "missing_summary": {
            "total_missing": total_missing,
            "affected_columns": cols_with_missing,
        },
        "outlier_summary": {
            "affected_columns": cols_with_outliers,
        },
        "categorical_distributions": cat_distributions,
        "patterns": patterns,
    }


def generate_analytics_report_csv(session: DatasetSession) -> str:
    """Build a dynamic CSV analytics report summarizing dataset stats, cleaning, correlations & insights."""
    overview = build_overview_payload(session)
    insights = compute_dynamic_insights(session)
    rows = []

    sc = overview["summary_cards"]
    for k, v in sc.items():
        rows.append({"Section": "Overview", "Metric": k, "Column": "ALL", "Value": v, "Notes": overview["filename"]})

    for st in overview["numerical_summary"]:
        rows.append({
            "Section": "Statistics",
            "Metric": "Mean / Std / Median",
            "Column": st["column"],
            "Value": f"{st['mean']} / {st['std']} / {st['median']}",
            "Notes": f"Range [{st['min']}, {st['max']}], IQR={st['iqr']}",
        })

    for corr in insights["top_correlations"]:
        rows.append({
            "Section": "Correlations",
            "Metric": f"{corr['col_a']} vs {corr['col_b']}",
            "Column": corr["direction"],
            "Value": corr["r"],
            "Notes": "Pearson correlation",
        })

    for pat in insights["patterns"]:
        rows.append({"Section": "Key Insights", "Metric": "Pattern", "Column": "-", "Value": "-", "Notes": pat})

    buf = io.StringIO()
    pd.DataFrame(rows).to_csv(buf, index=False)
    return buf.getvalue()

"""Reusable data loading, validation, cleaning, and Sklearn preprocessing utilities."""

import shutil
from typing import Dict, Any

import numpy as np
import pandas as pd
from scipy import stats
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder, StandardScaler

from backend.config import (
    CLEANED_CSV,
    FINAL_CSV,
    ID_COL,
    ML_BINARY_COLS,
    ML_NOMINAL_COLS,
    ML_NUM_COLS,
    ML_ORDINAL_COLS,
    NOTEBOOKS_DIR,
    ORDINAL_CATEGORIES,
    ORIGINAL_CSV,
    RAW_COLUMNS,
    TEXT_CATEGORICAL_COLS,
    WORKSPACE_ROOT,
)


def initialize_project_datasets() -> Dict[str, Any]:
    """
    Copy existing verified workspace files into backend/data/ and notebooks/
    without modifying any files in the workspace root.
    Ensures cleaned.csv preserves the exact student_id column header.
    """
    src_original = WORKSPACE_ROOT / "ultimate_student_productivity_dataset_5000.csv"
    src_final = WORKSPACE_ROOT / "student_productivity_final.csv"
    src_notebook = WORKSPACE_ROOT / "student_productivity_data_preprocessing.ipynb"

    if not src_original.exists():
        raise FileNotFoundError(f"Source dataset not found: {src_original}")

    # Copy original dataset safely
    shutil.copy2(src_original, ORIGINAL_CSV)

    # Clean and verify dataset from original.csv (ensuring student_id header & trimmed strings)
    df_clean = clean_dataset(pd.read_csv(ORIGINAL_CSV))
    df_clean.to_csv(CLEANED_CSV, index=False)

    # Copy existing final preprocessed dataset if available
    if src_final.exists():
        shutil.copy2(src_final, FINAL_CSV)

    # Copy existing preprocessing notebook into notebooks/
    dst_notebook = NOTEBOOKS_DIR / "student_productivity_analysis.ipynb"
    if src_notebook.exists():
        shutil.copy2(src_notebook, dst_notebook)

    return {
        "original_shape": list(pd.read_csv(ORIGINAL_CSV).shape),
        "cleaned_shape": list(df_clean.shape),
        "final_shape": list(pd.read_csv(FINAL_CSV).shape) if FINAL_CSV.exists() else None,
        "notebook_copied": dst_notebook.exists(),
    }


def clean_dataset(df_raw: pd.DataFrame) -> pd.DataFrame:
    """Apply verified cleaning steps: header check, deduplication, whitespace strip, missing handling."""
    df = df_raw.copy()
    if df.columns[0] != ID_COL and str(df.columns[0]).startswith("Unnamed"):
        df = df.rename(columns={df.columns[0]: ID_COL})

    missing_cols = [c for c in RAW_COLUMNS if c not in df.columns]
    if missing_cols:
        raise ValueError(f"Dataset missing required columns: {missing_cols}")

    df = df[RAW_COLUMNS].drop_duplicates().reset_index(drop=True)

    for col in TEXT_CATEGORICAL_COLS:
        df[col] = df[col].astype(str).str.strip()
        if df[col].isnull().any():
            df[col] = df[col].fillna(df[col].mode().iloc[0])

    for col in df.select_dtypes(include=np.number).columns:
        if df[col].isnull().any():
            skew_val = abs(df[col].dropna().skew())
            fill_val = df[col].median() if skew_val > 0.5 else df[col].mean()
            df[col] = df[col].fillna(fill_val)

    return df


def load_cleaned_data() -> pd.DataFrame:
    """Load and verify the cleaned dataset."""
    if not CLEANED_CSV.exists():
        initialize_project_datasets()
    df = pd.read_csv(CLEANED_CSV)
    assert list(df.columns) == RAW_COLUMNS, "Unexpected column schema in cleaned.csv"
    assert df[ID_COL].is_unique, "student_id must remain unique"
    return df


def build_ml_preprocessor() -> ColumnTransformer:
    """
    Create a unified Scikit-learn ColumnTransformer ensuring identical preprocessing
    between model training and live FastAPI inference (including What-If scenarios).
    """
    num_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    ord_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OrdinalEncoder(categories=ORDINAL_CATEGORIES, handle_unknown="use_encoded_value", unknown_value=-1)),
    ])
    nom_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
    ])
    bin_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
    ])

    return ColumnTransformer(
        transformers=[
            ("num", num_pipe, ML_NUM_COLS),
            ("ord", ord_pipe, ML_ORDINAL_COLS),
            ("nom", nom_pipe, ML_NOMINAL_COLS),
            ("bin", bin_pipe, ML_BINARY_COLS),
        ],
        remainder="drop",
        verbose_feature_names_out=False,
    )


def compute_dataset_summary(df_clean: pd.DataFrame, df_eng: pd.DataFrame) -> Dict[str, Any]:
    """Compute real descriptive statistics and feature bounds for API consumption."""
    num_cols = [c for c in df_clean.select_dtypes(include=np.number).columns if c != ID_COL]
    feature_stats = []
    feature_ranges = {}

    for col in num_cols:
        s = df_clean[col]
        q1, q2, q3 = [float(v) for v in s.quantile([0.25, 0.50, 0.75])]
        feature_stats.append({
            "column": col,
            "mean": round(float(s.mean()), 4),
            "median": round(q2, 4),
            "std": round(float(s.std()), 4),
            "min": round(float(s.min()), 4),
            "max": round(float(s.max()), 4),
            "q1": round(q1, 4),
            "q3": round(q3, 4),
            "iqr": round(q3 - q1, 4),
            "skewness": round(float(stats.skew(s, bias=False)), 4),
            "kurtosis": round(float(stats.kurtosis(s, fisher=True, bias=False)), 4),
        })
        feature_ranges[col] = {
            "min": round(float(s.min()), 2),
            "max": round(float(s.max()), 2),
            "mean": round(float(s.mean()), 2),
            "median": round(q2, 2),
        }

    categorical_summary = {}
    for col in ["gender", "academic_level", "internet_quality", "part_time_job", "upcoming_deadline"]:
        vc = df_clean[col].value_counts()
        categorical_summary[col] = [
            {"label": str(k), "count": int(v), "pct": round(float(v / len(df_clean) * 100), 2)}
            for k, v in vc.items()
        ]

    # Engineered category summary
    for col in ["sleep_category", "exercise_category", "productivity_category"]:
        if col in df_eng.columns:
            vc = df_eng[col].value_counts()
            categorical_summary[col] = [
                {"label": str(k), "count": int(v), "pct": round(float(v / len(df_eng) * 100), 2)}
                for k, v in vc.items()
            ]

    return {
        "total_students": int(len(df_clean)),
        "raw_columns": int(df_clean.shape[1]),
        "engineered_columns": int(df_eng.shape[1]),
        "duplicates": int(df_clean.duplicated().sum()),
        "missing_values": int(df_clean.isnull().sum().sum()),
        "feature_stats": feature_stats,
        "feature_ranges": feature_ranges,
        "categorical_summary": categorical_summary,
    }

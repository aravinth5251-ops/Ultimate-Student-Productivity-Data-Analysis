"""SHAP Explainable AI module for global and individual student explanations."""

import json
import threading
from pathlib import Path
from typing import Any, Dict, List, Tuple

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

_PLOT_LOCK = threading.Lock()
import numpy as np
import pandas as pd
import shap
from sklearn.linear_model import LinearRegression

from backend.config import (
    CHARTS_DIR,
    EXAM_MODEL_PATH,
    ID_COL,
    PRODUCTIVITY_MODEL_PATH,
    RANDOM_SEED,
    SHAP_RESULTS_JSON,
)
from backend.preprocessing.data_preprocessing import load_cleaned_data
from backend.preprocessing.feature_engineering import apply_feature_engineering, engineer_single_student


def _build_explainer_and_matrix(artifact: Dict[str, Any], X_df: pd.DataFrame):
    """Prepare transformed feature matrix and the appropriate SHAP explainer for the selected model."""
    pipeline = artifact["pipeline"]
    prep = pipeline.named_steps["preprocessor"]
    est = pipeline.named_steps["model"]
    feature_cols = artifact["feature_columns"]

    X_trans = prep.transform(X_df[feature_cols])
    feature_names = list(prep.get_feature_names_out())
    X_trans_df = pd.DataFrame(X_trans, columns=feature_names)

    if isinstance(est, LinearRegression):
        explainer = shap.LinearExplainer(est, X_trans_df)
    else:
        try:
            explainer = shap.TreeExplainer(est)
        except Exception:
            explainer = shap.Explainer(est, X_trans_df)

    return explainer, X_trans_df, feature_names


def _compute_global_shap_for_target(
    artifact: Dict[str, Any],
    df_sample: pd.DataFrame,
    prefix: str,
    title_label: str,
) -> Dict[str, Any]:
    """Compute global SHAP values and save Beeswarm & Bar plots."""
    explainer, X_trans_df, feature_names = _build_explainer_and_matrix(artifact, df_sample)
    shap_exp = explainer(X_trans_df)
    shap_vals = np.asarray(shap_exp.values, dtype=float)
    base_val = float(np.mean(shap_exp.base_values))

    mean_abs = np.mean(np.abs(shap_vals), axis=0)
    mean_signed = np.mean(shap_vals, axis=0)
    total_abs = mean_abs.sum() if mean_abs.sum() > 0 else 1.0

    importance_list = []
    for fname, m_abs, m_sig in zip(feature_names, mean_abs, mean_signed):
        importance_list.append({
            "feature": fname,
            "mean_abs_shap": round(float(m_abs), 4),
            "importance_pct": round(float(m_abs / total_abs * 100), 2),
            "mean_shap": round(float(m_sig), 4),
        })
    importance_list.sort(key=lambda x: x["mean_abs_shap"], reverse=True)

    # 1. SHAP Beeswarm Summary Plot
    plt.figure(figsize=(8.6, 5.8))
    shap.summary_plot(shap_vals, X_trans_df, max_display=14, show=False)
    plt.title(f"SHAP Beeswarm Plot: {title_label}", fontweight="bold", pad=12)
    plt.tight_layout()
    beeswarm_fn = f"shap_{prefix}_beeswarm.png"
    plt.savefig(CHARTS_DIR / beeswarm_fn, dpi=130, bbox_inches="tight")
    plt.close("all")

    # 2. SHAP Global Bar Plot
    plt.figure(figsize=(8.4, 5.4))
    shap.summary_plot(shap_vals, X_trans_df, plot_type="bar", max_display=14, show=False)
    plt.title(f"SHAP Feature Importance (Mean |SHAP|): {title_label}", fontweight="bold", pad=12)
    plt.tight_layout()
    bar_fn = f"shap_{prefix}_bar.png"
    plt.savefig(CHARTS_DIR / bar_fn, dpi=130, bbox_inches="tight")
    plt.close("all")

    return {
        "model_name": artifact["selected_model"],
        "baseline_expected_value": round(base_val, 4),
        "sample_size": int(len(df_sample)),
        "top_features": importance_list,
        "charts": {
            "beeswarm": beeswarm_fn,
            "bar": bar_fn,
        },
    }


def generate_global_shap_analysis(sample_size: int = 600) -> Dict[str, Any]:
    """Compute global SHAP explanations for both Productivity Score and Exam Score models."""
    df_clean = load_cleaned_data()
    df_eng, _ = apply_feature_engineering(df_clean)
    df_sample = df_eng.sample(n=min(sample_size, len(df_eng)), random_state=RANDOM_SEED)

    prod_art = joblib.load(PRODUCTIVITY_MODEL_PATH)
    exam_art = joblib.load(EXAM_MODEL_PATH)

    prod_global = _compute_global_shap_for_target(prod_art, df_sample, "prod", "Productivity Score")
    exam_global = _compute_global_shap_for_target(exam_art, df_sample, "exam", "Exam Score")

    payload = {
        "productivity": prod_global,
        "exam": exam_global,
        "notes": {
            "causation_disclaimer": (
                "SHAP values quantify how much each input feature shifts the trained model's statistical prediction "
                "relative to the dataset baseline; feature importance does not prove real-world causation."
            ),
            "mental_health_note": (
                "mental_health_score is a self-reported numerical survey score (1-10) in the dataset and must not "
                "be interpreted as a clinical or medical diagnosis."
            ),
        },
    }
    SHAP_RESULTS_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def _explain_single_target(
    artifact: Dict[str, Any],
    df_background: pd.DataFrame,
    df_single_eng: pd.DataFrame,
    raw_student: Dict[str, Any],
    waterfall_path: Path = None,
    title_label: str = "Prediction",
) -> Dict[str, Any]:
    """Compute SHAP contributions for a single student against the training reference distribution."""
    explainer, X_bg_trans, feature_names = _build_explainer_and_matrix(artifact, df_background)
    prep = artifact["pipeline"].named_steps["preprocessor"]
    X_one_trans = pd.DataFrame(
        prep.transform(df_single_eng[artifact["feature_columns"]]),
        columns=feature_names,
    )

    shap_exp = explainer(X_one_trans)
    vals = np.asarray(shap_exp.values[0], dtype=float)
    base_val = float(
        shap_exp.base_values[0] if np.ndim(shap_exp.base_values) > 0 else shap_exp.base_values
    )
    pred_raw = float(artifact["pipeline"].predict(df_single_eng[artifact["feature_columns"]])[0])
    pred_bounded = round(float(np.clip(pred_raw, 0.0, 100.0)), 2)

    contributions = []
    for fname, s_val in zip(feature_names, vals):
        # Retrieve human-readable raw/engineered feature value when exact name matches
        display_val = raw_student.get(fname, df_single_eng.iloc[0].get(fname, float(X_one_trans.iloc[0][fname])))
        if isinstance(display_val, (np.floating, float)):
            display_val = round(float(display_val), 2)
        elif isinstance(display_val, (np.integer, int)):
            display_val = int(display_val)

        direction = "increases" if s_val >= 0 else "decreases"
        contributions.append({
            "feature": fname,
            "feature_value": display_val,
            "shap_value": round(float(s_val), 4),
            "abs_shap": round(abs(float(s_val)), 4),
            "direction": direction,
            "explanation": f"{fname} ({display_val}) {direction} the model prediction by {abs(s_val):.2f} points relative to baseline.",
        })
    contributions.sort(key=lambda c: c["abs_shap"], reverse=True)

    if waterfall_path is not None:
        exp_single = shap.Explanation(
            values=vals,
            base_values=base_val,
            data=X_one_trans.iloc[0].to_numpy(),
            feature_names=feature_names,
        )
        with _PLOT_LOCK:
            plt.figure(figsize=(8.4, 5.2))
            shap.plots.waterfall(exp_single, max_display=10, show=False)
            plt.title(f"Individual SHAP Waterfall: {title_label}", fontweight="bold", pad=10)
            plt.tight_layout()
            plt.savefig(waterfall_path, dpi=130, bbox_inches="tight")
            plt.close("all")

    return {
        "selected_model": artifact["selected_model"],
        "baseline_value": round(base_val, 2),
        "predicted_value": pred_bounded,
        "raw_prediction": round(pred_raw, 4),
        "top_contributors": contributions[:10],
        "all_contributors": contributions,
    }


def explain_student_by_id(student_id: int, save_charts: bool = True) -> Dict[str, Any]:
    """Generate full SHAP explanation for a student ID across both Productivity & Exam models."""
    df_clean = load_cleaned_data()
    row_df = df_clean[df_clean[ID_COL] == student_id]
    if row_df.empty:
        raise ValueError(f"Student ID {student_id} not found.")

    raw_student = row_df.iloc[0].to_dict()
    df_eng_all, _ = apply_feature_engineering(df_clean)
    df_bg = df_eng_all.sample(n=400, random_state=RANDOM_SEED)
    df_single = engineer_single_student(raw_student)

    prod_art = joblib.load(PRODUCTIVITY_MODEL_PATH)
    exam_art = joblib.load(EXAM_MODEL_PATH)

    wf_prod = CHARTS_DIR / f"shap_waterfall_prod_{student_id}.png" if save_charts else None
    wf_exam = CHARTS_DIR / f"shap_waterfall_exam_{student_id}.png" if save_charts else None

    prod_exp = _explain_single_target(
        prod_art, df_bg, df_single, raw_student, wf_prod, f"Productivity Score (Student #{student_id})"
    )
    exam_exp = _explain_single_target(
        exam_art, df_bg, df_single, raw_student, wf_exam, f"Exam Score (Student #{student_id})"
    )

    return {
        "student_id": int(student_id),
        "student_inputs": {
            k: (round(float(v), 2) if isinstance(v, float) else int(v) if isinstance(v, (int, np.integer)) else str(v))
            for k, v in raw_student.items()
        },
        "productivity_explanation": prod_exp,
        "exam_explanation": exam_exp,
        "charts": {
            "productivity_waterfall": f"shap_waterfall_prod_{student_id}.png" if save_charts else None,
            "exam_waterfall": f"shap_waterfall_exam_{student_id}.png" if save_charts else None,
        },
        "disclaimer": (
            "SHAP explanations show how each feature contributes statistically to the model output compared with the "
            "training baseline. They do not imply medical diagnosis or strict real-world causation."
        ),
    }

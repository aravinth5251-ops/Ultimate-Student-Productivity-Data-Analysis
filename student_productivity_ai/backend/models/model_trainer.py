"""Shared regression training, cross-validation, diagnostics plotting, and Joblib persistence."""

import json
from pathlib import Path
from typing import Any, Dict, List, Tuple

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, root_mean_squared_error
from sklearn.model_selection import KFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from xgboost import XGBRegressor

from backend.config import (
    CHARTS_DIR,
    ENGINEERED_TARGET_BIN_COL,
    ID_COL,
    ML_FEATURE_COLS,
    RANDOM_SEED,
    TARGET_EXAM,
    TARGET_PRODUCTIVITY,
)
from backend.preprocessing.data_preprocessing import build_ml_preprocessor
from backend.preprocessing.feature_engineering import engineer_single_student

sns.set_theme(style="whitegrid", context="notebook")


def get_candidate_models() -> Dict[str, Any]:
    """Return candidate regression estimators with fixed random_state=42."""
    return {
        "Linear Regression": LinearRegression(),
        "Decision Tree": DecisionTreeRegressor(max_depth=8, min_samples_leaf=10, random_state=RANDOM_SEED),
        "Random Forest": RandomForestRegressor(
            n_estimators=150, max_depth=12, min_samples_leaf=5, random_state=RANDOM_SEED, n_jobs=1
        ),
        "Gradient Boosting": GradientBoostingRegressor(
            n_estimators=150, max_depth=4, learning_rate=0.06, random_state=RANDOM_SEED
        ),
        "XGBoost": XGBRegressor(
            n_estimators=150,
            max_depth=4,
            learning_rate=0.06,
            subsample=0.9,
            colsample_bytree=0.9,
            random_state=RANDOM_SEED,
            verbosity=0,
            n_jobs=1,
        ),
    }


def extract_feature_importance(pipeline: Pipeline) -> List[Dict[str, Any]]:
    """Extract feature importance from the fitted pipeline (standardized |coef| or tree importance)."""
    prep = pipeline.named_steps["preprocessor"]
    est = pipeline.named_steps["model"]
    feature_names = list(prep.get_feature_names_out())

    if hasattr(est, "feature_importances_"):
        raw_imp = np.asarray(est.feature_importances_, dtype=float)
    elif hasattr(est, "coef_"):
        raw_imp = np.abs(np.asarray(est.coef_, dtype=float).ravel())
    else:
        raw_imp = np.zeros(len(feature_names), dtype=float)

    total = raw_imp.sum() if raw_imp.sum() > 0 else 1.0
    norm_imp = raw_imp / total

    rows = [
        {
            "feature": fname,
            "importance": round(float(imp), 6),
            "normalized_importance": round(float(nimp), 6),
        }
        for fname, imp, nimp in zip(feature_names, raw_imp, norm_imp)
    ]
    rows.sort(key=lambda x: x["importance"], reverse=True)
    return rows


def _save_regression_charts(
    prefix: str,
    target_label: str,
    best_name: str,
    y_test: np.ndarray,
    y_pred: np.ndarray,
    model_results: List[Dict[str, Any]],
    feature_importance: List[Dict[str, Any]],
) -> List[str]:
    """Generate the 5 required diagnostic charts for a regression model."""
    residuals = y_test - y_pred
    chart_files = []

    # 1. Actual vs Predicted
    fig, ax = plt.subplots(figsize=(6.8, 5.0))
    ax.scatter(y_test, y_pred, alpha=0.35, s=18, color="#2563EB", edgecolors="none")
    lims = [min(y_test.min(), y_pred.min()), max(y_test.max(), y_pred.max())]
    ax.plot(lims, lims, "r--", linewidth=2, label="Ideal Fit (y = x)")
    ax.set_title(f"{target_label}: Actual vs. Predicted ({best_name})", fontweight="bold")
    ax.set_xlabel(f"Actual {target_label}")
    ax.set_ylabel(f"Predicted {target_label}")
    ax.legend()
    plt.tight_layout()
    fn1 = f"{prefix}_actual_vs_predicted.png"
    plt.savefig(CHARTS_DIR / fn1, dpi=130)
    plt.close("all")
    chart_files.append(fn1)

    # 2. Residual Distribution
    fig, ax = plt.subplots(figsize=(6.8, 4.6))
    sns.histplot(residuals, kde=True, bins=30, color="#10B981", edgecolor="white", ax=ax)
    ax.axvline(0, color="#EF4444", linestyle="--", linewidth=1.8, label="Zero Residual")
    ax.set_title(f"{target_label}: Residual Distribution ({best_name})", fontweight="bold")
    ax.set_xlabel("Residual (Actual - Predicted)")
    ax.set_ylabel("Count")
    ax.legend()
    plt.tight_layout()
    fn2 = f"{prefix}_residual_distribution.png"
    plt.savefig(CHARTS_DIR / fn2, dpi=130)
    plt.close("all")
    chart_files.append(fn2)

    # 3. Residual vs Predicted
    fig, ax = plt.subplots(figsize=(6.8, 4.6))
    ax.scatter(y_pred, residuals, alpha=0.35, s=18, color="#6366F1", edgecolors="none")
    ax.axhline(0, color="#EF4444", linestyle="--", linewidth=1.8)
    ax.set_title(f"{target_label}: Residuals vs. Predicted ({best_name})", fontweight="bold")
    ax.set_xlabel(f"Predicted {target_label}")
    ax.set_ylabel("Residual (Actual - Predicted)")
    plt.tight_layout()
    fn3 = f"{prefix}_residual_vs_predicted.png"
    plt.savefig(CHARTS_DIR / fn3, dpi=130)
    plt.close("all")
    chart_files.append(fn3)

    # 4. Model Performance Comparison
    comp_df = pd.DataFrame(model_results).sort_values("test_r2", ascending=True)
    fig, ax = plt.subplots(figsize=(7.6, 4.6))
    colors = ["#10B981" if m == best_name else "#3B82F6" for m in comp_df["model"]]
    bars = ax.barh(comp_df["model"], comp_df["test_r2"], color=colors, edgecolor="#1E293B", linewidth=0.5)
    for bar, r2_v, cv_v in zip(bars, comp_df["test_r2"], comp_df["cv_r2_mean"]):
        ax.text(
            bar.get_width() + 0.008,
            bar.get_y() + bar.get_height() / 2,
            f"Test R²={r2_v:.4f} (CV={cv_v:.4f})",
            va="center",
            fontsize=8.5,
            fontweight="bold",
        )
    ax.set_xlim(0, comp_df["test_r2"].max() + 0.48)
    ax.set_title(f"{target_label}: Model Comparison (80:20 Test & 5-Fold CV R²)", fontweight="bold")
    ax.set_xlabel("R² Score")
    plt.tight_layout()
    fn4 = f"{prefix}_model_comparison.png"
    plt.savefig(CHARTS_DIR / fn4, dpi=130)
    plt.close("all")
    chart_files.append(fn4)

    # 5. Feature Importance (Top 12)
    top_imp = pd.DataFrame(feature_importance[:12]).iloc[::-1]
    fig, ax = plt.subplots(figsize=(7.8, 5.0))
    ax.barh(top_imp["feature"], top_imp["normalized_importance"], color="#4F46E5", edgecolor="#1E293B", linewidth=0.5)
    for i, val in enumerate(top_imp["normalized_importance"]):
        ax.text(val + 0.005, i, f"{val*100:.1f}%", va="center", fontsize=8.5, fontweight="bold")
    ax.set_xlim(0, top_imp["normalized_importance"].max() * 1.22)
    ax.set_title(f"{target_label}: Top Feature Importances ({best_name})", fontweight="bold")
    ax.set_xlabel("Normalized Importance Share")
    plt.tight_layout()
    fn5 = f"{prefix}_feature_importance.png"
    plt.savefig(CHARTS_DIR / fn5, dpi=130)
    plt.close("all")
    chart_files.append(fn5)

    return chart_files


def train_and_evaluate_regression(
    df_eng: pd.DataFrame,
    target_col: str,
    target_label: str,
    model_save_path: Path,
    chart_prefix: str,
) -> Dict[str, Any]:
    """
    Train, cross-validate, compare all candidate regressors on 80:20 split (random_state=42),
    select the best model by 5-fold CV R², evaluate on test set, save Joblib bundle, and plot diagnostics.
    """
    # Strict target-leakage assertions
    feature_cols = list(ML_FEATURE_COLS)
    assert ID_COL not in feature_cols
    assert TARGET_PRODUCTIVITY not in feature_cols
    assert TARGET_EXAM not in feature_cols
    assert ENGINEERED_TARGET_BIN_COL not in feature_cols

    X = df_eng[feature_cols].copy()
    y = df_eng[target_col].to_numpy(dtype=float)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=RANDOM_SEED
    )

    cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_SEED)
    candidates = get_candidate_models()

    model_results = []
    fitted_pipelines = {}

    for model_name, estimator in candidates.items():
        pipe = Pipeline([
            ("preprocessor", build_ml_preprocessor()),
            ("model", estimator),
        ])

        cv_scores = cross_validate(
            pipe,
            X_train,
            y_train,
            cv=cv,
            scoring=["r2", "neg_mean_absolute_error", "neg_root_mean_squared_error"],
            n_jobs=1,
        )
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)

        mae = float(mean_absolute_error(y_test, y_pred))
        mse = float(mean_squared_error(y_test, y_pred))
        rmse = float(root_mean_squared_error(y_test, y_pred))
        r2 = float(r2_score(y_test, y_pred))

        model_results.append({
            "model": model_name,
            "cv_r2_mean": round(float(cv_scores["test_r2"].mean()), 4),
            "cv_r2_std": round(float(cv_scores["test_r2"].std()), 4),
            "cv_mae_mean": round(float(-cv_scores["test_neg_mean_absolute_error"].mean()), 4),
            "cv_rmse_mean": round(float(-cv_scores["test_neg_root_mean_squared_error"].mean()), 4),
            "test_mae": round(mae, 4),
            "test_mse": round(mse, 4),
            "test_rmse": round(rmse, 4),
            "test_r2": round(r2, 4),
        })
        fitted_pipelines[model_name] = pipe

    # Select best model by cross-validation R²
    best_row = max(model_results, key=lambda r: r["cv_r2_mean"])
    best_model_name = best_row["model"]
    best_pipeline = fitted_pipelines[best_model_name]

    y_best_pred = best_pipeline.predict(X_test)
    feat_imp = extract_feature_importance(best_pipeline)

    charts = _save_regression_charts(
        prefix=chart_prefix,
        target_label=target_label,
        best_name=best_model_name,
        y_test=y_test,
        y_pred=y_best_pred,
        model_results=model_results,
        feature_importance=feat_imp,
    )

    artifact = {
        "pipeline": best_pipeline,
        "selected_model": best_model_name,
        "target": target_col,
        "feature_columns": feature_cols,
        "metrics": best_row,
        "all_models": model_results,
        "feature_importance": feat_imp,
        "train_size": int(len(X_train)),
        "test_size": int(len(X_test)),
        "random_state": RANDOM_SEED,
        "baseline_mean": round(float(y_train.mean()), 4),
    }
    joblib.dump(artifact, model_save_path)

    return {
        "target": target_col,
        "target_label": target_label,
        "selected_model": best_model_name,
        "best_metrics": best_row,
        "all_models": model_results,
        "feature_importance": feat_imp,
        "train_size": int(len(X_train)),
        "test_size": int(len(X_test)),
        "baseline_mean": round(float(y_train.mean()), 4),
        "charts": charts,
        "model_path": str(model_save_path.name),
    }


def predict_from_artifact(model_path: Path, raw_student: Dict[str, Any]) -> Dict[str, Any]:
    """Run consistent feature engineering + saved Sklearn pipeline prediction for one student."""
    artifact = joblib.load(model_path)
    pipeline = artifact["pipeline"]
    feature_cols = artifact["feature_columns"]

    df_single = engineer_single_student(raw_student)
    X_single = df_single[feature_cols]
    raw_pred = float(pipeline.predict(X_single)[0])
    bounded_pred = float(np.clip(raw_pred, 0.0, 100.0))

    return {
        "predicted_value": round(bounded_pred, 2),
        "raw_model_output": round(raw_pred, 4),
        "selected_model": artifact["selected_model"],
        "evaluation": artifact["metrics"],
        "baseline_mean": artifact["baseline_mean"],
        "disclaimer": "Model-based prediction reflecting learned statistical patterns; not a guaranteed or causal outcome.",
    }

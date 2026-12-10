"""Master training and pipeline artifact builder for Student Productivity AI."""

import json
import os

os.environ.setdefault("LOKY_MAX_CPU_COUNT", "4")

from backend.config import METRICS_JSON
from backend.explainability.shap_analysis import generate_global_shap_analysis
from backend.models.clustering import run_clustering_pipeline
from backend.models.train_exam_score import train_exam_score_model
from backend.models.train_productivity import train_productivity_model
from backend.preprocessing.data_preprocessing import (
    compute_dataset_summary,
    initialize_project_datasets,
    load_cleaned_data,
)
from backend.preprocessing.feature_engineering import build_and_save_engineered_dataset


def run_all_training() -> dict:
    print("1/6 Initializing datasets and verifying schema...")
    init_info = initialize_project_datasets()
    df_clean = load_cleaned_data()

    print("2/6 Running documented feature engineering...")
    df_eng, fe_report = build_and_save_engineered_dataset(df_clean)
    dataset_summary = compute_dataset_summary(df_clean, df_eng)

    print("3/6 Training Model A (Productivity Score)...")
    prod_metrics = train_productivity_model()

    print("4/6 Training Model B (Exam Score)...")
    exam_metrics = train_exam_score_model()

    print("5/6 Running K-Means Student Clustering (Elbow, Silhouette, PCA)...")
    cluster_summary = run_clustering_pipeline(selected_k=3)

    print("6/6 Running Global SHAP Explainability Analysis...")
    shap_summary = generate_global_shap_analysis(sample_size=600)

    metrics_payload = {
        "initialization": init_info,
        "dataset_summary": dataset_summary,
        "feature_engineering": fe_report,
        "productivity_model": prod_metrics,
        "exam_model": exam_metrics,
        "clustering": {
            "selected_k": cluster_summary["selected_k"],
            "selection_rationale": cluster_summary["selection_rationale"],
            "profiles": cluster_summary["profiles"],
        },
        "shap_overview": {
            "productivity_top_5": shap_summary["productivity"]["top_features"][:5],
            "exam_top_5": shap_summary["exam"]["top_features"][:5],
        },
    }
    METRICS_JSON.write_text(json.dumps(metrics_payload, indent=2), encoding="utf-8")
    print("All models, clusters, SHAP analyses, and metrics.json saved successfully!")
    return metrics_payload


if __name__ == "__main__":
    run_all_training()

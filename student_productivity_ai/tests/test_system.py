"""Comprehensive end-to-end integration test suite (Prompt 11)."""

import asyncio
import json
from pathlib import Path

import httpx
import joblib
import pandas as pd
import pytest

from backend.config import (
    CHARTS_DIR,
    CLEANED_CSV,
    CLUSTER_RESULTS_CSV,
    CLUSTER_SUMMARY_JSON,
    ENGINEERED_CSV,
    ENGINEERED_TARGET_BIN_COL,
    EXAM_MODEL_PATH,
    FINAL_CSV,
    FRONTEND_DIR,
    FRONTEND_PAGES_DIR,
    ID_COL,
    METRICS_JSON,
    ML_FEATURE_COLS,
    ORIGINAL_CSV,
    PRODUCTIVITY_MODEL_PATH,
    SHAP_RESULTS_JSON,
    TARGET_EXAM,
    TARGET_PRODUCTIVITY,
)
from backend.explainability.shap_analysis import explain_student_by_id
from backend.main import app
from backend.models.clustering import predict_student_cluster
from backend.models.train_exam_score import predict_exam_score
from backend.models.train_productivity import predict_productivity
from backend.preprocessing.data_preprocessing import load_cleaned_data
from backend.preprocessing.feature_engineering import engineer_single_student
from backend.recommendations.recommendation_engine import generate_recommendations


def api_request(method: str, path: str, **kwargs):
    async def _run():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            return await client.request(method, path, **kwargs)
    return asyncio.run(_run())


def test_1_datasets_loaded_and_valid():
    df_orig = pd.read_csv(ORIGINAL_CSV)
    df_clean = load_cleaned_data()
    df_final = pd.read_csv(FINAL_CSV)
    df_eng = pd.read_csv(ENGINEERED_CSV)

    assert df_orig.shape == (5000, 21)
    assert df_clean.shape == (5000, 21)
    assert df_final.shape == (5000, 23)
    assert df_eng.shape == (5000, 28)
    assert df_clean[ID_COL].is_unique
    assert df_clean.isnull().sum().sum() == 0
    assert df_eng.isnull().sum().sum() == 0


def test_2_feature_engineering_and_zero_guard():
    df_clean = load_cleaned_data()
    row = df_clean.iloc[0].to_dict()
    row["screen_time_hours"] = 0.0  # force zero denominator test
    eng_single = engineer_single_student(row)
    assert pd.notna(eng_single["study_screen_ratio"].iloc[0])
    assert eng_single["total_study_hours"].iloc[0] == round(row["study_hours"] + row["self_study_hours"], 4)


def test_3_no_target_leakage_and_feature_order():
    for path in [PRODUCTIVITY_MODEL_PATH, EXAM_MODEL_PATH]:
        art = joblib.load(path)
        cols = art["feature_columns"]
        assert cols == ML_FEATURE_COLS
        assert ID_COL not in cols
        assert TARGET_PRODUCTIVITY not in cols
        assert TARGET_EXAM not in cols
        assert ENGINEERED_TARGET_BIN_COL not in cols


def test_4_prediction_functions_return_valid_outputs():
    df_clean = load_cleaned_data()
    sample = df_clean.iloc[0].to_dict()
    prod = predict_productivity(sample)
    exam = predict_exam_score(sample)

    assert 0.0 <= prod["predicted_productivity_score"] <= 100.0
    assert 0.0 <= exam["predicted_exam_score"] <= 100.0
    assert prod["evaluation"]["test_r2"] > 0.85
    assert exam["evaluation"]["test_r2"] > 0.70


def test_5_clustering_outputs_and_prediction():
    df_cl = pd.read_csv(CLUSTER_RESULTS_CSV)
    assert len(df_cl) == 5000
    assert set(df_cl["cluster_name"].unique()) == {
        "High Productivity Group",
        "Moderate Productivity Group",
        "Improvement Opportunity Group",
    }
    summary = json.loads(CLUSTER_SUMMARY_JSON.read_text(encoding="utf-8"))
    assert summary["selected_k"] == 3
    assert len(summary["k_evaluation"]) >= 5

    df_clean = load_cleaned_data()
    pred_cl = predict_student_cluster(df_clean.iloc[0].to_dict())
    assert pred_cl["cluster_name"] in set(df_cl["cluster_name"].unique())


def test_6_shap_global_and_individual():
    global_shap = json.loads(SHAP_RESULTS_JSON.read_text(encoding="utf-8"))
    assert len(global_shap["productivity"]["top_features"]) >= 10
    assert len(global_shap["exam"]["top_features"]) >= 10

    indiv = explain_student_by_id(1, save_charts=True)
    assert indiv["student_id"] == 1
    assert len(indiv["productivity_explanation"]["top_contributors"]) == 10
    assert (CHARTS_DIR / indiv["charts"]["productivity_waterfall"]).exists()


def test_7_recommendation_engine():
    df_clean = load_cleaned_data()
    recs = generate_recommendations(df_clean.iloc[3].to_dict())
    assert len(recs) >= 1
    for r in recs:
        assert set(r.keys()) == {"category", "reason", "recommendation", "priority"}
        assert r["priority"] in {"High", "Medium", "Low"}


def test_8_fastapi_endpoints_and_what_if():
    assert api_request("GET", "/api/dashboard").status_code == 200
    assert api_request("GET", "/api/dataset-summary").status_code == 200
    assert api_request("GET", "/api/students?limit=10").status_code == 200
    assert api_request("GET", "/api/student/1").status_code == 200
    assert api_request("GET", "/api/clusters").status_code == 200
    assert api_request("GET", "/api/shap-global").status_code == 200
    assert api_request("GET", "/api/shap/1").status_code == 200
    assert api_request("GET", "/api/recommendations/1").status_code == 200

    # Predict endpoints
    row = load_cleaned_data().iloc[0].to_dict()
    payload = {k: row[k] for k in row if k not in ["student_id", "productivity_score", "exam_score"]}
    p_res = api_request("POST", "/api/predict/productivity", json=payload)
    e_res = api_request("POST", "/api/predict/exam", json=payload)
    assert p_res.status_code == 200 and "predicted_productivity_score" in p_res.json()
    assert e_res.status_code == 200 and "predicted_exam_score" in e_res.json()

    # What-If endpoint (including out-of-range warning trigger)
    wi_res = api_request(
        "POST",
        "/api/what-if",
        json={"student_id": 1, "overrides": {"study_hours": 15.0, "sleep_hours": 8.0}},
    )
    assert wi_res.status_code == 200
    wi_data = wi_res.json()
    assert len(wi_data["out_of_range_warnings"]) >= 1
    assert wi_data["original_features"]["sleep_hours"] != wi_data["hypothetical_features"]["sleep_hours"]


def test_9_pdf_report_download():
    res = api_request("POST", "/api/report/1")
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content[:4] == b"%PDF"
    assert len(res.content) > 10000


def test_10_invalid_inputs_handled_gracefully():
    assert api_request("GET", "/api/student/99999").status_code == 404
    assert api_request("GET", "/api/shap/99999").status_code == 404
    assert api_request("GET", "/api/recommendations/0").status_code == 404
    assert api_request("POST", "/api/report/99999").status_code == 404
    assert api_request("POST", "/api/what-if", json={"overrides": {"study_hours": 5.0}}).status_code == 422
    assert api_request("POST", "/api/predict/productivity", json={"age": -5}).status_code == 422


def test_11_frontend_pages_and_charts_integrity():
    assert api_request("GET", "/").status_code == 200
    assert api_request("GET", "/style.css").status_code == 200
    assert api_request("GET", "/script.js").status_code == 200
    assert api_request("GET", "/assets/chart.umd.min.js").status_code == 200

    for html_file in FRONTEND_PAGES_DIR.glob("*.html"):
        res = api_request("GET", f"/pages/{html_file.name}")
        assert res.status_code == 200, f"Failed page: {html_file.name}"

    expected_charts = [
        "prod_actual_vs_predicted.png",
        "prod_residual_distribution.png",
        "prod_residual_vs_predicted.png",
        "prod_model_comparison.png",
        "prod_feature_importance.png",
        "exam_actual_vs_predicted.png",
        "exam_residual_distribution.png",
        "exam_residual_vs_predicted.png",
        "exam_model_comparison.png",
        "exam_feature_importance.png",
        "clustering_elbow_silhouette.png",
        "clustering_pca_2d.png",
        "clustering_distribution.png",
        "shap_prod_beeswarm.png",
        "shap_prod_bar.png",
        "shap_exam_beeswarm.png",
        "shap_exam_bar.png",
    ]
    for fn in expected_charts:
        p = CHARTS_DIR / fn
        assert p.exists() and p.stat().st_size > 10000, f"Missing or invalid chart: {fn}"

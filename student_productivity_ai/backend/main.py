"""FastAPI backend serving ML predictions, clustering, SHAP explainability, recommendations, What-If, PDF reports, and frontend."""

import json
import os
from functools import lru_cache
from typing import Any, Dict, List, Literal, Optional

os.environ.setdefault("LOKY_MAX_CPU_COUNT", "4")

import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.config import (
    CLUSTER_RESULTS_CSV,
    CLUSTER_SUMMARY_JSON,
    ENGINEERED_CSV,
    EXAM_MODEL_PATH,
    FRONTEND_ASSETS_DIR,
    FRONTEND_DIR,
    FRONTEND_PAGES_DIR,
    ID_COL,
    METRICS_JSON,
    PRODUCTIVITY_MODEL_PATH,
    SHAP_RESULTS_JSON,
)
from backend.explainability.shap_analysis import explain_student_by_id
from backend.models.clustering import predict_student_cluster
from backend.models.train_exam_score import predict_exam_score
from backend.models.train_productivity import predict_productivity
from backend.preprocessing.data_preprocessing import load_cleaned_data
from backend.recommendations.recommendation_engine import generate_recommendations
from backend.reports.pdf_generator import generate_student_pdf_report

app = FastAPI(
    title="Student Productivity AI System API",
    description=(
        "REST API for Student Productivity Data Analytics, Regression Prediction (Productivity & Exam Scores), "
        "K-Means Student Clustering, SHAP Explainable AI, Smart Recommendations, What-If Simulation, and Automated PDF Reports."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# ==============================================================================
# Pydantic Request Schemas
# ==============================================================================
class StudentFeaturesInput(BaseModel):
    age: int = Field(..., ge=10, le=60, description="Student age in years")
    gender: Literal["Male", "Female", "Other"]
    academic_level: Literal["High School", "Undergraduate", "Postgraduate"]
    study_hours: float = Field(..., ge=0.0, le=24.0)
    self_study_hours: float = Field(..., ge=0.0, le=24.0)
    online_classes_hours: float = Field(..., ge=0.0, le=24.0)
    social_media_hours: float = Field(..., ge=0.0, le=24.0)
    gaming_hours: float = Field(..., ge=0.0, le=24.0)
    sleep_hours: float = Field(..., ge=0.0, le=24.0)
    screen_time_hours: float = Field(..., ge=0.0, le=24.0)
    exercise_minutes: int = Field(..., ge=0, le=600)
    caffeine_intake_mg: int = Field(..., ge=0, le=2000)
    part_time_job: int = Field(..., ge=0, le=1)
    upcoming_deadline: int = Field(..., ge=0, le=1)
    internet_quality: Literal["Poor", "Average", "Good"]
    mental_health_score: int = Field(..., ge=1, le=10)
    focus_index: float = Field(..., ge=0.0, le=100.0)
    burnout_level: float = Field(..., ge=0.0, le=100.0)


class WhatIfOverrides(BaseModel):
    study_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    self_study_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    sleep_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    social_media_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    gaming_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    screen_time_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    exercise_minutes: Optional[int] = Field(None, ge=0, le=600)
    caffeine_intake_mg: Optional[int] = Field(None, ge=0, le=2000)
    focus_index: Optional[float] = Field(None, ge=0.0, le=100.0)


class WhatIfRequest(BaseModel):
    student_id: Optional[int] = Field(None, ge=1)
    baseline_features: Optional[StudentFeaturesInput] = None
    overrides: WhatIfOverrides


# ==============================================================================
# Cached Artifact Loaders (Fail cleanly if missing, never fabricate data)
# ==============================================================================
def _load_json_artifact(path, label: str) -> Dict[str, Any]:
    if not path.exists():
        raise HTTPException(
            status_code=503,
            detail=f"Required analysis artifact '{label}' is unavailable. Run training pipeline first.",
        )
    return json.loads(path.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def _get_students_df() -> pd.DataFrame:
    return load_cleaned_data()


@lru_cache(maxsize=1)
def _get_engineered_df() -> pd.DataFrame:
    if not ENGINEERED_CSV.exists():
        raise HTTPException(status_code=503, detail="Engineered dataset unavailable.")
    return pd.read_csv(ENGINEERED_CSV)


@lru_cache(maxsize=1)
def _get_clusters_df() -> pd.DataFrame:
    if not CLUSTER_RESULTS_CSV.exists():
        raise HTTPException(status_code=503, detail="Clustering results unavailable.")
    return pd.read_csv(CLUSTER_RESULTS_CSV)


def _get_student_row(student_id: int) -> Dict[str, Any]:
    df = _get_students_df()
    match = df[df[ID_COL] == student_id]
    if match.empty:
        raise HTTPException(status_code=404, detail=f"Student ID {student_id} not found (valid range: 1 to {len(df)}).")
    row = match.iloc[0].to_dict()
    return {
        k: (round(float(v), 4) if isinstance(v, float) else int(v) if hasattr(v, "item") and isinstance(v.item(), int) else v)
        for k, v in row.items()
    }


def _check_feature_ranges(features: Dict[str, Any]) -> List[str]:
    """Warn whenever an input value falls outside the training dataset's observed [min, max] range."""
    metrics = _load_json_artifact(METRICS_JSON, "metrics.json")
    ranges = metrics["dataset_summary"]["feature_ranges"]
    warnings = []
    for col, bounds in ranges.items():
        if col in features and col not in ["productivity_score", "exam_score"]:
            val = float(features[col])
            if val < bounds["min"] or val > bounds["max"]:
                warnings.append(
                    f"{col} ({val:.2f}) is outside the observed training range [{bounds['min']}, {bounds['max']}]; extrapolation may reduce accuracy."
                )
    return warnings


def _ensure_models_exist():
    if not PRODUCTIVITY_MODEL_PATH.exists() or not EXAM_MODEL_PATH.exists():
        raise HTTPException(status_code=503, detail="Trained ML model files are missing.")


# ==============================================================================
# API Endpoints (Prompt 9)
# ==============================================================================
@app.get("/api/dashboard")
def get_dashboard():
    metrics = _load_json_artifact(METRICS_JSON, "metrics.json")
    clusters = _load_json_artifact(CLUSTER_SUMMARY_JSON, "cluster_summary.json")
    shap_data = _load_json_artifact(SHAP_RESULTS_JSON, "shap_results.json")

    ds = metrics["dataset_summary"]
    stats_map = {row["column"]: row for row in ds["feature_stats"]}

    kpis = {
        "total_students": ds["total_students"],
        "total_columns": ds["raw_columns"],
        "engineered_columns": ds["engineered_columns"],
        "avg_productivity": round(stats_map["productivity_score"]["mean"], 2),
        "avg_exam_score": round(stats_map["exam_score"]["mean"], 2),
        "avg_study_hours": round(stats_map["study_hours"]["mean"], 2),
        "avg_sleep_hours": round(stats_map["sleep_hours"]["mean"], 2),
        "avg_focus_index": round(stats_map["focus_index"]["mean"], 2),
        "avg_burnout_level": round(stats_map["burnout_level"]["mean"], 2),
        "duplicates": ds["duplicates"],
        "missing_values": ds["missing_values"],
    }

    return {
        "kpis": kpis,
        "cluster_profiles": clusters["profiles"],
        "productivity_model": metrics["productivity_model"],
        "exam_model": metrics["exam_model"],
        "categorical_summary": ds["categorical_summary"],
        "shap_overview": {
            "productivity_top_5": shap_data["productivity"]["top_features"][:5],
            "exam_top_5": shap_data["exam"]["top_features"][:5],
        },
        "charts": {
            "prod_comparison": "/assets/charts/prod_model_comparison.png",
            "exam_comparison": "/assets/charts/exam_model_comparison.png",
            "cluster_distribution": "/assets/charts/clustering_distribution.png",
            "cluster_pca": "/assets/charts/clustering_pca_2d.png",
        },
    }


@app.get("/api/dataset-summary")
def get_dataset_summary():
    metrics = _load_json_artifact(METRICS_JSON, "metrics.json")
    return {
        "initialization": metrics["initialization"],
        "dataset_summary": metrics["dataset_summary"],
        "feature_engineering": metrics["feature_engineering"],
    }


@app.get("/api/students")
def list_students(
    search: Optional[str] = Query(None, description="Search by student_id or academic_level"),
    academic_level: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
):
    df = _get_students_df()
    cl_df = _get_clusters_df()[[ID_COL, "cluster_name"]]
    merged = df.merge(cl_df, on=ID_COL, how="left")

    if academic_level:
        merged = merged[merged["academic_level"] == academic_level]
    if search:
        q = search.strip().lower()
        merged = merged[
            merged[ID_COL].astype(str).str.contains(q, regex=False)
            | merged["academic_level"].str.lower().str.contains(q, regex=False)
            | merged["gender"].str.lower().str.contains(q, regex=False)
            | merged["cluster_name"].fillna("").str.lower().str.contains(q, regex=False)
        ]

    total = int(len(merged))
    page = merged.iloc[offset : offset + limit]
    cols = [
        "student_id",
        "age",
        "gender",
        "academic_level",
        "study_hours",
        "self_study_hours",
        "sleep_hours",
        "focus_index",
        "burnout_level",
        "productivity_score",
        "exam_score",
        "cluster_name",
    ]
    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "students": page[cols].round(2).to_dict(orient="records"),
    }


@app.get("/api/student/{student_id}")
def get_student_detail(student_id: int):
    _ensure_models_exist()
    raw = _get_student_row(student_id)
    eng_df = _get_engineered_df()
    eng_row = eng_df[eng_df[ID_COL] == student_id].iloc[0].to_dict()

    prod_pred = predict_productivity(raw)
    exam_pred = predict_exam_score(raw)

    cl_df = _get_clusters_df()
    cl_match = cl_df[cl_df[ID_COL] == student_id].iloc[0]
    cluster_info = {
        "cluster_id": int(cl_match["cluster_id"]),
        "cluster_name": str(cl_match["cluster_name"]),
        "pca_1": round(float(cl_match["pca_1"]), 4),
        "pca_2": round(float(cl_match["pca_2"]), 4),
    }

    recs = generate_recommendations(raw)

    return {
        "student_id": student_id,
        "student_data": raw,
        "engineered_features": {
            "total_study_hours": round(float(eng_row["total_study_hours"]), 2),
            "digital_distraction_hours": round(float(eng_row["digital_distraction_hours"]), 2),
            "study_screen_ratio": round(float(eng_row["study_screen_ratio"]), 2),
            "study_time_percentage": round(float(eng_row["study_time_percentage"]), 2),
            "sleep_category": str(eng_row["sleep_category"]),
            "exercise_category": str(eng_row["exercise_category"]),
            "productivity_category": str(eng_row["productivity_category"]),
        },
        "predictions": {
            "productivity": prod_pred,
            "exam": exam_pred,
        },
        "cluster": cluster_info,
        "recommendations": recs,
    }


@app.post("/api/predict/productivity")
def api_predict_productivity(payload: StudentFeaturesInput):
    _ensure_models_exist()
    features = payload.model_dump()
    warnings = _check_feature_ranges(features)
    result = predict_productivity(features)
    result["range_warnings"] = warnings
    return result


@app.post("/api/predict/exam")
def api_predict_exam(payload: StudentFeaturesInput):
    _ensure_models_exist()
    features = payload.model_dump()
    warnings = _check_feature_ranges(features)
    result = predict_exam_score(features)
    result["range_warnings"] = warnings
    return result


@app.get("/api/clusters")
def get_clusters(sample_points: int = Query(900, ge=100, le=5000)):
    summary = _load_json_artifact(CLUSTER_SUMMARY_JSON, "cluster_summary.json")
    cl_df = _get_clusters_df()
    # Deterministic sample for fast interactive browser scatter chart rendering
    if sample_points < len(cl_df):
        sampled = cl_df.sample(n=sample_points, random_state=42)
    else:
        sampled = cl_df

    points = sampled[
        ["student_id", "cluster_id", "cluster_name", "pca_1", "pca_2", "study_hours", "focus_index", "productivity_score", "exam_score"]
    ].round(3).to_dict(orient="records")

    return {
        "summary": summary,
        "total_students": int(len(cl_df)),
        "scatter_sample_size": int(len(points)),
        "points": points,
    }


@app.get("/api/shap-global")
def get_global_shap():
    return _load_json_artifact(SHAP_RESULTS_JSON, "shap_results.json")


@app.get("/api/shap/{student_id}")
def get_student_shap(student_id: int):
    _ensure_models_exist()
    _get_student_row(student_id)  # validates 404 early
    global_shap = _load_json_artifact(SHAP_RESULTS_JSON, "shap_results.json")
    student_exp = explain_student_by_id(student_id, save_charts=True)
    return {
        "global_shap": global_shap,
        "individual_shap": student_exp,
    }


@app.get("/api/recommendations/{student_id}")
def get_student_recommendations(student_id: int):
    raw = _get_student_row(student_id)
    recs = generate_recommendations(raw)
    cl_df = _get_clusters_df()
    cl_row = cl_df[cl_df[ID_COL] == student_id].iloc[0]
    return {
        "student_id": student_id,
        "academic_level": raw["academic_level"],
        "cluster_name": str(cl_row["cluster_name"]),
        "metrics": {
            "study_hours": raw["study_hours"],
            "self_study_hours": raw["self_study_hours"],
            "sleep_hours": raw["sleep_hours"],
            "social_media_hours": raw["social_media_hours"],
            "gaming_hours": raw["gaming_hours"],
            "screen_time_hours": raw["screen_time_hours"],
            "exercise_minutes": raw["exercise_minutes"],
            "focus_index": raw["focus_index"],
            "burnout_level": raw["burnout_level"],
            "productivity_score": raw["productivity_score"],
            "upcoming_deadline": raw["upcoming_deadline"],
        },
        "recommendations": recs,
    }


@app.post("/api/what-if")
def run_what_if_simulation(req: WhatIfRequest):
    _ensure_models_exist()
    if req.student_id is not None:
        base_features = _get_student_row(req.student_id)
    elif req.baseline_features is not None:
        base_features = req.baseline_features.model_dump()
    else:
        raise HTTPException(
            status_code=422,
            detail="Provide either 'student_id' or 'baseline_features' for What-If simulation.",
        )

    hypothetical = dict(base_features)
    changed = {}
    override_dict = req.overrides.model_dump(exclude_none=True)
    for k, new_val in override_dict.items():
        if k in hypothetical and float(hypothetical[k]) != float(new_val):
            changed[k] = {"from": hypothetical[k], "to": new_val}
        hypothetical[k] = new_val

    range_warnings = _check_feature_ranges(hypothetical)

    orig_prod = predict_productivity(base_features)
    new_prod = predict_productivity(hypothetical)

    orig_exam = predict_exam_score(base_features)
    new_exam = predict_exam_score(hypothetical)

    prod_diff = round(new_prod["predicted_productivity_score"] - orig_prod["predicted_productivity_score"], 2)
    exam_diff = round(new_exam["predicted_exam_score"] - orig_exam["predicted_exam_score"], 2)

    return {
        "student_id": req.student_id,
        "original_features": base_features,
        "hypothetical_features": hypothetical,
        "changed_features": changed,
        "original_productivity": orig_prod["predicted_productivity_score"],
        "hypothetical_productivity": new_prod["predicted_productivity_score"],
        "productivity_difference": prod_diff,
        "original_exam": orig_exam["predicted_exam_score"],
        "hypothetical_exam": new_exam["predicted_exam_score"],
        "exam_difference": exam_diff,
        "selected_productivity_model": orig_prod["selected_model"],
        "selected_exam_model": orig_exam["selected_model"],
        "out_of_range_warnings": range_warnings,
        "disclaimer": (
            "Changing an input produces a model-based hypothetical estimate based on learned associations. "
            "It is not proof of causation or a guarantee of academic score changes."
        ),
    }


@app.post("/api/report/{student_id}")
def generate_and_download_pdf_report(student_id: int):
    _ensure_models_exist()
    raw = _get_student_row(student_id)
    prod_pred = predict_productivity(raw)
    exam_pred = predict_exam_score(raw)

    # Use saved cluster assignment (or predict via clustering artifact)
    cluster_info = predict_student_cluster(raw)
    shap_info = explain_student_by_id(student_id, save_charts=True)
    recs = generate_recommendations(raw)

    pdf_path = generate_student_pdf_report(
        student_id=student_id,
        student_data=raw,
        productivity_pred=prod_pred,
        exam_pred=exam_pred,
        cluster_info=cluster_info,
        shap_info=shap_info,
        recommendations=recs,
    )
    return FileResponse(
        path=str(pdf_path),
        media_type="application/pdf",
        filename=f"student_{student_id}_productivity_report.pdf",
    )


# ==============================================================================
# Safe Static Frontend Mounting (no unrestricted arbitrary filesystem exposure)
# ==============================================================================
if FRONTEND_ASSETS_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_ASSETS_DIR)), name="assets")
if FRONTEND_PAGES_DIR.exists():
    app.mount("/pages", StaticFiles(directory=str(FRONTEND_PAGES_DIR)), name="pages")


@app.get("/")
def serve_home():
    return FileResponse(str(FRONTEND_DIR / "index.html"))


@app.get("/style.css")
def serve_css():
    return FileResponse(str(FRONTEND_DIR / "style.css"), media_type="text/css")


@app.get("/script.js")
def serve_js():
    return FileResponse(str(FRONTEND_DIR / "script.js"), media_type="application/javascript")


@app.exception_handler(Exception)
def safe_exception_handler(request, exc):
    if isinstance(exc, HTTPException):
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred while processing the request."},
    )

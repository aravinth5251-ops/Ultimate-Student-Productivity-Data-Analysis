"""FastAPI backend for Student Productivity Analytics dynamic CSV processing application."""

import io
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd
from fastapi import FastAPI, File, Header, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from backend.analytics_engine import (
    DatasetSession,
    WORKSPACE_SAMPLE_CSV,
    apply_categorical_encoding,
    apply_dtype_change,
    apply_missing_handling,
    apply_outlier_handling,
    apply_remove_duplicates,
    apply_standardization,
    apply_transformation,
    build_overview_payload,
    build_visualization_data,
    compute_cleaning_audit,
    compute_dynamic_insights,
    compute_statistics,
    df_to_records,
    generate_analytics_report_csv,
)

app = FastAPI(
    title="Student Productivity Analytics API",
    description="Dynamic CSV upload, cleaning, statistics, standardization, transformation, categorical encoding, visualization, and insight generation.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session store keyed by X-Session-Id header
SESSIONS: Dict[str, DatasetSession] = {}


def _get_session(session_id: str) -> DatasetSession:
    if session_id not in SESSIONS:
        raise HTTPException(status_code=404, detail="No dataset loaded for this session. Upload a CSV or load the sample dataset.")
    return SESSIONS[session_id]


def _parse_uploaded_csv(raw_bytes: bytes, filename: str) -> pd.DataFrame:
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")
    try:
        df = pd.read_csv(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid CSV format in '{filename}': {exc}")
    if df.empty or df.shape[1] == 0:
        raise HTTPException(status_code=400, detail="Uploaded CSV contains no rows or columns.")
    # Restore unnamed first index column if accidentally blanked in Excel
    if str(df.columns[0]).startswith("Unnamed") and df.iloc[:, 0].is_unique:
        df = df.rename(columns={df.columns[0]: "student_id"})
    return df


# ==============================================================================
# Request Schemas
# ==============================================================================
class SelectColumnsReq(BaseModel):
    columns: List[str]


class MissingReq(BaseModel):
    strategy: str
    columns: Optional[List[str]] = None
    custom_value: Optional[str] = None


class DtypeReq(BaseModel):
    column: str
    target_dtype: str


class OutlierReq(BaseModel):
    action: str
    columns: Optional[List[str]] = None


class StandardizeReq(BaseModel):
    method: str
    columns: List[str]


class TransformReq(BaseModel):
    operation: str
    columns: Optional[List[str]] = None
    bins: Optional[int] = 3
    new_column_name: Optional[str] = None
    col_a: Optional[str] = None
    col_b: Optional[str] = None
    math_op: Optional[str] = "add"


class EncodeReq(BaseModel):
    method: str
    columns: List[str]
    ordinal_orders: Optional[Dict[str, List[str]]] = None


class VisualizeReq(BaseModel):
    chart_type: str
    x_col: Optional[str] = None
    y_col: Optional[str] = None
    bins: int = 12


# ==============================================================================
# Dataset Upload, Sample, Selection, Preview & Reset
# ==============================================================================
@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/dataset/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    x_session_id: str = Header(default="default"),
):
    fname = file.filename or "uploaded.csv"
    if not fname.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw = await file.read()
    df = _parse_uploaded_csv(raw, fname)
    session = DatasetSession(
        filename=fname,
        original_df=df.copy(),
        current_df=df.copy(),
        selected_columns=list(df.columns),
    )
    session.log_step("Upload CSV", f"Loaded '{fname}'", df.shape, df.shape)
    SESSIONS[x_session_id] = session
    return {"has_dataset": True, **build_overview_payload(session)}


@app.post("/api/dataset/sample")
def load_sample_dataset(x_session_id: str = Header(default="default")):
    if not WORKSPACE_SAMPLE_CSV.exists():
        raise HTTPException(status_code=404, detail="Sample dataset file not found on server.")
    df = pd.read_csv(WORKSPACE_SAMPLE_CSV)
    session = DatasetSession(
        filename=WORKSPACE_SAMPLE_CSV.name,
        original_df=df.copy(),
        current_df=df.copy(),
        selected_columns=list(df.columns),
    )
    session.log_step("Load Sample", f"Loaded '{WORKSPACE_SAMPLE_CSV.name}'", df.shape, df.shape)
    SESSIONS[x_session_id] = session
    return {"has_dataset": True, **build_overview_payload(session)}


@app.post("/api/dataset/reset")
def reset_dataset(x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    orig = session.original_df.copy()
    before_shape = session.current_df.shape
    session.current_df = orig
    session.selected_columns = list(orig.columns)
    session.cleaned_df = None
    session.standardized_df = None
    session.transformed_df = None
    session.encoded_df = None
    session.history = []
    session.log_step("Reset Dataset", "Restored original uploaded dataset", before_shape, orig.shape)
    return {"has_dataset": True, **build_overview_payload(session)}


@app.post("/api/dataset/select-columns")
def select_columns(req: SelectColumnsReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    valid = [c for c in req.columns if c in session.current_df.columns]
    if not valid:
        raise HTTPException(status_code=400, detail="Select at least one valid column.")
    session.selected_columns = valid
    return {"has_dataset": True, **build_overview_payload(session)}


@app.get("/api/overview")
def get_overview(x_session_id: str = Header(default="default")):
    if x_session_id not in SESSIONS:
        return {"has_dataset": False}
    return {"has_dataset": True, **build_overview_payload(SESSIONS[x_session_id])}


@app.get("/api/dataset/rows")
def get_paginated_rows(
    dataset: str = Query("current"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=5, le=200),
    search: str = Query(""),
    x_session_id: str = Header(default="default"),
):
    session = _get_session(x_session_id)
    df = session.original_df if dataset == "original" else session.get_active_df()

    if search.strip():
        q = search.strip().lower()
        mask = df.astype(str).apply(lambda col: col.str.lower().str.contains(q, regex=False)).any(axis=1)
        df = df[mask]

    total = int(len(df))
    start = (page - 1) * page_size
    end = start + page_size
    page_df = df.iloc[start:end]
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
        "columns": list(df.columns),
        "rows": df_to_records(page_df),
    }


# ==============================================================================
# Data Cleaning Endpoints (Section 6)
# ==============================================================================
@app.get("/api/clean/audit")
def get_cleaning_audit(x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    return compute_cleaning_audit(session)


@app.post("/api/clean/duplicates")
def clean_duplicates(x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    res = apply_remove_duplicates(session)
    return {**res, "audit": compute_cleaning_audit(session), "overview": build_overview_payload(session)}


@app.post("/api/clean/missing")
def clean_missing(req: MissingReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    try:
        res = apply_missing_handling(session, req.strategy, req.columns, req.custom_value)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {**res, "audit": compute_cleaning_audit(session), "overview": build_overview_payload(session)}


@app.post("/api/clean/dtype")
def clean_dtype(req: DtypeReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    try:
        res = apply_dtype_change(session, req.column, req.target_dtype)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {**res, "audit": compute_cleaning_audit(session), "overview": build_overview_payload(session)}


@app.post("/api/clean/outliers")
def clean_outliers(req: OutlierReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    try:
        res = apply_outlier_handling(session, req.action, req.columns)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {**res, "audit": compute_cleaning_audit(session), "overview": build_overview_payload(session)}


# ==============================================================================
# Statistics, Standardization, Transformation, Categorical, Visualization, Insights
# ==============================================================================
@app.get("/api/statistics")
def get_statistics(x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    return compute_statistics(session.get_active_df())


@app.post("/api/standardize")
def run_standardization(req: StandardizeReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    try:
        res = apply_standardization(session, req.method, req.columns)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {**res, "overview": build_overview_payload(session)}


@app.post("/api/transform")
def run_transformation(req: TransformReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    try:
        res = apply_transformation(session, req.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {**res, "overview": build_overview_payload(session)}


@app.post("/api/encode")
def run_encoding(req: EncodeReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    try:
        res = apply_categorical_encoding(session, req.method, req.columns, req.ordinal_orders)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {**res, "overview": build_overview_payload(session)}


@app.post("/api/visualize")
def run_visualization(req: VisualizeReq, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    try:
        return build_visualization_data(session, req.chart_type, req.x_col, req.y_col, req.bins)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.get("/api/insights")
def get_insights(x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    return compute_dynamic_insights(session)


# ==============================================================================
# CSV Export & Download Endpoints (Section 14)
# ==============================================================================
@app.get("/api/download/{stage}")
def download_dataset_stage(stage: str, x_session_id: str = Header(default="default")):
    session = _get_session(x_session_id)
    stage_map = {
        "original": (session.original_df, "student_productivity_original.csv"),
        "cleaned": (session.cleaned_df if session.cleaned_df is not None else session.current_df, "student_productivity_cleaned.csv"),
        "standardized": (session.standardized_df if session.standardized_df is not None else session.current_df, "student_productivity_standardized.csv"),
        "transformed": (session.transformed_df if session.transformed_df is not None else session.current_df, "student_productivity_transformed.csv"),
        "encoded": (session.encoded_df if session.encoded_df is not None else session.current_df, "student_productivity_encoded.csv"),
        "final": (session.get_active_df(), "student_productivity_final_processed.csv"),
    }

    if stage == "report":
        csv_text = generate_analytics_report_csv(session)
        return StreamingResponse(
            iter([csv_text]),
            media_type="text/csv",
            headers={"Content-Disposition": 'attachment; filename="student_productivity_analytics_report.csv"'},
        )

    if stage not in stage_map:
        raise HTTPException(status_code=400, detail=f"Unknown download stage '{stage}'.")

    df, fname = stage_map[stage]
    csv_buf = io.StringIO()
    df.to_csv(csv_buf, index=False)
    return StreamingResponse(
        iter([csv_buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{fname}"'},
    )


# Serve built React frontend at root when frontend/dist exists (after all /api routes)
FRONTEND_DIST_DIR = Path(__file__).resolve().parents[1] / "frontend" / "dist"
if FRONTEND_DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST_DIR), html=True), name="frontend")

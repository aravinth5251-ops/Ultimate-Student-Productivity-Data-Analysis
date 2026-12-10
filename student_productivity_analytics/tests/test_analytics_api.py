"""End-to-end integration tests for Student Productivity Analytics dynamic CSV API."""

import asyncio
import io

import httpx
import pandas as pd

from backend.main import app


def api_call(method: str, path: str, session_id: str = "pytest_sess", **kwargs):
    headers = dict(kwargs.pop("headers", {}))
    headers["X-Session-Id"] = session_id

    async def _run():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            return await client.request(method, path, headers=headers, **kwargs)

    return asyncio.run(_run())


def test_1_sample_dataset_load_and_overview():
    res = api_call("POST", "/api/dataset/sample")
    assert res.status_code == 200
    data = res.json()
    assert data["has_dataset"] is True
    assert data["summary_cards"]["total_records"] == 5000
    assert data["summary_cards"]["total_columns"] == 21
    assert len(data["first_10"]) == 10
    assert len(data["last_5"]) == 5


def test_2_custom_csv_upload_cleaning_scaling_encoding():
    # Custom CSV with duplicates, missing values, outlier, ID column, and categorical columns
    csv_text = (
        "student_id,study_hours,sleep_hours,gender,internet_quality\n"
        "1,4.0,7.0,Male,Good\n"
        "1,4.0,7.0,Male,Good\n"
        "2,5.0,8.0,Female,Average\n"
        "3,,6.5,,Poor\n"
        "4,3.5,7.5,Other,Good\n"
        "5,25.0,7.0,Female,Poor\n"
    )
    res = api_call(
        "POST",
        "/api/dataset/upload",
        session_id="custom_sess",
        files={"file": ("messy.csv", csv_text.encode("utf-8"), "text/csv")},
    )
    assert res.status_code == 200
    ov = res.json()
    assert ov["summary_cards"]["duplicate_records"] == 1
    assert ov["summary_cards"]["missing_values"] == 2

    # Remove duplicates
    dup_res = api_call("POST", "/api/clean/duplicates", session_id="custom_sess")
    assert dup_res.status_code == 200
    assert dup_res.json()["records_removed"] == 1

    # Fill missing numerical with median & categorical with mode
    m1 = api_call("POST", "/api/clean/missing", session_id="custom_sess", json={"strategy": "fill_median"})
    assert m1.status_code == 200
    m2 = api_call("POST", "/api/clean/missing", session_id="custom_sess", json={"strategy": "fill_mode"})
    assert m2.status_code == 200
    assert m2.json()["missing_after"] == 0

    # Remove outlier (study_hours = 25.0)
    out_res = api_call("POST", "/api/clean/outliers", session_id="custom_sess", json={"action": "remove", "columns": ["study_hours"]})
    assert out_res.status_code == 200
    assert out_res.json()["rows_removed"] >= 1

    # Standardize numerical columns (ensure student_id is NOT scaled)
    std_res = api_call(
        "POST",
        "/api/standardize",
        session_id="custom_sess",
        json={"method": "standard", "columns": ["student_id", "study_hours", "sleep_hours"]},
    )
    assert std_res.status_code == 200
    assert "student_id" not in std_res.json()["columns_scaled"]
    assert "study_hours" in std_res.json()["columns_scaled"]

    # Transformation: feature creation + binning
    tf1 = api_call(
        "POST",
        "/api/transform",
        session_id="custom_sess",
        json={"operation": "feature_creation", "col_a": "study_hours", "col_b": "sleep_hours", "math_op": "add", "new_column_name": "combined_hrs"},
    )
    assert tf1.status_code == 200
    assert "combined_hrs" in tf1.json()["all_columns"]

    # Categorical One-Hot Encoding
    enc_res = api_call(
        "POST",
        "/api/encode",
        session_id="custom_sess",
        json={"method": "onehot", "columns": ["gender"]},
    )
    assert enc_res.status_code == 200
    assert enc_res.json()["after_shape"][1] > enc_res.json()["before_shape"][1]

    # Insights gracefully skip missing columns (e.g., gaming_hours absent in messy.csv)
    ins_res = api_call("GET", "/api/insights", session_id="custom_sess")
    assert ins_res.status_code == 200
    cols_highlighted = [m["column"] for m in ins_res.json()["metric_highlights"]]
    assert "gaming_hours" not in cols_highlighted

    # Download stages & Reset
    for stage in ["original", "cleaned", "standardized", "transformed", "encoded", "final", "report"]:
        dl = api_call("GET", f"/api/download/{stage}", session_id="custom_sess")
        assert dl.status_code == 200
        assert len(dl.content) > 20

    rst = api_call("POST", "/api/dataset/reset", session_id="custom_sess")
    assert rst.status_code == 200
    assert rst.json()["summary_cards"]["total_records"] == 6


def test_3_sample_visualizations_and_statistics():
    api_call("POST", "/api/dataset/sample", session_id="viz_sess")
    st = api_call("GET", "/api/statistics", session_id="viz_sess")
    assert st.status_code == 200
    assert len(st.json()["statistics"]) >= 15

    for ctype, xcol, ycol in [
        ("bar", "academic_level", "productivity_score"),
        ("line", "study_hours", "productivity_score"),
        ("pie", "gender", None),
        ("histogram", "exam_score", None),
        ("scatter", "focus_index", "productivity_score"),
        ("boxplot", "academic_level", "productivity_score"),
        ("heatmap", None, None),
    ]:
        v = api_call(
            "POST",
            "/api/visualize",
            session_id="viz_sess",
            json={"chart_type": ctype, "x_col": xcol, "y_col": ycol, "bins": 10},
        )
        assert v.status_code == 200, f"Chart failed: {ctype}"


def test_4_invalid_file_handling():
    bad = api_call(
        "POST",
        "/api/dataset/upload",
        session_id="err_sess",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert bad.status_code == 400
    empty = api_call(
        "POST",
        "/api/dataset/upload",
        session_id="err_sess",
        files={"file": ("empty.csv", b"", "text/csv")},
    )
    assert empty.status_code == 400

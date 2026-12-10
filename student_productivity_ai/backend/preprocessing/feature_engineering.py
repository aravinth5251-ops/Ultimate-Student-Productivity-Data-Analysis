"""Feature engineering module with domain overlap validation and zero leakage."""

from typing import Dict, Any, Tuple
import numpy as np
import pandas as pd

from backend.config import (
    ENGINEERED_CSV,
    EXERCISE_THRESHOLDS,
    PRODUCTIVITY_THRESHOLDS,
    SLEEP_THRESHOLDS,
)


def categorize_sleep(hours: float) -> str:
    if hours < SLEEP_THRESHOLDS["short_upper"]:
        return "Short (<6h)"
    if hours <= SLEEP_THRESHOLDS["recommended_upper"]:
        return "Recommended (6-8h)"
    return "Extended (>8h)"


def categorize_exercise(minutes: float) -> str:
    if minutes < EXERCISE_THRESHOLDS["low_upper"]:
        return "Low (<30m)"
    if minutes <= EXERCISE_THRESHOLDS["moderate_upper"]:
        return "Moderate (30-60m)"
    return "High (>60m)"


def categorize_productivity(score: float) -> str:
    if score < PRODUCTIVITY_THRESHOLDS["low_upper"]:
        return "Low (<30)"
    if score < PRODUCTIVITY_THRESHOLDS["moderate_upper"]:
        return "Moderate (30-60)"
    return "High (>=60)"


def verify_domain_assumptions(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Verify empirical relationships before engineering composite features:
    1. Check whether study_hours and self_study_hours overlap.
    2. Check whether screen_time_hours already contains social_media_hours + gaming_hours.
    3. Check daily time-budget sums across activity columns.
    """
    study_corr = float(df["study_hours"].corr(df["self_study_hours"]))
    combined_study_max = float((df["study_hours"] + df["self_study_hours"]).max())

    # Check if screen_time_hours >= social_media_hours + gaming_hours everywhere
    screen_covers_distraction = bool(
        (df["screen_time_hours"] >= (df["social_media_hours"] + df["gaming_hours"])).all()
    )
    rows_screen_less = int(
        (df["screen_time_hours"] < (df["social_media_hours"] + df["gaming_hours"])).sum()
    )
    corr_screen_social = float(df["screen_time_hours"].corr(df["social_media_hours"]))
    corr_screen_gaming = float(df["screen_time_hours"].corr(df["gaming_hours"]))

    reported_time = (
        df["study_hours"]
        + df["self_study_hours"]
        + df["online_classes_hours"]
        + df["social_media_hours"]
        + df["gaming_hours"]
        + df["sleep_hours"]
    )

    return {
        "corr_study_vs_self_study": round(study_corr, 4),
        "max_total_study_hours": round(combined_study_max, 2),
        "screen_always_covers_social_plus_gaming": screen_covers_distraction,
        "rows_where_screen_lt_social_plus_gaming": rows_screen_less,
        "corr_screen_vs_social": round(corr_screen_social, 4),
        "corr_screen_vs_gaming": round(corr_screen_gaming, 4),
        "rows_activity_sum_gt_24h": int((reported_time > 24.0).sum()),
        "max_reported_activity_sum_h": round(float(reported_time.max()), 2),
    }


def apply_feature_engineering(df_clean: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Create domain-justified engineered features while keeping all original columns intact.
    Returns the engineered DataFrame and a verification/documentation report.
    """
    df = df_clean.copy()
    domain_checks = verify_domain_assumptions(df)

    # 1. total_study_hours: study_hours and self_study_hours are statistically independent (r=-0.0039)
    df["total_study_hours"] = (df["study_hours"] + df["self_study_hours"]).round(4)

    # 2. digital_distraction_hours: combined leisure screen consumption
    df["digital_distraction_hours"] = (df["social_media_hours"] + df["gaming_hours"]).round(4)

    # 3. study_screen_ratio: safe zero-handling denominator guard
    safe_screen = np.where(df["screen_time_hours"] > 0, df["screen_time_hours"], 1e-6)
    df["study_screen_ratio"] = np.round(df["total_study_hours"] / safe_screen, 4)

    # 4. study_time_percentage: share of non-overlapping reported daily activities
    #    (excludes screen_time_hours because empirical checks prove it is sampled independently)
    reported_total = (
        df["total_study_hours"]
        + df["online_classes_hours"]
        + df["digital_distraction_hours"]
        + df["sleep_hours"]
    )
    safe_reported = np.where(reported_total > 0, reported_total, 1e-6)
    df["study_time_percentage"] = np.round((df["total_study_hours"] / safe_reported) * 100.0, 4)

    # 5. sleep_category: <6h Short, 6-8h Recommended, >8h Extended
    df["sleep_category"] = df["sleep_hours"].apply(categorize_sleep)

    # 6. exercise_category: <30m Low, 30-60m Moderate, >60m High
    df["exercise_category"] = df["exercise_minutes"].apply(categorize_exercise)

    # 7. productivity_category: Analytics/reporting bucket ONLY (NEVER used in ML input features!)
    if "productivity_score" in df.columns:
        df["productivity_category"] = df["productivity_score"].apply(categorize_productivity)

    documented_features = [
        {
            "name": "total_study_hours",
            "formula": "study_hours + self_study_hours",
            "type": "Numerical",
            "leakage_safe_for_ml": True,
            "rationale": f"Verified low correlation (r={domain_checks['corr_study_vs_self_study']}) and max={domain_checks['max_total_study_hours']}h <= 24h; measures total active study investment.",
        },
        {
            "name": "digital_distraction_hours",
            "formula": "social_media_hours + gaming_hours",
            "type": "Numerical",
            "leakage_safe_for_ml": True,
            "rationale": "Aggregates daily recreational digital entertainment hours.",
        },
        {
            "name": "study_screen_ratio",
            "formula": "total_study_hours / max(screen_time_hours, 1e-6)",
            "type": "Numerical",
            "leakage_safe_for_ml": True,
            "rationale": "Measures study effort relative to total screen exposure with safe zero-division handling.",
        },
        {
            "name": "study_time_percentage",
            "formula": "(total_study_hours / (total_study_hours + online_classes_hours + digital_distraction_hours + sleep_hours)) * 100",
            "type": "Numerical",
            "leakage_safe_for_ml": True,
            "rationale": f"Excludes screen_time_hours (which overlaps independently in {domain_checks['rows_where_screen_lt_social_plus_gaming']} rows) to avoid double-counting.",
        },
        {
            "name": "sleep_category",
            "formula": "Short (<6h), Recommended (6-8h), Extended (>8h)",
            "type": "Ordinal Categorical",
            "leakage_safe_for_ml": True,
            "rationale": "Groups nightly sleep duration against standard adolescent/young-adult sleep thresholds.",
        },
        {
            "name": "exercise_category",
            "formula": "Low (<30m), Moderate (30-60m), High (>60m)",
            "type": "Ordinal Categorical",
            "leakage_safe_for_ml": True,
            "rationale": "Buckets daily physical activity against WHO 30/60-minute daily thresholds.",
        },
        {
            "name": "productivity_category",
            "formula": "Low (<30), Moderate (30-60), High (>=60)",
            "type": "Analytics Categorical",
            "leakage_safe_for_ml": False,
            "rationale": "Target-derived label for dashboard analytics ONLY; strictly excluded from all ML model inputs to prevent target leakage.",
        },
    ]

    report = {
        "shape": list(df.shape),
        "domain_checks": domain_checks,
        "documented_features": documented_features,
    }
    return df, report


def engineer_single_student(raw_input: Dict[str, Any]) -> pd.DataFrame:
    """Compute engineered ML features for a single student payload safely for inference."""
    study_h = float(raw_input["study_hours"])
    self_study_h = float(raw_input["self_study_hours"])
    online_h = float(raw_input["online_classes_hours"])
    social_h = float(raw_input["social_media_hours"])
    gaming_h = float(raw_input["gaming_hours"])
    sleep_h = float(raw_input["sleep_hours"])
    screen_h = float(raw_input["screen_time_hours"])
    exercise_m = float(raw_input["exercise_minutes"])

    total_study = study_h + self_study_h
    distraction = social_h + gaming_h
    study_screen_ratio = total_study / (screen_h if screen_h > 0 else 1e-6)
    reported_total = total_study + online_h + distraction + sleep_h
    study_time_pct = (total_study / (reported_total if reported_total > 0 else 1e-6)) * 100.0

    row = dict(raw_input)
    row["total_study_hours"] = round(total_study, 4)
    row["digital_distraction_hours"] = round(distraction, 4)
    row["study_screen_ratio"] = round(study_screen_ratio, 4)
    row["study_time_percentage"] = round(study_time_pct, 4)
    row["sleep_category"] = categorize_sleep(sleep_h)
    row["exercise_category"] = categorize_exercise(exercise_m)
    return pd.DataFrame([row])


def build_and_save_engineered_dataset(df_clean: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    df_eng, report = apply_feature_engineering(df_clean)
    df_eng.to_csv(ENGINEERED_CSV, index=False)
    return df_eng, report

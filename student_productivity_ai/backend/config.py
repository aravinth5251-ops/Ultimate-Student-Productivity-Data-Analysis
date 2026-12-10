"""Central configuration for the Student Productivity AI System."""

from pathlib import Path

# Directory Paths
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
WORKSPACE_ROOT = PROJECT_ROOT.parent

DATA_DIR = BACKEND_DIR / "data"
PREPROCESSING_DIR = BACKEND_DIR / "preprocessing"
MODELS_DIR = BACKEND_DIR / "models"
SAVED_MODELS_DIR = MODELS_DIR / "saved_models"
EXPLAINABILITY_DIR = BACKEND_DIR / "explainability"
RECOMMENDATIONS_DIR = BACKEND_DIR / "recommendations"
REPORTS_DIR = BACKEND_DIR / "reports"
OUTPUTS_DIR = BACKEND_DIR / "outputs"
GENERATED_REPORTS_DIR = OUTPUTS_DIR / "generated_reports"

FRONTEND_DIR = PROJECT_ROOT / "frontend"
FRONTEND_PAGES_DIR = FRONTEND_DIR / "pages"
FRONTEND_ASSETS_DIR = FRONTEND_DIR / "assets"
CHARTS_DIR = FRONTEND_ASSETS_DIR / "charts"
NOTEBOOKS_DIR = PROJECT_ROOT / "notebooks"

# Ensure output directories exist
for _d in [
    DATA_DIR,
    SAVED_MODELS_DIR,
    OUTPUTS_DIR,
    GENERATED_REPORTS_DIR,
    CHARTS_DIR,
    NOTEBOOKS_DIR,
]:
    _d.mkdir(parents=True, exist_ok=True)

# Dataset Files
ORIGINAL_CSV = DATA_DIR / "original.csv"
CLEANED_CSV = DATA_DIR / "cleaned.csv"
FINAL_CSV = DATA_DIR / "final.csv"
ENGINEERED_CSV = DATA_DIR / "engineered.csv"

# Output Artifacts
METRICS_JSON = OUTPUTS_DIR / "metrics.json"
CLUSTER_RESULTS_CSV = OUTPUTS_DIR / "cluster_results.csv"
CLUSTER_SUMMARY_JSON = OUTPUTS_DIR / "cluster_summary.json"
SHAP_RESULTS_JSON = OUTPUTS_DIR / "shap_results.json"

# Saved Joblib Pipelines
PRODUCTIVITY_MODEL_PATH = SAVED_MODELS_DIR / "productivity_pipeline.joblib"
EXAM_MODEL_PATH = SAVED_MODELS_DIR / "exam_score_pipeline.joblib"
CLUSTERING_MODEL_PATH = SAVED_MODELS_DIR / "clustering_pipeline.joblib"

# Reproducibility
RANDOM_SEED = 42

# Dataset Column Definitions (21 raw columns)
ID_COL = "student_id"
TARGET_PRODUCTIVITY = "productivity_score"
TARGET_EXAM = "exam_score"

RAW_COLUMNS = [
    "student_id",
    "age",
    "gender",
    "academic_level",
    "study_hours",
    "self_study_hours",
    "online_classes_hours",
    "social_media_hours",
    "gaming_hours",
    "sleep_hours",
    "screen_time_hours",
    "exercise_minutes",
    "caffeine_intake_mg",
    "part_time_job",
    "upcoming_deadline",
    "internet_quality",
    "mental_health_score",
    "focus_index",
    "burnout_level",
    "productivity_score",
    "exam_score",
]

TEXT_CATEGORICAL_COLS = ["gender", "academic_level", "internet_quality"]
BINARY_CATEGORICAL_COLS = ["part_time_job", "upcoming_deadline"]

# Raw input features (18 features excluding student_id, productivity_score, exam_score)
RAW_INPUT_FEATURES = [
    c
    for c in RAW_COLUMNS
    if c not in [ID_COL, TARGET_PRODUCTIVITY, TARGET_EXAM]
]

# Engineered columns created in Prompt 2
ENGINEERED_NUM_COLS = [
    "total_study_hours",
    "digital_distraction_hours",
    "study_screen_ratio",
    "study_time_percentage",
]
ENGINEERED_CAT_COLS = ["sleep_category", "exercise_category"]
ENGINEERED_TARGET_BIN_COL = "productivity_category"  # Analytics only; NEVER used in ML X!

# Full ML feature set (excludes student_id, both target scores, and productivity_category to prevent target leakage!)
ML_FEATURE_COLS = RAW_INPUT_FEATURES + ENGINEERED_NUM_COLS + ENGINEERED_CAT_COLS

ML_NUM_COLS = [
    c
    for c in ML_FEATURE_COLS
    if c not in TEXT_CATEGORICAL_COLS + ENGINEERED_CAT_COLS + BINARY_CATEGORICAL_COLS
]
ML_ORDINAL_COLS = ["academic_level", "internet_quality", "sleep_category", "exercise_category"]
ML_NOMINAL_COLS = ["gender"]
ML_BINARY_COLS = ["part_time_job", "upcoming_deadline"]

ORDINAL_CATEGORIES = [
    ["High School", "Undergraduate", "Postgraduate"],
    ["Poor", "Average", "Good"],
    ["Short (<6h)", "Recommended (6-8h)", "Extended (>8h)"],
    ["Low (<30m)", "Moderate (30-60m)", "High (>60m)"],
]

# Clustering Feature Subset (Prompt 4)
CLUSTERING_FEATURES = [
    "study_hours",
    "self_study_hours",
    "sleep_hours",
    "screen_time_hours",
    "exercise_minutes",
    "focus_index",
    "productivity_score",
]

# Documented Feature Engineering Thresholds (Prompt 2)
SLEEP_THRESHOLDS = {"short_upper": 6.0, "recommended_upper": 8.0}
EXERCISE_THRESHOLDS = {"low_upper": 30.0, "moderate_upper": 60.0}
PRODUCTIVITY_THRESHOLDS = {"low_upper": 30.0, "moderate_upper": 60.0}

# Recommendation Engine Configurable Thresholds (Prompt 6)
RECOMMENDATION_THRESHOLDS = {
    "low_study_hours": 3.5,
    "low_self_study_hours": 1.5,
    "short_sleep_hours": 6.0,
    "excess_sleep_hours": 9.5,
    "high_social_media_hours": 4.0,
    "high_gaming_hours": 2.5,
    "high_screen_time_hours": 8.5,
    "low_exercise_minutes": 30,
    "low_focus_index": 23.0,
    "high_burnout_level": 55.0,
    "high_caffeine_mg": 380,
    "low_productivity_score": 30.0,
}

"""Train and run predictions for Model A: Productivity Score Regression."""

from typing import Any, Dict

from backend.config import PRODUCTIVITY_MODEL_PATH, TARGET_PRODUCTIVITY
from backend.models.model_trainer import predict_from_artifact, train_and_evaluate_regression
from backend.preprocessing.data_preprocessing import load_cleaned_data
from backend.preprocessing.feature_engineering import build_and_save_engineered_dataset


def train_productivity_model() -> Dict[str, Any]:
    df_clean = load_cleaned_data()
    df_eng, _ = build_and_save_engineered_dataset(df_clean)
    return train_and_evaluate_regression(
        df_eng=df_eng,
        target_col=TARGET_PRODUCTIVITY,
        target_label="Productivity Score",
        model_save_path=PRODUCTIVITY_MODEL_PATH,
        chart_prefix="prod",
    )


def predict_productivity(student_features: Dict[str, Any]) -> Dict[str, Any]:
    """Predict productivity_score from student feature dictionary."""
    result = predict_from_artifact(PRODUCTIVITY_MODEL_PATH, student_features)
    return {
        "predicted_productivity_score": result["predicted_value"],
        "raw_model_output": result["raw_model_output"],
        "selected_model": result["selected_model"],
        "evaluation": result["evaluation"],
        "baseline_mean": result["baseline_mean"],
        "disclaimer": result["disclaimer"],
    }

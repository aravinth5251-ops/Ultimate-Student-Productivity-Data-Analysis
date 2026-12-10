"""Train and run predictions for Model B: Exam Score Regression."""

from typing import Any, Dict

from backend.config import EXAM_MODEL_PATH, TARGET_EXAM
from backend.models.model_trainer import predict_from_artifact, train_and_evaluate_regression
from backend.preprocessing.data_preprocessing import load_cleaned_data
from backend.preprocessing.feature_engineering import build_and_save_engineered_dataset


def train_exam_score_model() -> Dict[str, Any]:
    df_clean = load_cleaned_data()
    df_eng, _ = build_and_save_engineered_dataset(df_clean)
    return train_and_evaluate_regression(
        df_eng=df_eng,
        target_col=TARGET_EXAM,
        target_label="Exam Score",
        model_save_path=EXAM_MODEL_PATH,
        chart_prefix="exam",
    )


def predict_exam_score(student_features: Dict[str, Any]) -> Dict[str, Any]:
    """Predict exam_score from student feature dictionary (without target leakage)."""
    result = predict_from_artifact(EXAM_MODEL_PATH, student_features)
    return {
        "predicted_exam_score": result["predicted_value"],
        "raw_model_output": result["raw_model_output"],
        "selected_model": result["selected_model"],
        "evaluation": result["evaluation"],
        "baseline_mean": result["baseline_mean"],
        "disclaimer": result["disclaimer"],
    }

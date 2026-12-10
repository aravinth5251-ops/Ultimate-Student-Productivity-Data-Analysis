window.DASHBOARD_DATA = {
  "meta": {
    "dataset_name": "ultimate_student_productivity_dataset_5000.csv",
    "rows": 5000,
    "raw_columns": 21,
    "encoded_columns": 23,
    "random_seed": 42
  },
  "kpis": [
    {
      "id": "students",
      "label": "Total Students",
      "value": "5,000",
      "numeric": 5000,
      "unit": "rows",
      "desc": "Total student records analyzed",
      "icon": "users",
      "tone": "indigo"
    },
    {
      "id": "features",
      "label": "Dataset Features",
      "value": "21",
      "numeric": 21,
      "unit": "columns",
      "desc": "21 raw columns (23 after encoding)",
      "icon": "columns",
      "tone": "blue"
    },
    {
      "id": "duplicates",
      "label": "Duplicate Records",
      "value": "0",
      "numeric": 0,
      "unit": "duplicates",
      "desc": "Zero duplicate rows found",
      "icon": "copy-check",
      "tone": "emerald"
    },
    {
      "id": "missing",
      "label": "Missing Values",
      "value": "0",
      "numeric": 0,
      "unit": "nulls",
      "desc": "100% complete across all columns",
      "icon": "shield-check",
      "tone": "emerald"
    },
    {
      "id": "age",
      "label": "Avg Student Age",
      "value": "20.52",
      "numeric": 20.52,
      "unit": "years",
      "desc": "Uniformly spans ages 16 to 25",
      "icon": "calendar",
      "tone": "slate"
    },
    {
      "id": "study_hours",
      "label": "Avg Study Hours",
      "value": "4.54",
      "numeric": 4.54,
      "unit": "hrs/day",
      "desc": "Primary structured study time",
      "icon": "book-open",
      "tone": "blue"
    },
    {
      "id": "self_study",
      "label": "Avg Self-Study",
      "value": "2.48",
      "numeric": 2.48,
      "unit": "hrs/day",
      "desc": "Independent study outside class",
      "icon": "pen-tool",
      "tone": "indigo"
    },
    {
      "id": "online_classes",
      "label": "Avg Online Classes",
      "value": "2.01",
      "numeric": 2.01,
      "unit": "hrs/day",
      "desc": "Daily virtual lecture hours",
      "icon": "monitor",
      "tone": "cyan"
    },
    {
      "id": "sleep_hours",
      "label": "Avg Sleep Hours",
      "value": "7.02",
      "numeric": 7.02,
      "unit": "hrs/night",
      "desc": "Healthy center (~7h, range 4\u201310h)",
      "icon": "moon",
      "tone": "teal"
    },
    {
      "id": "screen_time",
      "label": "Avg Screen Time",
      "value": "6.98",
      "numeric": 6.98,
      "unit": "hrs/day",
      "desc": "Total daily screen exposure",
      "icon": "smartphone",
      "tone": "amber"
    },
    {
      "id": "exercise",
      "label": "Avg Exercise",
      "value": "74.54",
      "numeric": 74.54,
      "unit": "min/day",
      "desc": "Daily physical activity (0\u2013149m)",
      "icon": "activity",
      "tone": "emerald"
    },
    {
      "id": "caffeine",
      "label": "Avg Caffeine Intake",
      "value": "251.45",
      "numeric": 251.45,
      "unit": "mg/day",
      "desc": "Daily caffeine (0\u2013499 mg)",
      "icon": "coffee",
      "tone": "amber"
    },
    {
      "id": "focus",
      "label": "Avg Focus Index",
      "value": "29.43",
      "numeric": 29.43,
      "unit": "score",
      "desc": "Strongest productivity predictor",
      "icon": "target",
      "tone": "indigo"
    },
    {
      "id": "burnout",
      "label": "Avg Burnout Level",
      "value": "45.62",
      "numeric": 45.62,
      "unit": "index",
      "desc": "Continuous score (1.00\u201397.58)",
      "icon": "flame",
      "tone": "rose"
    },
    {
      "id": "productivity",
      "label": "Avg Productivity",
      "value": "37.27",
      "numeric": 37.27,
      "unit": "score",
      "desc": "Overall student output (1\u201398.02)",
      "icon": "trending-up",
      "tone": "emerald"
    },
    {
      "id": "exam_score",
      "label": "Avg Exam Score",
      "value": "18.80",
      "numeric": 18.8,
      "unit": "score",
      "desc": "Academic exam outcome (1\u201364.09)",
      "icon": "award",
      "tone": "blue"
    }
  ],
  "cleaning": {
    "original_shape": [
      5000,
      21
    ],
    "cleaned_shape": [
      5000,
      21
    ],
    "encoded_shape": [
      5000,
      23
    ],
    "final_shape": [
      5000,
      23
    ],
    "duplicates_identified": 0,
    "duplicates_id": 0,
    "duplicates_features_only": 0,
    "duplicates_removed": 0,
    "duplicates_final": 0,
    "missing_total_before": 0,
    "missing_total_after": 0,
    "whitespace_issues": 0,
    "negative_values": 0,
    "over_24h_multitasking_rows": 718,
    "schema": [
      {
        "index": 1,
        "column": "student_id",
        "raw_dtype": "int64",
        "clean_dtype": "int64",
        "encoded_dtype": "int64 (Preserved)",
        "role": "Identifier (Not Scaled/Encoded)",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 5000
      },
      {
        "index": 2,
        "column": "age",
        "raw_dtype": "int64",
        "clean_dtype": "int64",
        "encoded_dtype": "int64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 10
      },
      {
        "index": 3,
        "column": "gender",
        "raw_dtype": "object",
        "clean_dtype": "object",
        "encoded_dtype": "int64 (3 One-Hot Cols)",
        "role": "Nominal Categorical",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 3
      },
      {
        "index": 4,
        "column": "academic_level",
        "raw_dtype": "object",
        "clean_dtype": "object",
        "encoded_dtype": "int64 (Ordinal 0/1/2)",
        "role": "Ordinal Categorical",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 3
      },
      {
        "index": 5,
        "column": "study_hours",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 840
      },
      {
        "index": 6,
        "column": "self_study_hours",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 552
      },
      {
        "index": 7,
        "column": "online_classes_hours",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 462
      },
      {
        "index": 8,
        "column": "social_media_hours",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 662
      },
      {
        "index": 9,
        "column": "gaming_hours",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 463
      },
      {
        "index": 10,
        "column": "sleep_hours",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 559
      },
      {
        "index": 11,
        "column": "screen_time_hours",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 1089
      },
      {
        "index": 12,
        "column": "exercise_minutes",
        "raw_dtype": "int64",
        "clean_dtype": "int64",
        "encoded_dtype": "int64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 150
      },
      {
        "index": 13,
        "column": "caffeine_intake_mg",
        "raw_dtype": "int64",
        "clean_dtype": "int64",
        "encoded_dtype": "int64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 500
      },
      {
        "index": 14,
        "column": "part_time_job",
        "raw_dtype": "int64",
        "clean_dtype": "int64",
        "encoded_dtype": "int64 (Verified 0/1)",
        "role": "Binary Categorical (0/1)",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 2
      },
      {
        "index": 15,
        "column": "upcoming_deadline",
        "raw_dtype": "int64",
        "clean_dtype": "int64",
        "encoded_dtype": "int64 (Verified 0/1)",
        "role": "Binary Categorical (0/1)",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 2
      },
      {
        "index": 16,
        "column": "internet_quality",
        "raw_dtype": "object",
        "clean_dtype": "object",
        "encoded_dtype": "int64 (Ordinal 0/1/2)",
        "role": "Ordinal Categorical",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 3
      },
      {
        "index": 17,
        "column": "mental_health_score",
        "raw_dtype": "int64",
        "clean_dtype": "int64",
        "encoded_dtype": "int64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 10
      },
      {
        "index": 18,
        "column": "focus_index",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 2773
      },
      {
        "index": 19,
        "column": "burnout_level",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64 (Continuous)",
        "role": "Continuous Numerical Score",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 3256
      },
      {
        "index": 20,
        "column": "productivity_score",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 3410
      },
      {
        "index": 21,
        "column": "exam_score",
        "raw_dtype": "float64",
        "clean_dtype": "float64",
        "encoded_dtype": "float64",
        "role": "Numerical Feature",
        "missing_count": 0,
        "missing_pct": 0.0,
        "unique_count": 2743
      }
    ],
    "outliers": [
      {
        "column": "age",
        "min": 16.0,
        "q1": 18.0,
        "q3": 23.0,
        "iqr": 5.0,
        "max": 25.0,
        "lower_bound": 10.5,
        "upper_bound": 30.5,
        "iqr_outliers": 0,
        "iqr_pct": 0.0,
        "z3_outliers": 0,
        "decision": "No outliers"
      },
      {
        "column": "study_hours",
        "min": 0.0,
        "q1": 3.25,
        "q3": 5.76,
        "iqr": 2.51,
        "max": 11.84,
        "lower_bound": -0.51,
        "upper_bound": 9.52,
        "iqr_outliers": 17,
        "iqr_pct": 0.34,
        "z3_outliers": 8,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "self_study_hours",
        "min": 0.0,
        "q1": 1.66,
        "q3": 3.29,
        "iqr": 1.63,
        "max": 7.41,
        "lower_bound": -0.79,
        "upper_bound": 5.74,
        "iqr_outliers": 13,
        "iqr_pct": 0.26,
        "z3_outliers": 7,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "online_classes_hours",
        "min": 0.0,
        "q1": 1.32,
        "q3": 2.69,
        "iqr": 1.37,
        "max": 6.0,
        "lower_bound": -0.73,
        "upper_bound": 4.74,
        "iqr_outliers": 13,
        "iqr_pct": 0.26,
        "z3_outliers": 8,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "social_media_hours",
        "min": 0.0,
        "q1": 1.99,
        "q3": 4.03,
        "iqr": 2.04,
        "max": 8.28,
        "lower_bound": -1.07,
        "upper_bound": 7.09,
        "iqr_outliers": 22,
        "iqr_pct": 0.44,
        "z3_outliers": 14,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "gaming_hours",
        "min": 0.0,
        "q1": 0.67,
        "q3": 2.34,
        "iqr": 1.67,
        "max": 5.64,
        "lower_bound": -1.83,
        "upper_bound": 4.84,
        "iqr_outliers": 18,
        "iqr_pct": 0.36,
        "z3_outliers": 17,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "sleep_hours",
        "min": 4.0,
        "q1": 6.24,
        "q3": 7.81,
        "iqr": 1.57,
        "max": 10.0,
        "lower_bound": 3.88,
        "upper_bound": 10.17,
        "iqr_outliers": 0,
        "iqr_pct": 0.0,
        "z3_outliers": 0,
        "decision": "No outliers"
      },
      {
        "column": "screen_time_hours",
        "min": 1.0,
        "q1": 5.28,
        "q3": 8.71,
        "iqr": 3.43,
        "max": 15.3,
        "lower_bound": 0.13,
        "upper_bound": 13.86,
        "iqr_outliers": 15,
        "iqr_pct": 0.3,
        "z3_outliers": 7,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "exercise_minutes",
        "min": 0.0,
        "q1": 37.0,
        "q3": 112.0,
        "iqr": 75.0,
        "max": 149.0,
        "lower_bound": -75.5,
        "upper_bound": 224.5,
        "iqr_outliers": 0,
        "iqr_pct": 0.0,
        "z3_outliers": 0,
        "decision": "No outliers"
      },
      {
        "column": "caffeine_intake_mg",
        "min": 0.0,
        "q1": 129.0,
        "q3": 376.0,
        "iqr": 247.0,
        "max": 499.0,
        "lower_bound": -241.5,
        "upper_bound": 746.5,
        "iqr_outliers": 0,
        "iqr_pct": 0.0,
        "z3_outliers": 0,
        "decision": "No outliers"
      },
      {
        "column": "mental_health_score",
        "min": 1.0,
        "q1": 3.0,
        "q3": 8.0,
        "iqr": 5.0,
        "max": 10.0,
        "lower_bound": -4.5,
        "upper_bound": 15.5,
        "iqr_outliers": 0,
        "iqr_pct": 0.0,
        "z3_outliers": 0,
        "decision": "No outliers"
      },
      {
        "column": "focus_index",
        "min": 1.0,
        "q1": 22.57,
        "q3": 36.24,
        "iqr": 13.68,
        "max": 63.48,
        "lower_bound": 2.05,
        "upper_bound": 56.76,
        "iqr_outliers": 24,
        "iqr_pct": 0.48,
        "z3_outliers": 6,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "burnout_level",
        "min": 1.0,
        "q1": 35.73,
        "q3": 55.35,
        "iqr": 19.62,
        "max": 97.58,
        "lower_bound": 6.29,
        "upper_bound": 84.79,
        "iqr_outliers": 17,
        "iqr_pct": 0.34,
        "z3_outliers": 6,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "productivity_score",
        "min": 1.0,
        "q1": 25.29,
        "q3": 49.14,
        "iqr": 23.85,
        "max": 98.02,
        "lower_bound": -10.49,
        "upper_bound": 84.92,
        "iqr_outliers": 8,
        "iqr_pct": 0.16,
        "z3_outliers": 5,
        "decision": "Retained (valid natural extreme)"
      },
      {
        "column": "exam_score",
        "min": 1.0,
        "q1": 9.34,
        "q3": 27.4,
        "iqr": 18.06,
        "max": 64.09,
        "lower_bound": -17.76,
        "upper_bound": 54.49,
        "iqr_outliers": 9,
        "iqr_pct": 0.18,
        "z3_outliers": 8,
        "decision": "Retained (valid natural extreme)"
      }
    ]
  },
  "statistics": [
    {
      "column": "age",
      "mean": 20.5204,
      "median": 20.0,
      "mode": 24.0,
      "min": 16.0,
      "max": 25.0,
      "range": 9.0,
      "std": 2.8704,
      "variance": 8.2392,
      "q1": 18.0,
      "q2": 20.0,
      "q3": 23.0,
      "iqr": 5.0,
      "skewness": -0.0092,
      "kurtosis": -1.2321,
      "dagostino_p": 0.0,
      "shapiro_p": 3.0308e-42,
      "ks_p": 0.0,
      "distribution_type": "Uniform / Platykurtic"
    },
    {
      "column": "study_hours",
      "mean": 4.5396,
      "median": 4.53,
      "mode": 0.0,
      "min": 0.0,
      "max": 11.84,
      "range": 11.84,
      "std": 1.8217,
      "variance": 3.3185,
      "q1": 3.25,
      "q2": 4.53,
      "q3": 5.76,
      "iqr": 2.51,
      "skewness": 0.0572,
      "kurtosis": -0.1502,
      "dagostino_p": 0.017517,
      "shapiro_p": 9.6015e-05,
      "ks_p": 0.4328,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "self_study_hours",
      "mean": 2.4787,
      "median": 2.48,
      "mode": 0.0,
      "min": 0.0,
      "max": 7.41,
      "range": 7.41,
      "std": 1.178,
      "variance": 1.3877,
      "q1": 1.66,
      "q2": 2.48,
      "q3": 3.29,
      "iqr": 1.63,
      "skewness": 0.0929,
      "kurtosis": -0.2851,
      "dagostino_p": 2.8221e-07,
      "shapiro_p": 1.0281e-11,
      "ks_p": 0.0868,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "online_classes_hours",
      "mean": 2.012,
      "median": 2.01,
      "mode": 0.0,
      "min": 0.0,
      "max": 6.0,
      "range": 6.0,
      "std": 0.9839,
      "variance": 0.9681,
      "q1": 1.32,
      "q2": 2.01,
      "q3": 2.69,
      "iqr": 1.37,
      "skewness": 0.1285,
      "kurtosis": -0.2706,
      "dagostino_p": 4.171e-08,
      "shapiro_p": 4.1057e-13,
      "ks_p": 0.0303,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "social_media_hours",
      "mean": 2.9981,
      "median": 2.98,
      "mode": 0.0,
      "min": 0.0,
      "max": 8.28,
      "range": 8.28,
      "std": 1.4679,
      "variance": 2.1549,
      "q1": 1.99,
      "q2": 2.98,
      "q3": 4.03,
      "iqr": 2.04,
      "skewness": 0.114,
      "kurtosis": -0.2099,
      "dagostino_p": 1.5845e-05,
      "shapiro_p": 1.7601e-13,
      "ks_p": 0.0288,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "gaming_hours",
      "mean": 1.5645,
      "median": 1.49,
      "mode": 0.0,
      "min": 0.0,
      "max": 5.64,
      "range": 5.64,
      "std": 1.1108,
      "variance": 1.2339,
      "q1": 0.67,
      "q2": 1.49,
      "q3": 2.34,
      "iqr": 1.67,
      "skewness": 0.4316,
      "kurtosis": -0.3437,
      "dagostino_p": 1.2974e-39,
      "shapiro_p": 6.6844e-34,
      "ks_p": 0.0,
      "distribution_type": "Moderately Positively Skewed"
    },
    {
      "column": "sleep_hours",
      "mean": 7.0165,
      "median": 7.01,
      "mode": 10.0,
      "min": 4.0,
      "max": 10.0,
      "range": 6.0,
      "std": 1.1637,
      "variance": 1.3542,
      "q1": 6.2375,
      "q2": 7.01,
      "q3": 7.81,
      "iqr": 1.5725,
      "skewness": 0.0074,
      "kurtosis": -0.1457,
      "dagostino_p": 0.07951,
      "shapiro_p": 1.0963e-06,
      "ks_p": 0.891,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "screen_time_hours",
      "mean": 6.9796,
      "median": 6.95,
      "mode": 1.0,
      "min": 1.0,
      "max": 15.3,
      "range": 14.3,
      "std": 2.4862,
      "variance": 6.1813,
      "q1": 5.28,
      "q2": 6.95,
      "q3": 8.71,
      "iqr": 3.43,
      "skewness": 0.0012,
      "kurtosis": -0.2321,
      "dagostino_p": 0.00081436,
      "shapiro_p": 1.8715e-06,
      "ks_p": 0.7191,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "exercise_minutes",
      "mean": 74.5356,
      "median": 75.0,
      "mode": 93.0,
      "min": 0.0,
      "max": 149.0,
      "range": 149.0,
      "std": 42.9323,
      "variance": 1843.1818,
      "q1": 37.0,
      "q2": 75.0,
      "q3": 112.0,
      "iqr": 75.0,
      "skewness": -0.0003,
      "kurtosis": -1.1894,
      "dagostino_p": 0.0,
      "shapiro_p": 3.2456e-36,
      "ks_p": 0.0,
      "distribution_type": "Uniform / Platykurtic"
    },
    {
      "column": "caffeine_intake_mg",
      "mean": 251.4504,
      "median": 252.0,
      "mode": 460.0,
      "min": 0.0,
      "max": 499.0,
      "range": 499.0,
      "std": 143.8427,
      "variance": 20690.7257,
      "q1": 129.0,
      "q2": 252.0,
      "q3": 376.0,
      "iqr": 247.0,
      "skewness": -0.0274,
      "kurtosis": -1.1886,
      "dagostino_p": 0.0,
      "shapiro_p": 1.402e-36,
      "ks_p": 0.0,
      "distribution_type": "Uniform / Platykurtic"
    },
    {
      "column": "mental_health_score",
      "mean": 5.5074,
      "median": 5.0,
      "mode": 4.0,
      "min": 1.0,
      "max": 10.0,
      "range": 9.0,
      "std": 2.8691,
      "variance": 8.232,
      "q1": 3.0,
      "q2": 5.0,
      "q3": 8.0,
      "iqr": 5.0,
      "skewness": 0.0098,
      "kurtosis": -1.2288,
      "dagostino_p": 0.0,
      "shapiro_p": 3.4556e-42,
      "ks_p": 0.0,
      "distribution_type": "Uniform / Platykurtic"
    },
    {
      "column": "focus_index",
      "mean": 29.4316,
      "median": 29.43,
      "mode": 26.74,
      "min": 1.0,
      "max": 63.48,
      "range": 62.48,
      "std": 9.9629,
      "variance": 99.2594,
      "q1": 22.5675,
      "q2": 29.43,
      "q3": 36.2425,
      "iqr": 13.675,
      "skewness": 0.0321,
      "kurtosis": -0.1619,
      "dagostino_p": 0.027464,
      "shapiro_p": 0.025871,
      "ks_p": 0.8033,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "burnout_level",
      "mean": 45.6153,
      "median": 45.69,
      "mode": 48.08,
      "min": 1.0,
      "max": 97.58,
      "range": 96.58,
      "std": 14.2466,
      "variance": 202.9654,
      "q1": 35.7275,
      "q2": 45.69,
      "q3": 55.3525,
      "iqr": 19.625,
      "skewness": 0.0476,
      "kurtosis": -0.1639,
      "dagostino_p": 0.015078,
      "shapiro_p": 0.049148,
      "ks_p": 0.2698,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "productivity_score",
      "mean": 37.2677,
      "median": 36.86,
      "mode": 1.0,
      "min": 1.0,
      "max": 98.02,
      "range": 97.02,
      "std": 16.8494,
      "variance": 283.9022,
      "q1": 25.29,
      "q2": 36.86,
      "q3": 49.1425,
      "iqr": 23.8525,
      "skewness": 0.0897,
      "kurtosis": -0.3764,
      "dagostino_p": 5.4104e-12,
      "shapiro_p": 2.1418e-11,
      "ks_p": 0.1692,
      "distribution_type": "Approximately Normal (Bell-shaped)"
    },
    {
      "column": "exam_score",
      "mean": 18.8038,
      "median": 18.01,
      "mode": 1.0,
      "min": 1.0,
      "max": 64.09,
      "range": 63.09,
      "std": 12.1308,
      "variance": 147.1573,
      "q1": 9.3375,
      "q2": 18.01,
      "q3": 27.4,
      "iqr": 18.0625,
      "skewness": 0.3761,
      "kurtosis": -0.4472,
      "dagostino_p": 4.7236e-40,
      "shapiro_p": 1.2402e-31,
      "ks_p": 0.0,
      "distribution_type": "Moderately Positively Skewed"
    }
  ],
  "standardization": {
    "excluded_columns": [
      "student_id",
      "gender",
      "academic_level",
      "internet_quality",
      "part_time_job",
      "upcoming_deadline"
    ],
    "standardized_columns": [
      "age",
      "study_hours",
      "self_study_hours",
      "online_classes_hours",
      "social_media_hours",
      "gaming_hours",
      "sleep_hours",
      "screen_time_hours",
      "exercise_minutes",
      "caffeine_intake_mg",
      "mental_health_score",
      "focus_index",
      "burnout_level",
      "productivity_score",
      "exam_score"
    ],
    "comparison": [
      {
        "column": "age",
        "orig_mean": 20.5204,
        "orig_std": 2.8704,
        "orig_min": 16.0,
        "orig_max": 25.0,
        "std_mean": 0.0,
        "std_std": 1.0001,
        "std_min": -1.575,
        "std_max": 1.5608,
        "mm_mean": 0.5023,
        "mm_std": 0.3189,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "study_hours",
        "orig_mean": 4.5396,
        "orig_std": 1.8217,
        "orig_min": 0.0,
        "orig_max": 11.84,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -2.4923,
        "std_max": 4.0079,
        "mm_mean": 0.3834,
        "mm_std": 0.1539,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "self_study_hours",
        "orig_mean": 2.4787,
        "orig_std": 1.178,
        "orig_min": 0.0,
        "orig_max": 7.41,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -2.1044,
        "std_max": 4.1866,
        "mm_mean": 0.3345,
        "mm_std": 0.159,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "online_classes_hours",
        "orig_mean": 2.012,
        "orig_std": 0.9839,
        "orig_min": 0.0,
        "orig_max": 6.0,
        "std_mean": 0.0,
        "std_std": 1.0001,
        "std_min": -2.0451,
        "std_max": 4.0537,
        "mm_mean": 0.3353,
        "mm_std": 0.164,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "social_media_hours",
        "orig_mean": 2.9981,
        "orig_std": 1.4679,
        "orig_min": 0.0,
        "orig_max": 8.28,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -2.0426,
        "std_max": 3.5985,
        "mm_mean": 0.3621,
        "mm_std": 0.1773,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "gaming_hours",
        "orig_mean": 1.5645,
        "orig_std": 1.1108,
        "orig_min": 0.0,
        "orig_max": 5.64,
        "std_mean": 0.0,
        "std_std": 1.0001,
        "std_min": -1.4086,
        "std_max": 3.6693,
        "mm_mean": 0.2774,
        "mm_std": 0.197,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "sleep_hours",
        "orig_mean": 7.0165,
        "orig_std": 1.1637,
        "orig_min": 4.0,
        "orig_max": 10.0,
        "std_mean": 0.0,
        "std_std": 1.0001,
        "std_min": -2.5924,
        "std_max": 2.5641,
        "mm_mean": 0.5027,
        "mm_std": 0.1939,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "screen_time_hours",
        "orig_mean": 6.9796,
        "orig_std": 2.4862,
        "orig_min": 1.0,
        "orig_max": 15.3,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -2.4053,
        "std_max": 3.347,
        "mm_mean": 0.4182,
        "mm_std": 0.1739,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "exercise_minutes",
        "orig_mean": 74.5356,
        "orig_std": 42.9323,
        "orig_min": 0.0,
        "orig_max": 149.0,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -1.7363,
        "std_max": 1.7346,
        "mm_mean": 0.5002,
        "mm_std": 0.2881,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "caffeine_intake_mg",
        "orig_mean": 251.4504,
        "orig_std": 143.8427,
        "orig_min": 0.0,
        "orig_max": 499.0,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -1.7483,
        "std_max": 1.7211,
        "mm_mean": 0.5039,
        "mm_std": 0.2883,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "mental_health_score",
        "orig_mean": 5.5074,
        "orig_std": 2.8691,
        "orig_min": 1.0,
        "orig_max": 10.0,
        "std_mean": 0.0,
        "std_std": 1.0001,
        "std_min": -1.5711,
        "std_max": 1.566,
        "mm_mean": 0.5008,
        "mm_std": 0.3188,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "focus_index",
        "orig_mean": 29.4316,
        "orig_std": 9.9629,
        "orig_min": 1.0,
        "orig_max": 63.48,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -2.854,
        "std_max": 3.4179,
        "mm_mean": 0.4551,
        "mm_std": 0.1595,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "burnout_level",
        "orig_mean": 45.6153,
        "orig_std": 14.2466,
        "orig_min": 1.0,
        "orig_max": 97.58,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -3.132,
        "std_max": 3.6479,
        "mm_mean": 0.462,
        "mm_std": 0.1475,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "productivity_score",
        "orig_mean": 37.2677,
        "orig_std": 16.8494,
        "orig_min": 1.0,
        "orig_max": 98.02,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -2.1527,
        "std_max": 3.606,
        "mm_mean": 0.3738,
        "mm_std": 0.1737,
        "mm_min": 0.0,
        "mm_max": 1.0
      },
      {
        "column": "exam_score",
        "orig_mean": 18.8038,
        "orig_std": 12.1308,
        "orig_min": 1.0,
        "orig_max": 64.09,
        "std_mean": -0.0,
        "std_std": 1.0001,
        "std_min": -1.4678,
        "std_max": 3.7335,
        "mm_mean": 0.2822,
        "mm_std": 0.1923,
        "mm_min": 0.0,
        "mm_max": 1.0
      }
    ],
    "sample_preview": {
      "columns": [
        "student_id",
        "study_hours",
        "caffeine_intake_mg",
        "burnout_level",
        "exam_score"
      ],
      "original": [
        {
          "student_id": 1,
          "study_hours": 7.64,
          "caffeine_intake_mg": 38,
          "burnout_level": 31.77,
          "exam_score": 50.16
        },
        {
          "student_id": 2,
          "study_hours": 2.21,
          "caffeine_intake_mg": 339,
          "burnout_level": 37.0,
          "exam_score": 1.0
        },
        {
          "student_id": 3,
          "study_hours": 3.45,
          "caffeine_intake_mg": 266,
          "burnout_level": 34.37,
          "exam_score": 18.3
        },
        {
          "student_id": 4,
          "study_hours": 5.75,
          "caffeine_intake_mg": 480,
          "burnout_level": 77.31,
          "exam_score": 9.37
        },
        {
          "student_id": 5,
          "study_hours": 6.83,
          "caffeine_intake_mg": 24,
          "burnout_level": 39.53,
          "exam_score": 27.81
        }
      ],
      "standard_scaler": [
        {
          "student_id": 1,
          "study_hours": 1.7021,
          "caffeine_intake_mg": -1.4841,
          "burnout_level": -0.9719,
          "exam_score": 2.5851
        },
        {
          "student_id": 2,
          "study_hours": -1.279,
          "caffeine_intake_mg": 0.6087,
          "burnout_level": -0.6048,
          "exam_score": -1.4678
        },
        {
          "student_id": 3,
          "study_hours": -0.5982,
          "caffeine_intake_mg": 0.1012,
          "burnout_level": -0.7894,
          "exam_score": -0.0415
        },
        {
          "student_id": 4,
          "study_hours": 0.6645,
          "caffeine_intake_mg": 1.589,
          "burnout_level": 2.2249,
          "exam_score": -0.7777
        },
        {
          "student_id": 5,
          "study_hours": 1.2574,
          "caffeine_intake_mg": -1.5814,
          "burnout_level": -0.4272,
          "exam_score": 0.7425
        }
      ],
      "minmax_scaler": [
        {
          "student_id": 1,
          "study_hours": 0.6453,
          "caffeine_intake_mg": 0.0762,
          "burnout_level": 0.3186,
          "exam_score": 0.7792
        },
        {
          "student_id": 2,
          "study_hours": 0.1867,
          "caffeine_intake_mg": 0.6794,
          "burnout_level": 0.3727,
          "exam_score": 0.0
        },
        {
          "student_id": 3,
          "study_hours": 0.2914,
          "caffeine_intake_mg": 0.5331,
          "burnout_level": 0.3455,
          "exam_score": 0.2742
        },
        {
          "student_id": 4,
          "study_hours": 0.4856,
          "caffeine_intake_mg": 0.9619,
          "burnout_level": 0.7901,
          "exam_score": 0.1327
        },
        {
          "student_id": 5,
          "study_hours": 0.5769,
          "caffeine_intake_mg": 0.0481,
          "burnout_level": 0.3989,
          "exam_score": 0.4249
        }
      ]
    }
  },
  "transformation": {
    "benchmark": [
      {
        "column": "age",
        "zeros": 0,
        "min": 16.0,
        "orig_skew": -0.0092,
        "log1p_skew": -0.1656,
        "sqrt_skew": -0.091,
        "boxcox_result": "-0.0454 (\u03bb=0.78)",
        "yeojohnson_skew": -0.0434,
        "yj_lambda": 0.7803,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "study_hours",
        "zeros": 29,
        "min": 0.0,
        "orig_skew": 0.0572,
        "log1p_skew": -1.216,
        "sqrt_skew": -0.9237,
        "boxcox_result": "N/A (has zeros)",
        "yeojohnson_skew": -0.027,
        "yj_lambda": 0.9158,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "self_study_hours",
        "zeros": 101,
        "min": 0.0,
        "orig_skew": 0.0929,
        "log1p_skew": -0.9179,
        "sqrt_skew": -1.0177,
        "boxcox_result": "N/A (has zeros)",
        "yeojohnson_skew": -0.0454,
        "yj_lambda": 0.8489,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "online_classes_hours",
        "zeros": 102,
        "min": 0.0,
        "orig_skew": 0.1285,
        "log1p_skew": -0.7964,
        "sqrt_skew": -0.9715,
        "boxcox_result": "N/A (has zeros)",
        "yeojohnson_skew": -0.0401,
        "yj_lambda": 0.8059,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "social_media_hours",
        "zeros": 125,
        "min": 0.0,
        "orig_skew": 0.114,
        "log1p_skew": -1.0263,
        "sqrt_skew": -1.0414,
        "boxcox_result": "N/A (has zeros)",
        "yeojohnson_skew": -0.0492,
        "yj_lambda": 0.8422,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "gaming_hours",
        "zeros": 552,
        "min": 0.0,
        "orig_skew": 0.4316,
        "log1p_skew": -0.3742,
        "sqrt_skew": -0.6247,
        "boxcox_result": "N/A (has zeros)",
        "yeojohnson_skew": -0.0584,
        "yj_lambda": 0.4146,
        "applied": "Yeo-Johnson (\u03bb=0.4146)"
      },
      {
        "column": "sleep_hours",
        "zeros": 0,
        "min": 4.0,
        "orig_skew": 0.0074,
        "log1p_skew": -0.421,
        "sqrt_skew": -0.235,
        "boxcox_result": "-0.0083 (\u03bb=0.97)",
        "yeojohnson_skew": -0.0071,
        "yj_lambda": 0.9648,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "screen_time_hours",
        "zeros": 0,
        "min": 1.0,
        "orig_skew": 0.0012,
        "log1p_skew": -1.0817,
        "sqrt_skew": -0.6057,
        "boxcox_result": "-0.0491 (\u03bb=0.95)",
        "yeojohnson_skew": -0.0359,
        "yj_lambda": 0.9587,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "exercise_minutes",
        "zeros": 37,
        "min": 0.0,
        "orig_skew": -0.0003,
        "log1p_skew": -1.6637,
        "sqrt_skew": -0.6067,
        "boxcox_result": "N/A (has zeros)",
        "yeojohnson_skew": -0.2727,
        "yj_lambda": 0.7204,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "caffeine_intake_mg",
        "zeros": 5,
        "min": 0.0,
        "orig_skew": -0.0274,
        "log1p_skew": -1.7266,
        "sqrt_skew": -0.5977,
        "boxcox_result": "N/A (has zeros)",
        "yeojohnson_skew": -0.292,
        "yj_lambda": 0.7306,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "mental_health_score",
        "zeros": 0,
        "min": 1.0,
        "orig_skew": 0.0098,
        "log1p_skew": -0.6348,
        "sqrt_skew": -0.3859,
        "boxcox_result": "-0.2041 (\u03bb=0.72)",
        "yeojohnson_skew": -0.1545,
        "yj_lambda": 0.7196,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "focus_index",
        "zeros": 0,
        "min": 1.0,
        "orig_skew": 0.0321,
        "log1p_skew": -1.489,
        "sqrt_skew": -0.5885,
        "boxcox_result": "-0.0316 (\u03bb=0.94)",
        "yeojohnson_skew": -0.0279,
        "yj_lambda": 0.9404,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "burnout_level",
        "zeros": 0,
        "min": 1.0,
        "orig_skew": 0.0476,
        "log1p_skew": -1.3807,
        "sqrt_skew": -0.5103,
        "boxcox_result": "-0.0196 (\u03bb=0.93)",
        "yeojohnson_skew": -0.0183,
        "yj_lambda": 0.9296,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "productivity_score",
        "zeros": 0,
        "min": 1.0,
        "orig_skew": 0.0897,
        "log1p_skew": -1.9648,
        "sqrt_skew": -0.7385,
        "boxcox_result": "-0.1176 (\u03bb=0.85)",
        "yeojohnson_skew": -0.0982,
        "yj_lambda": 0.8543,
        "applied": "None (Already symmetric/uniform)"
      },
      {
        "column": "exam_score",
        "zeros": 0,
        "min": 1.0,
        "orig_skew": 0.3761,
        "log1p_skew": -1.0484,
        "sqrt_skew": -0.4038,
        "boxcox_result": "-0.2251 (\u03bb=0.61)",
        "yeojohnson_skew": -0.1739,
        "yj_lambda": 0.5983,
        "applied": "Box-Cox (\u03bb=0.6065)"
      }
    ],
    "applied": [
      {
        "column": "gaming_hours",
        "method": "Yeo-Johnson Power Transformation (\u03bb = 0.4146)",
        "zeros": 552,
        "orig_skew": 0.4316,
        "new_skew": -0.0584,
        "orig_kurt": -0.3437,
        "new_kurt": -0.8288,
        "orig_mean": 1.5645,
        "new_mean": 1.0666,
        "reason": "Highest positive skewness (+0.4316) due to 552 zero values; raw Log/Box-Cox fail on zeros and Log1p/Sqrt flip skew negative (-0.3742 / -0.6247), while Yeo-Johnson brings skew down to -0.0584."
      },
      {
        "column": "exam_score",
        "method": "Box-Cox Power Transformation (\u03bb = 0.6065)",
        "zeros": 0,
        "orig_skew": 0.3761,
        "new_skew": -0.2251,
        "orig_kurt": -0.4472,
        "new_kurt": -0.6963,
        "orig_mean": 18.8038,
        "new_mean": 7.5032,
        "reason": "Second highest skewness (+0.3761) with strictly positive values (min = 1.00); Log1p (-1.0484) and Sqrt (-0.4038) worsened skew magnitude, while Box-Cox reduced skew to -0.2251."
      }
    ],
    "newly_created_columns": [
      {
        "column": "gender_Female",
        "origin": "One-Hot Encoded from gender",
        "formula": "1 if gender == 'Female' else 0",
        "purpose": "Allows ML models to treat nominal gender categories without imposing artificial rank order.",
        "count_1": 1630
      },
      {
        "column": "gender_Male",
        "origin": "One-Hot Encoded from gender",
        "formula": "1 if gender == 'Male' else 0",
        "purpose": "Binary indicator for Male students without numeric ordinal bias.",
        "count_1": 1719
      },
      {
        "column": "gender_Other",
        "origin": "One-Hot Encoded from gender",
        "formula": "1 if gender == 'Other' else 0",
        "purpose": "Binary indicator for Other gender category.",
        "count_1": 1651
      }
    ]
  },
  "categorical": {
    "columns": [
      {
        "column": "gender",
        "role": "Nominal Categorical",
        "unique_count": 3,
        "mode": "Male",
        "encoding_applied": "One-Hot Encoding (gender_Female, gender_Male, gender_Other)",
        "categories": [
          {
            "label": "Male",
            "count": 1719,
            "pct": 34.38
          },
          {
            "label": "Other",
            "count": 1651,
            "pct": 33.02
          },
          {
            "label": "Female",
            "count": 1630,
            "pct": 32.6
          }
        ]
      },
      {
        "column": "academic_level",
        "role": "Ordinal Categorical",
        "unique_count": 3,
        "mode": "Postgraduate",
        "encoding_applied": "Ordinal Encoding (0 < 1 < 2)",
        "categories": [
          {
            "label": "High School",
            "count": 1672,
            "pct": 33.44
          },
          {
            "label": "Undergraduate",
            "count": 1641,
            "pct": 32.82
          },
          {
            "label": "Postgraduate",
            "count": 1687,
            "pct": 33.74
          }
        ]
      },
      {
        "column": "part_time_job",
        "role": "Binary Flag (0/1)",
        "unique_count": 2,
        "mode": "0 (No Part-Time Job)",
        "encoding_applied": "Already Binary (0 = No, 1 = Yes)",
        "categories": [
          {
            "label": "0 (No Part-Time Job)",
            "count": 2509,
            "pct": 50.18
          },
          {
            "label": "1 (Has Part-Time Job)",
            "count": 2491,
            "pct": 49.82
          }
        ]
      },
      {
        "column": "upcoming_deadline",
        "role": "Binary Flag (0/1)",
        "unique_count": 2,
        "mode": "1 (Upcoming Deadline)",
        "encoding_applied": "Already Binary (0 = No, 1 = Yes)",
        "categories": [
          {
            "label": "0 (No Upcoming Deadline)",
            "count": 2493,
            "pct": 49.86
          },
          {
            "label": "1 (Upcoming Deadline)",
            "count": 2507,
            "pct": 50.14
          }
        ]
      },
      {
        "column": "internet_quality",
        "role": "Ordinal Categorical",
        "unique_count": 3,
        "mode": "Good",
        "encoding_applied": "Ordinal Encoding (0 < 1 < 2)",
        "categories": [
          {
            "label": "Poor",
            "count": 1640,
            "pct": 32.8
          },
          {
            "label": "Average",
            "count": 1638,
            "pct": 32.76
          },
          {
            "label": "Good",
            "count": 1722,
            "pct": 34.44
          }
        ]
      }
    ],
    "burnout_continuous_note": {
      "column": "burnout_level",
      "dtype": "float64 (Continuous Numerical)",
      "unique_count": 3256,
      "min": 1.0,
      "max": 97.58,
      "mean": 45.62,
      "median": 45.69,
      "brackets": [
        {
          "label": "Low (1\u201335)",
          "count": 1157,
          "pct": 23.14
        },
        {
          "label": "Moderate (35\u201355)",
          "count": 2566,
          "pct": 51.32
        },
        {
          "label": "High (>55)",
          "count": 1277,
          "pct": 25.54
        }
      ]
    }
  },
  "gallery": [
    {
      "id": "bar_academic",
      "category": "Bar Charts",
      "title": "Student Count by Academic Level",
      "image": "charts/bar_academic_level_count.png",
      "why": "Bar charts clearly compare exact headcounts across discrete ordered educational levels.",
      "represents": "Total student count and percentage across High School, Undergraduate, and Postgraduate cohorts (N = 5,000).",
      "insights": "The dataset is nearly evenly balanced: Postgraduate (1,687, 33.74%), High School (1,672, 33.44%), and Undergraduate (1,641, 32.82%)."
    },
    {
      "id": "bar_gender",
      "category": "Bar Charts",
      "title": "Student Count by Gender",
      "image": "charts/bar_gender_count.png",
      "why": "A categorical bar chart makes minor count differences across nominal gender groups immediately visible.",
      "represents": "Frequency and percentage share of Female, Male, and Other students.",
      "insights": "Representation is balanced across all three groups: Male (1,719, 34.38%), Other (1,651, 33.02%), and Female (1,630, 32.60%)."
    },
    {
      "id": "bar_prod_acad",
      "category": "Bar Charts",
      "title": "Average Productivity Score by Academic Level",
      "image": "charts/bar_avg_productivity_academic.png",
      "why": "Grouped mean bar charts highlight whether average performance differs meaningfully between education tiers.",
      "represents": "Mean productivity score across High School, Undergraduate, and Postgraduate students.",
      "insights": "Average productivity is remarkably consistent across academic tiers: Undergraduate (37.33), High School (37.25), and Postgraduate (37.23)."
    },
    {
      "id": "bar_exam_acad",
      "category": "Bar Charts",
      "title": "Average Exam Score by Academic Level",
      "image": "charts/bar_avg_exam_academic.png",
      "why": "Comparing mean exam scores across academic levels tests whether senior students score differently from high schoolers.",
      "represents": "Mean exam score across High School, Undergraduate, and Postgraduate cohorts.",
      "insights": "Mean exam scores stay closely clustered around 18.8: Undergraduate (18.95), Postgraduate (18.65), and High School (18.81), indicating academic level alone does not drive exam scores."
    },
    {
      "id": "pie_gender",
      "category": "Pie Charts",
      "title": "Gender Distribution",
      "image": "charts/pie_gender_distribution.png",
      "why": "Pie charts clearly communicate part-to-whole proportions for datasets with 3 balanced nominal classes.",
      "represents": "Percentage composition of the 5,000 students by gender.",
      "insights": "Each gender makes up roughly one-third of the sample: Male (34.38%), Other (33.02%), and Female (32.60%)."
    },
    {
      "id": "pie_job",
      "category": "Pie Charts",
      "title": "Part-Time Job Distribution",
      "image": "charts/pie_part_time_job.png",
      "why": "A two-slice pie chart gives an instant visual split of binary employment status.",
      "represents": "Proportion of students without (0) vs. with (1) a part-time job.",
      "insights": "Students are almost exactly split 50/50: 2,509 (50.18%) do not work part-time while 2,491 (49.82%) hold a part-time job (which correlates r = +0.372 with higher burnout)."
    },
    {
      "id": "pie_internet",
      "category": "Pie Charts",
      "title": "Internet Quality Distribution",
      "image": "charts/pie_internet_quality.png",
      "why": "Pie slices quickly illustrate how digital access quality is proportioned across students.",
      "represents": "Share of students reporting Good, Average, and Poor internet quality.",
      "insights": "Good internet is slightly most common (1,722, 34.44%), followed closely by Poor (1,640, 32.80%) and Average (1,638, 32.76%)."
    },
    {
      "id": "pie_academic",
      "category": "Pie Charts",
      "title": "Academic Level Distribution",
      "image": "charts/pie_academic_level.png",
      "why": "Displays proportional balance across all three academic cohorts at a glance.",
      "represents": "Proportional breakdown of High School, Undergraduate, and Postgraduate students.",
      "insights": "All three levels occupy nearly equal thirds (~33% each), avoiding class imbalance during modeling."
    },
    {
      "id": "hist_age",
      "category": "Histograms",
      "title": "Age Distribution",
      "image": "charts/hist_age.png",
      "why": "Bar-style discrete histogram reveals whether student ages follow a bell curve or uniform distribution.",
      "represents": "Frequency of students for each integer age from 16 to 25.",
      "insights": "Age is uniformly distributed across 16\u201325 (Mean = 20.52, Median = 20, Excess Kurtosis = -1.23), with ~466\u2013521 students per age."
    },
    {
      "id": "hist_study_hours",
      "category": "Histograms",
      "title": "Study Hours Distribution",
      "image": "charts/hist_study_hours.png",
      "why": "Histograms with KDE curves and mean/median lines reveal distribution shape, modality, skewness, and boundary floors.",
      "represents": "Frequency distribution of study_hours across all 5,000 students.",
      "insights": "Approximately symmetric bell-shaped curve centered at 4.54 hrs/day (Median 4.53, Skewness +0.0572), with slight left floor at 0.00 hrs (29 students)."
    },
    {
      "id": "hist_self_study_hours",
      "category": "Histograms",
      "title": "Self-Study Hours Distribution",
      "image": "charts/hist_self_study_hours.png",
      "why": "Histograms with KDE curves and mean/median lines reveal distribution shape, modality, skewness, and boundary floors.",
      "represents": "Frequency distribution of self_study_hours across all 5,000 students.",
      "insights": "Bell-shaped distribution centered at 2.48 hrs/day (Std = 1.18, Skewness +0.0929), with 101 students reporting 0.00 self-study hours."
    },
    {
      "id": "hist_sleep_hours",
      "category": "Histograms",
      "title": "Sleep Hours Distribution",
      "image": "charts/hist_sleep_hours.png",
      "why": "Histograms with KDE curves and mean/median lines reveal distribution shape, modality, skewness, and boundary floors.",
      "represents": "Frequency distribution of sleep_hours across all 5,000 students.",
      "insights": "Closely approximates a normal curve centered at 7.02 hrs/night (D'Agostino p = 0.0795, KS p = 0.8910, Skewness +0.0074), bounded between 4.00 and 10.00 hrs."
    },
    {
      "id": "hist_screen_time_hours",
      "category": "Histograms",
      "title": "Screen Time Distribution",
      "image": "charts/hist_screen_time_hours.png",
      "why": "Histograms with KDE curves and mean/median lines reveal distribution shape, modality, skewness, and boundary floors.",
      "represents": "Frequency distribution of screen_time_hours across all 5,000 students.",
      "insights": "Symmetric bell curve centered around 6.98 hrs/day (Median 6.95, Skewness +0.0012, KS p = 0.7191), spanning 1.00 to 15.30 hrs/day."
    },
    {
      "id": "hist_productivity_score",
      "category": "Histograms",
      "title": "Productivity Score Distribution",
      "image": "charts/hist_productivity_score.png",
      "why": "Histograms with KDE curves and mean/median lines reveal distribution shape, modality, skewness, and boundary floors.",
      "represents": "Frequency distribution of productivity_score across all 5,000 students.",
      "insights": "Wide approximately normal distribution (Mean = 37.27, Median = 36.86, Std = 16.85, Skewness +0.0897) with 71 students floored at 1.00."
    },
    {
      "id": "hist_exam_score",
      "category": "Histograms",
      "title": "Exam Score Distribution",
      "image": "charts/hist_exam_score.png",
      "why": "Histograms with KDE curves and mean/median lines reveal distribution shape, modality, skewness, and boundary floors.",
      "represents": "Frequency distribution of exam_score across all 5,000 students.",
      "insights": "Moderately right-skewed distribution (Skewness = +0.3761, Mean = 18.80 > Median = 18.01) driven by 456 students floored at the minimum score of 1.00."
    },
    {
      "id": "line_study_prod",
      "category": "Line Charts",
      "title": "Study Hours vs. Productivity Trends",
      "image": "charts/line_study_hours_vs_productivity.png",
      "why": "Grouping continuous hours into ordered intervals turns noisy point clouds into a crisp monotonic trend curve with 95% confidence bands.",
      "represents": "Average productivity score across six ordered daily study-hour brackets.",
      "insights": "Productivity rises steeply and monotonically with study time \u2014 jumping from 18.22 (0\u20132h) up to 62.13 (8h+), more than doubling (+43.91 points)."
    },
    {
      "id": "line_sleep_prod",
      "category": "Line Charts",
      "title": "Sleep Hours vs. Average Productivity",
      "image": "charts/line_sleep_hours_vs_productivity.png",
      "why": "An ordered line trend makes subtle steady gains across sleep durations easy to read alongside narrow confidence intervals.",
      "represents": "Mean productivity score across five nightly sleep-duration intervals.",
      "insights": "Better sleep steadily raises average productivity from 32.58 (4\u20135.5h) to 41.66 (8.5\u201310h) (+9.09 points), while sharply lowering burnout."
    },
    {
      "id": "line_screen_prod",
      "category": "Line Charts",
      "title": "Screen Time vs. Average Productivity",
      "image": "charts/line_screen_time_vs_productivity.png",
      "why": "Shows the downward slope of average productivity as daily screen exposure grows across ordered brackets.",
      "represents": "Mean productivity score across five daily screen-time tiers.",
      "insights": "Average productivity declines steadily from 39.62 (1\u20134h screen time) down to 35.01 (10h+ screen time), a drop of 4.61 points."
    },
    {
      "id": "box_prod_acad",
      "category": "Box Plots",
      "title": "Productivity Score by Academic Level",
      "image": "charts/box_productivity_by_academic.png",
      "why": "Side-by-side boxplots compare medians, IQR spread, and outliers across categories simultaneously.",
      "represents": "Distribution of productivity scores segmented by academic level.",
      "insights": "All three levels share nearly identical medians (~36.7\u201337.0) and IQR bands (~25\u201349), confirming study habits rather than grade level determine productivity."
    },
    {
      "id": "box_exam_gender",
      "category": "Box Plots",
      "title": "Exam Score by Gender",
      "image": "charts/box_exam_by_gender.png",
      "why": "Tests whether exam score medians, dispersion, or tail outliers differ across gender groups.",
      "represents": "Quartiles, median, whiskers, and outlier points of exam_score by gender.",
      "insights": "Exam score distributions are highly similar across Female (median 18.55), Male (median 17.82), and Other (median 17.84), showing minimal gender disparity."
    },
    {
      "id": "box_sleep",
      "category": "Box Plots",
      "title": "Sleep Hours Distribution (Box Plot)",
      "image": "charts/box_sleep_hours.png",
      "why": "Highlights median, middle 50% (IQR), and absence of extreme outliers in nightly sleep.",
      "represents": "Five-number summary of sleep_hours across 5,000 students.",
      "insights": "Median sleep is 7.01 hrs with an IQR of 1.57 hrs (6.24\u20137.81 hrs) and zero IQR outliers (all values lie cleanly within [4.00, 10.00])."
    },
    {
      "id": "box_study",
      "category": "Box Plots",
      "title": "Study Hours Distribution (Box Plot)",
      "image": "charts/box_study_hours.png",
      "why": "Reveals central study workload and identifies upper-tail high-studying outliers above 9.52 hrs.",
      "represents": "Quartiles and upper-whisker outliers of daily study_hours.",
      "insights": "Middle 50% of students study 3.25 to 5.76 hrs/day (Median 4.53 hrs); 17 high-studying outliers exceed 9.52 hrs (up to 11.84 hrs)."
    },
    {
      "id": "box_burnout",
      "category": "Box Plots",
      "title": "Burnout Level Distribution (Box Plot)",
      "image": "charts/box_burnout_level.png",
      "why": "Visualizes spread and both lower/upper tail outliers on the continuous burnout index.",
      "represents": "Quartiles and extreme burnout observations across 5,000 students.",
      "insights": "Burnout centers at Median 45.69 (IQR 35.73\u201355.35) with 17 mild tail outliers (<6.29 or >84.79, max 97.58)."
    },
    {
      "id": "scatter_study_hours_productivity_score",
      "category": "Scatter Plots",
      "title": "Study Hours vs. Productivity Score",
      "image": "charts/scatter_study_vs_productivity.png",
      "why": "Scatter plots with fitted regression lines show point spread, linearity, variance, and correlation direction across all 5,000 observations.",
      "represents": "Joint distribution of study_hours vs. productivity_score with OLS trendline (r = +0.6380).",
      "insights": "Strong positive linear relationship (r = +0.6380): more daily study hours substantially boost student productivity."
    },
    {
      "id": "scatter_self_study_hours_exam_score",
      "category": "Scatter Plots",
      "title": "Self-Study Hours vs. Exam Score",
      "image": "charts/scatter_self_study_vs_exam.png",
      "why": "Scatter plots with fitted regression lines show point spread, linearity, variance, and correlation direction across all 5,000 observations.",
      "represents": "Joint distribution of self_study_hours vs. exam_score with OLS trendline (r = +0.0836).",
      "insights": "Weak positive correlation (r = +0.0836, p = 3.21e-09): independent self-study contributes slightly, far less than focus (r = +0.750) or total study hours (r = +0.513)."
    },
    {
      "id": "scatter_sleep_hours_productivity_score",
      "category": "Scatter Plots",
      "title": "Sleep Hours vs. Productivity Score",
      "image": "charts/scatter_sleep_vs_productivity.png",
      "why": "Scatter plots with fitted regression lines show point spread, linearity, variance, and correlation direction across all 5,000 observations.",
      "represents": "Joint distribution of sleep_hours vs. productivity_score with OLS trendline (r = +0.1497).",
      "insights": "Modest positive linear link (r = +0.1497, p = 1.93e-26): adequate sleep supports productivity directly and strongly prevents burnout (r = -0.4929)."
    },
    {
      "id": "scatter_screen_time_hours_productivity_score",
      "category": "Scatter Plots",
      "title": "Screen Time vs. Productivity Score",
      "image": "charts/scatter_screen_vs_productivity.png",
      "why": "Scatter plots with fitted regression lines show point spread, linearity, variance, and correlation direction across all 5,000 observations.",
      "represents": "Joint distribution of screen_time_hours vs. productivity_score with OLS trendline (r = -0.0900).",
      "insights": "Mild negative trend (r = -0.0900): excessive screen exposure slightly reduces productivity while strongly driving burnout up (r = +0.3407)."
    },
    {
      "id": "scatter_focus_index_productivity_score",
      "category": "Scatter Plots",
      "title": "Focus Index vs. Productivity Score",
      "image": "charts/scatter_focus_vs_productivity.png",
      "why": "Scatter plots with fitted regression lines show point spread, linearity, variance, and correlation direction across all 5,000 observations.",
      "represents": "Joint distribution of focus_index vs. productivity_score with OLS trendline (r = +0.7850).",
      "insights": "Strongest predictor in the entire dataset (r = +0.7850): tight upward band showing sustained attention directly drives productivity."
    },
    {
      "id": "scatter_burnout_level_productivity_score",
      "category": "Scatter Plots",
      "title": "Burnout Level vs. Productivity Score",
      "image": "charts/scatter_burnout_vs_productivity.png",
      "why": "Scatter plots with fitted regression lines show point spread, linearity, variance, and correlation direction across all 5,000 observations.",
      "represents": "Joint distribution of burnout_level vs. productivity_score with OLS trendline (r = -0.2673).",
      "insights": "Clear negative relationship (r = -0.2673, p = 1.47e-82): higher burnout erodes productivity and sharply lowers exam scores (r = -0.408)."
    },
    {
      "id": "heatmap_corr",
      "category": "Heatmap & Diagnostics",
      "title": "Correlation Heatmap Across Numerical Features",
      "image": "charts/heatmap_correlations.png",
      "why": "A lower-triangle correlation heatmap summarizes all 136 pairwise linear relationships in one scannable matrix.",
      "represents": "Pearson correlation coefficients (r from -1 to +1) across the 15 numerical features and 2 binary flags.",
      "insights": "Strongest positive links: productivity_score vs. exam_score (r = +0.89), focus_index vs. productivity_score (+0.78), focus_index vs. exam_score (+0.75), study_hours vs. productivity (+0.64), mental_health_score vs. productivity (+0.63). Strongest negative link: sleep_hours vs. burnout_level (r = -0.49)."
    },
    {
      "id": "extra_outliers",
      "category": "Heatmap & Diagnostics",
      "title": "Outlier Audit: Boxplots of All 15 Numerical Features",
      "image": "charts/extra_outlier_boxplots_grid.png",
      "why": "Small-multiple boxplots inspect IQR boundaries and extreme points across every numerical column simultaneously.",
      "represents": "IQR boxplots for all 15 numerical columns from Step 1 (Data Cleaning).",
      "insights": "Only 10 columns have mild upper/lower IQR outliers (0.16%\u20130.48% of records), all within realistic bounds and safely retained."
    },
    {
      "id": "extra_kde_grid",
      "category": "Heatmap & Diagnostics",
      "title": "Histogram + KDE Grid (All 15 Numerical Features)",
      "image": "charts/extra_distributions_kde_grid.png",
      "why": "Provides a complete comparative visual scan of normality, uniform spread, and skewness across every numerical variable.",
      "represents": "Histograms, KDE curves, Mean (red), and Median (green) lines from Step 2.",
      "insights": "Separates the dataset cleanly into 9 bell-shaped normal-like features, 4 flat uniform features (kurt ~ -1.2), and 2 mildly right-skewed features (gaming_hours, exam_score)."
    },
    {
      "id": "extra_qq",
      "category": "Heatmap & Diagnostics",
      "title": "Normal Q-Q Plots Comparing Distribution Shapes",
      "image": "charts/extra_qq_plots.png",
      "why": "Q-Q plots reveal tail departures from normality that formal large-N p-values can exaggerate or obscure.",
      "represents": "Sample quantiles vs. theoretical normal quantiles for 6 representative columns.",
      "insights": "sleep_hours and focus_index track the red 45-degree normal line closely except at clamped caps; caffeine/exercise show S-shaped uniform tails; gaming_hours/exam_score show floor flattening."
    },
    {
      "id": "extra_scaling",
      "category": "Heatmap & Diagnostics",
      "title": "Feature Scale Comparison: Raw vs. StandardScaler vs. MinMaxScaler",
      "image": "charts/extra_scaling_comparison.png",
      "why": "Demonstrates visually why unscaled features like caffeine (0\u2013499 mg) overwhelm small-scale features like study_hours (0\u201311.8).",
      "represents": "Side-by-side horizontal boxplots before and after scaling on 4 multi-scale features.",
      "insights": "StandardScaler aligns all means to 0 and stds to 1 while keeping outlier structure intact; MinMaxScaler binds every variable cleanly to [0, 1]."
    },
    {
      "id": "extra_transform",
      "category": "Heatmap & Diagnostics",
      "title": "Before vs. After Power Transformation (gaming_hours & exam_score)",
      "image": "charts/extra_transformation_comparison.png",
      "why": "Directly verifies that Yeo-Johnson and Box-Cox pulled right tails closer to symmetry without distorting shape.",
      "represents": "Histogram + KDE distributions before (red) and after (green) transformation.",
      "insights": "Yeo-Johnson cut gaming_hours skewness from +0.4316 to -0.0584; Box-Cox reduced exam_score skewness from +0.3761 to -0.2251."
    },
    {
      "id": "extra_drivers",
      "category": "Heatmap & Diagnostics",
      "title": "Key Drivers Ranked by Correlation with Productivity Score",
      "image": "charts/extra_key_drivers_correlation.png",
      "why": "A sorted horizontal diverging bar chart immediately ranks the strongest positive boosters vs. negative drags on productivity.",
      "represents": "Pearson r of all behavioral, demographic, and psychological features with productivity_score.",
      "insights": "Focus Index (+0.785), Study Hours (+0.638), and Mental Health Score (+0.631) dominate positive productivity; Burnout Level (-0.267), Upcoming Deadlines (-0.140), and Part-Time Jobs (-0.110) act as key drags."
    }
  ],
  "insights": {
    "relationships": [
      {
        "title": "1. Study Hours & Productivity Score",
        "x": "study_hours",
        "y": "productivity_score",
        "pearson_r": 0.638,
        "spearman_rho": 0.6099,
        "p_value": "0.00e+00",
        "strength": "Strong Positive",
        "bottom_quartile_mean": 23.65,
        "top_quartile_mean": 50.76,
        "diff": 27.12,
        "takeaway": "One of the top 3 drivers in the dataset (r = +0.6380). Students in the top quartile of study hours average 50.76 productivity vs. 23.65 in the bottom quartile (+27.12 points)."
      },
      {
        "title": "2. Self-Study Hours & Exam Score",
        "x": "self_study_hours",
        "y": "exam_score",
        "pearson_r": 0.0836,
        "spearman_rho": 0.0887,
        "p_value": "3.21e-09",
        "strength": "Weak Positive",
        "bottom_quartile_mean": 17.42,
        "top_quartile_mean": 20.12,
        "diff": 2.7,
        "takeaway": "Statistically significant yet modest positive correlation (r = +0.0836, p = 3.21e-09; top vs. bottom quartile difference: +2.70 points). Structured study_hours (r = +0.513) and focus_index (r = +0.750) matter far more for exam performance."
      },
      {
        "title": "3. Online Class Hours & Productivity",
        "x": "online_classes_hours",
        "y": "productivity_score",
        "pearson_r": 0.0032,
        "spearman_rho": -0.0024,
        "p_value": "8.20e-01",
        "strength": "Negligible / Very Weak",
        "bottom_quartile_mean": 37.16,
        "top_quartile_mean": 37.29,
        "diff": 0.14,
        "takeaway": "Virtually zero linear correlation (r = +0.0032, p = 8.20e-01; quartile difference +0.14 points). Passive time in online classes alone does not raise productivity unless paired with active focus and study."
      },
      {
        "title": "4. Social Media Usage & Productivity",
        "x": "social_media_hours",
        "y": "productivity_score",
        "pearson_r": -0.0701,
        "spearman_rho": -0.066,
        "p_value": "7.11e-07",
        "strength": "Negligible / Very Weak",
        "bottom_quartile_mean": 38.98,
        "top_quartile_mean": 35.9,
        "diff": -3.09,
        "takeaway": "Direct productivity correlation is mild negative (r = -0.0701, p = 7.11e-07; -3.09 points across quartiles), but social media exerts a strong indirect drag by sharply eroding focus_index (r = -0.3145, p = 3.44e-115)."
      },
      {
        "title": "5. Gaming Hours & Productivity",
        "x": "gaming_hours",
        "y": "productivity_score",
        "pearson_r": -0.0294,
        "spearman_rho": -0.0242,
        "p_value": "3.76e-02",
        "strength": "Negligible / Very Weak",
        "bottom_quartile_mean": 37.73,
        "top_quartile_mean": 35.88,
        "diff": -1.85,
        "takeaway": "Very weak direct correlation with productivity (r = -0.0294, p = 3.76e-02; quartile difference -1.85 points), though heavier gaming noticeably lowers focus_index (r = -0.1768, p = 2.27e-36)."
      },
      {
        "title": "6. Sleep Hours & Productivity",
        "x": "sleep_hours",
        "y": "productivity_score",
        "pearson_r": 0.1497,
        "spearman_rho": 0.1444,
        "p_value": "1.93e-26",
        "strength": "Weak Positive",
        "bottom_quartile_mean": 34.33,
        "top_quartile_mean": 40.7,
        "diff": 6.37,
        "takeaway": "Consistent positive gain (r = +0.1497, p = 1.93e-26; +6.37 points from bottom to top sleep quartile) AND the strongest protective factor against burnout (r = -0.4929)."
      },
      {
        "title": "7. Screen Time & Focus Index",
        "x": "screen_time_hours",
        "y": "focus_index",
        "pearson_r": -0.0083,
        "spearman_rho": -0.0123,
        "p_value": "5.58e-01",
        "strength": "Negligible / Very Weak",
        "bottom_quartile_mean": 29.58,
        "top_quartile_mean": 29.46,
        "diff": -0.12,
        "takeaway": "No direct linear effect on focus_index (r = -0.0083, p = 5.58e-01; quartile difference -0.12), yet high screen time significantly escalates burnout_level (r = +0.3407) and slightly lowers productivity (r = -0.0897) and exam_score (r = -0.132)."
      },
      {
        "title": "8. Exercise Minutes & Productivity",
        "x": "exercise_minutes",
        "y": "productivity_score",
        "pearson_r": 0.0204,
        "spearman_rho": 0.0196,
        "p_value": "1.48e-01",
        "strength": "Negligible / Very Weak",
        "bottom_quartile_mean": 37.3,
        "top_quartile_mean": 38.1,
        "diff": 0.81,
        "takeaway": "Negligible direct link to productivity (r = +0.0204, p = 1.48e-01; quartile difference +0.81 points), while offering a meaningful wellness benefit by lowering burnout_level (r = -0.1573, p = 4.54e-29)."
      },
      {
        "title": "9. Caffeine Intake & Productivity",
        "x": "caffeine_intake_mg",
        "y": "productivity_score",
        "pearson_r": -0.0562,
        "spearman_rho": -0.0543,
        "p_value": "6.95e-05",
        "strength": "Negligible / Very Weak",
        "bottom_quartile_mean": 38.69,
        "top_quartile_mean": 36.02,
        "diff": -2.67,
        "takeaway": "Slight negative correlation with productivity (r = -0.0562, p = 6.95e-05; -2.67 points across quartiles), likely because high caffeine accompanies stress and correlates positively with burnout_level (r = +0.1973)."
      },
      {
        "title": "10. Mental Health Score & Productivity",
        "x": "mental_health_score",
        "y": "productivity_score",
        "pearson_r": 0.6306,
        "spearman_rho": 0.6357,
        "p_value": "0.00e+00",
        "strength": "Strong Positive",
        "bottom_quartile_mean": 24.36,
        "top_quartile_mean": 50.06,
        "diff": 25.71,
        "takeaway": "Major positive impact (r = +0.6306, p = 0.00e+00). Students in the top quartile average 50.06 productivity vs. 24.36 in the bottom quartile (+25.71 points), alongside strong focus gains (r = +0.58)."
      }
    ],
    "top_drivers": [
      {
        "name": "Focus Index -> Productivity",
        "r": "+0.7850"
      },
      {
        "name": "Productivity -> Exam Score",
        "r": "+0.8860"
      },
      {
        "name": "Focus Index -> Exam Score",
        "r": "+0.7500"
      },
      {
        "name": "Study Hours -> Productivity",
        "r": "+0.6380"
      },
      {
        "name": "Mental Health -> Productivity",
        "r": "+0.6306"
      },
      {
        "name": "Sleep Hours -> Burnout Level",
        "r": "-0.4929"
      },
      {
        "name": "Upcoming Deadline -> Burnout Level",
        "r": "+0.5110"
      },
      {
        "name": "Burnout Level -> Exam Score",
        "r": "-0.4080"
      }
    ]
  }
};

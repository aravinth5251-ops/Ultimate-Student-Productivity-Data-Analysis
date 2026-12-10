# Student Productivity AI System

An end-to-end Machine Learning, Explainable AI, and Analytics web application built on the **5,000-record Student Productivity Dataset** (`ultimate_student_productivity_dataset_5000.csv`). Developed as a complete college final-year software and data science project with FastAPI, Scikit-learn, XGBoost, SHAP, ReportLab, and Chart.js.

---

## 1. Project Introduction & Problem Statement

Students balance academic instruction, independent self-study, digital screen time, social media, gaming, sleep, exercise, part-time work, and approaching deadlines. Understanding how these behavioral and well-being factors associate with productivity and academic exam performance requires transparent statistical modeling rather than guesswork.

This system bridges exploratory data science and production software engineering: taking cleaned survey/behavioral data (`5,000` students, `21` original columns), engineering domain-verified features (`28` total columns), training leakage-free supervised regression models, segmenting students via K-Means clustering, generating SHAP explanations, providing supportive rule-based recommendations, enabling live What-If scenario testing, and exporting formatted PDF reports.

---

## 2. Project Objectives

1. **Data Integrity & Feature Engineering:** Preserve `student_id` as the unique key, validate overlapping activity measures before creating derived features, and prevent target leakage.
2. **Dual Regression Modeling:** Predict both `productivity_score` (Model A) and `exam_score` (Model B) by benchmarking 5 candidate algorithms with 5-fold cross-validation (`random_state=42`).
3. **Behavioral Clustering:** Segment students into interpretable behavioral archetypes using standardized K-Means, Elbow Inertia, Silhouette scores, and PCA 2D visualization.
4. **Explainable AI (SHAP):** Surface global and individual student feature contributions relative to baseline expectations.
5. **Actionable Decision Tools:** Deliver prioritized non-judgmental recommendations, an interactive What-If simulator with training-range guardrails, and downloadable ReportLab PDF reports.

---

## 3. Dataset Description

- **Source File:** `backend/data/original.csv` (`5,000` rows &times; `21` columns, `0` duplicates, `0` missing values).
- **Columns:** `student_id`, `age`, `gender`, `academic_level`, `study_hours`, `self_study_hours`, `online_classes_hours`, `social_media_hours`, `gaming_hours`, `sleep_hours`, `screen_time_hours`, `exercise_minutes`, `caffeine_intake_mg`, `part_time_job`, `upcoming_deadline`, `internet_quality`, `mental_health_score`, `focus_index`, `burnout_level`, `productivity_score`, `exam_score`.
- **Engineered Features (`backend/data/engineered.csv`, 28 columns):**
  - `total_study_hours = study_hours + self_study_hours` (verified independent, $r = -0.0039$)
  - `digital_distraction_hours = social_media_hours + gaming_hours`
  - `study_screen_ratio = total_study_hours / max(screen_time_hours, 1e-6)`
  - `study_time_percentage` (normalized against non-overlapping reported daily activities, excluding `screen_time_hours` which overlaps independently in 1,115 rows)
  - `sleep_category` (`Short (<6h)`, `Recommended (6-8h)`, `Extended (>8h)`)
  - `exercise_category` (`Low (<30m)`, `Moderate (30-60m)`, `High (>60m)`)
  - `productivity_category` (`Low (<30)`, `Moderate (30-60)`, `High (>=60)`) — *analytics only; strictly excluded from all ML inputs*

---

## 4. Technologies Used

- **Language & Data Stack:** Python 3.10, Pandas 2.3.3, NumPy 2.2.6, SciPy 1.15.3
- **Machine Learning & Clustering:** Scikit-learn 1.7.2, XGBoost 3.2.0, Joblib 1.5.3
- **Explainable AI:** SHAP 0.49.1 (`LinearExplainer` / `TreeExplainer`)
- **Visualization & Reports:** Matplotlib 3.10.8, Seaborn 0.13.2, ReportLab 5.1.0
- **Backend API:** FastAPI 0.141.1, Uvicorn 0.24.0, Pydantic
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Chart.js 4.4.3 (vendored locally)
- **Testing:** Pytest 9.2.0, HTTPX 0.29.0

---

## 5. System Architecture & Module Overview

```text
student_productivity_ai/
├── backend/
│   ├── main.py                      # FastAPI REST API + Safe static frontend routes
│   ├── config.py                    # Central paths, feature lists, category orders, thresholds
│   ├── train_all.py                 # End-to-end training & artifact generation runner
│   ├── requirements.txt             # Pinned Python dependencies
│   ├── data/                        # original.csv, cleaned.csv, final.csv, engineered.csv
│   ├── preprocessing/
│   │   ├── data_preprocessing.py    # Schema verification, cleaning & Sklearn ColumnTransformer
│   │   └── feature_engineering.py   # Domain checks & leakage-safe feature creation
│   ├── models/
│   │   ├── model_trainer.py         # Shared 80:20 + 5-fold CV trainer & diagnostic plotting
│   │   ├── train_productivity.py    # Model A (productivity_score) training & prediction
│   │   ├── train_exam_score.py      # Model B (exam_score) training & prediction
│   │   ├── clustering.py            # K-Means (Elbow, Silhouette, PCA 2D, dynamic group naming)
│   │   └── saved_models/            # Joblib pipelines (productivity, exam_score, clustering)
│   ├── explainability/
│   │   └── shap_analysis.py         # Global beeswarm/bar plots & per-student SHAP waterfall
│   ├── recommendations/
│   │   └── recommendation_engine.py # Rule-based supportive recommendation generator
│   ├── reports/
│   │   └── pdf_generator.py         # ReportLab automated multi-section student PDF builder
│   └── outputs/                     # metrics.json, cluster_results.csv, cluster_summary.json, shap_results.json
├── frontend/
│   ├── index.html                   # Overview Dashboard
│   ├── style.css & script.js        # Shared sidebar layout, API client & UI helpers
│   ├── pages/                       # 8 interactive pages (Analysis, Prediction, Clustering, SHAP, Recommendations, What-If, Reports, About)
│   └── assets/charts/               # High-DPI Matplotlib, Seaborn & SHAP charts
├── notebooks/
│   └── student_productivity_analysis.ipynb
└── tests/
    └── test_system.py               # End-to-end Pytest suite
```

---

## 6. Algorithms & Model Evaluation Results

Both regression tasks use an **80:20 train-test split (`random_state=42`)**, unified `ColumnTransformer` preprocessing (`StandardScaler` + ordered `OrdinalEncoder` + `OneHotEncoder`), and **5-fold cross-validation**:

- **Model A — Productivity Score Prediction (`productivity_score`, excluding `exam_score`):**
  - Selected Model: **Linear Regression** (highest 5-fold CV $R^2$)
  - **CV $R^2$:** `0.9155` | **Test $R^2$:** `0.9036` | **MAE:** `4.1304` | **RMSE:** `5.0098`
  - Benchmarked against XGBoost (`Test R² = 0.8921`), Gradient Boosting (`0.8913`), Random Forest (`0.8763`), and Decision Tree (`0.8066`).
- **Model B — Exam Score Prediction (`exam_score`, excluding `productivity_score`):**
  - Selected Model: **Linear Regression** (highest 5-fold CV $R^2$)
  - **CV $R^2$:** `0.8033` | **Test $R^2$:** `0.7782` | **MAE:** `4.3645` | **RMSE:** `5.4974`
  - Benchmarked against Gradient Boosting (`Test R² = 0.7757`), XGBoost (`0.7748`), Random Forest (`0.7547`), and Decision Tree (`0.6668`).
- **Student Clustering (K-Means, `K = 3`):**
  - Selected at the Elbow inflection (`K=2` Silhouette `0.1850`; `K=3` Silhouette `0.1258`) for clear 3-tier interpretability:
    1. **High Productivity Group** (`1,686` students, `33.72%`, mean productivity `54.27`, mean exam `30.06`)
    2. **Moderate Productivity Group** (`1,646` students, `32.92%`, mean productivity `35.12`, mean exam `17.32`)
    3. **Improvement Opportunity Group** (`1,668` students, `33.36%`, mean productivity `22.20`, mean exam `8.89`)

---

## 7. Installation & Running the Application

### Install Dependencies
```powershell
cd student_productivity_ai
pip install -r backend/requirements.txt
```

### Train Models & Regenerate Artifacts (Optional — Already Pre-Trained)
```powershell
python -m backend.train_all
```

### Start the FastAPI Backend & Web Application
```powershell
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### Open the Frontend & API Docs
- **Web Dashboard:** `http://127.0.0.1:8000/`
- **Interactive Swagger API Docs:** `http://127.0.0.1:8000/docs`

### Available REST Endpoints
- `GET /api/dashboard` — KPIs, clusters, and model comparison metrics
- `GET /api/dataset-summary` — Feature stats and documented feature engineering checks
- `GET /api/students` — Paginated & searchable student listing
- `GET /api/student/{student_id}` — Full profile, predictions, cluster, and recommendations
- `POST /api/predict/productivity` & `POST /api/predict/exam` — Live inference endpoints
- `GET /api/clusters` — Elbow/Silhouette curves, profiles, and PCA 2D sample points
- `GET /api/shap/{student_id}` & `GET /api/shap-global` — Global and student-level SHAP attributions
- `GET /api/recommendations/{student_id}` — Prioritized rule-based recommendations
- `POST /api/what-if` — Hypothetical feature simulation with training-range warnings
- `POST /api/report/{student_id}` — Automated ReportLab PDF download

---

## 8. Running Tests

Run the full 11-module Pytest integration test suite (covering dataset integrity, feature engineering, anti-leakage checks, regression, clustering, SHAP, recommendations, What-If, ReportLab PDFs, error handling, and all frontend pages):

```powershell
pytest -v tests/test_system.py
```

---

## 9. Ethical & Analytical Disclaimers
- Predictions, cluster assignments, and SHAP values reflect statistical associations learned from the dataset and **do not establish causation or guarantee academic outcomes**.
- `mental_health_score` is a non-clinical self-reported rating (`1–10`) and must **never** be interpreted as a medical diagnosis.

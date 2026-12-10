# Ultimate-Student-Productivity-Data-Analysis
Analyzes Students Study habits, Productivity levels and academic performance to identify factors affecting learning outcomes

---

## Repository Contents

1. **Data Cleaning, Standardization, Transformation & Encoding Pipeline**
   - Raw Dataset: `ultimate_student_productivity_dataset_5000.csv` (5,000 rows × 21 columns)
   - Notebook: `student_productivity_data_preprocessing.ipynb` & `Students Activity.ipynb`
   - Processed Outputs: `student_productivity_cleaned.csv`, `student_productivity_standardized.csv`, `student_productivity_transformed.csv`, `student_productivity_encoded.csv`, `student_productivity_final.csv`

2. **Exploratory Data Analysis Static Dashboard (Root)**
   - `index.html`, `styles.css`, `app.js`, `dashboard_data.js`, `charts/` (36 Matplotlib & Seaborn visualizations)

3. **Student Productivity AI System (`student_productivity_ai/`)**
   - Full-stack FastAPI + Scikit-learn + XGBoost + SHAP + K-Means + ReportLab PDF + 9-page Chart.js dashboard.
   - See `student_productivity_ai/README.md` for detailed documentation and test commands.

4. **Dynamic CSV Analytics Web App (`student_productivity_analytics/`)**
   - Full-stack **React + TypeScript + Vite + Tailwind CSS + Recharts + FastAPI** application supporting arbitrary CSV upload, cleaning, statistics, standardization, transformation, categorical encoding, interactive Recharts visualizations, automated insights, and CSV exports.
   - See `student_productivity_analytics/README.md` to run locally.

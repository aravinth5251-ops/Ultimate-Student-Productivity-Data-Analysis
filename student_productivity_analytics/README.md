# Student Productivity Analytics Web Application

A dynamic full-stack **React + TypeScript + Vite + Tailwind CSS + Recharts + FastAPI** data analytics platform that lets users upload any compatible student CSV dataset (or load the 5,000-row sample dataset), inspect schema & data quality, clean duplicates/missing values/outliers, compute descriptive statistics & correlation matrices, scale numerical columns, perform feature transformations, encode categorical features, build interactive Recharts visualizations, generate automated insights, and download processed CSVs at every stage.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React
- **Backend:** FastAPI, Pandas, NumPy, SciPy, Scikit-learn

## How to Run

### 1. Start the FastAPI Backend (Port `8000`)
```powershell
cd "c:\Users\HP\OneDrive\Desktop\Student Productivity\student_productivity_analytics"
$env:PYTHONPATH = "."
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### 2. Start the Vite Frontend (Port `5173`)
```powershell
cd "c:\Users\HP\OneDrive\Desktop\Student Productivity\student_productivity_analytics\frontend"
npm.cmd install
npm.cmd run dev -- --host 127.0.0.1 --port 5173
```

### 3. Open in Browser
- **Frontend Web App:** http://localhost:5173/ (or http://127.0.0.1:5173/)
- **FastAPI Swagger Docs:** http://127.0.0.1:8000/docs

## Running Tests
```powershell
cd "c:\Users\HP\OneDrive\Desktop\Student Productivity\student_productivity_analytics"
$env:PYTHONPATH = "."
python -m pytest -v tests/test_analytics_api.py
```

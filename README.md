# ChurnAI — Predict. Understand. Retain.

An AI-powered Customer Churn Prediction web application built with **React, TypeScript, Tailwind CSS, Framer Motion, Recharts**, and a **Python Flask** backend powered by your pre-trained Scikit-learn pipelines.

## Project Structure

```
Customer_Churn_Prediction/
├── backend/
│   ├── app.py                 # Flask API (loads models/best_churn_model.pkl & CSV)
│   └── requirements.txt       # Python backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI components (Navbar, GlassCard, etc.)
│   │   ├── pages/             # Home, Dashboard, Predict, Results, Models
│   │   ├── services/api.ts    # Typed API client
│   │   └── types/churn.ts     # TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts         # Proxies /api requests to Flask on port 5000
├── models/
│   ├── best_churn_model.pkl
│   ├── logistic_regression_pipeline.pkl
│   ├── decision_tree_pipeline.pkl
│   ├── random_forest_pipeline.pkl
│   ├── knn_pipeline.pkl
│   └── svm_pipeline.pkl
├── Customer_Churn_Prediction_Notebook.ipynb
└── WA_Fn-UseC_-Telco-Customer-Churn.csv
```

## Running Locally

### 1. Start the Flask Backend (Port 5000)

```powershell
cd backend
pip install -r requirements.txt
python app.py
```

The API will start at `http://127.0.0.1:5000`.

### 2. Start the React Frontend (Port 5173)

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies all `/api/*` requests to the Flask backend.

## API Endpoints

- `GET /api/health` — Backend & model health check
- `GET /api/dashboard` — Real dataset statistics & chart data from `WA_Fn-UseC_-Telco-Customer-Churn.csv`
- `GET /api/models` — Real evaluation metrics & confusion matrices for all 5 saved models
- `POST /api/predict` — Real-time churn prediction & probability using `models/best_churn_model.pkl`

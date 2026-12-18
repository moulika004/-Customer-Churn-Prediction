"""ChurnAI Flask Backend API.

Loads the pre-trained scikit-learn pipeline from ../models/best_churn_model.pkl,
computes real dataset statistics from ../WA_Fn-UseC_-Telco-Customer-Churn.csv,
and evaluates all five saved model pipelines on the exact notebook test split.
"""

from __future__ import annotations

import pickle
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "WA_Fn-UseC_-Telco-Customer-Churn.csv"
MODELS_DIR = BASE_DIR / "models"
BEST_MODEL_PATH = MODELS_DIR / "best_churn_model.pkl"

MODEL_FILES: dict[str, Path] = {
    "Logistic Regression": MODELS_DIR / "logistic_regression_pipeline.pkl",
    "Decision Tree": MODELS_DIR / "decision_tree_pipeline.pkl",
    "Random Forest": MODELS_DIR / "random_forest_pipeline.pkl",
    "KNN": MODELS_DIR / "knn_pipeline.pkl",
    "SVM": MODELS_DIR / "svm_pipeline.pkl",
}

EXPECTED_FEATURES = [
    "gender",
    "SeniorCitizen",
    "Partner",
    "Dependents",
    "tenure",
    "PhoneService",
    "MultipleLines",
    "InternetService",
    "OnlineSecurity",
    "OnlineBackup",
    "DeviceProtection",
    "TechSupport",
    "StreamingTV",
    "StreamingMovies",
    "Contract",
    "PaperlessBilling",
    "PaymentMethod",
    "MonthlyCharges",
    "TotalCharges",
]

ALLOWED_CATEGORICAL_VALUES: dict[str, list[str]] = {
    "gender": ["Female", "Male"],
    "Partner": ["Yes", "No"],
    "Dependents": ["Yes", "No"],
    "PhoneService": ["Yes", "No"],
    "MultipleLines": ["No phone service", "No", "Yes"],
    "InternetService": ["DSL", "Fiber optic", "No"],
    "OnlineSecurity": ["No", "Yes", "No internet service"],
    "OnlineBackup": ["No", "Yes", "No internet service"],
    "DeviceProtection": ["No", "Yes", "No internet service"],
    "TechSupport": ["No", "Yes", "No internet service"],
    "StreamingTV": ["No", "Yes", "No internet service"],
    "StreamingMovies": ["No", "Yes", "No internet service"],
    "Contract": ["Month-to-month", "One year", "Two year"],
    "PaperlessBilling": ["Yes", "No"],
    "PaymentMethod": [
        "Electronic check",
        "Mailed check",
        "Bank transfer (automatic)",
        "Credit card (automatic)",
    ],
}

app = Flask(__name__)
CORS(app)


def _load_pickle(path: Path) -> Any:
    if not path.exists():
        raise FileNotFoundError(f"Required model file not found: {path}")
    with open(path, "rb") as file:
        return pickle.load(file)


def _compute_dashboard_stats(df: pd.DataFrame) -> dict[str, Any]:
    """Compute real summary statistics and chart series from the Telco CSV."""
    total_customers = int(len(df))
    churned_customers = int((df["Churn"] == "Yes").sum())
    retained_customers = int((df["Churn"] == "No").sum())
    churn_rate = round((churned_customers / total_customers) * 100, 2)
    retention_rate = round((retained_customers / total_customers) * 100, 2)

    df_work = df.copy()
    df_work["TotalChargesNum"] = pd.to_numeric(df_work["TotalCharges"], errors="coerce")

    # 1. Churn distribution donut
    churn_distribution = [
        {"name": "Retained", "value": retained_customers, "percentage": retention_rate},
        {"name": "Churned", "value": churned_customers, "percentage": churn_rate},
    ]

    # 2. Churn by Contract Type
    contract_order = ["Month-to-month", "One year", "Two year"]
    churn_by_contract = []
    for contract in contract_order:
        sub = df_work[df_work["Contract"] == contract]
        retained = int((sub["Churn"] == "No").sum())
        churned = int((sub["Churn"] == "Yes").sum())
        total = int(len(sub))
        churn_by_contract.append(
            {
                "contract": contract,
                "Retained": retained,
                "Churned": churned,
                "total": total,
                "churnRate": round((churned / total) * 100, 2) if total else 0.0,
            }
        )

    # 3. Churn by Payment Method
    payment_order = [
        "Electronic check",
        "Mailed check",
        "Bank transfer (automatic)",
        "Credit card (automatic)",
    ]
    short_payment_labels = {
        "Electronic check": "Electronic Check",
        "Mailed check": "Mailed Check",
        "Bank transfer (automatic)": "Bank Transfer (Auto)",
        "Credit card (automatic)": "Credit Card (Auto)",
    }
    churn_by_payment = []
    for method in payment_order:
        sub = df_work[df_work["PaymentMethod"] == method]
        retained = int((sub["Churn"] == "No").sum())
        churned = int((sub["Churn"] == "Yes").sum())
        total = int(len(sub))
        churn_by_payment.append(
            {
                "method": short_payment_labels.get(method, method),
                "fullMethod": method,
                "Retained": retained,
                "Churned": churned,
                "total": total,
                "churnRate": round((churned / total) * 100, 2) if total else 0.0,
            }
        )

    # 4. Customer Tenure Distribution (12-month buckets)
    tenure_bins = [-1, 12, 24, 36, 48, 60, 72]
    tenure_labels = ["0-12 mo", "13-24 mo", "25-36 mo", "37-48 mo", "49-60 mo", "61-72 mo"]
    df_work["TenureGroup"] = pd.cut(
        df_work["tenure"], bins=tenure_bins, labels=tenure_labels
    )
    tenure_distribution = []
    for label in tenure_labels:
        sub = df_work[df_work["TenureGroup"] == label]
        retained = int((sub["Churn"] == "No").sum())
        churned = int((sub["Churn"] == "Yes").sum())
        total = int(len(sub))
        tenure_distribution.append(
            {
                "range": label,
                "Retained": retained,
                "Churned": churned,
                "total": total,
                "churnRate": round((churned / total) * 100, 2) if total else 0.0,
            }
        )

    # 5. Monthly Charges Analysis
    charge_bins = [0, 35, 55, 75, 95, 130]
    charge_labels = ["$18-$35", "$35-$55", "$55-$75", "$75-$95", "$95-$120"]
    df_work["ChargeGroup"] = pd.cut(
        df_work["MonthlyCharges"], bins=charge_bins, labels=charge_labels
    )
    monthly_charges_analysis = []
    for label in charge_labels:
        sub = df_work[df_work["ChargeGroup"] == label]
        retained = int((sub["Churn"] == "No").sum())
        churned = int((sub["Churn"] == "Yes").sum())
        total = int(len(sub))
        monthly_charges_analysis.append(
            {
                "bracket": label,
                "Retained": retained,
                "Churned": churned,
                "total": total,
                "churnRate": round((churned / total) * 100, 2) if total else 0.0,
            }
        )

    churned_df = df_work[df_work["Churn"] == "Yes"]
    retained_df = df_work[df_work["Churn"] == "No"]

    return {
        "summary": {
            "total_customers": total_customers,
            "churned_customers": churned_customers,
            "retained_customers": retained_customers,
            "churn_rate": churn_rate,
            "retention_rate": retention_rate,
            "avg_monthly_charges": round(float(df_work["MonthlyCharges"].mean()), 2),
            "avg_tenure": round(float(df_work["tenure"].mean()), 1),
            "avg_monthly_charges_churned": round(float(churned_df["MonthlyCharges"].mean()), 2),
            "avg_monthly_charges_retained": round(float(retained_df["MonthlyCharges"].mean()), 2),
            "avg_tenure_churned": round(float(churned_df["tenure"].mean()), 1),
            "avg_tenure_retained": round(float(retained_df["tenure"].mean()), 1),
        },
        "churn_distribution": churn_distribution,
        "churn_by_contract": churn_by_contract,
        "churn_by_payment": churn_by_payment,
        "tenure_distribution": tenure_distribution,
        "monthly_charges_analysis": monthly_charges_analysis,
    }


def _compute_model_metrics(df: pd.DataFrame) -> dict[str, Any]:
    """Evaluate all five saved model pipelines on the exact notebook train/test split."""
    df_clean = df.drop_duplicates().copy()
    df_clean["TotalCharges"] = pd.to_numeric(df_clean["TotalCharges"], errors="coerce")
    if "customerID" in df_clean.columns:
        df_clean = df_clean.drop(columns=["customerID"])

    X = df_clean.drop(columns=["Churn"])
    y = df_clean["Churn"].map({"No": 0, "Yes": 1})

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    models_list = []
    for name, path in MODEL_FILES.items():
        pipeline = _load_pickle(path)
        preds = pipeline.predict(X_test)
        cm = confusion_matrix(y_test, preds, labels=[0, 1])

        acc = float(accuracy_score(y_test, preds))
        prec = float(precision_score(y_test, preds, zero_division=0))
        rec = float(recall_score(y_test, preds, zero_division=0))
        f1 = float(f1_score(y_test, preds, zero_division=0))

        models_list.append(
            {
                "name": name,
                "accuracy": round(acc, 4),
                "precision": round(prec, 4),
                "recall": round(rec, 4),
                "f1_score": round(f1, 4),
                "confusion_matrix": {
                    "tn": int(cm[0][0]),
                    "fp": int(cm[0][1]),
                    "fn": int(cm[1][0]),
                    "tp": int(cm[1][1]),
                    "matrix": cm.tolist(),
                },
            }
        )

    models_list.sort(key=lambda item: item["f1_score"], reverse=True)
    best_model_name = models_list[0]["name"]

    return {
        "best_model": best_model_name,
        "selection_criterion": "Highest Test F1-Score",
        "split_info": {
            "total_rows": int(len(df_clean)),
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
            "test_size": 0.20,
            "random_state": 42,
            "stratified": True,
        },
        "models": models_list,
    }


def _generate_retention_actions(
    customer: dict[str, Any], churn_probability: float
) -> list[dict[str, str]]:
    """Build actionable retention recommendations grounded in the customer's profile."""
    actions: list[dict[str, str]] = []

    if customer["Contract"] == "Month-to-month":
        actions.append(
            {
                "title": "Incentivize Annual Contract Upgrade",
                "description": (
                    "Month-to-month subscribers have the highest churn rate in the Telco dataset. "
                    "Offer a 15-20% loyalty discount or 1-month credit to transition to a 1-year or 2-year plan."
                ),
                "priority": "High",
            }
        )

    if customer["PaymentMethod"] == "Electronic check":
        actions.append(
            {
                "title": "Encourage Automatic Payment Enrollment",
                "description": (
                    "Electronic check users exhibit elevated churn compared to auto-pay customers. "
                    "Provide a $5/month bill credit for switching to automatic bank transfer or credit card."
                ),
                "priority": "High",
            }
        )

    if customer["InternetService"] == "Fiber optic" and customer["MonthlyCharges"] >= 75:
        actions.append(
            {
                "title": "Optimize High-Tier Fiber Pricing Bundle",
                "description": (
                    "Fiber optic plans with monthly charges above $75 show increased price sensitivity. "
                    "Review bundle discounts or offer a complimentary speed/service perk to improve perceived value."
                ),
                "priority": "High",
            }
        )

    if customer["InternetService"] != "No" and (
        customer["OnlineSecurity"] == "No" or customer["TechSupport"] == "No"
    ):
        actions.append(
            {
                "title": "Bundle Online Security & Tech Support",
                "description": (
                    "Customers without Online Security or Tech Support churn at significantly higher rates. "
                    "Offer a free 3-month trial of Security + Priority Tech Support to increase stickiness."
                ),
                "priority": "Medium",
            }
        )

    if customer["tenure"] <= 12:
        actions.append(
            {
                "title": "Early-Tenure Onboarding Check-In",
                "description": (
                    "Customers within their first 12 months are in the highest-risk lifecycle window. "
                    "Schedule a proactive customer success check-in and share personalized usage tips."
                ),
                "priority": "High" if churn_probability >= 0.5 else "Medium",
            }
        )

    if not actions:
        if churn_probability >= 0.5:
            actions.append(
                {
                    "title": "Proactive Retention Outreach",
                    "description": (
                        "Schedule a personalized account review with a retention specialist to address "
                        "service satisfaction and offer tailored loyalty benefits."
                    ),
                    "priority": "High",
                }
            )
        else:
            actions.append(
                {
                    "title": "Maintain Loyalty & Cross-Sell Gently",
                    "description": (
                        "Customer exhibits strong retention signals. Enroll in VIP loyalty rewards "
                        "and periodically highlight value-add services without disrupting current pricing."
                    ),
                    "priority": "Low",
                }
            )

    return actions[:4]


# Load model and precompute dataset/model analytics once at startup
BEST_MODEL = _load_pickle(BEST_MODEL_PATH)
RAW_DF = pd.read_csv(DATASET_PATH)
DASHBOARD_CACHE = _compute_dashboard_stats(RAW_DF)
MODELS_CACHE = _compute_model_metrics(RAW_DF)


@app.get("/api/health")
def health_check():
    return jsonify(
        {
            "status": "ok",
            "model_loaded": BEST_MODEL is not None,
            "best_model": MODELS_CACHE["best_model"],
            "dataset_rows": int(len(RAW_DF)),
        }
    )


@app.get("/api/dashboard")
def get_dashboard():
    return jsonify(DASHBOARD_CACHE)


@app.get("/api/models")
def get_models():
    return jsonify(MODELS_CACHE)


@app.post("/api/predict")
def predict_churn():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid JSON payload. Expected a JSON object."}), 400

    missing_fields = [field for field in EXPECTED_FEATURES if field not in payload]
    if missing_fields:
        return (
            jsonify(
                {
                    "error": "Missing required customer feature(s).",
                    "missing_fields": missing_fields,
                }
            ),
            400,
        )

    cleaned: dict[str, Any] = {}

    # Validate categorical features
    for field, allowed in ALLOWED_CATEGORICAL_VALUES.items():
        value = payload.get(field)
        if not isinstance(value, str) or value not in allowed:
            return (
                jsonify(
                    {
                        "error": f"Invalid value for '{field}'. Expected one of: {allowed}",
                        "field": field,
                    }
                ),
                400,
            )
        cleaned[field] = value

    # Validate numeric features
    try:
        senior_citizen = int(payload["SeniorCitizen"])
        if senior_citizen not in (0, 1):
            raise ValueError("SeniorCitizen must be 0 or 1")
        cleaned["SeniorCitizen"] = senior_citizen
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid 'SeniorCitizen'. Must be 0 or 1."}), 400

    try:
        tenure = int(float(payload["tenure"]))
        if tenure < 0 or tenure > 120:
            raise ValueError("tenure out of range")
        cleaned["tenure"] = tenure
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid 'tenure'. Must be a non-negative integer (0-120)."}), 400

    try:
        monthly_charges = float(payload["MonthlyCharges"])
        if monthly_charges < 0 or monthly_charges > 500:
            raise ValueError("MonthlyCharges out of range")
        cleaned["MonthlyCharges"] = round(monthly_charges, 2)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid 'MonthlyCharges'. Must be a non-negative number."}), 400

    raw_total = payload.get("TotalCharges")
    if raw_total is None or str(raw_total).strip() == "":
        cleaned["TotalCharges"] = np.nan
    else:
        try:
            total_charges = float(raw_total)
            if total_charges < 0:
                raise ValueError("TotalCharges negative")
            cleaned["TotalCharges"] = round(total_charges, 2)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid 'TotalCharges'. Must be a non-negative number."}), 400

    # Build DataFrame with exact column order used during training
    input_df = pd.DataFrame([cleaned], columns=EXPECTED_FEATURES)

    try:
        prediction_int = int(BEST_MODEL.predict(input_df)[0])
        if hasattr(BEST_MODEL, "predict_proba"):
            probabilities = BEST_MODEL.predict_proba(input_df)[0]
            stay_prob = float(probabilities[0])
            churn_prob = float(probabilities[1])
        else:
            churn_prob = 1.0 if prediction_int == 1 else 0.0
            stay_prob = 1.0 - churn_prob
    except Exception as exc:
        return jsonify({"error": f"Model inference failed: {str(exc)}"}), 500

    churn_pct = round(churn_prob * 100, 2)
    stay_pct = round(stay_prob * 100, 2)

    if churn_pct >= 60:
        risk_level = "High Risk"
    elif churn_pct >= 30:
        risk_level = "Medium Risk"
    else:
        risk_level = "Low Risk"

    prediction_label = "Likely to Churn" if prediction_int == 1 else "Likely to Stay"
    retention_actions = _generate_retention_actions(cleaned, churn_prob)

    return jsonify(
        {
            "prediction": prediction_label,
            "prediction_class": prediction_int,
            "churn_probability": churn_pct,
            "stay_probability": stay_pct,
            "risk_level": risk_level,
            "model_used": MODELS_CACHE["best_model"],
            "customer_details": {
                **cleaned,
                "TotalCharges": None if pd.isna(cleaned["TotalCharges"]) else cleaned["TotalCharges"],
            },
            "retention_actions": retention_actions,
        }
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

export type PageId = 'home' | 'dashboard' | 'predict' | 'results' | 'models';

export interface CustomerInput {
  gender: 'Female' | 'Male';
  SeniorCitizen: 0 | 1;
  Partner: 'Yes' | 'No';
  Dependents: 'Yes' | 'No';
  tenure: number;
  PhoneService: 'Yes' | 'No';
  MultipleLines: 'No phone service' | 'No' | 'Yes';
  InternetService: 'DSL' | 'Fiber optic' | 'No';
  OnlineSecurity: 'No' | 'Yes' | 'No internet service';
  OnlineBackup: 'No' | 'Yes' | 'No internet service';
  DeviceProtection: 'No' | 'Yes' | 'No internet service';
  TechSupport: 'No' | 'Yes' | 'No internet service';
  StreamingTV: 'No' | 'Yes' | 'No internet service';
  StreamingMovies: 'No' | 'Yes' | 'No internet service';
  Contract: 'Month-to-month' | 'One year' | 'Two year';
  PaperlessBilling: 'Yes' | 'No';
  PaymentMethod:
    | 'Electronic check'
    | 'Mailed check'
    | 'Bank transfer (automatic)'
    | 'Credit card (automatic)';
  MonthlyCharges: number;
  TotalCharges: number | '';
}

export interface RetentionAction {
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface PredictionResponse {
  prediction: 'Likely to Churn' | 'Likely to Stay';
  prediction_class: 0 | 1;
  churn_probability: number;
  stay_probability: number;
  risk_level: 'Low Risk' | 'Medium Risk' | 'High Risk';
  model_used: string;
  customer_details: CustomerInput;
  retention_actions: RetentionAction[];
}

export interface DashboardSummary {
  total_customers: number;
  churned_customers: number;
  retained_customers: number;
  churn_rate: number;
  retention_rate: number;
  avg_monthly_charges: number;
  avg_tenure: number;
  avg_monthly_charges_churned: number;
  avg_monthly_charges_retained: number;
  avg_tenure_churned: number;
  avg_tenure_retained: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  churn_distribution: Array<{ name: string; value: number; percentage: number }>;
  churn_by_contract: Array<{
    contract: string;
    Retained: number;
    Churned: number;
    total: number;
    churnRate: number;
  }>;
  churn_by_payment: Array<{
    method: string;
    fullMethod: string;
    Retained: number;
    Churned: number;
    total: number;
    churnRate: number;
  }>;
  tenure_distribution: Array<{
    range: string;
    Retained: number;
    Churned: number;
    total: number;
    churnRate: number;
  }>;
  monthly_charges_analysis: Array<{
    bracket: string;
    Retained: number;
    Churned: number;
    total: number;
    churnRate: number;
  }>;
}

export interface ConfusionMatrixData {
  tn: number;
  fp: number;
  fn: number;
  tp: number;
  matrix: number[][];
}

export interface ModelMetric {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  confusion_matrix: ConfusionMatrixData;
}

export interface ModelsEvaluationData {
  best_model: string;
  selection_criterion: string;
  split_info: {
    total_rows: number;
    train_rows: number;
    test_rows: number;
    test_size: number;
    random_state: number;
    stratified: boolean;
  };
  models: ModelMetric[];
}

export interface HealthData {
  status: string;
  model_loaded: boolean;
  best_model: string;
  dataset_rows: number;
}

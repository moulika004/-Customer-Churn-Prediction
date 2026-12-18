import type {
  CustomerInput,
  DashboardData,
  HealthData,
  ModelsEvaluationData,
  PredictionResponse,
} from '../types/churn';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const churnApi = {
  getHealth: () => requestJson<HealthData>('/api/health'),
  getDashboard: () => requestJson<DashboardData>('/api/dashboard'),
  getModels: () => requestJson<ModelsEvaluationData>('/api/models'),
  predictChurn: (payload: CustomerInput) =>
    requestJson<PredictionResponse>('/api/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CreditCard,
  Loader2,
  Shield,
  Sparkles,
  User,
  Wifi,
  Zap,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { churnApi } from '../services/api';
import type { CustomerInput, PredictionResponse } from '../types/churn';

interface PredictPageProps {
  initialInput: CustomerInput;
  onPredictionComplete: (input: CustomerInput, result: PredictionResponse) => void;
}

const HIGH_RISK_PRESET: CustomerInput = {
  gender: 'Female',
  SeniorCitizen: 0,
  Partner: 'No',
  Dependents: 'No',
  tenure: 2,
  PhoneService: 'Yes',
  MultipleLines: 'No',
  InternetService: 'Fiber optic',
  OnlineSecurity: 'No',
  OnlineBackup: 'No',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'Yes',
  StreamingMovies: 'Yes',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 95.5,
  TotalCharges: 191.0,
};

const LOYAL_PRESET: CustomerInput = {
  gender: 'Male',
  SeniorCitizen: 0,
  Partner: 'Yes',
  Dependents: 'Yes',
  tenure: 64,
  PhoneService: 'Yes',
  MultipleLines: 'Yes',
  InternetService: 'DSL',
  OnlineSecurity: 'Yes',
  OnlineBackup: 'Yes',
  DeviceProtection: 'Yes',
  TechSupport: 'Yes',
  StreamingTV: 'No',
  StreamingMovies: 'No',
  Contract: 'Two year',
  PaperlessBilling: 'No',
  PaymentMethod: 'Bank transfer (automatic)',
  MonthlyCharges: 66.4,
  TotalCharges: 4249.6,
};

const selectClass =
  'w-full rounded-xl border border-white/10 bg-[#0b112b] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25';

const inputClass =
  'w-full rounded-xl border border-white/10 bg-[#0b112b] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25';

const labelClass = 'mb-1.5 block text-xs font-medium text-slate-300';

export function PredictPage({
  initialInput,
  onPredictionComplete,
}: PredictPageProps) {
  const [form, setForm] = useState<CustomerInput>(initialInput);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = <K extends keyof CustomerInput>(
    key: K,
    value: CustomerInput[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };

      // Recalculate TotalCharges whenever tenure or MonthlyCharges changes
      if (key === 'tenure' || key === 'MonthlyCharges') {
        const safeTenure = Number.isFinite(next.tenure) ? Math.max(0, next.tenure) : 0;
        const safeMonthly = Number.isFinite(next.MonthlyCharges)
          ? Math.max(0, next.MonthlyCharges)
          : 0;
        next.TotalCharges = Number((safeTenure * safeMonthly).toFixed(2));
      }

      if (key === 'PhoneService' && value === 'No') {
        next.MultipleLines = 'No phone service';
      } else if (
        key === 'PhoneService' &&
        value === 'Yes' &&
        prev.MultipleLines === 'No phone service'
      ) {
        next.MultipleLines = 'No';
      }

      if (key === 'InternetService' && value === 'No') {
        next.OnlineSecurity = 'No internet service';
        next.OnlineBackup = 'No internet service';
        next.DeviceProtection = 'No internet service';
        next.TechSupport = 'No internet service';
        next.StreamingTV = 'No internet service';
        next.StreamingMovies = 'No internet service';
      } else if (
        key === 'InternetService' &&
        value !== 'No' &&
        prev.InternetService === 'No'
      ) {
        next.OnlineSecurity = 'No';
        next.OnlineBackup = 'No';
        next.DeviceProtection = 'No';
        next.TechSupport = 'No';
        next.StreamingTV = 'No';
        next.StreamingMovies = 'No';
      }

      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const payload: CustomerInput = {
      ...form,
      TotalCharges:
        form.TotalCharges === ''
          ? Number((form.tenure * form.MonthlyCharges).toFixed(2))
          : form.TotalCharges,
    };
    try {
      const result = await churnApi.predictChurn(payload);
      onPredictionComplete(payload, result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 py-6">
      {/* Header & Presets */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
            Real-Time ML Inference
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">
            Predict Customer Churn
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Enter all 19 customer features to run inference through{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-purple-200">
              best_churn_model.pkl
            </code>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setForm(HIGH_RISK_PRESET)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-pink-500/30 bg-pink-500/10 px-3.5 py-2 text-xs font-medium text-pink-200 transition-colors hover:bg-pink-500/20"
          >
            <Zap className="h-3.5 w-3.5" />
            Load High-Risk Sample
          </button>
          <button
            type="button"
            onClick={() => setForm(LOYAL_PRESET)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3.5 py-2 text-xs font-medium text-blue-200 transition-colors hover:bg-blue-500/20"
          >
            <Shield className="h-3.5 w-3.5" />
            Load Loyal Sample
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 1. Demographics */}
          <GlassCard glow="purple" hover={false} className="p-6">
            <div className="mb-5 flex items-center gap-2.5 border-b border-white/10 pb-3.5">
              <User className="h-5 w-5 text-purple-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                Customer Demographics
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Gender</label>
                <select
                  className={selectClass}
                  value={form.gender}
                  onChange={(e) =>
                    updateField('gender', e.target.value as CustomerInput['gender'])
                  }
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Senior Citizen</label>
                <select
                  className={selectClass}
                  value={form.SeniorCitizen}
                  onChange={(e) =>
                    updateField('SeniorCitizen', Number(e.target.value) as 0 | 1)
                  }
                >
                  <option value={0}>No (0)</option>
                  <option value={1}>Yes (1)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Partner</label>
                <select
                  className={selectClass}
                  value={form.Partner}
                  onChange={(e) =>
                    updateField('Partner', e.target.value as CustomerInput['Partner'])
                  }
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Dependents</label>
                <select
                  className={selectClass}
                  value={form.Dependents}
                  onChange={(e) =>
                    updateField('Dependents', e.target.value as CustomerInput['Dependents'])
                  }
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </GlassCard>

          {/* 2. Contract & Billing */}
          <GlassCard glow="blue" hover={false} className="p-6">
            <div className="mb-5 flex items-center gap-2.5 border-b border-white/10 pb-3.5">
              <CreditCard className="h-5 w-5 text-blue-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                Account, Contract & Billing
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Tenure (Months: 0–72)</label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  required
                  className={inputClass}
                  value={form.tenure}
                  onChange={(e) => updateField('tenure', Number(e.target.value))}
                />
              </div>

              <div>
                <label className={labelClass}>Contract</label>
                <select
                  className={selectClass}
                  value={form.Contract}
                  onChange={(e) =>
                    updateField('Contract', e.target.value as CustomerInput['Contract'])
                  }
                >
                  <option value="Month-to-month">Month-to-month</option>
                  <option value="One year">One year</option>
                  <option value="Two year">Two year</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Paperless Billing</label>
                <select
                  className={selectClass}
                  value={form.PaperlessBilling}
                  onChange={(e) =>
                    updateField(
                      'PaperlessBilling',
                      e.target.value as CustomerInput['PaperlessBilling']
                    )
                  }
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Payment Method</label>
                <select
                  className={selectClass}
                  value={form.PaymentMethod}
                  onChange={(e) =>
                    updateField(
                      'PaymentMethod',
                      e.target.value as CustomerInput['PaymentMethod']
                    )
                  }
                >
                  <option value="Electronic check">Electronic check</option>
                  <option value="Mailed check">Mailed check</option>
                  <option value="Bank transfer (automatic)">
                    Bank transfer (automatic)
                  </option>
                  <option value="Credit card (automatic)">
                    Credit card (automatic)
                  </option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Monthly Charges ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  max={500}
                  required
                  className={inputClass}
                  value={form.MonthlyCharges}
                  onChange={(e) => updateField('MonthlyCharges', Number(e.target.value))}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Total Charges ($) <span className="text-slate-500">• Auto-calculated</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  className={inputClass}
                  value={form.TotalCharges}
                  onChange={(e) =>
                    updateField(
                      'TotalCharges',
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                />
              </div>
            </div>
          </GlassCard>
        </div>

        {/* 3. Phone & Internet Services */}
        <GlassCard glow="pink" hover={false} className="p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-white/10 pb-3.5">
            <Wifi className="h-5 w-5 text-pink-400" />
            <h2 className="font-display text-lg font-semibold text-white">
              Telecom & Internet Services
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelClass}>Phone Service</label>
              <select
                className={selectClass}
                value={form.PhoneService}
                onChange={(e) =>
                  updateField(
                    'PhoneService',
                    e.target.value as CustomerInput['PhoneService']
                  )
                }
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Multiple Lines</label>
              <select
                className={selectClass}
                value={form.MultipleLines}
                onChange={(e) =>
                  updateField(
                    'MultipleLines',
                    e.target.value as CustomerInput['MultipleLines']
                  )
                }
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No phone service">No phone service</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Internet Service</label>
              <select
                className={selectClass}
                value={form.InternetService}
                onChange={(e) =>
                  updateField(
                    'InternetService',
                    e.target.value as CustomerInput['InternetService']
                  )
                }
              >
                <option value="Fiber optic">Fiber optic</option>
                <option value="DSL">DSL</option>
                <option value="No">No</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Online Security</label>
              <select
                className={selectClass}
                value={form.OnlineSecurity}
                onChange={(e) =>
                  updateField(
                    'OnlineSecurity',
                    e.target.value as CustomerInput['OnlineSecurity']
                  )
                }
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No internet service">No internet service</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Online Backup</label>
              <select
                className={selectClass}
                value={form.OnlineBackup}
                onChange={(e) =>
                  updateField(
                    'OnlineBackup',
                    e.target.value as CustomerInput['OnlineBackup']
                  )
                }
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No internet service">No internet service</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Device Protection</label>
              <select
                className={selectClass}
                value={form.DeviceProtection}
                onChange={(e) =>
                  updateField(
                    'DeviceProtection',
                    e.target.value as CustomerInput['DeviceProtection']
                  )
                }
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No internet service">No internet service</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Tech Support</label>
              <select
                className={selectClass}
                value={form.TechSupport}
                onChange={(e) =>
                  updateField(
                    'TechSupport',
                    e.target.value as CustomerInput['TechSupport']
                  )
                }
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No internet service">No internet service</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Streaming TV</label>
              <select
                className={selectClass}
                value={form.StreamingTV}
                onChange={(e) =>
                  updateField(
                    'StreamingTV',
                    e.target.value as CustomerInput['StreamingTV']
                  )
                }
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No internet service">No internet service</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Streaming Movies</label>
              <select
                className={selectClass}
                value={form.StreamingMovies}
                onChange={(e) =>
                  updateField(
                    'StreamingMovies',
                    e.target.value as CustomerInput['StreamingMovies']
                  )
                }
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No internet service">No internet service</option>
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Submit Button */}
        <div className="flex justify-end">
          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 px-9 py-4 text-base font-semibold text-white shadow-[0_0_32px_rgba(139,92,246,0.45)] transition-all hover:shadow-[0_0_44px_rgba(236,72,153,0.55)] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Running ML Pipeline...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Predict Churn
              </>
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
}

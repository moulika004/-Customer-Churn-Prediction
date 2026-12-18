import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import type { PageId, PredictionResponse } from '../types/churn';

interface ResultsPageProps {
  result: PredictionResponse | null;
  onNavigate: (page: PageId) => void;
}

export function ResultsPage({ result, onNavigate }: ResultsPageProps) {
  if (!result) {
    return (
      <GlassCard className="mx-auto my-14 max-w-xl p-10 text-center" glow="purple">
        <Sparkles className="mx-auto h-12 w-12 text-purple-400" />
        <h2 className="font-display mt-4 text-2xl font-bold text-white">
          No Prediction Yet
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Submit a customer profile on the Predict Churn page to view real-time ML
          probabilities, risk classification, and retention recommendations.
        </p>
        <button
          onClick={() => onNavigate('predict')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_25px_rgba(139,92,246,0.4)]"
        >
          Go to Predict Churn
        </button>
      </GlassCard>
    );
  }

  const isChurn = result.prediction_class === 1;
  const prob = result.churn_probability;

  // SVG circular gauge math
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (prob / 100) * circumference;

  const riskBadgeStyle =
    result.risk_level === 'High Risk'
      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
      : result.risk_level === 'Medium Risk'
        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';

  const detailEntries = [
    { label: 'Contract', value: result.customer_details.Contract },
    { label: 'Tenure', value: `${result.customer_details.tenure} months` },
    { label: 'Monthly Charges', value: `$${result.customer_details.MonthlyCharges}` },
    {
      label: 'Total Charges',
      value:
        result.customer_details.TotalCharges !== null &&
        result.customer_details.TotalCharges !== ''
          ? `$${result.customer_details.TotalCharges}`
          : 'Imputed (Median)',
    },
    { label: 'Internet Service', value: result.customer_details.InternetService },
    { label: 'Payment Method', value: result.customer_details.PaymentMethod },
    { label: 'Online Security', value: result.customer_details.OnlineSecurity },
    { label: 'Tech Support', value: result.customer_details.TechSupport },
    { label: 'Paperless Billing', value: result.customer_details.PaperlessBilling },
    {
      label: 'Senior Citizen',
      value: result.customer_details.SeniorCitizen === 1 ? 'Yes' : 'No',
    },
    { label: 'Partner', value: result.customer_details.Partner },
    { label: 'Dependents', value: result.customer_details.Dependents },
  ];

  return (
    <div className="space-y-8 py-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold tracking-widest text-pink-400 uppercase">
            Inference Output • {result.model_used}
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">
            Prediction Results
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => onNavigate('predict')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.08]"
          >
            <ArrowLeft className="h-4 w-4" />
            New Prediction
          </button>
          <button
            onClick={() => onNavigate('models')}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/15 px-4 py-2.5 text-sm font-medium text-purple-200 hover:bg-purple-500/25"
          >
            <Layers className="h-4 w-4" />
            Model Metrics
          </button>
        </div>
      </div>

      {/* Top Result Hero + Animated Gauge */}
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard
          glow={isChurn ? 'pink' : 'blue'}
          className="flex flex-col justify-between p-8 lg:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${
                  isChurn
                    ? 'border-pink-500/40 bg-pink-500/15 text-pink-200 shadow-[0_0_20px_rgba(236,72,153,0.3)]'
                    : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                }`}
              >
                {isChurn ? (
                  <AlertTriangle className="h-4 w-4 text-pink-400" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
                {result.prediction}
              </span>

              <span
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${riskBadgeStyle}`}
              >
                {result.risk_level}
              </span>
            </div>

            <h2 className="font-display mt-6 text-3xl font-bold text-white sm:text-4xl">
              {isChurn
                ? 'Elevated Churn Risk Detected'
                : 'Strong Retention Profile'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {isChurn
                ? `The ${result.model_used} pipeline estimates a ${prob}% probability that this subscriber will discontinue service. Immediate retention intervention is recommended.`
                : `The ${result.model_used} pipeline estimates a ${result.stay_probability}% retention probability. Continue standard engagement and loyalty perks.`}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs text-slate-400">Churn Probability</p>
              <p className="font-display mt-1 text-2xl font-bold text-pink-300">
                <AnimatedCounter value={result.churn_probability} decimals={2} suffix="%" />
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs text-slate-400">Retention Probability</p>
              <p className="font-display mt-1 text-2xl font-bold text-blue-300">
                <AnimatedCounter value={result.stay_probability} decimals={2} suffix="%" />
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Animated Circular Probability Indicator */}
        <GlassCard
          glow="purple"
          className="flex flex-col items-center justify-center p-8 lg:col-span-5"
        >
          <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase">
            Churn Probability Gauge
          </p>

          <div className="relative mt-5 flex items-center justify-center">
            <svg className="h-52 w-52 -rotate-90 transform" viewBox="0 0 180 180">
              <defs>
                <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="50%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
              <circle
                cx="90"
                cy="90"
                r={radius}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="14"
                fill="none"
              />
              <motion.circle
                cx="90"
                cy="90"
                r={radius}
                stroke="url(#gaugeGrad)"
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-display text-4xl font-bold text-white">
                <AnimatedCounter value={prob} decimals={1} suffix="%" />
              </span>
              <span className="mt-1 text-xs text-slate-400">{result.risk_level}</span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Retention Actions + Customer Details */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Suggested Retention Actions */}
        <GlassCard glow="purple" className="p-6 lg:col-span-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-white/10 pb-3.5">
            <Lightbulb className="h-5 w-5 text-amber-400" />
            <h3 className="font-display text-lg font-semibold text-white">
              Suggested Retention Actions
            </h3>
          </div>

          <div className="space-y-4">
            {result.retention_actions.map((action) => (
              <div
                key={action.title}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-purple-500/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-white">{action.title}</h4>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      action.priority === 'High'
                        ? 'bg-pink-500/20 text-pink-300'
                        : action.priority === 'Medium'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-blue-500/20 text-blue-300'
                    }`}
                  >
                    {action.priority} Priority
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {action.description}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Customer Details Summary */}
        <GlassCard glow="blue" className="p-6 lg:col-span-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-white/10 pb-3.5">
            <ShieldCheck className="h-5 w-5 text-blue-400" />
            <h3 className="font-display text-lg font-semibold text-white">
              Customer Profile Summary
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {detailEntries.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
              >
                <p className="text-[11px] text-slate-400">{item.label}</p>
                <p className="mt-1 truncate text-xs font-semibold text-slate-100">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

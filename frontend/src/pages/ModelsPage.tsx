import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Award, RefreshCw } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { churnApi } from '../services/api';
import type { ModelsEvaluationData } from '../types/churn';

function MetricTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0b1026]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-xl">
      {label && <p className="mb-1.5 font-semibold text-white">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-white">
            {(entry.value * 100).toFixed(2)}%
          </span>
        </div>
      ))}
    </div>
  );
}

export function ModelsPage() {
  const [data, setData] = useState<ModelsEvaluationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadModels = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await churnApi.getModels();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load model metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModels();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 py-10">
        <div className="glass-panel h-32 animate-pulse rounded-2xl" />
        <div className="glass-panel h-80 animate-pulse rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <GlassCard className="mx-auto my-12 max-w-lg p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
        <h3 className="font-display mt-4 text-xl font-semibold text-white">
          Unable to Load Model Evaluation
        </h3>
        <p className="mt-2 text-sm text-slate-400">
          {error || 'Please ensure the Flask backend is running.'}
        </p>
        <button
          onClick={loadModels}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-purple-500"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </GlassCard>
    );
  }

  const best = data.models.find((m) => m.name === data.best_model) || data.models[0];

  const chartData = data.models.map((m) => ({
    name: m.name,
    Accuracy: m.accuracy,
    Precision: m.precision,
    Recall: m.recall,
    'F1 Score': m.f1_score,
  }));

  return (
    <div className="space-y-8 py-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
            Scikit-learn Evaluation Benchmark
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">
            Model Performance & Confusion Matrices
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Evaluated on {data.split_info.test_rows.toLocaleString()} stratified test
            samples ({data.split_info.train_rows.toLocaleString()} train /{' '}
            {data.split_info.test_rows.toLocaleString()} test, random_state=
            {data.split_info.random_state})
          </p>
        </div>
      </div>

      {/* Best Performing Model Banner */}
      <GlassCard
        glow="purple"
        className="relative overflow-hidden border-purple-500/35 p-6 sm:p-7"
      >
        <div className="absolute -top-20 -right-20 h-52 w-52 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-pink-500 shadow-[0_0_25px_rgba(139,92,246,0.45)]">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xs font-semibold tracking-wider text-purple-300 uppercase">
                Best Performing Model ({data.selection_criterion})
              </span>
              <h2 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
                {data.best_model}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Saved as <code className="text-purple-200">models/best_churn_model.pkl</code>{' '}
                and actively serving all live predictions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-center">
              <p className="text-[11px] text-slate-400">Accuracy</p>
              <p className="font-display text-lg font-bold text-white">
                {(best.accuracy * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-center">
              <p className="text-[11px] text-slate-400">Precision</p>
              <p className="font-display text-lg font-bold text-blue-300">
                {(best.precision * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-center">
              <p className="text-[11px] text-slate-400">Recall</p>
              <p className="font-display text-lg font-bold text-pink-300">
                {(best.recall * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-purple-500/30 bg-purple-500/15 px-4 py-2.5 text-center">
              <p className="text-[11px] text-purple-200">F1 Score</p>
              <p className="font-display text-lg font-bold text-purple-200">
                {(best.f1_score * 100).toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Comparison Bar Chart */}
      <GlassCard glow="blue" className="p-6">
        <div className="mb-4">
          <h3 className="font-display text-lg font-semibold text-white">
            Model Metrics Comparison
          </h3>
          <p className="text-xs text-slate-400">
            Accuracy, Precision, Recall, and F1-Score across all five trained classifiers
          </p>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                domain={[0, 1]}
                tickFormatter={(v) => `${Math.round(v * 100)}%`}
              />
              <Tooltip content={<MetricTooltip />} />
              <Legend
                formatter={(value) => <span className="text-xs text-slate-300">{value}</span>}
              />
              <Bar dataKey="Accuracy" fill="#3b82f6" radius={[5, 5, 0, 0]} />
              <Bar dataKey="Precision" fill="#8b5cf6" radius={[5, 5, 0, 0]} />
              <Bar dataKey="Recall" fill="#ec4899" radius={[5, 5, 0, 0]} />
              <Bar dataKey="F1 Score" fill="#10b981" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Metrics Table */}
      <GlassCard hover={false} className="overflow-hidden p-6">
        <h3 className="font-display mb-4 text-lg font-semibold text-white">
          Detailed Evaluation Table
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs tracking-wider text-slate-400 uppercase">
                <th className="py-3 pr-4">Model</th>
                <th className="px-4 py-3">Accuracy</th>
                <th className="px-4 py-3">Precision</th>
                <th className="px-4 py-3">Recall</th>
                <th className="px-4 py-3">F1 Score</th>
                <th className="pl-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.models.map((m) => {
                const isBest = m.name === data.best_model;
                return (
                  <tr
                    key={m.name}
                    className={isBest ? 'bg-purple-500/10' : 'hover:bg-white/[0.02]'}
                  >
                    <td className="py-3.5 pr-4 font-semibold text-white">{m.name}</td>
                    <td className="px-4 py-3.5 text-slate-200">
                      {(m.accuracy * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-3.5 text-slate-200">
                      {(m.precision * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-3.5 text-slate-200">
                      {(m.recall * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-purple-300">
                      {(m.f1_score * 100).toFixed(2)}%
                    </td>
                    <td className="pl-4 py-3.5">
                      {isBest ? (
                        <span className="rounded-full border border-purple-500/40 bg-purple-500/20 px-2.5 py-0.5 text-xs font-semibold text-purple-200">
                          Best Model
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Evaluated</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Confusion Matrices Grid */}
      <div className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-white">
            Confusion Matrices (Test Set: {data.split_info.test_rows} Samples)
          </h3>
          <p className="text-xs text-slate-400">
            Actual vs. Predicted classifications for No Churn (0) and Churn (1)
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.models.map((m, idx) => {
            const { tn, fp, fn, tp } = m.confusion_matrix;
            const isBest = m.name === data.best_model;
            return (
              <GlassCard
                key={m.name}
                glow={isBest ? 'purple' : 'none'}
                delay={idx * 0.05}
                className="p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-display font-semibold text-white">{m.name}</h4>
                  {isBest && (
                    <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                      Best
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="rounded-xl border border-blue-500/30 bg-blue-500/15 p-3">
                    <p className="text-[10px] tracking-wider text-blue-300 uppercase">
                      True Negative
                    </p>
                    <p className="font-display mt-1 text-2xl font-bold text-white">
                      {tn}
                    </p>
                    <p className="text-[10px] text-slate-400">Actual Stay → Stay</p>
                  </div>

                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                    <p className="text-[10px] tracking-wider text-amber-300 uppercase">
                      False Positive
                    </p>
                    <p className="font-display mt-1 text-2xl font-bold text-white">
                      {fp}
                    </p>
                    <p className="text-[10px] text-slate-400">Actual Stay → Churn</p>
                  </div>

                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3">
                    <p className="text-[10px] tracking-wider text-rose-300 uppercase">
                      False Negative
                    </p>
                    <p className="font-display mt-1 text-2xl font-bold text-white">
                      {fn}
                    </p>
                    <p className="text-[10px] text-slate-400">Actual Churn → Stay</p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 p-3">
                    <p className="text-[10px] tracking-wider text-emerald-300 uppercase">
                      True Positive
                    </p>
                    <p className="font-display mt-1 text-2xl font-bold text-white">
                      {tp}
                    </p>
                    <p className="text-[10px] text-slate-400">Actual Churn → Churn</p>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}

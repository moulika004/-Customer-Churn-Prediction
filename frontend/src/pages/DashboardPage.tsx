import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { churnApi } from '../services/api';
import type { DashboardData } from '../types/churn';

const CHART_COLORS = {
  retained: '#3b82f6',
  churned: '#ec4899',
  purple: '#8b5cf6',
};

function CustomTooltip({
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
              style={{ backgroundColor: entry.color || '#8b5cf6' }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-white">
            {entry.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await churnApi.getDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-panel h-32 animate-pulse rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-panel h-80 animate-pulse rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <GlassCard className="mx-auto my-12 max-w-lg p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
        <h3 className="font-display mt-4 text-xl font-semibold text-white">
          Unable to Load Dataset Statistics
        </h3>
        <p className="mt-2 text-sm text-slate-400">
          {error || 'Please ensure the Flask backend is running on port 5000.'}
        </p>
        <button
          onClick={loadDashboard}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-purple-500"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </GlassCard>
    );
  }

  const { summary } = data;

  const kpis = [
    {
      label: 'Total Customers',
      value: summary.total_customers,
      decimals: 0,
      suffix: '',
      icon: Users,
      color: 'text-purple-300 bg-purple-500/15 border-purple-500/30',
      glow: 'purple' as const,
    },
    {
      label: 'Churned Customers',
      value: summary.churned_customers,
      decimals: 0,
      suffix: '',
      icon: UserMinus,
      color: 'text-pink-300 bg-pink-500/15 border-pink-500/30',
      glow: 'pink' as const,
    },
    {
      label: 'Retained Customers',
      value: summary.retained_customers,
      decimals: 0,
      suffix: '',
      icon: UserCheck,
      color: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
      glow: 'blue' as const,
    },
    {
      label: 'Churn Rate',
      value: summary.churn_rate,
      decimals: 2,
      suffix: '%',
      icon: TrendingDown,
      color: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
      glow: 'pink' as const,
    },
    {
      label: 'Retention Rate',
      value: summary.retention_rate,
      decimals: 2,
      suffix: '%',
      icon: TrendingUp,
      color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
      glow: 'blue' as const,
    },
  ];

  return (
    <div className="space-y-8 py-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-widest text-blue-400 uppercase">
            IBM Telco Customer Churn Dataset
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">
            Dataset Analytics Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Real-time statistics computed directly from{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-purple-200">
              WA_Fn-UseC_-Telco-Customer-Churn.csv
            </code>
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2">
            Avg Tenure: <span className="font-semibold text-white">{summary.avg_tenure} mo</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2">
            Avg Monthly:{' '}
            <span className="font-semibold text-white">${summary.avg_monthly_charges}</span>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <GlassCard key={kpi.label} glow={kpi.glow} delay={idx * 0.06} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{kpi.label}</span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${kpi.color}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="font-display mt-4 text-3xl font-bold text-white">
                <AnimatedCounter
                  value={kpi.value}
                  decimals={kpi.decimals}
                  suffix={kpi.suffix}
                />
              </p>
            </GlassCard>
          );
        })}
      </div>

      {/* Row 1 Charts: Donut + Contract Type */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Churn Distribution Donut */}
        <GlassCard glow="purple" className="p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Churn Distribution
              </h3>
              <p className="text-xs text-slate-400">Retained vs. Churned subscribers</p>
            </div>
            <ShieldCheck className="h-5 w-5 text-purple-400" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.churn_distribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={102}
                  paddingAngle={4}
                  stroke="none"
                >
                  <Cell fill={CHART_COLORS.retained} />
                  <Cell fill={CHART_COLORS.churned} />
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => <span className="text-xs text-slate-300">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Churn by Contract Type */}
        <GlassCard glow="blue" className="p-6 lg:col-span-7">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Churn by Contract Type
            </h3>
            <p className="text-xs text-slate-400">
              Month-to-month contracts show the highest churn volume
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.churn_by_contract} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="contract" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span className="text-xs text-slate-300">{value}</span>}
                />
                <Bar dataKey="Retained" fill={CHART_COLORS.retained} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Churned" fill={CHART_COLORS.churned} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Row 2 Charts: Payment Method + Tenure Distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Churn by Payment Method */}
        <GlassCard glow="pink" className="p-6">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Churn by Payment Method
            </h3>
            <p className="text-xs text-slate-400">
              Electronic check users exhibit significantly higher churn
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.churn_by_payment} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="method" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span className="text-xs text-slate-300">{value}</span>}
                />
                <Bar dataKey="Retained" fill={CHART_COLORS.retained} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Churned" fill={CHART_COLORS.churned} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Customer Tenure Distribution */}
        <GlassCard glow="purple" className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Customer Tenure Distribution
              </h3>
              <p className="text-xs text-slate-400">
                Avg tenure: {summary.avg_tenure_churned} mo (Churned) vs.{' '}
                {summary.avg_tenure_retained} mo (Retained)
              </p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.tenure_distribution}>
                <defs>
                  <linearGradient id="retainedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.retained} stopOpacity={0.45} />
                    <stop offset="95%" stopColor={CHART_COLORS.retained} stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="churnedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.churned} stopOpacity={0.45} />
                    <stop offset="95%" stopColor={CHART_COLORS.churned} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span className="text-xs text-slate-300">{value}</span>}
                />
                <Area
                  type="monotone"
                  dataKey="Retained"
                  stroke={CHART_COLORS.retained}
                  fill="url(#retainedGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Churned"
                  stroke={CHART_COLORS.churned}
                  fill="url(#churnedGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Row 3: Monthly Charges Analysis */}
      <GlassCard glow="blue" className="p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Monthly Charges Analysis
            </h3>
            <p className="text-xs text-slate-400">
              Avg monthly bill: ${summary.avg_monthly_charges_churned} (Churned) vs. $
              {summary.avg_monthly_charges_retained} (Retained)
            </p>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.monthly_charges_analysis} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="bracket" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => <span className="text-xs text-slate-300">{value}</span>}
              />
              <Bar dataKey="Retained" fill={CHART_COLORS.retained} radius={[6, 6, 0, 0]} />
              <Bar dataKey="Churned" fill={CHART_COLORS.churned} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}

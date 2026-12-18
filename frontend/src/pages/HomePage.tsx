import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Cpu,
  Layers,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import type { PageId } from '../types/churn';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

const FEATURES = [
  {
    icon: BrainCircuit,
    title: 'Real-Time ML Inference',
    description:
      'Powered by your trained Scikit-learn pipeline (best_churn_model.pkl) with exact ColumnTransformer preprocessing.',
    glow: 'purple' as const,
    accent: 'text-purple-300 bg-purple-500/15 border-purple-500/30',
  },
  {
    icon: BarChart3,
    title: 'Live Telco Dataset Analytics',
    description:
      'Explore 7,043 real customer records across contract types, payment methods, tenure brackets, and monthly charges.',
    glow: 'blue' as const,
    accent: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
  },
  {
    icon: Layers,
    title: '5-Model Benchmarking',
    description:
      'Compare Logistic Regression, Decision Tree, Random Forest, KNN, and SVM side by side with confusion matrices.',
    glow: 'pink' as const,
    accent: 'text-pink-300 bg-pink-500/15 border-pink-500/30',
  },
  {
    icon: ShieldAlert,
    title: 'Actionable Retention Playbooks',
    description:
      'Every prediction generates tailored risk levels and concrete retention actions based on customer contract & service signals.',
    glow: 'purple' as const,
    accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Input Customer Profile',
    description:
      'Enter 19 customer attributes including demographics, tenure, contract type, internet services, and billing details.',
    icon: Users,
  },
  {
    step: '02',
    title: 'Pipeline Preprocessing & Inference',
    description:
      'The Flask API feeds raw features directly into the saved Scikit-learn imputation, scaling, and one-hot encoding pipeline.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Risk Score & Retention Strategy',
    description:
      'Receive real churn probability, risk classification, and targeted retention recommendations to save high-value accounts.',
    icon: TrendingUp,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="space-y-24 pb-8">
      {/* HERO SECTION */}
      <section className="relative pt-8 lg:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-purple-200 uppercase shadow-[0_0_20px_rgba(139,92,246,0.2)]">
              <Sparkles className="h-3.5 w-3.5 text-pink-400" />
              AI-Powered Customer Retention Intelligence
            </div>

            <h1 className="font-display mt-6 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
              <span className="animate-gradient-text bg-gradient-to-r from-purple-400 via-blue-400 to-pink-400 bg-clip-text text-transparent">
                ChurnAI
              </span>
            </h1>

            <p className="font-display mt-3 text-xl font-medium tracking-wide text-slate-200 sm:text-2xl">
              Predict. Understand. Retain.
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
              Identify at-risk telecom subscribers before they leave. ChurnAI connects a
              futuristic analytics interface directly to your trained Scikit-learn ML
              pipelines and the 7,043-customer IBM Telco dataset for real-time churn
              scoring and retention planning.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('predict')}
                className="group relative inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(139,92,246,0.45)] transition-all hover:shadow-[0_0_40px_rgba(236,72,153,0.55)]"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-7 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur-md transition-all hover:border-blue-400/50 hover:bg-white/[0.08]"
              >
                <BarChart3 className="h-4 w-4 text-blue-400" />
                Explore Dashboard
              </motion.button>
            </div>

            {/* Quick Telemetry Strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8 sm:max-w-lg">
              <div>
                <p className="font-display text-2xl font-bold text-white">
                  <AnimatedCounter value={7043} />
                </p>
                <p className="text-xs text-slate-400">Telco Records</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-purple-300">
                  <AnimatedCounter value={5} />
                </p>
                <p className="text-xs text-slate-400">Trained ML Models</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-pink-300">
                  <AnimatedCounter value={19} />
                </p>
                <p className="text-xs text-slate-400">Customer Features</p>
              </div>
            </div>
          </motion.div>

          {/* Right Floating AI Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <GlassCard glow="purple" hover={false} className="relative overflow-hidden p-6">
                <div className="absolute -top-20 -right-20 h-44 w-44 rounded-full bg-pink-500/20 blur-3xl" />
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20 text-purple-300">
                      <Activity className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">Live Inference Engine</p>
                      <p className="text-[11px] text-slate-400">best_churn_model.pkl</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    Active
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Best Performing Pipeline</span>
                      <span className="font-semibold text-purple-300">F1-Score: 0.604</span>
                    </div>
                    <p className="font-display mt-1 text-lg font-bold text-white">
                      Logistic Regression
                    </p>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '80.6%' }}
                        transition={{ duration: 1.2, delay: 0.4 }}
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-pink-500"
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
                      <span>Test Accuracy</span>
                      <span className="text-slate-200">80.55%</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] text-slate-400">Dataset Churn Rate</p>
                      <p className="font-display mt-1 text-xl font-bold text-pink-300">26.54%</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] text-slate-400">Retention Rate</p>
                      <p className="font-display mt-1 text-xl font-bold text-blue-300">73.46%</p>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* KEY FEATURES */}
      <section className="space-y-10">
        <div className="text-center">
          <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
            Capabilities
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Built for Real-World Churn Intelligence
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
            Every metric, chart, and prediction is powered directly by your completed
            Machine Learning notebook and serialized Scikit-learn models.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <GlassCard key={feature.title} glow={feature.glow} delay={idx * 0.08} className="p-6">
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feature.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-5 text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="space-y-10">
        <div className="text-center">
          <span className="text-xs font-semibold tracking-widest text-blue-400 uppercase">
            Workflow
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            How ChurnAI Works
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <GlassCard key={item.step} glow="blue" delay={idx * 0.1} className="relative p-7">
                <div className="flex items-center justify-between">
                  <span className="font-display bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-3xl font-bold text-transparent">
                    {item.step}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-300">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="font-display mt-5 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}

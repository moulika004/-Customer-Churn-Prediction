import { BrainCircuit, Cpu, Database, ShieldCheck } from 'lucide-react';
import type { PageId } from '../types/churn';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#050814]/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-blue-500 to-pink-500">
                <BrainCircuit className="h-5 w-5 text-white" />
              </div>
              <span className="font-display bg-gradient-to-r from-purple-300 via-blue-300 to-pink-300 bg-clip-text text-xl font-bold text-transparent">
                ChurnAI
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
              AI-powered Customer Churn Intelligence platform built on the IBM Telco
              Customer Churn dataset and Scikit-learn ML pipelines.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold tracking-wider text-slate-200 uppercase">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-purple-300 transition-colors">
                  Home Overview
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-purple-300 transition-colors">
                  Dataset Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('predict')} className="hover:text-purple-300 transition-colors">
                  Predict Customer Churn
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('models')} className="hover:text-purple-300 transition-colors">
                  Model Performance
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold tracking-wider text-slate-200 uppercase">
              Architecture
            </h4>
            <div className="mt-3 space-y-2.5 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-purple-400" />
                <span>Scikit-learn ColumnTransformer + Pipeline</span>
              </div>
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-blue-400" />
                <span>7,043 Telco Customer Records</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-pink-400" />
                <span>Real-time Flask Pickle Inference API</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ChurnAI — Predict. Understand. Retain.</p>
          <p>Powered by React, TypeScript, Tailwind CSS, Framer Motion, Recharts & Flask</p>
        </div>
      </div>
    </footer>
  );
}

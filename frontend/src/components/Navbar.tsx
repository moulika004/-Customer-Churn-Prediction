import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  BarChart3,
  BrainCircuit,
  Home,
  Layers,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import type { PageId } from '../types/churn';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  apiOnline: boolean | null;
  hasPrediction: boolean;
}

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'predict', label: 'Predict Churn', icon: Sparkles },
  { id: 'results', label: 'Results', icon: Activity },
  { id: 'models', label: 'Models', icon: Layers },
];

export function Navbar({
  activePage,
  onNavigate,
  apiOnline,
  hasPrediction,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#060918]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          onClick={() => handleNav('home')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-blue-500 to-pink-500 p-[1px] shadow-[0_0_20px_rgba(139,92,246,0.45)] transition-transform duration-300 group-hover:scale-105">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#090e24]">
              <BrainCircuit className="h-5 w-5 text-purple-300" />
            </div>
          </div>
          <div>
            <span className="font-display bg-gradient-to-r from-purple-300 via-blue-300 to-pink-300 bg-clip-text text-xl font-bold tracking-tight text-transparent">
              ChurnAI
            </span>
            <p className="hidden text-[10px] font-medium tracking-widest text-slate-400 uppercase sm:block">
              Predict • Understand • Retain
            </p>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 md:flex">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                onClick={() => handleNav(id)}
                className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600/80 via-blue-600/80 to-pink-600/80 shadow-[0_0_18px_rgba(139,92,246,0.45)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="h-4 w-4" />
                  {label}
                  {id === 'results' && hasPrediction && (
                    <span className="h-1.5 w-1.5 rounded-full bg-pink-400 shadow-[0_0_8px_#f472b6]" />
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right status + mobile menu toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium sm:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                apiOnline === true
                  ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                  : apiOnline === false
                    ? 'bg-rose-400 shadow-[0_0_10px_#fb7185]'
                    : 'animate-pulse bg-amber-400'
              }`}
            />
            <span className="text-slate-300">
              {apiOnline === true
                ? 'ML Engine Online'
                : apiOnline === false
                  ? 'API Offline'
                  : 'Connecting...'}
            </span>
          </div>

          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-300 hover:bg-white/10 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/10 bg-[#080c21]/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activePage === id;
                return (
                  <button
                    key={id}
                    onClick={() => handleNav(id)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600/40 to-blue-600/40 text-white border border-purple-500/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: 'purple' | 'blue' | 'pink' | 'none';
  hover?: boolean;
  delay?: number;
}

export function GlassCard({
  children,
  className = '',
  glow = 'none',
  hover = true,
  delay = 0,
}: GlassCardProps) {
  const glowClasses = {
    none: '',
    purple: 'hover:border-purple-500/40 hover:shadow-[0_0_30px_rgba(139,92,246,0.22)]',
    blue: 'hover:border-blue-500/40 hover:shadow-[0_0_30px_rgba(59,130,246,0.22)]',
    pink: 'hover:border-pink-500/40 hover:shadow-[0_0_30px_rgba(236,72,153,0.22)]',
  }[glow];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: 'easeOut' }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={`glass-panel rounded-2xl transition-all duration-300 ${glowClasses} ${className}`}
    >
      {children}
    </motion.div>
  );
}

import { motion } from 'framer-motion';

export function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#060918]">
      {/* Subtle futuristic grid */}
      <div className="bg-grid-pattern absolute inset-0 opacity-60" />

      {/* Top-left purple orb */}
      <motion.div
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -40, 40, 0],
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-purple-600/20 blur-[120px]"
      />

      {/* Mid-right blue orb */}
      <motion.div
        animate={{
          x: [0, -70, 30, 0],
          y: [0, 60, -30, 0],
          scale: [1, 0.9, 1.1, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 -right-40 h-[480px] w-[480px] rounded-full bg-blue-600/20 blur-[130px]"
      />

      {/* Bottom-center pink orb */}
      <motion.div
        animate={{
          x: [0, 50, -50, 0],
          y: [0, -50, 20, 0],
          scale: [1, 1.1, 0.92, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-48 left-1/3 h-[500px] w-[500px] rounded-full bg-pink-600/15 blur-[130px]"
      />

      {/* Radial vignette */}
      <div className="absolute inset-0 bg-radial from-transparent via-[#060918]/40 to-[#060918]" />
    </div>
  );
}

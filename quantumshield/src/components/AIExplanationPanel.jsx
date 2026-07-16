import React from 'react'
import { motion } from 'framer-motion'
import { BrainCircuit, CheckCircle2 } from 'lucide-react'
import PanelCard from './PanelCard.jsx'

const REASONS = [
  'Login at 2 AM',
  'New unrecognized device',
  '3,000 files accessed in 4 minutes',
  'USB activity detected',
  'Privilege escalation attempt',
]

export default function AIExplanationPanel() {
  return (
    <PanelCard title="AI Explanation" subtitle="Why this user was flagged" icon={BrainCircuit}>
      <div className="flex items-center gap-6 mb-4">
        <div className="relative w-20 h-20 shrink-0">
          <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
            <circle cx="40" cy="40" r="34" stroke="#1E293B" strokeWidth="8" fill="none" />
            <motion.circle
              cx="40"
              cy="40"
              r="34"
              stroke="#EF4444"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 34}
              initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - 0.96) }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-display font-bold">96%</span>
          </div>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wide">Risk Score</p>
          <p className="text-xs text-slate-500 mt-2 uppercase tracking-wide">Confidence</p>
          <p className="text-sm font-semibold text-success">98%</p>
        </div>
      </div>

      <div className="space-y-1.5">
        {REASONS.map((r) => (
          <div key={r} className="flex items-center gap-2 text-xs text-slate-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
            {r}
          </div>
        ))}
      </div>
    </PanelCard>
  )
}

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck } from 'lucide-react'

const DEFAULT_STEPS = [
  'Initializing Security Engine...',
  'Loading Threat Intelligence...',
  'Redirecting to Dashboard...',
]

const STEP_DURATION_MS = 800 // 3 steps * 800ms = 2.4s total

export default function LoadingScreen({ steps = DEFAULT_STEPS }) {
  const [step, setStep] = useState(0)
  const totalSeconds = (steps.length * STEP_DURATION_MS) / 1000

  useEffect(() => {
    const timers = steps.map((_, i) =>
      setTimeout(() => setStep(i), i * STEP_DURATION_MS)
    )
    return () => timers.forEach(clearTimeout)
  }, [steps])

  return (
    <div className="min-h-screen w-full bg-bg flex flex-col items-center justify-center gap-6 grid-bg">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        className="w-16 h-16 rounded-full border-2 border-primary/30 border-t-primary flex items-center justify-center"
      >
        <ShieldCheck className="w-7 h-7 text-primary" />
      </motion.div>

      <div className="text-center h-5">
        <p className="font-mono text-sm text-primary tracking-widest uppercase">
          {steps[step]}
        </p>
      </div>

      <div className="w-64 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-emerald-400"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: totalSeconds, ease: 'linear' }}
        />
      </div>
    </div>
  )
}

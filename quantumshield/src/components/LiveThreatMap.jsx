import React from 'react'
import { motion } from 'framer-motion'
import { Globe2 } from 'lucide-react'
import PanelCard from './PanelCard.jsx'

const PINGS = [
  { top: '30%', left: '20%', delay: 0, level: 'critical' },
  { top: '45%', left: '55%', delay: 0.5, level: 'high' },
  { top: '65%', left: '35%', delay: 1, level: 'critical' },
  { top: '25%', left: '75%', delay: 1.5, level: 'medium' },
  { top: '70%', left: '80%', delay: 2, level: 'high' },
]

const COLORS = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#FACC15',
}

export default function LiveThreatMap() {
  return (
    <PanelCard title="Live Threat Map" subtitle="Global attack origin" icon={Globe2} className="min-h-[280px]">
      <div className="relative w-full h-56 rounded-lg overflow-hidden grid-bg border border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-critical/5" />
        {PINGS.map((p, i) => (
          <div key={i} className="absolute" style={{ top: p.top, left: p.left }}>
            <motion.div
              className="absolute rounded-full"
              style={{ width: 8, height: 8, background: COLORS[p.level], marginLeft: -4, marginTop: -4 }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, delay: p.delay }}
            />
            <motion.div
              className="absolute rounded-full border"
              style={{ width: 8, height: 8, borderColor: COLORS[p.level], marginLeft: -4, marginTop: -4 }}
              animate={{ scale: [1, 4], opacity: [0.6, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: p.delay, ease: 'easeOut' }}
            />
          </div>
        ))}
      </div>
    </PanelCard>
  )
}

import React from 'react'
import { Sparkles } from 'lucide-react'
import PanelCard from './PanelCard.jsx'

const ITEMS = [
  { time: '10:42', text: 'Database dump flagged by anomaly model', level: 'CRITICAL' },
  { time: '10:35', text: 'Unusual admin login pattern detected', level: 'HIGH' },
  { time: '10:20', text: 'Behaviour drift on 3 accounts', level: 'MEDIUM' },
]

const DOT = {
  CRITICAL: 'bg-critical',
  HIGH: 'bg-orange-400',
  MEDIUM: 'bg-warning',
}

export default function AIThreatTimeline() {
  return (
    <PanelCard title="AI Threat Timeline" subtitle="Model-generated insights" icon={Sparkles} className="min-h-[280px]">
      <div className="space-y-3">
        {ITEMS.map((it, i) => (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center pt-1">
              <span className={`w-2 h-2 rounded-full ${DOT[it.level]}`} />
              {i < ITEMS.length - 1 && <span className="w-px flex-1 bg-white/10 mt-1" />}
            </div>
            <div className="pb-3">
              <p className="text-xs text-slate-300">{it.text}</p>
              <p className="text-[10px] font-mono text-slate-500 mt-1">{it.time}</p>
            </div>
          </div>
        ))}
      </div>
    </PanelCard>
  )
}

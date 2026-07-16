import React, { useMemo } from 'react'
import { Grid3x3 } from 'lucide-react'
import PanelCard from './PanelCard.jsx'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const HOURS = Array.from({ length: 12 }, (_, i) => i * 2) // every 2 hrs, 12 columns

// deterministic pseudo-random intensity so it's stable across renders
function seedRandom(seed) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function intensityColor(v) {
  if (v > 0.85) return 'bg-critical'
  if (v > 0.65) return 'bg-orange-500'
  if (v > 0.4) return 'bg-warning'
  if (v > 0.15) return 'bg-primary/60'
  return 'bg-white/5'
}

export default function LoginHeatmap() {
  const cells = useMemo(() => {
    const out = []
    DAYS.forEach((day, di) => {
      HOURS.forEach((hour, hi) => {
        out.push({ day, hour, v: seedRandom(di * 37 + hi * 7.13 + 1) })
      })
    })
    return out
  }, [])

  return (
    <PanelCard title="Login Heatmap" subtitle="Activity by day & hour" icon={Grid3x3}>
      <div className="overflow-x-auto">
        <div className="min-w-[420px]">
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `36px repeat(${HOURS.length}, 1fr)` }}
          >
            <div />
            {HOURS.map((h) => (
              <div key={h} className="text-[9px] text-slate-500 text-center font-mono">
                {h}
              </div>
            ))}
            {DAYS.map((day, di) => (
              <React.Fragment key={day}>
                <div className="text-[10px] text-slate-500 flex items-center">{day}</div>
                {HOURS.map((hour, hi) => {
                  const cell = cells[di * HOURS.length + hi]
                  return (
                    <div
                      key={hour}
                      title={`${day} ${hour}:00 — ${Math.round(cell.v * 100)}%`}
                      className={`aspect-square rounded-sm ${intensityColor(cell.v)} transition hover:ring-1 hover:ring-primary`}
                    />
                  )
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </PanelCard>
  )
}

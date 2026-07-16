import React from 'react'
import { UserCircle2 } from 'lucide-react'
import PanelCard from './PanelCard.jsx'

export default function UserBehaviorCard() {
  return (
    <PanelCard title="User Behaviour Analytics" subtitle="Deviation from baseline" icon={UserCircle2}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center font-display font-semibold text-primary">
          J
        </div>
        <div>
          <p className="text-sm font-semibold">John Miller</p>
          <p className="text-xs text-slate-500">Finance · Senior Analyst</p>
        </div>
        <span className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded-full bg-critical/15 text-critical border border-critical/30">
          HIGH
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-white/[0.03] p-3 border border-white/5">
          <p className="text-[10px] text-slate-500 uppercase">Normal Login</p>
          <p className="text-sm font-mono font-semibold mt-1">09:00</p>
        </div>
        <div className="rounded-lg bg-white/[0.03] p-3 border border-white/5">
          <p className="text-[10px] text-slate-500 uppercase">Today's Login</p>
          <p className="text-sm font-mono font-semibold mt-1 text-critical">02:14</p>
        </div>
        <div className="rounded-lg bg-white/[0.03] p-3 border border-white/5">
          <p className="text-[10px] text-slate-500 uppercase">Deviation</p>
          <p className="text-sm font-mono font-semibold mt-1 text-warning">86%</p>
        </div>
      </div>
    </PanelCard>
  )
}

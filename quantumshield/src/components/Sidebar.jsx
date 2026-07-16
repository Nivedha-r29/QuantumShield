import React from 'react'
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  ScrollText,
  LineChart,
  Bell,
  Settings,
} from 'lucide-react'

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard' },
  { icon: Users, label: 'Users' },
  { icon: ShieldAlert, label: 'Insider Threats' },
  { icon: ScrollText, label: 'Audit Logs' },
  { icon: LineChart, label: 'Analytics' },
  { icon: Bell, label: 'Alerts' },
  { icon: Settings, label: 'Settings' },
]

export default function Sidebar({ active, setActive }) {
  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 border-r border-white/5 bg-card/40 backdrop-blur-md py-4">
      <nav className="flex-1 flex flex-col gap-1 px-3">
        {NAV_ITEMS.map(({ icon: Icon, label }) => {
          const isActive = active === label
          return (
            <button
              key={label}
              onClick={() => setActive(label)}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition relative ${
                isActive
                  ? 'bg-primary/15 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full bg-primary shadow-glow" />
              )}
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary' : ''}`}
                strokeWidth={2}
              />
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

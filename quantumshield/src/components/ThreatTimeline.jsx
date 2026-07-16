import React from 'react'
import { motion } from 'framer-motion'
import {
  LogIn,
  KeyRound,
  Database,
  Usb,
  CloudUpload,
  Siren,
} from 'lucide-react'
import PanelCard from './PanelCard.jsx'

const STEPS = [
  { icon: LogIn, label: 'Login', time: '02:14', tone: 'text-slate-300' },
  { icon: KeyRound, label: 'MFA Bypassed', time: '02:15', tone: 'text-warning' },
  { icon: Database, label: 'Database Access', time: '02:19', tone: 'text-orange-400' },
  { icon: Usb, label: 'USB Insertion', time: '02:24', tone: 'text-orange-400' },
  { icon: CloudUpload, label: 'Dropbox Upload', time: '02:27', tone: 'text-critical' },
  { icon: Siren, label: 'Alert Triggered', time: '02:27', tone: 'text-critical' },
]

export default function ThreatTimeline() {
  return (
    <PanelCard title="Threat Timeline" subtitle="Attack chain reconstruction" icon={Siren}>
      <div className="relative pl-6">
        <div className="absolute left-[11px] top-1 bottom-1 w-px bg-gradient-to-b from-primary via-warning to-critical" />
        <div className="space-y-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="relative flex items-center gap-3"
            >
              <div className="absolute -left-6 w-6 h-6 rounded-full bg-card border border-white/10 flex items-center justify-center">
                <s.icon className={`w-3.5 h-3.5 ${s.tone}`} />
              </div>
              <span className={`text-xs font-medium ${s.tone}`}>{s.label}</span>
              <span className="ml-auto font-mono text-[10px] text-slate-500">{s.time}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </PanelCard>
  )
}

import React from 'react'
import { motion } from 'framer-motion'
import { Laptop, User, Database, Server, Cloud, Usb, Network } from 'lucide-react'
import PanelCard from './PanelCard.jsx'

const NODES = [
  { icon: Laptop, label: 'Laptop' },
  { icon: User, label: 'Employee' },
  { icon: Database, label: 'Database' },
  { icon: Server, label: 'Server' },
  { icon: Cloud, label: 'Cloud' },
  { icon: Usb, label: 'USB' },
]

export default function NetworkGraph() {
  return (
    <PanelCard
      title="Interactive Network Graph"
      subtitle="Access path — React Flow integration planned"
      icon={Network}
    >
      <div className="flex items-center justify-between flex-wrap gap-3">
        {NODES.map((n, i) => (
          <React.Fragment key={n.label}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="w-11 h-11 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center shadow-glow">
                <n.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-[10px] text-slate-400">{n.label}</span>
            </motion.div>
            {i < NODES.length - 1 && (
              <div className="flex-1 h-px bg-gradient-to-r from-primary/40 to-primary/10 min-w-[16px]" />
            )}
          </React.Fragment>
        ))}
      </div>
    </PanelCard>
  )
}

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Radio } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'
import PanelCard from './PanelCard.jsx'

const DEFAULT_EVENTS = [
  { time: '10:35', text: 'Admin login from unknown device', level: 'HIGH' },
  { time: '10:42', text: 'Database dump started', level: 'CRITICAL' },
  { time: '10:46', text: 'USB device inserted', level: 'HIGH' },
  { time: '10:48', text: 'Large cloud upload detected', level: 'CRITICAL' },
  { time: '10:51', text: 'Repeated failed MFA attempts', level: 'MEDIUM' },
  { time: '10:55', text: 'Privilege escalation request', level: 'CRITICAL' },
]

const LEVEL_STYLES = {
  CRITICAL: 'bg-critical/15 text-critical border-critical/30',
  HIGH: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  MEDIUM: 'bg-warning/15 text-warning border-warning/30',
}

export default function LiveThreatFeed() {
  const { token } = useAuth()
  const [events, setEvents] = useState(DEFAULT_EVENTS)

  useEffect(() => {
    async function loadLogs() {
      try {
        const data = await api.getAuditLogs(token)
        if (data && data.length > 0) {
          const mapped = data.map(l => {
            let level = 'MEDIUM'
            if (l.severity === 'CRITICAL') level = 'CRITICAL'
            else if (l.severity === 'WARNING') level = 'HIGH'

            return {
              time: new Date(l.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              text: `${l.action}: ${l.details || ''}`,
              level: level
            }
          })
          setEvents(mapped)
        }
      } catch (err) {
        console.error('Failed to load live threat feed', err)
      }
    }
    loadLogs()
  }, [token])

  const loopEvents = [...events, ...events]

  return (
    <PanelCard title="Live Threat Feed" subtitle="Real-time event stream" icon={Radio}>
      <div className="relative h-56 overflow-hidden">
        {loopEvents.length > 0 && (
          <motion.div
            animate={{ y: ['0%', '-50%'] }}
            transition={{ duration: Math.max(10, loopEvents.length * 1.8), repeat: Infinity, ease: 'linear' }}
            className="flex flex-col gap-2"
          >
            {loopEvents.map((e, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5"
              >
                <span className="font-mono text-xs text-slate-500 w-10 shrink-0">{e.time}</span>
                <span className="text-xs text-slate-300 flex-1 truncate">{e.text}</span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${LEVEL_STYLES[e.level]}`}
                >
                  {e.level}
                </span>
              </div>
            ))}
          </motion.div>
        )}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-card to-transparent pointer-events-none" />
      </div>
    </PanelCard>
  )
}


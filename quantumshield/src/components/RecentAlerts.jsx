import React, { useState, useEffect } from 'react'
import { ListFilter } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'
import PanelCard from './PanelCard.jsx'

const LEVEL_STYLES = {
  CRITICAL: 'bg-critical/15 text-critical border-critical/30',
  HIGH: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  MEDIUM: 'bg-warning/15 text-warning border-warning/30',
}

export default function RecentAlerts() {
  const { token } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAlerts() {
      try {
        const data = await api.getThreats(token)
        // Map backend threats to alert items
        const mapped = data.map(t => {
          let severity = 'MEDIUM'
          if (t.risk_score >= 80) severity = 'CRITICAL'
          else if (t.risk_score >= 50) severity = 'HIGH'

          return {
            id: `ALT-0${t.id}`,
            user: t.user_name,
            type: t.anomaly_details.split('.')[0], // show first sentence/phrase
            level: severity,
            time: new Date(t.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            status: t.status
          }
        })
        setAlerts(mapped.filter(a => a.status !== 'Dismissed').slice(0, 5))
      } catch (err) {
        console.error('Failed to load alerts', err)
      } finally {
        setLoading(false)
      }
    }
    loadAlerts()
  }, [token])

  return (
    <PanelCard title="Recent Alerts" subtitle="Latest triggered events" icon={ListFilter}>
      {loading ? (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-8 text-slate-500 text-xs">No active alerts.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-500 border-b border-white/5">
                <th className="py-2 font-medium">ID</th>
                <th className="py-2 font-medium">User</th>
                <th className="py-2 font-medium">Type</th>
                <th className="py-2 font-medium">Severity</th>
                <th className="py-2 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition">
                  <td className="py-2.5 font-mono text-slate-500">{a.id}</td>
                  <td className="py-2.5 text-slate-300 font-semibold">{a.user}</td>
                  <td className="py-2.5 text-slate-300 truncate max-w-xs">{a.type}</td>
                  <td className="py-2.5">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold ${LEVEL_STYLES[a.level]}`}>
                      {a.level}
                    </span>
                  </td>
                  <td className="py-2.5 font-mono text-slate-500 text-right">{a.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PanelCard>
  )
}


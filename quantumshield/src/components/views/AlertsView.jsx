import React, { useState, useEffect } from 'react'
import { Bell, ShieldAlert, CheckCircle, Clock, Trash2, Eye } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { api } from '../../api/client.js'
import PanelCard from '../PanelCard.jsx'

export default function AlertsView() {
  const { token } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAlerts = async () => {
    try {
      setLoading(true)
      const data = await api.getThreats(token)
      // Filter out dismissed alerts to show only pending ones
      setAlerts(data.filter(t => t.status !== 'Dismissed'))
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
  }, [token])

  const handleAction = async (id, newStatus) => {
    try {
      await api.updateThreatStatus(id, newStatus, token)
      setAlerts(alerts.filter(a => a.id !== id))
    } catch (err) {
      setError(err.message || 'Failed to update alert state')
    }
  }

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to dismiss all active alerts?')) return
    try {
      for (const a of alerts) {
        await api.updateThreatStatus(a.id, 'Dismissed', token)
      }
      setAlerts([])
    } catch (err) {
      setError(err.message || 'Failed to clear some alerts')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold">Alert Inbox</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time incident response queue and notifications board.</p>
        </div>
        {alerts.length > 0 && (
          <button
            onClick={handleClearAll}
            className="flex items-center gap-2 border border-critical/30 bg-critical/5 hover:bg-critical/15 text-critical px-4 py-2 rounded-lg text-xs font-semibold transition"
          >
            <Trash2 className="w-4 h-4" />
            DISMISS ALL ALERTS
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
          <ShieldAlert className="w-4 h-4" />
          {error}
        </div>
      )}

      <PanelCard title={`Alert Notifications (${alerts.length})`} icon={Bell}>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-xs">
            <CheckCircle className="w-10 h-10 text-success mx-auto mb-3 opacity-60" />
            All clean! There are no outstanding alerts in the queue.
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((a) => {
              const isCritical = a.risk_score >= 80
              return (
                <div
                  key={a.id}
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border transition ${
                    isCritical ? 'bg-critical/5 border-critical/20' : 'bg-white/[0.02] border-white/5'
                  }`}
                >
                  <div className="flex gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      isCritical ? 'bg-critical/15 text-critical' : 'bg-orange-500/15 text-orange-400'
                    }`}>
                      <ShieldAlert className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-slate-200">{a.user_name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">({a.department})</span>
                        <span className={`text-[9px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                          isCritical ? 'bg-critical/15 text-critical' : 'bg-orange-500/15 text-orange-400'
                        }`}>
                          RISK {a.risk_score}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-normal font-mono">{a.anomaly_details}</p>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-1.5 font-mono">
                        <Clock className="w-3 h-3" />
                        {new Date(a.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t border-white/5 pt-3 sm:pt-0 sm:border-0">
                    {a.status === 'Active' && (
                      <button
                        onClick={() => handleAction(a.id, 'Investigating')}
                        className="flex-1 sm:flex-initial px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-[10px] font-semibold transition"
                      >
                        ACKNOWLEDGE
                      </button>
                    )}
                    <button
                      onClick={() => handleAction(a.id, 'Dismissed')}
                      className="flex-1 sm:flex-initial px-3 py-1.5 bg-success hover:bg-green-600 text-white rounded-lg text-[10px] font-semibold transition"
                    >
                      RESOLVE
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </PanelCard>
    </div>
  )
}

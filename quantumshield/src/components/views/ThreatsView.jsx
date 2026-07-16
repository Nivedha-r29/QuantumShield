import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldAlert, ShieldCheck, Zap, LogOut, Check, Eye, X, BrainCircuit, Activity, Clock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { api } from '../../api/client.js'
import PanelCard from '../PanelCard.jsx'

export default function ThreatsView() {
  const { token } = useAuth()
  const [threats, setThreats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Investigation Modal State
  const [investigatingThreat, setInvestigatingThreat] = useState(null)

  const fetchThreats = async () => {
    try {
      setLoading(true)
      const data = await api.getThreats(token)
      setThreats(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to fetch threat incidents')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchThreats()
  }, [token])

  const handleUpdateStatus = async (threatId, status) => {
    try {
      await api.updateThreatStatus(threatId, status, token)
      setThreats(threats.map(t => t.id === threatId ? { ...t, status } : u => t))
      fetchThreats() // reload to sync statistics
      if (investigatingThreat?.id === threatId) {
        setInvestigatingThreat({ ...investigatingThreat, status })
      }
    } catch (err) {
      setError(err.message || 'Failed to update threat status')
    }
  }

  const handleIsolateEndpoint = async (threatId) => {
    if (!window.confirm('WARNING: Are you sure you want to isolate this user\'s endpoint device? They will lose all network access.')) return
    try {
      await api.isolateEndpoint(threatId, token)
      setThreats(threats.map(t => t.id === threatId ? { ...t, status: 'Isolated' } : t))
      fetchThreats()
      if (investigatingThreat?.id === threatId) {
        setInvestigatingThreat({ ...investigatingThreat, status: 'Isolated' })
      }
    } catch (err) {
      setError(err.message || 'Failed to isolate endpoint')
    }
  }

  const handleForceLogout = async (threatId) => {
    if (!window.confirm('Are you sure you want to terminate all active sessions for this user?')) return
    try {
      await api.forceLogout(threatId, token)
      alert('Active user sessions terminated successfully.')
      fetchThreats()
    } catch (err) {
      setError(err.message || 'Failed to terminate user sessions')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-semibold">Insider Threat Center</h1>
        <p className="text-sm text-slate-500 mt-0.5">Review and respond to AI-flagged privilege abuses and behavior anomalies.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
          <ShieldAlert className="w-4 h-4" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {threats.map((t) => {
            const isCritical = t.risk_score >= 80
            const isMedium = t.risk_score < 60
            const statusLabel = t.status.toUpperCase()

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`glass-card p-5 border relative overflow-hidden transition hover:border-primary/30 ${
                  t.status === 'Isolated' ? 'border-success/30 bg-success/5' : 
                  isCritical ? 'border-critical/30 shadow-glow-red/10' : 'border-white/5'
                }`}
              >
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200">{t.user_name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{t.department} · {t.role}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold ${
                      t.status === 'Isolated' ? 'bg-success/15 text-success border-success/30' :
                      t.status === 'Dismissed' ? 'bg-slate-500/15 text-slate-400 border-slate-500/30' :
                      isCritical ? 'bg-critical/15 text-critical border-critical/30' :
                      isMedium ? 'bg-warning/15 text-warning border-warning/30' :
                      'bg-orange-500/15 text-orange-400 border-orange-500/30'
                    }`}>
                      {statusLabel}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      Detected: {new Date(t.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>

                <div className="space-y-3.5 mb-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white/[0.03] rounded-lg p-2 border border-white/5">
                      <p className="text-[10px] text-slate-500 uppercase">Risk Score</p>
                      <p className={`text-base font-mono font-bold mt-0.5 ${
                        isCritical ? 'text-critical' : isMedium ? 'text-warning' : 'text-orange-400'
                      }`}>{t.risk_score}%</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2 border border-white/5">
                      <p className="text-[10px] text-slate-500 uppercase">Confidence</p>
                      <p className="text-base font-mono font-bold mt-0.5 text-slate-200">{t.confidence}%</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2 border border-white/5">
                      <p className="text-[10px] text-slate-500 uppercase">Deviation</p>
                      <p className="text-base font-mono font-bold mt-0.5 text-warning">{t.behavior_deviation}%</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-medium">Anomaly Context</p>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2 bg-white/5 p-2 rounded border border-white/5 leading-relaxed font-mono">
                      {t.anomaly_details}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 border-t border-white/5 pt-3.5">
                  <button
                    onClick={() => setInvestigatingThreat(t)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg py-2 text-xs font-semibold transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    INVESTIGATE
                  </button>
                  {t.status !== 'Isolated' && t.status !== 'Dismissed' && (
                    <>
                      <button
                        onClick={() => handleForceLogout(t.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 border border-warning/20 bg-warning/5 hover:bg-warning/15 text-warning rounded-lg py-2 text-xs font-semibold transition"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        TERMINATE
                      </button>
                      <button
                        onClick={() => handleIsolateEndpoint(t.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 border border-critical/20 bg-critical/5 hover:bg-critical/15 text-critical rounded-lg py-2 text-xs font-semibold transition shadow-glow-red/5"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        ISOLATE
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* INVESTIGATION DETAILS MODAL */}
      <AnimatePresence>
        {investigatingThreat && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
              onClick={() => setInvestigatingThreat(null)}
            />
            <motion.div
              initial={{ scale: 0.95, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 16, opacity: 0 }}
              className="relative w-full max-w-lg bg-card border border-white/10 rounded-xl p-6 shadow-glow"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                  <BrainCircuit className="text-primary w-5.5 h-5.5 animate-pulse" />
                  Investigation Board
                </h3>
                <button onClick={() => setInvestigatingThreat(null)} className="text-slate-400 hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* User Header */}
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                  <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {investigatingThreat.user_name[0]}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">{investigatingThreat.user_name}</h4>
                    <p className="text-xs text-slate-500">{investigatingThreat.department} · {investigatingThreat.role}</p>
                  </div>
                  <span className={`ml-auto text-[10px] font-mono px-2 py-0.5 rounded-full bg-critical/15 text-critical border border-critical/30 font-semibold`}>
                    RISK {investigatingThreat.risk_score}%
                  </span>
                </div>

                {/* AI Analysis metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-white/5 p-3 rounded-lg bg-white/[0.02]">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wide">Confidence Score</span>
                    <p className="text-lg font-mono font-bold mt-1 text-slate-300">{investigatingThreat.confidence}%</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Model probability confidence</p>
                  </div>
                  <div className="border border-white/5 p-3 rounded-lg bg-white/[0.02]">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wide">Behavior Drift</span>
                    <p className="text-lg font-mono font-bold mt-1 text-warning">+{investigatingThreat.behavior_deviation}%</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Deviation from historical baseline</p>
                  </div>
                </div>

                {/* Findings Details */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wide">Detailed AI Explanations</span>
                  <div className="bg-white/5 rounded-lg p-3 border border-white/5 space-y-2">
                    <div className="flex gap-2 text-xs text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-critical mt-1.5 shrink-0" />
                      <p>{investigatingThreat.anomaly_details}</p>
                    </div>
                    <div className="flex gap-2 text-xs text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-warning mt-1.5 shrink-0" />
                      <p>Time pattern deviates from normal work hours (9:00 AM - 5:00 PM).</p>
                    </div>
                    <div className="flex gap-2 text-xs text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                      <p>Large data movement is outside of user's department permissions.</p>
                    </div>
                  </div>
                </div>

                {/* Operations Board */}
                <div className="border-t border-white/5 pt-4">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wide block mb-2">SOC Threat Action Options</span>
                  <div className="grid grid-cols-2 gap-2">
                    {investigatingThreat.status !== 'Isolated' && investigatingThreat.status !== 'Dismissed' && (
                      <button
                        onClick={() => {
                          handleIsolateEndpoint(investigatingThreat.id)
                          setInvestigatingThreat(null)
                        }}
                        className="flex items-center justify-center gap-1.5 bg-critical hover:bg-red-600 text-white rounded-lg py-2.5 text-xs font-semibold transition shadow-glow-red"
                      >
                        <Zap className="w-4 h-4" />
                        ISOLATE HOST
                      </button>
                    )}
                    {investigatingThreat.status !== 'Dismissed' ? (
                      <button
                        onClick={() => handleUpdateStatus(investigatingThreat.id, 'Dismissed')}
                        className="flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-lg py-2.5 text-xs font-semibold transition"
                      >
                        <Check className="w-4 h-4" />
                        DISMISS THREAT
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(investigatingThreat.id, 'Active')}
                        className="flex items-center justify-center gap-1.5 bg-primary hover:bg-blue-600 text-white rounded-lg py-2.5 text-xs font-semibold transition shadow-glow"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        REACTIVATE THREAT
                      </button>
                    )}
                    {investigatingThreat.status === 'Active' && (
                      <button
                        onClick={() => handleUpdateStatus(investigatingThreat.id, 'Investigating')}
                        className="col-span-2 flex items-center justify-center gap-1.5 bg-warning hover:bg-yellow-600 text-bg rounded-lg py-2 text-xs font-semibold transition"
                      >
                        <Activity className="w-4 h-4" />
                        MARK UNDER INVESTIGATION
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

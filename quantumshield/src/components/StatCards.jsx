import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Users, ShieldAlert, Activity, ArrowUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'

export default function StatCards() {
  const { token } = useAuth()
  const [stats, setStats] = useState({
    threat_score: 95,
    threat_score_change: 12,
    active_users: 243,
    insider_threats_count: 5,
    risk_level: 'HIGH'
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await api.getDashboardStats(token)
        setStats(data)
      } catch (err) {
        console.error('Failed to load stats', err)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [token])

  const isCritical = stats.threat_score >= 80
  const isHigh = stats.threat_score >= 60 && stats.threat_score < 80
  const isMedium = stats.threat_score >= 30 && stats.threat_score < 60

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Threat Score - critical glowing */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-card p-5 border shadow-glow relative overflow-hidden ${
          isCritical ? 'border-critical/30 shadow-glow-red' : 
          isMedium ? 'border-warning/30 shadow-glow' : 'border-primary/30 shadow-glow'
        }`}
      >
        <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl ${
          isCritical ? 'bg-critical/10' : 'bg-primary/10'
        }`} />
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide">Threat Score</p>
            <p className="text-3xl font-display font-bold mt-2">
              {loading ? '...' : `${stats.threat_score}%`}
            </p>
          </div>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
            isCritical ? 'bg-critical/15' : 'bg-primary/15'
          }`}>
            <AlertTriangle className={`w-4.5 h-4.5 ${isCritical ? 'text-critical' : 'text-primary'}`} />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
            isCritical ? 'bg-critical/15 text-critical border-critical/30' : 
            isMedium ? 'bg-warning/15 text-warning border-warning/30' : 'bg-success/15 text-success border-success/30'
          }`}>
            {stats.threat_score >= 80 ? 'CRITICAL' : stats.threat_score >= 60 ? 'HIGH' : stats.threat_score >= 30 ? 'MEDIUM' : 'LOW'}
          </span>
          <span className={`text-xs flex items-center gap-0.5 ${isCritical ? 'text-critical' : 'text-slate-400'}`}>
            <ArrowUp className="w-3 h-3" /> {stats.threat_score_change}%
          </span>
        </div>
      </motion.div>

      {/* Active Users */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass-card p-5"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide">Active Users</p>
            <p className="text-3xl font-display font-bold mt-2">
              {loading ? '...' : stats.active_users}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
            <Users className="w-4.5 h-4.5 text-primary" />
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3">Currently online</p>
      </motion.div>

      {/* Insider Threats */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-5"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide">Insider Threats</p>
            <p className="text-3xl font-display font-bold mt-2">
              {loading ? '...' : stats.insider_threats_count}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-warning/15 flex items-center justify-center">
            <ShieldAlert className="w-4.5 h-4.5 text-warning" />
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3">Detected today</p>
      </motion.div>

      {/* Risk Level - gradient card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-xl p-5 relative overflow-hidden border border-white/10 shadow-glow"
        style={{
          background: stats.risk_level === 'CRITICAL' ? 'linear-gradient(135deg, #EF4444 0%, #7C3AED 100%)' : 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-white/70 uppercase tracking-wide">Risk Level</p>
            <p className="text-3xl font-display font-bold mt-2">
              {loading ? '...' : stats.risk_level}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
            <Activity className="w-4.5 h-4.5 text-white" />
          </div>
        </div>
        <p className="text-xs text-white/70 mt-3">Org-wide exposure</p>
      </motion.div>
    </div>
  )
}


import React, { useState, useEffect } from 'react'
import { Shield, Bell, Moon, Sun, LogOut, ChevronDown, ShieldAlert, Check, Clock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'

export default function Topbar() {
  const { user, logout, token } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  
  // Theme Toggle State
  const [isLight, setIsLight] = useState(() => document.documentElement.classList.contains('light'))

  useEffect(() => {
    const savedTheme = localStorage.getItem('quantumshield_theme')
    if (savedTheme === 'light') {
      document.documentElement.classList.add('light')
      document.body.classList.add('light')
      setIsLight(true)
    } else {
      document.documentElement.classList.remove('light')
      document.body.classList.remove('light')
      setIsLight(false)
    }
  }, [])

  const toggleTheme = () => {
    const nextLight = !isLight
    setIsLight(nextLight)
    if (nextLight) {
      document.documentElement.classList.add('light')
      document.body.classList.add('light')
      localStorage.setItem('quantumshield_theme', 'light')
    } else {
      document.documentElement.classList.remove('light')
      document.body.classList.remove('light')
      localStorage.setItem('quantumshield_theme', 'dark')
    }
  }
  
  // Notification Bell Popover State
  const [bellOpen, setBellOpen] = useState(false)
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchAlerts = async () => {
    if (!token) return
    try {
      setLoading(true)
      const data = await api.getThreats(token)
      // Show only active alerts (not dismissed)
      setAlerts(data.filter(t => t.status !== 'Dismissed').slice(0, 5))
    } catch (err) {
      console.error('Failed to load notifications in topbar', err)
    } finally {
      setLoading(false)
    }
  }

  // Poll alerts every 10 seconds or fetch on mount/token change
  useEffect(() => {
    fetchAlerts()
    const interval = setInterval(fetchAlerts, 10000)
    return () => clearInterval(interval)
  }, [token])

  const handleAction = async (e, id, newStatus) => {
    e.stopPropagation() // prevent closing dropdown
    try {
      await api.updateThreatStatus(id, newStatus, token)
      setAlerts(alerts.filter(a => a.id !== id))
    } catch (err) {
      console.error('Failed to update alert status from topbar', err)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const initial = user?.name?.trim()?.[0]?.toUpperCase() || 'U'

  return (
    <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-white/5 bg-card/40 backdrop-blur-md z-30">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
          <Shield className="w-4.5 h-4.5 text-primary" strokeWidth={2.2} />
        </div>
        <span className="font-display font-semibold text-lg tracking-tight">
          Quantum<span className="text-primary">Shield</span>
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setBellOpen(!bellOpen)
              setMenuOpen(false)
              if (!bellOpen) fetchAlerts()
            }}
            className={`relative p-2 rounded-lg hover:bg-white/5 transition ${
              bellOpen ? 'bg-white/5' : ''
            }`}
          >
            <Bell className="w-4.5 h-4.5 text-slate-300" />
            {alerts.length > 0 && (
              <motion.span
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-critical"
              />
            )}
          </button>

          <AnimatePresence>
            {bellOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setBellOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-72 glass-card p-1.5 z-20 max-h-96 overflow-y-auto"
                >
                  <div className="px-3 py-2 border-b border-white/5 mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">Alerts Queue</span>
                    <span className="text-[9px] font-mono bg-critical/10 text-critical border border-critical/20 px-1.5 py-0.5 rounded font-bold">
                      {alerts.length} NEW
                    </span>
                  </div>

                  {loading && alerts.length === 0 ? (
                    <div className="py-6 text-center">
                      <div className="w-5 h-5 rounded-full border-2 border-primary/30 border-t-primary animate-spin mx-auto" />
                    </div>
                  ) : alerts.length === 0 ? (
                    <div className="py-6 text-center text-slate-500 text-[10px]">
                      No active alerts in queue
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5 max-h-64 overflow-y-auto">
                      {alerts.map((a) => (
                        <div key={a.id} className="p-2.5 space-y-1.5 text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-200">{a.user_name}</span>
                            <span className="text-[9px] text-slate-500 font-mono">({a.department})</span>
                            <span className="ml-auto text-[9px] font-mono text-critical font-bold">{a.risk_score}%</span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-mono leading-normal line-clamp-2">
                            {a.anomaly_details}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[8px] text-slate-500 font-mono flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5" />
                              {new Date(a.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <div className="flex gap-1">
                              {a.status === 'Active' && (
                                <button
                                  onClick={(e) => handleAction(e, a.id, 'Investigating')}
                                  className="px-2 py-0.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded text-[9px] font-semibold transition"
                                >
                                  ACK
                                </button>
                              )}
                              <button
                                onClick={(e) => handleAction(e, a.id, 'Dismissed')}
                                  className="px-2 py-0.5 bg-success hover:bg-green-600 text-white rounded text-[9px] font-semibold transition"
                              >
                                RESOLVE
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-white/5 transition"
          title={isLight ? "Toggle Dark Mode" : "Toggle Light Mode"}
        >
          {isLight ? (
            <Sun className="w-4.5 h-4.5 text-warning" />
          ) : (
            <Moon className="w-4.5 h-4.5 text-slate-300" />
          )}
        </button>

        {/* User Account Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setMenuOpen(!menuOpen)
              setBellOpen(false)
            }}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full bg-white/5 border border-white/10 hover:border-primary/50 transition"
          >
            <span className="w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xs font-semibold text-primary font-mono">
              {initial}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-48 glass-card p-1.5 z-20"
                >
                  <div className="px-3 py-2 border-b border-white/5 mb-1">
                    <p className="text-sm font-medium truncate">{user?.name || 'User'}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-critical hover:bg-critical/10 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}


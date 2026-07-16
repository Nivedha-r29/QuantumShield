import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Mail, Lock, AlertCircle } from 'lucide-react'
import LoadingScreen from '../components/LoadingScreen.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const MIN_LOADING_MS = 2400

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const minDelay = new Promise((resolve) => setTimeout(resolve, MIN_LOADING_MS))

    try {
      await Promise.all([login(email, password), minDelay])
      navigate('/', { replace: true })
    } catch (err) {
      setLoading(false)
      setError(err.message || 'Invalid email or password')
    }
  }

  if (loading) return <LoadingScreen />

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-bg flex items-center justify-center">
      {/* Animated cyber grid background */}
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-b from-bg via-transparent to-bg" />

      {/* Scanning sweep */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(37,99,235,0.08) 45%, rgba(37,99,235,0.18) 50%, rgba(37,99,235,0.08) 55%, transparent 100%)',
          backgroundSize: '100% 300%',
        }}
        animate={{ backgroundPositionY: ['0%', '100%'] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      />

      {/* Floating threat pings (stand-in for world map) */}
      {PINGS.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-critical"
          style={{ top: p.top, left: p.left, width: 6, height: 6 }}
          animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.8, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: p.delay }}
        >
          <div className="absolute inset-0 rounded-full bg-critical animate-ping" />
        </motion.div>
      ))}

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-[380px] glass-card p-8 shadow-glow"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-3 shadow-glow">
            <Shield className="w-7 h-7 text-primary" strokeWidth={2} />
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Quantum<span className="text-primary">Shield</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 tracking-wide uppercase font-mono">
            Security Operations Center
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-blue-600 transition rounded-lg py-2.5 text-sm font-semibold tracking-wide shadow-glow flex items-center justify-center gap-2"
          >
            <Shield className="w-4 h-4" />
            LOGIN
          </button>

          <div className="flex items-center justify-between text-xs">
            <a href="#" className="text-slate-400 hover:text-primary transition">
              Forgot Password
            </a>
            <Link to="/signup" className="text-slate-400 hover:text-primary transition">
              Create account
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

const PINGS = [
  { top: '20%', left: '15%', delay: 0 },
  { top: '30%', left: '70%', delay: 0.4 },
  { top: '65%', left: '25%', delay: 0.8 },
  { top: '75%', left: '80%', delay: 1.2 },
  { top: '45%', left: '50%', delay: 1.6 },
  { top: '15%', left: '85%', delay: 2.0 },
]

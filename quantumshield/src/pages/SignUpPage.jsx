import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldPlus, User, Mail, Lock, AlertCircle } from 'lucide-react'
import LoadingScreen from '../components/LoadingScreen.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const MIN_LOADING_MS = 2400
const SIGNUP_STEPS = [
  'Creating your account...',
  'Securing your credentials...',
  'Redirecting to Dashboard...',
]

export default function SignUpPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)
    const minDelay = new Promise((resolve) => setTimeout(resolve, MIN_LOADING_MS))

    try {
      await Promise.all([signup(name, email, password, confirmPassword), minDelay])
      navigate('/', { replace: true })
    } catch (err) {
      setLoading(false)
      setError(err.message || 'Could not create account')
    }
  }

  if (loading) return <LoadingScreen steps={SIGNUP_STEPS} />

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-bg flex items-center justify-center">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-b from-bg via-transparent to-bg" />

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

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-[380px] glass-card p-8 shadow-glow"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-3 shadow-glow">
            <ShieldPlus className="w-7 h-7 text-primary" strokeWidth={2} />
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Quantum<span className="text-primary">Shield</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 tracking-wide uppercase font-mono">
            Create your account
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
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
            />
          </div>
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
              placeholder="Password (min. 8 characters)"
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-blue-600 transition rounded-lg py-2.5 text-sm font-semibold tracking-wide shadow-glow flex items-center justify-center gap-2"
          >
            <ShieldPlus className="w-4 h-4" />
            SIGN UP
          </button>

          <div className="text-center text-xs">
            <span className="text-slate-500">Already have an account? </span>
            <Link to="/login" className="text-primary hover:underline">
              Log in
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

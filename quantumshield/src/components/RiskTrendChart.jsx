import React, { useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { TrendingUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'
import PanelCard from './PanelCard.jsx'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p className="text-slate-400">{label}</p>
      <p className="text-white font-semibold">Risk: {payload[0].value}</p>
    </div>
  )
}

export default function RiskTrendChart() {
  const { token } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getDashboardCharts(token)
        setData(res.risk_trend)
      } catch (err) {
        console.error('Failed to load risk trend chart', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [token])

  return (
    <PanelCard title="Risk Trend" subtitle="Rolling 12-month score" icon={TrendingUp}>
      {loading ? (
        <div className="flex justify-center items-center h-[220px]">
          <div className="w-6 h-6 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="riskLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, 100]}
              ticks={[0, 20, 50, 80, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="risk"
              stroke="url(#riskLine)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: '#EF4444' }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </PanelCard>
  )
}


import React, { useState, useEffect } from 'react'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'
import { PieChart as PieIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'
import PanelCard from './PanelCard.jsx'

export default function RiskDistributionChart() {
  const { token } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getDashboardCharts(token)
        setData(res.risk_distribution)
      } catch (err) {
        console.error('Failed to load risk distribution chart', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [token])

  return (
    <PanelCard title="User Risk Distribution" subtitle="By severity band" icon={PieIcon}>
      {loading ? (
        <div className="flex justify-center items-center h-[220px]">
          <div className="w-6 h-6 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: '#111827',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span className="text-xs text-slate-400">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </PanelCard>
  )
}


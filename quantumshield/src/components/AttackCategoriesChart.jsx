import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'
import { BarChart3 } from 'lucide-react'
import PanelCard from './PanelCard.jsx'

const data = [
  { name: 'Privilege Abuse', value: 34, color: '#EF4444' },
  { name: 'Data Theft', value: 28, color: '#F97316' },
  { name: 'USB', value: 19, color: '#FACC15' },
  { name: 'VPN', value: 14, color: '#2563EB' },
  { name: 'Credential Abuse', value: 22, color: '#7C3AED' },
]

export default function AttackCategoriesChart() {
  return (
    <PanelCard title="Attack Categories" subtitle="Incidents by vector" icon={BarChart3}>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 16 }}>
          <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#94A3B8"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={110}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            contentStyle={{
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </PanelCard>
  )
}

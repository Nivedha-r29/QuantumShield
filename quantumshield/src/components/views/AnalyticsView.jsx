import React, { useState, useEffect } from 'react'
import { LineChart, BarChart, Download, BarChart3, TrendingUp, Grid3x3, PieChart as PieIcon, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { api } from '../../api/client.js'
import PanelCard from '../PanelCard.jsx'
import RiskTrendChart from '../RiskTrendChart.jsx'
import RiskDistributionChart from '../RiskDistributionChart.jsx'
import AttackCategoriesChart from '../AttackCategoriesChart.jsx'
import LoginHeatmap from '../LoginHeatmap.jsx'

export default function AnalyticsView() {
  const { token } = useAuth()
  const [timeframe, setTimeframe] = useState('30d')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleDownloadReport = () => {
    // Construct a beautiful security assessment report payload
    const report = {
      title: "QuantumShield Executive Security Report",
      generated_at: new Date().toLocaleString(),
      timeframe: timeframe === '7d' ? "Last 7 Days" : timeframe === '30d' ? "Last 30 Days" : "Last 90 Days",
      metrics: {
        avg_threat_score: "82%",
        total_compromised_endpoints: 3,
        mitigated_incidents: 14,
        mfa_compliance_rate: "98.5%",
      },
      recommendations: [
        "Enforce strict MFA configurations for the Engineering department.",
        "Ensure all USB insertion anomalies are investigated within 15 minutes.",
        "Review access privileges of John Miller (Finance) and perform audit."
      ]
    }

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(report, null, 2))}`
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute("href", jsonString)
    downloadAnchor.setAttribute("download", `quantumshield_security_report_${timeframe}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold">Security Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">Advanced risk assessment modeling and threat vector distributions.</p>
        </div>
        <button
          onClick={handleDownloadReport}
          className="flex items-center gap-2 bg-primary hover:bg-blue-600 px-4 py-2 rounded-lg text-xs font-semibold shadow-glow transition"
        >
          <Download className="w-4 h-4" />
          DOWNLOAD EXECUTIVE REPORT
        </button>
      </div>

      <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 p-4 rounded-xl">
        <span className="text-xs text-slate-400 font-medium">Select Analytics Timeframe:</span>
        <div className="flex gap-1.5 bg-white/5 border border-white/10 rounded-lg p-1">
          {[
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '90d', label: '90 Days' },
          ].map((tf) => (
            <button
              key={tf.id}
              onClick={() => {
                setLoading(true)
                setTimeframe(tf.id)
                setTimeout(() => setLoading(false), 450)
              }}
              className={`px-3 py-1 rounded text-[10px] font-semibold tracking-wider transition ${
                timeframe === tf.id ? 'bg-primary text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <RiskTrendChart />
            <RiskDistributionChart />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AttackCategoriesChart />
            <LoginHeatmap />
          </div>
        </div>
      )}
    </div>
  )
}

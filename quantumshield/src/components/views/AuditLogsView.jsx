import React, { useState, useEffect } from 'react'
import { ScrollText, Search, Download, ShieldAlert, AlertTriangle, Info } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { api } from '../../api/client.js'
import PanelCard from '../PanelCard.jsx'

export default function AuditLogsView() {
  const { token } = useAuth()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('ALL')
  const [error, setError] = useState('')

  const fetchLogs = async () => {
    try {
      setLoading(true)
      const data = await api.getAuditLogs(token)
      setLogs(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to fetch audit logs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [token])

  const filteredLogs = logs.filter(l => {
    const matchesSearch = 
      l.username.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      (l.details && l.details.toLowerCase().includes(search.toLowerCase()))
      
    const matchesSeverity = severityFilter === 'ALL' || l.severity === severityFilter

    return matchesSearch && matchesSeverity
  })

  const exportLogs = () => {
    if (filteredLogs.length === 0) return
    
    // Create CSV content
    const headers = ['ID', 'Timestamp', 'Username', 'Action', 'Severity', 'Details']
    const rows = filteredLogs.map(l => [
      l.id,
      new Date(l.timestamp).toISOString(),
      l.username,
      l.action,
      l.severity,
      l.details || ''
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `quantumshield_audit_logs_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-critical/15 text-critical border-critical/30'
      case 'WARNING':
        return 'bg-orange-500/15 text-orange-400 border-orange-500/30'
      case 'INFO':
      default:
        return 'bg-primary/15 text-primary border-primary/30'
    }
  }

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return <ShieldAlert className="w-3.5 h-3.5 text-critical shrink-0" />
      case 'WARNING':
        return <AlertTriangle className="w-3.5 h-3.5 text-orange-400 shrink-0" />
      case 'INFO':
      default:
        return <Info className="w-3.5 h-3.5 text-primary shrink-0" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold">Audit Logs</h1>
          <p className="text-sm text-slate-500 mt-0.5">Chronological record of system configurations and security events.</p>
        </div>
        <button
          onClick={exportLogs}
          disabled={filteredLogs.length === 0}
          className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition disabled:opacity-40"
        >
          <Download className="w-4 h-4" />
          EXPORT CSV
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
          <ShieldAlert className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search logs by action, email, details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2 text-xs outline-none focus:border-primary transition"
          />
        </div>
        <div className="flex gap-1.5 bg-white/5 border border-white/10 rounded-lg p-1">
          {['ALL', 'INFO', 'WARNING', 'CRITICAL'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1 rounded text-[10px] font-semibold tracking-wider transition ${
                severityFilter === sev ? 'bg-primary text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <PanelCard title="System Activity Log Feed" icon={ScrollText}>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            No audit logs found matching the filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-500 border-b border-white/5 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 font-medium">Timestamp</th>
                  <th className="py-2.5 font-medium">User</th>
                  <th className="py-2.5 font-medium">Event</th>
                  <th className="py-2.5 font-medium">Severity</th>
                  <th className="py-2.5 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((l) => (
                  <tr key={l.id} className="border-b border-white/[0.03] hover:bg-white/[0.01] transition align-top">
                    <td className="py-3 font-mono text-slate-500 shrink-0 whitespace-nowrap">
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 text-slate-300 font-semibold max-w-[150px] truncate">{l.username}</td>
                    <td className="py-3 text-slate-200 font-medium max-w-[180px] truncate">{l.action}</td>
                    <td className="py-3">
                      <span className={`flex items-center gap-1 w-fit text-[9px] font-mono px-2 py-0.5 rounded-full border font-semibold ${getSeverityStyle(l.severity)}`}>
                        {getSeverityIcon(l.severity)}
                        {l.severity}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400 font-mono break-all leading-normal max-w-sm">
                      {l.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelCard>
    </div>
  )
}

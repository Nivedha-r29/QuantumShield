import React, { useState, useEffect } from 'react'
import { Settings, Shield, KeyRound, Globe, Terminal, Save, CheckCircle, ShieldAlert, BellRing } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { api } from '../../api/client.js'
import PanelCard from '../PanelCard.jsx'

export default function SettingsView() {
  const { token, user: currentUser } = useAuth()
  
  // Settings Form States
  const [mfaEnabled, setMfaEnabled] = useState(true)
  const [sessionTimeout, setSessionTimeout] = useState(30)
  const [passwordComplexity, setPasswordComplexity] = useState('High')
  const [ipWhitelist, setIpWhitelist] = useState('10.0.0.0/8')
  const [debugMode, setDebugMode] = useState(false)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [slackNotifications, setSlackNotifications] = useState(false)
  const [desktopNotifications, setDesktopNotifications] = useState(true)
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [error, setError] = useState('')

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const data = await api.getSettings(token)
      setMfaEnabled(data.mfa_enabled)
      setSessionTimeout(data.session_timeout)
      setPasswordComplexity(data.password_complexity)
      setIpWhitelist(data.ip_whitelist)
      setDebugMode(data.debug_mode)
      setEmailNotifications(data.email_notifications)
      setSlackNotifications(data.slack_notifications)
      setDesktopNotifications(data.desktop_notifications)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load system settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [token])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setToastMessage('')

    try {
      const data = await api.saveSettings({
        mfa_enabled: mfaEnabled,
        session_timeout: sessionTimeout,
        password_complexity: passwordComplexity,
        ip_whitelist: ipWhitelist,
        debug_mode: debugMode,
        email_notifications: emailNotifications,
        slack_notifications: slackNotifications,
        desktop_notifications: desktopNotifications
      }, token)
      
      // Update form values with returned values just in case
      setMfaEnabled(data.mfa_enabled)
      setSessionTimeout(data.session_timeout)
      setPasswordComplexity(data.password_complexity)
      setIpWhitelist(data.ip_whitelist)
      setDebugMode(data.debug_mode)
      setEmailNotifications(data.email_notifications)
      setSlackNotifications(data.slack_notifications)
      setDesktopNotifications(data.desktop_notifications)
      
      setToastMessage('Configurations saved and applied to system.')
      setTimeout(() => setToastMessage(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to update security configurations')
    } finally {
      setSaving(false)
    }
  }

  const isAdmin = currentUser?.role === 'Admin'

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-xl font-semibold">Security Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Configure organization-wide parameters and alert distribution nodes.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
          <ShieldAlert className="w-4 h-4" />
          {error}
        </div>
      )}

      {toastMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-xs text-success shadow-glow-green/10">
          <CheckCircle className="w-4 h-4" />
          {toastMessage}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          {/* Identity & Authentication card */}
          <PanelCard title="Identity & Authentication" icon={KeyRound}>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Enforce Multi-Factor Authentication (MFA)</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Require all employees to set up and use MFA devices.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mfaEnabled}
                    disabled={!isAdmin}
                    onChange={(e) => setMfaEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-400 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white peer-checked:after:border-white disabled:opacity-50" />
                </label>
              </div>

              <div className="flex flex-col gap-2 py-2 border-b border-white/5">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">Interactive Session Timeout</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Logout users automatically after minutes of inactivity.</p>
                  </div>
                  <span className="text-xs font-mono text-primary font-semibold">{sessionTimeout} minutes</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={sessionTimeout}
                  disabled={!isAdmin}
                  onChange={(e) => setSessionTimeout(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary disabled:opacity-50"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Password Complexity Policies</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Enforce characters, symbols, and length parameters.</p>
                </div>
                <select
                  value={passwordComplexity}
                  disabled={!isAdmin}
                  onChange={(e) => setPasswordComplexity(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-2.5 py-1.5 outline-none text-xs text-slate-300 focus:border-primary disabled:opacity-50"
                >
                  <option value="Low">Low (Min 6 chars)</option>
                  <option value="Medium">Medium (Min 8 chars, 1 uppercase)</option>
                  <option value="High">High (Min 8 chars, mixed case, symbol)</option>
                </select>
              </div>
            </div>
          </PanelCard>

          {/* Alerts Notification Modes */}
          <PanelCard title="Alert Notification Settings" icon={BellRing}>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Email Notifications</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Send a digest report of critical incidents to admin emails.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailNotifications}
                    disabled={!isAdmin}
                    onChange={(e) => setEmailNotifications(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-400 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white peer-checked:after:border-white disabled:opacity-50" />
                </label>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Slack Webhook Alerts</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Push real-time threat pings directly to Slack channels.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slackNotifications}
                    disabled={!isAdmin}
                    onChange={(e) => setSlackNotifications(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-400 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white peer-checked:after:border-white disabled:opacity-50" />
                </label>
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Browser Desktop Push Notifications</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Show native desktop notification when an anomaly triggers.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={desktopNotifications}
                    disabled={!isAdmin}
                    onChange={(e) => setDesktopNotifications(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-400 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white peer-checked:after:border-white disabled:opacity-50" />
                </label>
              </div>
            </div>
          </PanelCard>

          {/* Network Whitelists */}
          <PanelCard title="Network Whitelists" icon={Globe}>
            <div>
              <label className="block text-[10px] text-slate-500 uppercase tracking-wide mb-1.5">IP Address Whitelists (Comma separated)</label>
              <input
                type="text"
                value={ipWhitelist}
                disabled={!isAdmin}
                onChange={(e) => setIpWhitelist(e.target.value)}
                placeholder="E.g. 192.168.1.0/24, 10.0.0.0/8"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-primary font-mono text-slate-300 disabled:opacity-50"
              />
              <p className="text-[9px] text-slate-500 mt-1">Restrict privileged API calls and administrative connections to these networks.</p>
            </div>
          </PanelCard>

          {/* Developer Options */}
          <PanelCard title="Developer Options" icon={Terminal}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">System Debug Logs</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Expose raw stack traces and verbosity levels in system feed.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={debugMode}
                  disabled={!isAdmin}
                  onChange={(e) => setDebugMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-400 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white peer-checked:after:border-white disabled:opacity-50" />
              </label>
            </div>
          </PanelCard>

          {isAdmin && (
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-primary hover:bg-blue-600 px-6 py-2.5 rounded-lg text-xs font-semibold shadow-glow transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'SAVING CONFIG...' : 'SAVE SETTINGS'}
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  )
}

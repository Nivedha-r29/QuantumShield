import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, UserPlus, Search, Shield, X, Trash2, ShieldAlert, Ban, CheckCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { api } from '../../api/client.js'
import PanelCard from '../PanelCard.jsx'

export default function UsersView() {
  const { token, user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  
  // Add User modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [newUserName, setNewUserName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserPassword, setNewUserPassword] = useState('')
  const [newUserRole, setNewUserRole] = useState('Analyst')
  const [modalError, setModalError] = useState('')

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const data = await api.getUsers(token)
      setUsers(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [token])

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.updateUser(userId, { role: newRole }, token)
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
    } catch (err) {
      setError(err.message || 'Failed to update user role')
    }
  }

  const handleStatusToggle = async (user) => {
    const nextStatus = user.status === 'Active' ? 'Suspended' : 'Active'
    try {
      await api.updateUser(user.id, { status: nextStatus }, token)
      setUsers(users.map(u => u.id === user.id ? { ...u, status: nextStatus } : u))
    } catch (err) {
      setError(err.message || 'Failed to update user status')
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return
    try {
      await api.deleteUser(userId, token)
      setUsers(users.filter(u => u.id !== userId))
    } catch (err) {
      setError(err.message || 'Failed to delete user')
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    setModalError('')
    try {
      const newUser = await api.createUser({
        name: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole
      }, token)
      setUsers([newUser, ...users])
      setModalOpen(false)
      // Reset form
      setNewUserName('')
      setNewUserEmail('')
      setNewUserPassword('')
      setNewUserRole('Analyst')
    } catch (err) {
      setModalError(err.message || 'Failed to create user')
    }
  }

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const isAdmin = currentUser?.role === 'Admin'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold">User Directory</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage system access privileges and security profiles.</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-primary hover:bg-blue-600 px-4 py-2 rounded-lg text-xs font-semibold shadow-glow transition"
          >
            <UserPlus className="w-4 h-4" />
            CREATE USER
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
          <ShieldAlert className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search user by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2 text-xs outline-none focus:border-primary transition"
        />
      </div>

      <PanelCard title="All Registered Accounts" icon={Users}>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-500 border-b border-white/5 uppercase tracking-wider text-[10px]">
                  <th className="py-3 font-medium">Name</th>
                  <th className="py-3 font-medium">Email</th>
                  <th className="py-3 font-medium">Role</th>
                  <th className="py-3 font-medium">Risk Score</th>
                  <th className="py-3 font-medium">Status</th>
                  <th className="py-3 font-medium">Last Login</th>
                  {isAdmin && <th className="py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelf = u.id === currentUser.id
                  return (
                    <tr key={u.id} className="border-b border-white/[0.03] hover:bg-white/[0.01] transition">
                      <td className="py-3.5 font-semibold text-slate-200">
                        {u.name} {isSelf && <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded ml-1.5">You</span>}
                      </td>
                      <td className="py-3.5 text-slate-400 font-mono">{u.email}</td>
                      <td className="py-3.5">
                        {isAdmin && !isSelf ? (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="bg-white/5 border border-white/10 rounded px-2 py-1 outline-none text-xs text-slate-300 focus:border-primary"
                          >
                            <option value="Admin">Admin</option>
                            <option value="Analyst">Analyst</option>
                            <option value="Auditor">Auditor</option>
                          </select>
                        ) : (
                          <span className="text-slate-300 font-medium">{u.role}</span>
                        )}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`font-semibold font-mono ${
                            u.risk_score >= 80 ? 'text-critical' : u.risk_score >= 50 ? 'text-orange-400' : 'text-success'
                          }`}>
                            {u.risk_score}%
                          </span>
                          <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden shrink-0">
                            <div 
                              className={`h-full ${
                                u.risk_score >= 80 ? 'bg-critical' : u.risk_score >= 50 ? 'bg-orange-500' : 'bg-success'
                              }`} 
                              style={{ width: `${u.risk_score}%` }} 
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          u.status === 'Active' ? 'bg-success/10 text-success border-success/20' : 
                          u.status === 'Suspended' ? 'bg-warning/10 text-warning border-warning/20' : 
                          'bg-critical/10 text-critical border-critical/20'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-500 font-mono">
                        {u.last_login ? new Date(u.last_login).toLocaleString() : 'Never logged in'}
                      </td>
                      {isAdmin && (
                        <td className="py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {!isSelf && (
                              <>
                                <button
                                  onClick={() => handleStatusToggle(u)}
                                  title={u.status === 'Active' ? 'Suspend Access' : 'Activate Access'}
                                  className={`p-1.5 rounded hover:bg-white/5 transition ${
                                    u.status === 'Active' ? 'text-warning hover:text-warning' : 'text-success hover:text-success'
                                  }`}
                                >
                                  {u.status === 'Active' ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  title="Permanently Delete"
                                  className="p-1.5 rounded hover:bg-white/5 text-slate-500 hover:text-critical transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </PanelCard>

      {/* CREATE USER MODAL */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setModalOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.95, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 16, opacity: 0 }}
              className="relative w-full max-w-md bg-card border border-white/10 rounded-xl p-6 shadow-glow"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                  <UserPlus className="text-primary w-5 h-5" />
                  Add New User
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {modalError && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
                  <ShieldAlert className="w-4 h-4" />
                  {modalError}
                </div>
              )}

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="E.g. Jane Doe"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="E.g. jane.doe@quantumshield.io"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">Access Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-primary transition text-slate-300"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Analyst">Analyst</option>
                    <option value="Auditor">Auditor</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 border border-white/10 rounded-lg text-xs font-semibold hover:bg-white/5 transition"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary hover:bg-blue-600 rounded-lg text-xs font-semibold shadow-glow transition"
                  >
                    CREATE USER
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  let data = null
  try {
    data = await res.json()
  } catch {
    // no JSON body
  }

  if (!res.ok) {
    const message = data?.detail || 'Something went wrong. Please try again.'
    throw new Error(typeof message === 'string' ? message : 'Invalid request')
  }

  return data
}

export const api = {
  // Authentication
  signup: (payload) => request('/api/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/api/auth/me', { token }),

  // Dashboard Stats & Charts
  getDashboardStats: (token) => request('/api/dashboard/stats', { token }),
  getDashboardCharts: (token) => request('/api/dashboard/charts', { token }),

  // Users Management
  getUsers: (token) => request('/api/users', { token }),
  createUser: (payload, token) => request('/api/users', { method: 'POST', body: payload, token }),
  updateUser: (id, payload, token) => request(`/api/users/${id}`, { method: 'PUT', body: payload, token }),
  deleteUser: (id, token) => request(`/api/users/${id}`, { method: 'DELETE', token }),

  // Insider Threats
  getThreats: (token) => request('/api/threats', { token }),
  updateThreatStatus: (id, status, token) => request(`/api/threats/${id}/status`, { method: 'PUT', body: { status }, token }),
  isolateEndpoint: (id, token) => request(`/api/threats/${id}/isolate`, { method: 'POST', token }),
  forceLogout: (id, token) => request(`/api/threats/${id}/logout`, { method: 'POST', token }),

  // Audit Logs
  getAuditLogs: (token) => request('/api/audit-logs', { token }),

  // System Settings
  getSettings: (token) => request('/api/settings', { token }),
  saveSettings: (payload, token) => request('/api/settings', { method: 'POST', body: payload, token }),
}


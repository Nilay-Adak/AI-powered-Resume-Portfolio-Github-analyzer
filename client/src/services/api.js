/**
 * ==========================================================================
 * CODEFOLIO AI - CENTRALIZED API CLIENT
 * Supports Localhost, Wi-Fi Local Network IP, and Production Domains
 * ==========================================================================
 */

const getApiBaseUrl = () => {
  // If explicitly configured in .env, use it
  if (import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.trim()) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '') + '/api';
  }

  // Otherwise, automatically derive from current browser hostname
  // (Works on localhost, 127.0.0.1, or local network IPs like 192.168.x.x for mobile testing)
  const hostname = window.location.hostname || 'localhost';
  return `http://${hostname}:5000/api`;
};

export const API_BASE = getApiBaseUrl();

/**
 * Core API Request Wrapper
 */
export async function apiRequest(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('cf_jwt_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };

  const options = {
    method,
    headers
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

  try {
    const res = await fetch(url, options);

    if (res.status === 401) {
      // Clear token and trigger auth logout event
      localStorage.removeItem('cf_jwt_token');
      localStorage.removeItem('cf_user_data');
      window.dispatchEvent(new Event('cf_auth_expired'));
    }

    const data = await res.json().catch(() => ({ success: false, error: `HTTP ${res.status}` }));
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error(`[API Error] ${method} ${endpoint}:`, err.message);
    return {
      ok: false,
      status: 0,
      data: { success: false, error: `Network error connecting to backend (${err.message})` }
    };
  }
}

// Named API Helper Methods
export const api = {
  // Auth
  login: (credentials) => apiRequest('/auth/login', 'POST', credentials),
  register: (userData) => apiRequest('/auth/register', 'POST', userData),
  googleLogin: (data) => apiRequest('/auth/google', 'POST', data),
  getMe: () => apiRequest('/auth/me', 'GET'),
  updateProfile: (data) => apiRequest('/auth/profile', 'PUT', data),

  // Analyses
  getAnalysisState: () => apiRequest('/analyze/state', 'GET'),
  analyzeResume: (payload) => apiRequest('/analyze/resume', 'POST', payload),
  analyzeGitHub: (payload) => apiRequest('/analyze/github', 'POST', payload),
  analyzePortfolio: (payload) => apiRequest('/analyze/portfolio', 'POST', payload),
  syncCodingProfiles: (payload) => apiRequest('/analyze/coding', 'POST', payload),

  // AI Chat
  sendChatMessage: (payload) => apiRequest('/chat/message', 'POST', payload),
  getChatHistory: (sessionId) => apiRequest(`/chat/history?sessionId=${encodeURIComponent(sessionId)}`, 'GET'),
  clearChatHistory: (sessionId) => apiRequest(`/chat/history/${encodeURIComponent(sessionId)}`, 'DELETE'),

  // History
  getHistory: (params = '') => apiRequest(`/history${params}`, 'GET'),
  getHistoryById: (id) => apiRequest(`/history/${id}`, 'GET'),
  deleteHistoryById: (id) => apiRequest(`/history/${id}`, 'DELETE'),

  // Career & Interview
  getRoadmap: () => apiRequest('/career/roadmap', 'GET'),
  evaluateInterview: (payload) => apiRequest('/career/interview', 'POST', payload),
  getReports: () => apiRequest('/career/reports', 'GET'),

  // Health
  checkHealth: () => apiRequest('/health', 'GET')
};

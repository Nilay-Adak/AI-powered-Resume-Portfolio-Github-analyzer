/**
 * ==========================================================================
 * CODEFOLIO AI - AUTHENTICATION ENGINE & PROTECTED SESSION MANAGER
 * Connects directly to backend API (MongoDB + JWT)
 * ==========================================================================
 */

class AuthManager {
  constructor() {
    this.STORAGE_KEY = 'codefolio_auth_user';
    this.SESSION_KEY = 'codefolio_session_token';
    this.API_BASE = '/api/auth';
  }

  getToken() {
    return localStorage.getItem(this.SESSION_KEY) || sessionStorage.getItem(this.SESSION_KEY) || null;
  }

  getCurrentUser() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY) || sessionStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  isAuthenticated() {
    return Boolean(this.getToken() && this.getCurrentUser());
  }

  getAuthHeaders() {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  }

  setSession(user, token, remember = true) {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    storage.setItem(this.SESSION_KEY, token);

    // Clear opposite storage
    const otherStorage = remember ? sessionStorage : localStorage;
    otherStorage.removeItem(this.STORAGE_KEY);
    otherStorage.removeItem(this.SESSION_KEY);
  }

  async login(email, password, remember = true) {
    if (!email || !email.trim()) {
      throw new Error('Please enter your email address.');
    }
    if (!this.validateEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password) {
      throw new Error('Password is required.');
    }

    try {
      const res = await fetch(`${this.API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      this.setSession(data.user, data.token, remember);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  async register(userData) {
    const { name, email, password, confirmPassword, role, level } = userData;

    if (!name || !name.trim()) throw new Error('Full name is required.');
    if (!email || !email.trim()) throw new Error('Email address is required.');
    if (!this.validateEmail(email)) throw new Error('Please enter a valid email address.');
    if (!password || password.length < 6) throw new Error('Password must be at least 6 characters long.');
    if (password !== confirmPassword) throw new Error('Passwords do not match.');

    try {
      const res = await fetch(`${this.API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          confirmPassword,
          role,
          level
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Registration failed. Please try again.');
      }

      this.setSession(data.user, data.token, true);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  async loginWithGoogle() {
    const promptName = prompt('Enter your name for Google sign-in:', 'Developer User') || 'Developer User';
    const promptEmail = prompt('Enter your email address:', 'user@gmail.com') || `user_${Date.now()}@gmail.com`;

    try {
      const res = await fetch(`${this.API_BASE}/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: promptName, email: promptEmail })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Google login failed.');
      }

      this.setSession(data.user, data.token, true);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  updateUser(partialData) {
    const current = this.getCurrentUser() || {};
    const updated = { ...current, ...partialData };
    const isLocal = Boolean(localStorage.getItem(this.STORAGE_KEY));
    const storage = isLocal ? localStorage : sessionStorage;
    storage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
    return updated;
  }

  async updateProfile(partialData) {
    try {
      const res = await fetch(`${this.API_BASE}/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(partialData)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update profile.');
      }

      const current = this.getCurrentUser() || {};
      const updated = { ...current, ...data.user };
      const isLocal = Boolean(localStorage.getItem(this.STORAGE_KEY));
      const storage = isLocal ? localStorage : sessionStorage;
      storage.setItem(this.STORAGE_KEY, JSON.stringify(updated));

      return updated;
    } catch (err) {
      throw err;
    }
  }

  async refreshUser() {
    try {
      const res = await fetch(`${this.API_BASE}/me`, {
        headers: this.getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          const isLocal = Boolean(localStorage.getItem(this.STORAGE_KEY));
          const storage = isLocal ? localStorage : sessionStorage;
          storage.setItem(this.STORAGE_KEY, JSON.stringify(data.user));
          return data.user;
        }
      }
    } catch (e) {
      console.warn('Could not refresh user from backend:', e.message);
    }
    return this.getCurrentUser();
  }

  async sendPasswordReset(email) {
    if (!email || !email.trim()) throw new Error('Please enter your registered email address.');
    if (!this.validateEmail(email)) throw new Error('Please enter a valid email format.');

    const res = await fetch(`${this.API_BASE}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to send password reset.');
    }
    return true;
  }

  logout() {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.SESSION_KEY);
    sessionStorage.removeItem(this.STORAGE_KEY);
    sessionStorage.removeItem(this.SESSION_KEY);
    window.location.replace('login.html');
  }

  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.replace('login.html');
      return false;
    }
    return true;
  }

  redirectIfAuthenticated() {
    if (this.isAuthenticated()) {
      window.location.replace('dashboard.html');
      return true;
    }
    return false;
  }
}

// Global singleton
window.authManager = new AuthManager();

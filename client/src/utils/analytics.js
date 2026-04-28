const API_BASE = '/api';

export function trackEvent(type, metadata = {}) {
  try {
    const token = localStorage.getItem('cml-auth-token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    navigator.sendBeacon(
      `${API_BASE}/analytics`,
      new Blob([JSON.stringify({ type, metadata })], { type: 'application/json' })
    );
  } catch (e) {
    // Silent fail — analytics should never break the app
  }
}

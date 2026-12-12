const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

export const BACKEND_URL = isLocalhost
  ? (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')
  : '';

export const API_URL = `${BACKEND_URL}/api`;

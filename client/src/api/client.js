import axios from 'axios';

// Defaults to same-origin /api/v1 (works with Vercel Services rewrites and Vite dev proxy)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor to attach bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ecowatch_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to format errors friendly
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response ? error.response.status : 500;
    const data = error.response ? error.response.data : null;

    if (status === 401) {
      localStorage.removeItem('ecowatch_token');
      localStorage.removeItem('ecowatch_user');
      // If unauthorized on admin page, redirect
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login?expired=true';
      }
    }

    const friendlyError = {
      status,
      message: data?.error || error.message || 'An unexpected error occurred. Please try again.',
      details: data?.details || {},
    };

    return Promise.reject(friendlyError);
  }
);

export const isMockMode = import.meta.env.VITE_USE_MOCKS !== 'false';

// Helper to simulate network latency for mock mode
export const mockDelay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

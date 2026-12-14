import axios from 'axios';

/**
 * Pre-configured Axios instance for API calls.
 * Points to /api by default, proxied by Vite in development.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor ──
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined'
      ? (localStorage.getItem('amie_token') || sessionStorage.getItem('amie_token'))
      : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 globally — trigger auth popup modal
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('amie_token');
        localStorage.removeItem('amie_user');
        sessionStorage.removeItem('amie_token');
        sessionStorage.removeItem('amie_user');
        window.dispatchEvent(
          new CustomEvent('auth:required', {
            detail: {
              title: "Session Expired or Not Logged In",
              message: "Please log in or sign up to continue. Your progress will be saved to your account.",
              redirectTo: window.location.pathname
            }
          })
        );
      }
    }
    return Promise.reject(error);
  }
);

export default api;

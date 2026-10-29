import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Interactive Console Logging for API transparency
api.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: performance.now() };
    console.log(
      `%c[API ➡️ REQUEST] %c${config.method?.toUpperCase()} %c${config.baseURL}${config.url}`,
      'color: #3b82f6; font-weight: bold;',
      'color: #8b5cf6; font-weight: bold;',
      'color: #64748b;',
      config.data || config.params || ''
    );
    return config;
  },
  (error) => {
    console.error('[API ❌ REQUEST ERROR]', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    const duration = Math.round(performance.now() - (response.config.metadata?.startTime || 0));
    console.log(
      `%c[API ⬅️ ${response.status} OK] %c${response.config.method?.toUpperCase()} %c${response.config.url} %c(${duration}ms)`,
      'color: #10b981; font-weight: bold;',
      'color: #8b5cf6; font-weight: bold;',
      'color: #64748b;',
      'color: #f59e0b; font-style: italic;',
      response.data
    );
    return response;
  },
  (error) => {
    const status = error.response?.status || 'ERR';
    console.error(
      `%c[API ❌ ${status}] %c${error.config?.method?.toUpperCase()} %c${error.config?.url}`,
      'color: #ef4444; font-weight: bold;',
      'color: #8b5cf6; font-weight: bold;',
      'color: #64748b;',
      error.response?.data || error.message
    );
    return Promise.reject(error);
  }
);

export default api;


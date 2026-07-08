import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

const RETRYABLE_STATUS = [408, 425, 429, 500, 502, 503, 504];

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('nexus_user');
  if (stored) {
    try {
      const { token } = JSON.parse(stored);
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch {}
  }
  return config;
}, (err) => Promise.reject(err));

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const config = err.config || {};
    const status = err.response?.status;
    config.__retryCount = config.__retryCount || 0;
    if (
      config.__retryCount < 2
      && (!status || RETRYABLE_STATUS.includes(status))
      && !config.url?.includes('/auth/')
    ) {
      config.__retryCount += 1;
      await new Promise((resolve) => setTimeout(resolve, 400 * config.__retryCount));
      return api(config);
    }
    if (err.response?.status === 401) {
      localStorage.removeItem('nexus_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

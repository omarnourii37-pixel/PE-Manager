import axios from 'axios';

const API_BASE_URL = `http://${window.location.hostname}:8080/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Global Errors (like 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Logic to auto-logout the user if the token expired
      console.warn("Unauthorized access - Token expired or invalid.");
      // localStorage.removeItem('token');
      // window.location.reload(); 
    }
    return Promise.reject(error);
  }
);

export const agentService = {
  getStats: () => api.get('/pe/stats'),
  getAllPEs: () => api.get('/pe'),
  getAuditLogs: () => api.get('/audit-logs').catch(() => ({ data: [] })), // Graceful fallback if not implemented
};

export const adminService = {
  getAllUsers: () => api.get('/auth/users').catch(() => ({ data: [] })),
  createUser: (userData) => api.post('/auth/register', userData),
  deleteUser: (userId) => api.delete(`/auth/users/${userId}`),
};

export default api;

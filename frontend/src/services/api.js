import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const forgotPassword = (data) => API.post('/auth/forgot-password', data);
export const resetPassword = (token, data) => API.post(`/auth/reset-password/${token}`, data);
export const verifyEmail = (token) => API.get(`/auth/verify-email/${token}`);
export const resendVerification = () => API.post('/auth/resend-verification');
export const updateProfile = (data) => API.put('/auth/profile', data);
export const changePassword = (data) => API.put('/auth/change-password', data);

// Leads
export const searchLeads = (data) => API.post('/leads/search', data);
export const enrichLead = (data) => API.post('/leads/enrich', data);
export const saveLead = (data) => API.post('/leads/save', data);
export const getLeads = (params) => API.get('/leads', { params });
export const getLeadById = (leadId) => API.get(`/leads/${leadId}`);
export const scoreLead = (data) => API.post('/leads/score', data);
export const updateLeadNotes = (leadId, notes) => API.put(`/leads/${leadId}/notes`, { notes });
export const deleteLead = (leadId) => API.delete(`/leads/${leadId}`);
export const getDashboardStats = () => API.get('/leads/dashboard');
export const exportLeads = () => API.get('/leads/export', { responseType: 'blob' });

// AI / Email
export const generateEmail = (data) => API.post('/ai/generate-email', data);
export const saveEmail = (data) => API.post('/ai/save', data);
export const sendEmail = (data) => API.post('/ai/send', data);
export const getEmails = (params) => API.get('/ai', { params });

// Pipeline
export const getPipeline = () => API.get('/pipeline');
export const updatePipeline = (data) => API.post('/pipeline/update', data);

export default API;

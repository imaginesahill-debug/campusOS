import axios from 'axios';

// Use a relative API path by default so the dev server can proxy requests to the backend.
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor to add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  adminSignup: (data) => api.post('/auth/signup', data),
  adminLogin: (data) => api.post('/auth/login', data),
  // User auth
  userSignup: (data) => api.post('/auth/user/signup', data),
  userLogin: (data) => api.post('/auth/user/login', data),
};

export const contestAPI = {
  createContest: (data) => api.post('/contests', data),
  addQuestion: (data) => api.post('/contests/add-question', data),
  getAllContests: () => api.get('/contests'),
  getContestDetails: (contestId) => api.get(`/contests/${contestId}`),
  updateContestStatus: (contestId, status) => api.patch(`/contests/${contestId}/status`, { status }),
};

export const registrationAPI = {
  registerForContest: (data) => api.post('/registrations', data),
  getRegistrations: (params) => api.get('/registrations/list/all', { params }),
  approveRegistration: (registrationId, reason) => {
    const data = reason ? { reason } : {};
    return api.patch(`/registrations/${registrationId}/approve`, data, { headers: { 'Content-Type': 'application/json' } });
  },
  rejectRegistration: (registrationId, reason) => {
    const data = reason ? { reason } : {};
    return api.patch(`/registrations/${registrationId}/reject`, data, { headers: { 'Content-Type': 'application/json' } });
  },
  getRegistrationStatus: (params) => api.get('/registrations/status', { params }),
};

export const submissionAPI = {
  submitAnswer: (data) => api.post('/submissions', data),
  executeCode: (data) => {
    if (data.questionId && data.sourceCode && data.language) {
      return api.post('/submissions/execute-direct', data);
    }
    return api.post('/submissions/execute', data);
  },
  getSubmissions: (params) => api.get('/submissions', { params }),
  getLeaderboard: (contestId) => api.get(`/submissions/${contestId}/leaderboard`),
  updateSubmission: (id, data) => api.patch(`/submissions/${id}`, data),
  finalizeRanking: (contestId, rankings) => api.post(`/submissions/${contestId}/finalize-ranking`, { rankings }),
};

export default api;

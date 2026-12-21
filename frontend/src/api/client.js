import axios from 'axios';

// Base API URL pointing to the FastAPI backend (via Vite proxy or direct URL)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Bearer token if present
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('prepvault_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 SESSION_REPLACED & Token Expiry
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const detail = error.response.data?.detail;
      if (detail === 'SESSION_REPLACED') {
        window.dispatchEvent(
          new CustomEvent('prepvault:session-replaced', {
            detail: {
              message:
                'Security Alert: Your PrepVault account was just opened on another phone or computer. The Single-Device Anti-Piracy Guard has logged you out of this session.',
            },
          })
        );
      }
    }
    return Promise.reject(error);
  }
);

// Stale-While-Revalidate Memory & Session Cache for instant zero-latency page switches
const swrMemoryCache = new Map();

const getCacheKey = (url, config) => {
  const paramStr = config?.params ? JSON.stringify(config.params) : '';
  return `${url}::curriculum-v2::${paramStr}`;
};

export const swrGet = async (url, config = {}) => {
  // Authorization and publication status must be rechecked for protected lessons.
  if (url.startsWith('/study/')) return client.get(url, config);
  const cacheKey = getCacheKey(url, config);

  // 1. Check in-memory Map
  if (swrMemoryCache.has(cacheKey)) {
    const cachedData = swrMemoryCache.get(cacheKey);
    // Background revalidation
    client.get(url, config).then((res) => {
      swrMemoryCache.set(cacheKey, res.data);
      try {
        sessionStorage.setItem(`pv_swr_${cacheKey}`, JSON.stringify(res.data));
      } catch {}
    }).catch(() => {});

    return { data: cachedData, status: 200, fromCache: true };
  }

  // 2. Check sessionStorage
  try {
    const sessionItem = sessionStorage.getItem(`pv_swr_${cacheKey}`);
    if (sessionItem) {
      const cachedData = JSON.parse(sessionItem);
      swrMemoryCache.set(cacheKey, cachedData);

      // Background revalidation
      client.get(url, config).then((res) => {
        swrMemoryCache.set(cacheKey, res.data);
        try {
          sessionStorage.setItem(`pv_swr_${cacheKey}`, JSON.stringify(res.data));
        } catch {}
      }).catch(() => {});

      return { data: cachedData, status: 200, fromCache: true };
    }
  } catch {}

  // 3. Network fetch
  const res = await client.get(url, config);
  swrMemoryCache.set(cacheKey, res.data);
  try {
    sessionStorage.setItem(`pv_swr_${cacheKey}`, JSON.stringify(res.data));
  } catch {}
  return res;
};

export const invalidateSwrCache = (urlPrefix = '') => {
  if (!urlPrefix) {
    swrMemoryCache.clear();
    try {
      Object.keys(sessionStorage).forEach((key) => {
        if (key.startsWith('pv_swr_')) sessionStorage.removeItem(key);
      });
    } catch {}
    return;
  }

  for (const key of swrMemoryCache.keys()) {
    if (key.startsWith(urlPrefix)) {
      swrMemoryCache.delete(key);
    }
  }
  try {
    Object.keys(sessionStorage).forEach((key) => {
      if (key.startsWith(`pv_swr_${urlPrefix}`)) {
        sessionStorage.removeItem(key);
      }
    });
  } catch {}
};

// Catalog APIs
export const catalogAPI = {
  getCategories: () => swrGet('/catalog/categories'),
  getTracks: (params) => swrGet('/catalog/tracks', { params }),
  getSubjects: (params) => swrGet('/catalog/subjects', { params }),
  getSubjectDetail: (id) => swrGet(`/catalog/subjects/${id}`),
  getCoverage: (id) => client.get(`/catalog/subjects/${id}/coverage`),
  getSyllabusChoices: () => swrGet('/catalog/syllabus-choices'),
  getUniversityPresets: () => swrGet('/catalog/university-presets'),
  search: (q, params) => client.get('/catalog/search', { params: { q, ...params } }),
  getMetrics: () => swrGet('/catalog/summary-metrics'),
};

// Study Reader APIs
export const studyAPI = {
  getUnit: (id) => swrGet(`/study/units/${id}`),
  getFullOutline: (subjectId) => client.get(`/study/subjects/${subjectId}/full-outline`),
  getCompendium: (subjectId) => swrGet(`/study/subjects/${subjectId}/compendium`),
  toggleBookmark: async (itemType, itemId) => {
    const res = await client.post('/study/bookmark', { item_type: itemType, item_id: itemId });
    invalidateSwrCache('/catalog/subjects');
    invalidateSwrCache('/study/units');
    return res;
  },
  toggleProgress: async (unitId, completed) => {
    const res = await client.post('/study/progress', { unit_id: unitId, completed });
    invalidateSwrCache('/catalog/subjects');
    invalidateSwrCache('/study/units');
    return res;
  },
};

// MCQ & Simulator APIs
export const mcqAPI = {
  startAttempt: (data) => client.post('/mcq/attempts', data),
  getQuestions: (params) => client.get('/mcq/questions', { params }),
  getExamQuestions: (params) => client.get('/mcq/exam-questions', { params }),
  getPracticePaper: (params) => client.get('/mcq/practice-paper', { params, paramsSerializer: { indexes: null } }),
  getStats: (params) => client.get('/mcq/stats', { params }),
  submitSimulator: (data) => client.post('/mcq/submit-simulator', data),
  getMistakes: () => client.get('/mcq/mistake-notebook'),
  deleteMistake: (id) => client.delete(`/mcq/mistake-notebook/${id}`),
  createChallengeRoom: (data) => client.post('/mcq/challenge-room/create', data),
  getChallengeRoom: (code) => client.get(`/mcq/challenge-room/${code}`),
  submitChallengeRoom: (code, data) => client.post(`/mcq/challenge-room/${code}/submit`, data),
  getChallengeRoomLeaderboard: (code) => client.get(`/mcq/challenge-room/${code}/leaderboard`),
};

// Payment APIs
export const paymentsAPI = {
  getMethods: () => client.get('/payments/methods'),
  submitTID: (data) => client.post('/payments/submit-tid', data),
  getMyHistory: () => client.get('/payments/my-history'),
  getStatus: () => client.get('/payments/my-status'),
  getMyRequests: () => client.get('/payments/my-requests'),
  submitRequest: (data) => client.post('/payments/submit-tid', data),
  createRequest: (data) => client.post('/payments/submit-tid', data),
};

// Auth APIs
export const authAPI = {
  login: (data) => client.post('/auth/login', data),
  register: (data) => client.post('/auth/register', data),
  getMe: () => client.get('/auth/me'),
  logout: () => client.post('/auth/logout'),
};

// Admin APIs
export const adminAPI = {
  getStats: () => client.get('/admin/stats'),
  getPayments: (params) => client.get('/admin/payments', { params }),
  verifyPayment: (id, data) => client.post(`/admin/payments/${id}/verify`, data),
  getScopeReviews: () => client.get('/admin/enrollments/scope-review'),
  resolveScope: (id, data) => client.post(`/admin/enrollments/${id}/resolve-scope`, data),
  getStudents: () => client.get('/admin/students'),
  resetDevice: (id) => client.post(`/admin/students/${id}/reset-device`),
  bulkImport: (data) => client.post('/admin/bulk-import', data),
};

// Gamification APIs
export const gamificationAPI = {
  getProfile: () => client.get('/gamification/profile'),
  getStreak: () => client.get('/gamification/profile'),
  updateUniversity: (universityName) => client.put('/gamification/university', { university_name: universityName }),
  awardXP: (xpAmount, source, details) => client.post('/gamification/award-xp', { xp_amount: xpAmount, source, details }),
  awardPoints: (data) => {
    if (typeof data === 'number') {
      return gamificationAPI.awardXP(data, 'study_task', 'Study Task Points');
    }
    const amount = data?.points || data?.xp || data?.xp_amount || 25;
    const source = data?.source || data?.reason || 'study_task';
    const details = data?.details || data?.reason || 'Study Activity';
    return gamificationAPI.awardXP(amount, source, details);
  },
  submitBlitzScore: (score, pairsMatched = 8) => client.post('/gamification/blitz-score', { score, pairs_matched: pairsMatched }),
  getLeaderboard: () => client.get('/gamification/leaderboard'),
};

// AI Study & Viva APIs
export const aiAPI = {
  explain: (data) => client.post('/ai/explain', data),
  mnemonic: (data) => client.post('/ai/mnemonic', data),
  vivaSimulator: (data) => client.post('/ai/viva-simulator', data),
  gradeSeq: (data) => client.post('/ai/grade-seq', data),
  getSampleSeqs: () => client.get('/ai/sample-seqs'),
  convertHandout: (data) => client.post('/ai/convert-handout', data),
};

export default client;

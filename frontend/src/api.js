import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor: normalize Spring Page -> response.data = content array
// and attach meta info on response.meta so callers can access pagination info if needed.
api.interceptors.response.use(
  (response) => {
    try {
      const d = response.data;
      if (d && typeof d === 'object' && Array.isArray(d.content)) {
        // move content to data and keep pagination metadata in response.meta
        response.meta = {
          totalPages: d.totalPages,
          totalElements: d.totalElements,
          page: d.number,
          size: d.size
        };
        response.data = d.content;
      }
    } catch (e) {
      // ignore and return original response
    }
    return response;
  },
  (error) => Promise.reject(error)
);

// --- Centralized API helpers ---

export async function listCompanies({ page = 0, size = 50, search = '', sort = 'name,asc' } = {}) {
  const res = await api.get('/companies', { params: { page, size, search, sort } });
  // return shape { data: Array, meta: { totalPages, totalElements, page, size } }
  return { data: res.data, meta: res.meta };
}

export async function getCompany(id) {
  const res = await api.get(`/companies/${id}`);
  return res.data;
}

export async function createCompany(payload) {
  const res = await api.post('/companies', payload);
  return res.data;
}

export async function addRating(companyId, payload) {
  const res = await api.post(`/companies/${companyId}/ratings`, payload);
  return res.data;
}

export async function listRatings(companyId) {
  const res = await api.get(`/companies/${companyId}/ratings`);
  return res.data;
}

export async function topCompanies(limit = 5) {
  const res = await api.get('/companies/top', { params: { limit } });
  return res.data;
}

export async function recentRatings(limit = 10) {
  const res = await api.get('/ratings/recent', { params: { limit } });
  return res.data;
}

export default api;

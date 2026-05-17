import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL;

// Strip trailing slash once
const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;

function getToken() {
  try {
    const stored = sessionStorage.getItem('auth');
    if (stored) return JSON.parse(stored).idToken;
  } catch (_) {}
  return null;
}

const http = axios.create({ baseURL: base });

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ──────────────────────────────────────────────
// Auth
// ──────────────────────────────────────────────
export const authApi = {
  async signUp(email, password, username) {
    const { data } = await http.post('/auth/signup', { email, password, username });
    return data;
  },

  async confirm(email, confirmationCode) {
    const { data } = await http.post('/auth/confirm', { email, confirmationCode });
    return data;
  },

  async signIn(email, password) {
    const { data } = await http.post('/auth/signin', { email, password });
    return data; // { idToken, accessToken, refreshToken, expiresIn }
  },
};

// ──────────────────────────────────────────────
// Issues
// ──────────────────────────────────────────────
export const issuesApi = {
  async getAll() {
    const { data } = await http.get('/issues');
    return data; // array sorted by backend (newest first)
  },

  async getById(id) {
    const { data } = await http.get(`/issues/${id}`);
    return data;
  },

  async create({ title, description, location, image }) {
    const form = new FormData();
    form.append('Title', title);
    form.append('Description', description);
    form.append('Location', location);
    if (image) form.append('Image', image);
    const { data } = await http.post('/issues', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async updateStatus(id, status) {
    const { data } = await http.put(`/issues/${id}/status`, { status });
    return data;
  },

  async deleteIssue(id) {
    await http.delete(`/issues/${id}`);
  },
};

// ──────────────────────────────────────────────
// Helper: status label
// ──────────────────────────────────────────────
export const STATUS_OPTIONS = ['Pending', 'Investigating', 'Fixed'];

export function badgeClass(status) {
  if (!status) return 'badge pending';
  const s = status.toLowerCase();
  if (s === 'fixed') return 'badge fixed';
  if (s === 'investigating') return 'badge investigating';
  return 'badge pending';
}

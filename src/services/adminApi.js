import { apiRequest } from './apiClient';

export const UNAUTHORIZED_EVENT = 'admin:unauthorized';

/**
 * Admin requests. Authentication is the HttpOnly session cookie set by the API.
 * A 401 broadcasts UNAUTHORIZED_EVENT so the dashboard can return to the login page.
 */
async function adminRequest(path, options) {
  try {
    return await apiRequest(`/admin${path}`, options);
  } catch (err) {
    if (err.status === 401 && err.code === 'UNAUTHORIZED') {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw err;
  }
}

const data = (promise) => promise.then((payload) => payload.data);

/** CRUD client for one content collection (projects, skills, experience, education). */
const resourceClient = (name) => ({
  list: () => data(adminRequest(`/${name}`)),
  create: (body) => data(adminRequest(`/${name}`, { method: 'POST', body })),
  update: (id, body) => data(adminRequest(`/${name}/${id}`, { method: 'PATCH', body })),
  remove: (id) => data(adminRequest(`/${name}/${id}`, { method: 'DELETE' })),
});

export const adminApi = {
  auth: {
    login: (credentials) =>
      data(apiRequest('/admin/auth/login', { method: 'POST', body: credentials })),
    logout: () => data(apiRequest('/admin/auth/logout', { method: 'POST' })),
    me: () => data(apiRequest('/admin/auth/me')),
  },
  stats: () => data(adminRequest('/stats')),
  deleteSampleData: () => data(adminRequest('/sample-data', { method: 'DELETE' })),
  /** Upload an image or PDF; resolves with { url, type, size }. */
  uploadFile: (file) => data(adminRequest('/uploads', { method: 'POST', body: file })),
  projects: resourceClient('projects'),
  skills: resourceClient('skills'),
  experience: resourceClient('experience'),
  education: resourceClient('education'),
  messages: {
    /** Resolves with the full envelope: { data, meta: { page, total, counts, … } } */
    list: (query) => adminRequest('/messages', { query }),
    get: (id) => data(adminRequest(`/messages/${id}`)),
    setStatus: (id, status) =>
      data(adminRequest(`/messages/${id}`, { method: 'PATCH', body: { status } })),
    remove: (id) => data(adminRequest(`/messages/${id}`, { method: 'DELETE' })),
  },
};

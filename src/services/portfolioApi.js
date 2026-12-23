import { apiRequest } from './apiClient';

const dataOf = (promise) => promise.then((payload) => payload.data);

/** Every API call the app makes. Functions are stable references (safe as hook deps). */
export const portfolioApi = {
  getProjects: () => dataOf(apiRequest('/projects')),
  getFeaturedProjects: () => dataOf(apiRequest('/projects/featured')),
  /** Accepts a MongoDB id or a slug. */
  getProject: (idOrSlug) => dataOf(apiRequest(`/projects/${encodeURIComponent(idOrSlug)}`)),
  getSkills: () => dataOf(apiRequest('/skills')),
  getExperience: () => dataOf(apiRequest('/experience')),
  getEducation: () => dataOf(apiRequest('/education')),
  /** Resolves only when the server confirms the message was stored. */
  sendContactMessage: (message, { signal } = {}) =>
    dataOf(apiRequest('/contact', { method: 'POST', body: message, signal })),
};

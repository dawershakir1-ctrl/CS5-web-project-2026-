const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const tokenStore = {
  get: () => localStorage.getItem('hw_token'),
  set: (t) => localStorage.setItem('hw_token', t),
  clear: () => localStorage.removeItem('hw_token'),
};

async function raw(path, { method = 'GET', body, params } = {}) {
  const url = new URL(path, BASE);
  Object.entries(params || {}).forEach(([k, v]) => { if (v !== '' && v != null) url.searchParams.set(k, v); });
  const token = tokenStore.get();
  return fetch(url, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function request(path, options) {
  const res = await raw(path, options);
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if ((res.status === 401 || (res.status === 403 && /blocked/i.test(data?.error?.message || ''))) && tokenStore.get()) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new Error(data?.error?.message || `Request failed (${res.status})`);
  }
  return data;
}

// CSV needs the Authorization header, so it is fetched and saved as a blob.
export async function downloadFile(path, filename) {
  const res = await raw(path);
  if (!res.ok) throw new Error('Download failed');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await res.blob());
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

const send = (method, path, body) => request(path, { method, body });

export const api = {
  // account
  register: (b) => send('POST', '/users', b),
  login: (b) => send('POST', '/login', b),
  profile: () => request('/profile'),
  updateProfile: (b) => send('PUT', '/profile', b),
  notifications: () => request('/notifications'),
  unreadCount: () => request('/notifications/unread-count'),
  readAll: () => send('POST', '/notifications/read-all'),
  readOne: (id) => send('POST', `/notifications/${id}/read`),
  // public
  categories: () => request('/categories'),
  jobs: (params) => request('/jobs', { params }),
  job: (id) => request(`/jobs/${id}`),
  // seeker
  myApplications: () => request('/applications/mine'),
  apply: (jobId, coverLetter) => send('POST', '/applications', { jobId, coverLetter }),
  withdraw: (id) => send('DELETE', `/applications/${id}`),
  saved: () => request('/saved-jobs'),
  save: (jobId) => send('POST', '/saved-jobs', { jobId }),
  unsave: (jobId) => send('DELETE', `/saved-jobs/${jobId}`),
  // employer
  company: () => request('/employer/company'),
  updateCompany: (b) => send('PUT', '/employer/company', b),
  myJobs: () => request('/employer/jobs'),
  myJob: (id) => request(`/employer/jobs/${id}`),
  createJob: (b) => send('POST', '/employer/jobs', b),
  updateJob: (id, b) => send('PUT', `/employer/jobs/${id}`, b),
  closeJob: (id) => send('POST', `/employer/jobs/${id}/close`),
  deleteJob: (id) => send('DELETE', `/employer/jobs/${id}`),
  applicants: (id) => request(`/employer/jobs/${id}/applications`),
  setApplicationStatus: (id, b) => send('PUT', `/employer/applications/${id}`, b),
  featureJob: (id, b) => send('POST', `/employer/jobs/${id}/feature`, b),
  // admin
  stats: () => request('/admin/stats'),
  adminUsers: (params) => request('/admin/users', { params }),
  setUserStatus: (id, status) => send('PUT', `/admin/users/${id}/status`, { status }),
  deleteUser: (id) => send('DELETE', `/admin/users/${id}`),
  adminJobs: (params) => request('/admin/jobs', { params }),
  moderateJob: (id, b) => send('PUT', `/admin/jobs/${id}/status`, b),
  adminDeleteJob: (id) => send('DELETE', `/admin/jobs/${id}`),
  createCategory: (name) => send('POST', '/admin/categories', { name }),
  updateCategory: (id, name) => send('PUT', `/admin/categories/${id}`, { name }),
  deleteCategory: (id) => send('DELETE', `/admin/categories/${id}`),
  adminApplications: () => request('/admin/applications'),
  audit: () => request('/admin/audit'),
};

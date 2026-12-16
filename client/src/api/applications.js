import http from './http';

// params: { status?, search?, sort? }. Empty values are left out of the URL.
export async function listApplications(params = {}) {
  const cleanParams = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  const res = await http.get('/applications', { params: cleanParams });
  return res.data.data;
}

export async function getStats() {
  const res = await http.get('/applications/stats');
  return res.data.data; // { total, byStatus, upcoming }
}

export async function getApplication(id) {
  const res = await http.get(`/applications/${id}`);
  return res.data.data;
}

export async function createApplication(data) {
  const res = await http.post('/applications', data);
  return res.data.data;
}

export async function updateApplication(id, changes) {
  const res = await http.patch(`/applications/${id}`, changes);
  return res.data.data;
}

export async function deleteApplication(id) {
  await http.delete(`/applications/${id}`);
}

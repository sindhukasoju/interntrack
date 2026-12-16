import http from './http';

// Each function returns just the useful part of the response ({ success, data }).

export async function registerUser({ name, email, password }) {
  const res = await http.post('/auth/register', { name, email, password });
  return res.data.data; // { token, user }
}

export async function loginUser({ email, password }) {
  const res = await http.post('/auth/login', { email, password });
  return res.data.data; // { token, user }
}

export async function fetchCurrentUser() {
  const res = await http.get('/auth/me');
  return res.data.data.user;
}

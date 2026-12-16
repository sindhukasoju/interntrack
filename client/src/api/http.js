import axios from 'axios';

const TOKEN_KEY = 'interntrack_token';

// The login token is kept in localStorage so the user stays logged in after a refresh.
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// One axios instance for the whole app. In development, "/api" is forwarded
// to the Express server by Vite (see vite.config.js).
const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Attach the token to every request.
http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server says the session is no longer valid, log the user out everywhere.
// Login and register are skipped: a 401 there just means wrong credentials.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthForm = url.startsWith('/auth/login') || url.startsWith('/auth/register');
    if (error.response?.status === 401 && !isAuthForm) {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

// A readable message for any failed request.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request && !error.response) return 'Cannot reach the server. Check that the backend is running.';
  return fallback;
}

// Field errors from the API ({ errors: [{ field, message }] }) as { field: message }.
export function getFieldErrors(error) {
  const list = error.response?.data?.errors || [];
  return Object.fromEntries(list.map((e) => [e.field, e.message]));
}

export default http;

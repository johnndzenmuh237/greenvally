/**
 * Central fetch wrapper. Every authenticated call goes through here so the
 * current user's Firebase ID token is attached automatically — the
 * frontend never stores or sends a role, only the token; the server is
 * the sole authority on who the caller actually is (see server/middleware/auth.js).
 */
import { auth } from './firebase.js';
import { toast } from './utils.js';

const BASE = () => (window.SMS_CONFIG && window.SMS_CONFIG.API_BASE_URL) || '/api';

async function authHeader() {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

async function request(path, { method = 'GET', body, headers = {}, raw = false } = {}) {
  const url = path.startsWith('http') ? path : `${BASE()}${path}`;
  const authHeaders = await authHeader();

  const res = await fetch(url, {
    method,
    headers: {
      ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...authHeaders,
      ...headers,
    },
    body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
  });

  if (raw) return res;

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json().catch(() => ({})) : await res.text();

  if (!res.ok) {
    const message = (isJson && data && data.error) || `Request failed (${res.status})`;
    toast(message, 'error');
    throw new Error(message);
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  del: (path) => request(path, { method: 'DELETE' }),
  raw: (path, opts) => request(path, { ...opts, raw: true }),
};

window.SMS_API = api;

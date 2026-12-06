const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

export function getStoredToken() {
  return localStorage.getItem('dwqis_token') || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('dwqis_token', token);
  } else {
    localStorage.removeItem('dwqis_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

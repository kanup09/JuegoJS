const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('abismo_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let res;
  try {
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor del Abismo (:3000).');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || 'Error inesperado en el servidor.');
    err.status = res.status;
    throw err;
  }

  return data;
}

export const apiAuth = {
  registro: (username, password) =>
    request('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  login: (username, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => request('/auth/me'),
};

export const apiHub = {
  mejorar: (tipo_mejora) =>
    request('/hub/mejorar', {
      method: 'POST',
      body: JSON.stringify({ tipo_mejora }),
    }),
  ranking: () => request('/ranking'),
  guardarEpitafio: (tumbaId, epitafio) =>
    request(`/tumbas/${tumbaId}/epitafio`, {
      method: 'POST',
      body: JSON.stringify({ epitafio }),
    }),
};

export const apiPartida = {
  nueva: () => request('/partidas/nueva', { method: 'POST' }),
  actual: () => request('/partidas/actual'),
  accion: (payload) =>
    request('/partidas/accion', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
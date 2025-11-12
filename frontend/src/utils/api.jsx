const BASE_URL = 'http://localhost:5175/api';

export const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');

  let url;
  if (endpoint.startsWith('http')) url = endpoint;
  else url = `${BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

  const config = {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    },
    ...(options.body && { body: JSON.stringify(options.body) })
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data?.message || response.statusText);
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (err) {
    if (err.status === 401) localStorage.removeItem('token');
    throw err;
  }
};

export default api;

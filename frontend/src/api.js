export function getServerUrl() {
  return localStorage.getItem('serverUrl') || '';
}

export function setServerUrl(url) {
  localStorage.setItem('serverUrl', url.replace(/\/+$/, ''));
}

export function clearServerUrl() {
  localStorage.removeItem('serverUrl');
}

export function formatMoney(value) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export function calcRemaining(limit, spent) {
  return limit - spent;
}

async function request(path, options = {}) {
  const base = getServerUrl();
  if (!base) throw new Error('Адрес сервера не указан');
  const res = await fetch(base + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    let msg = `Ошибка ${res.status}`;
    try {
      const data = await res.json();
      if (data.error) msg = data.error;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  health: () => request('/api/health'),
  listCategories: () => request('/api/categories'),
  createCategory: (data) => request('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) => request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),
  listTransactions: (month) => request(`/api/transactions${month ? `?month=${month}` : ''}`),
  createTransaction: (data) => request('/api/transactions', { method: 'POST', body: JSON.stringify(data) }),
  deleteTransaction: (id) => request(`/api/transactions/${id}`, { method: 'DELETE' }),
  stats: (month) => request(`/api/stats?month=${month}`)
};

const rawApiUrl = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://car-billing-backend.onrender.com/api' : '')
)
  .trim()
  .replace(/\/+$/, '');
const BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),
  getDashboard: () => request('/dashboard'),
  getSettings: () => request('/settings'),
  updateSettings: (body) => request('/settings', { method: 'PUT', body: JSON.stringify(body) }),

  listServices: (activeOnly = false) =>
    request(`/services${activeOnly ? '?active=true' : ''}`),
  createService: (body) => request('/services', { method: 'POST', body: JSON.stringify(body) }),
  updateService: (id, body) => request(`/services/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteService: (id) => request(`/services/${id}`, { method: 'DELETE' }),

  listCustomers: (q = '') => request(`/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createCustomer: (body) => request('/customers', { method: 'POST', body: JSON.stringify(body) }),
  updateCustomer: (id, body) => request(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteCustomer: (id) => request(`/customers/${id}`, { method: 'DELETE' }),

  listInvoices: ({ q = '', status = '' } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status && status !== 'All') params.set('status', status);
    const qs = params.toString();
    return request(`/invoices${qs ? `?${qs}` : ''}`);
  },
  getNextInvoiceNumber: () => request('/invoices/next-number'),
  createInvoice: (body) => request('/invoices', { method: 'POST', body: JSON.stringify(body) }),
  updateInvoicePayment: (id, body) =>
    request(`/invoices/${id}/payment`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteInvoice: (id) => request(`/invoices/${id}`, { method: 'DELETE' }),
};

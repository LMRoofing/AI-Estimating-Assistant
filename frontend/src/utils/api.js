import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Search conditions
 */
export async function searchConditions(query, options = {}) {
  const response = await api.post('/search', {
    query,
    ...options
  });
  return response.data;
}

/**
 * Get all scopes
 */
export async function getScopes() {
  const response = await api.get('/search/scopes');
  return response.data;
}

/**
 * Get suggested conditions for a scope
 */
export async function getSuggestedConditions(scope) {
  const response = await api.get(`/search/suggestions/${encodeURIComponent(scope)}`);
  return response.data;
}

/**
 * Import CSV file
 */
export async function importCSV(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/import/csv', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return response.data;
}

/**
 * Download CSV template
 */
export async function downloadTemplate() {
  window.location.href = `${API_BASE_URL}/import/template`;
}

/**
 * Export estimate to CSV (client-side)
 */
export function exportEstimateCSV(conditions, projectName = 'Estimate') {
  const headers = ['Scope', 'Category', 'Code', 'Item', 'Unit', 'Quantity', 'Price', 'Total', 'Notes'];

  const rows = conditions.map(c => {
    const price = c.custom_price || c.price;
    const total = price * c.quantity;

    return [
      c.scope,
      c.category,
      c.code,
      c.item,
      c.unit,
      c.quantity,
      price.toFixed(2),
      total.toFixed(2),
      c.notes || ''
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName.replace(/\s/g, '-')}-${Date.now()}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
}

export default api;

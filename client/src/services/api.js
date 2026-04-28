const API_BASE = '/api';

function getAuthToken() {
  try { return localStorage.getItem('cml-auth-token'); } catch { return null; }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  // Inject auth token
  const token = getAuthToken();
  if (token) {
    config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
  }

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  if (config.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const res = await fetch(url, config);

  // Handle auth errors globally
  if (res.status === 401 && token) {
    localStorage.removeItem('cml-auth-token');
    localStorage.removeItem('cml-auth-user');
    window.location.reload();
    throw new Error('Session expired');
  }

  if (!res.ok) {
    // Try to parse as JSON first; fall back to showing raw text so we can see the real error
    const text = await res.text().catch(() => '');
    let errorMsg;
    try {
      const json = JSON.parse(text);
      errorMsg = json.error || `HTTP ${res.status}`;
    } catch {
      // Server returned non-JSON (HTML crash page, etc.) — show status + snippet
      const snippet = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
      errorMsg = `HTTP ${res.status}${snippet ? ': ' + snippet : ''}`;
    }
    throw new Error(errorMsg);
  }

  const contentType = res.headers.get('Content-Type');
  if (contentType && contentType.includes('application/json')) {
    return res.json();
  }
  return res;
}

// Auth API (does not go through optionalAuth)
export const auth = {
  status: () => fetch(`${API_BASE}/auth/status`, {
    headers: getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {},
  }).then(r => r.json()),
  setup: (data) => fetch(`${API_BASE}/auth/setup`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  }).then(r => { if (!r.ok) return r.json().then(e => { throw new Error(e.error); }); return r.json(); }),
  login: (data) => fetch(`${API_BASE}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  }).then(r => { if (!r.ok) return r.json().then(e => { throw new Error(e.error); }); return r.json(); }),
  changePassword: (data) => request('/auth/change-password', { method: 'POST', body: data }),
  listUsers: () => request('/auth/users'),
  createUser: (data) => request('/auth/users', { method: 'POST', body: data }),
  deleteUser: (id) => request(`/auth/users/${id}`, { method: 'DELETE' }),
};

// Members
export const members = {
  list: (params) => request(`/members?${new URLSearchParams(params || {})}`),
  get: (id) => request(`/members/${id}`),
  create: (data) => request('/members', { method: 'POST', body: data }),
  update: (id, data) => request(`/members/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/members/${id}`, { method: 'DELETE' }),
  import: (data) => request('/members/import', { method: 'POST', body: data }),
  checkDuplicates: (names) => request('/members/check-duplicates', { method: 'POST', body: { names } }),
};

// Pieces
export const pieces = {
  list: (params) => request(`/pieces?${new URLSearchParams(params || {})}`),
  get: (id) => request(`/pieces/${id}`),
  create: (data) => request('/pieces', { method: 'POST', body: data }),
  update: (id, data) => request(`/pieces/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/pieces/${id}`, { method: 'DELETE' }),
  seed: () => request('/pieces/seed', { method: 'POST' }),
};

// Venues
export const venues = {
  list: (params) => request(`/venues?${new URLSearchParams(params || {})}`),
  get: (id) => request(`/venues/${id}`),
  create: (data) => request('/venues', { method: 'POST', body: data }),
  update: (id, data) => request(`/venues/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/venues/${id}`, { method: 'DELETE' }),
  addSpace: (venueId, data) => request(`/venues/${venueId}/spaces`, { method: 'POST', body: data }),
  listTemplates: () => request('/venue-templates'),
  seedBuiltin: () => request('/venue-templates/seed-builtin', { method: 'POST' }),
};

// Concerts
export const concerts = {
  list: (params) => request(`/concerts?${new URLSearchParams(params || {})}`),
  get: (id) => request(`/concerts/${id}`),
  create: (data) => request('/concerts', { method: 'POST', body: data }),
  update: (id, data) => request(`/concerts/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/concerts/${id}`, { method: 'DELETE' }),
  archive: (id) => request(`/concerts/${id}/archive`, { method: 'PUT' }),
  seedDemo: () => request('/concerts/seed-demo', { method: 'POST' }),
  unarchive: (id) => request(`/concerts/${id}/unarchive`, { method: 'PUT' }),
  // Members
  addMembers: (id, data) => request(`/concerts/${id}/members`, { method: 'POST', body: data }),
  updateMember: (concertId, memberId, data) => request(`/concerts/${concertId}/members/${memberId}`, { method: 'PUT', body: data }),
  removeMember: (concertId, memberId) => request(`/concerts/${concertId}/members/${memberId}`, { method: 'DELETE' }),
  // Pieces
  addPiece: (id, data) => request(`/concerts/${id}/pieces`, { method: 'POST', body: data }),
  reorderPieces: (id, order) => request(`/concerts/${id}/pieces/reorder`, { method: 'PUT', body: { order } }),
  updatePiece: (concertId, pieceId, data) => request(`/concerts/${concertId}/pieces/${pieceId}`, { method: 'PUT', body: data }),
  removePiece: (concertId, pieceId) => request(`/concerts/${concertId}/pieces/${pieceId}`, { method: 'DELETE' }),
  // Tags
  getTags: (id) => request(`/concerts/${id}/tags`),
  createTag: (id, data) => request(`/concerts/${id}/tags`, { method: 'POST', body: data }),
  updateTag: (concertId, tagId, data) => request(`/concerts/${concertId}/tags/${tagId}`, { method: 'PUT', body: data }),
  deleteTag: (concertId, tagId) => request(`/concerts/${concertId}/tags/${tagId}`, { method: 'DELETE' }),
  assignMemberTags: (concertId, concertMemberId, tagIds) => request(`/concerts/${concertId}/members/${concertMemberId}/tags`, { method: 'POST', body: { tag_ids: tagIds } }),
};

// Rehearsals
export const rehearsals = {
  list: (concertId) => request(`/concerts/${concertId}/rehearsals`),
  get: (concertId, id) => request(`/concerts/${concertId}/rehearsals/${id}`),
  create: (concertId, data) => request(`/concerts/${concertId}/rehearsals`, { method: 'POST', body: data }),
  update: (concertId, id, data) => request(`/concerts/${concertId}/rehearsals/${id}`, { method: 'PUT', body: data }),
  delete: (concertId, id) => request(`/concerts/${concertId}/rehearsals/${id}`, { method: 'DELETE' }),
  updateAttendance: (concertId, sessionId, data) => request(`/concerts/${concertId}/rehearsals/${sessionId}/attendance`, { method: 'PUT', body: data }),
};

// Status Matrix
export const statusMatrix = {
  get: (concertId) => request(`/concerts/${concertId}/status-matrix`),
  update: (concertId, entries) => request(`/concerts/${concertId}/status-matrix`, { method: 'PUT', body: { entries } }),
  bulkUpdate: (concertId, data) => request(`/concerts/${concertId}/status-matrix/bulk`, { method: 'PUT', body: data }),
  getPersonalSchedule: (concertId, concertMemberId) => request(`/concerts/${concertId}/personal-schedule/${concertMemberId}`),
};

// Transitions
export const transitions = {
  list: (concertId) => request(`/concerts/${concertId}/transitions`),
  create: (concertId, data) => request(`/concerts/${concertId}/transitions`, { method: 'POST', body: data }),
  update: (concertId, id, data) => request(`/concerts/${concertId}/transitions/${id}`, { method: 'PUT', body: data }),
  delete: (concertId, id) => request(`/concerts/${concertId}/transitions/${id}`, { method: 'DELETE' }),
  addEvent: (concertId, transitionId, data) => request(`/concerts/${concertId}/transitions/${transitionId}/events`, { method: 'POST', body: data }),
  updateEvent: (concertId, transitionId, eventId, data) => request(`/concerts/${concertId}/transitions/${transitionId}/events/${eventId}`, { method: 'PUT', body: data }),
  deleteEvent: (concertId, transitionId, eventId) => request(`/concerts/${concertId}/transitions/${transitionId}/events/${eventId}`, { method: 'DELETE' }),
  generate: (concertId, transitionId) => request(`/concerts/${concertId}/transitions/${transitionId}/generate`, { method: 'POST' }),
};

// Seating
export const seating = {
  get: (concertId, concertPieceId) => request(`/concerts/${concertId}/seating/${concertPieceId}`),
  getAll: (concertId) => request(`/concerts/${concertId}/seating-all`),
  save: (concertId, concertPieceId, data) => request(`/concerts/${concertId}/seating/${concertPieceId}`, { method: 'PUT', body: data }),
  copyFrom: (concertId, targetPieceId, sourcePieceId) => request(`/concerts/${concertId}/seating/${targetPieceId}/copy-from/${sourcePieceId}`, { method: 'POST' }),
};

// Section Ordering
export const sectionOrdering = {
  get: (concertId) => request(`/concerts/${concertId}/section-ordering`),
  save: (concertId, ordering) => request(`/concerts/${concertId}/section-ordering`, { method: 'PUT', body: { ordering } }),
};

// Attachments
export const attachments = {
  list: (concertId, params) => request(`/concerts/${concertId}/attachments?${new URLSearchParams(params || {})}`),
  upload: (concertId, formData) => {
    return fetch(`${API_BASE}/concerts/${concertId}/attachments`, {
      method: 'POST',
      body: formData,
    }).then(r => r.json());
  },
  delete: (concertId, id) => request(`/concerts/${concertId}/attachments/${id}`, { method: 'DELETE' }),
  downloadUrl: (concertId, id) => `${API_BASE}/concerts/${concertId}/attachments/${id}/download`,
};

// Export
export const dataExport = {
  l1: () => `${API_BASE}/export/l1`,
  l2: (concertId) => `${API_BASE}/export/l2/${concertId}`,
  l3: (table) => `${API_BASE}/export/l3/${table}`,
  html: (concertId) => `${API_BASE}/export/html/${concertId}`,
  importZip: (formData) => {
    return fetch(`${API_BASE}/export/import`, {
      method: 'POST',
      body: formData,
    }).then(r => r.json());
  },
};

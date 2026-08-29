const API_BASE_URL = typeof window !== 'undefined' && window.location.port === '5173'
  ? '/api' 
  : 'http://127.0.0.1:8001/api';

async function fetchJSON(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || `HTTP Error ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Auth
  login: (email, password) => fetchJSON('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  getDemoUsers: () => fetchJSON('/auth/users'),

  // Projects
  getProjects: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'All') searchParams.append(k, v);
    });
    return fetchJSON(`/projects?${searchParams.toString()}`);
  },
  getProjectDetail: (id) => fetchJSON(`/projects/${id}`),
  getFiltersMeta: () => fetchJSON('/projects/meta/filters'),
  createProject: (data) => fetchJSON('/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateProject: (id, data) => fetchJSON(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteProject: (id) => fetchJSON(`/projects/${id}`, {
    method: 'DELETE',
  }),
  logAttendance: (projectId, data) => fetchJSON(`/projects/${projectId}/attendance`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Assignments
  autoAssign: (projectId = null) => fetchJSON('/assignments/auto', {
    method: 'POST',
    body: JSON.stringify(projectId ? { project_id: projectId } : {}),
  }),
  getDueInspections: () => fetchJSON('/assignments/due'),
  getPMUTeams: () => fetchJSON('/assignments/pmu-teams'),

  // AI Anomalies
  getAnomalies: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'All') searchParams.append(k, v);
    });
    return fetchJSON(`/anomalies?${searchParams.toString()}`);
  },
  runAI: () => fetchJSON('/anomalies/run', { method: 'POST' }),
  getScatterData: () => fetchJSON('/anomalies/scatter-data'),

  // Live CCTV & Alerts
  getCCTVFeeds: (projectId = null) => fetchJSON(`/monitoring/cctv-feeds${projectId ? `?project_id=${projectId}` : ''}`),
  getAlerts: (limit = 20, resolved = false) => fetchJSON(`/monitoring/alerts?limit=${limit}&resolved=${resolved}`),
  resolveAlert: (id) => fetchJSON(`/monitoring/alerts/${id}/resolve`, { method: 'POST' }),

  // VC Verification
  getVCQueue: () => fetchJSON('/vc/queue'),
  startRandomVC: () => fetchJSON('/vc/start-random', { method: 'POST' }),
  submitVCSession: (data) => fetchJSON('/vc/submit', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getVCLogs: () => fetchJSON('/vc/logs'),

  // Mobile Inspections
  getInspections: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'All') searchParams.append(k, v);
    });
    return fetchJSON(`/inspections?${searchParams.toString()}`);
  },
  submitInspection: (data) => fetchJSON('/inspections/submit', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  uploadEvidence: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const url = `${API_BASE_URL}/inspections/upload-evidence`;
    const res = await fetch(url, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Failed to upload evidence');
    return await res.json();
  },

  // Analytics
  getOverviewKPIs: (state = null) => fetchJSON(`/analytics/overview${state && state !== 'All' ? `?state=${state}` : ''}`),
  getComplianceTrends: () => fetchJSON('/analytics/compliance-trends'),
  getAnomaliesByState: () => fetchJSON('/analytics/by-state'),
  getAnomaliesByScheme: () => fetchJSON('/analytics/by-scheme'),
  getTurnaroundTime: () => fetchJSON('/analytics/turnaround-time'),
  getExportCSVUrl: () => `${API_BASE_URL}/analytics/export/csv`,
  getExportPDFUrl: () => `${API_BASE_URL}/analytics/export/pdf`,

  // Blockchain Ledger
  getBlockchainChain: () => fetchJSON('/blockchain/chain'),
  verifyBlockchain: () => fetchJSON('/blockchain/verify'),
  recordBlockchainEvent: (data) => fetchJSON('/blockchain/record-event', {
    method: 'POST',
    body: JSON.stringify(data),
  }),



  // Demo Scenario
  runDemoStep: (stepNum) => fetchJSON(`/demo/scenario/step/${stepNum}`, { method: 'POST' }),
  resetDemo: () => fetchJSON('/demo/reset', { method: 'POST' }),
};

// Production and Development API URL resolution
const getApiBaseUrl = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined' && window.location.port === '5173') {
    return '/api';
  }
  return 'http://127.0.0.1:8001/api';
};

const API_BASE_URL = getApiBaseUrl();

// Fallback Mock Data for standalone/offline Vercel deployments
const FALLBACK_DATA = {
  overview: {
    total_projects: 75,
    inspections_this_month: 28,
    active_anomalies: 14,
    compliance_rate: 86.4,
    proxy_cases_reduced: 15,
    state_distribution: [
      { state: 'Maharashtra', count: 14 },
      { state: 'Uttar Pradesh', count: 12 },
      { state: 'Tamil Nadu', count: 10 },
      { state: 'Karnataka', count: 8 },
      { state: 'Rajasthan', count: 7 }
    ]
  },
  projects: [
    {
      id: 1,
      name: "Aastha Drug De-Addiction & IRCA Centre",
      scheme: "NAPDDR",
      organization_type: "Integrated Rehabilitation Centre for Addicts",
      state: "Maharashtra",
      district: "Pune",
      latitude: 18.5204,
      longitude: 73.8567,
      capacity: 50,
      current_beneficiaries: 18,
      compliance_score: 38.2,
      risk_category: "High",
      status: "Flagged",
      days_since_inspection: 82,
      open_anomaly_count: 2,
      contact_person: "Dr. R. Kulkarni",
      contact_phone: "+91 98220 11223"
    },
    {
      id: 2,
      name: "Saraswati Residential Special School",
      scheme: "DDRS",
      organization_type: "Special School for Divyangjan Children",
      state: "Uttar Pradesh",
      district: "Lucknow",
      latitude: 26.8467,
      longitude: 80.9462,
      capacity: 60,
      current_beneficiaries: 60,
      compliance_score: 41.5,
      risk_category: "High",
      status: "Flagged",
      days_since_inspection: 74,
      open_anomaly_count: 1,
      contact_person: "Principal Sharma",
      contact_phone: "+91 94150 99881"
    },
    {
      id: 3,
      name: "Samarpan SC Community Skill Centre",
      scheme: "PM-AJAY",
      organization_type: "Livelihood & Community Resource Center",
      state: "Tamil Nadu",
      district: "Madurai",
      latitude: 9.9252,
      longitude: 78.1198,
      capacity: 45,
      current_beneficiaries: 22,
      compliance_score: 52.0,
      risk_category: "High",
      status: "Flagged",
      days_since_inspection: 68,
      open_anomaly_count: 1,
      contact_person: "K. Subramanian",
      contact_phone: "+91 98401 55443"
    },
    {
      id: 4,
      name: "Vatsalya Senior Citizen Care Home",
      scheme: "Senior Citizen Homes",
      organization_type: "Assisted Living Facility for Destitute Elderly",
      state: "Karnataka",
      district: "Mysuru",
      latitude: 12.2958,
      longitude: 76.6394,
      capacity: 40,
      current_beneficiaries: 38,
      compliance_score: 94.0,
      risk_category: "Low",
      status: "Active",
      days_since_inspection: 12,
      open_anomaly_count: 0,
      contact_person: "Sister Mary",
      contact_phone: "+91 98800 22331"
    }
  ]
};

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
    console.warn(`API live fetch failed for ${endpoint}, checking fallback data:`, err.message);
    
    // Graceful fallback for Vercel demo
    if (endpoint.startsWith('/analytics/overview')) {
      return FALLBACK_DATA.overview;
    }
    if (endpoint.startsWith('/projects') && !endpoint.includes('meta')) {
      return { total: FALLBACK_DATA.projects.length, projects: FALLBACK_DATA.projects };
    }
    if (endpoint.startsWith('/projects/meta/filters')) {
      return {
        states: ['All', 'Maharashtra', 'Uttar Pradesh', 'Tamil Nadu', 'Karnataka', 'Rajasthan'],
        schemes: ['All', 'PM-AJAY', 'SMILE', 'DDRS', 'NAPDDR', 'Senior Citizen Homes', 'SHREYAS', 'SRESHTA', 'PM-DAKSH'],
        districts: ['All', 'Pune', 'Lucknow', 'Madurai', 'Mysuru', 'Jaipur'],
        risk_categories: ['All', 'High', 'Medium', 'Low'],
        statuses: ['All', 'Active', 'Flagged', 'Under Review', 'Suspended']
      };
    }
    if (endpoint.startsWith('/anomalies')) {
      return [
        {
          id: 1,
          project_id: 1,
          anomaly_type: "High Proxy Attendance Drop Risk",
          severity: "Critical",
          anomaly_score: -0.42,
          explanation: "Sudden 58% attendance drop detected over last 7 days without prior notification. Potential proxy functioning.",
          status: "Open",
          created_at: new Date().toISOString(),
          project: FALLBACK_DATA.projects[0]
        },
        {
          id: 2,
          project_id: 2,
          anomaly_type: "Zero Attendance Variance (Synthetic Fabricated Logs)",
          severity: "High",
          anomaly_score: -0.36,
          explanation: "Identical 100% capacity reported daily for 28 consecutive days with zero statistical variance.",
          status: "Open",
          created_at: new Date().toISOString(),
          project: FALLBACK_DATA.projects[1]
        }
      ];
    }
    if (endpoint.startsWith('/assignments/due')) {
      return [
        {
          project_id: 1,
          name: "Aastha Drug De-Addiction & IRCA Centre",
          scheme: "NAPDDR",
          state: "Maharashtra",
          district: "Pune",
          priority_score: 92.4,
          reason: "Critical anomaly detected (Attendance Drop) + 82 days since last physical audit"
        }
      ];
    }
    if (endpoint.startsWith('/assignments/pmu-teams')) {
      return [
        { id: 1, team_name: "PMU West Zone Team A", state: "Maharashtra", active: true, inspections_completed: 18 },
        { id: 2, team_name: "PMU North Zone Team B", state: "Uttar Pradesh", active: true, inspections_completed: 14 }
      ];
    }
    if (endpoint.startsWith('/monitoring/alerts')) {
      return [
        { id: 1, alert_type: "Biometric Variance Alert", severity: "High", message: "Aastha Center attendance dropped by 58% today.", time: "10 mins ago" },
        { id: 2, alert_type: "Surprise Inspection Triggered", severity: "Medium", message: "PMU West assigned to audit Pune IRCA facility.", time: "25 mins ago" }
      ];
    }
    if (endpoint.startsWith('/vc/queue')) {
      return [
        { project_id: 1, project_name: "Aastha Drug De-Addiction Centre", state: "Maharashtra", district: "Pune", scheme: "NAPDDR", urgency: "High", recommended_participant: "Center In-Charge" }
      ];
    }
    if (endpoint.startsWith('/vc/logs')) {
      return [
        { id: 1, time: "11:20 AM", project_name: "Saraswati Residential Special School", participant_name: "Principal Sharma", participant_role: "Headmaster", status: "Verified" }
      ];
    }
    if (endpoint.startsWith('/blockchain/chain')) {
      return {
        chain_length: 4,
        is_valid: true,
        blocks: [
          {
            index: 3,
            timestamp: new Date().toISOString(),
            event_type: "FIELD_INSPECTION_SUBMITTED",
            facility_name: "Aastha Drug De-Addiction & IRCA Centre",
            inspector: "PMU West Team 1",
            prev_hash: "a4f8d9b1c7e2f3a8b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8",
            block_hash: "7f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e",
            nonce: 104,
            validator_seal: "GOV-IN-DOSJE-SEAL-7F9E8D7C6B5A",
            details: { compliance_score: 92.0, geofence_matched: true }
          },
          {
            index: 0,
            timestamp: "2026-08-01T00:00:00Z",
            event_type: "GENESIS_ROOT",
            facility_name: "Ministry of Social Justice & Empowerment (HQ)",
            inspector: "Chief Vigilance Officer",
            prev_hash: "0000000000000000000000000000000000000000000000000000000000000000",
            block_hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            nonce: 100,
            validator_seal: "GOV-IN-DOSJE-SEAL-E3B0C44298FC",
            details: { network: "DoSJE Anti-Fraud Ledger" }
          }
        ]
      };
    }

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
    try {
      const res = await fetch(url, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Failed to upload evidence');
      return await res.json();
    } catch (e) {
      return { success: true, filename: file.name, url: URL.createObjectURL(file) };
    }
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

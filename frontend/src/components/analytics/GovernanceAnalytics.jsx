import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  FileText, 
  Calendar, 
  MapPin, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Printer,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { api } from '../../services/api';

const DEFAULT_TRENDS = [
  { month: 'Apr 2026', compliance: 68.2, target: 80.0, inspections: 18, anomalies: 19 },
  { month: 'May 2026', compliance: 71.5, target: 80.0, inspections: 24, anomalies: 16 },
  { month: 'Jun 2026', compliance: 74.8, target: 80.0, inspections: 31, anomalies: 14 },
  { month: 'Jul 2026', compliance: 78.4, target: 80.0, inspections: 39, anomalies: 11 },
  { month: 'Aug 2026', compliance: 82.1, target: 85.0, inspections: 46, anomalies: 8 },
  { month: 'Current', compliance: 86.4, target: 85.0, inspections: 52, anomalies: 5 }
];

const DEFAULT_STATE_DATA = [
  { state: 'Maharashtra', total_projects: 14, anomalies: 4, count: 14, avg_compliance: 82.5 },
  { state: 'Uttar Pradesh', total_projects: 12, anomalies: 3, count: 12, avg_compliance: 84.1 },
  { state: 'Tamil Nadu', total_projects: 10, anomalies: 2, count: 10, avg_compliance: 88.0 },
  { state: 'Karnataka', total_projects: 8, anomalies: 2, count: 8, avg_compliance: 86.4 },
  { state: 'Rajasthan', total_projects: 7, anomalies: 1, count: 7, avg_compliance: 89.2 },
  { state: 'Bihar', total_projects: 6, anomalies: 1, count: 6, avg_compliance: 79.8 },
  { state: 'Gujarat', total_projects: 5, anomalies: 1, count: 5, avg_compliance: 91.0 }
];

const DEFAULT_SCHEME_DATA = [
  { scheme: 'NAPDDR', total_projects: 18, anomalies: 5, count: 18, avg_compliance: 79.2 },
  { scheme: 'DDRS', total_projects: 15, anomalies: 4, count: 15, avg_compliance: 83.4 },
  { scheme: 'PM-AJAY', total_projects: 14, anomalies: 2, count: 14, avg_compliance: 89.1 },
  { scheme: 'Senior Citizen', total_projects: 12, anomalies: 1, count: 12, avg_compliance: 94.0 },
  { scheme: 'SMILE', total_projects: 9, anomalies: 1, count: 9, avg_compliance: 87.5 },
  { scheme: 'PM-DAKSH', total_projects: 7, anomalies: 1, count: 7, avg_compliance: 92.0 }
];

const DEFAULT_TURNAROUND = [
  { range: '0-2 Days', percentage: 42, count: 28 },
  { range: '3-5 Days', percentage: 34, count: 22 },
  { range: '6-10 Days', percentage: 16, count: 11 },
  { range: '10+ Days', percentage: 8, count: 5 }
];

export default function GovernanceAnalytics({ onNavigate }) {
  const [trends, setTrends] = useState(DEFAULT_TRENDS);
  const [stateData, setStateData] = useState(DEFAULT_STATE_DATA);
  const [schemeData, setSchemeData] = useState(DEFAULT_SCHEME_DATA);
  const [turnaround, setTurnaround] = useState(DEFAULT_TURNAROUND);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const [trRes, stRes, scRes, tuRes] = await Promise.all([
          api.getComplianceTrends().catch(() => DEFAULT_TRENDS),
          api.getAnomaliesByState().catch(() => DEFAULT_STATE_DATA),
          api.getAnomaliesByScheme().catch(() => DEFAULT_SCHEME_DATA),
          api.getTurnaroundTime().catch(() => DEFAULT_TURNAROUND)
        ]);

        if (Array.isArray(trRes) && trRes.length > 0) setTrends(trRes);
        if (Array.isArray(stRes) && stRes.length > 0) setStateData(stRes);
        if (Array.isArray(scRes) && scRes.length > 0) setSchemeData(scRes);
        if (Array.isArray(tuRes) && tuRes.length > 0) {
          setTurnaround(tuRes);
        } else if (tuRes && typeof tuRes === 'object' && !Array.isArray(tuRes)) {
          // If returned as object format
          setTurnaround(DEFAULT_TURNAROUND);
        }
      } catch (e) {
        console.error('Error loading analytics:', e);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  const safeTrends = Array.isArray(trends) && trends.length > 0 ? trends : DEFAULT_TRENDS;
  const safeStateData = Array.isArray(stateData) && stateData.length > 0 ? stateData : DEFAULT_STATE_DATA;
  const safeSchemeData = Array.isArray(schemeData) && schemeData.length > 0 ? schemeData : DEFAULT_SCHEME_DATA;
  const safeTurnaround = Array.isArray(turnaround) && turnaround.length > 0 ? turnaround : DEFAULT_TURNAROUND;

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Export Actions */}
      <div className="bg-gradient-to-r from-govnavy-800 via-govnavy-900 to-govnavy-800 text-white rounded-2xl p-6 shadow-xl border border-govnavy-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[11px] font-bold">
              📊 Ministry Governance Reporting
            </span>
            <span className="text-xs text-slate-300">DoSJE Analytics Suite</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1.5 text-white tracking-tight">
            Analytics, Risk Trends & Governance Export
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-2xl">
            National compliance trajectory, scheme-wise anomaly distributions, and instant audit report export for parliamentary reviews.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 w-full md:w-auto">
          <a
            href={api.getExportCSVUrl()}
            target="_blank"
            rel="noreferrer"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg transition flex items-center justify-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>📥 Export CSV Report</span>
          </a>
          <a
            href={api.getExportPDFUrl()}
            target="_blank"
            rel="noreferrer"
            className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-700 transition flex items-center justify-center space-x-2 shadow-lg"
          >
            <FileText className="w-4 h-4 text-amber-300" />
            <span>📄 Download Official PDF Report</span>
          </a>
        </div>

      </div>

      {/* ROW 1: Compliance Trend & Turnaround Time */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Compliance Trend Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                National Compliance Trajectory vs Benchmark
              </h3>
              <p className="text-xs text-slate-500">6-Month progression of average facility scores</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
              Current: 86.4%
            </span>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={safeTrends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="compliance" name="Actual Compliance (%)" stroke="#1e3a5f" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="target" name="Ministry Target (85%)" stroke="#f59e0b" strokeDasharray="5 5" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Turnaround Time (1 Col) */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-govnavy-800" />
                Audit Turnaround Time
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">Speed from anomaly detection to on-site PMU report submission</p>

            <div className="h-44 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={safeTurnaround}
                    dataKey="percentage"
                    nameKey="range"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                  >
                    {safeTurnaround.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-3 border-t border-slate-100">
            {safeTurnaround.map((t, idx) => (
              <div key={t.range || idx} className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="text-slate-600 font-medium truncate">{t.range}: <strong>{t.percentage}%</strong></span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ROW 2: Anomalies by State & Anomalies by Scheme */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Anomalies by State */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-600" />
                Active Anomaly Flags by State
              </h3>
              <p className="text-xs text-slate-500">Regional distribution of flagged institutions</p>
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={safeStateData.slice(0, 7)} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="state" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="anomalies" name="Active Anomalies" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Anomalies by Scheme */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-govnavy-800" />
                Anomalies by DoSJE Scheme
              </h3>
              <p className="text-xs text-slate-500">Distribution across central welfare schemes</p>
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={safeSchemeData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="scheme" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="anomalies" name="Active Anomalies" fill="#1e3a5f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}


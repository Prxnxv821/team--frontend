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
  Printer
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

export default function GovernanceAnalytics() {
  const [trends, setTrends] = useState([]);
  const [stateData, setStateData] = useState([]);
  const [schemeData, setSchemeData] = useState([]);
  const [turnaround, setTurnaround] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const [trRes, stRes, scRes, tuRes] = await Promise.all([
          api.getComplianceTrends(),
          api.getAnomaliesByState(),
          api.getAnomaliesByScheme(),
          api.getTurnaroundTime()
        ]);
        setTrends(trRes || []);
        setStateData(stRes || []);
        setSchemeData(scRes || []);
        setTurnaround(tuRes || []);
      } catch (e) {
        console.error('Error loading analytics:', e);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handlePrintPDF = () => {
    window.print();
  };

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

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <a
            href={api.getExportCSVUrl()}
            target="_blank"
            rel="noreferrer"
            className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg transition flex items-center justify-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>📥 Export CSV Report</span>
          </a>
          <a
            href={api.getExportPDFUrl()}
            target="_blank"
            rel="noreferrer"
            className="flex-1 md:flex-none bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-700 transition flex items-center justify-center space-x-2 shadow-lg"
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

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={turnaround}
                    dataKey="percentage"
                    nameKey="range"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                  >
                    {turnaround.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-3 border-t border-slate-100">
            {turnaround.map((t, idx) => (
              <div key={t.range} className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="text-slate-600 font-medium">{t.range}: <strong>{t.percentage}%</strong></span>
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

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stateData.slice(0, 7)} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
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

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={schemeData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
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

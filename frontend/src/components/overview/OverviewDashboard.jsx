import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  TrendingUp, 
  MapPin, 
  Shuffle, 
  BrainCircuit, 
  ArrowUpRight,
  Clock,
  Sparkles,
  Search,
  Filter,
  Eye
} from 'lucide-react';
import { api } from '../../services/api';

export default function OverviewDashboard({ 
  user, 
  onNavigate, 
  onSelectProject, 
  onOpenAutoAssign,
  onOpenDemo
}) {
  const [kpis, setKpis] = useState(null);
  const [recentInspections, setRecentInspections] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedState, setSelectedState] = useState(user?.role === 'State Authority' ? user.region : 'All');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [kpiRes, inspRes, alertRes] = await Promise.all([
        api.getOverviewKPIs(selectedState !== 'All' ? selectedState : null),
        api.getInspections({ limit: 6 }),
        api.getAlerts(5, false)
      ]);
      setKpis(kpiRes);
      setRecentInspections(inspRes);
      setAlerts(alertRes);
    } catch (err) {
      console.error('Error fetching overview dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedState]);

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Welcome & Quick Action */}
      <div className="bg-gradient-to-r from-govnavy-800 via-govnavy-700 to-govnavy-800 text-white rounded-2xl p-6 shadow-lg border border-govnavy-600 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold">
              ● Active Governance Stream
            </span>
            <span className="text-xs text-slate-300">
              Role: <strong className="text-white">{user?.role}</strong> ({user?.region})
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1 text-white tracking-tight">
            Centralized DoSJE Monitoring Portal
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Real-time inspection oversight, AI anomaly surveillance, and automated audit governance across 75+ institutions.
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={onOpenDemo}
            className="flex-1 md:flex-none bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs sm:text-sm shadow-lg transition flex items-center justify-center space-x-2"
          >
            <span>🎬 Run 2-Min Demo Scenario</span>
          </button>
          <button
            onClick={() => onNavigate('assignments')}
            className="flex-1 md:flex-none bg-govnavy-600 hover:bg-govnavy-500 text-white font-semibold px-4 py-2 rounded-xl text-xs sm:text-sm border border-govnavy-500 transition flex items-center justify-center space-x-1.5"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Auto-Assign</span>
          </button>
        </div>
      </div>

      {/* 5 STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1: Total Projects */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 hover:shadow-card-hover transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Projects
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-black text-slate-900">
              {kpis?.total_projects || 75}
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
              Across 15 States
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Active NGOs & Institutes</p>
        </div>

        {/* Card 2: Inspections This Month */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 hover:shadow-card-hover transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Inspections (Month)
            </span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-black text-slate-900">
              {kpis?.inspections_this_month || 28}
            </div>
            <span className="text-[11px] font-semibold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded">
              +14% vs Last Mo
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Completed & In-Progress</p>
        </div>

        {/* Card 3: Active Anomalies Flagged */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 hover:shadow-card-hover transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Anomalies
            </span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-black text-rose-600">
              {kpis?.active_anomalies || 14}
            </div>
            <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
              Isolation Forest
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Requires PMU Verification</p>
        </div>

        {/* Card 4: Overall Compliance Rate */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 hover:shadow-card-hover transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Compliance Rate
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-black text-emerald-600">
              {kpis?.overall_compliance_rate || 84.8}%
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              Target: 80%
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">National Average Index</p>
        </div>

        {/* Card 5: KEY OUTCOME: Proxy Functioning Reduced */}
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 rounded-2xl p-5 shadow-lg border border-amber-400 hover:shadow-xl transition relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-16 h-16 bg-white/20 rounded-full blur-xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-900">
              Proxy Cases Reduced
            </span>
            <Sparkles className="w-4 h-4 text-slate-900" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-950">
              {kpis?.proxy_functioning_reduced || 15}
            </div>
            <span className="text-[10px] font-extrabold bg-slate-950 text-amber-300 px-2 py-0.5 rounded-full uppercase">
              SIH Outcome
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-900 mt-2 leading-tight">
            Fake reporting & ghost attendance curbed
          </p>
        </div>

      </div>

      {/* 2-COLUMN MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN (2 Cols): State Distribution & Recent Inspections */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* State Distribution Panel */}
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-govnavy-800" />
                  Geographical Distribution & Regional Risk
                </h3>
                <p className="text-xs text-slate-500">Live breakdown across monitored Indian states</p>
              </div>

              {/* State Filter Selector */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-500 font-medium">Filter:</span>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="bg-slate-50 border border-slate-300 text-slate-700 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-govnavy-800 font-medium"
                >
                  <option value="All">All States (National)</option>
                  {kpis?.state_distribution?.map((s) => (
                    <option key={s.state} value={s.state}>{s.state} ({s.count})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* State Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {kpis?.state_distribution?.slice(0, 8).map((st) => (
                <div 
                  key={st.state}
                  onClick={() => {
                    setSelectedState(st.state);
                    onNavigate('projects');
                  }}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-blue-50/50 hover:border-blue-300 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800 truncate">{st.state}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 bg-white border border-slate-200 rounded-full text-slate-600">
                      {st.count} Ctrs
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Avg Compliance:</span>
                    <span className={`font-bold ${
                      st.avg_compliance >= 80 ? 'text-emerald-600' :
                      st.avg_compliance >= 65 ? 'text-amber-600' : 'text-rose-600'
                    }`}>
                      {st.avg_compliance}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Inspections Table */}
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Recent Field Inspections & Audits
                </h3>
                <p className="text-xs text-slate-500">Verified on-site reports submitted by PMU zonal teams</p>
              </div>
              <button
                onClick={() => onNavigate('inspections')}
                className="text-xs font-semibold text-govnavy-800 hover:text-govnavy-600 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                    <th className="pb-2">Project</th>
                    <th className="pb-2">Location</th>
                    <th className="pb-2">PMU Team</th>
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Compliance</th>
                    <th className="pb-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentInspections.map((insp) => (
                    <tr key={insp.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 font-semibold text-slate-800 max-w-[180px] truncate">
                        {insp.project_name}
                      </td>
                      <td className="py-3 text-slate-600">
                        {insp.district}, {insp.state}
                      </td>
                      <td className="py-3 text-slate-600">
                        {insp.pmu_team_name}
                      </td>
                      <td className="py-3 text-slate-500">
                        {insp.inspection_date.split(',')[0]}
                      </td>
                      <td className="py-3">
                        <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          insp.checklist_score >= 80 ? 'bg-emerald-50 text-emerald-700' :
                          insp.checklist_score >= 60 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {insp.checklist_score}%
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] border border-emerald-200">
                          {insp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN (1 Col): Live Alert Feed & Quick Governance Tools */}
        <div className="space-y-6">
          
          {/* Live Alert Feed */}
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></div>
                <h3 className="font-bold text-slate-800 text-sm">
                  Live Alert Feed
                </h3>
              </div>
              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                Real-Time
              </span>
            </div>

            <div className="space-y-3">
              {alerts.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  No critical alerts active.
                </div>
              ) : (
                alerts.map((al) => (
                  <div key={al.id} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 transition text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${
                        al.severity === 'Critical' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {al.alert_type}
                      </span>
                      <span className="text-slate-400 text-[10px]">{al.created_at}</span>
                    </div>
                    <p className="text-slate-800 font-medium mt-1.5 leading-snug">{al.message}</p>
                    <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{al.district}, {al.state}</span>
                      <button
                        onClick={() => onNavigate('ai_analytics')}
                        className="font-bold text-govnavy-800 hover:underline flex items-center gap-0.5"
                      >
                        <span>Investigate</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Governance Links */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-card border border-slate-800">
            <h3 className="font-bold text-sm text-slate-100 mb-3 flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-amber-400" />
              SIH Governance Actions
            </h3>
            
            <div className="space-y-2 text-xs">
              <button
                onClick={() => onNavigate('ai_analytics')}
                className="w-full text-left p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition flex items-center justify-between text-slate-200 font-semibold"
              >
                <span>🧠 AI Anomaly Scatter Analytics</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('monitoring')}
                className="w-full text-left p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition flex items-center justify-between text-slate-200 font-semibold"
              >
                <span>📹 CCTV Live Simulation Room</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('vc_verification')}
                className="w-full text-left p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition flex items-center justify-between text-slate-200 font-semibold"
              >
                <span>📞 Surprise Random VC Verification</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('analytics')}
                className="w-full text-left p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition flex items-center justify-between text-slate-200 font-semibold"
              >
                <span>📊 Scheme & State Governance Reports</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

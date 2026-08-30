import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  ShieldAlert, 
  Sparkles, 
  AlertTriangle, 
  RefreshCw, 
  TrendingDown, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Info,
  CheckCircle2,
  Shuffle,
  Zap,
  Target
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  CartesianGrid, 
  Cell,
  Legend
} from 'recharts';
import { api } from '../../services/api';

export default function AIAnomalyAnalytics({ onNavigate, onAutoAssignProject }) {
  const [anomalies, setAnomalies] = useState([]);
  const [scatterData, setScatterData] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [selectedType, setSelectedType] = useState('All');
  const [runningAI, setRunningAI] = useState(false);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [anomRes, scatterRes] = await Promise.all([
        api.getAnomalies({ anomaly_type: selectedType !== 'All' ? selectedType : null }),
        api.getScatterData()
      ]);
      setAnomalies(anomRes.anomalies || []);
      setScatterData(scatterRes || []);
    } catch (err) {
      console.error('Failed to load AI data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedType]);

  const handleRunAIPipeline = async () => {
    try {
      setRunningAI(true);
      const res = await api.runAI();
      setNotification(`Isolation Forest pipeline re-evaluated: ${res.anomalies_detected} anomalies detected.`);
      setTimeout(() => setNotification(null), 5000);
      await loadData();
    } catch (err) {
      alert('Error running AI model: ' + err.message);
    } finally {
      setRunningAI(false);
    }
  };

  // 4 Case Studies Quick Filter / Highlights
  const caseStudies = [
    {
      id: 1,
      title: "Case 1: Potential Proxy Functioning",
      badge: "Severe Attendance Collapse",
      project: "Aastha Drug De-Addiction Centre (Lucknow, UP)",
      scheme: "NAPDDR",
      desc: "Attendance collapsed by 48.3% over 14 days with zero physical inspection in 68 days. High likelihood of ghost reporting.",
      color: "border-rose-300 bg-rose-50/70"
    },
    {
      id: 2,
      title: "Case 2: Ghost Attendance / Zero Variance",
      badge: "Artificial Robotic Reporting",
      project: "Jagriti Divyang Special School (Pune, MH)",
      scheme: "DDRS",
      desc: "Standard deviation of 0.00 observed across 30 consecutive days (flat 45/45 beneficiaries). Forged attendance logs.",
      color: "border-amber-300 bg-amber-50/70"
    },
    {
      id: 3,
      title: "Case 3: Continuous Deterioration",
      badge: "Compliance Plunge (88% → 38%)",
      project: "Sanjeevani Vayo Care Home (Patna, Bihar)",
      scheme: "Senior Citizen Homes",
      desc: "Persistent 50-point compliance drop with 3 unresolved deficiency alerts and declining beneficiary satisfaction.",
      color: "border-purple-300 bg-purple-50/70"
    },
    {
      id: 4,
      title: "Case 4: Long Inspection Gap",
      badge: "95 Days Overdue Audit",
      project: "Prerna SC Skill Institute (Jaipur, RJ)",
      scheme: "PM-AJAY",
      desc: "Overdue by 95 days beyond the mandatory 60-day audit mandate with erratic, high-variance beneficiary reporting.",
      color: "border-blue-300 bg-blue-50/70"
    }
  ];

  // Custom Recharts Scatter Tooltip
  const CustomScatterTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-2xl text-xs border border-slate-700 max-w-xs">
          <div className="font-bold text-amber-300 text-sm">{data.name}</div>
          <div className="text-[11px] text-slate-300">{data.district}, {data.state} • {data.scheme}</div>
          <div className="mt-2 pt-2 border-t border-slate-800 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Risk Level:</span>
              <span className={`font-bold ${data.risk_category === 'High' ? 'text-rose-400' : 'text-emerald-400'}`}>
                {data.risk_category}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Attendance Drop:</span>
              <span className="font-bold text-white">{data.attendance_drop_pct}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Days Uninspected:</span>
              <span className="font-bold text-white">{data.days_since_inspection} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">ML Anomaly Score:</span>
              <span className="font-mono font-bold text-amber-400">{data.anomaly_score}</span>
            </div>
            <div className="text-[10px] text-slate-400 italic mt-1">{data.anomaly_type}</div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-govnavy-800 via-govnavy-900 to-govnavy-800 text-white rounded-2xl p-6 shadow-xl border border-govnavy-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[11px] font-extrabold flex items-center gap-1.5">
              <BrainCircuit className="w-3.5 h-3.5" />
              Reducing Fake Reporting & Proxy Functioning
            </span>
            <span className="text-xs text-slate-300">scikit-learn Isolation Forest</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1.5 text-white tracking-tight">
            AI Anomaly & Attendance Surveillance
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-2xl">
            Unsupervised multi-dimensional outlier detection identifying ghost beneficiaries, copy-pasted flat logs, compliance degradation, and uninspected audit gaps.
          </p>
        </div>

        {/* Re-run AI Button */}
        <button
          onClick={handleRunAIPipeline}
          disabled={runningAI}
          className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg transition flex items-center space-x-2 self-stretch md:self-auto justify-center"
        >
          <RefreshCw className={`w-4 h-4 ${runningAI ? 'animate-spin' : ''}`} />
          <span>{runningAI ? 'Analyzing Vectors...' : '🚀 Re-Run Isolation Forest'}</span>
        </button>
      </div>

      {/* Live Toast Notification */}
      {notification && (
        <div className="bg-emerald-50 border border-emerald-300 p-3 rounded-xl text-emerald-800 text-xs font-bold flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* 4 DELIBERATE HIGH-RISK CASE STUDY CARDS */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
            <Target className="w-4 h-4 text-rose-600" />
            Key Governance Case Studies (4 Flagged Patterns)
          </h3>
          <span className="text-[11px] text-slate-500">Live AI Proof Points</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {caseStudies.map((cs) => (
            <div 
              key={cs.id}
              className={`p-4 rounded-2xl border ${cs.color} shadow-sm hover:shadow-md transition flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-extrabold text-xs text-slate-900">{cs.title}</span>
                </div>
                <div className="text-[10px] font-bold text-rose-800 bg-white/80 px-2 py-0.5 rounded border border-rose-200 inline-block mb-2">
                  {cs.badge}
                </div>
                <div className="text-xs font-bold text-slate-800">{cs.project}</div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{cs.desc}</p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-500">{cs.scheme}</span>
                <button
                  onClick={() => onAutoAssignProject && onAutoAssignProject(cs.id)}
                  className="text-[10px] font-bold text-govnavy-800 hover:underline flex items-center gap-0.5"
                >
                  <span>Schedule Audit</span>
                  <Shuffle className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RECHARTS ISOLATION FOREST SCATTER PLOT */}
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-govnavy-800" />
              Multi-Variate Anomaly Distribution (Scatter Visualizer)
            </h3>
            <p className="text-xs text-slate-500">
              X-Axis: Days Since Last Audit • Y-Axis: Attendance Collapse % • Cluster color: Risk Category
            </p>
          </div>

          {/* Legend Badges */}
          <div className="flex items-center space-x-3 text-xs">
            <span className="flex items-center gap-1 font-semibold text-rose-600">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
              High-Risk Outliers
            </span>
            <span className="flex items-center gap-1 font-semibold text-amber-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              Flagged Moderate
            </span>
            <span className="flex items-center gap-1 font-semibold text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              Compliant
            </span>
          </div>
        </div>

        {/* Scatter Chart */}
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                type="number" 
                dataKey="days_since_inspection" 
                name="Days Overdue" 
                unit=" days" 
                domain={[0, 100]}
                tick={{ fontSize: 11 }}
                label={{ value: 'Days Since Last Completed Inspection', position: 'insideBottom', offset: -10, fontSize: 11 }}
              />
              <YAxis 
                type="number" 
                dataKey="attendance_drop_pct" 
                name="Attendance Drop" 
                unit="%" 
                domain={[0, 80]}
                tick={{ fontSize: 11 }}
                label={{ value: 'Attendance Drop (%)', angle: -90, position: 'insideLeft', fontSize: 11 }}
              />
              <ZAxis range={[60, 200]} />
              <Tooltip content={<CustomScatterTooltip />} />
              <Scatter name="Projects" data={scatterData}>
                {scatterData.map((entry, index) => {
                  let fillColor = '#10b981'; // Green
                  if (entry.risk_category === 'High' || entry.is_anomaly) fillColor = '#ef4444'; // Red
                  else if (entry.risk_category === 'Medium') fillColor = '#f59e0b'; // Yellow
                  return <Cell key={`cell-${index}`} fill={fillColor} fillOpacity={0.85} stroke="#ffffff" strokeWidth={1} />;
                })}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RANKED FLAGGED PROJECTS WITH TRANSPARENT EXPLANATION CARDS */}
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              Ranked Anomaly Audit Registry ({anomalies.length} Flagged Facilities)
            </h3>
            <p className="text-xs text-slate-500">
              Ranked by Isolation Forest decision function with plain-language transparent justifications.
            </p>
          </div>

          {/* Anomaly Type Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-medium">Filter Type:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-slate-50 border border-slate-300 text-slate-700 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-govnavy-800 font-medium"
            >
              <option value="All">All Anomaly Types</option>
              <option value="Potential Proxy Functioning">Proxy Functioning</option>
              <option value="Potential Proxy Functioning / CCTV Discrepancy">CCTV Presence Discrepancy</option>
              <option value="Ghost Attendance / Zero Variance">Ghost / Flat Attendance</option>
              <option value="Continuous Compliance Deterioration">Continuous Deterioration</option>
              <option value="Long Inspection Gap">Long Inspection Gap</option>
            </select>
          </div>
        </div>

        {/* Anomaly Table */}
        <div className="divide-y divide-slate-100">
          {anomalies.map((an) => {
            const isExpanded = expandedId === an.id;
            return (
              <div key={an.id} className="py-3.5 hover:bg-slate-50/70 transition rounded-xl px-2">
                <div 
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : an.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center font-black text-xs flex-shrink-0 mt-0.5">
                      🚨
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-sm text-slate-900">{an.project_name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {an.scheme}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {an.district}, {an.state} • Score: <strong className="text-govnavy-800">{an.compliance_score}%</strong> • Uninspected: <strong className="text-rose-600">{an.days_since_inspection}d</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 self-end sm:self-auto">
                    <div className="text-right">
                      <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 block">
                        {an.anomaly_type}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        ML Score: {an.anomaly_score}
                      </span>
                    </div>

                    <button className="p-1 rounded-full text-slate-400 hover:text-slate-600">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* EXPANDED "WHY WAS THIS FLAGGED?" CARD */}
                {isExpanded && (
                  <div className="mt-3 p-4 rounded-xl bg-slate-900 text-white border border-slate-800 text-xs animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5">
                        <Info className="w-4 h-4" />
                        Why did the AI flag this facility?
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Detected: {an.detected_at}
                      </span>
                    </div>
                    <p className="text-slate-200 leading-relaxed font-sans text-xs">
                      {an.explanation}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        Recommended Action: <strong>Immediate On-Site Surprise Audit</strong>
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onAutoAssignProject) onAutoAssignProject(an.project_id);
                          else onNavigate('assignments');
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center space-x-1.5 shadow"
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                        <span>Schedule Surprise Audit</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
